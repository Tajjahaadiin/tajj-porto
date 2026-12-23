import './portal';

const cover = document.querySelector<HTMLElement>('.cover')!;
const canvas = cover.querySelector('canvas')!;
const pause = document.querySelector<HTMLButtonElement>('#motion')!;
const dock = document.querySelector<HTMLDetailsElement>('.dock')!;
const destinations = Array.from(dock.querySelectorAll<HTMLAnchorElement>('nav a'), link => ({
  link, target: document.getElementById(link.hash.slice(1))!
}));
let selected: HTMLAnchorElement | undefined;
function updateDock() {
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const position = bottom ? innerHeight : innerHeight * .35;
  const active = destinations.filter(({target}) => target.getBoundingClientRect().top <= position).pop() ?? destinations[0];
  if (selected === active.link) return;
  selected?.removeAttribute('aria-current');
  selected = active.link;
  selected.setAttribute('aria-current','location');
  dock.classList.toggle('mini', selected.hash !== '#home');
}
window.addEventListener('scroll',updateDock,{passive:true});
window.addEventListener('resize',updateDock);
new ResizeObserver(updateDock).observe(document.body);
updateDock();
const phaseSeconds = 15;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const reader = document.querySelector<HTMLButtonElement>('#reader')!;
let reading = false;
let paused = false;
let active: HTMLAnchorElement | undefined;
function hidePreview() {
  active?.querySelector('[role=tooltip]')?.setAttribute('hidden','');
  active = undefined;
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (dock.open) {
    dock.open = false;
    dock.querySelector('summary')!.focus();
  } else hidePreview();
});
document.addEventListener('click', e => {
  if (!(e.target instanceof Element)) return;
  if (dock.open && (!dock.contains(e.target) || e.target.closest('a'))) dock.open = false;
  hidePreview();
});

const links = document.querySelectorAll<HTMLAnchorElement>('.map > a[data-copy]');
links.forEach((link, index) => {
  const tip = document.createElement('span');
  tip.id = 'preview-' + index;
  tip.setAttribute('role','tooltip');
  tip.textContent = link.dataset.copy!;
  tip.hidden = true;
  link.setAttribute('aria-describedby',tip.id);
  link.append(tip);
  function showPreview() {
    hidePreview();
    active = link;
    tip.hidden = false;
    tip.style.left = '0px';
    const rect = link.getBoundingClientRect();
    const left = Math.min(innerWidth - tip.offsetWidth - 12, Math.max(12,rect.left+(rect.width-tip.offsetWidth)/2));
    tip.style.left = (left-rect.left)+'px';
    tip.style.setProperty('--anchor', (rect.left + rect.width/2 - left - 5)+'px');
    const fitsAbove = rect.top >= tip.offsetHeight + 12;
    tip.toggleAttribute('data-above', fitsAbove && (index >= 2 || rect.bottom + tip.offsetHeight + 12 > innerHeight));
  }
  link.onpointermove = event => {
    if (reduced.matches || reading || paused || event.pointerType === 'touch' || event.target === tip) return;
    const box = link.getBoundingClientRect();
    link.style.setProperty('--tilt-x', (12 * ((event.clientX - box.left) / box.width - .5)) + 'deg');
    link.style.setProperty('--tilt-y', (-14 * ((event.clientY - box.top) / box.height - .5)) + 'deg');
  };
  link.onpointerenter = event => { if (!reading && event.pointerType !== 'touch') showPreview(); };
  link.onfocus = () => { if (!reading && link.matches(':focus-visible')) showPreview(); };
  link.onpointerleave = link.onblur = () => { if (active === link) hidePreview(); };
});
window.addEventListener('resize',hidePreview);

function updatePauseControl() { pause.hidden = reading || reduced.matches; }
updatePauseControl();
reduced.addEventListener('change',updatePauseControl);
reader.addEventListener('change',updatePauseControl);
pause.onclick = () => {
  paused = cover.classList.toggle('paused');
  pause.textContent = paused ? 'Resume ambient motion' : 'Pause ambient motion';
  pause.dispatchEvent(new Event('change'));
};
reader.hidden = false;
reader.onclick = () => {
  reading = document.documentElement.classList.toggle('reading');
  reader.setAttribute('aria-pressed', String(reading));
  reader.dispatchEvent(new Event('change'));
};

async function start() {
  const entrance = document.documentElement.classList.contains('first-visit') && !reduced.matches && !paused && !reading;
  const gl = canvas.getContext('webgl2');
  if (!gl) return;
  const { createField } = await import('./waves');
  const draw = createField(canvas, gl, entrance);
  if (entrance) {
    cover.classList.add('entering');
    window.setTimeout(() => cover.classList.remove('entering'), 1100);
  }
  let visible = false, frame = 0, last = 0, time = 0;
  let vortex = 0, x = 0, y = 0, px = 0, py = 0;
  cover.onpointermove = e => {
    const rect = cover.getBoundingClientRect();
    px = 2*(e.clientX-rect.left)/rect.width-1;
    py = 1-2*(e.clientY-rect.top)/rect.height;
  };
  cover.onpointerleave = () => { px = py = 0; };
  function paint() { draw(time,vortex,x,y); }
  function render(now: number) {
    if (now - last >= 32) {
      const dt = last ? (now-last) / 1000 : 0;
      time += dt;
      last = now;
      x += (px-x)*.14;
      y += (py-y)*.14;
      // One continuous 30s loop, with zero velocity at both extremes.
      vortex = .5 - .5 * Math.cos(Math.PI * time / phaseSeconds);
      paint();
    }
    frame = requestAnimationFrame(render);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    canvas.hidden = reading || reduced.matches || gl!.isContextLost();
    const onScreen = !canvas.hidden && visible && !document.hidden;
    cover.classList.toggle('live', onScreen && !paused);
    if (!onScreen) return;
    if (paused) paint();
    else frame = requestAnimationFrame(render);
  }
  reader.addEventListener('change',sync);
  new ResizeObserver(() => { if (!canvas.hidden && paused) paint(); }).observe(cover);
  pause.addEventListener('change',sync);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(cover);
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  canvas.addEventListener('webglcontextlost',sync);
  canvas.addEventListener('webglcontextrestored',sync);
}
function init() { start().catch(() => { canvas.hidden = true; }); }
if (reduced.matches) reduced.addEventListener('change',init,{once:true});
else init();
