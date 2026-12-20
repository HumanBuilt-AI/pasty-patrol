import {results} from './finder.mjs'

const clean = text => text.toLowerCase().replace(/[’'.]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const contains = (text,term) => (' '+text+' ').includes(' '+term+' ')
const topics = [
 ['frozen',/\bfrozen\b/i],
 ['veggie',/\b(vegetarian|veggie|vegetable)\b/i],
 ['breakfast',/\bbreakfasts?\b/i],
 ['chicken',/\bchicken\b/i],
 ['rutabaga',/\brutabagas?\b/i],
 ['drive-through',/\bdrive[- ]?(through|thru)\b/i]
]
const help = 'Try a town or shop name, “open now”, “order online” or “frozen pasties”.'
export function searchScout(text,shops,{point,now,previous={}}={}){
 const q=clean(text)
 if(!shops.length)return {message:'The directory isn’t available yet. Try again in a moment.'}
 if(/\b(vegan|gluten|allerg\w*|dairy|nut|ship\w*|deliver\w*|prices?|cost|without|except|not|no)\b/.test(q))
   return {message:'I can’t verify that from the listings. Search by shop or town to get a phone number and check directly.'}
 if(/\b(tomorrow|tonight|yesterday|weekends?|next|later|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d+)\b/.test(q))
   return {message:'I can check what’s open now. For weekly hours, search by town or shop and tap a listing.'}
 const cities=[...new Set(shops.map(s=>s.city))].filter(city=>contains(q,clean(city)))
 if(cities.length>1)return {message:'I can search one town at a time. Which town should I check first?'}
 const city=cities[0]
 const matches=shops.filter(s=>{
   const name=clean(s.name.split('·')[0])
   const first=name.split(' ')[0]
   return contains(q,name)||(!['the','iron','east','tom','taste','au','three','prime','bread','cookie','silver'].includes(first)
     && (contains(q,first)||(first.endsWith("s")&&contains(q,first.slice(0,-1))))) || (q.length>=3 && name.startsWith(q+' '))
 })
 if(!city&&!matches.length&&/\b(in|near|around) (?!me\b|here\b|the up\b|the upper peninsula\b)\w/.test(q))
   return {message:'I couldn’t match that place to a town in the directory. Try another town or “near me”.'}
 const topic=topics.find(([,pattern])=>pattern.test(q))
 const online=/\b(order|ordering|orders|online)\b/.test(q)
 const open=/\bopen\b/.test(q)&&!q.includes('what time')
 const near=/\b(near me|near here|nearby|closest|nearest|around me)\b/.test(q)
 const follow=/^(and |what about |how about |only |which ones|any of |there\b)/.test(q)||q.endsWith(' there')
 if(!city&&!matches.length&&!topic&&!online&&!open&&!near&&!/^(all( shops)?|shops|pasties|hours)$/.test(q))
   return {message:help}
 const scope={
   ids:matches.length?matches.map(s=>s.id):(follow&&!city&&!near?previous.ids:null),
   city:city||(!near&&!matches.length&&follow?previous.city:null),
   topic:topic?.[0]||(follow?previous.topic:null),
   online:online||(follow&&previous.online),
   open:open||(follow&&previous.open),
   near:near||(!city&&follow&&previous.near)
 }
 if(scope.near&&!point)return {message:'Use your location to sort by distance, or type a town instead.',location:true}
 const filter=topics.find(([name])=>name===scope.topic)
 const pool=shops.filter(s=>(!scope.city||s.city===scope.city)&&(!scope.ids||scope.ids.includes(s.id))
   &&(!scope.online||s.order)&&(!filter||filter[1].test(s.note||'')))
 const rows=results(pool,{point,now,all:true}).rows.filter(row=>!scope.open||row.open)
 const where=scope.city?' in '+scope.city:' across the U.P.'
 const criteria=[scope.open&&'open now',scope.online&&'online ordering link',filter&&filter[0]+' in the notes'].filter(Boolean)
 const summary=criteria.length?' · '+criteria.join(' · '):''
 const message=(rows.length?rows.length+(rows.length===1?' listing':' listings'):'No confirmed matches')+where+summary+'.'
   +(filter?' Call ahead to confirm availability.':'')+(point&&rows.length?' Nearest first, as the crow flies.':'')
 return {message,rows,scope,notes:!!filter}
}
