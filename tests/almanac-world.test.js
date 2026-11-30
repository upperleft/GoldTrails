import test from 'node:test';
import assert from 'node:assert/strict';
import {worldCreatorPoints,worldExplorer} from '../app/almanac/world.js';
import {unifiedCreatorRecords} from '../app/almanac/creators.js';
import fs from 'node:fs';
import vm from 'node:vm';
test('world maps use existing public anchors, retain unknown regions off-map, and separate Australia and Europe',()=>{
 const records=unifiedCreatorRecords({people:[],regions:[],topics:[]});
 const points=worldCreatorPoints(records);
 assert.equal(new Set(points.map(p=>p.slug)).size,points.length);
 assert.ok(points.some(p=>p.worldArea==='australia'));assert.ok(points.some(p=>p.worldArea==='europe'));
 assert.ok(points.every(p=>p.worldPoint.every(Number.isFinite)));
 assert.ok(!worldCreatorPoints([{slug:'unknown',regions:[]}]).length);
 const html=worldExplorer(records);assert.equal((html.match(/role="tab"/g)||[]).length,4);assert.match(html,/Natural Earth/);assert.match(html,/Country research guides are not yet available/);
});
test('map tabs switch views, respond to keyboard and respect existing creator filters',()=>{
 const el=(area,tag)=>({dataset:{worldArea:area,worldCreator:area},tagName:tag,style:{},setAttribute(k,v){this[k]=v;}});
 const rows=[el('australia','LI'),el('europe','LI')];
 const tabs=['north-america','australia','europe','world'].map(v=>({dataset:{mapView:v},textContent:v,listeners:{},setAttribute(k,v){this[k]=v},addEventListener(k,f){this.listeners[k]=f},focus(){},click(){this.listeners.click()}}));
 const svg={setAttribute(k,v){this[k]=v}},north={},status={},listeners={};
 const panel={setAttribute(k,v){this[k]=v},querySelector(){return svg},querySelectorAll(){return rows}};
 const document={querySelectorAll:selector=>selector==='[data-map-view]'?tabs:[],getElementById:id=>({'almanac-world-panel':panel,'almanac-north-america-panel':north,'world-map-status':status})[id]};
 const window={addEventListener(k,f){listeners[k]=f},dispatchEvent(){}};
 vm.runInNewContext(fs.readFileSync(new URL('../dist/almanac-world.js',import.meta.url),'utf8'),{document,window,Event:class{},Set});
 tabs[1].click();assert.equal(north.hidden,true);assert.equal(panel.hidden,false);assert.equal(rows[0].hidden,false);assert.equal(rows[1].hidden,true);
 tabs[1].listeners.keydown({key:'ArrowRight',preventDefault(){}});assert.equal(rows[1].hidden,false);
 listeners['gold-trails:map-filters']({detail:{slugs:[]}});assert.match(status.textContent,/No mapped creators/);
 tabs[0].click();assert.equal(north.hidden,false);assert.equal(panel.hidden,true);
});
