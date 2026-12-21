import {setupRecipe} from './recipe.mjs'
import {setupScout} from "./scout-ui.mjs"
import {animatePlace} from './landmark-motion.mjs'
import {setSkyLocation} from './sky.mjs'
import {days,results,status,localTime,displayHours,clock,miles} from './finder.mjs'
const $=id=>document.getElementById(id)
const glyphs={
 call:'<path d="M6.7 3h-2A1.7 1.7 0 0 0 3 4.9C4 13 11 20 19.1 21a1.7 1.7 0 0 0 1.9-1.7v-2.1c0-.7-.45-1.3-1.1-1.55l-3.5-1.4a1.4 1.4 0 0 0-1.6.36L13.4 16A13.7 13.7 0 0 1 8 10.6l1.4-1.4c.43-.45.57-1.1.32-1.66L8.25 4A1.7 1.7 0 0 0 6.7 3Z"/>',
 map:'<path d="m2.5 5.5 6-2 7 2 6-2v15l-6 2-7-2-6 2zm6-2v15m7-13v15"/>',
 order:'<path d="M4 7h16l1 12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM8.5 9V6a3.5 3.5 0 0 1 7 0v3"/>',
 website:'<circle cx="12" cy="12" r="9.4"/><ellipse cx="12" cy="12" rx="4.2" ry="9.4"/><path d="M3 12h18"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5 5"/>',
 location:'<path d="m3 11 18-8-8 18-2-8z" fill="currentColor"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-14 4h1m3 0h1m3 0h1m-9 3h1m3 0h1"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>',
 next:'<path d="m9 5 7 7-7 7"/>',
 pin:'<path d="M19 10q0 4.5-7 11.5Q5 14.5 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 star:'<path d="m12 2 3 6.2 6.8 1-4.9 4.8 1.1 6.8-6-3.2-6 3.2L7.1 14 2.2 9.2l6.8-1Z"/>',
 menu:'<path d="M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h3"/>'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+glyphs[k]+'</svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const link=(url,body,attr='')=>'<a href="'+esc(url)+'" '+attr+(url.startsWith('tel:')?'':' target="_blank" rel="noopener noreferrer"')+'>'+body+'</a>'
const address=s=>s.street+', '+s.city+', MI'
const tel=s=>'tel:+1'+s.phone
const apple=/iPad|iPhone|Macintosh/.test(navigator.userAgent)
const map=s=>(apple?'https://maps.apple.com/?q=':'https://www.google.com/maps/search/?api=1&query=')+encodeURIComponent(address(s))
const destinations={
 rocks:'Miners Castle Overlook, Miners Castle Road, Munising, MI',
 snow:'Keweenaw Snow Gauge, US-41, Mohawk, MI',
 bridge:'Bridge View Park, St Ignace, MI',
 quincy:'49750 US-41, Hancock, MI 49930',
 eagle:'Eagle River Public Beach, Eagle River, Keweenaw County, MI',
 jampot:'6500 State Highway M26, Eagle Harbor, MI 49950',
 falls:'Upper Tahquamenon Falls Parking Lot, Paradise, MI',
 presque:'Black Rocks, Presque Isle Park, Peter White Drive, Marquette, MI',
 bohemia:'6532 Lac La Belle Road, Mohawk, MI 49950',
 baraga:"17570 US-41, L'Anse, MI 49946",
 sunset:'Sunset Point, Presque Isle Park, Peter White Drive, Marquette, MI'
}
const route=file=>(apple?'https://maps.apple.com/?dirflg=d&daddr=':'https://www.google.com/maps/dir/?api=1&destination=')+encodeURIComponent(destinations[file])
const landmarks=[
 ['rocks','Pictured Rocks','Munising','Iron and copper leave streaks of orange and green on the sandstone.'],
 ['snow','Keweenaw Snow Gauge','North of Mohawk','That giant thermometer on US-41 measures snow in feet, not degrees.'],
 ['bridge','Mackinac Bridge','St. Ignace','The Mighty Mac connects St. Ignace to Mackinaw City across the Straits.'],
 ['quincy','Quincy Mine','Hancock','A giant steam hoist once hauled copper ore up from deep beneath Hancock.'],
 ['eagle','Eagle River Lighthouse','Eagle River','Look for the lantern room tucked into the roof. The lighthouse is a private home, so enjoy the view from the public beach.'],
 ['jampot','The Jampot','Near Eagle River','The monks make wild berry preserves just down the road from Jacobs Falls.'],
 ['falls','Tahquamenon Falls','Paradise','That root beer color comes from tannins in the swamps upstream.'],
 ['presque','Presque Isle Park','Marquette','The Black Rocks at the edge of Lake Superior are 1.7 billion years old.'],
 ['bohemia','Mount Bohemia','Lac La Belle','Lake Superior supplies the powder. The skiers make the first tracks.'],
 ['baraga','Bishop Baraga Shrine','Between Baraga and L’Anse','Bishop Baraga looks out over Keweenaw Bay from Red Rocks Bluff. The snowshoes in his hand are 26 feet long.'],
 ['sunset','Sunset Point at Presque Isle','Marquette','Grab a seat on the west side of the park and watch the sun slip behind Lake Superior.']
]
let current=0,shops=[],point=null,all=false,locationRequest=null,selected=null
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const place=$('place')
const ring=$('landmark'),n=landmarks.length
let position=9,frame,drag,centerTap=false
const wrap=x=>((x%n)+n)%n
const offset=x=>wrap(x+n/2)-n/2
const slides=landmarks.map(([file,name],i)=>{
 const img=i===0?$('art'):new Image()
 img.alt=''
 img.draggable=false
 if(i)img.src='previews/'+file+'.webp'
 ring.append(img)
 return img
})
const loadViewer=()=>import('./black-rocks.mjs?v=13')
const dwell=11500
const mobileHeader=matchMedia('(max-width:760px)')
mobileHeader.addEventListener('change',()=>paint(position))
function paint(p){
 position=p
 slides.forEach((img,i)=>{
  const d=offset(i-p),a=Math.abs(d)
  img.hidden=a>=1.85
  if(img.hidden)return
  if(mobileHeader.matches){
   const depth=Math.min(1,a*a*(3-2*Math.min(a,1)))
   img.style.transform='translate(-50%,-50%) translate3d('+d*70+'%,0,0) scale('+(1-.53*depth)+')'
   img.style.opacity=(1-.28*depth)*Math.min(1,(1.85-a)/.85)
   img.style.zIndex=Math.round(100-a*30)
   return
  }
  const angle=d*1.32,depth=(1-Math.cos(angle))/.752
  img.style.transform='translate(-50%,-50%) translate('+Math.sin(angle)*49+'%,'+(-depth*17)+'%) scale('+1/(1+.55*depth)+')'
  img.style.opacity=Math.max(0,1-.32*depth-Math.max(0,a-1)*.7)
  img.style.zIndex=Math.round(100-a*30)
 })
 positionPreview()
}
function showScene(i,velocity=0){
 cancelAnimationFrame(frame)
 current=wrap(i)
 const name=landmarks[current][1]
 ring.title='Enlarge '+name+' · Drag or use arrow keys'
 ring.setAttribute('aria-label',ring.title)
 $('sceneName').textContent=name
 const from=position,delta=offset(current-from),start=performance.now()
 const mobile=mobileHeader.matches
 const duration=mobile?(velocity?300:320+320*Math.min(1,Math.abs(delta))):540
 // Match the release speed where possible, limiting the slope to avoid overshoot.
 const slope=delta?Math.max(0,Math.min(3,velocity*duration/delta)):0
 function tick(now){
  const t=Math.max(0,Math.min(1,(now-start)/duration))
  const glide=t*t*(3-2*t)+slope*t*(1-t)**2
  paint(from+delta*(mobile?glide:1-(1-t)**3))
  if(t<1)frame=requestAnimationFrame(tick)
 }
 if(motion.matches||!delta)paint(current)
 else frame=requestAnimationFrame(tick)
}
ring.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault()
  chooseScene(current+(e.key==='ArrowLeft'?-1:1))
 }
}
ring.onpointerdown=e=>{
 if(!e.isPrimary||e.button)return
 clearTimeout(rotationTimer)
 stopPreview()
 cancelAnimationFrame(frame)
 centerTap=false
 ring.setPointerCapture(e.pointerId)
 drag={start:e.clientX,x:e.clientX,time:e.timeStamp,p:position,v:0,moved:false}
}
ring.onpointermove=e=>{
 if(!drag||!e.isPrimary)return
 const dx=drag.start-e.clientX
 if(!drag.moved&&Math.abs(dx)<5)return
 drag.moved=true
 const unit=ring.clientWidth*(mobileHeader.matches ? .48*.70 : .52)
 const speed=(drag.x-e.clientX)/Math.max(5,e.timeStamp-drag.time)/unit
 drag.v=mobileHeader.matches ? .6*speed+.4*drag.v : speed
 drag.x=e.clientX
 drag.time=e.timeStamp
 paint(drag.p+dx/unit)
}
ring.onpointerup=e=>{
 if(!drag||!e.isPrimary)return
 const {moved,time,v,p}=drag
 drag=null
 const x=(e.clientX-ring.getBoundingClientRect().left)/ring.clientWidth
 const extra=e.timeStamp-time<100?Math.max(-1,Math.min(1,v*115)):0
 if(moved&&mobileHeader.matches){
  const speed=e.timeStamp-time<80?v:0
  const start=Math.round(p)
  const limit=Math.max(1,Math.ceil(Math.abs(position-start)-.1))
  const target=Math.round(position+Math.max(-.45,Math.min(.45,speed*100)))
  chooseScene(Math.max(start-limit,Math.min(start+limit,target)),speed)
 }else if(moved)chooseScene(Math.round(position+extra))
 else if(x<.22||x>.78)chooseScene(current+(x<.5?-1:1))
 else {centerTap=true;chooseScene(current)}
}
ring.onpointercancel=()=>{drag=null;chooseScene(current)}
ring.onclick=e=>{if(e.detail===0||centerTap)openPlace();centerTap=false}
let rotationTimer,paused=motion.matches,sceneVisible=false
// A single low-resolution canvas follows the active slide, including during a drag.
let preview,previewFrame,previewIndex,elapsed=0,pose,previewFailed=false,previewRequest=0
const canvas=document.createElement('canvas')
canvas.setAttribute('aria-hidden','true')
canvas.hidden=true
ring.append(canvas)
function stopPreview(){
 ++previewRequest
 cancelAnimationFrame(previewFrame)
}
function hidePreview(){
 if(previewIndex!=null)slides[previewIndex].style.visibility=''
 canvas.hidden=true
 previewIndex=undefined
 elapsed=0
 pose=null
}
function fallbackPreview(){
 stopPreview()
 hidePreview()
 previewFailed=true
 preview?.dispose()
 preview=null
}
canvas.addEventListener('webglcontextlost',fallbackPreview,{once:true})
function positionPreview(){
 if(previewIndex==null)return
 const img=slides[previewIndex]
 const distance=Math.abs(offset(previewIndex-position))
 if(distance>=1)return hidePreview()
 canvas.style.cssText=img.style.cssText
 canvas.style.visibility='visible'
 // Settle back to the still's angle while gliding to the side.
 if(distance>0)drawPreview(1-distance)
}
function drawPreview(weight=1){
 const phase=elapsed/11000
 const yaw=-.42*Math.sin(Math.PI*phase)**2*weight
 pose={yaw,t:elapsed/1000}
 try{
  preview.draw(landmarks[previewIndex][0],pose.yaw,pose.t)
  return true
 }catch{fallbackPreview();return false}
}
async function startPreview(){
 const id=previewRequest
 if(previewFailed||motion.matches)return
 try{
  if(!preview){
   const module=await loadViewer()
   if(id!==previewRequest||blocked())return
   if(!canvas.getContext('webgl2',{alpha:true,antialias:true}))return fallbackPreview()
   preview=module.createPreview(canvas)
  }
  let last
  function tick(now){
   if(id!==previewRequest||blocked())return
   if(Math.abs(offset(position-current))<.0001){
    if(previewIndex!==current){
     hidePreview()
     previewIndex=current
     positionPreview()
    }
    if(last==null||now-last>=31){
     if(last!=null)elapsed+=Math.min(100,now-last)
     last=now
     if(!drawPreview())return
     slides[current].style.visibility='hidden'
     canvas.hidden=false
    }
   }
   previewFrame=requestAnimationFrame(tick)
  }
  previewFrame=requestAnimationFrame(tick)
 }catch{fallbackPreview()}
}
function blocked(){
 return drag||place.open||paused||!sceneVisible||document.hidden||$('intro').open||$('details').open||$('recipe').open
}
function scheduleScene(){
 clearTimeout(rotationTimer)
 stopPreview()
 if(motion.matches)hidePreview()
 if(!blocked()){
  rotationTimer=setTimeout(()=>chooseScene(current+1),dwell)
  startPreview()
 }
}
function chooseScene(i,velocity){
 showScene(i,velocity)
 scheduleScene()
}
function setPaused(value){
 paused=value
 const button=$('rotate')
 button.classList.toggle('paused',paused)
 button.title=paused?'Play landmarks':'Pause landmarks'
 button.setAttribute('aria-label',button.title)
 scheduleScene()
}
$('rotate').onclick=()=>setPaused(!paused)

motion.addEventListener('change',()=>{
 delete $('motionToggle').dataset.playing
 delete $('motionToggle').dataset.spin
 setPaused(motion.matches)
})
document.addEventListener('visibilitychange',scheduleScene)
for(const dialog of document.querySelectorAll('dialog')){
 new MutationObserver(scheduleScene).observe(dialog,{attributes:true,attributeFilter:['open']})
}
new IntersectionObserver(([entry])=>{
 sceneVisible=entry.isIntersecting
 scheduleScene()
}).observe($('scene'))
showScene(9)
setPaused(paused)

// Running Man. The upper body leads each step. Each boot travels independently
// of its leg so the planted sole can slide along the ground between knee lifts.
function runningMan(mascot){
 const part=name=>mascot.querySelector('.'+name)
 const torso=part('trot'),head=part('nod'),arm=part('swing')
 const legs=['left','right'].map(name=>{
  const [shin,boot]=part(name).children
  return {shin,boot,rest:shin.getAttribute('d'),angle:boot.getAttribute('transform')}
 })
 // Shoulders (drop, lean), chin, arm, then knee x/y and ankle x/y/angle per leg.
 const rest=[0,0,0,0, 92,166,57,172,34, 124,172,149,178,-25]
 const windup=[6,-3,3,-16, 89,174,66,171,12, 136,164,144,181,-10]
 const kick=[4,6,-3,-56, 80,166,61,173,0, 153,158,154,183,-6]
 const raiseLeft=[-5,-5,3,-14, 136,128,123,134,12, 120,164,108,184,0]
 const slide=[5,3,2,16, 134,151,148,173,0, 103,173,68,184,0]
 const raiseRight=[-5,-6,4,-36, 96,161,99,173,0, 154,124,145,143,4]
 const steps=[rest,windup,kick,raiseLeft,slide,raiseRight,kick,raiseLeft,slide,raiseRight,kick,raiseLeft,slide,raiseRight,kick,windup,rest]
 const beat=182
 function pose(ms){
  const i=Math.floor(ms/beat),f=ms/beat-i
  const ease=f*f*(3-2*f)
  const p=steps[i].map((v,j)=>v+(steps[i+1][j]-v)*ease)
  const [drop,lean,nod,swing]=p
  torso.setAttribute('transform','translate(0 '+drop+') rotate('+lean+' 107 145)')
  head.setAttribute('transform','rotate('+nod+' 109 103)')
  arm.setAttribute('transform','rotate('+swing+' 76 116)')
  legs.forEach(({shin,boot},n)=>{
   const [kx,ky,x,y,r]=p.slice(4+n*5)
   const hip=n?117:95
   const joint=n?151:61,ankle=n?177:170
   shin.setAttribute('d','M'+hip+' '+((n?142:138)+drop)+' Q'+kx+' '+ky+' '+x+' '+y)
   boot.setAttribute('transform','translate('+(x-joint)+' '+(y-ankle)+') rotate('+r+' '+joint+' '+ankle+')')
  })
 }
 function reset(){
  for(const el of [torso,head,arm])el.removeAttribute('transform')
  legs.forEach(({shin,boot,rest,angle})=>{
   shin.setAttribute('d',rest)
   boot.setAttribute('transform',angle)
  })
 }
 return {pose,reset,duration:beat*(steps.length-1)}
}
function setupDance(mascot){
 const {pose,reset,duration}=runningMan(mascot)
 let timer,frame,visible=false,first=true
 function schedule(){
  cancelAnimationFrame(frame)
  clearTimeout(timer)
  reset()
  if(!visible||motion.matches||document.hidden||$('intro').open||$('details').open||$('recipe').open)return
  timer=setTimeout(()=>{
   first=false
   const start=performance.now()
   function step(now){
    const ms=Math.max(0,now-start)
    if(ms>=duration)return schedule()
    pose(ms)
    frame=requestAnimationFrame(step)
   }
   frame=requestAnimationFrame(step)
  },first?2400:16000)
 }
 new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=.8
  schedule()
 },{threshold:.8}).observe(mascot)
 motion.addEventListener('change',schedule)
 document.addEventListener('visibilitychange',schedule)
 for(const dialog of document.querySelectorAll('dialog')){
  new MutationObserver(schedule).observe(dialog,{attributes:true,attributeFilter:['open']})
 }
}
const headerMascot=document.querySelector('.brand .mascot')
setupDance(headerMascot)

function actions(s) {
 const links=[['call','Call',tel(s)],['map','Map',map(s)],['order',s.shipping?'Ship':'Order',s.order],['website','Website',s.web]]
 return '<div class="actions">'+links.filter(([, ,url])=>url).map(([key,text,url])=>
 link(url,icon(key)+text,'aria-label="'+esc((s.shipping&&key==='order'?'Order for shipping':text)+' · '+s.name+' in '+s.city)+'"')).join('')+'</div>'
}
function detailStatus(shop,now=new Date()){
 return stateLine({shop,...status(shop,now),distance:point?miles(point,shop):null})
}
function stateLine(row) {
 const {shop:s,hours,label,str,open}=row
 return '<div class="status"><strong class="'+(open?'green':'')+'">'+label+'</strong>'+
   (label==='Seasonal'||str==null||hours==='Closed'?'':'<span>'+hours+' '+s.tz+'</span>')+
   (row.distance!=null?'<span class="miles" title="Approximate straight-line distance">'+icon('location')+(row.distance<.1?'&lt;0.1':row.distance.toFixed(row.distance<10?1:0))+' mi</span>':'')+'</div>'
}
function card(row) {
 const s=row.shop
 return '<article><h2><button class="shop" data-id="'+s.id+'" aria-haspopup="dialog">'+esc(s.name)+icon('next')+'</button></h2>'+
 '<p class="address">'+esc(address(s))+'</p>'+stateLine(row)+actions(s)+'</article>'
}
// Reuse each scene between renders so a change of hours preserves its place.
const detours=[]
function detour(slot){
 if(detours[slot])return detours[slot]
 const start=landmarks.findIndex(([file])=>file==='falls')+slot
 return detours[slot]=landmarkPanel(start)
}
function landmarkPanel(start,onChange){
 const panel=document.createElement('section')
 panel.className='detour'
 panel.setAttribute('aria-label','U.P. landmarks')
 const arrow='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
 panel.innerHTML='<img alt="" loading="lazy"><div class="story">'+
  '<div aria-live="polite" aria-atomic="true"><div class="town">'+icon('pin')+'<span></span></div><h2></h2><p></p></div>'+
  '<div class="browse"><button type="button" aria-label="Previous landmark">'+arrow+'</button>'+
  '<span></span><button type="button" aria-label="Next landmark">'+arrow+'</button></div></div>'
 const image=panel.querySelector('img')
 const [prev,next]=panel.querySelectorAll('button')
 let index=wrap(start)
 function show(delta){
  index=(index+delta+landmarks.length)%landmarks.length
  const [file,name,town,line]=landmarks[index]
  image.src=onChange?slides[index].src:file+'.webp'
  panel.querySelector('.town span').textContent=town
  panel.querySelector('h2').textContent=name
  panel.querySelector('p').textContent=line
  panel.querySelector('.browse span').textContent=(index+1)+' / '+landmarks.length
  if(delta)onChange?.(index)
 }
 prev.onclick=()=>show(-1)
 next.onclick=()=>show(1)
 show(0)
 return panel
}
let stopMotion
function updatePlace(index,opening,initialPose){
 const [file,name]=landmarks[index]
 const directions=$('visit')
 directions.href=route(file)
 const label={eagle:'Directions to the public beach',rocks:'Directions to Miners Castle',bridge:'Directions to Bridge View Park',falls:'Directions to Upper Falls'}[file]||'Get directions'
 directions.innerHTML=icon('location')+label
 directions.setAttribute('aria-label',label+' · '+name)
 stopMotion?.()
 const stage=$('placeArt'),image=stage.querySelector('img'),toggle=$('motionToggle')
 // Keep the carousel frame unchanged until the renderer has drawn at time zero.
 toggle.hidden=true
 // Reserve the controls row before measuring the final dialog position.
 const controls=document.createElement('div')
 controls.className='modelControls'
 controls.style.visibility='hidden'
 controls.innerHTML='<button data-action="spin">↻ &nbsp; Auto-spin</button><button data-action="minus" aria-label="Zoom out">−</button><button data-action="plus" aria-label="Zoom in">+</button><button data-action="home" aria-label="Reset view">⟲</button>'
 stage.after(controls)
 let canvas,dispose
 function cleanup(){
  canvas?.removeEventListener('webglcontextlost',fallback)
  dispose?.()
  canvas?.remove()
  controls.remove()
  image.hidden=false
  toggle.hidden=false
 }
 function fallback(){
  if(!place.open||stopMotion!==cleanup)return
  cleanup()
  stopMotion=animatePlace(stage,image,file,toggle)
 }
 stopMotion=cleanup
 Promise.all([loadViewer(),opening?.finished]).then(([{mount}])=>{
  if(!place.open||stopMotion!==cleanup)return
  canvas=document.createElement('canvas')
  canvas.tabIndex=0
  canvas.className='world'
  canvas.setAttribute('aria-label',name+' in 3D. Drag or use arrow keys to rotate. Pinch or scroll to zoom.')
  if(!canvas.getContext('webgl2',{alpha:true,antialias:true}))return fallback()
  stage.append(canvas)
  dispose=mount(canvas,controls,toggle,file,initialPose)
  canvas.addEventListener('webglcontextlost',fallback)
  image.hidden=true
  controls.style.visibility=''
  toggle.hidden=false
 }).catch(fallback)
}
function openPlace(){
 if(place.open)return
 const source=slides[current].getBoundingClientRect()
 showScene(current)
 const panel=landmarkPanel(current,i=>{chooseScene(i);updatePlace(i)})
 const image=panel.querySelector('img')
 const stage=document.createElement('div')
 // Carry both the camera angle and the animated details through the enlargement.
 let initialPose
 if(previewIndex===current&&pose&&!canvas.hidden){
  try{
   preview.draw(landmarks[current][0],pose.yaw,pose.t)
   image.src=canvas.toDataURL()
   initialPose=pose
  }catch{fallbackPreview()}
 }
 image.loading='eager'
 stage.id='placeArt'
 image.replaceWith(stage)
 stage.append(image)
 panel.querySelector('p').parentElement.insertAdjacentHTML('afterend','<a id="visit" target="_blank" rel="noopener noreferrer"></a>')
 panel.querySelector('h2').id='placeTitle'
 place.append(panel)
 place.showModal()
 place.scrollTop=0
 // The controls and directions affect dialog centering. Measure after layout.
 let opening
 if(!motion.matches&&source.width){
  opening=place.animate([{opacity:0},{opacity:1}],{duration:350,easing:'cubic-bezier(.22,1,.36,1)'})
 }
 updatePlace(current,opening,initialPose)
 if(opening){
  stage.animate([{opacity:0},{opacity:1}],{duration:170,easing:"ease-out"})
  const box=place.getBoundingClientRect(),target=stage.getBoundingClientRect()
  const scale=Math.min(source.width/slides[current].naturalWidth,source.height/slides[current].naturalHeight)/
              Math.min(target.width/slides[current].naturalWidth,target.height/slides[current].naturalHeight)
  const zoom=Number.isFinite(scale)?scale:.45
  const dx=source.x+source.width/2-box.x-box.width/2-zoom*(target.x+target.width/2-box.x-box.width/2)
  const dy=source.y+source.height/2-box.y-box.height/2-zoom*(target.y+target.height/2-box.y-box.height/2)
  opening.effect.setKeyframes([
   {transform:'translate('+dx+'px,'+dy+'px) scale('+zoom+')',opacity:0},
   {opacity:1,offset:.55},
   {transform:'none',opacity:1}
  ])
 }
}
$('closePlace').onclick=()=>place.close()
place.onclose=()=>{place.getAnimations().forEach(a=>a.cancel());stopMotion?.();place.querySelector('.detour')?.remove()}
place.onclick=e=>{
 if(e.target!==place)return
 const b=place.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)place.close()
}
place.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  place.querySelectorAll('.browse button')[e.key==='ArrowLeft'?0:1].click()
 }
}
const {bake,openRecipe}=setupRecipe()

function insertDetours(list){
 const cards=list.querySelectorAll('article')
 // The first break is the recipe. Keep later landmarks eight shops apart.
 if(cards.length){
  cards[Math.min(4,cards.length)-1].after(bake)
  bake.hidden=false
 }
 for(let i=12,slot=0;i<cards.length;i+=8,slot++)cards[i-1].after(detour(slot))
}

function render(){
 const now=new Date()
 const query=$('search').value.trim()
 $('search').placeholder=$('search').clientWidth<200?'Town or shop':'Search by town or shop'
 const {rows,count,total}=results(shops,{point,query,all,now})
 const fallback=!count&&total>0
 $('open').setAttribute('aria-pressed',!all&&!fallback)
 $('all').setAttribute('aria-pressed',all||!!fallback)
 $('count').textContent=count
 $('total').textContent=total
 const et=localTime(now,'ET')
 $('date').textContent=now.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'America/Detroit'})+' · '+clock(et.minute)+' ET'
 $('notice').textContent=fallback&&!all?'No shops '+(query?'matching your search ':'')+'are listed as open now. Showing '+(query?'all matches.':'all shops.'):''
 const signature=JSON.stringify([rows.map(r=>[r.shop.id,r.label,r.hours,r.distance]),point,!!query])
 if($('list').dataset.signature!==signature){
  const content=rows.length?rows.map(card).join(''):'<div class="empty"><h2>No shops found</h2><button id="clear">Clear search</button></div>'

  const focused=document.activeElement
  const article=focused.closest('article')
  const key=article?.querySelector('button').dataset.id
  const index=article?[...article.querySelectorAll('button,a')].indexOf(focused):0
  $('list').innerHTML=content
  if(!query)insertDetours($('list'))
  if(focused.closest('.detour,#bake')&&focused.isConnected)focused.focus({preventScroll:true})
  $('list').dataset.signature=signature
  if(key) (document.querySelector('[data-id="'+key+'"]')?.closest('article')?.querySelectorAll('button,a')[index]||$('search')).focus({preventScroll:true})
 }
 if(selected){
  const state=status(selected,now)
  $('detailStatus').innerHTML=detailStatus(selected,now)
  document.querySelectorAll('dl div').forEach((el,i)=>el.classList.toggle('today',i===state.local.day))
 }
}
function locationState(active,pending=false,message=''){
 const button=$('locate')
 button.setAttribute('aria-pressed',active)
 button.setAttribute('aria-busy',pending)
 button.title=active?'Near me · Sort by name instead':'Sort by distance'
 $('near').textContent=pending?'Locating…':'Near me'
 $('message').textContent=message
}
function locate(){
 locationState(true,true)
 // A late GPS callback must not restore sorting after the user turned it off.
 const request={}
 locationRequest=request
 return new Promise(resolve=>{
  function finish(coords,error){
   if(locationRequest===request){
    locationRequest=null
    point=coords?{lat:coords.latitude,lng:coords.longitude}:null
    setSkyLocation(point,shops)
    const message=error?.code===1?'Location is off. Allow access for distances or search by town.':'Location unavailable. Search by town or try Near me again.'
    locationState(!!point,false,point?'':message)
    if(shops.length)render()
   }
   resolve()
  }
  if(!navigator.geolocation)return finish()
  try{
   navigator.geolocation.getCurrentPosition(
    position=>finish(position.coords), error=>finish(null,error),
    {timeout:9000,maximumAge:120000}
   )
  }catch(error){finish(null,error)}
 })
}
$('locate').onclick=()=>{
 if(!point&&!locationRequest){locate();return}
 locationRequest=null
 point=null
 setSkyLocation(null,shops)
 locationState(false)
 render()
}
function clearSearch({refocus}){
 const input=$('search')
 input.value=''
 if(refocus)input.focus()
 else input.blur()
 if(shops.length)render()
}
// Pointer taps dismiss the keyboard. Keyboard activation returns focus to the field.
$('clearSearch').onclick=e=>clearSearch({refocus:e.detail===0})
$('search').oninput=()=>{if(shops.length)render()}
$('search').onkeydown=e=>{
 // Return can also confirm a character while composing text.
 if(e.key!=='Enter'||e.isComposing||e.keyCode===229)return
 e.preventDefault()
 e.currentTarget.blur()
}
$('all').onclick=()=>{all=true;render()}
$('open').onclick=()=>{all=false;render()}
$('back').onclick=()=>{scrollTo({top:0,behavior:motion.matches?'instant':'smooth'});$('search').focus({preventScroll:true})}

// Request only tiles that intersect this one visible, non-panning map.
function staticMap(s){
 const box=$('tiles'), w=box.clientWidth,h=box.clientHeight
 const z=s.approx?14:15
 const n=2**z, x=(s.lng+180)/360*n, y=(1-Math.asinh(Math.tan(s.lat*Math.PI/180))/Math.PI)/2*n
 const left=x-w/512,top=y-h/512
 for(let i=Math.floor(left);i<left+w/256;i++)for(let j=Math.floor(top);j<top+h/256;j++){
  const tile=new Image(256,256)
  tile.alt=''
  tile.style.left=Math.round((i-left)*256)+'px'
  tile.style.top=Math.round((j-top)*256)+'px'
  tile.onerror=()=>{box.classList.add('failed');box.textContent='View address in Maps'}
  tile.src='https://tile.openstreetmap.org/'+z+'/'+i+'/'+j+'.png'
  box.append(tile)
 }
}
function showDetail(s){
 selected=s
 const row=status(s,new Date())
 const phone=s.phone.replace(/(\d{3})(\d{3})(\d{4})/,'($1) $2-$3')
 const weekly=days.map((day,i)=>'<div class="'+(row.local.day===i?'today':'')+'"><dt>'+day+'</dt><dd>'+displayHours(s.hours[i])+'</dd></div>').join('')
 // Start the detail illustration with a landmark from the shop’s part of the U.P.
 const local={Munising:0,'Au Train':0,Houghton:3,Hancock:3,Calumet:1,Mohawk:4,Laurium:5,Paradise:6,Newberry:6,Marquette:7,Ishpeming:7,Negaunee:7,Baraga:9,"L'Anse":9}
 let scene=s.city==="Mohawk"&&s.name.includes("Slim")?8:local[s.city]??{west:1,central:0,east:2}[s.region]
 $('inside').innerHTML='<div class="introDetail"><h2 id="shop-title">'+esc(s.name)+'</h2><div id="detailStatus">'+detailStatus(s)+'</div></div>'+
 actions(s)+'<div class="about"><p>'+esc(s.note)+'</p>'+(s.caution?'<p class="caution">'+esc(s.caution)+'</p>':'')+
 '<div class="extras">'+(s.menu?link(s.menu,icon('menu')+'View menu','class="menu"'):'')+
 '<button id="readReviews">'+icon('star')+'Google reviews</button></div></div>'+
 '<div class="map">'+link(map(s),'<div id="tiles"></div><div class="marker">'+icon('pin')+'</div>','aria-label="Open address in Maps"')+
 link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors','class="credit"')+'</div>'+
 '<div class="contact">'+link(map(s),icon('pin')+esc(address(s)))+link(tel(s),icon('call')+phone)+'</div>'+
 '<h3>'+(s.seasonal?'In-season hours':'Pasty hours')+' · '+s.tz+'</h3><dl>'+weekly+'</dl>'+
 '<div class="source">'+link(s.source,'Hours source')+' · Checked Dec 17, 2026</div>'+
 '<figure><button id="detailArt"><img alt=""></button><figcaption></figcaption></figure>'
 const detailArt=$('detailArt')
 function updateArt(){
  const [file,label]=landmarks[scene]
  detailArt.querySelector('img').src=file+'.webp'
  detailArt.setAttribute('aria-label',label+' · Show next U.P. landmark')
  detailArt.nextElementSibling.textContent=label
 }
 detailArt.onclick=()=>{scene=(scene+1)%landmarks.length;updateArt()}
 updateArt()
 $('readReviews').onclick=()=>openReviews(s)
 $('details').showModal()
 $('details').scrollTop=0
 staticMap(s)
}
let reviewRequest,shopScroll
function resetReviews(){
 reviewRequest?.abort()
 reviewRequest=null
 $('feedback').replaceChildren()
 $('reviews').hidden=true
 $('inside').hidden=false
 $('details').setAttribute('aria-labelledby','shop-title')
}
$('shopBack').onclick=()=>{
 resetReviews()
 if($('tiles').clientWidth!==shopScroll.width){
  $('tiles').replaceChildren()
  staticMap(selected)
 }
 $('details').scrollTop=shopScroll.top
 $('readReviews').focus({preventScroll:true})
}
function reviewRow(r){
 const author=esc(r.author)
 const avatar=r.photo?'<img width="36" height="36" alt="" referrerpolicy="no-referrer" src="'+esc(r.photo)+'">':''
 return '<li><div class="byline">'+avatar+'<div><b>'+(r.profile?link(r.profile,author):author)+'</b>'+
 '<div class="fine"><span aria-label="'+r.rating+' out of 5 stars" class="stars">'+'★'.repeat(r.rating)+'</span> '+esc(r.age||'')+'</div></div></div>'+
 (r.body?'<p dir="auto">'+esc(r.body)+'</p>':'')+
 '<div class="review-links">'+(r.link?link(r.link,'View review'):'')+(r.flag?link(r.flag,'Report'):'')+'</div></li>'
}
async function openReviews(s){
 if(reviewRequest)return
 const request=reviewRequest=new AbortController()
 const fallback='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.name.split(' · ')[0]+', '+address(s))
 shopScroll={top:$('details').scrollTop,width:$('tiles').clientWidth}
 $('inside').hidden=true
 $('reviews').hidden=false
 $('details').setAttribute('aria-labelledby','review-title')
 $('review-title').textContent=s.name+' · '+s.city
 $('feedback').textContent='Loading Google reviews…'
 $('details').scrollTop=0
 $('shopBack').focus({preventScroll:true})
 try{
  const response=await fetch('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({shop:s.id}),signal:request.signal,cache:'no-store'})
  if(!response.ok)throw Error()
  const data=await response.json()
  if(request.signal.aborted)return
  const rating=data.rating?'<strong>'+Number(data.rating).toFixed(1)+' ★</strong> '+Number(data.count).toLocaleString('en-US')+' ratings':''
  $('feedback').innerHTML='<div class="summary">'+rating+'<span translate="no">Google Maps</span></div>'+
   (data.reviews.length?'<p class="fine">Reviews sorted by relevance</p><ul>'+data.reviews.map(reviewRow).join('')+'</ul>':'<p>No reviews to show yet.</p>')+
   data.providers.map(a=>'<p class="fine">'+(a.link?link(a.link,esc(a.name)):esc(a.name))+'</p>').join('')+
   link(data.url||fallback,'View on Google Maps','class="menu"')
 }catch{
  if(!request.signal.aborted)$('feedback').innerHTML='<p>We couldn’t load reviews here. You can still look up the shop on Google Maps.</p>'+link(fallback,'Find on Google Maps','class="menu"')
 }
}
$('list').onclick=e=>{
 if(e.target.closest('a'))return
 if(e.target.id==='clear')return clearSearch({refocus:true})
 const button=e.target.closest('article')?.querySelector('.shop')
 if(button){button.focus({preventScroll:true});showDetail(shops.find(s=>s.id===button.dataset.id))}
}
$('close').onclick=()=>$('details').close()
$('details').onclick=e=>{
 if(e.target!==$('details'))return
 const b=$('details').getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)$('details').close()
}
$('details').onclose=()=>{resetReviews();selected=null;$('inside').replaceChildren()}
window.addEventListener('resize',()=>{if(selected&&$('reviews').hidden){$('tiles').replaceChildren();staticMap(selected)}})

function splash(){
 if(motion.matches)return
 const intro=$('intro')
 const duration=3400
 const wheel=$('wheel')
 const phase=$('phase')
 const progress=intro.querySelector('.progress')
 const rows=results(shops,{all:true}).rows
 // Roll through a sample of the directory, then land on the first result.
 function reel(target){
  const others=rows.filter(r=>r.shop.name!==target.shop.name)
  const entries=others.filter((_,i)=>i%3===1)
  entries.push(target)
  return entries
 }
 let entries=reel(rows.find(r=>r.open)||rows[0])
 wheel.innerHTML=Array.from({length:7},()=>'<div><b></b><span></span></div>').join('')
 function draw(p){
  const v=3+(1-(1-p)**1.55)*(entries.length-4)
  Array.from(wheel.children).forEach((el,i)=>{
   const k=Math.floor(v)+i-3, offset=k-v
   const row=entries[(k+entries.length)%entries.length]
   el.firstChild.textContent=row.shop.name
   el.lastChild.textContent=row.hours+(row.str?' '+row.shop.tz:'')
   el.style.transform='translateZ(-100px) rotateX('+(-offset*25)+'deg) translateZ(100px)'
   el.style.opacity=Math.max(0,1-Math.abs(offset)*.36)
  })
  progress.style.setProperty('--scan',p)
 }
 let frame,started=false,elapsed=0,lastTime=null,permission
 function rotate(t){
  if(!intro.open)return
  // Count visible animation time only, even when a system prompt freezes the page.
  if(lastTime!==null)elapsed+=Math.max(0,Math.min(t-lastTime,100))
  lastTime=t
  const p=Math.min(1,elapsed/duration)
  draw(p)
  const caption=p<.35?'Scanning '+shops.length+' U.P. shops':p<.73?'Checking local hours':point?'Sorting by distance':'Finding open shops'
  if(phase.textContent!==caption)phase.textContent=caption
  if(p<1)frame=requestAnimationFrame(rotate)
  else intro.close()
 }
 function begin(){
  if(started||!intro.open)return
  started=true
  frame=requestAnimationFrame(rotate)
 }
 function permissionChanged(){
  if(permission.state!=='prompt')begin()
 }
 draw(0)
 // Share the header's SVG paint definitions and Running Man choreography.
 const dancer=headerMascot.cloneNode(true)
 dancer.querySelector('defs').remove()
 $('introMascot').replaceChildren(dancer)
 const dance=runningMan(dancer)
 let danceFrame
 function danceStep(now){
  if(!intro.open)return
  dance.pose(Math.max(0,now-danceStart)%dance.duration)
  danceFrame=requestAnimationFrame(danceStep)
 }
 intro.showModal()
 const danceStart=performance.now()
 danceFrame=requestAnimationFrame(danceStep)
 const stopIntro=()=>intro.close()
 motion.addEventListener('change',stopIntro)
 $('skip').onclick=()=>intro.close()
 // A browser that never answers the location request still has a way through.
 const fallback=setTimeout(()=>{if(permission?.state!=='prompt')begin()},9000)
 intro.onclose=()=>{
  clearTimeout(fallback)
  cancelAnimationFrame(frame)
  cancelAnimationFrame(danceFrame)
  motion.removeEventListener('change',stopIntro)
  dancer.remove()
  permission?.removeEventListener('change',permissionChanged)
 }
 navigator.permissions?.query({name:'geolocation'}).then(result=>{
  if(!intro.open||started)return
  permission=result
  if(permission.state==='prompt'){
   phase.textContent='Share your location to see distances'
   permission.addEventListener('change',permissionChanged)
  }else begin()
 }).catch(()=>{}) // Browsers without geolocation permission queries use the location callback.
 return ()=>{
  if(point)entries=reel(results(shops,{point}).rows[0])
  begin()
 }
}
async function init(){
 try{
  const res=await fetch('./shops.json')
  if(!res.ok)throw Error()
  shops=await res.json()
  render()
  if(location.hash==='#recipe'){
   locationState(false)
   openRecipe()
  }else{
   const ready=splash()
   locate().then(ready)
  }
  const refresh=()=>{if(!document.hidden)render()}
  function nextMinute(){
   setTimeout(()=>{refresh();nextMinute()},60100-(Date.now()%60000))
  }
  nextMinute()
  new ResizeObserver(()=>{$('search').placeholder=$('search').clientWidth<200?'Town or shop':'Search by town or shop'}).observe($('search'))
  document.addEventListener('visibilitychange',refresh)
  window.addEventListener('pageshow',refresh)
 }catch(error){
  $('intro').close()
  $('notice').innerHTML='Couldn’t load the directory. <button id="retry">Try again</button>'
  $('retry').onclick=init
  console.error(error)
 }
}
init()
setupScout({directory:()=>({shops,point}),locate,showDetail})
