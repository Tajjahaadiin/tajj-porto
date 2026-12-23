import {studio, souvenir} from './studio';

export async function savePostcard(scene:HTMLCanvasElement, render:()=>void) {
  const stamp=new Image();
  stamp.src='/menu-ribbon.webp';
  await Promise.all([stamp.decode(),document.fonts.ready]);
  const card=document.createElement('canvas');
  card.width=1200;
  card.height=1400;
  const ctx=card.getContext('2d');
  if(!ctx || !scene.clientWidth || scene.getContext('webgl2')?.isContextLost()) throw new Error('Preview unavailable');
  ctx.fillStyle='#29142e';
  ctx.fillRect(0,0,1200,1400);
  ctx.fillStyle='#fff1dc';
  ctx.beginPath();
  ctx.roundRect(36,36,1128,1328,40);
  ctx.fill();
  ctx.fillStyle='#29142e';
  ctx.font='700 30px "Space Grotesk Variable", sans-serif';
  ctx.fillText('CREATIVE LAB   /   BOOTH PRINT',88,121);
  ctx.drawImage(stamp,1010,54,104,104);
  ctx.fillStyle=studio.light==='Night'?'#361634':studio.light==='Sunset'?'#ffcd98':'#fffaf5';
  ctx.fillRect(80,174,1040,830);
  // Copy immediately after drawing; no permanent WebGL drawing buffer needed.
  render();
  const scale=Math.min(1040/scene.width,830/scene.height);
  const w=scene.width*scale,h=scene.height*scale;
  ctx.drawImage(scene,600-w/2,589-h/2,w,h);
  ctx.fillStyle='#29142e';
  for(const x of [36,1164]) {
    ctx.beginPath();ctx.arc(x,1050,28,0,2*Math.PI);ctx.fill();
  }
  ctx.setLineDash([12,10]);
  ctx.strokeStyle='#9f776c';
  ctx.beginPath();ctx.moveTo(80,1050);ctx.lineTo(1120,1050);ctx.stroke();
  ctx.font='750 66px "Archivo Variable", sans-serif';
  ctx.fillText(studio.booth+' / '+studio.character,88,1144);
  ctx.font='500 32px "Space Grotesk Variable", sans-serif';
  const details = [studio.decor, studio.light, studio.color.toUpperCase()];
  if(souvenir) details.push(souvenir.name+' bag');
  ctx.fillText(details.join('   ·   '),88,1208,905);
  ctx.fillStyle=souvenir?.color ?? studio.color;
  ctx.fillRect(1020,1100,88,108);
  ctx.fillStyle='#633b50';
  ctx.font='500 27px "Space Grotesk Variable", sans-serif';
  ctx.fillText('Designed by you    /    Studio by Tajjuddiin Auliya Ahaadiin',88,1300);
  const png=await new Promise<Blob|null>(resolve=>card.toBlob(resolve,'image/png'));
  if(!png) throw new Error('PNG unavailable');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(png);
  link.download='booth-print.png';
  link.click();
  window.setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
