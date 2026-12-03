/* Shared, dependency-free recommendation rules. No DOM, network, or image access.
   In a browser: window.PlaygroundRecommendationCore. In Node: require(this file). */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PlaygroundRecommendationCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const LIGHTS = Object.freeze(['full-sun', 'part-shade', 'shade']);
  const CARE = Object.freeze(['low', 'moderate', 'high']);
  const FIELDS = Object.freeze(['light', 'maintenance', 'count', 'location']);
  const LABELS = Object.freeze({ 'full-sun': 'full sun', 'part-shade': 'part shade', shade: 'shade', low: 'low', moderate: 'moderate', high: 'high' });
  const LIGHT_QUESTION = 'How much sun does the spot get: full sun (6+ hours), part shade (2–6 hours), or shade (under 2 hours)?';
  const MAX_COUNT = 48;
  const MAX_TEXT = 1000;
  const MAX_HISTORY = 8;
  const emptyConstraints = () => ({ light: null, maintenance: null, count: null, location: null });
  const isObject = value => !!value && typeof value === 'object' && !Array.isArray(value);
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const cleanText = value => typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim() : '';

  // Only these fields cross the extraction boundary. IDs, reasons, HTML, scene
  // instructions, coordinates, and other model output are deliberately ignored.
  function validatePatch(value, options) {
    const patch = {}, rejected = [];
    if (!isObject(value)) return { patch, rejected: ['schema'] };
    const allowNull = !options || options.allowNull !== false;
    for (const key of FIELDS) {
      if (!own(value, key)) continue;
      const entry = value[key];
      if (entry === null) { if (allowNull) patch[key] = null; continue; }
      if (key === 'light' && LIGHTS.includes(entry)) patch[key] = entry;
      else if (key === 'maintenance' && CARE.includes(entry)) patch[key] = entry;
      else if (key === 'count' && Number.isInteger(entry) && entry >= 1 && entry <= MAX_COUNT) patch[key] = entry;
      else if (key === 'location' && typeof entry === 'string' && cleanText(entry).length > 0 && cleanText(entry).length <= 120 && !/[<>]/.test(entry)) patch[key] = cleanText(entry);
      else rejected.push(key);
    }
    return { patch, rejected };
  }

  function normalizeConstraints(value) { return Object.assign(emptyConstraints(), validatePatch(value).patch); }
  function mergeConstraints(previous, patch) { return Object.assign(normalizeConstraints(previous), validatePatch(patch).patch); }

  // Keep literal positive statements only. Negating "low" does not imply "high".
  function negated(text, index) {
    const prefix = text.slice(Math.max(0, index - 28), index).split(/[.,;!?:，。；！？：]/).pop();
    return /(?:\b(?:not|no|without|avoid|except|isn't|isnt|don't|dont|do not)\s+(?:(?:want|need|prefer|like|looking for)\s+)?(?:a\s+|very\s+)?)$|(?:不是|并非|不要|不想要|不需要|不适合|非)$/.test(prefix);
  }
  function lastClause(text) {
    // An explicit correction in the same message wins over the earlier wording.
    const parts = text.split(/\b(?:actually|instead|rather|change (?:it |that )?to)\b|改为|改成|更正为|其实是/i);
    return parts[parts.length - 1];
  }
  function collect(text, patterns) {
    const positive = new Set(), negative = new Set();
    for (const [value, pattern] of patterns) {
      const regex = new RegExp(pattern, 'gi');
      for (const match of text.matchAll(regex)) (negated(text, match.index) ? negative : positive).add(value);
    }
    return { positive: [...positive], negative: [...negative] };
  }
  const lightPatterns = [
    ['full-sun', '\\bfull[- ]sun\\b|\\bsunny\\b|全日照|全阳|全天日照|充足日照'],
    ['part-shade', '\\b(?:part(?:ial)?[- ]shade|partial[- ]sun|part[- ]sun|dappled[- ]shade)\\b|半阴|半荫|半日照|部分遮阴'],
    ['shade', '(?<!part[- ])(?<!partial[- ])(?<!dappled[- ])(?<!full[- ])\\bshade\\b|\\bshady\\b|\\bfull[- ]shade\\b|耐阴|耐荫|阴地|荫地|全阴|全荫']
  ];
  const carePatterns = [
    ['low', '\\blow[- ]maintenance\\b|\\blow[- ]care\\b|\\beasy[- ]care\\b|\\beasy to (?:maintain|care for)\\b|低维护|低养护|少打理|好打理|容易打理|省心'],
    ['moderate', '\\b(?:moderate|medium)[- ](?:maintenance|care)\\b|中等维护|中等养护|适中维护'],
    ['high', '\\bhigh[- ](?:maintenance|care)\\b|高维护|高养护']
  ];
  const wordNumbers = Object.freeze({ one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12 });
  function parseNumber(raw) {
    if (/^\d+$/.test(raw)) return Number(raw);
    if (own(wordNumbers, raw.toLowerCase())) return wordNumbers[raw.toLowerCase()];
    const numbers = {零:0,一:1,二:2,两:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
    if (raw === '十') return 10;
    if (raw.includes('十')) { const parts = raw.split('十'); return (parts[0] ? numbers[parts[0]] : 1) * 10 + (parts[1] ? numbers[parts[1]] : 0); }
    return numbers[raw];
  }
  function hourLight(text) {
    // Hours only count as a sun statement, or as a short answer to the sun question.
    if (!/(sun|sunlight|日照|光照|阳光)/i.test(text) && !/^\s*(?:under |less than |over |more than |不到|少于|超过)?\d+(?:\.\d+)?\s*(?:hours?|hrs?|小时)\s*$/i.test(text)) return null;
    const match = text.match(/(under\s+|less than\s+|over\s+|more than\s+|不到|少于|超过)?(\d+(?:\.\d+)?)(?:\s*[-–到至]\s*(\d+(?:\.\d+)?))?\s*(?:hours?|hrs?|小时)/i);
    if (!match) return null;
    const lower = Number(match[2]), upper = match[3] ? Number(match[3]) : lower;
    if (lower > 24 || upper > 24 || upper < lower) return 'conflict';
    const qualifier = match[1] || '';
    if (/under|less than|不到|少于/.test(qualifier)) return lower <= 2 ? 'shade' : 'conflict';
    if (/over|more than|超过/.test(qualifier)) return lower >= 6 ? 'full-sun' : 'conflict';
    const classify = value => value >= 6 ? 'full-sun' : value >= 2 ? 'part-shade' : 'shade';
    return classify(lower) === classify(upper) ? classify(lower) : 'conflict';
  }

  function extractLocal(message, previous) {
    const original = cleanText(message).slice(0, MAX_TEXT), text = lastClause(original).toLowerCase();
    const patch = {}, notices = [], conflicts = [];
    const current = normalizeConstraints(previous);
    const lights = collect(text, lightPatterns);
    // A matching "partial shade" is one value, not a second generic shade hit.
    const hours = hourLight(text);
    if (hours && hours !== 'conflict' && !lights.positive.includes(hours)) lights.positive.push(hours);
    if (hours === 'conflict' || lights.positive.length > 1) {
      patch.light = null; conflicts.push('light');
      notices.push('I found more than one light condition. I have not chosen one for you.');
    } else if (lights.positive.length === 1) patch.light = lights.positive[0];
    else if (lights.negative.length) { conflicts.push('light'); if (lights.negative.includes(current.light)) patch.light = null; }
    if (/\b(?:any light|no light preference|clear (?:the )?light)\b|光照不限|清除光照/.test(text)) patch.light = null;

    const care = collect(text, carePatterns);
    if (care.positive.length > 1) {
      conflicts.push('maintenance'); notices.push('The care preference was unclear; the previous care filter is unchanged.');
    } else if (care.positive.length === 1) patch.maintenance = care.positive[0];
    else if (care.negative.length) { conflicts.push('maintenance'); notices.push('Please state low, moderate, or high maintenance to set a care filter; the previous filter is unchanged for now.'); }
    if (/\b(?:any (?:care|maintenance)|no (?:care|maintenance) preference|clear (?:the )?(?:care|maintenance)(?: preference)?)\b|维护不限|养护不限|清除维护|不限制维护/.test(text)) patch.maintenance = null;

    const counts = [];
    const countPattern = /\b(\d{1,4}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?:(?:different|small|native|flowering|perennial|shade|shady|sunny|(?:low|moderate|medium|high)[- ]maintenance|easy[- ]care|easy to (?:maintain|care for)|full[- ]sun|part[- ]shade)\s+){0,3}(?:plants?|options?|choices?|species|shrubs?|flowers?)\b/gi;
    for (const match of text.matchAll(countPattern)) if (!negated(text, match.index)) counts.push(parseNumber(match[1]));
    for (const match of text.matchAll(/(\d{1,4}|[一二两三四五六七八九十]+)\s*(?:种|株|棵)(?:植物|花卉|花|灌木)?/g)) if (!negated(text, match.index)) counts.push(parseNumber(match[1]));
    const countCorrection = text.match(/\b(?:make it|count(?: is|:)?|number(?: is|:)?)\s+(\d{1,4}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/i);
    if (countCorrection && (current.count || /plants?|options?|choices?|species|shrubs?|flowers?|种|株|棵/i.test(original))) counts.push(parseNumber(countCorrection[1]));
    const distinct = [...new Set(counts)];
    if (distinct.length === 1 && Number.isInteger(distinct[0]) && distinct[0] >= 1 && distinct[0] <= MAX_COUNT) patch.count = distinct[0];
    else if (distinct.length) notices.push(`Please use a plant count from 1 to ${MAX_COUNT}; the previous count is unchanged.`);
    if (/\b(?:any (?:count|number)|no count preference|clear (?:the )?count)\b|数量不限|清除数量/.test(text)) patch.count = null;

    const placeText = lastClause(original);
    let place = placeText.match(/(?:\b(?:located in|based in|live in|living in|in|near)\s+|\blocation\s*:\s*)([^,.!?;\n，。；！？]{2,120})/i)?.[1];
    if (place) place = place.split(/\s+(?:with|and|but|for|want|need|looking|would|prefer|where)\b/i)[0].trim();
    const chinesePlace = placeText.match(/(?:我(?:住)?在|地点[是：:]?|位置[是：:]?)([^，。；！？,;\n]{1,60})/)?.[1];
    if (chinesePlace) place = chinesePlace.split(/想要|需要|希望|想找|寻找|种植/)[0].trim();
    if (place && !/^(?:full[- ]sun|part(?:ial)?[- ]shade|full[- ]shade|shade|shady|the shade|my (?:yard|garden)|a (?:pot|container)|containers?|pots?|sun|阳光|阴地|半阴|花园|后院)$/i.test(place)) {
      const checked = validatePatch({location:place});
      if (checked.patch.location) patch.location = checked.patch.location;
    }
    if (/\b(?:clear (?:the )?location|no location|any location)\b|清除地点|地点不限/.test(text)) patch.location = null;
    return { patch, notices, conflicts };
  }

  // The model may extract only the current complete user statement. History
  // supplies conversational context, but never authorizes resurrecting an older
  // preference. Matching a short quote alone could hide negation or a correction.
  function validateEvidenceExtraction(raw, userTexts) {
    const result = validatePatch(raw, {allowNull:false});
    const patch = {}, rejected = [...result.rejected];
    const texts = Array.isArray(userTexts) ? userTexts.filter(text => typeof text === 'string') : [];
    const currentText = texts[texts.length - 1] || '';
    const current = extractLocal(currentText);
    const evidence = isObject(raw) && isObject(raw.evidence) ? raw.evidence : {};
    for (const [field, value] of Object.entries(result.patch)) {
      const quote = cleanText(evidence[field]);
      if (!quote || quote.length > MAX_TEXT || !currentText.includes(quote) ||
          current.conflicts.includes(field) || current.patch[field] !== value) {
        rejected.push(field); continue;
      }
      patch[field] = value;
    }
    return { patch, rejected:[...new Set(rejected)] };
  }

  function catalogMatches(catalog, input) {
    const constraints = normalizeConstraints(input), candidates = [];
    if (!constraints.light) return { status:'needs-light', constraints, candidates, question:LIGHT_QUESTION, message:LIGHT_QUESTION, totalMatches:0 };
    const seen = new Set();
    for (const plant of Array.isArray(catalog) ? catalog : []) {
      if (!isObject(plant) || typeof plant.id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(plant.id) || seen.has(plant.id)) continue;
      seen.add(plant.id);
      const care = isObject(plant.care) ? plant.care : {};
      if (!Array.isArray(care.light) || !care.light.includes(constraints.light)) continue;
      if (constraints.maintenance && care.maintenance !== constraints.maintenance) continue;
      if (typeof plant.commonName !== 'string' || typeof plant.botanicalName !== 'string') continue;
      const careNote = CARE.includes(care.maintenance) ? ` and ${LABELS[care.maintenance]} maintenance` : '';
      const reasons = [`Listed for ${LABELS[constraints.light]}${careNote}.`];
      candidates.push({id:plant.id, commonName:plant.commonName, botanicalName:plant.botanicalName, reasons});
    }
    const limit = Math.min(3, constraints.count || 3), totalMatches = candidates.length;
    if (!totalMatches) {
      const filter = [LABELS[constraints.light], constraints.maintenance ? `${LABELS[constraints.maintenance]} maintenance` : null].filter(Boolean).join(' and ');
      return {status:'no-match',constraints,candidates:[],totalMatches,message:`No catalog plants match ${filter}. Your filters have not been changed.`};
    }
    return {status:'matches',constraints,candidates:candidates.slice(0,limit),totalMatches,message:`${Math.min(limit,totalMatches)} catalog ${Math.min(limit,totalMatches)===1?'match':'matches'} for your stated preferences.`};
  }

  function createState() { return {constraints:emptyConstraints(),history:[]}; }
  function turn(previous, message, catalog, externalPatch) {
    const state = previous || createState(), text = cleanText(message).slice(0,MAX_TEXT);
    const local = extractLocal(text,state.constraints);
    const safeExternal = validatePatch(externalPatch || {},{allowNull:false}).patch;
    for (const field of local.conflicts) delete safeExternal[field];
    const constraints = mergeConstraints(state.constraints,Object.assign({},safeExternal,local.patch));
    const result = catalogMatches(catalog,constraints);
    const notices = [...local.notices];
    if (constraints.location) notices.push(`Region noted: ${constraints.location}. Climate and local growing suitability have not been checked.`);
    if (constraints.count > 3) notices.push(`You requested ${constraints.count} plants; up to 3 candidate options are shown at a time. Nothing is placed automatically.`);
    else if (!constraints.count && result.status==='matches') notices.push('No count was specified, so up to 3 candidate options are shown.');
    if (constraints.maintenance === null && result.status==='matches') notices.push('No maintenance preference is being applied.');
    const reply = [result.message,...notices].join(' ');
    const history = [...(Array.isArray(state.history)?state.history:[]),{role:'user',content:text},{role:'assistant',content:reply}].slice(-MAX_HISTORY);
    return {state:{constraints,history},result:Object.assign({},result,{notices}),reply};
  }

  return Object.freeze({LIGHTS,CARE,FIELDS,LABELS,LIGHT_QUESTION,MAX_COUNT,MAX_TEXT,MAX_HISTORY,emptyConstraints,validatePatch,normalizeConstraints,mergeConstraints,extractLocal,validateEvidenceExtraction,catalogMatches,createState,turn});
});
