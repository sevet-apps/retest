import {icon as i} from './icons.js'
import {archive,candidates,docs,findFixture,fixtures} from './data/fixtures.js'
import {btn,esc,shortDate,pdf,modal} from './ui.js'

export function history(f,rows) {
  return `<h3>Sample history</h3>${[...rows].reverse().map(t=>
    btn('test:'+t.sample,`<div><b>${shortDate(t.date)}</b><p>${t.stage}</p></div><strong>${esc(t.ppb)} ppb</strong>${i('right',16)}`,
    'View '+t.sample+' · '+shortDate(t.date)+' · '+t.ppb+' ppb','result')).join('')}`
}

function chart(tests) {
  const latest=tests.at(-1), max=Math.max(...tests.map(t=>parseFloat(t.ppb)||0))
  const measure=tests.length===1?'Archived lead result':tests.length===3?'Lead at retest':'Lead after replacement'
  return `<div class="metric"><label>${measure}</label>
    <strong>${esc(latest.ppb)} <small>ppb</small></strong><p>${shortDate(latest.date)}</p>
    ${tests.length>1?`<div class="bars" aria-hidden="true">${tests.map((t,index)=>{
      const h=t.ppb.startsWith('<')?3:Math.max(4,Math.round(Number(t.ppb)/max*52))
      const color=index===0?'#90b3fe':(tests.length===3 && index===1 || tests.length===2 && Number(t.ppb)>5)?'#ff9850':'#1fa57a'
      return `<span data-month="${['Jun','Oct','Jan'][index]}" style="--height:${h}px;--color:${color}">${esc(t.ppb)}</span>`
    }).join('')}</div>`:''}</div>`
}

function choose(f) {
  const trial=fixtures.find(x=>x.room===(f.room===16?9:16))
  const options=[trial,f,...fixtures.filter(x=>x!==trial&&x!==f&&x.needsTask)]
    .map(x=>candidates.find(t=>t.fixture===x.id))
  return `<div class="step">
    <h3 tabindex="-1" id="step">Attach a sample</h3>
    <p>Jan 16, 2025 · ${pdf('jan',2,'PBS report, p. 2','inline')}</p>
    <p class="tip">${i('check',15)} Task saved in this browser</p>
    <p>Match the sample to ${f.name}. Try ${f.room===16?'Room 9':'Room 16'} first to see the ID check.</p>
    <div class="choices">${options.map(({fixture,sample})=>{
      const owner=findFixture(fixture)
      return `<div>${btn('attach:'+sample,`<div><b>${owner.name}</b><code>${sample}</code></div>${i('plus',18)}`,
        'Attach '+owner.name+' sample '+sample,'choice')}<div class="error" role="alert"></div></div>`
    }).join('')}</div>
    ${btn('record',i('time',16)+'View sample history','','link')}</div>`
}

function verify(f) {
  const t=f.tests[2]
  return `<div class="step">
  <h3 id="step" tabindex="-1">${i('check',18)} Fixture matched</h3>
  <p>The district links this sample to ${f.id}.</p>
  <div class="proof">
    <b>${f.id} · Classroom ${f.room}</b>
    <div>${shortDate(t.date)} · Post-remediation</div>
    <div class="pair"><code>${t.sample}</code><strong>&lt;1 ppb</strong></div>
    ${pdf('plan',f.page,'Longfellow Action Plan, p. '+f.page)}
  </div>
  <p>${pdf('jan',2,'PBS, p. 2','inline')} lists ${f.name}, drinking fountain, &lt;1.0 ppb. Check both IDs before confirming.</p>
  ${btn('detach',i('left',16)+'Choose a different sample','','link')}
  ${btn('confirm:'+t.sample,i('check')+'Confirm sample','','primary')}</div>`
}

export function inspector(f,task,record=false) {
  const old=f.historic, done=!!task?.confirmed, returned=done||!old&&!f.needsTask
  const label=old?'Archived point':returned?f.finalStatus:task?.sample?'Review match':task?'Task open':'Retest needed'
  const step=!!task&&!done&&!record
  const rows=done?f.tests:f.tests.slice(0,2)
  const action=old||!f.needsTask?'':done?btn('export',i('download')+'Export record','','primary early'):
    task?btn('resume',i('tasks')+'Resume task','','primary early'):btn('create',i('plus')+'Create retest task','','primary early')
  const source=old?pdf('archive',5,'Figure 1 · PDF p. 5'):btn('evidence',i('doc',16)+'Longfellow Action Plan, p. '+f.page+i('right',14),'','link')
  return `<div class="title"><span>${i('drop',17)} Drinking fountain</span>${btn('close-card',i('x',20),'Close fixture')}</div>
    <div class="hero"><h2 tabindex="-1" id="fixture-title" class="${f.name.length>9?'compact':''}">${f.name}</h2>
      ${btn('copy','<code>'+f.id+i('copy',14)+'</code>','Copy fixture ID '+f.id,'copy')}
      ${step?'':'<div class="mobile-reading">'+esc(rows.at(-1).ppb)+' ppb</div>'}<div class="status ${old?'neutral':returned?'good':''}">${i(old?'time':returned?'check':'alert',15)} ${label}</div>
      <img src="assets/fountain.svg" alt="" width="145" height="145">
    </div>
    ${btn('location',i('locate',16)+(old?'2016 point · Figure 1':'Room only · Placement unverified')+i('info',15),'','precise')}
    ${step?'':action}<hr>
    ${step?(task.sample?verify(f):choose(f)):`${chart(rows)}
      ${returned?`<p class="return-note">Service status from the district action plan.</p>`:''}
      ${history(f,rows)}${source}${done?btn('reset-task','Replay October 2024','','link secondary'):''}
      ${old?`<p class="return-note">2016 record only. This ID does not establish a match to a later fixture.</p>`:''}`}`
}

export function evidence(f) {
  const heading='Source: Pasco School District, Longfellow Action Plan, p. '+f.page
  modal('District record',`<p>${heading}</p>
    <div class="source-sheet"><div class="sheet-heading">Longfellow Elementary School</div>
      <div class="pair"><b>${f.id}</b><span>${Number.isInteger(f.room)?'Classroom '+f.room:'Staff Lounge'}</span></div>
      <p>Drinking fountain · Replaced</p>
      <table><thead><tr><th>Collected</th><th>Sample ID</th><th>Lead</th></tr></thead>
      <tbody>${f.tests.map(t=>`<tr class="${t.doc==='oct'?'highlight':''}"><td>${shortDate(t.date)}</td><td>${t.sample}</td><td>${esc(t.ppb)} ppb</td></tr>`).join('')}</tbody></table>
      <div class="return-note">${i('check',16)} Remediation complete · Returned to service</div>
    </div>
    <p>Transcribed from the complete plan, including the later outcome. The district received the Oct 9, 2024 test results on Nov 15. The district records the service decision separately from the sample date.</p>
    ${pdf('plan',f.page,'Open original PDF · p. '+f.page,'primary')}
    ${pdf('plan',1,'Sampling and receipt dates · p. 1')}`,'wide')
}

export function testDetail(f,sample) {
  const t=f.tests.find(t=>t.sample===sample)
  if(!t)return
  const row=(term,value)=>`<dt>${term}</dt><dd>${esc(value)}</dd>`
  modal('Sample details',`<p>Longfellow Elementary · ${f.name}</p>
    <dl>${row('Collected',shortDate(t.date))}${row(f.historic?'Plan point':'Fixture ID',f.id)}
    ${row('Sample ID',t.sample)}${t.lab?row('OnSite lab ID',t.lab):''}${row('Lead',t.ppb+' ppb')}${row('Stage',t.stage)}
    ${!f.historic?row('Results received',({june:'Jul 12, 2024',oct:'Nov 15, 2024',jan:'Jan 29, 2025'})[t.doc]):''}</dl>
    ${t.doc==='jan'?'<p>PBS reports &lt;1.0 ppb, below the quantitation limit. The district lists &lt;1 ppb. The less-than sign is retained in the export.</p>':''}
    ${f.historic?'<p>Date per Fulcrum’s cover letter, p. 1. The laboratory appendix gives Nov 10 as the receipt date. These records are historical.</p>':''}
    <h3>Source documents</h3><div class="stack">
    ${pdf(t.doc,t.page,docs[t.doc]+', p. '+t.page)}
    ${t.lab?pdf('jan',5,'OnSite laboratory record, PDF p. 5'):''}
    ${f.historic?pdf('archive',5,'Figure 1, PDF p. 5'):pdf('plan',f.page,'Fixture and sample IDs · Action Plan, p. '+f.page)}
    ${f.historic?pdf('archive',1,'Cover letter, p. 1'):pdf('plan',1,'District receipt dates, p. 1')}</div>`)
}

export function locationDetail(f) {
  const other=(f.historic?fixtures:archive).find(a=>a.room===f.room)
  const old=f.historic?f:other,recent=f.historic?other:f
  modal(f.name+' location',`<p>Longfellow Elementary · Floor ${f.floor}</p>
    ${old?`<div class="proof"><b>2016 · ${old.id}</b><p>Historical point taken from Figure 1. November 2016 sampling, published July 21, 2017.</p>${pdf('archive',5,'Fulcrum, Figure 1, PDF p. 5')}</div>`:''}
    ${recent?`<div class="proof"><b>2024–25 · ${recent.id}</b><p>The district identifies ${recent.name}. The pin represents the room. The installation position is unverified.</p>${pdf('plan',recent.page,'District action plan, p. '+recent.page)}</div>`:''}
    ${other?`<p>Both records name the same room. The documents do not establish that the fixtures are identical.</p>${btn('point:'+other.id,i('layers')+'Show '+other.id+' on plan','','subtle')}`:''}
    ${recent?btn('upload:'+recent.id,i('upload')+'Upload floor plan','','primary'):''}`)
}
