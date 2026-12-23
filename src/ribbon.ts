import { DoubleSide, Mesh, PlaneGeometry, ShaderMaterial } from 'three';

// Three half turns give the strip a continuous Möbius seam.
export function createRibbon() {
  const surface = new PlaneGeometry(1,1,256,32);
  const points = surface.attributes.position;
  for (let i=0; i<points.count; i++) {
    const a = surface.attributes.uv.getX(i) * Math.PI * 2;
    const v = points.getY(i) * .58;
    const radius = 1 + .09 * Math.sin(3*a) + v*Math.cos(1.5*a);
    points.setXYZ(i, radius*Math.cos(a), radius*Math.sin(a), .28*Math.sin(3*a)+v*Math.sin(1.5*a));
  }
  surface.computeVertexNormals();
  return new Mesh(surface, new ShaderMaterial({
    side:DoubleSide,
    uniforms:{ phase:{value:0} },
    vertexShader: `
      uniform float phase;
      varying vec3 n;
      varying float across;
      void main(){
        n = normalMatrix * normal;
        across = uv.y;
        float breath=.035*sin(phase+uv.x*18.84956);
        vec3 pos = position * (1.+breath);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos,1.);
      }`,
    fragmentShader: `
      varying vec3 n;
      varying float across;
      void main(){
        vec3 N = normalize(n) * (gl_FrontFacing ? 1. : -1.);
        float lit = dot(N,normalize(vec3(-.5,.8,.46)));
        float shine = pow(max(0.,dot(N,normalize(vec3(.45,.55,.8)))),10.);
        vec3 color = mix(vec3(.27,.045,.29),vec3(1.,.32,.34),smoothstep(-.8,.55,lit));
        color += vec3(.4,.52,.23)*smoothstep(.3,1.,lit) + shine*vec3(.95,.62,.48);
        color *= .94+.06*cos(100.53*across);
        color += vec3(.9,.55,.32)*smoothstep(.47,.5,abs(across-.5));
        gl_FragColor = vec4(color,1.);
      }`
  }));
}
