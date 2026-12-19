import {build} from './landmarks.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
// A preview with this aspect ratio fits exactly like the camera at zoom 1.
export const frameWidth=13.04,frameHeight=11.1
function makeScene(file){
const scene=new T.Scene()
let seed=373
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const range=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)]
const sun=new T.DirectionalLight(0xffefdc,2.18)
sun.position.set(-7,15,8)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-9,right:9,bottom:-9,top:9,near:.1,far:40})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(1024,1024)
sun.shadow.bias=-.00045
sun.shadow.normalBias=.024
scene.add(sun,new T.HemisphereLight(0xe6f2ff,0xbac8de,2.04))
const mat=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
let parts=[]
function add(g,c,x,y,z,rot=0){
 if(g.index)g=g.toNonIndexed()
 const pos=g.getAttribute('position')
 for(const k of Object.keys(g.attributes))if(k!=='position')g.deleteAttribute(k)
 if(!pos.array.every(Number.isFinite))throw Error('Invalid geometry for '+file)
 const color=new T.Color(c),arr=new Float32Array(pos.count*3)
 for(let i=0;i<pos.count;i++)color.toArray(arr,i*3)
 g.setAttribute('color',new T.BufferAttribute(arr,3))
 g.rotateY(rot).translate(x,y,z)
 parts.push(g)
}
function batch(){
 if(!parts.length)return
 const geo=mergeGeometries(parts)
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,mat)
 mesh.castShadow=mesh.receiveShadow=true
 scene.add(mesh)
 parts=[]
 return mesh
}
const box=(x,y,z,w,h,d,c,r)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,r)
const cone=(x,y,z,a,b,h,n,c,r)=>add(new T.CylinderGeometry(a,b,h,n),c,x,y,z,r)
const lump=(x,y,z,w,h,d,c,detail=0)=>add(new T.DodecahedronGeometry(1,detail).rotateX(range(-.42,.42)).scale(w,h,d),c,x,y,z,rnd()*6)
const basalt=['#453e3b','#514744','#343640','#403c3c','#30343c','#484442','#31323a','#38373c']
function rock(x,z,w,d,h,c=pick(basalt)){
 const n=pick([5,6,7]),g=new T.CylinderGeometry(.92,1,h+.08,n),p=g.attributes.position
 const slope=range(-.14,.14),tilt=range(-.07,.07)
 for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setY(i,p.getY(i)+p.getX(i)*slope*w+p.getZ(i)*tilt*d)
 add(g.rotateY(rnd()*3).scale(w,1,d),c,x,h/2-.035,z)
}
const bark='#503321'
function pine(x,z,h,y=2.22){
 const w=h*range(.24,.294),phase=rnd()*3
 cone(x,y+.02,z,.068,.1,1.19,6,bark)
 const col=new T.Color(pick(['#114339','#174d40','#113d37','#204d43','#0d3935']))
 for(let i=0;i<5;i++){
 const r=w*(1-i*.174)
 cone(x,y+h*(.235+.148*i),z,i===4?0:r*.24,r,h*.345,7,col.clone().multiplyScalar(.77+i*.104),phase+i*.25)
 }
}
const palettes=[['#e7660d','#ff8315','#f77b13','#ba4012'],['#f5b711','#ffca20','#e6980b','#dda00c'],['#528d29','#74a633','#3e7829','#468024'],['#da490a','#f56c0f','#ff8b0d','#c74210']]
function maple(x,z,h,r,p,base=2.15){
 const colors=palettes[p],y=base+h-r
 cone(x,base-.26+h*.34,z,.084,.146,h*.86,7,bark)
 lump(x,y,z,r,r*1.05,r,colors[0])
 for(let i=0;i<5;i++){
 const a=i*2*Math.PI/5
 lump(x+Math.cos(a)*r*.56,y+range(-.25,.37)*r,z+Math.sin(a)*r*.54,r*.65,r*.74,r*.65,pick(colors))
 }
}

const ripples=[],birds=[],updates=[]
const focus={sunset:1.85,bridge:1.8,rocks:2.1,baraga:2.85,jampot:1.62,eagle:1.8,falls:2,quincy:2.65,snow:2.75,bohemia:2.65}[file]??2.43
if(file==='presque'){
box(0,-.375,0,10,.75,7,'#197f99')
box(0,.002,0,9.998,.012,6.998,'#2196ac')
const coast=x=>1.17-.94*Math.exp(-((x-.65)**2)/2)+.24*Math.sin(2.1*x)
box(0,.88,-1.52,8.74,1.78,3.34,'#282a30')
for(let i=0;i<13;i++){
 const x=-4.28+i*.71,z=coast(x)
 for(let j=0;j<6;j++){
 const v=z-(z+2.81)*j/5
 rock(x+range(-.09,.09),v,range(.54,.69),range(.63,.79),2.03+range(-.20,.26)+j*.058)
 }
 for(let j=0;j<5;j++)lump(x+range(-.35,.35),.038,z+range(.57,.88),range(.17,.39),range(.06,.17),range(.15,.28),pick(['#c2f2ed','#e2fffa','#9ce1e1']))
}
for(const [x,z,r,h] of [[-3.55,2.44,.38,.48],[-2.8,2.67,.22,.22],[-2.28,2.15,.39,.41],[-1.3,2.54,.33,.26],[-.61,2.58,.39,.57],[.02,2.37,.29,.29],[.38,2.64,.24,.28],[1.75,2.66,.33,.24],[2.06,2.34,.49,.44],[2.54,2.71,.49,.42],[2.87,2.36,.42,.51],[3.2,2.78,.33,.18],[3.62,2.14,.29,.26]]){
 rock(x,z,r,r*.89,h)
 for(let i=0;i<3;i++)lump(x+range(-r,r),.026,z-r,.18,.048,.13,'#b4eeeb')
}
;[[-4,-2.43,3.35,.89,3],[-3,-2.5,3.9,1,0],[-1.95,-2.37,4.28,1.05,2],[-.75,-2.39,3.48,.83,0],[.54,-2.58,3.91,.93,1],[1.64,-2.46,3.18,.85,2],[2.8,-2.45,3.41,.95,2],[3.86,-2.42,2.83,.74,1],[-2.58,-1.24,3.61,.86,0],[3.63,-1.26,3.52,.84,2],[2.38,-.91,2.93,.72,2]].forEach(a=>maple(...a))
;[[-4.22,.63,2.26],[-3.87,-.73,3.34],[-3.41,.21,2.55],[-2.84,.43,2.03],[-2.21,-.06,2.74],[-1.53,.11,2.2],[-1.54,-1.45,3.34],[-.84,-.85,2.68],[-.1,-1.32,3.33],[.72,-1.04,2.18],[1.36,-1.56,3.08],[1.28,.09,2.28],[2,.44,2.11],[2.95,.23,2.46],[4.28,.16,2.66],[4.24,-1.88,3.51],[-4.25,-2.66,2.67]].forEach(a=>pine(...a))
rock(-.16,1.08,.85,.66,2.39,'#4d4944')
function visitor(x,c,cap){
 const y=2.39,z=1.19
 for(const dx of [-.055,.055])box(x+dx,y+.12,z,.065,.24,.086,'#21232a')
 cone(x,y+.344,z,.089,.119,.292,8,c)
 cone(x,y+.534,z,.081,.081,.125,8,'#d79558')
 cone(x,y+.622,z,.079,.107,.098,8,cap)
 cone(x,y+.586,z,.117,.117,.029,8,c)
}
// Low brush along the back rim, with broken surf against the basalt.
for(let i=0;i<23;i++){
 const x=-4.12+i*.37
 lump(x,2.48,-2.88,.34,range(.24,.57),.34,pick(['#385e2d','#5b7927','#215038','#a43c09']))
 lump(x,.039,-3.39,.32,.13,.1,'#c0efec')
}
for(const side of [-1,1])for(let i=0;i<15;i++){
 const z=-2.97+i*.31
 lump(side*4.82,.058,z,.16,.12,.3,'#bde6e3')
}
pine(-.6,-2.98,2.45)
pine(2.37,-2.96,2.12)
maple(3.08,-.16,2.15,.57,1)
maple(-.92,-.44,2.48,.56,3)
visitor(-.37,'#ec4420','#fb4521')
visitor(.015,'#ffbd14','#ffdb39')
batch()

for(let i=0;i<144;i++){
 const x=range(-4.72,4.72),z=range(-3.39,3.39)
 if(z<coast(x)+.7&&Math.abs(x)<4.42)continue
 const line=new T.Mesh(new T.BoxGeometry(range(.09,.37),.009,.022),new T.MeshBasicMaterial({color:pick(['#e3f6dc','#96e0e1','#75cbd4'])}))
 line.position.set(x,.023,z)
 scene.add(line)
 ripples.push([line,x,i])
}

for(let j=0;j<3;j++){
 const group=new T.Group()
 for(const s of [-1,1]){
 const wing=new T.Mesh(new T.BoxGeometry(.245,.033,.046).translate(s*.122,0,0),new T.MeshBasicMaterial({color:0xfffdf1}))
 group.add(wing)
 }
 scene.add(group)
 birds.push(group)
}

}else{
 build(file,{T,add,box,cone,lump,batch,rock,pine,maple,rnd,range,pick,scene,updates})
 batch()
}
function update(t){
 for(const [l,x,i] of ripples){
 l.position.x=x+.07*Math.sin(t*1.2+i)
 l.scale.x=.66+.34*Math.sin(i+t*2)
 }
 birds.forEach((g,i)=>{
 const u=t*.28+i*.38
 g.position.set(1.28+i*.72+.72*Math.sin(u),3.7+.26*Math.sin(t*1.42+i*2),1.37+.44*Math.cos(u))
 g.rotation.y=-.22+.24*Math.sin(u)
 g.children.forEach((m,j)=>m.rotation.z=(j?1:-1)*(.37+.28*Math.sin(t*3.4+i)))
 })
 for(const update of updates)update(t)
}
function dispose(){
 scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})
 sun.shadow.dispose()
}
return {scene,focus,update,dispose}
}

const vertical=new T.Vector3(0,1,0)
function setView(camera,focus,yaw){
 camera.position.set(10,focus+8.37,19).applyAxisAngle(vertical,yaw)
 camera.lookAt(0,focus,0)
}

function makeView(canvas){
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const camera=new T.OrthographicCamera(-7,7,6,-6,.1,100)
const size=new T.Vector2()
function resize(w=canvas.clientWidth,h=canvas.clientHeight){
 // Reassigning canvas dimensions clears the frame, even for an unchanged size.
 if(!w||!h||w===size.x&&h===size.y)return
 size.set(w,h)
 renderer.setSize(w,h,false)
 const half=Math.max(frameHeight,frameWidth*h/w)/2
 Object.assign(camera,{left:-half*w/h,right:half*w/h,top:half,bottom:-half})
 camera.updateProjectionMatrix()
 return true
}
function render(model,t){
 model.update(t)
 renderer.render(model.scene,camera)
}
function dispose(){
 renderer.dispose()
 renderer.forceContextLoss()
}
return {camera,resize,render,dispose}
}

// The carousel needs just one renderer. Side landmarks remain static images.
export function createPreview(canvas){
 const view=makeView(canvas)
 let file,model
 function draw(next,yaw,t){
  if(next!==file){
   model?.dispose()
   model=makeScene(next)
   file=next
  }
  // Use the same aspect as the still so the current frame can open in the dialog.
  view.resize(frameWidth*25,frameHeight*25)
  setView(view.camera,model.focus,yaw)
  view.render(model,t)
 }
 return {draw,dispose(){model?.dispose();view.dispose()}}
}

export function mount(canvas,controls,toggle,file="presque",pose){
const $=id=>controls.querySelector('[data-action="'+id+'"]')
const view=makeView(canvas),model=makeScene(file),{camera}=view
const ctrl=new OrbitControls(camera,canvas)
ctrl.enablePan=false
ctrl.enableDamping=true
ctrl.dampingFactor=.085
ctrl.rotateSpeed=.67
ctrl.minPolarAngle=.31
ctrl.maxPolarAngle=1.54
ctrl.minZoom=.78
ctrl.maxZoom=2.65
ctrl.target.set(0,model.focus,0)
setView(camera,model.focus,0)
ctrl.update()
ctrl.saveState()
if(pose)setView(camera,model.focus,pose.yaw)
let last,t=pose?.t??0,held=false,resumeAt=performance.now()+900
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
let playing=toggle.dataset.playing==null?!reduce.matches:toggle.dataset.playing==='true'
let spinning=toggle.dataset.spin==null?!reduce.matches:toggle.dataset.spin==='true'
function rest(){resumeAt=performance.now()+2700;ctrl.autoRotate=false}
function sync(){
 const on=playing&&spinning
 if(!on)ctrl.autoRotate=false
 $('spin').setAttribute('aria-pressed',on)
 $('spin').innerHTML=on?'Ⅱ &nbsp; Pause spin':'↻ &nbsp; Auto-spin'
 toggle.textContent=playing?'Pause animation':'Play animation'
}
ctrl.addEventListener('start',()=>{held=true;rest()})
ctrl.addEventListener('end',()=>{held=false;rest()})
$('spin').onclick=()=>{
 spinning=!(playing&&spinning)
 if(spinning){playing=true;resumeAt=0;toggle.dataset.playing=true}
 toggle.dataset.spin=spinning
 sync()
}
function reset(){rest();ctrl.enableDamping=false;ctrl.update();ctrl.reset();ctrl.enableDamping=true}
$('home').onclick=reset
function zoom(factor){rest();camera.zoom=T.MathUtils.clamp(camera.zoom*factor,ctrl.minZoom,ctrl.maxZoom);camera.updateProjectionMatrix()}
$('plus').onclick=()=>zoom(1.18)
$('minus').onclick=()=>zoom(1/1.18)
canvas.onkeydown=e=>{
 if(e.key==='Home')return reset()
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault()
 e.stopPropagation()
 rest()
 const v=new T.Spherical().setFromVector3(camera.position.clone().sub(ctrl.target))
 v.theta+=({ArrowLeft:.24,ArrowRight:-.24}[e.key]||0)
 v.phi+=({ArrowUp:-.1,ArrowDown:.1}[e.key]||0)
 camera.position.setFromSpherical(v).add(ctrl.target)
 ctrl.update()
}
toggle.onclick=()=>{
 playing=!playing
 toggle.dataset.playing=playing
 sync()
}
function preference(){
 playing=spinning=!reduce.matches
 delete toggle.dataset.spin
 delete toggle.dataset.playing
 sync()
}
sync()
reduce.addEventListener('change',preference)
function draw(dt){
 ctrl.update(dt)
 view.render(model,t)
}
function resize(){if(view.resize())draw(0)}
resize()
const observer=new ResizeObserver(resize)
observer.observe(canvas)
function tick(now){
 const dt=last==null?0:Math.min((now-last)/1000,.05)
 last=now
 if(playing)t+=dt
 ctrl.autoRotate=playing&&spinning&&!held&&now>=resumeAt
 // Ease into a 75-second orbit after the visitor lets go.
 ctrl.autoRotateSpeed=.8*T.MathUtils.smoothstep(now-resumeAt,0,1000)
 draw(dt)
 frame=requestAnimationFrame(tick)
}
let frame=requestAnimationFrame(tick)
return ()=>{
 cancelAnimationFrame(frame)
 observer.disconnect()
 reduce.removeEventListener('change',preference)
 ctrl.dispose()
 model.dispose()
 view.dispose()
 toggle.onclick=null
}
}
