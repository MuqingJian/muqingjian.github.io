// Publication plots share a coordinate system, labels and data with downloaded SVGs.
const fern='#104f42',ink='#152f29',sub='#4e695f',mutedLine='#d3ded4',ochre='#b34822'
const sheet=(w,h,label)=>d3.create('svg').attr('xmlns','http://www.w3.org/2000/svg').attr('viewBox','0 0 '+w+' '+h).attr('role','group').attr('aria-label',label).attr('font-family','Arial, sans-serif')
const labelAt=(svg,x,y,v,sz=13,c=sub,anchor='start')=>svg.append('text').attr('x',x).attr('y',y).attr('font-size',sz).attr('fill',c).attr('text-anchor',anchor).text(v)
const rule=(svg,x,y,X,Y,c=mutedLine,width=1)=>svg.append('line').attr('x1',x).attr('y1',y).attr('x2',X).attr('y2',Y).attr('stroke',c).attr('stroke-width',width)
function matrix(nums,xs,ys,active,precision,lo,hi,fall=true){
 const root=sheet(440,318,'Selectable heatmap'),axis=fall?'Warning lead (s)':'Dropout',yAxis=fall?'History (s)':'Kernel size'
 const x=d3.scaleBand(xs,[54,435]).padding(.048),y=d3.scaleBand(ys,[49,269]).padding(.058)
 const tone=d3.scaleLinear([lo,(hi+lo)/2,hi],['#f3f1d8','#94ceaa','#02473d']).interpolate(d3.interpolateLab).clamp(true)
 labelAt(root,243,15,axis,14,ink,'middle')
 labelAt(root,0,0,yAxis,14,ink,'middle').attr('transform','translate(14 156)rotate(-90)')
 xs.forEach((v,j)=>labelAt(root,x(v)+x.bandwidth()/2,41,v,14,j===active%xs.length?ochre:sub,'middle'))
 ys.forEach((v,j)=>labelAt(root,45,y(v)+y.bandwidth()/2+4,v,14,j===Math.floor(active/xs.length)?ochre:sub,'end'))
 const cell=root.selectAll('g').data(nums).join('g').attr('transform',(_,i)=>'translate('+x(xs[i%xs.length])+','+y(ys[Math.floor(i/xs.length)])+')')
 .attr('role','button').attr('tabindex',0).attr('data-key','row').attr('data-n',(_,i)=>i).attr('aria-pressed',(_,i)=>i===active)
 .attr('aria-label',(n,i)=>yAxis+' '+ys[Math.floor(i/xs.length)]+', '+axis+' '+xs[i%xs.length]+', '+fmt(n,precision))
 cell.append('rect').attr('width',x.bandwidth()).attr('height',y.bandwidth()).attr('rx',4).attr('fill',n=>tone(n))
 cell.append('text').attr('x',x.bandwidth()/2).attr('y',y.bandwidth()/2+5).attr('font-size',14).attr('text-anchor','middle').attr('fill',n=>d3.lab(tone(n)).l<52?'white':ink).text(n=>fmt(n,precision))
 cell.filter((_,i)=>i===active).append('rect').attr('x',-1).attr('y',-1).attr('width',x.bandwidth()+2).attr('height',y.bandwidth()+2).attr('rx',5).attr('fill','none').attr('stroke',ochre).attr('stroke-width',2.7)
 d3.range(121).forEach(i=>rule(root,175+i,286,175+i,295,tone(lo+(hi-lo)*i/120),1.3))
 labelAt(root,166,295,lo,13,sub,'end');labelAt(root,303,295,hi,13)
 return root.node().outerHTML
}
function comparison(values,index,metric,h,l){
 const root=sheet(440,318,'Comparison at the chosen timing')
 const x=d3.scaleLinear([0,1],[143,390])
 const best=d3.maxIndex(values)
 labelAt(root,3,16,metric+'  ·  higher is better',14,ink)
 d3.range(5).forEach(i=>{
  let a=x(i/4)
  rule(root,a,49,a,221,mutedLine,1).attr('stroke-dasharray','3 3')
  labelAt(root,a,40,(i/4).toFixed(2),12,sub,'middle')
 })
 const short=['IMU only','ECG only','Equal weights','Fitted weight','Quality-adaptive']
 values.forEach((v,i)=>{
  const y=66+i*36,c=i===index?ochre:fern
  labelAt(root,4,y+5,short[i],14,c).attr('font-weight',i===index?'bold':'normal')
  rule(root,x(0),y,x(v),y,c,2).attr('opacity',.65)
  root.append('circle').attr('cx',x(v)).attr('cy',y).attr('r',5).attr('fill',c)
  if(i===best)root.append('circle').attr('cx',x(v)).attr('cy',y).attr('r',8.5).attr('stroke',c).attr('stroke-width',1.4).attr('fill','none')
  labelAt(root,436,y+5,fmt(v,3),14,c,'end').attr('font-weight',i===best?700:400)
 })
 const time=d3.scaleLinear([-120,0],[6,432])
 labelAt(root,5,254,'Input window  [−'+(h+l)+', −'+l+') s',14,fern)
 labelAt(root,431,254,'Lead  '+l+' s',14,ochre,'end')
 rule(root,6,272,432,272,'#e4e9e0',10)
 rule(root,time(-h-l),272,time(-l),272,fern,10);rule(root,time(-l),272,432,272,'#df8c62',10)
 labelAt(root,6,298,'−120 s',12);labelAt(root,433,298,'Event at 0 s',12,sub,'end')
 return root.node().outerHTML
}
function timing(){
 const row=results.fall[s.row], [h,l]=row, values=labels.map((_,j)=>row[2+2*j+s.metric]),best=maxIndex(values)
 const all=results.fall.map(r=>r[2+2*s.model+s.metric]),metric=scores[s.metric]
 const map=matrix(all,[5,10,15,20,25,30],[5,15,30,60,90],s.row,3,.25,.8)
 const compare=comparison(values,s.model,metric,h,l)
 return [group(select('model','Map layer',labels),choices('metric',scores,'Metric')),
 '<div class="diptych"><div><h3><i>A</i> '+labels[s.model]+'</h3>'+map+'</div><div><h3><i>B</i> '+h+' s history · '+l+' s lead</h3>'+compare+'</div></div>',
 note('Select a square to update panel B. The ring marks the highest score. Five participant-held-out folds cover 35 matched pairs, including 32 near falls and three falls.'),
 labels[best]+' leads at this timing ('+metric+' '+fmt(values[best],3)+'). The adaptive rule changes '+metric+' by '+diff(values[4]-values[2],3)+' relative to equal weighting. These comparisons are exploratory.']
}
function exportFigure(){
 const root=sheet(1020,547,'Fallmeter · Table X').attr('width',1020).attr('height',547)
 root.append('rect').attr('width',1020).attr('height',547).attr('fill','#fffefa')
 labelAt(root,40,43,'Fallmeter   /   '+scores[s.metric],27,ink).attr('font-family','Georgia, serif')
 const [h,l]=results.fall[s.row]
 labelAt(root,40,87,'A    '+labels[s.model],19,fern)
 labelAt(root,530,87,'B    '+h+' s history · '+l+' s lead',19,fern)
 document.querySelectorAll('.diptych svg').forEach((el,i)=>{
  const clone=el.cloneNode(true)
  clone.querySelectorAll('g').forEach(g=>['tabindex','role','aria-pressed','data-key','data-n'].forEach(k=>g.removeAttribute(k)))
  root.append(()=>clone).attr('width',454).attr('height',328).attr('x',i?527:34).attr('y',109)
 })
 rule(root,40,452,980,452)
 labelAt(root,40,481,'Outlined cell = selected timing. Ring = highest observed score. Same 35 matched pairs from five participants.',15)
 labelAt(root,40,512,'M. Jian et al.   /   Predicting falls and near falls with wearable IMU and ECG in parkinsonism   /   Table X',14)
 const a=document.createElement('a');a.download='Fallmeter-'+h+'s-'+l+'s-'+s.model+'-'+s.metric+'.svg'
 a.href=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(root.node())],{type:'image/svg+xml'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
