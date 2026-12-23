import { Scene, OrthographicCamera, WebGLRenderer, Mesh, MeshPhongMaterial, SphereGeometry, DirectionalLight, AmbientLight, InstancedMesh, PlaneGeometry, MeshBasicMaterial, DoubleSide, Object3D, Color } from 'three';

export function mount(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha:true, antialias:true });
  renderer.setSize(600,690,false);
  const scene = new Scene();
  // Match the SVG coordinate system with the origin at the iris.
  const camera = new OrthographicCamera(-208,192,177,-283,1,1000);
  camera.position.z = 400;
  const lamp = new DirectionalLight(0xffffff, 2.4);
  lamp.position.set(-2,4,5);
  scene.add(lamp,new AmbientLight(0xffffff,1.45));
  const ball = new SphereGeometry(59,40,28);
  const iris = new Mesh(ball,new MeshPhongMaterial({shininess:65}));
  const pupil = new Mesh(ball,new MeshPhongMaterial({color:0x100f14}));
  pupil.scale.set(.54,.76,.24);
  pupil.position.z = 49;
  iris.add(pupil);
  scene.add(iris);
  const scraps = new InstancedMesh(new PlaneGeometry(9,21),new MeshBasicMaterial({side:DoubleSide}),32);
  const stamp = new Object3D();
  scene.add(scraps);
  for(let i=0;i<scraps.count;i++) scraps.setColorAt(i,new Color([0xff471c,0xff50ba,0x3827ff,0x141414][i%4]));
  scraps.frustumCulled = false;
  let frame=0, start=-1000, x=0, y=0;
  function draw(now:number) {
    frame=0;
    const t=Math.min(1,Math.max(0,(now-start)/750));
    iris.rotation.set(y,x,0);
    scraps.visible=t<1;
    if(scraps.visible) {
      for(let i=0;i<scraps.count;i++) {
        const a=i*2.4+t*.55, radius=80+(i%7+5)*t*16;
        stamp.position.set(Math.cos(a)*radius,Math.sin(a)*radius-110*t*t,85);
        stamp.rotation.set(a+t*8,t*5,a);
        stamp.scale.setScalar(1-t*t);
        stamp.updateMatrix();
        scraps.setMatrixAt(i,stamp.matrix);
      }
      scraps.instanceMatrix.needsUpdate=true;
      request();
    }
    renderer.render(scene,camera);
  }
  function request(){ if(!frame) frame=requestAnimationFrame(draw); }
  function aim(event:PointerEvent){
    const box=canvas.getBoundingClientRect();
    x=Math.tanh((event.clientX-box.left)/box.width-.5)*.75;
    y=Math.tanh((event.clientY-box.top)/box.height-.4)*.55;
    request();
  }
  function remix(){
    iris.material.color.set(getComputedStyle(canvas).getPropertyValue('--pink').trim());
    start=performance.now();
    request();
  }
  const button=document.querySelector('button')!;
  const cover=document.querySelector('.cover')!;
  cover.addEventListener('pointermove',aim as EventListener);
  button.addEventListener('click',remix);
  remix();
  return () => {
    cancelAnimationFrame(frame);
    cover.removeEventListener('pointermove',aim as EventListener);
    button.removeEventListener('click',remix);
    ball.dispose(); iris.material.dispose(); pupil.material.dispose();
    scraps.geometry.dispose(); scraps.material.dispose(); scraps.dispose(); renderer.dispose();
  };
}
