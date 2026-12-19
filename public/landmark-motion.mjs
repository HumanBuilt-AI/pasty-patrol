// Coordinates are in the illustration's own space, scaled to 240 units wide.
export function animatePlace(container,image,file,toggle){
 const canvas=document.createElement('canvas')
 canvas.setAttribute('aria-hidden','true')
 container.append(canvas)
 const ctx=canvas.getContext('2d')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let running=toggle.dataset.playing==null?!reduced.matches:toggle.dataset.playing==="true",frame,last=0,t=0
 const {sin,cos,PI}=Math
 function oval(x,y,w,h,color,alpha=1,angle=0){
  ctx.globalAlpha=alpha
  ctx.fillStyle=color
  ctx.beginPath()
  ctx.ellipse(x,y,w,h,angle,0,2*PI)
  ctx.fill()
 }
 function glint(x,y,r){
  const a=Math.max(0,cos(t*1.65))**8
  oval(x,y,r*a,.48,'#fffde0',a)
  oval(x,y,.45,r*a,'white',a)
 }
 function water(x,y,w,h){
  for(let i=0;i<19;i++){
   const u=(i*37%97)/97
   const a=Math.max(0,sin(2*t+i*8))**3
   oval(x+u*w+sin(t+i)*2,y+(i*13%23)/23*h,1+a*2,.34,'#fffbd4',a*.86)
  }
 }
 function gulls(){
  for(let i=0;i<3;i++){
   const x=((t*12+26-i*10)%300+300)%300-25,y=32+i*3+4*sin(t+i)-15*sin(x/80)
   const flap=2.3*sin(t*5+i)
   ctx.globalAlpha=Math.max(0,Math.min(1,(x-4)/20,(230-x)/20))
   ctx.strokeStyle='#385961'
   ctx.lineWidth=.75
   ctx.beginPath()
   ctx.moveTo(x-4,y-flap)
   ctx.quadraticCurveTo(x-2,y-1,x,y+1)
   ctx.quadraticCurveTo(x+2,y-1,x+4,y-flap)
   ctx.stroke()
  }
 }
 function draw(){
  ctx.clearRect(0,0,240,240)
  if(file==='snow'||file==='bohemia'){
   for(let i=0;i<84;i++){
    const y=(i*31.7+t*(10+i%9))%155
    oval(25+(i*47.3)%187+6*sin(t+i+y/35),y,.48+i%3*.22,.65+i%3*.22,'white',sin(PI*y/155))
   }
  }else if(file==='falls'){
   for(let i=0;i<64;i++){
    const u=i/64,p=(t*1.65+i*.618)%1
    oval(58+107*u-3*p,87+17*u+35*p*p,.34,1+p*3,'#fff9cd',.82*sin(PI*p),.09)
    oval(53+110*u,122+18*u-3*sin(PI*p),1.6,1.2,'white',.75*(1-p))
   }
  }else if(file==='jampot'||file==='quincy'||file==='baraga'){
   for(let i=0;i<10;i++){
    const p=(t*.115+i*.317)%1
    const x=(i*73%186)+22+13*sin(t*1.4+i)+12*p
    oval(x,32+105*p+i%4*6,1.7,.8+.45*sin(i+4*t),['#df681a','#fabe32','#b94511'][i%3],sin(PI*p),i+t*2)
   }
   if(file==='baraga')glint(104,6,6)
   if(file==='quincy')glint(80,27,3)
  }else if(file==='eagle'){
   water(16,126,145,5)
   glint(152,20,5)
  }else if(file==='bridge'){
   water(44,99,119,8)
   for(const [x,y] of [[69,6],[77,2],[165,18],[172,12]])oval(x,y,1.25,1.25,'#ff3821',.5+.5*cos(t*3))
  }else if(file==='sunset'){
   for(let i=0;i<11;i++)oval(192-i*1.65+sin(i+t)*4,85+i*3,6+4*sin(i+t*2),.55,'#ffda68',.55+.4*cos(i+t*3))
  }else{
   gulls()
   if(file==='rocks')water(32,108,113,9)
   else water(70,127,70,7)
  }
  ctx.globalAlpha=1
 }
 function resize(){
  const h=240*image.naturalHeight/image.naturalWidth
  if(!h||!container.clientWidth)return
  const w=Math.min(container.clientWidth,container.clientHeight*240/h)
  canvas.style.width=w+'px'
  canvas.style.height=w*h/240+'px'
  canvas.width=960
  canvas.height=Math.round(4*h)
  ctx.setTransform(4,0,0,4,0,0)
  draw()
 }
 function tick(now){
  if(now-last>=32){
   t+=Math.min(.06,(now-last)/1000)
   last=now
   draw()
  }
  frame=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(frame)
  toggle.dataset.playing=running
  toggle.textContent=running?'Pause animation':'Play animation'
  if(running)frame=requestAnimationFrame(tick)
 }
 function preference(){running=!reduced.matches;sync()}
 const observer=new ResizeObserver(resize)
 observer.observe(container)
 image.onload=resize
 toggle.onclick=()=>{running=!running;sync()}
 reduced.addEventListener('change',preference)
 resize()
 sync()
 return ()=>{
  cancelAnimationFrame(frame)
  observer.disconnect()
  reduced.removeEventListener('change',preference)
  canvas.remove()
  image.onload=null
 }
}
