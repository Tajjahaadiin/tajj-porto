const cover = document.querySelector<HTMLElement>('.cover')!;
const canvas = document.querySelector('canvas')!;
const remix = document.querySelector<HTMLButtonElement>('#remix')!;
const pause = document.querySelector<HTMLButtonElement>('#motion')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
remix.hidden = false;
remix.onclick = () => cover.toggleAttribute('data-remix');

async function start() {
  const gl = canvas.getContext('webgl2');
  if (!gl) return;
  const { createPrint } = await import('./waves');
  const draw = createPrint(canvas, gl);
  let visible = false, paused = false, frame = 0, last = 0, time = 0;
  function render(now: number) {
    if (now - last >= 32) {
      time += Math.min(60, now-last) / 1000;
      last = now;
      draw(time, cover.hasAttribute('data-remix'));
    }
    frame = requestAnimationFrame(render);
  }
  function sync() {
    cancelAnimationFrame(frame);
    canvas.hidden = pause.hidden = reduced.matches || gl!.isContextLost();
    if (!canvas.hidden && !paused && visible && !document.hidden) frame = requestAnimationFrame(render);
  }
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
if (!reduced.matches) start().catch(() => { canvas.hidden = pause.hidden = true; });
