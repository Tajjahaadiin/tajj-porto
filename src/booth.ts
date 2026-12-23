import { BoxGeometry, CapsuleGeometry, CircleGeometry, DirectionalLight, Group, HemisphereLight, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, SphereGeometry, ConeGeometry, CylinderGeometry, MeshBasicMaterial, RingGeometry, WebGLRenderer } from 'three';
import type { BufferGeometry, Object3D } from 'three';

export const marker = {x:0,z:.55,radius:.65};
export function createBooth(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({canvas,context});
  renderer.setClearColor(0xffffff);
  const scene = new Scene();
  const camera = new PerspectiveCamera(36,1,.1,40);
  const light = new DirectionalLight(0xfff1dc,2.3);
  light.position.set(-4,7,3);
  scene.add(light,new HemisphereLight(0xffffff,0xffd8e0,1.65));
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
  function shadow(parent:Object3D, x:number,z:number,w:number,d:number) {
    const disc = part(parent,new CircleGeometry(1,32),0xe1dce4,x,.005,z,w,d,1);
    disc.rotation.x = -Math.PI/2;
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
  panel(0xdeb98e,0,.06,0,5.6,.12,3.2);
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
  panel(0xf5f5f7,0,1.5,-1.5,5.4,2.85,.08);
  panel(orange,-1.62,1.5,-1.44,1.7,2.85,.06);
  panel(navy,-1.62,1.88,-1.37,1.33,.83,.09);
  panel(0xffffff,-1.62,1.88,-1.31,1.19,.69,.03);
  panel(navy,1.65,1.5,-1.44,1.8,2.85,.06);
  panel(blue,-1.54,.62,1.08,1.29,1,.72);
  panel(0xffffff,-1.54,1.15,1.08,1.4,.09,.83);
  const cylinder=new CylinderGeometry(1,1,1,18);
  for(const y of [1.25,2]) {
    panel(0xffffff,1.65,y,-1.18,1.73,.055,.48);
    for(let i=0;i<4;i++) part(stand,cylinder,[orange,0xf5f4ea,blue,gold][i],1.1+i*.36,y+.2,-1.15,.12,.34,.12);
  }
  part(stand,cylinder,silver,1.35,.56,.63,.055,.9,.055);
  part(stand,cylinder,0xffffff,1.35,1,.63,.53,.08,.53);
  part(stand,cylinder,silver,1.35,.14,.63,.29,.06,.29);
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
  part(visitor,sphere,gold,0,1.83,0,.335,.17,.32);
  part(visitor,sphere,gold,0,1.79,-.25,.32,.04,.27);
  part(visitor,cube,plum,0,1,.23,.43,.49,.22);
  part(visitor,cube,gold,0,.95,.35,.32,.16,.04);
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
  return (x:number,z:number,yaw:number,stride:number,lift:number) => {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(devicePixelRatio,1.6,Math.sqrt(680000/(w*h)));
    const width=Math.round(w*scale), height=Math.round(h*scale);
    if(canvas.width!==width || canvas.height!==height) renderer.setSize(width,height,false);
    camera.aspect=w/h;
    camera.position.set(0,4.1,Math.max(10,4+7.5/camera.aspect));
    camera.lookAt(0,1.3,1);
    camera.updateProjectionMatrix();
    visitor.position.set(x,0,z);
    visitor.rotation.y=yaw;
    for(const {leg,arm,side} of limbs) {
      leg.rotation.x=stride*side*.52;
      arm.rotation.x=-stride*side*.58;
    }
    tip.position.y=2.55+lift;
    tip.visible = Math.hypot(x-marker.x,z-marker.z)>marker.radius;
    renderer.render(scene,camera);
  };
}
