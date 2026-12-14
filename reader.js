const atlasKeys=['speech','fall','bite','spike','eeg','ground']
let pageNumber=0,showTable=false
function studio(){
 const id=studies[current][0],pages=gallery[id],f=pages[pageNumber],options=pages.map(x=>x.option)
 const labels={fall:'History',bite:'Dataset',spike:'Scale',ground:'Metric'}
 $("#download").textContent=showTable?"Export CSV ↓":"Export SVG ↓"
 const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(matchMedia('(max-width: 850px)').matches?f.mobile:f.svg)
 const controls=options.length>1?'<div class="choose">'+labels[id]+options.map((op,i)=>'<button data-page="'+i+'" aria-pressed="'+(i===pageNumber)+'">'+op+'</button>').join('')+'</div>':'<span></span>'
 const table='<div class="values" tabindex="0"><table><thead><tr>'+f.cols.map(t=>'<th scope="col">'+t+'</th>').join('')+'</tr></thead><tbody>'+f.rows.map(r=>'<tr><th scope="row">'+r[0]+'</th>'+r.slice(1).map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 const nav=atlasKeys.map((key,i)=>'<button data-study="'+key+'" aria-pressed="'+(key===id)+'">'+studies.find(st=>st[0]===key)[1]+'</button>').join('')
 stage.innerHTML='<div class="reading">'+controls+'<button id="toggleTable">'+(showTable?'View figure':'View data')+'</button></div>'+(showTable?table:'<div class="artboard" tabindex="0"><img alt="'+f.heading+'. '+f.story+'" src="'+url+'"></div>')+'<div class="note">'+f.note+'</div>'
 $('#credit').innerHTML='<div class="jump">'+nav+'</div>'
 $('#insight').textContent=f.story
 $('#download').hidden=false
 dialog.classList.add('wide')
 $('#toggleTable').onclick=()=>{showTable=!showTable;studio();$('#toggleTable').focus({preventScroll:true})}
 stage.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>{
  pageNumber=+b.dataset.page;studio()
  stage.querySelector('[data-page="'+pageNumber+'"]').focus({preventScroll:true})
 })
 document.querySelectorAll('[data-study]').forEach(b=>b.onclick=()=>openAtlas(b.dataset.study))
}
function openAtlas(key){
 history.replaceState(null,'','#figure-'+key)
 launch(studies.findIndex(a=>a[0]===key),true)
}
function saveStudy(){
 const f=gallery[studies[current][0]][pageNumber],a=document.createElement('a')
 a.download=f.name+(showTable?'.csv':'.svg')
 a.href=URL.createObjectURL(new Blob([showTable?[f.cols,...f.rows].map(row=>row.join(',')).join('\n'):f.svg],{type:showTable?'text/csv':'image/svg+xml'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
matchMedia('(max-width: 850px)').addEventListener('change',()=>{if(dialog.open&&mode===-1)studio()})
