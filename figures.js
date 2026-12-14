// Each view renders from a fresh per-project state. Numeric tables live in results.js.
const labels=['NormWear · IMU','ECGFounder · ECG','Equal weights','Fitted weight','Quality-adaptive']
const scores=['AUROC','Average precision']
const names=['BCIC IV-2A','BCIC IV-2B','SD-SSVEP','HGD']
const fmt=(v,d=1)=>v.toFixed(d), diff=(v,d=1)=>(v>0?'+':'')+fmt(v,d)
const maxIndex=a=>a.indexOf(Math.max(...a))
let s,mode
const init=[{sample:1,metric:0},{row:4,model:4,metric:0,q:60,alpha:40},{row:7,set:0,base:2},{size:2,task:8,method:0},{step:0},{listen:0,look:0},{v:70},{task:2,model:1},{v:50},{v:20},{start:34,end:56,set:0},{t:-17}]
function choices(key,arr,label,selected=s[key]){
 return '<div class="choices" role="group" aria-label="'+label+'">'+arr.map((x,i)=>'<button data-key="'+key+'" data-n="'+i+'" aria-pressed="'+(i===selected)+'">'+x+'</button>').join('')+'</div>'
}
function select(key,label,arr){
 return '<label>'+label+'<select data-key="'+key+'">'+arr.map((a,i)=>'<option value="'+i+'" '+(s[key]===i?'selected':'')+'>'+a+'</option>').join('')+'</select></label>'
}
function slider(key,label,min,max,unit=''){
 return '<label class="slider">'+label+' <output>'+s[key]+unit+'</output><input type="range" data-key="'+key+'" min="'+min+'" max="'+max+'" value="'+s[key]+'"></label>'
}
const group=(...items)=>'<div class="group">'+items.join('')+'</div>'
const note=t=>'<div class="note">'+t+'</div>'
const caption=t=>'<div class="cap">'+t+'</div>'
const panel=(...items)=>'<div class="panel">'+items.join('')+'</div>'
function bars(keys,nums,active=0,precision=1,unit='%',max=100){
 return '<div class="bars">'+nums.map((v,i)=>`<div class="bar ${i===active?'pick':''}"><span>${keys[i]}</span><div><i style="width:${v/max*100}%"></i></div><em>${fmt(v,precision)+unit}</em></div>`).join('')+'</div>'
}
function speech(){
 const rows=[
 ['I guess I like to take care of it.','I guess I like to take care of it','I guess I like to take care of it',0,0],
 ['Oh well, no point in dwelling on the past.','Well no point in dwelling on the past','Well no point in <mark>playing</mark> on the past',.14,.17],
 ['Fill the jar to the top with boiling water.','<mark>The dog</mark> to the top with boiling water','<mark>They go on</mark> to the <mark>head with feeling good</mark>',.19,.42]
 ]
 const [ref,a,b,x,y]=rows[s.sample]
 if(mode===0)return ['<div class="percentile">Generated PER percentile'+choices('sample',['10th','50th','90th'],'Generated PER percentile')+'</div>',
 panel(caption('Target sentence'),'<div class="quote">'+ref+'</div>',caption('Real recording · PER '+fmt(100*x,0)+'%'),'<div class="quote">'+a+'</div>',caption('Generated trial · PER '+fmt(100*y,0)+'%'),'<div class="quote">'+b+'</div>'),
 note('PER = phoneme error rate. Examples were selected by percentile from sentences of six or more words. Highlights flag changed wording.'),
 ['Both trials decode correctly here. This is a low-error example, not the overall result.','The generated trial changes “dwelling” to “playing.” Both decodes omit “Oh.” PER scores speech sounds, not highlighted words.','Both decodes miss the first few words. The generated trial also loses the phrase “boiling water.”'][s.sample]+' These examples use recorded timing, unlike the unseen-text test.']
 const values=s.metric?[8.9,25.3,31.1,39.4]:[10.1,21.2,25.6,32]
 return [choices('metric',['Phoneme error','Word error'],'Metric'),panel(caption('Released decoder · lower is better · 0–50%'),bars(['Real reference','Mean μ only','μ + flow sample','Poisson model'],values,1,1,'%',50)),
 note('Text + day → phoneme durations → 512 features every 20 ms → fixed decoder. Flow adds trial variability around the predicted mean.'),
 'Adding flow raises '+(s.metric?'WER':'PER')+' by '+fmt(values[2]-values[1])+' percentage points relative to μ alone. Generated trials use 6,356 unseen sentences. Real held-out trials are a separate reference. One participant and one seed.']
}
function fall(){
 if(mode){
 const w=s.alpha*s.q/10000,z=.72*(1-w)+.24*w
 return [group(slider('alpha','Fitted weight α',0,100,'%'),slider('q','ECG quality q',0,100,'%')),
 panel(caption('Illustrative inputs · IMU 0.72 / ECG 0.24'),bars(['IMU weight','ECG weight'],[100*(1-w),100*w],1),'<div class="formula">s = (1 − w) × 0.72 + w × 0.24 = '+fmt(z,3)+'</div>'),
 note('w = α × q. Try setting q to zero. The published evaluation fits α on inner participant holdouts.'),
 'ECG receives '+fmt(100*w)+'% of the weight. Quality measures agreement between two QRS detectors before the cutoff. These example scores illustrate Eq. 4 and do not estimate individual risk.']
 }
 return timing()
}
function bite(){
 if(mode){
 const a=results.grid.flat(),x=s.row%5,y=Math.floor(s.row/5)
 return ['','<div class="kernel">'+matrix(a,['0.1','0.2','0.3','0.4','0.5'],[3,6,9,12],s.row,2,79,86,false)+'</div>',
 note('Select a cell to inspect a measured configuration. Darker cells have higher accuracy (%).'),
 'Kernel '+(y+1)*3+' at dropout '+fmt((x+1)/10)+' gives '+fmt(a[s.row],2)+'% accuracy. '+(s.row===7?'This is the highest reported setting.':fmt(Math.max(...a)-a[s.row],2)+' percentage points below the best setting (6, 0.3).')]
 }
 const opts=Object.keys(results.within).filter(k=>k!=='BITE'),base=opts[s.base],j=[0,1,3,2][s.set],paired=s.set!==3
 let keys=['BITE',''+base],a=keys.map(k=>results.within[k][j]),b=paired?keys.map(k=>results.cross[k][s.set]):[]
 return [group(select('set','Dataset',names),select('base','Compare with',opts)),panel(caption('Within participant · accuracy'),bars(keys,a,0,2),paired?caption('Across participants · accuracy')+bars(keys,b,0,2):note('HGD has no cross-participant row in Table II.')),
 note('Pyramid time–frequency attention combines EEG features at different scales. A bidirectional temporal network then uses context in both directions.'),
 paired?'BITE drops '+fmt(a[0]-b[0],2)+' percentage points on unseen participants. Its cross-participant difference from '+base+' is '+diff(b[0]-b[1],2)+' points. These are differences in means.':'On HGD, BITE differs from '+base+' by '+diff(a[0]-a[1],2)+' percentage points within participants.']
}
function spike(){
 if(mode){
 const tasks=['ARC-e','ARC-c','WG','BQ','PIQA','HS','OBQA','HQA','Eight-task mean']
 const a=results.spike[2*s.size],b=results.spike[2*s.size+1],i=s.task
 return [group(choices('size',['0.125B','0.35B','1.3B'],'Model size'),select('task','Task',tasks)),panel(caption('Zero-shot accuracy · '+tasks[i]),bars(['KD','SpikeOPD'],[a[i],b[i]],1),caption('Change from KD · percentage points'),
 '<div class="tiles">'+tasks.slice(0,8).map((k,j)=>`<button data-key="task" data-n="${j}" aria-pressed="${j===i}">${k}<strong>${diff(b[j]-a[j])}</strong></button>`).join('')+'</div>'),
 note('Select a task or switch back to the unweighted mean. SpikeOPD values are means across three seeds.'),
 'At this scale, SpikeOPD improves '+b.slice(0,8).filter((v,k)=>v>a[k]).length+' of eight tasks and changes the mean by '+diff(b[8]-a[8])+' percentage points.']
 }
 const models=['Vanilla OPD','Small LR','Clipped','SpikeOPD'],k=s.method
 const tasks=[[168.5,500],[527,1000],[327,500],[null,1000]]
 return [choices('method',models,'Training control'),panel(caption('Mean collapse onset / update budget · 0–1,000'),
 tasks.map(([on,end],i)=>`<div class="run ${k===i?'selected':''}"><span>${models[i]}</span><div class="track"><i style="width:${end/10}%"></i>${on?'<b style="left:'+on/10+'%"></b>':''}</div><em>${on??'None'} / ${end}</em></div>`).join(''),
 caption('Amber tick = mean onset · teal line = budget')),
 note('All four controls start from the same distilled checkpoint. SpikeOPD adds policy anchoring and spike regularization to teacher correction.'),
 k===3?'No collapse in 10 runs through 1,000 updates. This is the tested budget, not a claim of indefinite stability.':models[k]+' collapsed in 10 of 10 runs, with mean onset at update '+tasks[k][0]+'. SpikeOPD had zero collapses in 10 runs through 1,000 updates.']
}
function attention(){
 const i=s.look===2?2:s.listen===s.look?0:1,cond=['SameSide','DifferSide','OnlyListen']
 return [group(select('listen','Listen to',['Left speaker','Right speaker']),select('look','Look at',['Left speaker','Right speaker','Audio only'])),
 panel('<div class="speakers">'+[0,1].map(n=>'<div class="'+(s.listen===n?'heard':'')+'"><div class="headicon">'+(s.look===2?'♫':'<i></i>')+'</div>'+['Left','Right'][n]+' · '+(s.listen===n?'target':'other')+'<br><small>'+(s.look===n?'↑ Gaze':s.look===2?'No video':'&nbsp;')+'</small></div>').join('')+'</div>',caption('Questionnaire accuracy · pooled by condition'),bars(cond,[69,56,54],i,0)),
 note('Two speakers read dates simultaneously. Participants reported the dates spoken by the target. Scores pool left and right trials.'),
 ['Looking toward the target improved mean accuracy by 13 points versus looking away (p < 0.05) and 15 versus audio alone (p < 0.001).','Looking away gave a two-point advantage over audio alone. That difference was not statistically significant.','Audio alone yielded 54%. Looking toward the target yielded 69%, while looking away yielded 56%.'][i]]
}
function eeg(){
 const models=['LaBraM','CBraMod','BIOT','EEGPT','NeuroGPT','ST Trans.','NeuroLM'],tasks=['KaggleERN','Stress','Movement','SEED-VII','ISRUC']
 const a=results.bench[s.task],k=maxIndex(a),r=1+a.filter(v=>v>a[s.model]).length
 return [group(select('task','Task',tasks),select('model','Highlight',models)),panel(caption('Best full fine-tuning · balanced accuracy'),bars(models,a,s.model,2)),
 note('Compare models on the same task. The best configuration is selected separately for each model. These values are not run averages.'),
 models[s.model]+' ranks '+r+' of seven on '+tasks[s.task]+'. '+models[k]+' leads at '+fmt(a[k],2)+'%. Try switching between Movement and ISRUC sleep staging.']
}
function vision(){
 const [top,second,other]=[[.48,.18,.14],[.74,.62,.14],[.84,.28,.12]][s.step],gap=(top-second)/(top+second+other)
 const crops=['35 12 105 45','0 0 340 150','0 0 340 150']
 const scene=`<svg class="land" viewBox="${crops[s.step]}" role="img" aria-label="Illustrative village above and left of a river"><rect width="340" height="150" fill="#254f42"/>
 <path d="M208 -10 Q120 42 233 77 T226 170" fill="none" stroke="#79d2c5" stroke-width="23"/>
 ${Array.from({length:13},(_,i)=>'<path d="M-10 '+(i*9+48)+' q55 -35 154 -3" fill="none" stroke="#679b6d" stroke-width="3"/>').join('')}
 ${[48,80,112].map((x,i)=>'<g transform="translate('+x+' '+(24+i%2*9)+')"><rect width="18" height="18" fill="#f8e6c9"/><path d="M-4 0 L9 -10 L22 0Z" fill="#e59065"/><rect x="7" y="9" width="5" height="9" fill="#7c513f"/></g>').join('')}
 ${s.step===1?'<rect x="34" y="8" width="112" height="51" rx="8" fill="#547565" stroke="#f4ba83" stroke-dasharray="3 3"/>':''}</svg>`
 return [choices('step',['Detail only','Context only','Combined'],'View'),panel(caption('Where is the village relative to the river?'),scene,
 group('<div>Top support<br><strong>'+fmt(top,2)+' / 0.65 · '+(top>=.65?'Pass':'Fail')+'</strong></div>','<div>Normalized gap<br><strong>'+fmt(gap,3)+' / 0.15 · '+(gap>=.15?'Pass':'Fail')+'</strong></div>')),
 note('Illustrative support for left, right and across: '+[top,second,other].map(v=>fmt(v,2)).join(', ')+'. Gap = (first − second) / total.'),
 ['Keep searching. The crop shows houses but no river. The leading option has too little absolute support.','Keep searching. The river is visible but two candidate answers are still too close.','Accept “left.” Both checks pass when the detail and reference region are visible together.'][s.step]]
}
function track(a,b,max,col){
 return '<div class="band"><i style="left:'+a/max*100+'%;width:'+(b-a)/max*100+'%;background:var(--'+col+')"></i></div>'
}
function ground(){
 if(mode){
 const rows=[[23,25.1,14.6,67.5],[15.6,15.6,18.2,88.1],[45.5,45.5,60.6,85.7],[0,0,33.3,null]],r=rows[s.set]
 return [choices('set',['TUAR','TUSZ','CHB-MIT','Siena'],'Corpus'),panel(caption('Top-1 recall at temporal IoU ≥ 0.5'),bars(['Presence-guided','+ Refinement','LaBraM LoRA'],r.slice(0,3),1)),
 note('Recall counts matching queries whose top interval reaches the overlap threshold. Presence AUROC measures a separate ranking task.'),
 (r[3]===null?'Siena has no seizure-free recording. Presence AUROC is omitted following Table IV.':'Presence-guided AUROC is '+fmt(r[3]/100,3)+'.')+' Refinement changes recall by '+diff(r[1]-r[0])+' points. The refined model differs from LaBraM LoRA by '+diff(r[1]-r[2])+' points.']
 }
 const a=s.start,b=s.end,overlap=Math.max(0,Math.min(50,b)-Math.max(30,a)),union=b-a+20-overlap,iou=overlap/union
 return [group(slider('start','Proposed onset',0,b-1,' s'),slider('end','Proposed offset',a+1,90,' s')),
 panel(caption('Illustrative query · “Find the seizure”'),'<div class="between"><span>0 s</span><span>45 s</span><span>90 s</span></div>',
 'Reference · 30–50 s',track(30,50,90,'cyan'),'Proposal · '+a+'–'+b+' s',track(a,b,90,'amber'),
 '<div class="formula">IoU = '+overlap+' / '+union+' = '+fmt(iou,3)+' · '+(iou>=.5?'Hit':iou>0?'Loose overlap':'Miss')+'</div>'),
 note('This example uses invented intervals. Move either boundary, then compare the paper’s results in Dataset results.'),
 'The proposal shares '+overlap+' seconds with the reference. A hit requires at least half of the union. '+(iou>=.5?'Try extending the end to 80 s.':'Try matching both boundaries.')]
}
function ner(){
 const t=s.t
 return [slider('t','Time from event',-25,2,' s'),panel(caption('27-second epoch · schematic timing'),
 '<div class="timeline"><i style="left:'+100*(t+25)/27+'%"></i>Baseline · −25 to −20 s'+track(0,5,27,'green')+'EEG · around −17 s'+track(7.85,8.15,27,'cyan')+'Gait analysis · −3 to 0 s'+track(22,25,27,'amber')+'</div><div class="between"><span>−25 s</span><span>Event at 0 s · end +2 s</span></div>'),
 note('The abstract describes 27 events in five people. The EEG results refer to 15 falls or near falls. These are group observations, not individual warning times.'),
 t< -20?'Normal walking sets the spectral baseline for the event-related analysis.':t< -17?'This portion of the event window precedes the reported EEG change.':t< -3?'Figure 1 reports a broad power reduction exceeding 5 dB in independent component 20 at about −17 s.':t<0?'The final three seconds show altered step frequency (p < 0.05) and increased inter-limb asymmetry (p < 0.01) versus matched walking.':'The event has started. Post-event data are part of the descriptive EEG epoch.']
}
