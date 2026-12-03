/* Sample garden: a small illustrated landscape using the shared plant catalogue.
   All positions use the SVG's coordinates, so the garden resizes without losing edits. */
'use strict';
(() => {
const svgNS='http://www.w3.org/2000/svg';
const garden=document.querySelector('#garden-canvas');
const existingPlants=document.querySelector('#existing-plants');
const yourPlants=document.querySelector('#your-plants');
if(!garden||!existingPlants||!yourPlants) return;
const catalogue=Array.isArray(window.PlaygroundPlants)?window.PlaygroundPlants:[];
const species=new Map(catalogue.map(plant=>[plant.id,plant]));
const gardenStatus=document.querySelector('#garden-status');
const cursor=document.querySelector('#plant-cursor');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const undoButton=document.querySelector('#undo-garden');
const resetButton=document.querySelector('#reset-garden');
const maximumPlants=48;
const sizeFactors={small:.68,medium:1,large:1.4};
const history=[];
const DRAG_TYPE='application/x-jessie-plant';
let armedId=null;
let active=true;
let sequence=0;
let plantSize='medium';
let plants=[];
let pointerStroke=null;
let touchStart=null;
let keyboardPoint={x:444,y:350};

function shape(tag,attributes,parent) {
  const element=document.createElementNS(svgNS,tag);
  Object.entries(attributes).forEach(([key,value])=>element.setAttribute(key,value));
  parent.append(element);
  return element;
}

// Established tree crowns are a quiet, top-down frame for the planting area.
function makeTreeCanopy(x,y,size,variation) {
  const position=document.createElementNS(svgNS,'g');
  position.setAttribute('transform',`translate(${x} ${y}) scale(${size})`);
  const tree=shape('g',{filter:'url(#plant-shadow)'},position);
  shape('ellipse',{cx:7,cy:12,rx:45,ry:40,class:'plant-shadow'},tree);
  shape('circle',{cx:0,cy:0,r:43,class:'tree-dark'},tree);
  for(let i=0;i<9;i++) {
    const angle=i*Math.PI*2/9+variation*.3;
    const cx=Math.cos(angle)*24,cy=Math.sin(angle)*24;
    shape('ellipse',{cx,cy,rx:25,ry:21,transform:`rotate(${i*40} ${cx} ${cy})`,class:i%3===0?'tree-light':'tree-medium'},tree);
    shape('path',{d:`M0 0L${cx*1.6} ${cy*1.6}`,class:'leaf-vein',fill:'none'},tree);
  }
  shape('circle',{cx:-7,cy:-6,r:20,class:'tree-light'},tree);
  return position;
}

// The fixed scene is drawn with ordinary SVG shapes. It is an imaginary sample,
// not a project photograph, and its dimensions are deliberately not to scale.
function buildScene() {
  const defs=garden.querySelector('defs');
  const ground=garden.querySelector('[clip-path="url(#garden-boundary)"]');
  if(!defs||!ground) return;
  const lawn=shape('pattern',{id:'sample-lawn',width:34,height:34,patternUnits:'userSpaceOnUse'},defs);
  shape('path',{d:'M2 5l2 -2m12 18 2 -2m13 -9 1 -2',stroke:'#fbfce8','stroke-width':1,opacity:.23},lawn);
  const timber=shape('pattern',{id:'sample-timber',width:10,height:10,patternUnits:'userSpaceOnUse'},defs);
  shape('rect',{width:10,height:10,fill:'#bf9e72'},timber);
  shape('path',{d:'M0 0V10M3 3V8',stroke:'#8f704d','stroke-width':.6,opacity:.6},timber);
  const paving=shape('pattern',{id:'sample-paving',width:46,height:28,patternUnits:'userSpaceOnUse'},defs);
  shape('rect',{width:46,height:28,fill:'#e8e6d6'},paving);
  shape('path',{d:'M0 0H46V28H0ZM23 0V14M0 14H46',fill:'none',stroke:'#c9c8b6','stroke-width':.6},paving);
  const glow=shape('radialGradient',{id:'sample-glow'},defs);
  shape('stop',{offset:0,'stop-color':'#ffedac','stop-opacity':.8},glow);
  shape('stop',{offset:1,'stop-color':'#ffedac','stop-opacity':0},glow);
  ground.replaceChildren();
  shape('rect',{x:105,y:100,width:700,height:500,fill:'url(#sample-lawn)'},ground);
  // A low boundary wall and a quiet stone terrace frame the back of the garden.
  shape('path',{d:'M204 235L225 167Q422 119 665 184L702 236',fill:'none',stroke:'#75805f','stroke-width':15},ground);
  shape('path',{d:'M204 229L225 161Q422 113 665 178L702 230',fill:'none',stroke:'#d5d9c3','stroke-width':12},ground);
  shape('path',{d:'M245 182Q437 142 638 197L614 249Q449 204 267 244Z',fill:'url(#sample-paving)',stroke:'#c7cbb3','stroke-width':2},ground);
  // A curved gravel walk connects the entrance, the deck and the terrace.
  const path='M240 580C330 469 509 465 502 352S437 249 512 145';
  shape('path',{d:path,class:'garden-path-edge',fill:'none','stroke-width':58,'stroke-linecap':'round'},ground);
  shape('path',{d:path,class:'garden-path',fill:'none','stroke-width':49,'stroke-linecap':'round'},ground);
  shape('path',{d:path,fill:'none',stroke:'#c2c4ad','stroke-width':1,'stroke-dasharray':'2 10',opacity:.7},ground);
  // Open lawn has subtle mowing lines; space remains for the visitor's planting.
  for(let i=0;i<6;i++) shape('path',{d:`M${300+i*27} 300Q${350+i*25} 324 ${350+i*24} 410`,fill:'none',stroke:'#e5ebbc','stroke-width':12,opacity:.13},ground);
  shape('path',{d:'M160 269Q235 233 291 258L298 292Q219 313 174 363Z',fill:'#536d43',opacity:.24},ground);
  shape('path',{d:'M399 523Q560 525 716 445L731 474Q598 560 437 553Z',fill:'#536d43',opacity:.24},ground);
  // Terraced timber deck, pergola, dining furniture and low step lights.
  const deck=shape('g',{transform:'translate(238 375) rotate(-8)'},ground);
  shape('rect',{x:5,y:10,width:180,height:107,rx:3,fill:'#806b4c',opacity:.4},deck);
  shape('rect',{x:0,y:0,width:180,height:105,rx:2,fill:'url(#sample-timber)',stroke:'#94764f','stroke-width':2},deck);
  shape('rect',{x:35,y:105,width:120,height:11,fill:'#c2a67c',stroke:'#9b815a','stroke-width':1},deck);
  shape('rect',{x:46,y:116,width:100,height:9,fill:'#ccbb92',stroke:'#a48f66','stroke-width':1},deck);
  const furniture=shape('g',{},deck);
  shape('rect',{x:25,y:25,width:64,height:44,rx:16,fill:'#eee9d9',stroke:'#8b8e77','stroke-width':1.2},furniture);
  [[14,31],[14,54],[90,31],[90,54]].forEach(([x,y])=>{
    shape('rect',{x,y,width:13,height:17,rx:4,fill:'#6e8067',stroke:'#405844','stroke-width':1},furniture);
  });
  shape('circle',{cx:56,cy:47,r:8,fill:'#657e46'},furniture);
  shape('circle',{cx:54,cy:45,r:4,fill:'#b5c18a'},furniture);
  shape('rect',{x:123,y:26,width:34,height:56,rx:5,fill:'#e0ddc8',stroke:'#8a8c72','stroke-width':1.2},furniture);
  shape('rect',{x:127,y:30,width:26,height:16,rx:3,fill:'#899b7c'},furniture);
  const pergola=shape('g',{'aria-hidden':'true'},deck);
  shape('path',{d:'M8 4H174V92H8Z',fill:'none',stroke:'#3f5545','stroke-width':5},pergola);
  for(let x=16;x<174;x+=18) {
    shape('path',{d:`M${x+5} 8V96`,stroke:'#334b37','stroke-width':5,opacity:.16},pergola);
    shape('path',{d:`M${x} 0V96`,stroke:'#72826c','stroke-width':4},pergola);
  }
  [[8,4],[174,4],[8,92],[174,92]].forEach(([x,y])=>shape('rect',{x:x-4,y:y-4,width:8,height:8,fill:'#3b5241'},pergola));
  // Water, stone coping and two lily pads.
  shape('path',{d:'M571 321C593 275 665 277 700 303S734 378 696 402C652 430 598 403 585 382S558 353 571 321Z',class:'pond-edge',stroke:'#899a7d','stroke-width':1.4},ground);
  shape('path',{d:'M580 326C600 290 655 288 688 311S720 372 689 391C653 416 608 393 595 376S568 352 580 326Z',class:'pond'},ground);
  shape('path',{d:'M589 328C607 301 655 300 681 318',fill:'none',stroke:'#d6e9d6','stroke-width':2,opacity:.75},ground);
  shape('path',{d:'M613 375c23 13 43 12 58 3M609 329c20-11 42-7 52 1',class:'water-line',fill:'none','stroke-width':1.2},ground);
  [[681,351,10],[668,365,7]].forEach(([cx,cy,r])=>{
    shape('circle',{cx,cy,r,fill:'#79966b',stroke:'#506e58','stroke-width':.7},ground);
    shape('path',{d:`M${cx} ${cy}l${r} -3`,stroke:'#a3b48b','stroke-width':.8},ground);
  });
  // A terrace bench, small outdoor table, stepping stones and raised beds.
  const bench=shape('g',{transform:'translate(345 186) rotate(-3)'},ground);
  shape('rect',{width:88,height:24,rx:3,fill:'#bd9e73',stroke:'#8b7959','stroke-width':1},bench);
  for(let y=5;y<24;y+=6) shape('path',{d:`M4 ${y}H84`,stroke:'#8a7450','stroke-width':.7},bench);
  shape('path',{d:'M2 3H86',stroke:'#4c644f','stroke-width':3},bench);
  const stones=shape('g',{class:'stepping-stones',transform:'translate(513 426) rotate(18)'},ground);
  for(let i=0;i<4;i++) shape('rect',{x:i*32,y:0,width:24,height:41,rx:3},stones);
  [[655,435],[693,426]].forEach(([x,y])=>{
    const bed=shape('g',{transform:`translate(${x} ${y}) rotate(-10)`},ground);
    shape('rect',{width:28,height:44,fill:'#b99d70',stroke:'#89704f','stroke-width':1.2},bed);
    shape('rect',{x:4,y:4,width:20,height:36,fill:'#6c7454'},bed);
    for(let y=11;y<37;y+=11) shape('circle',{cx:14,cy:y,r:6,fill:'#92a76c'},bed);
  });
  const lights=shape('g',{id:'sample-scene-lights'},ground);
  [[259,499],[430,448],[532,318],[537,233],[701,405]].forEach(([cx,cy])=>{
    shape('circle',{cx,cy,r:26,fill:'url(#sample-glow)',class:'sample-lamp-glow',opacity:0},lights);
    shape('circle',{cx,cy,r:3,fill:'#f3e5ad',stroke:'#758363','stroke-width':1},lights);
  });
}

function plantWidth(id,size=1) {
  return (species.get(id)?.defaultWidth||.18)*430*size;
}
// These are the exact same local SVG illustrations shown in the photo library.
// SVG <image> keeps the catalogue drawing intact, including its proportions.
function makeCataloguePlant(id,x,y,size,isNew=false) {
  const speciesInfo=species.get(id);
  const position=document.createElementNS(svgNS,'g');
  position.setAttribute('transform',`translate(${x} ${y})`);
  position.dataset.plantId=id;
  position.dataset.x=String(x);
  position.dataset.y=String(y);
  position.dataset.size=String(size);
  const plant=shape('g',{class:isNew?'plant catalogue-plant plant-new':'plant catalogue-plant','pointer-events':'none'},position);
  const width=plantWidth(id,size);
  shape('ellipse',{cx:0,cy:1,rx:width*.28,ry:width*.065,fill:'#24442e',opacity:.17},plant);
  if(speciesInfo) shape('image',{href:speciesInfo.asset,x:-width/2,y:-width*.87,width,height:width,preserveAspectRatio:'xMidYMid meet'},plant);
  return position;
}

buildScene();
existingPlants.replaceChildren();
// A few established tree crowns create a frame around the open planting spaces.
[
  [213,232,1.18],[283,175,.86],[645,191,1.04],
  [738,260,.95],[749,426,.9],[279,520,.7]
].forEach(([x,y,size],index)=>existingPlants.append(makeTreeCanopy(x,y,size,index)));
[
  ['annabelle-hydrangea',179,338,.72],['bigleaf-hydrangea',218,306,.6],
  ['feather-reed-grass',339,195,.56],['green-velvet-boxwood',573,226,.66],
  ['purple-coneflower',587,501,.65],['bigleaf-hydrangea',530,525,.73],
  ['caradonna-sage',456,546,.58],['june-hosta',215,452,.67],
  ['northwind-switchgrass',700,305,.58],['annabelle-hydrangea',697,473,.58],
  ['black-eyed-susan',632,493,.61]
].forEach(([id,x,y,size])=>{if(species.has(id)) existingPlants.append(makeCataloguePlant(id,x,y,size));});
document.querySelector('.play-controls')?.removeAttribute('hidden');
document.body.classList.add('garden-ready');
garden.setAttribute('tabindex','0');
garden.setAttribute('role','button');
garden.removeAttribute('aria-labelledby');
garden.setAttribute('aria-describedby','keyboard-hint');

function keepInPlot(point) {
  let dx=(point.x-450)/264,dy=(point.y-348)/164;
  const radius=Math.hypot(dx,dy);
  if(radius>1) {dx/=radius;dy/=radius;}
  return {x:450+dx*264,y:348+dy*164};
}
function scenePoint(event) {
  const point=garden.createSVGPoint();
  point.x=event.clientX;point.y=event.clientY;
  const matrix=garden.getScreenCTM();
  return keepInPlot(matrix?point.matrixTransform(matrix.inverse()):keyboardPoint);
}
function getState() {
  return {armedId,count:plants.length,canPlace:active&&!!armedId&&plants.length<maximumPlants};
}
function updateControls(message) {
  const count=document.querySelector('#plant-count');
  if(count) count.textContent=`${plants.length} / ${maximumPlants}`;
  if(undoButton) undoButton.disabled=history.length===0;
  if(resetButton) resetButton.disabled=plants.length===0;
  if(message&&gardenStatus) gardenStatus.textContent=message;
  window.dispatchEvent(new CustomEvent('playground:samplechange',{detail:getState()}));
}
function remember(before) {
  if(before.length===plants.length&&before.every((p,i)=>p===plants[i])) return;
  history.push(before);
  if(history.length>30) history.shift();
}
function renderPlants() {
  yourPlants.replaceChildren(...plants.map(p=>makeCataloguePlant(p.plantId,p.x,p.y,p.size)));
}
function addPlant(point,id=armedId,size=sizeFactors[plantSize]) {
  if(!species.has(id)||plants.length>=maximumPlants) return false;
  const p={...keepInPlot(point),plantId:id,size,instanceId:++sequence};
  plants.push(p);
  yourPlants.append(makeCataloguePlant(p.plantId,p.x,p.y,p.size,true));
  updateControls();
  return true;
}
function finishStroke() {
  if(!pointerStroke) return;
  remember(pointerStroke.before);
  pointerStroke=null;
  updateControls(`${plants.length} ${plants.length===1?'plant':'plants'}. Undo removes your last planting stroke.`);
}
function plantOnce(point) {
  if(!active||!armedId) return false;
  finishStroke();
  const before=plants.slice();
  const placed=addPlant(point);
  if(placed) {
    remember(before);
    updateControls(`${species.get(armedId).commonName} planted. ${plants.length} of ${maximumPlants} plants.`);
  } else updateControls('Your garden has 48 plants. Undo or start fresh to make more room.');
  return placed;
}
function hideCursor() {cursor?.setAttribute('opacity','0');}
function refreshPreview() {
  const preview=document.querySelector('#cursor-preview');
  if(preview) preview.replaceChildren(...(armedId?[makeCataloguePlant(armedId,0,0,sizeFactors[plantSize])]:[]));
  document.querySelector('#cursor-ring')?.setAttribute('r',armedId?Math.max(27,plantWidth(armedId,sizeFactors[plantSize])*.43):32);
  garden.style.cursor=active&&armedId?'none':'default';
  garden.setAttribute('aria-label',armedId
    ? `Plant ${species.get(armedId).commonName}. Use arrow keys to move and Enter or Space to plant. Escape finishes planting.`
    : 'Sample garden. Choose a plant from the library to begin planting.');
  if(!armedId||!active) hideCursor();
}
function showCursor(point) {
  keyboardPoint=keepInPlot(point);
  if(!cursor||!armedId||!active) return;
  cursor.setAttribute('transform',`translate(${keyboardPoint.x} ${keyboardPoint.y})`);
  cursor.setAttribute('opacity','1');
}
function selectPlant(id) {
  if(!species.has(id)) return false;
  finishStroke();
  armedId=id;
  refreshPreview();
  updateControls(`${species.get(id).commonName} selected. Tap a spot, drag a trail, or place in centre.`);
  return true;
}
function cancelPlacement() {
  finishStroke();
  touchStart=null;
  armedId=null;
  refreshPreview();
  updateControls('Planting paused. Choose another plant whenever you like.');
}
function setActive(value) {
  finishStroke();
  touchStart=null;
  active=Boolean(value);
  refreshPreview();
  updateControls();
}
function undo() {
  finishStroke();
  if(!history.length) return;
  plants=history.pop();
  renderPlants();
  updateControls(`Last planting undone. ${plants.length} plants remain.`);
}

// Public adapter used by the single library shared with the photo editor.
window.SampleGarden={
  selectPlant,
  placeCenter:()=>plantOnce({x:444,y:350}),
  placeAtCenter:()=>plantOnce({x:444,y:350}),
  cancelPlacement,
  finishPlacing:cancelPlacement,
  getState,
  getStatus:getState,
  setActive
};
refreshPreview();
updateControls();

garden.addEventListener('pointerdown',event=>{
  if(!active||!event.isPrimary||event.button!==0) return;
  if(!armedId) {updateControls('Choose a plant from the library, then place it in the garden.');return;}
  if(event.pointerType==='touch') {
    touchStart={id:event.pointerId,x:event.clientX,y:event.clientY};
    return;
  }
  event.preventDefault();
  garden.classList.add('pointer-focus');
  garden.focus({preventScroll:true});
  finishStroke();
  const point=scenePoint(event);
  pointerStroke={id:event.pointerId,before:plants.slice(),last:point};
  garden.setPointerCapture(event.pointerId);
  addPlant(point);
  showCursor(point);
});
garden.addEventListener('pointermove',event=>{
  if(!active||!armedId) return;
  if(event.pointerType==='touch') {
    if(touchStart&&Math.hypot(event.clientX-touchStart.x,event.clientY-touchStart.y)>10) touchStart=null;
    return;
  }
  const point=scenePoint(event);
  showCursor(point);
  if(!pointerStroke||event.pointerId!==pointerStroke.id) return;
  const spacing=Math.max(24,plantWidth(armedId,sizeFactors[plantSize])*.55);
  let distance=Math.hypot(point.x-pointerStroke.last.x,point.y-pointerStroke.last.y);
  while(distance>=spacing&&plants.length<maximumPlants) {
    const last=pointerStroke.last;
    const next={x:last.x+(point.x-last.x)*spacing/distance,y:last.y+(point.y-last.y)*spacing/distance};
    addPlant(next);
    pointerStroke.last=next;
    distance=Math.hypot(point.x-next.x,point.y-next.y);
  }
});
garden.addEventListener('pointerup',event=>{
  if(event.pointerType==='touch') {
    if(touchStart&&touchStart.id===event.pointerId&&Math.hypot(event.clientX-touchStart.x,event.clientY-touchStart.y)<=10) plantOnce(scenePoint(event));
    touchStart=null;
    return;
  }
  finishStroke();
  if(garden.hasPointerCapture(event.pointerId)) garden.releasePointerCapture(event.pointerId);
});
garden.addEventListener('pointercancel',()=>{touchStart=null;finishStroke();hideCursor();});
garden.addEventListener('lostpointercapture',finishStroke);
garden.addEventListener('pointerleave',()=>{if(!pointerStroke) hideCursor();});
garden.addEventListener('focus',()=>{if(garden.matches(':focus-visible')) showCursor(keyboardPoint);});
garden.addEventListener('blur',hideCursor);
document.addEventListener('keydown',()=>garden.classList.remove('pointer-focus'));
garden.addEventListener('keydown',event=>{
  if(!active) return;
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='z') {event.preventDefault();undo();return;}
  if(event.key==='Escape') {event.preventDefault();cancelPlacement();return;}
  const directions={ArrowLeft:[-28,0],ArrowRight:[28,0],ArrowUp:[0,-28],ArrowDown:[0,28]};
  if(directions[event.key]) {
    event.preventDefault();
    const [x,y]=directions[event.key];
    showCursor(keepInPlot({x:keyboardPoint.x+x,y:keyboardPoint.y+y}));
  } else if(event.key==='Enter'||event.key===' ') {
    event.preventDefault();
    if(!event.repeat) {
      if(!armedId) updateControls('Choose a plant from the library before planting.');
      else {plantOnce(keyboardPoint);showCursor(keyboardPoint);}
    }
  }
});

// Library cards use one native drag payload in both editors. Unknown data is ignored.
garden.addEventListener('dragover',event=>{
  if(!active) return;
  const types=Array.from(event.dataTransfer?.types||[]);
  if(!types.includes(DRAG_TYPE)) return;
  event.preventDefault();
  event.dataTransfer.dropEffect='copy';
});
garden.addEventListener('drop',event=>{
  if(!active) return;
  const id=event.dataTransfer?.getData(DRAG_TYPE)||event.dataTransfer?.getData('text/plain');
  if(!species.has(id)) return;
  event.preventDefault();
  selectPlant(id);
  plantOnce(scenePoint(event));
  hideCursor();
});

document.querySelectorAll('#sample-panel [data-size]').forEach(button=>button.addEventListener('click',()=>{
  if(!sizeFactors[button.dataset.size]) return;
  finishStroke();
  plantSize=button.dataset.size;
  document.querySelectorAll('#sample-panel [data-size]').forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
  refreshPreview();
  updateControls(`${plantSize[0].toUpperCase()+plantSize.slice(1)} plants selected.`);
}));
undoButton?.addEventListener('click',undo);
resetButton?.addEventListener('click',()=>{
  pointerStroke=null;touchStart=null;plants=[];history.length=0;sequence=0;
  yourPlants.replaceChildren();
  updateControls('A fresh patch. Choose a plant and start again.');
});
document.querySelector('#surprise-garden')?.addEventListener('click',()=>{
  finishStroke();
  const before=plants.slice();
  const ids=['annabelle-hydrangea','purple-coneflower','feather-reed-grass','green-velvet-boxwood','bigleaf-hydrangea','black-eyed-susan'];
  const turn=Math.random()*Math.PI*2;
  for(let i=0;i<12&&plants.length<maximumPlants;i++) {
    const angle=turn+i*Math.PI*2/12;
    const point={x:450+Math.cos(angle)*(205+Math.random()*15),y:348+Math.sin(angle)*(135+Math.random()*10)};
    addPlant(point,ids[i%ids.length],.65+Math.random()*.28);
  }
  remember(before);
  updateControls(plants.length===before.length?'Your garden has 48 plants. Undo or start fresh to make room.':'A mixed border from the plant library. Try another, or Undo to go back.');
});
document.querySelector('#light-toggle')?.addEventListener('click',event=>{
  const dusk=document.body.dataset.light!=='dusk';
  document.body.dataset.light=dusk?'dusk':'day';
  event.currentTarget.setAttribute('aria-pressed',String(dusk));
  event.currentTarget.setAttribute('aria-label',dusk?'Return to daylight':'Turn on evening light');
  const label=document.querySelector('#light-label');
  if(label) label.textContent=dusk?'Evening':'Daylight';
  garden.querySelectorAll('.sample-lamp-glow').forEach(lamp=>lamp.setAttribute('opacity',dusk?'1':'0'));
  updateControls(dusk?'Evening light. The path lights glow around your garden.':'Back to daylight.');
});
document.querySelector('#season-toggle')?.addEventListener('click',event=>{
  const autumn=document.body.dataset.season!=='autumn';
  document.body.dataset.season=autumn?'autumn':'summer';
  event.currentTarget.setAttribute('aria-pressed',String(autumn));
  event.currentTarget.setAttribute('aria-label',autumn?'Switch to summer colours':'Switch to autumn colours');
  const label=document.querySelector('#season-label');
  if(label) label.textContent=autumn?'Autumn':'Summer';
  updateControls(autumn?'Autumn in the tree canopy and lawn. Library plant illustrations keep their identifying colours.':'Summer colours: leafy greens around your planting.');
});

// Every return control uses the same animation; modifier clicks stay native.
document.querySelectorAll('[data-portfolio-return]').forEach(link=>link.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||reducedMotion.matches) return;
  event.preventDefault();
  const destination=event.currentTarget.href;
  document.body.classList.add('is-entering');
  setTimeout(()=>window.location.assign(destination),430);
}));
window.addEventListener('pageshow',()=>document.body.classList.remove('is-entering'));
})();
