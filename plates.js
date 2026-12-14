// Cover illustrations are schematics. Numeric charts below read the paper tables.
const plate=(id,idx)=>{
 const svg=d3.create('svg').attr('viewBox','0 0 440 218').attr('aria-hidden','true').attr('class','plate')
 const line=d3.line(),gold='#ffc592',mint='#83dbca',lime='#d4ed95',base='#10382f'
 const path=(p,col,w=1,alpha=1)=>svg.append('path').attr('d',p).attr('stroke',col).attr('opacity',alpha).attr('fill','none').attr('stroke-width',w).attr('stroke-linejoin','round').attr('stroke-linecap','round')
 const circle=(x,y,r,c,f='none',w=1)=>svg.append('circle').attr('cx',x).attr('cy',y).attr('r',r).attr('fill',f).attr('stroke',c).attr('stroke-width',w)
 const text=(x,y,t,col=mint)=>svg.append('text').attr('x',x).attr('y',y).attr('fill',col).attr('font-family','Menlo,monospace').attr('font-size',10).attr('letter-spacing',1.3).text(t)
 const rand=d3.randomLcg(.31),gauss=(v,m,w)=>Math.exp(-(((v-m)/w)**2))
 const x=d3.range(0,441,2),wave=(fn,col,w,a)=>path(line(x.map(t=>[t,fn(t)])),col,w,a)
 const gradient=svg.append('defs').append('radialGradient').attr('id','wash-'+id)
 gradient.append('stop').attr('stop-color','#205847')
 gradient.append('stop').attr('offset','100%').attr('stop-color','#0b3029')
 svg.append('rect').attr('width',440).attr('height',218).attr('fill','url(#wash-'+id+')')
 svg.append('path').attr('d',d3.cross(d3.range(12,440,16),d3.range(10,218,16)).map(([x,y])=>'M'+x+' '+y+'h.8').join('')).attr('stroke',mint).attr('opacity',.38)
 if(id==='speech'||id==='pulse'||id==='motion'){
  for(let i=0;i<36;i++){
   const f=i/35,offset=77+f*58
   wave(t=>offset+(id==='pulse'?(-83*gauss(t%149,75,4)+29*gauss(t%149,85,5)-20*gauss(t%149,108,10))*Math.sin(f*2+.55): (Math.sin(.063*t+f*4.6)*gauss(t,160,68)*56+Math.sin(.091*t-f*4.8)*gauss(t,291,57)*43+Math.sin(.029*t-f*4)*16)),d3.interpolateRgbBasis([mint,'#5eddbc',lime,gold])(f),.95,.8)
  }
  if(id==='speech')for(let j=0;j<13;j++)for(let i=0;i<60;i++){const a=rand()*400+20,y=151+j*3;if(rand()<.08+.58*gauss(a,135+j*4,26)+.41*gauss(a,290-j*2,24))path('M'+a+' '+y+'v2',j<6?mint:gold,1.05,.8)}
 }else if(id==='fall'||id==='ner'){
  const poses=d3.range(7).map(k=>{
   const t=k/6*Math.PI*1.3-.45, x=65+k*49,y=107+4*Math.cos(t*2),ac=Math.cos(t),head=[x+9,y-65],shoulder=[x+4,y-44],hip=[x,y]
   let pts=[head,shoulder,hip],branches=[]
   const end=([x,y],l,a)=>[x+l*sin(a),y+l*cos(a)]
   for(const sign of [-1,1]){
    const knee=end(hip,38,.08+sign*ac*.52),ankle=end(knee,37,sign*ac*.5-.13-.85*Math.max(sign*sin(t),0))
    const toe=end(ankle,16,1.36-.42*Math.max(sign*sin(t),0)),elbow=end(shoulder,28,-sign*ac*.56-.25),hand=end(elbow,28,-sign*ac*.53+.62)
    pts.push(knee,ankle,toe,elbow,hand);branches.push([hip,knee,ankle,toe],[shoulder,elbow,hand])
   }
   return {pts,branches}
  })
  path('M22 186H418',mint,.8,.4)
  for(const i of [0,2,4,6,9,11])path(d3.line().curve(d3.curveCatmullRom)(poses.map(p=>p.pts[i])),i===4?gold:mint,1,.62).attr('stroke-dasharray','2 4')
  poses.forEach(({pts,branches},i)=>{
   const a=i===4?1:.25+.14*(i%2),c=i===4?lime:mint
   circle(...pts[0],9,c,base,1.7).attr('opacity',a)
   path(line([pts[0].map((d,k)=>k?d+9:d),...pts.slice(1,3)]),c,2.4,a)
   branches.forEach(b=>path(line(b),c,1.95,a))
   pts.slice(1).forEach(([x,y],j)=>circle(x,y,[3,8].includes(j)?3.3:2.3,c,[3,8].includes(j)?gold:base,1.25).attr('opacity',a))
  })
  if(id==='fall'){
   const [xx,yy]=poses[4].pts[4]
   circle(xx,yy,7,gold)
   path('M'+xx+' '+yy+'l28 -30h46',gold,.9)
   text(xx+46,yy-35,'IMU',gold)
   wave(t=>29-4*sin(t/13)-15*gauss(t%91,43,2)+8*gauss(t%91,48,3),mint,1.1,.8)
  }
 }else if(id==='bite'||id==='eeg'){
  const w=164,vals=d3.range(w*w).map(i=>{const x=i%w,y=Math.floor(i/w);return gauss(x,52,42)*gauss(y,50,43)+.83*gauss(x,120,33)*gauss(y,111,35)-.44*gauss(x,85,30)*gauss(y,86,30)})
  const cp='head-'+id
  svg.select('defs').append('clipPath').attr('id',cp).append('circle').attr('cx',220).attr('cy',110).attr('r',82)
  for(let i=0;i<13;i++)wave(t=>70+i*6+sin(t/20+i/3)*14+sin(t/10-i*.34)*8,mint,.7,.53)
  circle(220,110,82,lime,base)
  const contours=d3.contours().size([w,w]).thresholds(d3.range(-.3,1,.055))(vals)
  const g=svg.append('g').attr('clip-path','url(#'+cp+')').append('g').attr('transform','translate(138,28)')
  const pal=d3.scaleLinear().domain([-.3,.3,.72,1]).range(['#13413b','#237868','#a5d985','#ffd099'])
  g.selectAll('path').data(contours).join('path').attr('d',d3.geoPath()).attr('fill',v=>pal(v.value)).attr('stroke','#102d27').attr('stroke-width',.6)
  circle(220,110,82,lime)
  path('M210 28L220 16L230 28M138 99q-14 -9 -8 15t9 10M302 99q14 -9 8 15t-9 10',lime,1.3)
  for(const [r,n] of [[0,1],[27,6],[48,12],[69,18]])for(let i=0;i<n;i++)circle(220+r*sin(i*2*PI/n),110+r*cos(i*2*PI/n),2.35,'#f2f5da',base,.9)
 }else if(id==='spike'){
  const layers=[5,8,10,6,3].map((n,j)=>d3.range(n).map(i=>[66+77*j,109+(i-(n-1)/2)*17]))
  layers.slice(1).forEach((a,k)=>a.forEach(p=>layers[k].forEach(q=>path(line([p,q]),mint,.65,.16))))
  for(let j=0;j<5;j++)path(line(layers.map(a=>a[Math.floor(rand()*a.length)])),j%2?lime:gold,1.5,.85)
  layers.flat().forEach(([x,y])=>circle(x,y,4,mint,rand()>.66?lime:base))
 }else if(id==='attention'){
  for(let j=0;j<2;j++)for(let k=0;k<16;k++)circle(j?320:120,110,7+k*6,j?gold:mint,'none',1).attr('opacity',1-k*.041)
  path('M180 109Q220 68 260 109Q220 150 180 109Z',lime,1.5).attr('fill',base);circle(213,109,13,lime,lime);circle(210,109,7,base,base)
 }else if(id==='vision'){
  for(let i=0;i<28;i++)wave(t=>87+i*5+sin(t*.013+i*.08)*27+sin(t/31+i*.03)*12,d3.interpolateRgb(mint,lime)(i/28),1,.78)
  for(let i=0;i<3;i++)svg.append('rect').attr('x',90+i*40).attr('y',35+i*18).attr('width',240-80*i).attr('height',147-i*36).attr('stroke',gold).attr('stroke-width',1.6).attr('fill','none')
 }else if(id==='ground'){
  for(let j=0;j<9;j++)wave(t=>44+j*16+(rand()-.5)*(6+24*gauss(t,238,63))+3*sin(t/14+j*5),mint,1.1,.85)
  for(const [x,y,w,col] of [[118,25,169,gold],[157,30,162,lime]])svg.append('rect').attr('x',x).attr('y',y).attr('width',w).attr('height',165).attr('stroke',col).attr('fill',col).attr('fill-opacity',.09)
 }else for(let i=0;i<100;i++)circle(86+i%20*14,68+Math.floor(i/20)*20,4.8,mint,i<69?lime:i<83?gold:base)
 text(15,20,'FIG. '+String(idx+1).padStart(2,'0'),'#e0edcf')
 return svg.node().outerHTML
}
