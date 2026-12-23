import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, WebGLRenderer } from 'three';

export function createPrint(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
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
        float t = clock * .42;
        vec2 p = (coord-.5)*vec2(aspect,1.);
        float bend = p.y + .13*sin(5.*p.x+t) + .065*cos(9.*p.x+3.*p.y-t);
        float ink = 4.*bend + .7*sin(4.*p.y-t) + p.x + .18*t;
        float stripe = fract(ink);
        vec3 paper = mix(vec3(.76,.69,1.),vec3(1.,.48,.72),remix);
        vec3 dark = vec3(.085,.06,.17);
        vec3 color = mix(paper, dark, smoothstep(.52,.53,stripe));
        if (stripe>.61) {
          vec2 tile = vec2(21.*p.x + 2.*sin(6.*bend+t), ink*5.);
          float check = mod(floor(tile.x)+floor(tile.y),2.);
          color = mix(dark,vec3(1.,.96,.89),check);
        }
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
