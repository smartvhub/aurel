const projects = [
  {title:"THE QUIET HOUSE",type:"RESIDENTIAL · 2026",description:"A study in stillness, natural light and the quiet power of material."},
  {title:"HOUSE OF SHADE",type:"PRIVATE RESIDENCE · 2025",description:"A dialogue between solid forms, filtered light and a sheltered garden."},
  {title:"STILL / OBJECT",type:"INTERIOR · 2024",description:"An understated interior shaped around texture, proportion and pause."}
];
let activeProject = 0;
const projectImages = [...document.querySelectorAll("[data-project-image]")];
const titleEl = document.querySelector("[data-project-title]");
const typeEl = document.querySelector("[data-project-type]");
const descEl = document.querySelector("[data-project-description]");
const progress = document.querySelector(".progress-fill");
function showProject(index){
  activeProject = (index + projects.length) % projects.length;
  projectImages.forEach((el,i)=>el.classList.toggle("active",i===activeProject));
  titleEl.textContent = projects[activeProject].title;
  typeEl.textContent = projects[activeProject].type;
  descEl.textContent = projects[activeProject].description;
  document.querySelector(".project-number").textContent = `0${activeProject+1} / 0${projects.length}`;
  progress.style.width = `${((activeProject+1)/projects.length)*100}%`;
}
showProject(0);
document.querySelector(".project-next").addEventListener("click",()=>showProject(activeProject+1));
document.querySelector(".project-prev").addEventListener("click",()=>showProject(activeProject-1));
const stage = document.querySelector(".project-stage");
let touchStart = 0;
stage.addEventListener("touchstart",e=>touchStart=e.changedTouches[0].clientX,{passive:true});
stage.addEventListener("touchend",e=>{const delta=e.changedTouches[0].clientX-touchStart;if(Math.abs(delta)>55)showProject(activeProject+(delta<0?1:-1));},{passive:true});

const overlay = document.querySelector(".menu-overlay");
const toggle = document.querySelector(".menu-toggle");
function setMenu(open){
  overlay.classList.toggle("open",open);
  overlay.setAttribute("aria-hidden",String(!open));
  toggle.setAttribute("aria-expanded",String(open));
  document.body.style.overflow = open ? "hidden" : "";
}
toggle.addEventListener("click",()=>setMenu(true));
document.querySelector(".menu-close").addEventListener("click",()=>setMenu(false));
overlay.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>setMenu(false)));
document.addEventListener("keydown",e=>{if(e.key==="Escape")setMenu(false);});

// Three.js sculpture: original abstract folded architectural mass.
const canvasHost = document.querySelector("#object-canvas");
const fallback = document.querySelector(".canvas-fallback");
let scene, camera, renderer, sculpture, animationId;
let pointerDown=false, lastX=0, lastY=0, targetX=.28, targetY=-.35;
async function initThree(){
  try{
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js");
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34,canvasHost.clientWidth/canvasHost.clientHeight,.1,100);
    camera.position.set(0,0,8.5);
    renderer = new THREE.WebGLRenderer({alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.setSize(canvasHost.clientWidth,canvasHost.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    canvasHost.appendChild(renderer.domElement);
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({color:0xb3a28e,roughness:.34,metalness:.28,flatShading:true});
    const dark = new THREE.MeshStandardMaterial({color:0x514a40,roughness:.48,metalness:.18,flatShading:true});
    const geo = new THREE.IcosahedronGeometry(1.55,1);
    const mesh = new THREE.Mesh(geo,mat);
    mesh.scale.set(.88,1.55,.68);
    mesh.rotation.set(.18,.1,.25);
    group.add(mesh);
    const cut = new THREE.Mesh(new THREE.TorusGeometry(1.15,.22,5,8),dark);
    cut.scale.set(1.1,.68,.8);
    cut.rotation.set(1.05,.4,.15);
    cut.position.set(.12,.25,.12);
    group.add(cut);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(2.9,.12,1.9),dark);
    slab.position.set(0,-1.58,0);
    slab.rotation.y=-.22;
    group.add(slab);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(.13,2.5,.65),mat);
    fin.position.set(-1.15,.15,-.25);
    fin.rotation.z=.23;
    group.add(fin);
    sculpture=group;scene.add(group);
    scene.add(new THREE.HemisphereLight(0xded3c2,0x29251f,2.1));
    const key = new THREE.DirectionalLight(0xffdfbd,3.4);key.position.set(4,5,6);scene.add(key);
    const rim = new THREE.DirectionalLight(0x9dabb1,2);rim.position.set(-4,1,-4);scene.add(rim);
    fallback.style.display="none";
    const resize=()=>{camera.aspect=canvasHost.clientWidth/canvasHost.clientHeight;camera.updateProjectionMatrix();renderer.setSize(canvasHost.clientWidth,canvasHost.clientHeight);};
    new ResizeObserver(resize).observe(canvasHost);
    canvasHost.addEventListener("pointerdown",e=>{pointerDown=true;lastX=e.clientX;lastY=e.clientY;canvasHost.setPointerCapture(e.pointerId)});
    canvasHost.addEventListener("pointerup",()=>pointerDown=false);
    canvasHost.addEventListener("pointercancel",()=>pointerDown=false);
    canvasHost.addEventListener("pointermove",e=>{if(!pointerDown)return;targetY+=(e.clientX-lastX)*.008;targetX+=(e.clientY-lastY)*.008;lastX=e.clientX;lastY=e.clientY;});
    const clock = new THREE.Clock();
    function animate(){
      animationId=requestAnimationFrame(animate);
      const t=clock.getElapsedTime();
      sculpture.rotation.y += (targetY-sculpture.rotation.y)*.035;
      sculpture.rotation.x += (targetX-sculpture.rotation.x)*.035;
      if(!pointerDown){sculpture.rotation.y += .0017;sculpture.position.y=Math.sin(t*.6)*.08;}
      renderer.render(scene,camera);
    }
    animate();
  }catch(err){console.warn("3D experience unavailable; showing fallback artwork.",err);}
}
if("WebGLRenderingContext" in window) initThree();
