import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {timingModel,timingHTML,timingChart,hardwareSections} from '../public/hardware-timing.js';
import {nextStepsHTML,optimizationExperiments} from '../public/next-steps.js';
import {nav} from '../public/content.js';
const root=new URL('../public/',import.meta.url),folder=new URL('hardware-timing/',root);
const read=p=>JSON.parse(fs.readFileSync(new URL(p,folder)));
const tables=read('reported-tables.json'),catalog=read('reported-evidence/source-catalog.json'),h=timingModel(tables,catalog);
const d=JSON.parse(fs.readFileSync(new URL('data/dataset.json',root)));
const helpers={heading:(a,b)=>`<h1>${a}</h1><p>${b}</p>`,panel:(a,b)=>`<section><h2>${a}</h2>${b}</section>`,table:(heads,rows)=>`<table>${[heads,...rows].map(row=>'<tr>'+row.map(v=>`<td>${v}</td>`).join('')+'</tr>').join('')}</table>`,icon:id=>{assert.ok(d.evidence[id],id);return `<button data-evidence="${id}">${id}</button>`;}};

test('All downloaded upstream timing files retain their exact Git blob and SHA-256 identities',()=>{
 assert.equal(catalog.sources.length,13);
 for(const s of catalog.sources){const b=fs.readFileSync(new URL('reported-evidence/'+s.path,folder));assert.equal(b.length,s.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),s.sha256,s.id);assert.equal(crypto.createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex'),s.gitBlob,s.id);assert.match(s.url,/github\.com\/pdarlin\/(?:cerebri_rdd2|betaflight)\/blob\/[a-f0-9]{40}\//);}
});
test('Every transcribed table is identical to the lines in its downloaded source',()=>{
 for(const t of tables.tables){const original=fs.readFileSync(new URL(t.localSource,folder),'utf8').split('\n').slice(t.lineStart-1,t.lineEnd).join('\n');assert.equal(original,t.originalMarkdown);const cell=s=>s.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(x=>x.trim());assert.deepEqual(original.split('\n').slice(2).map(cell),t.rows);}
 assert.equal(h.scope.rows.length,13);assert.equal(h.baseline.rows.length,4);assert.equal(h.probe.rows.length,3);
});
test('Hardware summaries preserve native rates, reported approximations and unavailable control timing',()=>{
 assert.deepEqual(h.metrics.jitter.values,[36.11,.60]);assert.deepEqual(h.metrics.period.values,[625.43,156.37]);assert.deepEqual(h.metrics.normalized.reported,['~5.77%','~0.38%']);assert.deepEqual(h.metrics.edge.values,[206.33,19.66]);
 assert.deepEqual(h.probe.rows[2],['Control processing','0','—','—']);
 assert.equal(tables.status,'source_reported_not_recomputed_from_raw');assert.equal(catalog.rawCaptureAvailability.status,'not_in_repositories');
 const changed=structuredClone(tables);changed.tables.find(t=>t.sourceId==='cg-final'&&t.section==='Results').rows.find(r=>r[0]==='Mean DShot packet period')[1]='530.20–755.05 µs';assert.throws(()=>timingModel(changed,catalog),/Not a scalar/);
 assert.throws(()=>timingModel({tables:[]},catalog),/Missing/);
});
test('Hardware page exposes original evidence and does not invent a histogram or matched timing result',()=>{
 const html=timingHTML(h,helpers);
 for(const text of ['Different native update rates','21 overflow events','538 control starts','not a measurement of RTIO overhead alone','not sample-linked end-to-end','histogram and individual samples are not','scope_5.bin','scope_7.bin'])assert.ok(html.includes(text),text);
 for(const s of catalog.sources)assert.ok(html.includes(s.sha256),s.id);
 const links=[...html.matchAll(/(?:href|src)="(hardware-timing\/[^\"]+)"/g)].map(m=>m[1]);for(const link of links)assert.ok(fs.existsSync(new URL(link,root)),link);
 for(const metric of Object.keys(h.metrics)){const chart=timingChart(h,metric);assert.match(chart,/0 (µs|%)/);for(const match of chart.matchAll(/width:([\d.]+)%/g))assert.ok(Number(match[1])>=0&&Number(match[1])<=100);}
});
test('Hardware and planned-work routes have separate evidence scope, and Next steps is last',()=>{
 assert.deepEqual(nav.at(-1),['next','Next steps']);assert.deepEqual(hardwareSections,['timing','next']);assert.ok(nav.some(([id])=>id==='timing'));
 const html=nextStepsHTML(d,h,helpers);for(const text of ['78 / 78','CogniPilot Acro flights','40 s','proposed experiments','scoring rule','held-out','shortest tested lap'])assert.ok(html.includes(text),text);
 assert.ok(optimizationExperiments.every(e=>e.measure&&e.limit&&(e.source||e.evidence)));
 for(const e of optimizationExperiments)if(e.source)assert.ok(catalog.sources.some(s=>s.id===e.source));
 assert.doesNotMatch(html,/will outperform|guaranteed faster/);
});
