import { BoxGeometry, CapsuleGeometry, CircleGeometry, DirectionalLight, Group, HemisphereLight, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, SphereGeometry, TorusKnotGeometry, WebGLRenderer } from 'three';
import type { BufferGeometry, Object3D } from 'three';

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
  // Open pavilion, one original sculpture. Flat contact shadows avoid a shadow pass.
  shadow(scene,0,-2,3.15,1.8);
  part(scene,cube,0xe9e5eb,0,.09,-2,5.4,.18,2.5);
  part(scene,cube,0xffe4cd,0,1.92,-3.1,5.2,3.6,.15);
  for (const side of [-1,1]) {
    part(scene,cube,coral,side*2.5,1.9,-1, .14,3.6,.14);
    part(scene,cube,plum,side*2.5,1.9,-3, .14,3.6,.14);
    for(let i=0;i<8;i++) part(scene,cube,0xe6dfe7,side*1.65,.01,i*.72,.08,.015,.29);
  }
  part(scene,cube,coral,0,3.75,-2,5.5,.28,2.6);
  part(scene,cube,plum,0,.68,-1.85,1.45,1,1.2);
  part(scene,cube,gold,0,1.19,-1.85,1.5,.05,1.25);
  const knot = part(scene,new TorusKnotGeometry(.69,.18,96,10),0xbe155b,0,2.36,-1.85);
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
  return (x:number,z:number,yaw:number,stride:number) => {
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
    knot.rotation.y=x*.36+(4-z)*.35;
    renderer.render(scene,camera);
  };
}
