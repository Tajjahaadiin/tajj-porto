const canvas = document.querySelector('canvas')!;
const ctx = canvas.getContext('2d');
const button = document.querySelector('button')!;
let edition = 1;

function printLandscape(ctx: CanvasRenderingContext2D) {
  const scale = Math.min(1, 1400 / canvas.clientWidth);
  const w = canvas.width = Math.round(canvas.clientWidth * scale);
  const h = canvas.height = Math.round(canvas.clientHeight * scale);
  const image = ctx.createImageData(w, h);
  const { sin, cos } = Math;
  let seed = edition;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let x = 0; x < w; x++) {
    const u = x / w;
    const ridges = Array.from({length: 5}, (_, j) => {
      const a = u * 7 + edition * 3 + j * 2;
      return .48 + .098*j + .08*sin(a) + .036*cos(a*2.7) + .014*sin(a*8) + .007*cos(a*21) + .003*sin(a*60);
    });
    for (let y = 0; y < h; y++) {
      const v = y / h;
      let tone = Math.max(0, (v-.24)*2.3);
      for (let j = 0; j < ridges.length; j++) {
        const ridge = ridges[j];
        if (v > ridge) tone = .82 - j*.2 - (v-ridge)*2 + .09*sin(x*.15+y*.07);
      }
      // Rotated dot screen with a little ink variation.
      const screen = sin((x+y)*.73) * cos((x-y)*.73);
      const ink = Math.min(1, Math.max(0, (tone-.5)*1.7 + screen*.56 + .5 + random()*.2-.1));
      const grain = random()*26;
      const k = (y*w+x)*4;
      image.data[k] = 12 + grain + ink*196;
      image.data[k+1] = 16 + grain + ink*172;
      image.data[k+2] = 90 + grain + ink*130 + 80*Math.max(0,1-v*1.6);
      image.data[k+3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
}

if (ctx) {
  button.hidden = false;
  button.onclick = () => {
    edition++;
    button.querySelector('output')!.value = String(edition).padStart(2,'0');
    printLandscape(ctx);
  };
  new ResizeObserver(() => printLandscape(ctx)).observe(canvas);
}
