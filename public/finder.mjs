export const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const clocks = Object.fromEntries(Object.entries({ ET:'America/Detroit', CT:'America/Chicago' })
  .map(([key,timeZone]) => [key, new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle:'h23', year:'numeric', month:'2-digit', day:'2-digit',
    weekday:'long', hour:'2-digit', minute:'2-digit'
  })]))

export function localTime(date, tz) {
  const p = Object.fromEntries(clocks[tz].formatToParts(date).map(({type,value})=>[type,value]))
  return {date:p.year+'-'+p.month+'-'+p.day, day:days.indexOf(p.weekday), minute:+p.hour*60 + +p.minute}
}

function minutes(s) {
  const [h,m] = s.split(':').map(Number)
  return h*60+m
}
function intervals(str) {
  return str ? str.split(',').map(v=>v.trim().split('-').map(minutes)) : []
}
export function clock(n) {
  const hour = Math.floor(n/60)%24
  return (hour%12||12)+(n%60?':'+String(n%60).padStart(2,'0'):'')+' '+(hour<12?'AM':'PM')
}
export function displayHours(str) {
  if(str==null) return 'Call to confirm'
  if(!str) return 'Closed'
  if(str==='00:00-24:00')return 'Open 24 hours'
  return intervals(str).map(([a,b])=>clock(a)+' – '+clock(b)).join(', ')
}
export function dayHours(shop, local) {
  if (shop.exceptions && Object.hasOwn(shop.exceptions,local.date)) return shop.exceptions[local.date]
  if ((shop.opensOn && local.date<shop.opensOn)||(shop.endsOn && local.date>shop.endsOn)) return ''
  if ((shop.recheckAfter && local.date>shop.recheckAfter) || (shop.seasonal && !shop.opensOn && !shop.endsOn)) return null
  return shop.hours?.[local.day]
}
export function status(shop, now) {
  const local=localTime(now,shop.tz)
  const str=dayHours(shop,local)
  const yesterday=localTime(new Date(now.getTime()-(local.minute+240)*60000),shop.tz)
  const previous=intervals(dayHours(shop,yesterday)).find(([a,b])=>a>b && local.minute<b)
  const active=intervals(str).find(([a,b])=>local.minute>=a && (b<a || local.minute<b))
  const open=!!(active||previous)
  const seasonal=shop.seasonal && (!shop.opensOn && !shop.endsOn || shop.opensOn>local.date || shop.endsOn<local.date || shop.recheckAfter<local.date)
  const label=open?'Open':seasonal?'Seasonal':str==null?'Check hours':'Closed'
  const hours=previous?'Until '+clock(previous[1]):seasonal?'Call for dates':displayHours(str)
  return {local,open,label,hours,str}
}
export function miles(point,shop) {
  const rad=Math.PI/180
  const a=Math.sin((shop.lat-point.lat)*rad/2)**2+
    Math.cos(point.lat*rad)*Math.cos(shop.lat*rad)*Math.sin((shop.lng-point.lng)*rad/2)**2
  return 7918 * Math.asin(Math.min(1,Math.sqrt(a)))
}
const normalize = s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'')
export function results(shops,{now=new Date(),point,query='',all=false}={}) {
  const q=normalize(query)
  const matches=shops.filter(s=>normalize(s.name+' '+s.street+' '+s.city).includes(q))
    .map(shop=>({shop,...status(shop,now),distance:point?miles(point,shop):null}))
    .sort((a,b)=>(a.distance-b.distance)||a.shop.name.localeCompare(b.shop.name))
  const available=matches.filter(m=>m.open)
  return {rows:all||!available.length?matches:available, total:matches.length, count:available.length}
}
