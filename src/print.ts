const button = document.querySelector('button')!;
const cover = document.querySelector<HTMLElement>('.cover')!;
let edition = 1;
button.hidden = false;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = document.querySelector('canvas')!;
let dispose: (() => void) | undefined;
let loading = false;
async function activate() {
  if (motion.matches || loading || dispose) return;
  loading = true;
  try {
    const gl = canvas.getContext('webgl2', { alpha:true, antialias:true });
    if (!gl) return;
    const { mount } = await import('./eye');
    if (motion.matches || gl.isContextLost()) return;
    canvas.hidden = false;
    dispose = mount(canvas, gl);
  } catch {
    canvas.hidden = true; // Keep the illustrated SVG on unsupported devices.
  } finally { loading = false; }
}
function stop() {
  dispose?.();
  dispose = undefined;
  canvas.hidden = true;
}
button.addEventListener('click', activate);
canvas.addEventListener('webglcontextlost', stop);
motion.addEventListener('change', stop);
window.addEventListener('pagehide', stop);
button.onclick = () => {
  edition++;
  cover.dataset.print = String(edition % 3);
  button.querySelector('output')!.value = String(edition).padStart(2, '0');
};
