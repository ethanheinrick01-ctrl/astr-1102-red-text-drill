(() => {
  'use strict';
  const data = window.ASTRFinalCourse, evidence = window.ASTRFinalEvidence;
  const units = data.units, selected = new Set();
  const labels = {topHat:'Top Hat', homework:'Homework', pastExam:'Returned exams', gap:'Fresh checks'};
  const groupNames = [...new Set(units.map(u => u.group))];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const link = (route, label, cls='btn') => '<a class="'+cls+'" href="#/topic/'+esc(route)+'">'+esc(label)+'</a>';
  const button = (attr,label,cls='btn') => '<button type="button" class="'+cls+'" '+attr+'>'+esc(label)+'</button>';
  const sourceLink = (url,label) => '<a class="btn" href="'+esc(evidence.url(url))+'" target="_blank" rel="noopener">'+esc(label)+'</a>';
  const meter = (n,d,label) => '<div class="meter" role="progressbar" aria-label="'+esc(label)+'" aria-valuenow="'+n+'" aria-valuemin="0" aria-valuemax="'+d+'"><span style="width:'+100*n/(d||1)+'%"></span></div>';
  const stat = (n,d,label) => '<div><b>'+n+'/'+d+'</b><span>'+esc(label)+'</span>'+meter(n,d,label)+'</div>';
  const eyebrow = u => u.practiceCard ? 'TOP HAT PRACTICE · POINT '+u.number+' OF 29' : 'CUMULATIVE REVIEW · '+u.group.toUpperCase();
  const bank = () => window.ASTR1102_FOCUS_ASSESSMENT.questions;
  const assigned = u => bank().filter(q=>q.focusUnitIds.includes(u.id));
  const attributes = {eagle:['eagle','The Pillars of Creation in the Eagle Nebula'],crab:['crab','Optical image of the Crab Nebula'],'deep-field':['hdf','The Hubble Deep Field'],'hubble-camera':['hdf','The Hubble Deep Field with its instrument credit'],'inner-spiral':['radio','The radio structure near the Galactic center']};
  let ctx, checks, reading;
  function update() {
    checks = window.ASTRExamTwo.focusProgress(ctx.records());
    reading = ctx.ui().focusReading || {};
  }
  function info(u) {
    const qs=assigned(u), n=qs.filter(q=>checks[q.id]?.passed).length;
    return {qs,n,done:n===qs.length,due:qs.some(q=>checks[q.id]&&!checks[q.id].passed),seen:qs.some(q=>checks[q.id]),read:!!reading[u.id]?.studied};
  }
  function active(ids, focusId, title) {
    if (!ids.length) return;
    ctx.start({kind:'custom',bank:'focus',origin:'focus',focusId,itemIds:ids,count:ids.length,title});
  }
  function startUnits(us, title, focusId) {
    const all=[...new Set(us.flatMap(u=>assigned(u).map(q=>q.id)))], pending=all.filter(id=>!checks[id]?.passed);
    active(pending.length?pending:all,focusId,title);
  }
  const nav = () => '<div class="toolbar">'+link('questions/topHat','Top Hat source archive')+link('questions/homework','Homework source archive')+link('questions/pastExam','Returned Exams 1 and 2')+'</div>';
  const back = () => '<p class="crumbs">'+link('focus','Exam focus','')+'</p>';
  function record(u) {
    const v=info(u), status=v.done?'Mastered':v.due?'Needs review':v.seen?'In progress':'Not started';
    return '<div class="e2-focus-record"><p><b>'+status+'</b> · '+(v.read?'Marked studied':'Not marked studied')+'</p>'+meter(v.n,v.qs.length,u.title)+
      '<p>'+v.n+'/'+v.qs.length+' checks passed at medium/high confidence</p><details class="mastery-details"><summary>Assessment checklist</summary><ul>'+
      v.qs.map(q=>'<li>'+esc(labels[q.assessmentKind])+' · '+esc(checks[q.id]?.passed?'Passed':checks[q.id]?'Revisit':'Unchecked')+'</li>').join('')+'</ul></details></div>';
  }
  function row(u) {
    return '<article class="card" data-focus-row="'+u.id+'"><p class="eyebrow">'+esc(eyebrow(u))+'</p><h2>'+link('focus/'+u.id,u.title,'')+'</h2>'+record(u)+
      '<div class="focus-include"><label><input type="checkbox" data-include="'+u.id+'" '+(selected.has(u.id)?'checked':'')+'> Include in section check</label></div><div class="toolbar row">'+link('focus/'+u.id,'Study this section')+
      button('data-check="'+u.id+'"','Check remaining skills')+'</div></article>';
  }
  function home() {
    const {page,header}=ctx;const n=units.filter(u=>info(u).done).length, earned=bank().filter(q=>checks[q.id]?.passed).length,next=units.find(u=>!info(u).done)||units[0];
    page.innerHTML=header('Exam focus','29 Top Hat practice points and 20 additional cumulative topics across the semester.')+
      '<section class="card shared-focus-tracker"><h2>Your Focus mastery</h2><div class="e2-focus-metrics">'+stat(n,units.length,'Sections mastered')+stat(earned,bank().length,'Checks passed')+stat(units.filter(u=>info(u).read).length,units.length,'Sections marked studied')+'</div><div class="toolbar">'+link('focus/'+next.id,'Continue: '+next.title,'btn primary')+link('test','Mock exams · 50 questions')+link('backup','Back up progress')+'</div></section>'+nav()+
      '<div class="e2-focus-filters"><label>Filter focus sections<input type="search" id="focus-search" placeholder="Topic, skill or section"></label><label>Progress<select id="focus-filter"><option value="all">All focus sections</option><option value="unread">Not marked studied</option><option value="new">Practice not checked</option><option value="incomplete">Not mastered</option><option value="mastered">Mastered</option><option value="due">Needs review</option><option value="gap">Fresh checks only</option></select></label><label>Topics<select id="focus-group"><option value="">All topics</option>'+groupNames.map(g=>'<option>'+esc(g)+'</option>').join('')+'</select></label></div>'+
      '<div class="toolbar">'+button('id="focus-mixed"','Check selected sections','btn primary')+button('id="focus-clear"','Clear selection')+'<span role="status" id="focus-count"></span></div>'+
      groupNames.map(g=>'<section data-focus-group><h2>'+esc(g)+'</h2><div class="e2-focus-grid">'+units.filter(u=>u.group===g).map(row).join('')+'</div></section>').join('')+
      '<details class="shared-disclosure"><summary>How Focus progress works</summary><p>Answer each assigned check correctly on a fresh first try with medium or high confidence. You can return to a missed check in a new attempt. Reading, corrections, and viewing a source answer are tracked separately.</p></details>';
    const search=page.querySelector('#focus-search'),filter=page.querySelector('#focus-filter'),group=page.querySelector('#focus-group'),mix=page.querySelector('#focus-mixed'),clear=page.querySelector('#focus-clear');
    function refresh(){let visible=0;page.querySelectorAll('[data-focus-row]').forEach(el=>{const u=units.find(x=>x.id===el.dataset.focusRow),v=info(u),f=filter.value;const okay=(!group.value||u.group===group.value)&&[u.title,u.teaching,u.number].join(' ').toLowerCase().includes(search.value.toLowerCase().trim())&&({all:true,unread:!v.read,new:!v.seen,incomplete:!v.done,mastered:v.done,due:v.due,gap:v.qs.every(q=>q.assessmentKind==='gap')})[f];el.hidden=!okay;if(okay)visible++;});page.querySelectorAll('[data-focus-group]').forEach(s=>s.hidden=![...s.querySelectorAll('[data-focus-row]')].some(el=>!el.hidden));mix.disabled=clear.disabled=!selected.size;page.querySelector('#focus-count').textContent=visible+' sections shown · '+selected.size+' selected';}
    search.oninput=filter.onchange=group.onchange=refresh;
    page.querySelectorAll('[data-include]').forEach(el=>el.onchange=()=>{el.checked?selected.add(el.dataset.include):selected.delete(el.dataset.include);refresh();});
    clear.onclick=()=>{selected.clear();page.querySelectorAll('[data-include]').forEach(x=>x.checked=false);refresh();};
    mix.onclick=()=>startUnits(units.filter(u=>selected.has(u.id)),'Selected Focus sections',null);
    page.querySelectorAll('[data-check]').forEach(b=>b.onclick=()=>{const u=units.find(x=>x.id===b.dataset.check);startUnits([u],u.title,u.id);});refresh();
  }
  function sourceRows(rows) {
    return rows.map(record => {
      const question = bank().find(q => q.id === record.scoredId);
      const photo = record.figure || question?.media;
      const rowsToMatch = question?.rows?.map(row => row.label);
      const options = record.choices || (question?.responseType === 'target' ? [] : question?.choices) || [];
      const items = values => '<ul>' + values.map(value => '<li>' + esc(value) + '</li>').join('') + '</ul>';
      const figure = photo ? '<figure class="e2-question-figure"><img loading="lazy" src="' + esc(evidence.url(photo.src)) + '" alt="' + esc(photo.alt) + '"><figcaption>' + esc(photo.caption) + '</figcaption></figure>' : '';
      return '<details class="card e2-source" id="' + esc(record.id) + '"><summary>' + esc(record.title) +
        (record.exam ? ' · ' + esc(record.prompt.slice(0,105)) : '') + '</summary><p>' + esc(record.prompt) + '</p>' +
        (record.context ? '<p class="small muted">' + esc(record.context) + '</p>' : '') + figure +
        (rowsToMatch?.length ? '<p>Items to match</p>' + items(rowsToMatch) : '') +
        (options.length ? '<p>' + esc(record.choiceLabel || (question?.responseType === 'order' ? 'Items to order' : 'Answer choices')) + '</p>' + items(options) : '') +
        (record.scoredId ? button('data-original="' + esc(record.scoredId) + '"','Try this question','btn primary') : '') +
        (record.url ? sourceLink(record.url,'Open lecture source') : '') +
        '<details><summary>Show answer and evidence</summary><p>' + esc(record.key) + '</p>' +
        (record.note ? '<p class="small muted">' + esc(record.note) + '</p>' : '') + '</details></details>';
    }).join('');
  }
  function bindOriginal() {ctx.page.querySelectorAll('[data-original]').forEach(el=>el.onclick=()=>{const q=bank().find(q=>q.id===el.dataset.original);if(q)active([q.id],q.focusUnitIds[0],q.source);});}
  function detail(u) {
    const {page,header}=ctx,film=window.ASTR1102_FILMS?.find(f=>f.id===u.film),fig=attributes[u.id],v=info(u),i=units.indexOf(u);
    const sources=u.links.map(a=>{
      if(a.extractUrl)return sourceLink(a.extractUrl,a.label);
      if(a.lecture>=31)return sourceLink('sources/Lecture'+a.lecture+'.pdf#page='+a.page,a.label);
      if(a.lecture>=13)return '<a class="btn" href="../exam-two/index.html#/topic/home">'+esc(a.label)+' · Exam 2 Study</a>';
      return '<a class="btn" href="../index.html">'+esc(a.label)+' · Exam 1 Study</a>';
    }).join('');
    page.innerHTML=back()+'<p class="eyebrow">'+esc(eyebrow(u))+'</p>'+header(u.title,u.group)+'<div class="toolbar">'+button('id="practice-focus"','Check remaining skills','btn primary')+
      (film?'<a class="btn" href="#focus-film" id="jump-focus-film">Watch / listen</a>':'')+'</div><article class="card guide-concept"><h2>What to know</h2><div class="reading-body"><p><mark class="study-term">'+esc(u.title)+'</mark></p><p><mark class="study-definition">'+esc(u.teaching.split(/(?<=[.!?])\s/)[0])+'</mark> '+esc(u.teaching.split(/(?<=[.!?])\s/).slice(1).join(' '))+'</p><aside class="mistake"><strong class="checkpoint-label">Understanding checkpoint</strong><p>'+esc(u.checkpoint)+'</p></aside></div>'+
      (fig?'<figure class="diagram"><img loading="lazy" src="'+esc(evidence.url('evidence/figures/'+fig[0]+'.jpg'))+'" alt="'+esc(fig[1])+'"><figcaption>'+esc(fig[1])+'</figcaption></figure>':'')+
      '<details class="e2-source"><summary>Lecture evidence</summary><div class="toolbar">'+sources+'</div></details></article>'+
      (film?'<div id="focus-film">'+window.ASTRFilms.html(film.moduleId)+'</div>':'')+
      (u.moreFilms?.length?'<section class="shared-chapters"><h2>Related narrated lessons</h2>'+u.moreFilms.map(id=>{const f=window.ASTR1102_FILMS.find(v=>v.id===id);return f?'<details class="shared-disclosure" data-related-film="'+esc(f.id)+'"><summary>'+esc(f.title)+'</summary><div></div></details>':'';}).join('')+'</section>':'')+
      '<section class="card"><h2>Your section progress</h2>'+record(u)+'<label class="studied-label"><input type="checkbox" id="mark-studied" '+(v.read?'checked':'')+'> Mark this section studied</label></section>'+
      (evidence.archive.some(r=>r.unit===u.id)?'<section><h2>Course questions for this section</h2>'+sourceRows(evidence.archive.filter(r=>r.unit===u.id))+'</section>':'')+
      '<div class="toolbar">'+(i?link('focus/'+units[i-1].id,'← Previous section'):'')+link('focus','All focus sections')+(i+1<units.length?link('focus/'+units[i+1].id,'Next section →'):'')+'</div>';
    page.querySelector('#practice-focus').onclick=()=>startUnits([u],u.title,u.id);
    page.querySelector('#mark-studied').onchange=e=>{if(ctx.updateUI(val=>{(val.focusReading||={})[u.id]={studied:e.target.checked,updatedAt:new Date().toISOString()};})){update();detail(u);}};
    if(film){window.ASTRFilms.bind(page);page.querySelector('#jump-focus-film').onclick=e=>{e.preventDefault();page.querySelector('#focus-film').scrollIntoView({block:'start'});page.querySelector('video').focus({preventScroll:true});};}page.querySelectorAll('[data-related-film]').forEach(el=>el.ontoggle=()=>{const mount=el.querySelector('div');if(!el.open){mount.querySelector('video')?.pause();return;}if(mount.childElementCount)return;const f=window.ASTR1102_FILMS.find(t=>t.id===el.dataset.relatedFilm);mount.innerHTML=window.ASTRFilms.html(f.moduleId);window.ASTRFilms.bind(mount);});bindOriginal();
  }
  function archive(kind) {
    const {page,header}=ctx, source=evidence.archive.filter(r=>r.kind===kind),by=kind==='pastExam'?['Exam 1','Exam 2']:groupNames;
    const trio = source.filter(r=>r.exam===2 && [7,14,22].includes(r.number));
    const missed = source.filter(r=>r.scoredId && checks[r.scoredId] && !checks[r.scoredId].passed);
    page.innerHTML=back()+header(kind==='pastExam'?'Returned Exams 1 and 2':labels[kind]+' source archive',kind==='pastExam'?'Open any of the 50 questions to review it. Choose Try this question where a replay is available.':'Open a question, recall your answer, then check the course answer.')+nav()+
      (trio.length ? '<div class="toolbar">'+button('id="past-trio"','Practice lifetime, fusion order and lensing')+(missed.length ? button('id="past-misses"','Retry my missed exam questions','btn primary') : '')+'</div>' : '')+
      by.map((g,i)=>{const rows=source.filter(r=>kind==='pastExam'?r.exam===i+1:units.find(u=>u.id===r.unit)?.group===g);return rows.length?'<section><h2>'+esc(g)+'</h2>'+sourceRows(rows)+'</section>':'';}).join('');
    bindOriginal();
    const trioButton=page.querySelector('#past-trio');
    if(trioButton)trioButton.onclick=()=>active(trio.map(r=>r.scoredId),null,'Lifetime, fusion order and lensing');
    const retry=page.querySelector('#past-misses');
    if(retry)retry.onclick=()=>active(missed.map(r=>r.scoredId),null,'Missed questions from the returned exams');
    const item = document.getElementById(location.hash.split('/')[4] || '');
    if (item && item.matches('details.e2-source') && page.contains(item)) {
      item.open = true;
      requestAnimationFrame(() => item.scrollIntoView({block:'start'}));
    }
  }
  function mocks(id) {
    const {page,header}=ctx,f=data.forms.find(x=>x.id===id);
    if(f){ctx.start({kind:'simulator',origin:'focus',bank:'mock',formId:f.id,title:'Comprehensive final · Form '+f.label+(f.edition?' · '+f.edition:''),autoStart:false});return;}
    const runs=ctx.records().filter(r=>r.mode==='simulator');
    page.innerHTML=back()+header('Mock exams','Revised December 8 · Three comprehensive forms · 50 questions each.')+
      '<p>Start a new attempt for the revised questions. Earlier saved attempts keep their original questions and scores.</p>'+
      '<details class="shared-disclosure"><summary>Exam format &amp; scoring</summary><p>Each form draws from all three course blocks. Answer one question at a time, choose confidence and check it. Each first response is worth one point. Matching and ordering require the whole answer. You can choose the two-hour clock or work untimed.</p></details><div class="mock-form-grid">'+
      data.forms.map(f=>{const a=runs.filter(r=>r.selection?.formId===f.id);return '<article class="card"><h2>Form '+f.label+'</h2><p>50 questions · 50 points.</p><p>'+esc(mix(f))+'</p><p>'+a.length+' saved attempt'+(a.length===1?'':'s')+'.</p>'+link('test/'+f.id,'Start form '+f.label,'btn primary')+a.map(r=>'<div class="ledger-row">'+link('run/simulator/'+r.id,(r.submittedAt?'Review saved run':'Resume saved run')+(r.questions?.[0]?.bankVersion!==data.mockVersion?' · earlier questions':''))+'</div>').join('')+'</article>';}).join('')+
      '</div><a class="btn" href="FINAL-EXAM.md" download>Download the final exam study guide</a>';
  }
  function mix(form){const fm=form.formats;return [ ['single','multiple choice'],['true-false','true/false'],['match','matching'],['order','ordering'],['target','picture targets'] ].filter(([key])=>fm[key]).map(([key,label])=>fm[key]+' '+label).join(' · ');}
  window.ASTRFinalFocus={mix,render(route,id,context){ctx=context;update();if(route==='test')return mocks(id);if(route==='questions')return archive(labels[id]&&id!=='gap'?id:'pastExam');const u=units.find(x=>x.id===id);return u?detail(u):home();}};
})();
