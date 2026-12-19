// Ten companion dioramas. The long edge of each base is ten scene units.
export function build(file,{T,add,box,cone,lump,batch,rock,pine,maple,rnd,range,pick,scene,updates}){
 const {sin,cos,PI}=Math
 const ink='#192c32',red='#bf3920',gold='#ffba16',cream='#fff0c7',snow='#f7fcff',wood='#794129',green='#124337',clay='#9d5031'
 const sides=[-1,1]
 function beam(a,b,r,c){
  const v=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(v)
  const g=new T.CylinderGeometry(r,r,dir.length(),7)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
  add(g,c,...v.lerp(end,.5).toArray())
 }
 function slab(top,side=wood){
  box(0,-.37,0,10,.59,7,side)
  box(0,-.046,0,10,.092,7,top)
 }
 function lake(){
  slab('#2094a8','#14718c')
  for(let i=0;i<95;i++)box(range(-4.78,4.78),.011,range(-3.43,3.43),range(.08,.39),.01,.025,pick(['#8bdae0','#70c2ce','#ceebe1']))
 }
 function label(text,x,y,z,w,h,bg,fg){
  const cv=document.createElement('canvas')
  cv.width=512;cv.height=Math.round(512*h/w)
  const ctx=cv.getContext('2d')
  ctx.fillStyle=bg;ctx.fillRect(0,0,512,cv.height)
  ctx.font='bold '+(cv.height*.79)+'px Georgia'
  ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(text,256,cv.height*.51,490)
  const map=new T.CanvasTexture(cv)
  map.colorSpace=T.SRGBColorSpace
  const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  sign.position.set(x,y,z)
  scene.add(sign)
 }
 function forest(y=0){
  for(let i=0;i<9;i++){
   const x=i-4
   if(i%3===0)pine(x,-2.67,range(2.3,3.15),y)
   else maple(x,-2.6,range(2.1,3.35),.74,i%4,y)
  }
  for(const s of sides){
   pine(s*4.18,-1.14,2.65,y)
   maple(s*4.24,.06,2.31,.6,s===1?0:2,y)
   pine(s*4.23,1.12,1.72,y)
  }
 }
 function particles(winter){
  const n=winter?108:12
  const g=winter?new T.OctahedronGeometry(.046):new T.OctahedronGeometry(.095).scale(1,.29,.63)
  const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:winter?snow:'#ee8919'}),n)
  m.frustumCulled=false
  scene.add(m)
  const obj=new T.Object3D()
  updates.push(t=>{
   for(let i=0;i<n;i++){
    const p=(i*.618+t*(winter?.115:.16))%1
    obj.position.set(4.2*sin(i*17)+.36*sin(t+i),.08+(winter?6:3.9)*(1-p),3*cos(6.7*i))
    obj.rotation.set(t+i,2*t,i+3*t)
    obj.scale.setScalar(Math.min(1,10*p,10*(1-p)))
    obj.updateMatrix();m.setMatrixAt(i,obj.matrix)
   }
   m.instanceMatrix.needsUpdate=true
  })
 }
 function gulls(y){
  for(let i=0;i<3;i++)for(const s of sides){
   const wing=new T.Mesh(new T.BoxGeometry(.24,.036,.055).translate(.12*s,0,0),new T.MeshBasicMaterial({color:snow}))
   scene.add(wing)
   updates.push(t=>{
    wing.position.set(.46+i*.8+.65*sin(t*.4),y+.25*sin(t+i*4),2+.34*cos(t*.5))
    wing.rotation.z=s*(.35+.32*sin(t*3+i))
   })
  }
 }
 // Pictured Rocks: layered sandstone with a continuous opening through the bluff.
 if(file==='rocks'){
  lake()
  const colors=['#a25b39','#bd7543','#e2a565','#c48350','#955334','#ce9263','#c77e47','#ebba79','#925733']
  for(let i=0;i<16;i++){
   const y=i*.18
   const gap=1.25*Math.sqrt(Math.max(0,1-(Math.max(0,y-.38)/1.88)**2))
   for(const [a,b] of [[-4.6,1.36-gap],[1.36+gap,3.94]]){
    const depth=3.05+.17*sin(i*1.7)
    box((a+b)/2,y+.09,-.75,b-a,.183,depth,colors[i%9])
    if(gap>.01){
     const edge=a<0?b:a
     for(const side of sides)cone(edge,y+.09,-.75+side*1.42,.32,.34,.184,7,colors[i%9])
    }
   }
  }
  for(let j=0;j<21;j++){
   const x=-4.47+.408*j
   if(x>-.05&&x<2.76)continue
   for(const s of sides){
    const z=-.75+s*1.47
    for(let i=0;i<6;i++)cone(x,i*.47+.24,z,.31,.34,.49,6,colors[(i*2+Math.floor(j/4))%colors.length])
    lump(x,.09,z+s*.36,.41,.13,.22,'#cefbec')
   }
  }
  box(-.33,2.92,-.75,8.6,.18,3.19,'#728334')
  for(let i=0;i<12;i++){
   const x=-4.18+i*.52
   pine(x,-1.8,range(1.4,3.15),3)
   if(i%2===0)maple(x,-.39,range(1.3,2.13),.54,i%3,3)
  }
  for(let j=0;j<7;j++){
   const x=range(-4.3,-.25)
   lump(x,.037,1.47,.24,.065,.16,'#b5e4e4')
  }
  pine(3.24,-.68,1.17,3)
  for(let i=0;i<10;i++)lump(range(-4,1),3.11,range(.15,.54),.32,.24,.36,pick(['#507725','#c76714','#7e9e2a']))
  for(const s of sides){
   const x=-.85+s*1.15,z=2.05+s*.49
   lump(x,.11,z,.86,.105,.19,s===1?gold:red)
   cone(x,.27,z,.093,.12,.23,6,ink)
   lump(x,.44,z,.082,.095,.082,gold)
   beam([x-.28,.55,z-.24],[x+.3,.15,z+.26],.024,wood)
  }
  gulls(4.15)
 }
 if(file==='bridge'){
  lake()
  box(0,1.91,0,9.96,.32,1.17,green)
  box(0,2.09,0,9.97,.06,1.14,'#545b59')
  for(let i=-12;i<=12;i++)box(i*.4,2.126,0,.21,.01,.033,gold)
  for(const s of sides){
   const x=s*2.35
   box(x,.36,0,.85,.72,1.94,'#a8a492')
   box(x,.81,0,.74,.19,1.76,'#dbd7c6')
   for(const z of [-.71,.71]){
    box(x,3.21,z,.195,4.84,.19,cream)
    lump(x,5.7,z,.076,.085,.076,red)
   }
   for(const y of [1.15,2.26,3.45,4.56,5.46])box(x,y,0,.18,.15,1.44,cream)
   for(let i=0;i<4;i++)beam([x,2.26+i*.78,-.68],[x,3.04+i*.78,.68],.052,cream)
   for(let j=0;j<5;j++)rock(s*(4.04+rnd()*.44),-1+j*.42,.44,.51,range(.24,.55))
   pine(s*4.28,-1.25,1.67,.26)
  }
  const sag=x=>Math.abs(x)<=2.35?2.65+2.84*(x/2.35)**2:5.49-1.21*(Math.abs(x)-2.35)
  for(const z of [-.59,.59])for(let i=-20;i<20;i++){
   const x=i*.245
   beam([x,sag(x),z],[x+.245,sag(x+.245),z],.046,green)
   box(x,(sag(x)+2)/2,z,.028,sag(x)-2,.028,green)
   box(x,2.19,z,.25,.06,.06,cream)
  }
  for(let i=0;i<5;i++)box(-4+i*1.76,2.21,i%2?.23:-.23,.4,.17,.19,[gold,red,snow,ink,red][i])
  batch()
  box(0,.16,2.15,1.83,.28,.5,red)
  box(.55,.44,2.15,.49,.32,.44,snow)
  box(.55,.64,2.15,.51,.12,.46,ink)
  const boat=batch()
  updates.push(t=>boat.position.x=2.93*sin(t*.29))
 }
 if(file==='falls'){
  lake()
  box(0,1,-1.29,9.68,2,4.24,clay)
  box(0,2,-1.3,6.08,.09,4.23,'#b76521')
  for(let i=0;i<46;i++){
   const x=-2.92+i*.13
   box(x,1.04,.92+range(-.04,.04),.146,2.03,.33,pick(['#ffe3a1','#ffbd4e','#ed8526','#fff2c7','#ffcf76']))
   lump(x,.22,1.29,.47,.29,.48,pick([cream,snow,'#bfe8df']))
   box(x,2.061,range(-2.95,.36),.035,.015,range(.1,.85),gold)
  }
  for(const s of sides)for(let i=0;i<8;i++){
   const x=s*range(3.42,4.25),z=-2.82+i*.59
   rock(x,z,.78,.75,range(2.13,2.57),pick([wood,clay,'#673824']))
   if(i%2===0)maple(x,z,range(1.78,2.83),.76,i%3,2.23)
  }
  for(let i=-3;i<=3;i++)maple(i,-2.82,range(2.2,3.22),.79,(i+3)%4,2)
  for(let i=0;i<15;i++){
   const x=i*.6-4.2
   rock(x,-3.04,.52,.45,2.1,pick([wood,clay,'#783a26']))
   if(i%2===0)pine(x,-2.99,range(1.3,2.42),2.1)
  }
  for(let i=0;i<16;i++)rock(range(-4.3,4.3),range(2.1,3.06),.27,.25,range(.15,.44),wood)
  batch()
  for(let i=0;i<4;i++){
   for(let j=0;j<13;j++)box(-2.85+j*.46+i*.06,0,1.136,.027,range(.15,.46),.028,cream)
   const spray=batch()
   updates.push(t=>spray.position.y=1.85-1.53*((t*1.48+i/4)%1)**2)
  }
 }
 function windowAt(x,y,z,w=.45,h=.58,frame=red){
  box(x,y,z,w,h,.09,frame)
  box(x,y,z,w*.74,h*.81,.105,'#243a41')
  box(x,y,z,w,.037,.12,cream)
  box(x,y,z,.033,h,.12,cream)
 }
 function cabin(x,z,w,d,h,c,roof){
  box(x,h/2,z,w,h,d,c)
  const tri=new T.Shape()
  tri.moveTo(-w/2,0);tri.lineTo(w/2,0);tri.lineTo(0,w*.29);tri.closePath()
  add(new T.ExtrudeGeometry(tri,{depth:d,bevelEnabled:false}),c,x,h,z-d/2)
  for(const s of sides){
   add(new T.BoxGeometry(w*.61,.16,d+.46).rotateZ(-s*.526),roof,x+s*w*.25,h+w*.145,z)
   for(let i=-1;i<=1;i++){
    box(x+s*w/2,h*.56,z+i*d*.27,.1,.83,.53,cream)
    box(x+s*w/2,h*.56,z+i*d*.27,.13,.67,.41,ink)
   }
   for(const u of sides)windowAt(x+u*w*.31,h*.61,z+s*d/2,.53,.81,cream)
  }
  box(x,.74,z+d/2, .73,1.48,.16,green)
 }
 if(file==='jampot'||file==='eagle'){
  const bakery=file==='jampot'
  if(bakery)slab('#97a34c')
  else{
   lake()
   box(0,.16,-.74,10,.3,5.52,wood)
   box(0,.35,-.74,10,.1,5.52,'#97a94d')
   for(let i=0;i<24;i++)rock(-4.7+i*.41,2.1,.32,.35,range(.28,.54),'#866953')
  }
  const y=bakery?0:.4
  forest(y)
  batch()
  if(bakery){
   cabin(0,-.47,4.54,3.35,2.89,'#355640','#21382c')
   box(1.46,.024,2.34,1.12,.046,2.3,'#d5ab77')
   box(0,.023,3.03,10,.04,.45,'#ddd3b4')
   box(0,3.16,1.24,2.53,.77,.14,cream)
   label('Jampot',0,3.16,1.32,2.4,.66,green,cream)
   box(-.67,1.15,1.33,2.89,1.71,.18,cream)
   box(-.67,1.15,1.45,2.74,1.56,.12,ink)
   label('B A K E R Y',-.67,1.66,1.52,2.5,.44,ink,gold)
   for(let i=0;i<2;i++){
    box(-.67,.48+i*.44,1.55,2.73,.08,.4,wood)
    for(let j=0;j<10;j++){
     cone(-1.86+j*.264,.66+i*.44,1.57,.088,.093,.26,8,pick([red,'#762d32','#d58220']))
     cone(-1.86+j*.264,.81+i*.44,1.57,.093,.093,.045,8,gold)
    }
   }
   box(1.46,1.01,1.36,1.09,2.02,.19,red)
   box(1.46,1.32,1.47,.82,1.05,.056,ink)
   lump(1.79,.73,1.52,.07,.07,.07,gold)
   for(const x of [-2.41,2.45]){
    cone(x,.26,1.53,.28,.2,.52,8,clay)
    for(let i=0;i<8;i++)lump(x+range(-.26,.26),.6+rnd()*.23,1.53+range(-.22,.22),.17,.18,.16,i%2?red:gold)
   }
  }else{
   cabin(-.36,-.48,3.46,3.02,2.52,'#f1dfb6',red)
   box(1.21,2.05,-.83,1.37,4.1,1.51,cream)
   for(const y of [1.18,2.66,3.61])windowAt(1.21,y,-.06,.41,.57,wood)
   box(-1.38,3.27,-1.15,.43,1.36,.46,clay)
   box(-.35,.11,1.42,3.59,.22,1.03,wood)
   for(const x of [-1.96,-.96,.28,1.26])box(x,.96,1.84,.084,1.92,.084,cream)
   box(-.35,1.92,1.49,3.71,.16,1.12,red)
   cone(1.21,4.14,-.83,1,1,.14,8,ink)
   cone(1.21,4.56,-.83,.52,.52,.78,8,'#ffd677')
   for(let i=0;i<8;i++){
    const a=i*PI/4
    box(1.21+.52*cos(a),4.56,-.83+.52*sin(a),.073,.83,.071,ink)
   }
   cone(1.21,5.12,-.83,.09,.75,.46,8,ink)
   cone(1.21,5.41,-.83,.04,.07,.25,8,ink)
  }
  batch().position.y=y
  particles(false)
 }
 if(file==='quincy'){
  slab('#c89e65')
  for(const s of sides){
   pine(s*4.25,-1.42,2.4,0)
   maple(s*3.34,-2.56,2.37,.75,s===1?0:1,0)
  }
  const steel='#96a8b3',roof='#485964'
  for(const [x,w,h,d] of [[-1.56,2.68,4.37,2.63],[-.96,1.96,5.79,2.23],[.46,1.54,2.6,2.29],[1.97,1.5,1.69,2.27]]){
   box(x,h/2,-.51,w,h,d,steel)
   box(x,h,-.51,w+.24,.15,d+.25,roof)
   for(const s of sides)for(let j=0;j<(w>2?3:2);j++)windowAt(x-w*.32+j*w*(w>2?.32:.64),h-.67,-.51+s*d/2,.38,.52,clay)
  }
  for(const s of sides)add(new T.BoxGeometry(4.2,.13,1.31).rotateZ(-.68),roof,1.29,3.11,-.53+s*.66)
  for(let i=0;i<16;i++)box(-2.81+i*.165,1.52,.82,.035,3.02,.052,'#788c99')
  box(-1.88,1.51,1.04,1.15,3.02,.76,clay)
  for(let i=0;i<4;i++)box(-1.88,.48+i*.61,1.04,1.21,.08,.81,ink)
  cabin(2.11,.37,1.84,2.31,1.2,clay,roof)
  for(let i=0;i<4;i++)windowAt(-2.55+i*.6,2.43,-1.85,.35,.55,clay)
  for(const z of [-1.7,.86])beam([-4.4,0,z],[-2.39,4.35,z],.076,ink)
  beam([-.97,5.92,-.53],[3.02,1.65,-.53],.032,ink)
  for(let i=-15;i<=15;i++)box(i*.32,.065,2.5,.152,.13,1.04,wood)
  for(const z of [2.21,2.79])box(0,.161,z,10,.086,.078,ink)
  for(let i=0;i<3;i++){
   const x=-2.3+i*1.19
   box(x,.61,2.5,1.08,.57,.78,'#984225')
   for(const s of sides)for(const u of sides)add(new T.CylinderGeometry(.154,.154,.11,9).rotateX(PI/2),ink,x+s*.32,.33,2.5+u*.41)
   for(let j=0;j<6;j++)lump(x+range(-.35,.35),.91,2.5+range(-.18,.18),.2,.18,.2,pick([wood,ink,'#7c6556']))
  }
  particles(false)
 }
 if(file==='snow'||file==='bohemia'){
  slab(snow,'#7895a9')
  function fir(x,z,h){
   pine(x,z,h,0)
   for(let i=0;i<5;i++)cone(x,h*(.292+i*.148),z,i===4?0:.036*h,.235*h*(1-i*.174),h*.295,7,snow)
  }
  for(let i=-4;i<=4;i++)fir(i,-2.61,range(2.56,4.15))
  for(const s of sides)for(let i=0;i<4;i++)fir(s*range(3.1,4.13),-1.59+i*.99,range(2.18,4.07))
  if(file==='snow'){
   box(0,.014,2.62,10,.03,1.24,'#46505b')
   for(let i=-6;i<=6;i++)box(i*.79,.035,2.62,.41,.01,.048,gold)
   box(0,3,-.11,1.31,6,.41,'#98a8ad')
   for(let i=0;i<8;i++)box(-.16,.41+i*.69,.13,.45,.69,.12,i%2?snow:red)
   for(let i=0;i<40;i++)box(.49,.12+i*.139,.14,i%5?.14:.32,.035,.083,ink)
   for(let i=1;i<=8;i++)label(String(i*5),.219,i*.695,.204,.255,.2,snow,ink)
   box(0,6.05,0,2.46,.48,.38,red)
   label('RECORD HIGH',0,6.05,.2,2.32,.42,red,snow)
   lump(-.17,.41,.24,.28,.33,.27,red)
   for(const x of [-2.63,-1.21])box(x,.72,.75,.095,1.44,.11,wood)
   box(-1.92,1.24,.75,1.82,.59,.15,green)
   label('KEWEENAW',-1.92,1.24,.84,1.78,.4,green,snow)
   box(2,.39,2.22,1.53,.39,.67,red)
   box(2.15,.73,2.22,.73,.34,.61,ink)
   box(2.15,.92,2.22,.8,.08,.67,red)
   for(const s of sides)for(const u of sides)add(new T.CylinderGeometry(.213,.213,.11,9).rotateX(PI/2),ink,2+s*.49,.23,2.22+u*.34)
  }else{
   for(const z of [-2.64,0,2.64]){
    box(0,3.01,z,.14,6.02,.16,ink)
    box(0,6,z,2.56,.16,.16,ink)
   }
   for(const s of sides){
    box(s*1.04,5.96,0,.046,.046,6.82,ink)
    for(let i=0;i<2;i++){
     const x=s*1.04,z=-2.42+i*3.41+(s+1)*.63
     batch()
     box(x,5.36,z,.055,1.26,.055,ink)
     box(x,4.66,z,1.05,.096,.51,red)
     box(x,4.89,z-s*.23,1.05,.44,.09,red)
     for(const dx of [-.28,.28])box(x+dx,4.91,z,.18,.44,.24,ink)
     const chair=batch()
     updates.push(t=>chair.position.z=s*.82*sin(t*.54))
    }
   }
   for(const s of sides)fir(s*2.3,2.35,2.45)
  }
  particles(true)
 }
 if(file==='baraga'){
  lake()
  box(0,.28,-.42,9.66,.56,5.96,clay)
  box(0,.59,-.42,9.67,.12,5.97,'#879437')
  for(let i=0;i<15;i++)rock(-4.39+i*.625,2.56,.5,.42,.56,pick([clay,'#864333','#b56a51']))
  forest(.65)
  for(let i=0;i<27;i++)cone(.6*sin(i*.22),.661,.08+i*.089,.34,.34,.016,12,'#efba6b')
  const silver='#cdd2d5',dark='#9099a5',bright='#ebebea'
  for(let i=0;i<5;i++){
   const a=i*PI*.4
   const point=t=>[(2.12-1.38*t*t)*cos(a),.68+1.75*t,(2.12-1.38*t*t)*sin(a)]
   box(...point(0),.48,.2,.45,dark)
   for(let j=0;j<7;j++)beam(point(j/7),point((j+1)/7),.115,wood)
  }
  lump(0,2.47,0,1.31,.36,.99,silver)
  for(let i=0;i<7;i++)lump(.9*cos(i),2.49,.66*sin(i),.56,.26,.44,i%2?silver:bright)
  cone(0,3.41,0,.37,.85,1.64,10,silver)
  for(let i=0;i<11;i++){
   const a=i*PI*2/11
   beam([.78*cos(a),2.7,.78*sin(a)],[.35*cos(a),4.22,.35*sin(a)],.07,i%2?bright:silver)
  }
  cone(0,4.52,0,.56,.36,.81,9,silver)
  cone(0,4.17,0,.45,.45,.105,10,dark)
  cone(0,4.91,0,.25,.69,.31,9,bright)
  cone(0,5.14,0,.19,.21,.39,8,silver)
  lump(0,5.46,0,.351,.427,.334,silver)
  lump(0,5.59,-.075,.376,.329,.327,dark)
  lump(0,5.436,.313,.071,.089,.087,bright)
  for(const s of sides)lump(s*.116,5.49,.281,.044,.027,.029,dark)
  for(const s of sides){
   beam([0,5.04,.24],[s*.32,4.89,.33],.024,dark)
   beam([s*.32,4.89,.33],[0,4.57,.48],.024,dark)
  }
  box(0,4.54,.495,.042,.28,.038,dark)
  box(0,4.59,.495,.18,.042,.038,dark)
  beam([-.42,4.79,0],[-.95,5.14,.06],.236,silver)
  beam([-.95,5.14,.06],[-1.23,5.73,.21],.184,bright)
  lump(-1.23,5.75,.22,.17,.18,.17,silver)
  box(-1.23,6.09,.23,.132,1.23,.126,dark)
  box(-1.23,6.39,.23,.75,.14,.126,dark)
  beam([.37,4.82,0],[.94,4.39,.05],.24,silver)
  beam([.94,4.39,.05],[1,4.28,.58],.18,bright)
  lump(1,4.29,.58,.19,.19,.17,silver)
  for(const x of [.81,1.21]){
   const oval=a=>[x+.212*cos(a),3.52+.79*sin(a),.6]
   for(let i=0;i<20;i++)beam(oval(i*PI/10),oval((i+1)*PI/10),.034,bright)
   for(let i=-3;i<=3;i++)beam([x-.176,3.52+i*.145,.6],[x+.176,3.52+i*.145,.6],.016,silver)
   for(const dx of [-.08,.08])beam([x+dx,2.84,.6],[x+dx,4.2,.6],.016,silver)
  }
  cone(-.32,1.01,1.31,.077,.122,.33,8,red)
  lump(-.32,1.24,1.31,.11,.12,.11,red)
  for(const x of [-.38,-.26])box(x,.75,1.31,.064,.21,.077,ink)
  particles(false)
 }
 if(file==='sunset'){
  lake()
  for(let i=0;i<6;i++)for(let j=0;j<8;j++){
   const x=-4.44+i*.81,z=-2.92+j*.82
   if(x>-.8&&j<5||x> -1.4&&j<2)continue
   rock(x,z,.578,.614,1.02+range(-.087,.12))
   if(i===5||i===4&&j<5||i===3&&j<2)lump(x+.54,.062,z,.35,.23,.55,'#d9faf5')
  }
  for(const [x,z,r] of [[.4,1.74,.44],[.95,2.02,.35],[1.6,2.73,.51],[2.4,.93,.32],[-.13,-.38,.42]])rock(x,z,r,r,.41)
  for(let i=0;i<6;i++)maple(-4.04,-2.52+i*.91,range(2.44,4.13),.86,i%4,1)
  for(const [x,z,h] of [[-3.36,-1.24,3.54],[-2.91,-2.46,3.21],[-3.42,.96,3.66],[-3.35,2.48,2.52]])pine(x,z,h,1)
  maple(-2.4,-2.21,2.8,.72,1,1)
  for(const x of [-2.37,-1.28])for(const z of [.84,1.32])box(x,1.32,z,.11,.74,.11,wood)
  box(-1.82,1.66,1.08,1.74,.128,.65,'#aa6231')
  for(const x of [-2.37,-1.28])box(x,1.92,1.39,.115,.97,.105,wood)
  for(const y of [1.97,2.24])box(-1.82,y,1.4,1.74,.21,.096,'#a95823')
  for(const [x,c] of [[-2.15,red],[-1.54,gold]]){
   cone(x,2.03,1.07,.155,.195,.59,8,c)
   cone(x,2.47,1.07,.14,.15,.23,8,'#d49152')
   cone(x,2.59,1.07,.155,.182,.17,8,c)
   for(const u of [-.094,.094])box(x+u,1.54,.693,.13,.52,.14,ink)
  }
  batch()
  const sun=new T.Mesh(new T.SphereGeometry(.83,32,16,0,PI*2,0,PI/2),new T.MeshBasicMaterial({color:'#ff831d'}))
  sun.position.set(2.27,.012,-2.61)
  scene.add(sun)
  for(let i=0;i<18;i++){
   box(0,.029+i*.0006,-2.47+i*.31,range(.51,2.48),.011,.067,i%2?gold:'#ffdc71')
   const line=batch()
   updates.push(t=>{line.position.x=2.31+.32*sin(i+t);line.scale.x=.87+.17*sin(t*2+i)})
  }
  gulls(2.95)
 }
}
