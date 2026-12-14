const $=s=>document.querySelector(s), {sin,cos,exp,PI,round}=Math
const color=n=>getComputedStyle(document.body).getPropertyValue('--'+n).trim()
let variant=0,current=0
function artwork(){
 const c=$('#art').getContext('2d')
 c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,580,370)
 c.fillStyle=color('muted');c.globalAlpha=.21
 for(let x=10;x<580;x+=16)for(let y=12;y<370;y+=16)c.fillRect(x,y,1.3,1.3)
 for(let j=0;j<96;j++){
  const t=j/95,hot=j>66
  c.strokeStyle=hot?color('thread'):color('ribbon')
  c.globalAlpha=hot?.5:.16+t*.29;c.lineWidth=hot?1.05:.96;c.beginPath()
  for(let x=0;x<=580;x++){
   let u=x/580,z=sin(PI*u),a=u*PI*(3.2+variant)+t*3.6
   let y=188+(t-.5)*46+z*(104*sin(a-1.6)+48*sin(13*u-4*t+variant)+27*cos(19*u+3*t))
   c.lineTo(x,y)
  }c.stroke()
 }

}
function draw(el,i,value){
 const c=el.getContext('2d'),v=value/100,B=color('cyan'),O=color('amber'),G=color('plot-text')
 c.setTransform(el.width/600,0,0,el.height/240,0,0);c.clearRect(0,0,600,240)
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const wave=(fn,col)=>{c.beginPath();for(let x=0;x<=540;x++)c.lineTo(x+30,fn(x/540));c.strokeStyle=col;c.lineWidth=2.6;c.stroke()}
 const bell=x=>exp(-x*x),pct=n=>round(n*100)+'%'
 let seed=81,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 c.globalAlpha=.13
 for(let x=30;x<=570;x+=54)box(x,20,1,200,G)
 for(let y=20;y<=220;y+=40)box(30,y,540,1,G)
 c.globalAlpha=1
 switch(i){
 case 6:{
  for(let k=0;k<2;k++)wave(x=>90+105*k+14*sin(128*x)+5*sin(80*x)-51*(1-k*v)*bell((x-.47)/.11),k?B:O)
  return [pct(v),pct(1-v)+' of the simulated motion artifact remains in the teal trace.']
 }
 case 8:{
  let n=0,sum=0
  for(let j=0;j<36;j++){let q=rand(),ms=800+(rand()-.5)*(1-q)*900;if(q>=v){sum+=ms;n++}box(32+j*15,220-ms/6,11,ms/6,q>=v?B:O)}
  return [pct(v),n+' of 36 intervals retained.'+(n?' Mean interval is '+round(sum/n)+' ms.':' Lower the cutoff to include observations.')]
 }
 case 9:{
  let n=100-value,a=0
  for(let j=0;j<100;j++){let yes=rand()<.7;if(j<n&&yes)a++;c.globalAlpha=j<n?1:.23;box(40+j%20*26.5,26+Math.floor(j/20)*40,19,19,j<n?(yes?B:O):G)}c.globalAlpha=1
  return [value+' / 100',n?a+' of '+n+' observed outcomes are positive ('+pct(a/n)+'). Across all 100, the possible range is '+a+'–'+(a+value)+'%.':'No observed outcomes. The rate is unknown.']
 }
 }
}
const dialog=$('dialog'),stage=$('#stage')
const views=[speech,fall,bite,spike,vision,attention,null,eeg,null,null,ground,ner]
function renderView(drag=false){
 const [id,name,domain,question,kind,source,tabNames]=studies[current],tabs=tabNames.split('|')
 if(gallery[id])tabs.push('Paper figures')
 dialog.classList.toggle('atlas',mode===-1)
 $('#download').textContent='Export SVG ↓'
 if(mode===-1){
   $('#tabs').innerHTML=choices('mode',tabs,'View',tabs.length-1)
   studio();return
 }
 const [ctrl,plot,hint,message]=views[current]?.()??[slider('v',examples[current][4],0,100,current===9?'':'%'),panel('<canvas id="example" width="1200" height="480"></canvas>'),note(examples[current][3]),'']
 const old=stage.querySelector('.sliders')
 if(drag&&old){
   const next=document.createElement('div');next.innerHTML=ctrl
   for(const input of old.querySelectorAll('input')){
    const replacement=next.querySelector('[data-key="'+input.dataset.key+'"]')
    input.min=replacement.min;input.max=replacement.max
    input.previousElementSibling.textContent=replacement.previousElementSibling.textContent
   }
   stage.querySelector('.content').innerHTML=plot+hint
 }else{
   $('#tabs').innerHTML=tabs.length>1?choices('mode',tabs,'View',mode):''
   stage.innerHTML='<div class="sliders">'+ctrl+'</div><div class="content">'+plot+hint+'</div>'
 }
 $('#download').hidden=current!==1||mode!==0
 dialog.classList.toggle('wide',current===1&&mode===0)
 $('#insight').textContent=message||draw($('#example'),current,s.v)[1]
 const url=papers.find(p=>p[0]===current)?.[3]
 $('#credit').innerHTML=source+(url?' &nbsp; <a href="'+url+'" target="_blank" rel="noopener">Paper ↗</a>':'')
}
function launch(i,asFigure=false){
 current=i;s={...init[i]};mode=asFigure?-1:0;pageNumber=0;showTable=false
 const [,name,domain,question,kind]=studies[i]
 $('#kind').textContent=domain+'  /  '+kind
 $('#title').textContent=name;$('#question').textContent=question
 dialog.dataset.project=studies[i][0]
 renderView()
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function change(el){
 const key=el.dataset.key,n=Number(el.dataset.n??el.value)
 if(key==='mode'){
 const study=studies[current]
 mode=gallery[study[0]]&&n===study[6].split('|').length?-1:n
 history.replaceState(null,'',(mode===-1?'#figure-':'#demo-')+study[0])
 }else s[key]=n
 if(el.type==='range'){renderView(true);return}
 const scroll=dialog.scrollTop
 renderView()
 dialog.querySelector('[data-key="'+key+'"]'+(el.hasAttribute('data-n')?'[data-n="'+n+'"]':'')).focus({preventScroll:true})
 dialog.scrollTop=scroll
}
dialog.addEventListener('click',e=>{const btn=e.target.closest('[data-key][data-n]');if(btn)change(btn)})
dialog.addEventListener('change',e=>{if(e.target.matches('select'))change(e.target)})
dialog.addEventListener('input',e=>{if(e.target.matches('input'))change(e.target)})
$('#atlas').onclick=()=>openAtlas('fall')
$('#download').onclick=()=>mode===-1?saveStudy():exportFigure
dialog.addEventListener('keydown',e=>{
 const cell=e.target.closest('g[data-key]')
 if(!cell)return
 const step=current===1?6:5,n=+cell.dataset.n
 const by={ArrowLeft:-1,ArrowRight:1,ArrowDown:step,ArrowUp:-step,Enter:0,' ':0}[e.key]
 if(by===undefined)return
 e.preventDefault()
 const next=dialog.querySelector('g[data-n="'+(n+by)+'"]')
 if(next)change(next)
})
$('#reset').onclick=()=>launch(current,mode===-1)
$('#close').onclick=()=>dialog.close()
dialog.addEventListener('close',()=>{if(/^#(demo|figure)-/.test(location.hash))history.replaceState(null,'',location.href.split('#')[0])})
function openDemo(i){
 history.replaceState(null,'','#demo-'+studies[i][0]);launch(i)
}
function deepLink(){
 const key=location.hash.slice(8);if(location.hash.startsWith('#figure-')&&atlasKeys.includes(key)){openAtlas(key);return}
 const i=studies.findIndex(a=>location.hash==='#demo-'+a[0])
 if(i>=0)launch(i);else if(dialog.open)dialog.close()
}
window.addEventListener('hashchange',deepLink)
const order=[0,1,2,3,5,11,10,7,4,6,8,9]
order.forEach((i,j)=>{
 const [id,name,field,desc,kind]=studies[i],card=document.createElement('button')
 card.className='card';card.hidden=j>2;card.dataset.id=id
 card.innerHTML=plate(id,j)+'<div><small>'+field+'</small><h3>'+name+'</h3><p>'+desc+'</p></div><span>'+(examples[i]?'Try simulation':i===4?'Explore method':'Explore results')+' →</span>'
 card.onclick=()=>openDemo(i);$('#cards').append(card)
})
papers.forEach(([i,title,authors,url])=>{
 const a=document.createElement('article')
 a.innerHTML='<b>'+title+'</b><div>'+authors+'</div>'+(url?'<a href="'+url+'">Paper ↗</a>':'')+'<button>Interactive demo →</button>'
 a.querySelector('button').onclick=()=>openDemo(i);$('#refs').append(a)
})
$('#more').onclick=e=>{
 const open=e.target.getAttribute('aria-expanded')==='false'
 document.querySelectorAll('.card').forEach((el,i)=>el.hidden=i>2&&!open)
 e.target.setAttribute('aria-expanded',open);e.target.textContent=open?'Show fewer ↑':'Show all 12 projects ↓'
 if(!open)$('#research').scrollIntoView()
 else document.querySelectorAll('.card')[3].focus()
}
$('#variant').onclick=()=>{variant=(variant+1)%3;artwork()}
$('#theme').onclick=e=>{e.target.textContent=document.body.classList.toggle('dark')?'☀':'☾';artwork()}
artwork();deepLink()
