const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),ctx={window:{}};
for(const f of ['final-assessments.js','course-questions.js'])vm.runInNewContext(fs.readFileSync(path.join(root,'final-exam',f),'utf8'),ctx);
const data=ctx.window.ASTRFinalCourse,source=ctx.window.ASTRFinalCourseQuestions,ids=new Set(),norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const other=new Set([...data.gaps,...source.questions].map(q=>norm(q.prompt))),stems=new Set();
assert.equal(data.forms.length,3);assert.equal(data.mocks.length,150);
for(const q of data.mocks){assert(!ids.has(q.id));ids.add(q.id);assert(!stems.has(norm(q.prompt)));stems.add(norm(q.prompt));assert(!other.has(norm(q.prompt)),q.id+' reuses a Focus/source stem');assert.equal(q.bankVersion,data.mockVersion);assert(q.source&&q.explanation&&q.focusUnitIds.every(id=>data.units.some(u=>u.id===id)));assert(q.choices.length>=2);assert.equal(new Set(q.choices).size,q.choices.length);
const values=Array.isArray(q.answer)?q.answer:[q.answer];for(const a of values)assert(Number.isInteger(a)&&a>=0&&a<q.choices.length,q.id);
if(q.type==='order')assert.equal(new Set(q.answer).size,q.choices.length);
if(q.type==='match')assert.equal(q.answer.length,q.rows.length);
if(q.media)assert(fs.existsSync(path.join(root,'final-exam',q.media.src)),q.media.src);
if(q.type==='target'){assert.equal(q.targets.length,q.choices.length);q.targets.forEach((t,i)=>{assert.equal(t.label,q.choices[i]);assert(t.x>=0&&t.x<=100&&t.y>=0&&t.y<=100);});}
}
for(const f of data.forms){assert.equal(f.itemIds.length,50);assert.equal(new Set(f.itemIds).size,50);f.itemIds.forEach(id=>assert(ids.has(id)));const qs=f.itemIds.map(id=>data.mocks.find(q=>q.id===id));const counts={};qs.forEach(q=>counts[q.type]=(counts[q.type]||0)+1);assert.equal(JSON.stringify(counts),JSON.stringify(f.formats));}
const expected={'a-20':[15000,.01],'b-20':[6000,1],'c-20':[4000,1000]};
for(const [suffix,[T,L]] of Object.entries(expected)){const q=data.mocks.find(q=>q.id.endsWith(suffix)),t=q.targets[q.answer];assert.equal(t.temperatureK,T);assert.equal(t.luminositySolar,L);for(const p of q.targets){const x=(102+490*Math.log10(30000/p.temperatureK))/640*100,y=(45+320*(4-Math.log10(p.luminositySolar))/8)/458*100;assert(Math.abs(p.x-x)<.0001);assert(Math.abs(p.y-y)<.0001);}}
for(const f of ['a','b','c']){const q=data.mocks.find(q=>q.id.endsWith(f+'-22'));const svg=fs.readFileSync(path.join(root,'final-exam',q.media.src),'utf8');const stars=[...svg.matchAll(/data-star="([^"]+)"\s+data-kelvin="([^"]+)"\s+data-solar-luminosity="([^"]+)"/g)].map(m=>({label:m[1],r:Math.sqrt(+m[3])/(+m[2])**2}));assert.equal(stars.length,3);stars.sort((a,b)=>f==='b'?b.r-a.r:a.r-b.r);assert.deepEqual(Array.from(q.answer,a=>q.choices[a]),stars.map(s=>s.label));}
console.log('Final mocks PASS: 150 distinct revised items, three complete forms, valid keys/source routes, all figures, numerical axes and independently computed radius orders.');
