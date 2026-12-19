// Run npm run previews after camera, lighting, or diorama changes.
const {chromium}=require('playwright')
const {mkdir,writeFile}=require('node:fs/promises')
const path=require('node:path')
const root=path.join(__dirname,'../public')
const files=['rocks','snow','bridge','quincy','eagle','jampot','falls','presque','bohemia','baraga','sunset']

async function exportPreviews(){
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({reducedMotion:'reduce',deviceScaleFactor:2})
  await page.route('**/*',route=>route.request().url().endsWith('/black-rocks.mjs')
   ?route.fulfill({path:path.join(root,'black-rocks.mjs'),contentType:'text/javascript'})
   :route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
  await page.goto('http://localhost/')
  await mkdir(path.join(root,'previews'),{recursive:true})
  for(const file of files){
   const url=await page.evaluate(async file=>{
    const {mount,frameWidth,frameHeight}=await import('/black-rocks.mjs')
    const canvas=document.createElement('canvas')
    canvas.style.width=Math.round(frameWidth*50)+'px'
    canvas.style.height=Math.round(frameHeight*50)+'px'
    document.body.append(canvas)
    const controls=document.createElement('div')
    for(const action of ['spin','home','minus','plus']){
     const button=document.createElement('button')
     button.dataset.action=action
     controls.append(button)
    }
    const dispose=mount(canvas,controls,document.createElement('button'),file)
    const frame=canvas.toDataURL('image/webp',.92)
    dispose()
    canvas.remove()
    return frame
   },file)
   if(!url.startsWith('data:image/webp;base64,'))throw Error('Could not capture '+file)
   const bytes=Buffer.from(url.split(',')[1],'base64')
   await writeFile(path.join(root,'previews',file+'.webp'),bytes)
   console.log(file,bytes.length)
  }
 }finally{await browser.close()}
}
exportPreviews().catch(error=>{console.error(error);process.exitCode=1})
