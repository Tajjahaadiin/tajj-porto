import { Points, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, WebGLRenderer } from 'three';

export function createField(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setClearColor(0x030507);
  const camera = new OrthographicCamera(-1,1,1,-1,0,2);
  const scene = new Scene();
  const uniforms = { clock:{value:0}, scale:{value:1} };
  const material = new ShaderMaterial({
    uniforms, transparent:true, depthWrite:false,
    vertexShader: `
      uniform float clock, scale;
      varying float light;
      void main(){
        float t = clock*.53;
        vec2 p = position.xy;
        float crest = sin(4.*p.x + 3.*p.y + t) + .55*cos(p.y*6. - 2.*p.x - t);
        p.y += .16*crest;
        p.x += .035*cos(p.y*5.+t);
        light = .46+.27*crest;
        gl_Position = vec4(p,0.,1.);
        gl_PointSize = scale*(1.4+1.6*light);
      }`,
    fragmentShader: `
      varying float light;
      void main(){
        float d = length(gl_PointCoord-.5);
        gl_FragColor = vec4(.58,.86,1., light*(1.-smoothstep(.22,.5,d)));
      }`
  });
  const field = new Points(new PlaneGeometry(2.2,2.6,canvas.clientWidth < 600 ? 65 : 180,144).setIndex(null), material);
  scene.add(field);
  return (time:number) => {
    const scale = Math.min(devicePixelRatio,2,1800/canvas.clientWidth);
    const w = Math.round(canvas.clientWidth*scale), h = Math.round(canvas.clientHeight*scale);
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w,h,false);
    uniforms.scale.value = scale;
    uniforms.clock.value = time;
    renderer.render(scene,camera);
  };
}
