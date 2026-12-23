import {
  BoxGeometry, CanvasTexture, CapsuleGeometry, ConeGeometry, CylinderGeometry,
  DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PerspectiveCamera, PlaneGeometry, Raycaster, RingGeometry, Scene, SphereGeometry, SRGBColorSpace, Vector2, WebGLRenderer
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { BufferGeometry, Object3D } from 'three';

import {studio,souvenir} from './studio';

export const marker = {x:0,z:.55,radius:.65};
export function createBooth(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, preview=false) {
  const renderer = new WebGLRenderer({canvas,context});
  const fill = new HemisphereLight();
  const rim = new DirectionalLight();
  rim.position.set(4, 3, -4);
  const scene = new Scene();
  const camera = new PerspectiveCamera(36,1,.1,40);
  const light = new DirectionalLight(0xfff1dc,2.3);
  light.position.set(-4,7,3);
  scene.add(light, fill, rim);
  // A small painted backdrop and contact shadows, without a shadow-map pass.
  const sky = document.createElement('canvas');
  sky.width = 2;
  sky.height = 256;
  const backdrop = new CanvasTexture(sky);
  backdrop.colorSpace = SRGBColorSpace;
  scene.background = backdrop;
  const warmWhite = new MeshBasicMaterial();
  function illuminate() {
    const dusk = studio.light === 'Sunset';
    const night = studio.light === 'Night';
    const brush = sky.getContext('2d')!;
    const gradient = brush.createLinearGradient(0, 0, 0, sky.height);
    gradient.addColorStop(0, night ? '#23102f' : dusk ? '#fc957c' : '#fff9f3');
    gradient.addColorStop(.64, night ? '#70305d' : dusk ? '#ffe6ad' : '#fffdfa');
    gradient.addColorStop(1, night ? '#381b4b' : dusk ? '#f69d71' : '#f2e6e3');
    brush.fillStyle = gradient;
    brush.fillRect(0, 0, sky.width, sky.height);
    backdrop.needsUpdate = true;
    light.color.set(night ? 0xada5ff : dusk ? 0xffb26d : 0xfff1dc);
    light.intensity = night ? 1.55 : 2.3;
    fill.color.set(night ? 0xb4aeff : dusk ? 0xffddd1 : 0xffffff);
    fill.groundColor.set(night ? 0xc44c8f : 0xffd8e0);
    fill.intensity = night ? 1.05 : 1.65;
    rim.color.set(night ? 0xff4996 : 0xff995c);
    rim.intensity = night ? 4.1 : dusk ? 2.6 : .65;
    warmWhite.color.set(night ? 0xffd398 : 0xfff8e3);
  }
  let lighting = '';
  const rounded = new RoundedBoxGeometry(1,1,1,2,.075);
  const plum = 0x35213f, coral = 0xff4925, gold = 0xffae18, skin = 0xbc6947;
  const cube = new BoxGeometry(), sphere = new SphereGeometry(1,16,12);
  const materials = new Map<number,MeshStandardMaterial>();
  function part(parent:Object3D, geometry:BufferGeometry, color:number, x:number,y:number,z:number,w=1,h=1,d=1) {
    if (!materials.has(color)) materials.set(color,new MeshStandardMaterial({color,roughness:.62}));
    const mesh = new Mesh(geometry,materials.get(color));
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,d);
    parent.add(mesh);
    return mesh;
  }
  const blur = document.createElement('canvas');
  blur.width = blur.height = 96;
  const ctx = blur.getContext('2d')!;
  const shade = ctx.createRadialGradient(48,48,2,48,48,48);
  shade.addColorStop(0, '#341730aa');
  shade.addColorStop(.54, '#34173055');
  shade.addColorStop(1, '#34173000');
  ctx.fillStyle = shade;
  ctx.fillRect(0,0,96,96);
  const soft = new MeshBasicMaterial({map:new CanvasTexture(blur),transparent:true,depthWrite:false});
  function shadow(parent:Object3D, x:number,z:number,w:number,d:number) {
    const disc = new Mesh(new PlaneGeometry(w*2.6,d*2.6),soft);
    disc.rotation.x = -Math.PI/2;
    disc.position.set(x,.005,z);
    parent.add(disc);
  }
  const navy=0x103665, blue=0x185293, silver=0xbfc5d0, orange=0xff7708;
  const stand=new Group();
  stand.position.z=-2.25;
  stand.rotation.y=-.24;
  scene.add(stand);
  shadow(stand,0,0,3.5,2.1);
  function panel(color:number,x:number,y:number,z:number,w:number,h:number,d:number) {
    return part(stand,cube,color,x,y,z,w,h,d);
  }
  part(stand,rounded,0xab6f51,0,.055,0,5.68,.11,3.25);
  part(stand,rounded,0xf4c98a,0,.12,0,5.68,.055,3.25);
  const frame = new Group();
  stand.add(frame);
  const firstFramePart=stand.children.length;
  for(const side of [-1,1]) {
    for(const z of [-1.52,1.52]) panel(silver,side*2.72,2,z,.08,4,.08);
    panel(blue,side*2.72,3.75,0,.06,.46,3);
    panel(silver,side*2.72,4,0,.1,.05,3.12);
    panel(navy,side*2.48,2,1.51,.41,3.95,.06);
    panel(orange,side*2.48,2.48,1.55,.41,.19,.03);
  }
  panel(0xffffff,0,3.75,1.51,4.55,.46,.08);
  panel(silver,0,4,1.51,5.55,.05,.11);
  for(let i=-1;i<=1;i++) panel(i===0?orange:blue,i*.32,3.75,1.57,.21,.32,.02).rotation.z=-.45;
  frame.add(...stand.children.slice(firstFramePart));
  const canopy = new Group();
  stand.add(canopy);
  for(const side of [-1,1]) part(canopy,cube,blue,side*2.6,1.7,0,.17,3.4,3);
  for(let i=-4;i<=4;i++) {
    const color=i%2 ? blue : 0xfff2dc;
    part(canopy,cube,color,i*.63,3.42,0,.63,.14,3.65).rotation.x=.12;
    part(canopy,sphere,color,i*.63,3.19,1.77,.32,.28,.1);
  }
  panel(0xf5f5f7,0,1.5,-1.5,5.4,2.85,.08);
  panel(orange,-1.62,1.5,-1.44,1.7,2.85,.06);
  panel(navy,-1.62,1.88,-1.37,1.33,.83,.09);
  const sign = new Mesh(new BoxGeometry(1.19,.69,.03),warmWhite);
  sign.position.set(-1.62,1.88,-1.31);
  stand.add(sign);
  for(let i=-1;i<=1;i++) panel(i===0?orange:blue,-1.62+i*.22,1.88,-1.28,.15,.29,.02).rotation.z=-.45;
  panel(navy,1.65,1.5,-1.44,1.8,2.85,.06);
  part(stand,rounded,blue,-1.54,.62,1.08,1.29,1,.72);
  part(stand,rounded,0xfff5df,-1.54,1.15,1.08,1.4,.09,.83);
  for(let i=0;i<6;i++) panel(navy,-2.01+.19*i,.63,1.445,.075,.82,.015);
  const cylinder=new CylinderGeometry(1,1,1,18);
  for(const y of [1.25,2]) {
    panel(0xffffff,1.65,y,-1.18,1.73,.055,.48);
    for(let i=0;i<4;i++) {
      const x=1.1+i*.36;
      part(stand,cylinder,[orange,0xf5f4ea,0x165697,gold][i],x,y+.2,-1.15,.12,.34,.12);
      part(stand,cylinder,plum,x,y+.385,-1.15,.125,.045,.125);
    }
  }
  part(stand,cylinder,silver,1.35,.56,.63,.055,.9,.055);
  part(stand,cylinder,0xffffff,1.35,1,.63,.53,.08,.53);
  part(stand,cylinder,silver,1.35,.14,.63,.29,.06,.29);
  const garden=new Group(), balloons=new Group();
  stand.add(garden,balloons);
  for(const side of [-1,1]) {
    const x=side*2.85;
    part(garden,cylinder,orange,x,.32,1.8,.32,.64,.32);
    for(let i=-1;i<=1;i++) {
      part(garden,sphere,0x157057,x+i*.22,1.05,1.8,.21,.64,.2).rotation.z=-i*.48;
      part(balloons,cylinder,silver,x,1.45,1.7,.012,2.85,.012);
      part(balloons,sphere,[orange,blue,gold][i+1],x+.33*i,3.05-.46*Math.abs(i),1.7,.32,.43,.32);
    }
  }
  // Small pendant lights, aligned to the exhibition counter.
  for (const x of [-1,0,1]) {
    part(stand,cylinder,plum,x,2.76,-.98,.013,.35,.013);
    const bulb=new Mesh(sphere,warmWhite);
    bulb.scale.setScalar(.09);
    bulb.position.set(x,2.58,-.98);
    stand.add(bulb);
  }
  const yellow=new MeshBasicMaterial({color:0xffe000});
  const tip=new Mesh(new ConeGeometry(.23,.75,12),yellow);
  tip.rotation.z=Math.PI;
  tip.position.set(marker.x,2.55,marker.z);
  const ring=new Mesh(new RingGeometry(marker.radius-.09,marker.radius,40),yellow);
  ring.rotation.x=-Math.PI/2;
  ring.position.set(marker.x,.018,marker.z);
  scene.add(tip,ring);
  const visitor = new Group();
  scene.add(visitor);
  shadow(visitor,0,0,.48,.34);
  part(visitor,sphere,coral,0,1,0,.34,.46,.25);
  part(visitor,sphere,skin,0,1.57,0,.29,.32,.28);
  part(visitor,sphere,plum,0,1.71,.055,.315,.26,.29);
  const cap=part(visitor,sphere,gold,0,1.83,0,.335,.17,.32);
  const brim=part(visitor,sphere,gold,0,1.79,-.25,.32,.04,.27);
  part(visitor,rounded,plum,0,1,.23,.43,.49,.22);
  part(visitor,cube,gold,0,.95,.35,.32,.16,.04);
  const bun=part(visitor,sphere,plum,0,1.99,.13,.2,.2,.2);
  const ears=[-1,1].map(side=>part(visitor,sphere,0x56ded5,side*.31,1.65,0,.095,.16,.15));
  const limbs = [-1,1].map(side=>{
    const leg = new Group(), arm = new Group();
    visitor.add(leg,arm);
    leg.position.set(side*.15,.77,0);
    arm.position.set(side*.32,1.24,0);
    part(leg,new CapsuleGeometry(.125,.42,4,10),plum,0,-.29,0);
    part(leg,sphere,coral,0,-.65,-.06,.15,.12,.22);
    part(arm,new CapsuleGeometry(.105,.28,4,10),coral,0,-.17,0);
    part(arm,sphere,skin,0,-.44,0,.105,.13,.105);
    part(visitor,sphere,plum,side*.105,1.56,-.26,.025,.035,.025);
    return {leg,arm,side};
  });
  const bag=new Group();
  limbs[1].arm.add(bag);
  bag.position.set(.2,-.8,0);
  const paper=part(bag,rounded,0xfedda1,0,0,0,.43,.46,.28);
  for(const side of [-1,1]) part(bag,cube,plum,side*.09-.09,.3,0,.026,.18,.03);
  part(bag,cube,plum,-.09,.39,0,.21,.03,.03);
  ring.visible=!preview;
  function customize() {
    bag.visible=!!souvenir;
    if(souvenir) paper.material.color.set(souvenir.color);
    frame.visible=studio.booth==='Expo';
    canopy.visible=!frame.visible;
    garden.visible=studio.decor==='Plants';
    balloons.visible=studio.decor==='Balloons';
    materials.get(blue)!.color.set(studio.color);
    materials.get(navy)!.color.set(studio.color).multiplyScalar(.5);
    cap.visible=brim.visible=studio.character==='Scout';
    bun.visible=studio.character==='Artist';
    ears.forEach(ear=>ear.visible=studio.character==='DJ');
    materials.get(coral)!.color.set(bun.visible ? 0xaf2975 : cap.visible ? coral : 0x007f85);
  }
  let previous='';
  function draw(x:number,z:number,yaw:number,stride:number,lift:number,orbit?:{angle:number; elevation:number}) {
    if(lighting!==studio.light) { illuminate(); lighting=studio.light; }
    const key=studio.booth+studio.color+studio.character+studio.decor+(souvenir?.color ?? '');
    if(key!==previous){ customize(); previous=key; }
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio,1.6,Math.sqrt(680000/(w*h)));
    const width=Math.round(w*scale), height=Math.round(h*scale);
    if(canvas.width!==width || canvas.height!==height) renderer.setSize(width,height,false);
    camera.aspect=w/h;
    if (orbit) {
      const radius = Math.max(12, 13/camera.aspect);
      const horizontal = radius*Math.cos(orbit.elevation);
      camera.position.set(horizontal*Math.sin(orbit.angle),1.6+radius*Math.sin(orbit.elevation),horizontal*Math.cos(orbit.angle));
      camera.lookAt(0,1.6,0);
    } else {
      camera.position.set(0,4.1,Math.max(10,4+7.5/camera.aspect));
      camera.lookAt(0,1.3,1);
    }
    camera.updateProjectionMatrix();
    visitor.position.set(x,0,z);
    bag.rotation.x = .29*stride;
    visitor.rotation.y=yaw;
    for(const {leg,arm,side} of limbs) {
      leg.rotation.x=stride*side*.52;
      arm.rotation.x=-stride*side*.58;
    }
    tip.position.y=2.55+lift;
    tip.visible = !preview && Math.hypot(x-marker.x,z-marker.z)>marker.radius;
    renderer.render(scene,camera);
  }
  function destination(u:number,v:number) {
    const ray=new Raycaster();
    ray.setFromCamera(new Vector2(2*u-1,1-2*v),camera);
    if((tip.visible && ray.intersectObject(tip).length) || ray.intersectObject(ring).length) return marker;
    if(ray.ray.direction.y>=0) return;
    const point=ray.ray.at(-camera.position.y/ray.ray.direction.y, camera.position.clone());
    if(point.z<-.5 || point.z>5 || Math.abs(point.x)>2.5) return;
    return {x:Math.max(-1.7,Math.min(1.7,point.x)),z:Math.max(.18,Math.min(4,point.z))};
  }
  return Object.assign(draw,{destination});
}
