import shops from '../../public/shops.json' with {type:'json'}

export const config={
 path:'/api/reviews',
 rateLimit:{windowLimit:10,windowSize:60,aggregateBy:['ip','domain']}
}
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}})
const unavailable=(code=503)=>reply({error:'unavailable'},code)
const https=url=>typeof url==='string'&&url.startsWith('https://')?url:null
const nameWords=name=>name.toLowerCase().replace(/['’]/g,'').match(/[a-z0-9]+/g)
 .filter(word=>!['the','and','of','pasty','pasties','bakery','shop','cafe','company','restaurant','kitchen','store'].includes(word))
const number=address=>address.trim().split(/[\s,]/)[0].toLowerCase()
// Exclude namesakes and other branches, even if the search result looks plausible.
function matches(s,p){
 const loc=p.location
 if(!loc||!p.formattedAddress||!p.displayName?.text)return false
 const km=Math.hypot(111*(loc.latitude-s.lat),77*(loc.longitude-s.lng))
 if(!(km<=5))return false
 const samePhone=p.nationalPhoneNumber?.replace(/\D/g,'').slice(-10)===s.phone
 const sameNumber=number(p.formattedAddress)===number(s.street)
 const words=nameWords(p.displayName.text)
 const sameName=nameWords(s.name.split(' · ')[0]).some(word=>words.includes(word))
 return sameNumber&&(samePhone||sameName)
}
export default async function reviews(req){
 if(req.method!=='POST')return unavailable(405)
 if(req.headers.get('sec-fetch-site')==='cross-site'||!req.headers.get('content-type')?.startsWith('application/json'))return unavailable(403)
 if(+req.headers.get('content-length')>256)return unavailable(413)
 const body=await req.json().catch(()=>null)
 const s=shops.find(shop=>shop.id===body?.shop)
 if(!s)return unavailable(404)
 const key=process.env.GOOGLE_PLACES_API_KEY
 if(!key)return unavailable()
 const signal=AbortSignal.timeout(8500)
 async function places(path,mask,payload){
  const response=await fetch('https://places.googleapis.com/v1/'+path,{
   signal,method:payload?'POST':'GET',
   headers:{'Content-Type':'application/json','X-Goog-Api-Key':key,'X-Goog-FieldMask':mask},
   body:payload?JSON.stringify(payload):undefined
  })
  if(!response.ok){
   console.warn('Google Places request failed',payload?'search':'details',response.status)
   throw new Error('Places unavailable')
  }
  return response.json()
 }
 try{
  const search=await places('places:searchText','places.id',{
   textQuery:[s.name.split(' · ')[0],s.street,s.city,'MI','USA'].join(', '),
   regionCode:'US',languageCode:'en',pageSize:1
  })
  const id=search.places?.[0]?.id
  if(!id)return unavailable(404)
  const place=await places('places/'+encodeURIComponent(id)+'?languageCode=en',
   'displayName,formattedAddress,location,nationalPhoneNumber,googleMapsUri,googleMapsLinks.reviewsUri,rating,userRatingCount,reviews,attributions')
  if(!matches(s,place))return unavailable(404)
  return reply({
   rating:place.rating,count:place.userRatingCount,
   url:https(place.googleMapsLinks?.reviewsUri)||https(place.googleMapsUri),
   providers:(place.attributions||[]).map(a=>({name:a.provider,link:https(a.providerUri)})),
   reviews:(place.reviews||[]).slice(0,5).map(r=>({
    author:r.authorAttribution?.displayName,profile:https(r.authorAttribution?.uri),
    photo:https(r.authorAttribution?.photoUri),rating:r.rating,
    age:r.relativePublishTimeDescription,body:r.originalText?.text||r.text?.text,
    link:https(r.googleMapsUri),flag:https(r.flagContentUri)
   })).filter(r=>r.author)
  })
 }catch{return unavailable(502)}
}
