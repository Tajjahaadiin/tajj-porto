const cover = document.querySelector<HTMLElement>('.cover')!;
const canvas = document.querySelector('canvas')!;
const pause = document.querySelector<HTMLButtonElement>('#motion')!;
const dock = document.querySelector<HTMLDetailsElement>('.dock')!;
const phaseSeconds = 15;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const tagline = document.querySelector<HTMLElement>('#tagline')!;
const visit = document.querySelector<HTMLAnchorElement>('#visit')!;
const detail = document.querySelector<HTMLElement>('#detail')!;
const back = document.querySelector<HTMLButtonElement>('#back')!;
let active: HTMLButtonElement | undefined;
let impulse = 0;
function closeDetail() {
  detail.hidden = true;
  tagline.hidden = false;
  active?.setAttribute('aria-expanded','false');
  active?.focus();
  active = undefined;
}
back.onclick = closeDetail;
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (dock.open) {
    dock.open = false;
    dock.querySelector('summary')!.focus();
  } else if (active) closeDetail();
});
document.addEventListener('click', e => {
  if (!(e.target instanceof Element)) return;
  if (dock.open && (!dock.contains(e.target) || e.target.closest('a'))) dock.open = false;
  if (e.target.closest('.dock a[href="#home"]') && active) closeDetail();
});
// Native anchors still reach the complete text when JavaScript is unavailable.
for (const link of document.querySelectorAll<HTMLAnchorElement>('.map > a[data-copy]')) {
  const copy = link.dataset.copy!;
  const node = document.createElement('button');
  node.textContent = link.textContent;
  node.setAttribute('aria-controls','detail');
  node.setAttribute('aria-expanded','false');
  link.replaceWith(node);
  node.onclick = () => {
    if (node === active) return closeDetail();
    active?.setAttribute('aria-expanded','false');
    active = node;
    node.setAttribute('aria-expanded','true');
    detail.querySelector('p')!.textContent = copy;
    detail.querySelector('strong')!.textContent = node.textContent;
    visit.href = link.hash;
    visit.textContent = link.dataset.action + ' ↓';
    tagline.hidden = true;
    detail.hidden = false;
    if (node.matches(':focus-visible')) visit.focus({preventScroll:true});
    impulse = 1;
  };
}

const reader = document.querySelector<HTMLButtonElement>('#reader')!;
let reading = false;
reader.hidden = false;
reader.onclick = () => {
  reading = document.documentElement.classList.toggle('reading');
  reader.setAttribute('aria-pressed', String(reading));
  reader.dispatchEvent(new Event('change'));
};

async function start() {
  const gl = canvas.getContext('webgl2');
  if (!gl) return;
  const { createField } = await import('./waves');
  const draw = createField(canvas, gl);
  let visible = false, paused = false, frame = 0, last = 0, time = 0;
  let vortex = 0, x = 0, y = 0, px = 0, py = 0;
  cover.onpointermove = e => {
    const rect = cover.getBoundingClientRect();
    px = 2*(e.clientX-rect.left)/rect.width-1;
    py = 1-2*(e.clientY-rect.top)/rect.height;
  };
  cover.onpointerleave = () => { px = py = 0; };
  function paint() { draw(time,vortex,x,y,impulse); }
  function render(now: number) {
    if (now - last >= 32) {
      const dt = last ? (now-last) / 1000 : 0;
      time += dt;
      last = now;
      x += (px-x)*.14;
      y += (py-y)*.14;
      // One continuous 30s loop, with zero velocity at both extremes.
      vortex = .5 - .5 * Math.cos(Math.PI * time / phaseSeconds);
      impulse *= .93;
      paint();
    }
    frame = requestAnimationFrame(render);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    canvas.hidden = pause.hidden = reading || reduced.matches || gl!.isContextLost();
    if (!canvas.hidden && !paused && visible && !document.hidden) frame = requestAnimationFrame(render);
  }
  reader.addEventListener('change',sync);
  new ResizeObserver(() => { if (!canvas.hidden && paused) paint(); }).observe(cover);
  pause.onclick = () => {
    paused = !paused;
    pause.textContent = paused ? 'Play motion' : 'Pause motion';
    sync();
  };
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(cover);
  reduced.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  canvas.addEventListener('webglcontextlost',sync);
  canvas.addEventListener('webglcontextrestored',sync);
}
function init() { start().catch(() => { canvas.hidden = pause.hidden = true; }); }
if (reduced.matches) reduced.addEventListener('change',init,{once:true});
else init();
