const inks = new Map([
  ['home', '#37102e'], ['web', '#f6efe0'], ['space', '#351043'],
  ['lab', '#442447'], ['work', '#ffb571'], ['about', '#f5e7d7'], ['contact', '#761e48'],
]);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let current: Animation | undefined;

// Equal vertex counts let the browser interpolate a drifting, uneven ink front.
function contour(x: number, y: number, radius: number, phase: number) {
  const points = Array.from({ length: 72 }, (_, i) => {
    const a = i * Math.PI / 36;
    const r = radius * (1 + .1 * Math.sin(5*a+phase) + .06 * Math.cos(8*a-phase));
    return `${x + r*Math.cos(a)}px ${y + r*Math.sin(a)}px`;
  });
  return `polygon(${points.join(',')})`;
}

function cancel() { current?.cancel(); }
window.addEventListener('popstate', cancel);
window.addEventListener('pagehide', cancel);
reduced.addEventListener('change', cancel);

// Capture the source bounds before the floating menu collapses.
document.addEventListener('click', async event => {
  if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]');
  if (!link || link.hasAttribute('data-direct') || link.target || link.hasAttribute('download')) return;
  const id = link.hash.slice(1);
  const ink = inks.get(id);
  const target = document.getElementById(id);
  if (!ink || !target || !Element.prototype.animate || !CSS.supports('clip-path','polygon(0 0,100% 0,0 100%)')) return;
  if (reduced.matches || document.querySelector('html.reading, .cover.paused')) return;
  event.preventDefault();
  if (current) return;

  // Open from the selected object even when its caption was tapped.
  const miniature = link.querySelector<HTMLImageElement>('.miniature img');
  const rect = (miniature ?? link).getBoundingClientRect();
  const usePointer = !miniature && event.detail !== 0;
  const x = usePointer ? event.clientX : rect.left + rect.width/2;
  const y = usePointer ? event.clientY : rect.top + rect.height/2;
  const radius = Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))*1.25;
  const quick = !!link.closest('.dock') || matchMedia('(pointer:coarse)').matches;
  const duration = quick ? 260 : 450;
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden','true');
  Object.assign(layer.style, {
    position:'fixed', inset:'0', zIndex:'20', pointerEvents:'none',
    background:`radial-gradient(circle at ${x}px ${y}px, ${ink} 12%, transparent 74%), linear-gradient(125deg,#fdab77,${ink} 46%,#a42c55)`,
  });
  document.body.append(layer);
  const edge = (distance:number, phase:number) => ({clipPath:contour(x,y,radius*distance,phase)});
  try {
    if (miniature?.naturalWidth) {
      // Carry the miniature through the ink without extending the navigation time.
      const token = miniature.cloneNode() as HTMLImageElement;
      const center = link.closest('.map')!.getBoundingClientRect();
      const dx = center.left + center.width/2 - x;
      const dy = center.top + center.height/2 - y;
      const lift = `translate(${dx}px, ${dy}px)`;
      const angle = getComputedStyle(miniature.parentElement!).rotate;
      Object.assign(token.style, {
        position:'absolute', left:x+'px', top:y+'px', width:miniature.offsetWidth+'px',
        translate:'-50% -50%',
      });
      layer.append(token);
      token.animate([
        {transform:'translate(0,0) rotate(' + angle + ') scale(1)'},
        {transform:lift + ' rotate(0deg) scale(1.35)', opacity:1, offset:.5},
        {transform:lift + ' rotate(0deg) scale(.5)', opacity:0},
      ], {duration:duration*1.65, easing:'ease-in-out', fill:'forwards'});
    }
    current = layer.animate([edge(0,0),edge(.42,1.3),edge(1,2)], {
      duration, easing:'cubic-bezier(.52,0,.33,1)', fill:'forwards',
    });
    await current.finished;
    // Avoid triggering our own popstate cancellation at the midpoint.
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    target.scrollIntoView({behavior:'instant'});
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    const origin = id === 'home' ? [edge(1,2),edge(.48,1),edge(0,0)] :
      [edge(1,2),edge(.65,3),edge(0,4)];
    current = layer.animate(origin,{duration,easing:'ease-in-out',fill:'forwards'});
    await current.finished;
  } catch (error) {
    if (!(error instanceof DOMException && error.name === 'AbortError')) location.hash = link.hash;
  } finally {
    layer.remove();
    current = undefined;
  }
}, true);
