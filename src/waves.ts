import { Points, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, WebGLRenderer } from 'three';

import { createRibbon } from './ribbon';

export function createField(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setClearColor(0x100918);
  const camera = new OrthographicCamera(-1,1,1,-1,0,2);
  const scene = new Scene();
  const uniforms = { clock:{value:0}, scale:{value:1}, swirl:{value:0}, aspect:{value:1}, pointer:{value:[0,0]}, pulse:{value:0} };
  const material = new ShaderMaterial({
    uniforms, transparent:true, depthWrite:false,
    vertexShader: `
      uniform float clock, scale, swirl, aspect, pulse;
      uniform vec2 pointer;
      varying float light;
      void main(){
        float t = clock*.53;
        vec2 p = position.xy;
        float crest = sin(4.*p.x + 3.*p.y + t) + .55*cos(p.y*6. - 2.*p.x - t);
        p.y += .16*crest;
        p.x += .035*cos(p.y*5.+t);
        vec2 ratio = vec2(aspect,1.);
        vec2 q = p*ratio;
        float r = length(q);
        float a = swirl*(2.3*sin(t*.45+r*2.)/(1.+r));
        q = mat2(cos(a),-sin(a),sin(a),cos(a))*q;
        vec2 delta = q-pointer*ratio;
        q += delta*.65*exp(-9.*dot(delta,delta));
        float ripple = exp(-55.*pow(abs(r-2.*(1.-pulse)),2.))*pulse;
        p = q*(1.+.12*ripple)/ratio;
        light = .46+.27*crest+.55*ripple+.13*sin(13.*r-t*2.);
        gl_Position = vec4(p,.9,1.);
        gl_PointSize = scale*(1.4+1.6*light);
      }`,
    fragmentShader: `
      varying float light;
      void main(){
        float d = length(gl_PointCoord-.5);
        gl_FragColor = vec4(mix(vec3(.72,.29,.83),vec3(1.,.67,.36),light), light*(1.-smoothstep(.22,.5,d)));
      }`
  });
  const field = new Points(new PlaneGeometry(2.2,2.6,canvas.clientWidth < 600 ? 65 : 180,144).setIndex(null), material);
  scene.add(field);
  const map = document.querySelector<HTMLElement>('.map')!;
  const ribbon = createRibbon();
  camera.position.z = 1;
  scene.add(ribbon);
  return (time:number, swirl:number, x:number, y:number, pulse:number) => {
    uniforms.swirl.value = swirl;
    uniforms.pointer.value[0] = x;
    uniforms.pointer.value[1] = y;
    uniforms.pulse.value = pulse;
    uniforms.aspect.value = canvas.clientWidth/canvas.clientHeight;
    const scale = Math.min(devicePixelRatio,2,1800/canvas.clientWidth);
    const w = Math.round(canvas.clientWidth*scale), h = Math.round(canvas.clientHeight*scale);
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w,h,false);
    uniforms.scale.value = scale;
    uniforms.clock.value = time;
    const size = map.clientWidth * (.52 + pulse*.045);
    camera.left = -canvas.clientWidth;
    camera.right = canvas.clientWidth;
    camera.top = canvas.clientHeight;
    camera.bottom = -canvas.clientHeight;
    camera.position.z = 2*size;
    camera.far = 4*size;
    camera.updateProjectionMatrix();
    field.frustumCulled = false;
    ribbon.scale.setScalar(size);
    ribbon.rotation.set(.21+y*.22,.24+x*.22,time*.105+swirl*.6);
    renderer.render(scene,camera);
  };
}
