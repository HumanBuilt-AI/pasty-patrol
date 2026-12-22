import {mountSnowCap} from './snow-cap.mjs'
import {sunlight,marquette,nearest,conditions} from './conditions.mjs'
const root=document.documentElement
const get=id=>document.getElementById(id)
const theme=get('theme'),snow=get('snow')
const sky=get('aurora'),flakes=get('flakes')
const light=sky.getContext('2d'),air=flakes.getContext('2d')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI,random}=Math
let night=false,falling=false,frame=0,previous=0,lastSky=-1e4
let point=marquette,data={reports:[],aurora:null},nextUpdate=0,loading=false
let lightOverride=null,snowOverride=null,precip='dry',strength=0,brightness=1,starsVisible=1
let W,H,cloud=[],cursor={x:-999,y:-999}
const stars=Array.from({length:410},()=>[random(),random(),.25+random()**4*1.2,random()*6])
function reset(){
 W=innerWidth;H=innerHeight
 sky.width=Math.min(W,1120)
 sky.height=Math.min(500,Math.ceil(get('sky').clientHeight))
 flakes.width=W;flakes.height=H
 cloud=Array.from({length:Math.ceil(1.8*Math.min(610,Math.floor(W*H/2000)))},(_,i)=>{
  const d=random()**2
  return {x:random()*(W+120)-60,y:random()*H,r:.7+2.5*d,speed:25+62*d,drift:random()*6,d,i}
 })
 lastSky=-1e4
 if(night)curtains(performance.now()/1000)
 if(falling)flurry(0,0)
}
function curtains(t){
 const w=sky.width,h=sky.height
 light.clearRect(0,0,w,h)
 light.globalCompositeOperation='source-over'
 light.fillStyle='#e2fbff'
 for(const [x,y,r,seed] of stars){
  light.globalAlpha=starsVisible*(.6+.32*sin(t*1.1+seed))*(1-y*.7)
  light.beginPath();light.arc(x*w,y*h,r,0,2*PI);light.fill()
 }
 light.globalAlpha=1
 light.globalCompositeOperation='lighter'
 // Project rippling bands with the brightest edge at the base of each curtain.
 const n=w
 for(let layer=0;layer<2;layer++){
  for(let i=-n*.2;i<n*1.2;i++){
   const u=i/n,k=layer*4.9,tau=t*.27+k
   const a=sin(u*12+tau),b=sin(26*u-1.2*tau+.65*a)
   const x=w*u
   const y=h*(.37+layer*.20+.135*sin(u*6.9+.69*tau)+.074*a+.023*b+.002*sin(162*u+tau))
   const length=h*(.33+.1*cos(13*u+tau)+.04*cos(u*33-tau)+.018*sin(u*353-tau))
   const ray=(.73+.15*sin(u*421+tau*1.6)+.12*sin(u*222+2*tau))
   light.globalAlpha=Math.max(0,Math.min(1,brightness*ray*(layer?.41:.6)*(.67+.31*cos(u*13-.7*tau)+.09*a)))
   const g=light.createLinearGradient(0,-length,0,24)
   g.addColorStop(0,'rgba(94,55,235,0)')
   g.addColorStop(.27,'rgba(118,80,230,.32)')
   g.addColorStop(.62,layer?'rgba(54,130,232,.38)':'rgba(34,232,206,.42)')
   g.addColorStop(.81,layer?'rgba(92,212,217,.68)':'rgba(62,255,163,.77)')
   g.addColorStop(.88,'rgba(37,222,201,.31)')
   g.addColorStop(1,'rgba(14,153,160,0)')
   light.setTransform(1,0,.17+.06*cos(u*4+tau),1,x,y)
   light.fillStyle=g;light.fillRect(-1.1,-length,2.2,length+24)
  }
 }
 light.resetTransform();light.globalAlpha=1
}
let local={},depth=0
function settle(dt){
 depth=Math.min(1,depth+dt*(local.storm?1:strength*.26)/30)
 root.style.setProperty('--snow-depth',(depth*3).toFixed(2)+'px')
}
function flurry(t,dt){
 air.clearRect(0,0,W,H)
 const {speed,gust,direction,storm,showers}=local
 // Meteorological bearings point toward the source. West blows right.
 const bearing=Number.isFinite(direction)?direction*PI/180:null
 const pulse=(.5+.5*sin(.85*t+sin(.31*t)))**3
 const knots=Math.min(60,(speed||0)+Math.max(0,(gust||0)-(speed||0))*pulse)
 const wind=speed==null?13+13*sin(t*.75)+9*sin(.4*t):
  knots*5*(bearing==null?sin(t*.33):-sin(bearing))
 const burst=showers&&precip==='snow'?Math.max(0,sin(.32*t+sin(.13*t)))**4:0
 const density=storm?1.75:[0,.28,.6,1][strength]+burst*.62
 const count=Math.floor(cloud.length*density/1.8)
 if(precip==='snow'&&depth<1&&dt&&Math.floor(t*3)!==Math.floor((t-dt)*3))settle(1/3)
 if(storm){
  air.globalAlpha=.12+.09*pulse
  air.fillStyle='#e2eff8'
  air.fillRect(0,0,W,H)
 }
 for(let i=0;i<count;i++){
  const f=cloud[i]
  if(precip==='rain'||precip==='ice'){
   const ice=precip==='ice'
   const speedRain=320+f.d*420
   const tilt=speed==null?.13+.05*sin(.5*t):-wind/speedRain
   f.y+=dt*speedRain
   f.x-=dt*speedRain*tilt
   if(f.y>H+20){f.y=-16;f.x=random()*(W+20)}
   if(f.x< -10)f.x=W+10
   if(f.x>W+10)f.x=-10
   const length=ice?4+6*f.d:7+13*f.d
   air.strokeStyle=ice?'#83cfff':night?'#a9d9f5':'#426589'
   air.globalAlpha=.25+f.d*.3
   air.lineWidth=.65+.6*f.d
   air.beginPath();air.moveTo(f.x,f.y)
   air.lineTo(f.x-tilt*length,f.y+length);air.stroke()
   if(ice){
    air.fillStyle='#efffff';air.globalAlpha=.92
    air.beginPath();air.arc(f.x,f.y,1+f.d,0,2*PI);air.fill()
   }
   continue
  }
  let dx=f.x-cursor.x,dy=f.y-cursor.y,dist=Math.hypot(dx,dy)
  const push=dist<84?4*(1-dist/84):0
  f.y+=dt*(f.speed*(storm?1.9:1+burst*.5)+knots*.55+push*dy)
  f.x+=dt*(wind*(1+f.d)+ (storm?65*sin(t+f.drift):0)+17*sin(t+f.drift)+push*dx)
  if(f.y>H+10){f.y=-8;f.x=random()*W}
  if(f.x>W+12)f.x=-10
  if(f.x< -12)f.x=W+9
  air.globalAlpha=night?.45+.44*f.d:.82+.18*f.d
  air.fillStyle=night?'#f6ffff':'#fff'
  air.beginPath();air.arc(f.x,f.y,f.r+(night?0:.42),0,2*PI);air.fill()
  if(!night){air.lineWidth=.85;air.strokeStyle='#36597599';air.stroke()}
  if(f.d>.76){
   air.globalAlpha=.15;air.beginPath();air.arc(f.x,f.y,f.r*1.62,0,2*PI);air.fill()
  }
 }
}
function loop(now){
 frame=0
 if(document.hidden||motion.matches)return
 const elapsed=now-previous
 if(night&&scrollY<sky.clientHeight&&now-lastSky>75){
  curtains(now*.001);lastSky=now
 }
 if(falling&&elapsed>30){flurry(now*.001,Math.min(.06,elapsed*.001));previous=now}
 keepGoing()
}
function keepGoing(){
 if(!frame&&!motion.matches&&!document.hidden&&(falling||night&&scrollY<sky.clientHeight))frame=requestAnimationFrame(loop)
}
function setNight(on){
 night=on
 root.classList.toggle('night',on)
 theme.title=on?'Switch to day':'Switch to night'
 theme.setAttribute('aria-label',theme.title)
 document.querySelector('meta[name="theme-color"]').content=on?'#081629':'#e4f2ee'
 if(on)curtains(performance.now()/1000)
 keepGoing()
}
// The station reading stays real even when the visitor changes the scenery.
const cloudPath='<path d="M6.5 19a4.5 4.5 0 0 1-.7-8.94 6.35 6.35 0 0 1 12.4.96 4 4 0 0 1-.2 7.98Z"/>'
const sunIcon='<circle cx="12" cy="12" r="4.3"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>'
const moonIcon='<path d="M21 13A9 9 0 1 1 11 3a7.2 7.2 0 0 0 10 10Z"/>'
const weatherMarks={
 cloud:cloudPath,
 partly:'<path d="M4 12a4 4 0 1 1 7-4M6 2v1M1 8h1M2 3l1 1M12 3l-1 1"/><g transform="translate(4 4) scale(.84)">'+cloudPath+'</g>',
 partlyNight:'<path d="M6 14A6.5 6.5 0 0 1 9 2a5 5 0 0 0 5 6"/><g transform="translate(4 4) scale(.84)">'+cloudPath+'</g>',
 mist:'<path d="M4 7h13M2 12h20M7 17h13"/>',
 rain:'<g transform="translate(0 -3)">'+cloudPath+'</g><path d="M8 19l-1 2m6-2-1 3m6-3-1 2"/>',
 snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l3-1-1-4m12 14-1-4 3-1M4 14l3 1-1 4M18 5l-1 4 3 1"/>'
}
function showReport(el,weather,dark){
 el.replaceChildren()
 if(!weather.station)return
 const reading=document.createElement('span')
 reading.className='reading'
 const shape=weather.icon==='clear'?(dark?moonIcon:sunIcon):
  weatherMarks[dark&&weather.icon==='partly'?'partlyNight':weather.icon]
 reading.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+shape+'</svg>'
 if(Number.isFinite(weather.tempF)){
  const temp=document.createElement('strong')
  temp.textContent=weather.tempF+'°F'
  reading.append(temp)
 }
 reading.append(weather.label)
 el.append(weather.station+' · ',reading)
}

let removeCap, capStill
function paint(){
 const now=new Date()
 const sun=sunlight(now,point)
 const weather=conditions(data,point,now.getTime())
 const glow=lightOverride==null?sun.warmth:0
 const cover=weather.cover
 const dark=lightOverride??sun.night
 const manual=lightOverride!=null||snowOverride!=null
 root.classList.toggle('dawn',sun.dawn)
 root.style.setProperty('--glow',glow)
 root.style.setProperty('--cover',cover*(1-.35*glow))
 // Preserve a soft decorative glow even when the activity forecast is quiet.
 brightness=(.63+weather.activity*1.12)*(1-cover*.45)*(1-glow*.72)
 starsVisible=(1-cover*.92)*(1-glow*.85)
 if(dark!==night||!theme.dataset.ready){
  theme.dataset.ready='true'
  setNight(dark)
 }else if(night)curtains(performance.now()/1000)
 precip=snowOverride==null?weather.kind:snowOverride?'snow':'dry'
 strength=snowOverride==null?weather.strength:snowOverride?2:0
 local=snowOverride==null?weather:{}
 root.classList.toggle('blowing',!!local.storm)
 if(removeCap && (precip!=='snow'||capStill!==motion.matches)){
  removeCap()
  removeCap=null
 }
 if(precip==='snow'&&!removeCap){
  capStill=motion.matches
  removeCap=mountSnowCap(document.querySelector('.tools'),capStill)
 }
 if(precip!=='snow'){depth=0;root.style.removeProperty('--snow-depth')}
 else if(motion.matches&&!depth)settle(15)
 falling=precip!=='dry'
 root.dataset.precip=precip
 snow.setAttribute('aria-pressed',String(precip==='snow'))
 snow.title=precip==='snow'?'Stop snow':'Start snow'
 snow.setAttribute('aria-label',snow.title)
 get('automatic').hidden=!manual
 const report=get('report')
 showReport(report,weather,sun.night)
 report.title=weather.observed?'Station report from '+new Date(weather.observed).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZoneName:'short'}):''
 if(falling)flurry(performance.now()/1000,0)
 keepGoing()
}
async function update(){
 if(document.hidden)return
 paint()
 if(loading||Date.now()<nextUpdate)return
 loading=true
 const controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort(),8500)
 try{
  const response=await fetch('/api/sky',{signal:controller.signal})
  if(!response.ok)throw Error()
  const incoming=await response.json()
  if(!Array.isArray(incoming.reports))throw Error()
  if(incoming.reports.length)data.reports=incoming.reports
  if(incoming.aurora)data.aurora=incoming.aurora
  nextUpdate=Date.now()+600000
  paint()
 }catch{
  // Keep recent observations only. The sun and controls are independent of NOAA.
  nextUpdate=Date.now()+180000
 }finally{clearTimeout(timeout);loading=false}
}
export function setSkyLocation(location,shops){
 point=nearest(location,shops)
 paint()
}
theme.onclick=()=>{lightOverride=!night;paint()}
snow.onclick=()=>{snowOverride=precip!=='snow';paint()}
get('automatic').onclick=()=>{
 lightOverride=null
 snowOverride=null
 paint()
 theme.focus({preventScroll:true})
}
window.addEventListener('pointermove',e=>{cursor={x:e.clientX,y:e.clientY}},{passive:true})
document.addEventListener('pointerout',e=>{if(!e.relatedTarget)cursor.x=-999})
window.addEventListener('resize',reset)
window.addEventListener('scroll',keepGoing,{passive:true})
document.addEventListener('visibilitychange',update)
motion.addEventListener('change',paint)
reset()
update()
setInterval(update,60000)
