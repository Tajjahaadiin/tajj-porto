import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, WebGLRenderer } from 'three';

import { createRibbon } from './ribbon';

export function createField(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, entrance: boolean) {
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setClearColor(0x100918);
  const camera = new OrthographicCamera(-1,1,1,-1,0,2);
  const scene = new Scene();
  const uniforms = { quality:{value:2}, clock:{value:0}, swirl:{value:0}, aspect:{value:1}, pointer:{value:[0,0]} };
  const material = new ShaderMaterial({
    uniforms, depthWrite:false,
    vertexShader: `varying vec2 coord;
      void main(){coord=position.xy;gl_Position=vec4(position.xy,.99,1.);}`,
    fragmentShader: `
      varying vec2 coord;
      uniform float clock, swirl, aspect, quality;
      uniform vec2 pointer;
      float hash(vec2 p) {
        vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      float ink(vec2 p){
        float v=0., weight=.52;
        for(int i=0;i<5;i++){
          if(float(i)>=quality+3.) break;
          v+=weight*noise(p);
          p=mat2(1.62,1.23,-1.23,1.62)*p+7.1;
          weight*=.5;
        }
        return v;
      }
      void main(){
        float t=clock*.095;
        vec2 p=coord*vec2(sqrt(aspect),1.);
        vec2 delta=coord-pointer;
        p+=delta*.26*exp(-4.*dot(delta,delta));
        float turn=.65*swirl*sin(length(p)*3.-t);
        p=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*p;
        vec2 flow=vec2(ink(p*1.55+vec2(.3,t)),ink(p*1.7-vec2(t,4.)))-.5;
        float pigment=ink(2.*p+3.7*flow-vec2(.2,t));
        float veil=sin(12.*pigment+3.*flow.x);
        float edge=smoothstep(.25,1.,length(coord*vec2(1.15,.83)));
        vec3 dye=mix(vec3(.83,.17,.52),vec3(1.,.51,.19),smoothstep(-.6,.65,p.x-p.y+flow.y));
        float density=smoothstep(.26,.85,pigment)*(.47+.28*veil+.2*pow(abs(veil),16.));
        // Leave a plum midtone behind the objects and type, with warmer ink at the edges.
        float wash = smoothstep(.35,1.2,length(coord*vec2(1.15,.85)));
        vec3 color=vec3(.071,.032,.103)+edge*dye*(.042+density*(.31+.4*wash));
        // Sparse drifting pigment, one seeded grain per cell.
        if(quality > 0.) {
          vec2 cell = coord*vec2(aspect,1.)*6. + flow*.32 + vec2(t*.32,-t*.64);
          vec2 id = floor(cell);
          float seed = hash(id);
          vec2 d = fract(cell)-.2-.6*vec2(seed,hash(id+2.));
          float dust = 1.-smoothstep(.0,.014+.035*seed,length(d));
          color += dye*dust*edge*(.45+.3*sin(clock+seed*31.));
        }
        gl_FragColor=vec4(color,1.);
      }`
  });
  const field = new Mesh(new PlaneGeometry(2,2),material);
  scene.add(field);
  const map = document.querySelector<HTMLElement>('.map')!;
  const ribbon = createRibbon();
  camera.position.z = 1;
  scene.add(ribbon);
  const budgets = [400000,760000,1200000];
  let level = 2, sampleStart = 0, frames = 0;
  return (time:number, swirl:number, x:number, y:number) => {
    // Measure active frames only, with headroom before raising quality.
    frames++;
    if (time - sampleStart >= 3) {
      const fps = frames / (time - sampleStart);
      if (fps < 23 && level > 0) level--;
      else if (fps > 29 && level < 2) level++;
      sampleStart = time;
      frames = 0;
    }
    uniforms.quality.value = level;
    ribbon.material.uniforms.reveal.value = entrance ? Math.min(1,time/.85) : 1;
    ribbon.material.uniforms.phase.value = time;
    uniforms.swirl.value = swirl;
    uniforms.pointer.value[0] = x;
    uniforms.pointer.value[1] = y;
    uniforms.aspect.value = canvas.clientWidth/canvas.clientHeight;
    const scale = Math.min(devicePixelRatio,2,Math.sqrt(budgets[level]/(canvas.clientWidth*canvas.clientHeight)));
    const w = Math.round(canvas.clientWidth*scale), h = Math.round(canvas.clientHeight*scale);
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w,h,false);

    uniforms.clock.value = time;
    const size = map.clientWidth * 0.52;
    camera.setViewOffset(w,h,0,Math.round((canvas.clientHeight/2 - (map.offsetTop+map.clientHeight/2))*scale),w,h);
    camera.left = -canvas.clientWidth;
    camera.right = canvas.clientWidth;
    camera.top = canvas.clientHeight;
    camera.bottom = -canvas.clientHeight;
    camera.position.z = 2*size;
    camera.far = 4*size;
    camera.updateProjectionMatrix();
    field.frustumCulled = false;
    ribbon.scale.setScalar(size);
    ribbon.rotation.set(.21+y*.22,.24+x*.22,time*.105+swirl*.32);
    renderer.render(scene,camera);
  };
}
