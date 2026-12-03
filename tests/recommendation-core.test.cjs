'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const core = require('../dist/playground/recommendation-core.js');
const sandbox = {window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/playground/plant-catalog.js'),'utf8'),sandbox);
const catalog = JSON.parse(JSON.stringify(sandbox.window.PlaygroundPlants));
const care = {light:['full-sun','part-shade','shade'],maintenance:'low'};
const fixture = id => ({id,commonName:id,botanicalName:'Example species',care});

test('English and the supplied Chinese prompt extract only explicit fields',()=>{
  assert.deepEqual(core.extractLocal('我在 North York，后院半阴，想找三种好打理的植物。').patch,{light:'part-shade',maintenance:'low',count:3,location:'North York'});
  assert.deepEqual(core.extractLocal('I am in Toronto, and I want 2 high-maintenance plants for shade.').patch,{light:'shade',maintenance:'high',count:2,location:'Toronto'});
  assert.deepEqual(core.extractLocal('Recommend three easy to care for plants for partial shade.').patch,{light:'part-shade',maintenance:'low',count:3});
  assert.equal(core.extractLocal('容易打理的植物').patch.maintenance,'low');
  assert.equal(core.extractLocal('easy to maintain').patch.maintenance,'low');
  assert.equal(core.extractLocal('two moderate-maintenance plants').patch.count,2);
  assert.equal(core.extractLocal('2 medium maintenance plants').patch.maintenance,'moderate');
});

test('sun duration is not a plant count and ambiguous light asks exactly one question',()=>{
  assert.deepEqual(core.extractLocal('6 hours of sun').patch,{light:'full-sun'});
  assert.deepEqual(core.extractLocal('4 hours').patch,{light:'part-shade'});
  assert.deepEqual(core.extractLocal('under 2 hours of sunlight').patch,{light:'shade'});
  for(const message of ['full sun or shade','4–8 hours of sun','North-facing backyard in Toronto']){
    const result=core.turn(core.createState(),message,catalog);
    assert.equal(result.result.status,'needs-light',message);
    assert.equal((result.reply.match(/\?/g)||[]).length,1,message);
    assert.deepEqual(result.result.candidates,[]);
  }
  assert.equal(core.extractLocal('partial shade').patch.light,'part-shade');
  assert.equal(core.extractLocal('full shade').patch.light,'shade');
});

test('follow-up field changes preserve unrelated preferences and explicit corrections win',()=>{
  let state=core.turn(null,'I am in North York. 3 low-maintenance plants.',catalog).state;
  assert.deepEqual(state.constraints,{light:null,maintenance:'low',count:3,location:'North York'});
  let outcome=core.turn(state,'part shade',catalog);
  assert.deepEqual(outcome.state.constraints,{light:'part-shade',maintenance:'low',count:3,location:'North York'});
  outcome=core.turn(outcome.state,'Actually make it 5',catalog);
  assert.equal(outcome.state.constraints.count,5);
  assert.equal(outcome.state.constraints.light,'part-shade');
  outcome=core.turn(outcome.state,'full sun; actually shade',catalog);
  assert.equal(outcome.state.constraints.light,'shade');
  assert.equal(outcome.state.constraints.maintenance,'low');
  assert.equal(core.extractLocal('3 plants; actually make it 5').patch.count,5);
  assert.equal(core.extractLocal('I am in Toronto; actually I live in North York').patch.location,'North York');
});

test('negated preferences do not become positive filters or infer the opposite',()=>{
  const previous={light:'shade',maintenance:'moderate',count:3,location:'Toronto'};
  for(const message of ['I do not want low-maintenance plants','I do not need low maintenance',"I don't prefer low-maintenance plants",'不要低维护植物']){
    const outcome=core.turn({constraints:previous,history:[]},message,catalog,{maintenance:'low'});
    assert.equal(outcome.state.constraints.maintenance,'moderate',message);
    assert.equal(outcome.state.constraints.light,'shade',message);
  }
  assert.equal(core.turn({constraints:previous,history:[]},'not full shade',catalog).state.constraints.light,null);
  assert.equal(core.turn(null,'not full shade',catalog).result.status,'needs-light');
  assert.equal(core.turn({constraints:previous,history:[]},'low maintenance or high maintenance',catalog).state.constraints.maintenance,'moderate');
});

test('no-match never relaxes constraints; clear-care is explicit and keeps light/region/count',()=>{
  const initial=core.turn(null,'I am in Toronto. 2 high-maintenance plants for shade.',catalog);
  assert.equal(initial.result.status,'no-match');
  assert.equal(initial.state.constraints.maintenance,'high');
  assert.equal(initial.state.constraints.count,2);
  assert.match(initial.reply,/filters have not been changed/);
  const keep=core.turn(initial.state,'Show the options',catalog);
  assert.equal(keep.result.status,'no-match');
  assert.deepEqual(keep.state.constraints,initial.state.constraints);
  const changed=core.turn(keep.state,'No maintenance preference.',catalog);
  assert.equal(changed.result.status,'matches');
  assert.deepEqual(changed.state.constraints,{light:'shade',maintenance:null,count:2,location:'Toronto'});
  assert.deepEqual(changed.result.candidates.map(item=>item.id),['june-hosta']);
});

test('candidate count capped at three, explicit one honored, invalid counts cannot silently replace',()=>{
  const plants=[fixture('a'),fixture('b'),fixture('c'),fixture('d')];
  assert.equal(core.turn(null,'shade',plants).result.candidates.length,3);
  assert.match(core.turn(null,'shade',plants).reply,/No count was specified/);
  assert.equal(core.turn(null,'one plant for shade',plants).result.candidates.length,1);
  const many=core.turn(null,'48 plants for shade',plants);
  assert.equal(many.state.constraints.count,48);
  assert.equal(many.result.candidates.length,3);
  assert.match(many.reply,/requested 48 plants/);
  for(const text of ['0 plants','49 plants','2 plants or 4 plants']){
    const previous={constraints:{light:'shade',count:3},history:[]};
    const outcome=core.turn(previous,text,plants);
    assert.equal(outcome.state.constraints.count,3);
  }
  assert.equal(core.extractLocal('三十种植物').patch.count,30);
});

test('missing evidence/unknown fields/invalid schema cannot inject candidates or constraints',()=>{
  const raw={light:'moonlight',maintenance:'none',count:999,location:'<script>',plantIds:['invented'],reasons:['best ever']};
  assert.deepEqual(core.validatePatch(raw).patch,{});
  assert.deepEqual(core.validatePatch({light:'shade',count:'3',maintenance:[],location:42}).patch,{light:'shade'});
  assert.deepEqual(core.validateEvidenceExtraction({light:'shade',evidence:{light:'shade'}},['full sun']).patch,{});
  const allowed=core.validateEvidenceExtraction({light:'shade',count:2,evidence:{light:'shade',count:'2 plants'},plantIds:['fake'],reasons:['fake']},['2 plants for shade']);
  assert.deepEqual(allowed.patch,{light:'shade',count:2});
});

test('model evidence cannot omit negation, resurrect historical fields, or invent location from sunlight',()=>{
  assert.deepEqual(core.validateEvidenceExtraction({maintenance:'low',evidence:{maintenance:'low-maintenance'}},['I do not want low-maintenance plants']).patch,{});
  assert.deepEqual(core.validateEvidenceExtraction({light:'shade',evidence:{light:'shade'}},['shade','full sun','Show options now']).patch,{});
  assert.deepEqual(core.validateEvidenceExtraction({light:'shade',evidence:{light:'shade'}},['shade; actually full sun']).patch,{});
  assert.deepEqual(core.validateEvidenceExtraction({location:'sun',evidence:{location:'sun'}},['full sun']).patch,{});
  assert.deepEqual(core.validateEvidenceExtraction({light:'shade',evidence:{light:'north-facing'}},['north-facing']).patch,{});
  assert.deepEqual(core.validateEvidenceExtraction({location:'North York',evidence:{location:'North York'}},['我在 North York，后院半阴。']).patch,{location:'North York'});
  assert.equal(core.extractLocal('I am in full shade').patch.location,undefined);
});

test('catalog matching requires actual care evidence tags, never guessed region or model reasons',()=>{
  const plants=[fixture('valid'),{...fixture('unknown-light'),care:{maintenance:'low'}},{...fixture('unknown-care'),care:{light:['shade']}},{...fixture('wrong-care'),care:{light:['shade'],maintenance:'moderate'}},{...fixture('bad id')}];
  const result=core.catalogMatches(plants,{light:'shade',maintenance:'low',location:'Toronto',count:3});
  assert.deepEqual(result.candidates.map(item=>item.id),['valid']);
  assert.deepEqual(result.candidates[0].reasons,['Listed for shade and low maintenance.']);
  assert.deepEqual(core.catalogMatches(plants,{light:'shade',maintenance:'low',location:'Elsewhere'}).candidates,result.candidates);
  const withoutCare=core.catalogMatches(plants,{light:'shade'});
  assert.ok(withoutCare.candidates.some(item=>item.id==='unknown-care'));
  assert.match(core.turn(null,'I am in Toronto. Shade.',plants).reply,/suitability have not been checked/);
});

test('all real-catalog results obey chosen tags and local matching does not mutate catalog',()=>{
  const original=JSON.stringify(catalog);
  assert.equal(catalog.length,67);
  const verified=catalog.filter(plant=>plant.care?.light?.length && plant.careSources?.length);
  const illustrationOnly=catalog.filter(plant=>!plant.care?.light?.length);
  assert.equal(verified.length,14,'existing sourced care records are preserved');
  assert.equal(illustrationOnly.length,53,'new illustration entries do not invent care facts');
  for(const light of core.LIGHTS)for(const maintenance of [...core.CARE,null]){
    const result=core.catalogMatches(catalog,{light,maintenance,count:3});
    assert.deepEqual(result.candidates,core.catalogMatches(verified,{light,maintenance,count:3}).candidates,
      'unknown-care artwork never changes the recommendations');
    assert.ok(result.candidates.length<=3);
    for(const candidate of result.candidates){
      const plant=catalog.find(item=>item.id===candidate.id);
      assert.ok(plant.care.light.includes(light));
      if(maintenance)assert.equal(plant.care.maintenance,maintenance);
      assert.equal(candidate.reasons.length,1);
      assert.ok(plant.careSources.length>0);
    }
  }
  assert.equal(JSON.stringify(catalog),original);
});

test('conversation state is bounded and no inferred care, region, or count enters state',()=>{
  let state=core.createState();
  for(let i=0;i<8;i++)state=core.turn(state,i?'Show options':'shade',catalog).state;
  assert.equal(state.history.length,core.MAX_HISTORY);
  assert.deepEqual(state.constraints,{light:'shade',maintenance:null,count:null,location:null});
  assert.deepEqual(core.createState(),{constraints:{light:null,maintenance:null,count:null,location:null},history:[]});
});
