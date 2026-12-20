// Each copy has its own SVG paint and clipping IDs.
const artwork=prefix=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -40 1421 1152" class="baker" aria-hidden="true">
 <defs>
  <linearGradient id="${prefix}Gold" x2="0" y2="1"><stop stop-color="#ffcd72"/><stop offset="1" stop-color="#ffb34e"/></linearGradient>
  <linearGradient id="${prefix}Cream" x2="0.2" y2="1"><stop stop-color="#fffdf7"/><stop offset="1" stop-color="#ffeed6"/></linearGradient>
  <linearGradient id="${prefix}Maple" x2="0" y2="1"><stop stop-color="#ffc265"/><stop offset=".38" stop-color="#ffa83d"/><stop offset=".75" stop-color="#f7a03e"/><stop offset="1" stop-color="#cc6528"/></linearGradient>
  <pattern id="${prefix}Plaid" width="108" height="108" patternUnits="userSpaceOnUse" patternTransform="rotate(-7)">
    <rect width="108" height="108" fill="#f14a30"/>
    <path d="M0 26H108M26 0V108" stroke="#361a1e" stroke-width="52" opacity=".58"/>
    <path d="M0 81H108M81 0V108" stroke="#271a1c" stroke-width="7" opacity=".85"/>
    <rect width="52" height="52" fill="#271d1c"/>
  </pattern>
  <path id="${prefix}Puff" d="M-38 4C-68-8-46-48-16-37C1-79 62-60 44-21C79-6 51 37 9 22C-15 60-64 45-38 4Z" fill="url(#${prefix}Cream)" stroke="#39261a" stroke-width="10"/>
  <g id="${prefix}Hand" stroke="#201f1b" stroke-width="14" stroke-linejoin="round" stroke-linecap="round">
    <path fill="url(#${prefix}Plaid)" d="M-91-69C-94-163 39-190 67-112Q76-87 58-58Q-2-10-74-24Z"/>
    <path fill="url(#${prefix}Cream)" d="M-75-64C-70-131 20-135 42-91C85-80 94-25 80 12C72 39 52 51 28 48Q2 69-22 55C-42 68-72 53-70 27L-74-7C-100-12-96-40-75-64Z"/>
    <path d="M-75-64Q-64-73-52-73Q-68-66-79-44M42-91Q32-95 15-91Q36-89 55-78" fill="#201f1b" stroke="none"/>
    <path d="M-22 55Q-2 28-16-21M28 48Q49 21 38-21" stroke-width="10" fill="none"/>
  </g>
  <clipPath id="${prefix}Roll"><path d="M-260-77H260C311-77 311 77 260 77H-260C-310 77-310-77-260-77Z"/></clipPath>
 </defs>
 <g stroke="#1e1e1b" stroke-width="21" stroke-linejoin="round" stroke-linecap="round">
  <g class="shirt-body">
   <path fill="url(#${prefix}Plaid)" d="M455 575Q401 736 449 920L831 911Q864 765 825 536Z"/>
   <path d="M576 613L650 695L707 634L760 680L814 597M690 648V851" stroke-width="15" fill="none"/>
   <g fill="#fff4d7" stroke-width="12"><circle cx="717" cy="711" r="14"/><circle cx="717" cy="769" r="14"/></g>
  </g>
  <g fill="url(#${prefix}Plaid)"><path class="sleeve-l"/><path class="sleeve-r"/></g>
  <g stroke="#492511" stroke-width="12">
   <path fill="#9b471c" d="M67 1026H1334Q1349 1094 1282 1095H124Q52 1094 67 1026Z"/>
   <path fill="#db823d" d="M118 1063Q40 1061 79 1005L193 863Q211 841 251 841H1166Q1202 841 1232 880L1325 1007Q1358 1063 1281 1063Z"/>
   <path d="M190 896H373M181 930L450 932M92 1029L221 1027M267 1038H376M1107 908L1221 903M1150 948H1263M1028 1037H1304M155 1075H292M1098 1075H1222" stroke="#7a3115" opacity=".3" stroke-width="9"/>
   <g class="pastry">
    <path fill="#f3c588" d="M346 974C402 826 565 810 791 786C1023 764 1123 907 1080 980C1060 1014 1012 1012 963 1034C893 1060 860 1036 802 1047S550 1069 473 1034C415 1025 309 1038 346 974Z"/>
    <path fill="#ffe4b3" stroke="none" d="M355 973C422 833 583 816 790 798C983 788 1115 903 1068 969Q1055 993 950 1020C888 1046 854 1016 773 1032C690 1045 544 1040 469 1012C422 1009 327 1022 355 973Z"/>
    <path stroke="#fff1d2" d="M442 1008Q504 1005 560 1027M722 1028L818 1019M972 999Q1049 988 1064 949"/>
    <g class="dust-dough"/>
   </g>
   <g class="dust-board"/>
  </g>
  <g class="pastry-head">
    <path fill="#e77b26" d="M338 649Q226 679 242 618C191 598 200 535 251 516C216 467 251 422 310 429L588 227Q646 124 710 205Q790 141 822 237Q921 196 912 300C973 281 1015 338 978 384Q1064 404 1021 482C1080 506 1055 575 981 574Z"/>
    <path fill="url(#${prefix}Gold)" d="M279 613C286 424 466 265 658 253C842 239 965 409 996 548Q1000 562 985 569C841 638 654 658 481 656Q277 658 279 613Z"/>
    <path d="M338 538Q403 392 523 349" stroke="#ffeabe" stroke-width="25" fill="none"/>
    <path d="M447 483L481 428M486 521L521 466M562 360L586 323" stroke="#a34915" stroke-width="19"/>
    <g class="dust-cheek"/>
    <path d="M607 357Q634 316 670 330" fill="none" stroke-width="17"/>
    <g class="eyes-open" stroke="none" fill="#1d1e1a">
     <ellipse cx="668" cy="455" rx="39" ry="64" transform="rotate(-6 668 455)"/>
     <ellipse cx="812" cy="431" rx="38" ry="63" transform="rotate(-9 812 431)"/>
     <g fill="white"><circle cx="681" cy="428" r="13"/><circle cx="822" cy="406" r="13"/></g>
    </g>
    <path class="eyes-closed" d="M637 463Q662 430 699 455M781 437Q806 402 844 427" stroke-width="17" fill="none" opacity="0"/>
    <path d="M694 534Q757 536 812 518C800 605 728 617 694 534Z" fill="#1e1e1a"/>
    <path d="M720 570Q754 536 794 560Q765 610 720 570Z" stroke="none" fill="#ff8372"/>
    <path d="M580 533L623 538M873 505L906 492" stroke="#f97b45" stroke-width="30"/>
    <g class="toque">
     <path d="M263 382C135 427 78 234 226 185Q245 60 388 80C483-63 705 52 585 182L580 216Z" fill="url(#${prefix}Cream)"/>
     <path fill="#e6d2bf" stroke="none" d="M178 287Q222 362 327 300Q254 310 243 253Q300 302 386 250Q329 233 331 188C381 259 510 199 502 110Q525 132 516 170Q597 136 573 67Q632 111 554 190L386 260L263 364Q151 390 178 287Z"/>
     <path fill="#1e1e1a" stroke="none" d="M218 190Q226 210 237 221L236 159M374 85Q420 90 441 118Q428 72 370 70M332 211Q338 264 392 266L398 251Q345 245 332 211M511 126Q523 167 489 205L512 201Q530 165 511 126"/>
     <path d="M263 376C300 302 507 168 577 195Q597 208 622 264Q463 275 295 437Z" fill="url(#${prefix}Cream)" stroke-width="15"/>
     <path fill="#e8d4bf" stroke="none" d="M309 374Q349 303 463 264Q379 316 309 374M559 200L598 260L611 257Q582 200 559 200M274 375L300 427L312 418L282 362Z"/>
    </g>
  </g>
  <g stroke="none" class="pin-shadow"><ellipse rx="308" ry="33" fill="#8d3c11" opacity=".23"/></g>
  <g class="roller">
   <rect x="-517" y="-40" width="1034" height="80" rx="40" fill="url(#${prefix}Maple)" stroke-width="13"/>
   <g clip-path="url(#${prefix}Roll)" stroke="none">
    <rect x="-304" y="-79" width="608" height="158" fill="url(#${prefix}Maple)"/>
    <path d="M-302-78Q-199-78-236 57L300 50V80H-305Z" fill="#bc5821" opacity=".52"/>
    <g class="grain" stroke="#b86022" fill="none" opacity=".65"/>
    <path d="M-203-49Q-100-48 230-54" stroke="#ffe4b1" stroke-width="17" fill="none" opacity=".88"/>
   </g>
   <path fill="none" stroke-width="13" d="M-260-77H260C311-77 311 77 260 77H-260C-310 77-310-77-260-77Z"/>
   <use href="#${prefix}Hand" transform="translate(-380 0) rotate(-4)"/>
   <use href="#${prefix}Hand" transform="translate(380 0) scale(-1 1) rotate(9)"/>
  </g>
  <use href="#${prefix}Puff" class="puff-l"/>
  <use href="#${prefix}Puff" class="puff-r"/>
  <g class="flour" fill="#fffaf1" stroke="none"/>
 </g>
</svg>`

// Self-contained, deterministic rig. One loop is three strokes and a short rest.
function rigChef(root) {
  const part = name => root.querySelector('.'+name)
  const move = (el,transform) => el.setAttribute('transform',transform)
  const make = (parent,tag) => parent.appendChild(document.createElementNS(root.namespaceURI,tag))
  const {sin,cos,PI,abs,max,min} = Math, tau=PI*2
  const clamp = x => max(0,min(1,x))
  const pin=part('roller'), shadow=part('pin-shadow'), dough=part('pastry')
  const left=part('sleeve-l'), right=part('sleeve-r'), body=part('shirt-body')
  const head=part('pastry-head'),hat=part('toque'),eyes=part('eyes-open'),closed=part('eyes-closed')
  const pl=part('puff-l'),pr=part('puff-r')
  let seed=123
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  for(const [which,x,y,w,h,count] of [
    ['board',189,991,58,19,42],['board',276,1016,40,13,20],['board',1165,987,58,28,55],
    ['dough',653,1001,89,15,28],['dough',958,959,72,24,34],['cheek',433,585,53,30,44],['cheek',496,601,28,14,16]]){
    const g=part('dust-'+which)
    g.setAttribute('fill','#fffbef');g.setAttribute('stroke','none')
    for(let j=0;j<count;j++){
      const dot=make(g,'circle'),dx=(rand()+rand()-1)*w*1.48
      dot.setAttribute('cx',x+dx)
      dot.setAttribute('cy',y+(rand()+rand()-1)*h-dx*.19)
      dot.setAttribute('r',rand()*5.7+1)
    }
  }
  // Lines are fixed to the wooden cylinder. Only its visible half projects onto the screen.
  const lines=Array.from({length:13},(_,i)=>{
    const line=make(part('grain'),'path')
    const [x,l,offset]=[[-225,204,.08],[35,193,.4],[-130,250,1.05],[155,77,1.34],[-218,114,1.63],[-202,270,2.23],[141,79,2.56],[-110,294,3.12],[-218,54,3.49],[45,164,4.08],[-200,173,4.24],[-120,274,5.04],[-210,156,5.8]][i]
    const bend=(i%2===0?-1:1)*(8+rand()*10)
    line.setAttribute('d',`M${x} 0 c${l*.32} ${bend} ${l*.55} ${-bend} ${l} 0`)
    line.setAttribute('stroke-width',9+rand()*4)
    return {line,angle:offset}
  })
  const sparks=Array.from({length:22},(_,i)=>({
    dot:make(part('flour'),'circle'),side:i%2?1:-1,dx:40+rand()*117,dy:38+rand()*117,delay:rand()*.17,r:4+rand()*10
  }))
  return function pose(ms){
    const time=(ms%4800)/4800
    // Pause at the back before the next batch of strokes.
    const beat=min(3,time*3.34), a=tau*beat
    const reach=.5-.5*cos(a), press=reach*(.94+.06*cos(time*tau))
    const swing=sin(time*tau)
    const x=710+38*press+10*swing,y=814+118*press
    const tilt=-8.5+2.8*press+1.1*swing,theta=tilt*PI/180
    const lean=press*46-7*sin(a),sway=press*23+6*swing
    move(pin,'translate('+x+' '+y+') rotate('+tilt+')')
    move(shadow,'translate('+x+' '+(y+79)+') rotate('+tilt+')')
    // Foreshortened tabletop. Travel along the board is roughly twice its vertical projection.
    for(const {line,angle} of lines){
      const turn=angle+(y-865)*2.1/77
      const visible=max(0,cos(turn))
      line.setAttribute('opacity',clamp(visible*4))
      move(line,'translate(0 '+(sin(turn)*71)+') scale(1 '+visible+')')
    }
    // Endpoints track the same pin-local coordinates as the cuffs.
    const wrist=side=>[x+side*380*cos(theta)+92*sin(theta),y+side*380*sin(theta)-92*cos(theta)]
    const [lx,ly]=wrist(-1),[rx,ry]=wrist(1)
    left.setAttribute('d',`M${480+sway} 560 Q${lx-63} ${ly-160} ${lx-76} ${ly} L${lx+50} ${ly+24} Q${lx+83} ${ly-67} ${520+sway} ${666+lean}Z`)
    right.setAttribute('d',`M${773+sway} 537 Q${rx-1} ${ry-143} ${rx+71} ${ry-5} L${rx-63} ${ry+31} Q${rx-148} ${ry-24} ${840+sway} ${690+lean}Z`)
    move(body,`translate(${sway*.55} ${lean*.4})`)
    move(head,`translate(${sway} ${lean-4*cos(tau*time)}) rotate(${-1+press*3.9} 670 550)`)
    move(hat,`rotate(${sin(a)*-3.1+1.4*press} 422 314)`)
    const blink=clamp(1-abs(time-.936)*76)+clamp(1-abs(time-.384)*86)
    move(eyes,`translate(0 ${447*blink}) scale(1 ${1-blink})`)
    eyes.setAttribute('opacity',blink>.72?0:1)
    closed.setAttribute('opacity',blink>.72?1:0)
    const spread=press*.074+.009*sin(tau*time)
    move(dough,`translate(710 ${932+spread*95}) scale(${.98+spread} ${.96+spread*.88}) translate(-710 -932)`)
    for(const p of sparks){
      const t=clamp((beat%1-.32-p.delay)*2.5)
      p.dot.setAttribute('cx',x+p.side*(405+p.dx*t))
      p.dot.setAttribute('cy',982-4*p.dy*t*(1-t))
      p.dot.setAttribute('r',p.r*sin(PI*t))
    }
    for(const [p,side] of [[pl,-1],[pr,1]]){
      const t=clamp((beat%1-(side<0?.06:.13))*1.47)
      const strength=sin(t*PI)
      p.setAttribute('opacity',clamp(strength*2))
      move(p,`translate(${726+side*(465+98*t)} ${(side<0?852:728)-169*t}) rotate(${side*24*t}) scale(${strength*(.65+t*.48)})`)
    }
  }
}

export function setupRecipe(){
  const bake=document.getElementById('bake')
  const sheet=document.getElementById('recipe')
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  // Share pause state and the stroke position across the card and the recipe.
  let paused=reduce.matches,elapsed=335,frame,lastTime
  const chefs=[bake,sheet].map(parent=>{
    const button=parent.querySelector('.rolling-chef')
    button.innerHTML=artwork(parent.id)
    const pose=rigChef(button.querySelector('.baker'))
    pose(elapsed)
    button.onclick=()=>{paused=!paused;sync()}
    return {button,pose,visible:false}
  })
  function sync(){
    cancelAnimationFrame(frame)
    lastTime=0
    for(const {button} of chefs){
      button.setAttribute('aria-label',paused?'Play rolling animation':'Pause rolling animation')
      button.classList.toggle('still',paused)
    }
    const chef=chefs[sheet.open?1:0]
    if(document.hidden||!chef.visible||document.querySelector('dialog[open]:not(#recipe)'))return
    chef.pose(elapsed)
    if(paused)return
    function play(now){
      if(lastTime)elapsed+=Math.min(66,now-lastTime)
      lastTime=now
      chef.pose(elapsed)
      frame=requestAnimationFrame(play)
    }
    frame=requestAnimationFrame(play)
  }
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      chefs.find(c=>c.button===entry.target).visible=entry.isIntersecting
    }
    sync()
  })
  for(const {button} of chefs)observer.observe(button)
  const dialogs=new MutationObserver(sync)
  for(const dialog of document.querySelectorAll('dialog'))dialogs.observe(dialog,{attributes:true,attributeFilter:['open']})
  reduce.addEventListener('change',()=>{paused=reduce.matches;sync()})
  document.addEventListener('visibilitychange',sync)
  sync()

  function openRecipe(){
    sheet.showModal()
    sheet.scrollTop=0
  }
  document.getElementById('getRecipe').onclick=openRecipe
  document.getElementById('shutRecipe').onclick=()=>sheet.close()
  sheet.onclick=event=>{
    if(event.target!==sheet)return
    const box=sheet.getBoundingClientRect()
    if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)sheet.close()
  }
  sheet.onclose=()=>{
    if(location.hash==='#recipe')history.replaceState(history.state,'',location.pathname+location.search)
  }
  window.addEventListener('hashchange',()=>{
    if(location.hash==='#recipe'&&!sheet.open)openRecipe()
    else if(location.hash!=='#recipe'&&sheet.open)sheet.close()
  })
  return {bake,openRecipe}
}
