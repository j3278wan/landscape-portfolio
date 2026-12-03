/* Accessible text-only assistant. It selects from the local catalog; only an
   explicit Add to canvas click may arm a plant in the existing editor. */
(() => {
  'use strict';
  const core = window.PlaygroundRecommendationCore;
  const toggle = document.getElementById('recommend-toggle');
  const panel = document.getElementById('recommend-panel');
  if (!core || !toggle || !panel) return;
  const config = window.PlaygroundRecommendationConfig || {mode:'demo'};
  const serverMode = config.mode === 'server';
  const catalog = Array.isArray(window.PlaygroundPlants) ? window.PlaygroundPlants : [];
  const byId = new Map(catalog.map(plant => [plant.id,plant]));
  let state = core.createState(), request = null, version = 0, busy = false;
  panel.classList.add('recommend-panel');
  panel.setAttribute('role','region');
  panel.setAttribute('aria-labelledby','recommend-title');
  panel.innerHTML = `
    <div class="recommend-heading"><h3 id="recommend-title">Plant finder</h3><button id="recommend-close" type="button" aria-label="Close plant finder">Close</button></div>
    <p id="recommend-mode" class="recommend-badge"></p>
    <p id="recommend-privacy" class="recommend-help"></p>
    <div class="recommend-examples" aria-label="Example prompts"><button type="button" data-example="english">Try an English example</button><button type="button" data-example="chinese" lang="zh">试试中文</button></div>
    <div id="recommend-messages" class="recommend-messages" role="log" aria-label="Plant finder conversation" aria-live="polite" aria-relevant="additions text"></div>
    <div id="recommend-constraints" class="recommend-constraints" aria-label="Current preferences"></div>
    <div id="recommend-results" class="recommend-results" aria-label="Catalog matches"></div>
    <div id="recommend-choices" class="recommend-choices" hidden></div>
    <p id="recommend-error" class="recommend-error" role="alert" hidden></p>
    <form id="recommend-form"><label for="recommend-input">Describe the planting spot</label><textarea id="recommend-input" rows="3" maxlength="1000" placeholder="e.g. 3 low-maintenance plants for shade in Toronto" required></textarea><div class="recommend-form-actions"><button id="recommend-reset" type="button">Reset chat</button><button id="recommend-send" type="submit">Find plants</button></div></form>
    <p id="recommend-status" class="recommend-status" role="status" aria-live="polite"></p>`;
  const el = id => panel.querySelector('#'+id);
  const ui = {close:el('recommend-close'),mode:el('recommend-mode'),privacy:el('recommend-privacy'),messages:el('recommend-messages'),constraints:el('recommend-constraints'),results:el('recommend-results'),choices:el('recommend-choices'),error:el('recommend-error'),form:el('recommend-form'),input:el('recommend-input'),reset:el('recommend-reset'),send:el('recommend-send'),status:el('recommend-status')};
  ui.mode.textContent = serverMode ? 'AI text parsing · local catalog matching' : 'Demo · local rules, not live AI';
  ui.privacy.textContent = serverMode
    ? 'Only your typed messages are sent to the configured parser. Photos and canvas contents stay in this tab.'
    : 'Uses local plant-care tags. No AI service or network request. Your photos are not read or sent.';
  toggle.setAttribute('aria-label',serverMode?'Open AI-assisted plant finder':'Open plant finder demo — local rules, not live AI');
  toggle.textContent = serverMode ? 'AI plant finder' : 'Plant finder · Demo';
  const examples = {
    english:'I am in Toronto. Recommend 3 low-maintenance plants for shade.',
    chinese:'我在多伦多，光照是阴地，想要3种低维护植物。'
  };

  function appendMessage(role, text) {
    const item = document.createElement('p');
    item.className = 'recommend-message is-'+role;
    const label = document.createElement('strong');
    label.textContent = role==='user'?'You':'Plant finder';
    const content = document.createElement('span');
    content.textContent = text;
    item.append(label,content); ui.messages.append(item);
    while(ui.messages.children.length>core.MAX_HISTORY+1) ui.messages.firstElementChild.remove();
    ui.messages.scrollTop=ui.messages.scrollHeight;
  }
  function greeting() { appendMessage('assistant','Tell me the light, care preference, and number of plants you have in mind. English or Chinese is welcome.'); }
  function setBusy(value) {
    busy=value;
    panel.setAttribute('aria-busy',String(value));
    ui.send.disabled=value; ui.input.readOnly=value;
    ui.send.textContent=value?'Finding…':'Find plants';
    ui.status.textContent=value?(serverMode?'Parsing your text…':'Checking local catalog tags…'):'';
  }
  function preferences() {
    const c=state.constraints;
    const pairs=[['Light',c.light?core.LABELS[c.light]:'not stated'],['Care',c.maintenance?core.LABELS[c.maintenance]:'not specified'],['Count',c.count?String(c.count):'up to 3 options (default)']];
    if(c.location)pairs.push(['Region',c.location+' · not checked']);
    const list=document.createElement('dl');
    for(const[label,value]of pairs){const row=document.createElement('div'),term=document.createElement('dt'),description=document.createElement('dd');term.textContent=label;description.textContent=value;row.append(term,description);list.append(row);}
    ui.constraints.replaceChildren(list);
  }
  function showChoices(result) {
    ui.choices.replaceChildren(); ui.choices.hidden=result.status!=='no-match';
    if(result.status!=='no-match')return;
    const note=document.createElement('p');note.textContent='Choose what to change. Filters stay as they are until you choose.';ui.choices.append(note);
    const light=document.createElement('button');light.type='button';light.textContent='Change light';light.addEventListener('click',()=>{ui.input.value='';ui.input.placeholder='Full sun, part shade, or shade?';ui.input.focus();ui.status.textContent='Describe the new light condition. No filter has changed.';});ui.choices.append(light);
    if(state.constraints.maintenance){const care=document.createElement('button');care.type='button';care.textContent='Clear care preference';care.addEventListener('click',()=>submit('No maintenance preference.'));ui.choices.append(care);}
    const keep=document.createElement('button');keep.type='button';keep.textContent='Keep my filters';keep.addEventListener('click',()=>{ui.status.textContent='Your filters are unchanged. You can explore the library manually.';});ui.choices.append(keep);
  }
  function renderResults(result) {
    ui.results.replaceChildren();
    for(const candidate of result.candidates){
      // Resolve the ID again. A model cannot introduce plants, assets, or reasons.
      const plant=byId.get(candidate.id);if(!plant)continue;
      const card=document.createElement('article');card.className='recommend-card';card.dataset.recommendPlantId=plant.id;
      const image=document.createElement('img');image.src=plant.asset;image.alt='';image.width=64;image.height=64;
      const copy=document.createElement('div'),heading=document.createElement('h4'),botanical=document.createElement('p'),reasons=document.createElement('ul');heading.textContent=plant.commonName;botanical.className='recommend-botanical';botanical.textContent=plant.botanicalName;
      for(const reason of candidate.reasons){const li=document.createElement('li');li.textContent=reason;reasons.append(li);}copy.append(heading,botanical,reasons);
      const source=(plant.careSources||[]).find(ref=>typeof ref.url==='string'&&/^https:\/\//.test(ref.url));
      if(source){const reference=document.createElement('a');reference.href=source.url;reference.target='_blank';reference.rel='noopener noreferrer';reference.className='recommend-source';reference.textContent='Care reference';reference.setAttribute('aria-label','Care reference for '+plant.commonName+' (opens in a new tab)');copy.append(reference);}
      const add=document.createElement('button');add.type='button';add.className='recommend-add';add.dataset.recommendAdd=plant.id;add.textContent='Add to canvas';add.setAttribute('aria-label','Add '+plant.commonName+' to canvas');
      add.addEventListener('click',()=>{
        const editor=window.PlaygroundEditor;
        if(!editor||typeof editor.selectPlant!=='function'||editor.selectPlant(plant.id)===false){ui.status.textContent='The canvas is not ready. Please try again.';return;}
        ui.status.textContent=plant.commonName+' selected. Choose a spot on the active canvas to place it; nothing was placed automatically.';
      });
      card.append(image,copy,add);ui.results.append(card);
    }
    preferences();showChoices(result);
  }
  function userError(message) { const error=new Error(message);error.publicMessage=message;return error; }
  function endpoint() {
    try {
      const url=new URL(config.endpoint);
      const local=['localhost','127.0.0.1','[::1]'].includes(url.hostname);
      if(url.username||url.password||url.search||url.hash||!(url.protocol==='https:'||(url.protocol==='http:'&&local)))return null;
      return url.href;
    }catch(_){return null;}
  }
  async function extractFromServer(text,signal) {
    const url=endpoint();if(!url)throw userError('The text parser is not configured. Set a valid local or HTTPS endpoint, or use Demo mode.');
    const response=await fetch(url,{method:'POST',mode:'cors',credentials:'omit',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,history:state.history.map(item=>({role:item.role,content:item.content}))}),signal});
    if(!response.ok){if(response.status===429)throw userError('Too many requests. Please wait a minute before trying again.');if(response.status===503)throw userError('The AI text parser is not configured on the server. Demo mode is available without a model.');throw userError('The text parser could not complete this request. Your previous preferences are unchanged.');}
    const data=await response.json();
    if(!data||typeof data!=='object'||!data.constraints||Array.isArray(data.constraints))throw userError('The text parser returned an invalid response. Please try again.');
    return core.validatePatch(data.constraints,{allowNull:false}).patch;
  }
  async function submit(raw) {
    if(busy)return;
    const text=String(raw||'').trim();if(!text||text.length>core.MAX_TEXT){ui.input.focus();return;}
    const myVersion=++version;ui.error.hidden=true;appendMessage('user',text);ui.input.value='';setBusy(true);
    const controller=new AbortController();request=controller;const timeout=serverMode?setTimeout(()=>controller.abort(),12000):null;
    try{
      const extracted=serverMode?await extractFromServer(text,controller.signal):null;
      if(myVersion!==version)return;
      const outcome=core.turn(state,text,catalog,extracted);state=outcome.state;appendMessage('assistant',outcome.reply);renderResults(outcome.result);
    }catch(error){
      if(myVersion!==version)return;
      const message=error.name==='AbortError'?'The text parser timed out. Please try again. Your previous preferences are unchanged.':error instanceof TypeError?'The text parser could not be reached. Check that the local adapter is running.':error.publicMessage||'The text parser returned an invalid response. Please try again.';
      ui.error.textContent=message;ui.error.hidden=false;ui.input.value=text;
    }finally{if(timeout)clearTimeout(timeout);if(myVersion===version){request=null;setBusy(false);ui.input.focus({preventScroll:true});}}
  }
  function close() {panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus({preventScroll:true});}
  toggle.addEventListener('click',()=>{const open=panel.hidden;panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));if(open)ui.input.focus({preventScroll:true});});
  ui.close.addEventListener('click',close);
  panel.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}});
  ui.form.addEventListener('submit',event=>{event.preventDefault();submit(ui.input.value);});
  ui.input.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();submit(ui.input.value);}});
  panel.querySelectorAll('[data-example]').forEach(button=>button.addEventListener('click',()=>{if(busy)return;ui.input.value=examples[button.dataset.example];ui.input.focus();}));
  ui.reset.addEventListener('click',()=>{version++;request?.abort();request=null;state=core.createState();setBusy(false);ui.messages.replaceChildren();ui.results.replaceChildren();ui.constraints.replaceChildren();ui.choices.hidden=true;ui.choices.replaceChildren();ui.error.hidden=true;ui.input.value='';ui.input.placeholder='e.g. 3 low-maintenance plants for shade in Toronto';greeting();ui.status.textContent='Chat reset. Your canvases are unchanged.';ui.input.focus();});
  window.addEventListener('pagehide',()=>{version++;request?.abort();request=null;setBusy(false);});
  greeting();
})();
