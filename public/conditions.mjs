import {miles} from './finder.mjs'

export const marquette={lat:46.544,lng:-87.395}
const rad=Math.PI/180
const {sin,cos,asin,PI}=Math
function smooth(x){
 x=Math.min(1,Math.max(0,x))
 return x*x*(3-2*x)
}
// NOAA fractional-year solar equations. UTC keeps both U.P. time zones and DST aligned.
// https://gml.noaa.gov/grad/solcalc/solareqns.PDF
export function sunlight(now,point){
 const year=now.getUTCFullYear(),start=Date.UTC(year,0,1)
 const a=2*PI*(now-start-43200000)/(Date.UTC(year+1,0,1)-start)
 const correction=229.18*(.000075+.001868*cos(a)-.032077*sin(a)-.014615*cos(2*a)-.040849*sin(2*a))
 const decl=.006918-.399912*cos(a)+.070257*sin(a)-.006758*cos(2*a)+.000907*sin(2*a)-.002697*cos(3*a)+.00148*sin(3*a)
 const minute=now.getUTCHours()*60+now.getUTCMinutes()+now.getUTCSeconds()/60
 const hour=((minute+correction)/4+point.lng-180)*rad
 const lat=point.lat*rad
 const height=asin(sin(lat)*sin(decl)+cos(lat)*cos(decl)*cos(hour))/rad
 // Upper limb at the horizon, with standard refraction.
 const elevation=height+.833
 return {night:elevation<0,dawn:sin(hour)<0,warmth:smooth(1-Math.abs(elevation)/9)}
}
export function nearest(point,list){
 if(!point)return marquette
 return list.reduce((a,b)=>miles(point,b)<miles(point,a)?b:a,marquette)
}
function fresh(time,now){
 return time>now-2*3600000&&time<=now+300000
}
export function conditions(data,point,now){
 const stations=data.reports.filter(s=>fresh(s.observed,now)&&miles(point,s)<85)
 const report=stations.sort((a,b)=>miles(point,a)-miles(point,b))[0]
 const {kind='dry',strength=0,cover=0,fog=false}=report||{}
 const label=kind==='ice'?'Freezing rain':kind!=='dry'?['','Light ','','Heavy '][strength]+kind:
  fog?'Mist':cover>=.95?'Overcast':cover>=.7?'Cloudy':cover>=.3?'Partly cloudy':'Clear'
 let activity=0
 const forecast=data.aurora
 if(fresh(forecast?.observed,now)&&forecast.forecast>=now-1800000){
  // Include aurora just north of the horizon with decreasing weight.
  for(const [lon,lat,value] of forecast.cells){
   const dx=Math.abs(lon-360-point.lng),dy=lat-point.lat
   if(dx<=1.5&&dy>=-1&&dy<=4)activity=Math.max(activity,value/(1+.38*Math.abs(dy)+.3*dx))
  }
 }
 const icon=kind==='ice'?'rain':kind!=='dry'?kind:fog?'mist':cover>=.7?'cloud':cover>=.3?'partly':'clear'
 const storm=kind==='snow'&&(strength===3||report.blowing)&&Math.max(report.speed||0,report.gust||0)>=30
 return {icon,storm,speed:report?.speed,gust:report?.gust,direction:report?.direction,showers:report?.showers,station:report?.station,tempF:report?.tempF,label:label[0].toUpperCase()+label.slice(1),
  kind,strength,cover,activity:smooth(Math.sqrt(activity/40)),
  summary:report?report.station+' · '+label[0].toUpperCase()+label.slice(1):'',
  observed:report?.observed}
}
