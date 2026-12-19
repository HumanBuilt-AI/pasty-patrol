// One regional response. No coordinates, API keys or visitor-specific requests.
export const config={path:'/api/sky'}
const stations={
 KSAW:'Marquette',KCMX:'Houghton',KESC:'Escanaba',KERY:'Newberry',
 KISQ:'Manistique',KIMT:'Iron Mountain',KIWD:'Ironwood',KANJ:'Sault Ste. Marie',
 KMCD:'Mackinac Island',KCIU:'Kinross'
}
const weather='https://aviationweather.gov/api/data/metar?ids='+Object.keys(stations).join(',')+'&format=json'
const aurora='https://services.swpc.noaa.gov/json/ovation_aurora_latest.json'

async function read(url){
 const response=await fetch(url,{
  headers:{'User-Agent':'PastyPatrol/1.0 (https://pasty-patrol.netlify.app/)'},
  signal:AbortSignal.timeout(3200)
 })
 if(!response.ok)throw Error('Upstream status '+response.status)
 return response.json()
}
// Both feeds include the original METAR. Wind is measured in knots.
function windReport(r){
 const match=(r.rawOb||'').split(' RMK')[0].match(/\b(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT\b/)
 const direction=match?Number(match[1]):r.wdir
 const speed=match?Number(match[2]):r.wspd
 const gust=match?Number(match[3]):r.wgst
 return {direction:Number.isFinite(direction)?direction:null,
  speed:Number.isFinite(speed)?speed:null,gust:Number.isFinite(gust)?gust:null}
}
function reports(rows){
 return rows.filter(r=>Object.hasOwn(stations,r.icaoId)&&Number.isFinite(r.lat)&&Number.isFinite(r.lon)&&
  Number.isFinite(r.obsTime)&&(r.cover||r.wxString)).map(r=>{
   const codes=(r.wxString||'').split(/\s+/).filter(code=>!code.startsWith('VC'))
   const snow=codes.find(code=>/SN|SG|PL|GS/.test(code))
   const rain=codes.find(code=>/RA|DZ|GR/.test(code))
   const ice=codes.find(code=>/FZ(RA|DZ)/.test(code))
   const event=ice||snow||rain
   const wind=windReport(r)
   const fog=codes.some(c=>/FG|BR/.test(c))
   const cover={CLR:0,SKC:0,FEW:.2,SCT:.45,BKN:.8,OVC:1,VV:1}[r.cover]??.5
   return {
    station:stations[r.icaoId],lat:r.lat,lng:r.lon,observed:r.obsTime*1000,
    tempF:Number.isFinite(r.temp)?Math.round(r.temp*1.8+32):null,
    ...wind,showers:!!snow?.includes('SH'),
    blowing:codes.some(c=>c.includes('BLSN')),
    kind:ice?'ice':snow?'snow':rain?'rain':'dry',
    strength:!event?0:event.startsWith('+')?3:event.startsWith('-')||event.includes('DZ')?1:2,
    cover:Math.max(cover,fog ? .86 : 0,event ? .65 : 0),fog
   }
  })
}
// NWS publishes station bulletins separately from the regional JSON feed.
const locations={
 KSAW:[46.341,-87.395],KCMX:[47.1705,-88.4854],KESC:[45.7225,-87.0893],
 KERY:[46.3151,-85.4568],KISQ:[45.9729,-86.1728],KIMT:[45.8134,-88.1129],
 KIWD:[46.5321,-90.126],KANJ:[46.48,-84.3581],KMCD:[45.866,-84.634],KCIU:[46.2531,-84.4773]
}
async function bulletin(icaoId){
 const [lat,lon]=locations[icaoId]
 const response=await fetch('https://tgftp.nws.noaa.gov/data/observations/metar/stations/'+icaoId+'.TXT',{
  headers:{'User-Agent':'PastyPatrol/1.0 (https://pasty-patrol.netlify.app/)'},signal:AbortSignal.timeout(4000)
 })
 if(!response.ok)throw Error('Station status '+response.status)
 const [time,line]=(await response.text()).trim().split(/\r?\n/)
 if(!line?.startsWith(icaoId+' '))throw Error('Bad bulletin')
 const obsTime=Date.parse(time.trim().replaceAll('/','-').replace(' ','T')+':00Z')/1000
 const items=line.split(' RMK')[0].split(/\s+/).slice(2)
 const wxString=items.filter(x=>/^[+-]?(?:MI|PR|BC|DR|BL|SH|TS|FZ)?(?:DZ|RA|SN|SG|PL|GR|GS|BR|FG)+$/.test(x)).join(' ')
 const cover=['OVC','VV','BKN','SCT','FEW','CLR','SKC'].find(s=>items.some(x=>x.startsWith(s)))
 // METAR temperatures precede the dew point. M means below zero.
 const pair=items.find(code=>/^M?\d{2}\/(?:M?\d{2}|\/\/)?$/.test(code))
 const temp=pair?Number(pair.split('/')[0].replace('M','-')):null
 return {rawOb:line,icaoId,lat,lon,obsTime,cover,wxString,temp}
}
async function observations(){
 let rows=[]
 try{
  rows=await read(weather).then(reports)
 }catch(error){console.warn('Regional weather',error.message)}
 const missing=Object.keys(stations).filter(id=>!rows.some(r=>r.station===stations[id]&&r.observed>Date.now()-7200000))
 if(!missing.length)return rows
 const results=await Promise.allSettled(missing.map(bulletin))
 const backup=reports(results.filter(s=>s.status==='fulfilled').map(s=>s.value))
 return [...backup,...rows.filter(r=>!backup.some(b=>b.station===r.station))]
}

function northernLights(grid){
 // Send only the U.P. and the stretch of sky immediately to its north.
 const cells=grid.coordinates.filter(([lon,lat,value])=>lon>=269&&lon<=277&&lat>=45&&lat<=52&&Number.isFinite(value))
 if(!cells.length)throw Error('Missing U.P. forecast')
 return {observed:Date.parse(grid['Observation Time']),forecast:Date.parse(grid['Forecast Time']),cells}
}
export default async function sky(req){
 if(new URL(req.url).search)return new Response(null,{status:400})
 if(req.method!=='GET')return new Response(null,{status:405})
 const [conditions,lights]=await Promise.allSettled([observations(),read(aurora).then(northernLights)])
 const data={reports:conditions.value||[],aurora:lights.value||null}
 if(!data.reports.length&&!data.aurora)return Response.json(data,{status:503,headers:{'Cache-Control':'no-store'}})
 return Response.json(data,{headers:{
  'Cache-Control':'public, max-age=60',
  'Netlify-CDN-Cache-Control':'public, durable, max-age=600, stale-while-revalidate=120',
 }})
}
