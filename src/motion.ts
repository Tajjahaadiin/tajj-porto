const cover = document.querySelector<HTMLElement>('.cover')!;
const canvas = document.querySelector('canvas')!;
const pause = document.querySelector<HTMLButtonElement>('#motion')!;
const dock = document.querySelector<HTMLDetailsElement>('.dock')!;
const phaseSeconds = 15;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const identity = document.querySelector<HTMLElement>('#identity')!;
const detail = document.querySelector<HTMLElement>('#detail')!;
const back = document.querySelector<HTMLButtonElement>('#back')!;
let active: HTMLButtonElement | undefined;
let impulse = 0;
function closeDetail() {
  detail.hidden = true;
  identity.hidden = false;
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
    document.querySelector<HTMLAnchorElement>('#visit')!.href = link.hash;
    identity.hidden = true;
    detail.hidden = false;
    impulse = 1;
  };
}

const reader = document.querySelector<HTMLButtonElement>('#reader')!;
const inspect = document.querySelector<HTMLButtonElement>('#inspect')!;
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
  let mesh = false;
  function paint() { draw(time,vortex,x,y,impulse,mesh); }
  inspect.onclick = () => {
    mesh = !mesh;
    inspect.setAttribute('aria-pressed',String(mesh));
    inspect.textContent = mesh ? 'Shaded view' : 'View mesh';
    paint();
  };
  function render(now: number) {
    if (now - last >= 32) {
      const dt = last ? (now-last) / 1000 : 0;
      time += dt;
      last = now;
      x += (px-x)*.14;
      y += (py-y)*.14;
      const target = Math.floor(time / phaseSeconds) % 2;
      vortex += (target-vortex) * (1 - Math.exp(-dt * 2));
      impulse *= .93;
      paint();
    }
    frame = requestAnimationFrame(render);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    canvas.hidden = pause.hidden = inspect.hidden = reading || reduced.matches || gl!.isContextLost();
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
function init() { start().catch(() => { canvas.hidden = pause.hidden = inspect.hidden = true; }); }
if (reduced.matches) reduced.addEventListener('change',init,{once:true});
else init();
