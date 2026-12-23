import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, WebGLRenderer } from 'three';

export function createField(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context });
  const camera = new OrthographicCamera(-1,1,1,-1,0,2);
  const scene = new Scene();
  const uniforms = { clock:{value:0}, remix:{value:0}, aspect:{value:1} };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader:       `varying vec2 coord;
      void main(){ coord = uv; gl_Position = vec4(position.xy,0.,1.); }`,
    fragmentShader: `
      varying vec2 coord;
      uniform float clock, remix, aspect;
      void main(){
        float t = clock * .34;
        vec2 p = coord - .5;
        vec3 color = vec3(.018,.03,.084);
        vec3 hue = mix(vec3(.05,.92,.98), vec3(1.,.25,.6), remix);
        for(int i=0;i<3;i++) {
          float n = float(i);
          float d = abs(p.y + .16*sin(p.x*5.+t+n*.45) - p.x*.50) - .28 + .035*n;
          float lines = pow(.5+.5*cos(d*360.),5.);
          color += mix(hue, vec3(.39,.18,1.),n*.46) *
            (.25*exp(-abs(d)*14.) + lines*.56*exp(-abs(d)*29.));
        }
        color *= .23 + .77*smoothstep(.08,.32,abs(p.y));
        gl_FragColor = vec4(color,1.);
      }`
  });
  scene.add(new Mesh(new PlaneGeometry(2,2),material));
  return (time:number, alternate:boolean) => {
    const scale = Math.min(1, 1440/canvas.clientWidth);
    const w = Math.round(canvas.clientWidth*scale), h = Math.round(canvas.clientHeight*scale);
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w,h,false);
    uniforms.aspect.value = w/h;
    uniforms.clock.value = time;
    uniforms.remix.value = Number(alternate);
    renderer.render(scene,camera);
  };
}
