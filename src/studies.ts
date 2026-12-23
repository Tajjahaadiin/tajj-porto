// Shared between the static SVG posters and the interactive plotter.
export function terrain(x: number, z: number, phase: number) {
  return 5 + 4.3 * Math.sin(Math.hypot(x,z) * .65 - phase);
}
export function knot(i: number, angle: number) {
  const a = Math.PI * i / 120;
  const x = Math.sin(a) + 2*Math.sin(2*a);
  const y = Math.cos(a) - 2*Math.cos(2*a);
  const z = -Math.sin(3*a);
  return [x*Math.cos(angle) + z*Math.sin(angle), y, z*Math.cos(angle) - x*Math.sin(angle)];
}
export function glyphDepth(x:number, y:number, phase:number) {
  return 2*Math.sin(x*.38+y*.25+phase);
}
const glyph = ['1111111','0011100','0011100','0011100','0011100','0011100','0011100'];
const range = (n:number) => Array.from({length:n},(_,i)=>i);
const xy = (x:number,y:number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
export function plot(id:string, value:number) {
  const phase=value*Math.PI/180;
  if (id==='terrain') {
    const point=(x:number,z:number)=>xy(300+(x-z)*13,224+(x+z)*6-11*terrain(x,z,phase));
    return range(21).flatMap(i=>[true,false].map(row=>'M'+range(21).map(j=>row?point(i-10,j-10):point(j-10,i-10)).join('L'))).join('');
  }
  if (id==='knot') {
    return range(18).map(j=>'M'+range(240).map(i=>{
      const [x,y,z]=knot(i,phase+j*.017);
      return xy(300+69*x,195+51*y+z*7+j*.65);
    }).join('L')+'Z').join('');
  }
  return glyph.flatMap((line,y)=>line.split('').flatMap((bit,x)=>bit==='0'?[]:range(16).map(i=>{
    const u=x*4+i%4, v=y*4+Math.floor(i/4);
    const dx=10*glyphDepth(u,v,phase);
    return 'M'+xy(125+u*12+v*2,37+v*10)+'l'+xy(dx,-dx*.6)+'h8v8h-8v-8';
  }))).join('');
}
