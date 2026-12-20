import {searchScout} from './scout.mjs'

export function setupScout({directory,locate,showDetail}){
 const get=id=>document.getElementById(id)
 const dialog=get('scout'), log=get('chatLog'), input=get('question'), pane=get('conversation')
 let previous={}, revision=0
 function add(parent,tag,text,style){
   const el=document.createElement(tag)
   el.textContent=text
   if(style)el.className=style
   parent.append(el)
   return el
 }
 function ask(text){
   if(!text)return
   const turn=++revision
   input.value=''
   input.blur()
   const {shops,point}=directory()
   const answer=searchScout(text,shops,{point,previous})
   if(answer.scope)previous=answer.scope
   log.querySelectorAll('button:not(.shopHit)').forEach(button=>button.remove())
   const prompt=add(log,'p',text,'prompt')
   add(log,'p',answer.message,'reply')
   if(answer.location){
     const button=add(log,'button','Use my location')
     button.onclick=async()=>{
       button.disabled=true
       button.textContent='Checking location…'
       await locate()
       button.remove()
       if(turn!==revision)return
       if(directory().point)ask(text)
       else{
         add(log,'p','Location unavailable. Try a town name instead.','reply')
         pane.scrollTop=pane.scrollHeight
       }
     }
   }
   const rows=answer.rows||[]
   let index=0
   function more(){
     for(const row of rows.slice(index,index+3)){
       const s=row.shop
       const button=add(log,'button',s.name+'  ›','shopHit')
       const distance=row.distance==null?'':' · ~'+row.distance.toFixed(1)+' mi'
       add(button,'span',s.city+distance+' · '+row.label+' · '+row.hours)
       if(answer.notes)add(button,'small',s.note)
       button.onclick=()=>showDetail(s)
       index++
     }
     if(index<rows.length){
       const button=add(log,'button','Show more ('+(rows.length-index)+')')
       button.onclick=()=>{button.remove();more()}
     }
   }
   more()
   prompt.scrollIntoView({block:'start'})
 }
 get('ask').onclick=()=>dialog.showModal()
 get('closeChat').onclick=()=>dialog.close()
 get('restartChat').onclick=()=>{
   revision++
   previous={}
   log.replaceChildren()
   input.value=''
   pane.scrollTop=0
 }
 get('suggestions').onclick=e=>{if(e.target.matches('button'))ask(e.target.textContent)}
 get('chatForm').onsubmit=e=>{e.preventDefault();ask(input.value.trim())}
}
