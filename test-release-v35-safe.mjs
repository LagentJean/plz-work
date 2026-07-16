import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { JSDOM } from '/tmp/macroflow-v15-test/node_modules/jsdom/lib/api.js';
const root=process.cwd();
const read=(n)=>fs.readFileSync(path.join(root,n),'utf8');
const html=read('index.html');
const phase4=read('phase4-v31.js');
const experience=read('experience-v35-safe.js');
assert.match(html,/MacroFlow-PWA-v35-Safe-Rebuild/);
assert.match(html,/experience-v35-safe\.css\?v=350/);
assert.match(html,/experience-v35-safe\.js\?v=350/);
assert.doesNotMatch(html,/navigator\.serviceWorker\.register/);
assert.doesNotMatch(phase4,/MutationObserver/);
assert.doesNotMatch(experience,/MutationObserver/);
assert.ok(fs.statSync('index.html').size<500_000);
const dom=new JSDOM(html);
const d=dom.window.document;
const ids=[...d.querySelectorAll('[id]')].map(e=>e.id);
assert.equal(new Set(ids).size,ids.length,'IDs uniques');
for(const b of d.querySelectorAll('button')) assert.equal(b.getAttribute('type'),'button',`type bouton ${b.id||b.textContent}`);
for(const el of d.querySelectorAll('script[src],link[href],img[src]')){
 const v=el.getAttribute('src')||el.getAttribute('href');
 if(!v||/^(data:|https?:|#)/.test(v)) continue;
 const f=v.split('?')[0]; assert.ok(fs.existsSync(path.join(root,f)),`ressource absente ${f}`);
}
for(const required of ['food-model.tflite','models/foodseg103.onnx','vendor/ort.min.js','ai-engine.html','manifest.webmanifest']) assert.ok(fs.existsSync(required),required);
dom.window.close();
console.log('release safe v35 OK · fichiers · HTML · zéro observer · zéro SW');
