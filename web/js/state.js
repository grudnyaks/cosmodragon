// Сохранение игры: общие настройки + прогресс на каждой планете
'use strict';
const KEY = 'cosmodragon.save.v1';
const S = {
  data: null,
  planetDefaults() { return { treats: 5, earned: 0, games: {}, visited: false, beacon: false }; },
  thiefDefaults() { return { ch: 0, wins: 0, next: 4, friend: false, seen: [], active: false, stolen: 0 }; },
  mirrorDefaults() { return { stage: 'new', open: false, chapter: 0, finale: false }; },
  stormDefaults() { return { stage: 'new', open: false, met: false, chapter: 0, battles: 0, pending: false, friend: false, finale: false }; },
  wandererDefaults() { return { stage: 'new', open: false, met: false, chapter: 0, pending: false, finale: false, mapSlot: 0 }; },
  stellarDefaults() { return { stage: 'new', open: false, parts: 0, built: false, launched: false, met: false, chapter: 0, pending: false, finale: false }; },
  invisibleDefaults() { return { stage: 'new', open: false, met: false, chapter: 0, pending: false, finale: false, nextHide: '' }; },
  malyandriaDefaults() {
    return {
      stage: 'new', open: false, met: false, chapter: 0, pending: false, finale: false, worldName: 'Маляндрия',
      portal: { star: [], door: '', constellation: [] },
      creations: { hills: [], bridges: [], mixes: [], flag: [], stars: [], islands: [], creatures: [] }
    };
  },
  mermaidDefaults() { return { stage: 'new', open: false, met: false, chapter: 0, pending: false, finale: false, friend: false, gift: '' }; },
  kostraniyaDefaults() { return { stage: 'new', open: false, met: false, chapter: 0, pending: false, finale: false, friend: false, gardens: 0 }; },
  homelandDefaults() { return { stage: 'new', open: false, met: false, chapter: 0, pending: false, finale: false, friend: false, gathered: [], photo: false }; },
  frontierWorldDefaults() { return { stage: 'new', open: false, met: false, chapter: 0, pending: false, finale: false, friend: false }; },
  starfrontierDefaults() {
    const d = { open: false, beyondOpen: false };
    for (const p of STARFRONTIER_PLANETS) d[p.id] = this.frontierWorldDefaults();
    return d;
  },
  alliancesDefaults() { return { completed: [], plays: 0 }; },
  gardenDefaults() { return { flowers: [], stars: [], created: 0 }; },
  constellationDefaults() {
    return {
      seen: false, completed: false, name: 'Созвездие друзей', shape: 'heart', celebrations: 0,
      stars: [[510,275],[570,215],[640,195],[710,215],[770,275],[640,390]].map((p, i) => ({ x: p[0], y: p[1], color: ['#ffd23f','#7ee8ff','#ff9ad5','#41d982','#b07cff','#ff9a3c'][i] }))
    };
  },
  rocketDesignDefaults() { return { parts: {}, extras: [], nextExtra: 1 }; },
  expeditionDefaults() {
    return {
      selected: 'nyam', completed: [], rewards: [],
      unlocked: { engine: ['solid'], tank: ['small'], hull: ['standard'], capsule: ['crew'], special: [] },
      design: { engine: null, tank: null, hull: null, capsule: null, special: null },
      run: null, flights: 0, legacyMigrated: false
    };
  },
  orbitalSystemDefaults() { return { bodies: [], nextId: 1, launches: 0, stable: 0, bestOrbit: 0 }; },
  galaxySlotDefaults(i) { return { name: 'Система ' + (i + 1), objects: [], links: [], time: 'day', created: false, plays: 0, systems: 0, nextId: 1, system: this.orbitalSystemDefaults() }; },
  galaxyDefaults() { return { active: 0, slots: [0, 1, 2].map(i => this.galaxySlotDefaults(i)), created: 0 }; },
  machineSlotDefaults(i) { return { name: 'Ракета ' + (i + 1), parts: [], links: [], created: false, plays: 0, bestChain: 0, nextId: 1, design: this.rocketDesignDefaults(), flights: 0, successes: 0, bestAltitude: 0 }; },
  workshopDefaults() { return { active: 0, slots: [0, 1, 2].map(i => this.machineSlotDefaults(i)), created: 0 }; },
  theaterSlotDefaults(i) { return { name: 'Спектакль ' + (i + 1), backdrop: 'space', actors: [], lights: [], rigs: [], created: false, plays: 0, shows: 0, nextId: 1 }; },
  theaterDefaults() { return { active: 0, slots: [0, 1, 2].map(i => this.theaterSlotDefaults(i)), created: 0 }; },
  normalizeExpeditions(raw) {
    const d = this.expeditionDefaults(), src = raw && typeof raw === 'object' ? raw : {}, ids = ['nyam','water','robo','fire','wind','ice','rainbow','jungle','flower','sand','shroom','night'];
    d.selected = ids.includes(src.selected) ? src.selected : 'nyam';
    d.completed = Array.from(new Set((Array.isArray(src.completed) ? src.completed : []).filter(id => ids.includes(id))));
    d.rewards = Array.from(new Set((Array.isArray(src.rewards) ? src.rewards : []).filter(id => ids.includes(id))));
    const allowed = { engine:['solid','liquid','vacuum','star'], tank:['small','large','giant'], hull:['standard','heavy','light','rainbow'], capsule:['crew','garden','lantern'], special:['fins','shield'] };
    for (const kind of Object.keys(allowed)) {
      const input = src.unlocked && Array.isArray(src.unlocked[kind]) ? src.unlocked[kind] : d.unlocked[kind];
      d.unlocked[kind] = Array.from(new Set([...d.unlocked[kind], ...input.filter(v => allowed[kind].includes(v))]));
      const value = src.design && src.design[kind];
      d.design[kind] = d.unlocked[kind].includes(value) ? value : null;
    }
    if (src.run && ids.includes(src.run.id)) d.run = { id:src.run.id, stage:Math.max(0,Math.min(2,Math.floor(Number(src.run.stage)||0))) };
    d.flights = Math.max(0,Math.min(1000000,Math.floor(Number(src.flights)||0)));
    d.legacyMigrated = src.legacyMigrated === true;
    return d;
  },
  normalizeConstellation(raw) {
    const d = Object.assign(this.constellationDefaults(), raw || {}), base = this.constellationDefaults();
    d.seen = d.seen === true || d.completed === true; d.completed = d.completed === true;
    if (!['Созвездие друзей', 'Драконья радуга', 'Звёздное сердце', 'Облачное чудо'].includes(d.name)) d.name = base.name;
    if (!['heart', 'crown', 'spiral'].includes(d.shape)) d.shape = 'heart';
    const input = Array.isArray(d.stars) ? d.stars : [];
    d.stars = base.stars.map((fallback, i) => {
      const o = input[i] || fallback, x = Number(o.x), y = Number(o.y);
      return { x: Number.isFinite(x) ? Math.max(360, Math.min(920, x)) : fallback.x, y: Number.isFinite(y) ? Math.max(145, Math.min(510, y)) : fallback.y, color: base.stars[i].color };
    });
    d.celebrations = Math.max(0, Math.min(1000000, Math.floor(Number(d.celebrations) || 0)));
    return d;
  },
  normalizeRocketDesign(raw) {
    const src = raw && raw.parts && typeof raw.parts === 'object' ? raw.parts : {}, parts = {};
    const values = { engine: ['solid','liquid','vacuum'], tank: ['small','medium','large'], hull: ['light','standard','heavy'] };
    for (let s = 1; s <= 3; s++) for (const kind of ['engine','tank','hull']) {
      const key = 's' + s + kind, value = src[key]; if (values[kind].includes(value)) parts[key] = value;
    }
    if (src.s1aux === 'fins') parts.s1aux = 'fins';
    if (src.s2aux === 'separator') parts.s2aux = 'separator';
    if (src.s3aux === 'separator') parts.s3aux = 'separator';
    if (['crew','probe'].includes(src.capsule)) parts.capsule = src.capsule;
    if (['basic','precision'].includes(src.guidance)) parts.guidance = src.guidance;
    if (src.shield === 'standard') parts.shield = 'standard';
    if (src.parachute === 'standard') parts.parachute = 'standard';
    const extras = [], used = new Set();
    (Array.isArray(raw && raw.extras) ? raw.extras : []).slice(0, 6).forEach((o, i) => {
      if (!o || !['anvil','balloon','duck'].includes(o.kind)) return;
      let id = Math.floor(Number(o.id));
      if (!Number.isFinite(id) || id < 1 || used.has(id)) id = i + 1;
      while (used.has(id)) id++;
      used.add(id);
      extras.push({ id, kind:o.kind, stage:Math.max(1,Math.min(3,Math.floor(Number(o.stage)||1))), side:Number(o.side)<0?-1:1 });
    });
    const nextExtra = Math.max(1, ...extras.map(o => o.id + 1));
    return { parts, extras, nextExtra };
  },
  normalizeOrbitalSystem(raw) {
    const d = Object.assign(this.orbitalSystemDefaults(), raw || {}), allowed = ['star','rocky','gas','moon','blackhole','belt'], used = new Set();
    d.bodies = (Array.isArray(d.bodies) ? d.bodies : []).slice(0, 24).map((o, i) => {
      if (!o || !allowed.includes(o.kind)) return null;
      let id = Math.floor(Number(o.id)); if (!Number.isFinite(id) || id < 1 || used.has(id)) id = i + 1; while (used.has(id)) id++;
      const x = Number(o.x), y = Number(o.y); if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
      used.add(id);
      const out = { id, kind:o.kind, x:Math.max(90,Math.min(1190,x)), y:Math.max(145,Math.min(565,y)), orbit: [0.55,1,1.45].includes(Number(o.orbit)) ? Number(o.orbit) : 1, water:o.water === true, atmosphere:o.atmosphere === true, variant:Math.max(0,Math.min(5,Math.floor(Number(o.variant)||0))), hostId:Math.max(0,Math.floor(Number(o.hostId)||0)) };
      if (o.kind === 'belt') out.radius = Math.max(90,Math.min(400,Number(o.radius)||170));
      return out;
    }).filter(Boolean);
    const ids = new Set(d.bodies.map(o => o.id));
    for (const o of d.bodies) if (!ids.has(o.hostId) || o.hostId === o.id) o.hostId = 0;
    d.nextId = Math.max(1, ...d.bodies.map(o => o.id + 1));
    for (const k of ['launches','stable']) d[k] = Math.max(0,Math.min(1000000,Math.floor(Number(d[k])||0)));
    d.bestOrbit = Math.max(0,Math.min(1000000,Number(d.bestOrbit)||0)); return d;
  },
  normalizeGalaxy(raw) {
    const root = Object.assign(this.galaxyDefaults(), raw || {});
    root.active = Math.max(0, Math.min(2, Math.floor(Number(root.active) || 0)));
    const oldSlots = Array.isArray(root.slots) ? root.slots : [];
    root.slots = [0, 1, 2].map(slotIndex => {
      const d = Object.assign(this.galaxySlotDefaults(slotIndex), oldSlots[slotIndex] || {});
      d.name = 'Система ' + (slotIndex + 1); d.time = ['morning', 'day', 'night'].includes(d.time) ? d.time : 'day';
      d.created = d.created === true; d.plays = Math.max(0, Math.min(1000000, Math.floor(Number(d.plays) || 0)));
      d.systems = Math.max(0, Math.min(1000000, Math.floor(Number(d.systems) || 0)));
      const allowed = ['island','house','flower','gear','lamp','cloud','echo','star'], used = new Set(), counts = {};
      const objects = (Array.isArray(d.objects) ? d.objects : []).slice(0, 60).map((o, i) => {
        if (!o || !allowed.includes(o.kind)) return null;
        const max = o.kind === 'island' ? 12 : o.kind === 'cloud' ? 8 : 16;
        if ((counts[o.kind] || 0) >= max) return null;
        let id = Math.floor(Number(o.id)); if (!Number.isFinite(id) || id < 1 || used.has(id)) id = i + 1;
        while (used.has(id)) id++;
        const x = Number(o.x), y = Number(o.y); if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
        used.add(id); counts[o.kind] = (counts[o.kind] || 0) + 1;
        const minY = o.kind === 'island' ? 285 : 135, maxY = o.kind === 'island' ? 535 : o.kind === 'star' || o.kind === 'cloud' ? 365 : 555;
        return { id, kind: o.kind, x: Math.max(85, Math.min(1195, x)), y: Math.max(minY, Math.min(maxY, y)), variant: Math.max(0, Math.min(5, Math.floor(Number(o.variant) || 0))), phase: Number.isFinite(Number(o.phase)) ? Number(o.phase) : i * 0.73 };
      }).filter(Boolean);
      const ids = new Set(objects.filter(o => o.kind === 'island').map(o => o.id)), linkKeys = new Set();
      d.links = (Array.isArray(d.links) ? d.links : []).slice(0, 36).filter(l => {
        if (!l || !['bridge','thread'].includes(l.kind) || !ids.has(Number(l.a)) || !ids.has(Number(l.b)) || Number(l.a) === Number(l.b)) return false;
        const key = [Number(l.a), Number(l.b)].sort((a,b) => a-b).join(':') + ':' + l.kind;
        if (linkKeys.has(key)) return false; linkKeys.add(key); l.a = Number(l.a); l.b = Number(l.b); l.kind = l.kind === 'thread' ? 'thread' : 'bridge'; return true;
      });
      d.objects = objects; d.nextId = Math.max(1, ...objects.map(o => o.id + 1)); if (objects.length || d.links.length) d.created = true;
      d.system = this.normalizeOrbitalSystem(d.system); if (d.system.bodies.length) d.created = true;
      return d;
    });
    root.created = Math.max(0, Math.min(1000000, Math.floor(Number(root.created) || 0)));
    return root;
  },
  normalizeWorkshop(raw) {
    const root = Object.assign(this.workshopDefaults(), raw || {}); root.active = Math.max(0, Math.min(2, Math.floor(Number(root.active) || 0)));
    const slots = Array.isArray(root.slots) ? root.slots : [], allowed = ['gear','domino','spring','fan','bell','rocket','lamp','balloon'];
    root.slots = [0,1,2].map(slotIndex => {
      const d = Object.assign(this.machineSlotDefaults(slotIndex), slots[slotIndex] || {}); d.name = 'Ракета ' + (slotIndex + 1);
      d.created = d.created === true; d.plays = Math.max(0, Math.min(1000000, Math.floor(Number(d.plays) || 0))); d.bestChain = Math.max(0, Math.min(40, Math.floor(Number(d.bestChain) || 0)));
      const used = new Set(), counts = {};
      d.parts = (Array.isArray(d.parts) ? d.parts : []).slice(0,40).map((o,i) => {
        if (!o || !allowed.includes(o.kind) || (counts[o.kind] || 0) >= 10) return null;
        let id = Math.floor(Number(o.id)); if (!Number.isFinite(id) || id < 1 || used.has(id)) id = i + 1; while (used.has(id)) id++;
        const x = Number(o.x), y = Number(o.y); if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
        used.add(id); counts[o.kind] = (counts[o.kind] || 0) + 1;
        return { id, kind:o.kind, x:Math.max(175,Math.min(1125,x)), y:Math.max(155,Math.min(550,y)), variant:Math.max(0,Math.min(5,Math.floor(Number(o.variant)||0))), phase:Number.isFinite(Number(o.phase))?Number(o.phase):i*0.73 };
      }).filter(Boolean);
      const keys = new Set(), outgoing = {};
      d.links = (Array.isArray(d.links) ? d.links : []).slice(0,64).filter(l => {
        if (!l) return false; const a = Math.floor(Number(l.a)), b = Math.floor(Number(l.b));
        if (!(a === 0 || used.has(a)) || !used.has(b) || a === b || (outgoing[a] || 0) >= 3) return false;
        const key = a + ':' + b; if (keys.has(key)) return false; keys.add(key); outgoing[a] = (outgoing[a] || 0) + 1; l.a = a; l.b = b; return true;
      });
      d.nextId = Math.max(1,...d.parts.map(o=>o.id+1)); if (d.parts.length || d.links.length) d.created = true;
      d.design = this.normalizeRocketDesign(d.design); d.flights = Math.max(0,Math.min(1000000,Math.floor(Number(d.flights)||0)));
      d.successes = Math.max(0,Math.min(1000000,Math.floor(Number(d.successes)||0))); d.bestAltitude = Math.max(0,Math.min(1000000,Number(d.bestAltitude)||0));
      if (Object.keys(d.design.parts).length || d.design.extras.length) d.created = true;
      return d;
    });
    root.created = Math.max(0,Math.min(1000000,Math.floor(Number(root.created)||0))); return root;
  },
  normalizeTheater(raw) {
    const root = Object.assign(this.theaterDefaults(), raw || {}); root.active = Math.max(0,Math.min(2,Math.floor(Number(root.active)||0)));
    const slots = Array.isArray(root.slots) ? root.slots : [], kinds = ['topotuniya','lentosvetiya','mertsaniya','chasoviya','puhoviya','ehoniya','luchik','kosmik'], colors = ['#ffd23f','#7ee8ff','#ff9ad5','#41d982','#b07cff','#ff9a3c'];
    root.slots = [0,1,2].map(slotIndex => {
      const d = Object.assign(this.theaterSlotDefaults(slotIndex), slots[slotIndex] || {}); d.name = 'Спектакль ' + (slotIndex + 1); if (!['space','forest','ocean'].includes(d.backdrop)) d.backdrop = 'space';
      d.created = d.created === true; d.plays = Math.max(0,Math.min(1000000,Math.floor(Number(d.plays)||0))); d.shows = Math.max(0,Math.min(1000000,Math.floor(Number(d.shows)||0)));
      const used = new Set(); let auto = 1;
      const point = (p,fallbackX,fallbackY) => { const x=Number(p&&p.x),y=Number(p&&p.y);return {x:Number.isFinite(x)?Math.max(175,Math.min(1125,x)):fallbackX,y:Number.isFinite(y)?Math.max(185,Math.min(535,y)):fallbackY}; };
      d.actors = (Array.isArray(d.actors)?d.actors:[]).slice(0,10).map((o,i) => {
        if (!o || !kinds.includes(o.kind)) return null; let id=Math.floor(Number(o.id));if(!Number.isFinite(id)||id<1||used.has(id))id=auto++;while(used.has(id))id=auto++;used.add(id);
        const pos=point(o,300+i*65,450),path=(Array.isArray(o.path)?o.path:[]).slice(0,24).map((p,j)=>point(p,pos.x,pos.y));
        return {id,kind:o.kind,x:pos.x,y:pos.y,path,variant:Math.max(0,Math.min(5,Math.floor(Number(o.variant)||0))),phase:Number.isFinite(Number(o.phase))?Number(o.phase):i*0.73};
      }).filter(Boolean);
      d.lights = (Array.isArray(d.lights)?d.lights:[]).slice(0,5).map((o,i) => {
        if(!o)return null;let id=Math.floor(Number(o.id));if(!Number.isFinite(id)||id<1||used.has(id))id=auto++;while(used.has(id))id=auto++;used.add(id);const pos=point(o,300+i*140,350);
        return {id,x:pos.x,y:pos.y,color:colors.includes(o.color)?o.color:colors[i%6],phase:Number.isFinite(Number(o.phase))?Number(o.phase):i*0.9};
      }).filter(Boolean);
      d.rigs = (Array.isArray(d.rigs)?d.rigs:[]).slice(0,12).map((o,i) => {
        if(!o||!['platform','lift','speaker','motor'].includes(o.kind))return null;let id=Math.floor(Number(o.id));if(!Number.isFinite(id)||id<1||used.has(id))id=auto++;while(used.has(id))id=auto++;used.add(id);const pos=point(o,280+i*90,510);
        return{id,kind:o.kind,x:pos.x,y:pos.y,variant:Math.max(0,Math.min(5,Math.floor(Number(o.variant)||0)))};
      }).filter(Boolean);
      d.nextId=Math.max(1,...[...d.actors,...d.lights,...d.rigs].map(o=>o.id+1));if(d.actors.length||d.lights.length||d.rigs.length)d.created=true;return d;
    });
    root.created=Math.max(0,Math.min(1000000,Math.floor(Number(root.created)||0)));return root;
  },
  newYearDefaults() { return { stage: 0, sparks: 0, decor: 0, shards: { beacon: false, mirror: false, garden: false }, gift: '', complete: false, rewards: false, secret: false, converted: false, visited: false }; },
  villainDefaults() { return { taken: [], keys: 0, ch: 0, wins: 0, next: 3, rescues: 0, friend: false, friend2: false, villain: 'snake', hides: null, seen: [] }; },
  defaults() {
    return {
      v: 4, planet: 'nyam', planets: {}, unlocked: ['nyam'], buddy: 'dark', villain: this.villainDefaults(), thief: this.thiefDefaults(), mirror: this.mirrorDefaults(), storm: this.stormDefaults(), wanderer: this.wandererDefaults(), stellar: this.stellarDefaults(), invisible: this.invisibleDefaults(), malyandria: this.malyandriaDefaults(), mermaid: this.mermaidDefaults(), kostraniya: this.kostraniyaDefaults(), homeland: this.homelandDefaults(), starfrontier: this.starfrontierDefaults(), alliances: this.alliancesDefaults(), constellation: this.constellationDefaults(), expeditions: this.expeditionDefaults(), galaxy: this.galaxyDefaults(), workshop: this.workshopDefaults(), theater: this.theaterDefaults(), lairGames: [], garden: this.gardenDefaults(), beaconV2: true,
      music: true, voice: true, introSeen: false, diff: 4, breakMin: 0, playSec: 0, restUntil: 0,
      stats: {}, ach: {}, newAch: [],
    };
  },
  load() {
    let d = {};
    try { d = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { d = {}; }
    const legacyStoryBeacons = d.beaconV2 !== true;
    if (d.v === 3) { d.v = 4; d.unlocked = ['nyam']; d.planet = 'nyam'; if (d.planets && d.planets.nyam) d.planets.nyam.earned = d.planets.nyam.treats || 0; }
    else if (d.v !== 4) d = this.migrate(d);
    this.data = Object.assign(this.defaults(), d);
    for (const p of PLANETS) this.data.planets[p.id] = Object.assign(this.planetDefaults(), this.data.planets[p.id] || {});
    this.data.planets[SECRET_PLANET.id] = Object.assign(this.planetDefaults(), this.data.planets[SECRET_PLANET.id] || {});
    this.data.planets[STORM_PLANET.id] = Object.assign(this.planetDefaults(), this.data.planets[STORM_PLANET.id] || {});
    this.data.planets[WANDERER_PLANET.id] = Object.assign(this.planetDefaults(), this.data.planets[WANDERER_PLANET.id] || {});
    this.data.planets[STELLAR_PLANET.id] = Object.assign(this.planetDefaults(), this.data.planets[STELLAR_PLANET.id] || {});
    this.data.planets[INVISIBLE_PLANET.id] = Object.assign(this.planetDefaults(), this.data.planets[INVISIBLE_PLANET.id] || {});
    this.data.planets[MALYANDRIA_PLANET.id] = Object.assign(this.planetDefaults(), this.data.planets[MALYANDRIA_PLANET.id] || {});
    this.data.planets[MERMAID_PLANET.id] = Object.assign(this.planetDefaults(), this.data.planets[MERMAID_PLANET.id] || {});
    this.data.planets[KOSTRANIYA_PLANET.id] = Object.assign(this.planetDefaults(), this.data.planets[KOSTRANIYA_PLANET.id] || {});
    this.data.planets[HOMELAND_PLANET.id] = Object.assign(this.planetDefaults(), this.data.planets[HOMELAND_PLANET.id] || {});
    for (const p of STARFRONTIER_PLANETS) this.data.planets[p.id] = Object.assign(this.planetDefaults(), this.data.planets[p.id] || {});
    this.data.mirror = Object.assign(this.mirrorDefaults(), this.data.mirror || {});
    this.data.storm = Object.assign(this.stormDefaults(), this.data.storm || {});
    this.data.wanderer = Object.assign(this.wandererDefaults(), this.data.wanderer || {});
    this.data.stellar = Object.assign(this.stellarDefaults(), this.data.stellar || {});
    this.data.stellar.parts = Math.max(0, Math.min(20, Math.floor(Number(this.data.stellar.parts) || 0)));
    this.data.invisible = Object.assign(this.invisibleDefaults(), this.data.invisible || {});
    this.data.invisible.chapter = Math.max(0, Math.min(4, Math.floor(Number(this.data.invisible.chapter) || 0)));
    if (!['', 'star', 'rocket', 'kosmik'].includes(this.data.invisible.nextHide)) this.data.invisible.nextHide = '';
    this.data.malyandria = Object.assign(this.malyandriaDefaults(), this.data.malyandria || {});
    this.data.malyandria.chapter = Math.max(0, Math.min(4, Math.floor(Number(this.data.malyandria.chapter) || 0)));
    if (!['Маляндрия', 'Рисундрия', 'Чудография'].includes(this.data.malyandria.worldName)) this.data.malyandria.worldName = 'Маляндрия';
    MALYANDRIA_PLANET.name = this.data.malyandria.worldName;
    this.data.mermaid = Object.assign(this.mermaidDefaults(), this.data.mermaid || {});
    this.data.mermaid.chapter = Math.max(0, Math.min(4, Math.floor(Number(this.data.mermaid.chapter) || 0)));
    if (!['', 'star', 'moon', 'fish'].includes(this.data.mermaid.gift)) this.data.mermaid.gift = '';
    this.data.kostraniya = Object.assign(this.kostraniyaDefaults(), this.data.kostraniya || {});
    this.data.kostraniya.chapter = Math.max(0, Math.min(4, Math.floor(Number(this.data.kostraniya.chapter) || 0)));
    this.data.kostraniya.gardens = Math.max(0, Math.min(7, Math.floor(Number(this.data.kostraniya.gardens) || 0)));
    this.data.homeland = Object.assign(this.homelandDefaults(), this.data.homeland || {});
    this.data.homeland.chapter = Math.max(0, Math.min(4, Math.floor(Number(this.data.homeland.chapter) || 0)));
    this.data.homeland.gathered = Array.from(new Set((Array.isArray(this.data.homeland.gathered) ? this.data.homeland.gathered : []).filter(id => !!DRAGON_BY_ID[id])));
    this.data.homeland.photo = this.data.homeland.photo === true;
    this.data.starfrontier = Object.assign(this.starfrontierDefaults(), this.data.starfrontier || {});
    if (this.data.starfrontier.beyondOpen) this.data.starfrontier.open = true;
    for (const p of STARFRONTIER_PLANETS) {
      const w = this.data.starfrontier[p.id] = Object.assign(this.frontierWorldDefaults(), this.data.starfrontier[p.id] || {});
      w.chapter = Math.max(0, Math.min(4, Math.floor(Number(w.chapter) || 0)));
      const waveOpen = p.wave === 2 ? this.data.starfrontier.beyondOpen : this.data.starfrontier.open;
      if (waveOpen) w.open = true;
      if (w.finale) Object.assign(w, { open: true, met: true, friend: true, pending: false, stage: 'done', chapter: 4 });
    }
    this.data.alliances = Object.assign(this.alliancesDefaults(), this.data.alliances || {});
    this.data.alliances.completed = Array.from(new Set((Array.isArray(this.data.alliances.completed) ? this.data.alliances.completed : []).filter(k => {
      const ids = String(k).split('+'); return ids.length === 2 && ids[0] !== ids[1] && ids.every(id => !!DRAGON_BY_ID[id]);
    })));
    this.data.alliances.plays = Math.max(0, Math.floor(Number(this.data.alliances.plays) || 0));
    this.data.newyear = Object.assign(this.newYearDefaults(), this.data.newyear || {});
    this.data.newyear.shards = Object.assign({ beacon: false, mirror: false, garden: false }, this.data.newyear.shards || {});
    this.data.garden = Object.assign(this.gardenDefaults(), this.data.garden || {});
    const gardenItems = (items, kind, max) => (Array.isArray(items) ? items : []).slice(0, max).map((o, i) => {
      if (!o || !Number.isFinite(Number(o.x)) || !Number.isFinite(Number(o.y))) return null;
      const star = kind === 'star';
      return {
        x: Math.max(110, Math.min(1170, Number(o.x))),
        y: Math.max(star ? 125 : 385, Math.min(star ? 360 : 585, Number(o.y))),
        color: /^#[0-9a-f]{6}$/i.test(o.color || '') ? o.color : (star ? '#fff3a0' : ['#ff7eb6', '#7ee8ff', '#ffd23f', '#b07cff'][i % 4]),
        size: Math.max(0.7, Math.min(1.4, Number(o.size) || 1)),
        phase: Number(o.phase) || i * 0.73,
      };
    }).filter(Boolean);
    this.data.garden.flowers = gardenItems(this.data.garden.flowers, 'flower', 60);
    this.data.garden.stars = gardenItems(this.data.garden.stars, 'star', 40);
    this.data.garden.created = Math.max(0, Math.min(1000000, Math.floor(Number(this.data.garden.created) || 0)));
    this.data.constellation = this.normalizeConstellation(this.data.constellation);
    this.data.expeditions = this.normalizeExpeditions(this.data.expeditions);
    this.data.galaxy = this.normalizeGalaxy(this.data.galaxy);
    this.data.workshop = this.normalizeWorkshop(this.data.workshop);
    this.data.theater = this.normalizeTheater(this.data.theater);
    // До новой цели маяк включался самим финалом. Такие старые маяки не гасим.
    if (legacyStoryBeacons) {
      const st = this.data.stats || {};
      const legacyDone = (block, id, statKey) => block.finale || block.stage === 'done' || (st[statKey] || 0) > 0 || PS(id).beacon;
      // Как и прежнее восстановление, завершённый поздний эпизод доказывает финалы всех предыдущих.
      const nDone = legacyDone(this.data.invisible, INVISIBLE_PLANET.id, 'invisibleDone');
      const zDone = legacyDone(this.data.stellar, STELLAR_PLANET.id, 'stellarDone') || nDone;
      const wDone = legacyDone(this.data.wanderer, WANDERER_PLANET.id, 'wandererDone') || zDone;
      const sDone = legacyDone(this.data.storm, STORM_PLANET.id, 'stormDone') || wDone;
      const mDone = legacyDone(this.data.mirror, SECRET_PLANET.id, 'mirrorDone') || sDone;
      if (mDone) PS(SECRET_PLANET.id).beacon = true;
      if (sDone) PS(STORM_PLANET.id).beacon = true;
      if (wDone) PS(WANDERER_PLANET.id).beacon = true;
      if (zDone) PS(STELLAR_PLANET.id).beacon = true;
    }
    this.data.beaconV2 = true;
    this.data.lairGames = Array.isArray(this.data.lairGames) ? this.data.lairGames.filter(k => ['shipunSnake', 'shipunCatch', 'shipunKeys'].includes(k)) : [];
    // Победы в удалённых музыкальных повторениях переносим в новые механики.
    for (const id in this.data.planets) {
      const games = this.data.planets[id].games || {};
      if (games.simon != null) { games.crystal = Math.max(games.crystal || 0, games.simon); delete games.simon; }
      if (games.mirrormelody != null) { games.mirrorprism = Math.max(games.mirrorprism || 0, games.mirrormelody); delete games.mirrormelody; }
      if (games.bloommelody != null) { games.bloomdew = Math.max(games.bloomdew || 0, games.bloommelody); delete games.bloommelody; }
      this.data.planets[id].games = games;
    }
    this.reconcileProgress();
    if (this.data.mirror.open && !this.data.unlocked.includes(SECRET_PLANET.id)) this.data.unlocked.push(SECRET_PLANET.id);
    if (this.data.storm.open && !this.data.unlocked.includes(STORM_PLANET.id)) this.data.unlocked.push(STORM_PLANET.id);
    if (this.data.wanderer.open && !this.data.unlocked.includes(WANDERER_PLANET.id)) this.data.unlocked.push(WANDERER_PLANET.id);
    if (this.data.stellar.launched && !this.data.unlocked.includes(STELLAR_PLANET.id)) this.data.unlocked.push(STELLAR_PLANET.id);
    if (this.data.invisible.open && !this.data.unlocked.includes(INVISIBLE_PLANET.id)) this.data.unlocked.push(INVISIBLE_PLANET.id);
    if (this.data.malyandria.open && !this.data.unlocked.includes(MALYANDRIA_PLANET.id)) this.data.unlocked.push(MALYANDRIA_PLANET.id);
    if (this.data.mermaid.open && !this.data.unlocked.includes(MERMAID_PLANET.id)) this.data.unlocked.push(MERMAID_PLANET.id);
    if (this.data.kostraniya.open && !this.data.unlocked.includes(KOSTRANIYA_PLANET.id)) this.data.unlocked.push(KOSTRANIYA_PLANET.id);
    if (this.data.homeland.open && !this.data.unlocked.includes(HOMELAND_PLANET.id)) this.data.unlocked.push(HOMELAND_PLANET.id);
    for (const p of STARFRONTIER_PLANETS) {
      const waveOpen = p.wave === 2 ? this.data.starfrontier.beyondOpen : this.data.starfrontier.open;
      if (!waveOpen) continue;
      this.data.starfrontier[p.id].open = true;
      if (!this.data.unlocked.includes(p.id)) this.data.unlocked.push(p.id);
    }
    if (!PLANET_BY_ID[this.data.planet] || !this.data.unlocked.includes(this.data.planet)) this.data.planet = 'nyam';
    this.data.villain = Object.assign(this.villainDefaults(), this.data.villain || {});
    this.data.thief = Object.assign(this.thiefDefaults(), this.data.thief || {});
    { const v = this.data.villain; if (v.hides == null) v.hides = Math.max(0, v.rescues - (v.friend ? 7 : v.rescues)); }
    if (!DRAGON_BY_ID[this.data.buddy]) this.data.buddy = 'dark';
  },
  // Старые сохранения (с планетами и ростом): переносим вкусняшки, настройки и статистику, сюжет начинается заново
  migrate(o) {
    if (!o || !Object.keys(o).length) return {};
    const d = this.defaults();
    d.music = o.music !== false; d.voice = o.voice !== false; d.introSeen = false;
    d.diff = o.diff || 4; d.breakMin = o.breakMin || 0; d.stats = o.stats || {};
    let treats = 5;
    if (o.planets) { treats = 0; for (const k in o.planets) treats += (o.planets[k] && o.planets[k].treats) || 0; }
    else if (o.treats) treats = o.treats;
    d.planets.nyam = Object.assign(this.planetDefaults(), { treats: Math.max(5, treats), games: (o.planets && o.planets.nyam && o.planets.nyam.games) || {} });
    return d;
  },
  // Восстанавливаем завершённые эпизоды по всем независимым следам сохранения.
  // Это нужно при частично записанном старом прогрессе; незавершённые истории не пропускаются.
  reconcileProgress() {
    const d = this.data, st = d.stats || (d.stats = {});
    const m = d.mirror, s = d.storm, w = d.wanderer, z = d.stellar, n = d.invisible, a = d.malyandria, p = d.mermaid, k = d.kostraniya, h = d.homeland;
    const hDone = h.finale || h.stage === 'done' || (st.homelandDone || 0) > 0 || PS(HOMELAND_PLANET.id).beacon;
    const kDone = k.finale || k.stage === 'done' || (st.kostraniyaDone || 0) > 0 || PS(KOSTRANIYA_PLANET.id).beacon || hDone;
    const pDone = p.finale || p.stage === 'done' || (st.mermaidDone || 0) > 0 || PS(MERMAID_PLANET.id).beacon || kDone;
    const aDone = a.finale || a.stage === 'done' || (st.malyandriaDone || 0) > 0 || PS(MALYANDRIA_PLANET.id).beacon || pDone;
    const nDone = n.finale || n.stage === 'done' || (st.invisibleDone || 0) > 0 || PS(INVISIBLE_PLANET.id).beacon || aDone;
    const zDone = z.finale || z.stage === 'done' || (st.stellarDone || 0) > 0 || PS(STELLAR_PLANET.id).beacon || nDone;
    const wDone = w.finale || w.stage === 'done' || (st.wandererDone || 0) > 0 || PS(WANDERER_PLANET.id).beacon || zDone;
    const sDone = s.finale || s.stage === 'done' || (st.stormDone || 0) > 0 || PS(STORM_PLANET.id).beacon || wDone;
    const mDone = m.finale || m.stage === 'done' || (st.mirrorDone || 0) > 0 || PS(SECRET_PLANET.id).beacon || sDone;
    if (mDone) {
      Object.assign(m, { open: true, finale: true, stage: 'done', chapter: Math.max(5, m.chapter || 0) });
      st.mirrorOpen = Math.max(1, st.mirrorOpen || 0); st.mirrorDone = Math.max(1, st.mirrorDone || 0);
    }
    if (sDone) {
      Object.assign(s, { open: true, met: true, finale: true, friend: true, pending: false, stage: 'done', chapter: Math.max(5, s.chapter || 0), battles: Math.max(3, s.battles || 0) });
      st.stormOpen = Math.max(1, st.stormOpen || 0); st.stormDone = Math.max(1, st.stormDone || 0);
    }
    if (wDone) {
      Object.assign(w, { open: true, met: true, finale: true, pending: false, stage: 'done', chapter: Math.max(4, w.chapter || 0) });
      st.wandererOpen = Math.max(1, st.wandererOpen || 0); st.wandererDone = Math.max(1, st.wandererDone || 0);
    }
    if (zDone) {
      Object.assign(z, { open: true, parts: 20, built: true, launched: true, met: true, finale: true, pending: false, stage: 'done', chapter: Math.max(4, z.chapter || 0) });
      st.stellarOpen = Math.max(1, st.stellarOpen || 0); st.stellarLaunch = Math.max(1, st.stellarLaunch || 0); st.stellarDone = Math.max(1, st.stellarDone || 0);
    }
    if (nDone) {
      Object.assign(n, { open: true, met: true, finale: true, pending: false, stage: 'done', chapter: 4 });
      st.invisibleOpen = Math.max(1, st.invisibleOpen || 0); st.invisibleDone = Math.max(1, st.invisibleDone || 0);
    }
    if (aDone) {
      Object.assign(a, { open: true, met: true, finale: true, pending: false, stage: 'done', chapter: 4 });
      st.malyandriaOpen = Math.max(1, st.malyandriaOpen || 0); st.malyandriaDone = Math.max(1, st.malyandriaDone || 0);
    }
    if (pDone) {
      Object.assign(p, { open: true, met: true, finale: true, friend: true, pending: false, stage: 'done', chapter: 4, gift: p.gift || 'star' });
      st.mermaidOpen = Math.max(1, st.mermaidOpen || 0); st.mermaidDone = Math.max(1, st.mermaidDone || 0);
    }
    if (kDone) {
      Object.assign(k, { open: true, met: true, finale: true, friend: true, pending: false, stage: 'done', chapter: 4 });
      st.kostraniyaOpen = Math.max(1, st.kostraniyaOpen || 0); st.kostraniyaDone = Math.max(1, st.kostraniyaDone || 0);
    }
    if (hDone) {
      Object.assign(h, { open: true, met: true, finale: true, friend: true, pending: false, stage: 'done', chapter: 4, photo: true });
      st.homelandOpen = Math.max(1, st.homelandOpen || 0); st.homelandDone = Math.max(1, st.homelandDone || 0);
    }
    for (const p of STARFRONTIER_PLANETS) {
      const w = d.starfrontier[p.id], doneKey = p.frontier + 'Done', openKey = p.frontier + 'Open';
      const wDone = w.finale || w.stage === 'done' || (st[doneKey] || 0) > 0 || PS(p.id).beacon;
      if (wDone) {
        if (p.wave === 2) d.starfrontier.beyondOpen = true;
        else d.starfrontier.open = true;
        Object.assign(w, { open: true, met: true, finale: true, friend: true, pending: false, stage: 'done', chapter: 4 });
        st[openKey] = Math.max(1, st[openKey] || 0); st[doneKey] = Math.max(1, st[doneKey] || 0);
      }
    }
    if (d.starfrontier.beyondOpen) d.starfrontier.open = true;
    // Открытая следующая обычная планета доказывает, что предыдущий маяк уже был зажжён.
    for (let i = 1; i < PLANETS.length; i++) if (d.unlocked.includes(PLANETS[i].id)) PS(PLANETS[i - 1].id).beacon = true;
    if (!d.unlocked.includes(PLANETS[0].id)) d.unlocked.push(PLANETS[0].id);
  },
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { } },
  addTreats(n) { const ps = PS(); ps.treats += n; if (n > 0) { ps.earned = (ps.earned || 0) + n; stat('treats', n); } this.save(); },
};

// Текущая планета, её сохранение и её драконы
function P() { return PLANET_BY_ID[S.data.planet] || PLANETS[0]; }
function PS(id) { return S.data.planets[id || S.data.planet]; }
function PD() { return dragonsOf(S.data.planet); }
function T() { return S.data.thief; }
// сколько вкусняшек нужно, чтобы зажечь маяк планеты
const BEACON_GOAL = 50;
function V() { return S.data.villain; }
function isTaken(id) { return V().taken.includes(id); }
// Дракончик-напарник в мини-играх: тот, кого гладили последним, если он не у Змея
function buddy() {
  const here = PD(), b = S.data.buddy;
  if (here.some(d => d.id === b) && !isTaken(b)) return b;
  const other = here.find(d => !isTaken(d.id)) || here[0] || DRAGONS[0];
  return other.id;
}
// Уровень сложности игры: число побед + сложность из настроек
function GL(key) { return (PS().games[key] || 0) + S.data.diff; }
function GW(key) {
  // Пещерные развлечения не выдают сюжетные ключи и не двигают главы текущей планеты.
  if (key.startsWith('shipun')) {
    if (!S.data.lairGames.includes(key)) S.data.lairGames.push(key);
    stat('wins', 1); Ach.check(); S.save();
    return;
  }
  const g = PS().games, v = V(), independent = [MERMAID_PLANET.id, KOSTRANIYA_PLANET.id, HOMELAND_PLANET.id].concat(STARFRONTIER_PLANETS.map(p => p.id)).includes(S.data.planet); g[key] = (g[key] || 0) + 1;
  // В самостоятельных поздних историях старые похищения, ключи, воришка и детали ракеты не участвуют в наградах.
  if (!independent && v.taken.length && v.keys < 3) {
    v.keys++;
    const star = v.villain === 'comet';
    if (typeof G !== 'undefined' && G.toast) setTimeout(() => G.toast((star ? 'Найдена звезда! ' : 'Найден ключ! ') + v.keys + ' из 3', star ? 'star' : 'key'), 1600);
  } else if (!independent && !v.taken.length) { v.wins++; T().wins++; }
  stat('wins', 1); S.save();
  if (!independent && typeof Stellar !== 'undefined') Stellar.awardPart(key);
  if (S.data.planet === SECRET_PLANET.id && typeof Mirror !== 'undefined') Mirror.afterWin(key);
  else if (S.data.planet === STORM_PLANET.id && typeof Storm !== 'undefined') Storm.afterWin(key);
  else if (S.data.planet === WANDERER_PLANET.id && typeof Wanderer !== 'undefined') Wanderer.afterWin(key);
  else if (S.data.planet === STELLAR_PLANET.id && typeof Stellar !== 'undefined') Stellar.afterWin(key);
  else if (S.data.planet === INVISIBLE_PLANET.id && typeof Invisible !== 'undefined') Invisible.afterWin(key);
  else if (S.data.planet === MALYANDRIA_PLANET.id && typeof Malyandria !== 'undefined') Malyandria.afterWin(key);
  else if (S.data.planet === MERMAID_PLANET.id && typeof Mermaid !== 'undefined') Mermaid.afterWin(key);
  else if (S.data.planet === KOSTRANIYA_PLANET.id && typeof Kostraniya !== 'undefined') Kostraniya.afterWin(key);
  else if (S.data.planet === HOMELAND_PLANET.id && typeof Homeland !== 'undefined') Homeland.afterWin(key);
  else if (STARFRONTIER_BY_ID[S.data.planet] && typeof Starfrontier !== 'undefined') Starfrontier.afterWin(S.data.planet, key);
}
function stat(k, n) {
  const st = S.data.stats; st[k] = (st[k] || 0) + (n == null ? 1 : n);
  if (typeof Ach !== 'undefined') Ach.check();
}
// Роста больше нет: умения выключены, игры работают в обычном режиме
function hasAbility() { return false; }

// Озвучка текста (Android TTS через мост, иначе браузерная)
const Voice = {
  // Записанный голос: web/voice/phrases.json (текст → номер), web/voice/files.json (какие файлы уже есть).
  // Фраза собирается из записанных кусочков; если хоть одного нет — говорит синтезатор речи.
  map: null, have: null, queue: [], cur: null, token: 0, miss: [],
  init() {
    fetch('voice/phrases.json').then(r => r.json()).then(m => { this.map = m; }).catch(() => { });
    fetch('voice/files.json').then(r => r.json()).then(f => { this.have = new Set(f.map(String)); }).catch(() => { this.have = new Set(); });
  },
  say(text) {
    if (!S.data.voice || !text) return;
    if (typeof Care !== 'undefined') text = Care.fill(text);
    this.stop();
    const ids = this.map && typeof VoiceNorm !== 'undefined' ? VoiceNorm.segment(text, this.map) : null;
    if (!ids) { if (this.miss.length < 200) this.miss.push(text); }
    else if (this.have && ids.every(id => this.have.has(id))) { this.queue = ids.slice(); this.playNext(++this.token); return; }
    // своё имя внутри записанной фразы: записанные кусочки + синтезатор для имени
    if (!ids && this.map && this.have && this.have.size) {
      const mix = VoiceNorm.segmentMixed(text, this.map);
      if (mix.some(p => p.id) && mix.every(p => p.tts || this.have.has(p.id)) && mix.filter(p => p.tts).length <= 2) { this.queue = mix; this.playNext(++this.token); return; }
    }
    this.tts(text);
  },
  playNext(tok) {
    if (tok !== this.token) return;
    let id = this.queue.shift();
    if (!id) { this.cur = null; return; }
    if (id.tts) { this.tts(id.tts, true); setTimeout(() => this.playNext(tok), 350 + id.tts.length * 75); return; }
    if (id.id) id = id.id;
    const a = new Audio('voice/' + id + '.mp3');
    this.cur = a;
    a.onended = () => setTimeout(() => this.playNext(tok), 40);
    a.onerror = () => this.playNext(tok);
    a.play().catch(() => { });
  },
  tts(text, keep) {
    try {
      if (window.Android && Android.speak) { Android.speak(text); return; }
      if (window.speechSynthesis) {
        if (!keep) speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ru-RU'; u.rate = 0.95; u.pitch = 1.15;
        speechSynthesis.speak(u);
      }
    } catch (e) { }
  },
  stop() {
    this.token++; this.queue = [];
    if (this.cur) { try { this.cur.pause(); } catch (e) { } this.cur = null; }
    try {
      if (window.Android && Android.stopSpeak) Android.stopSpeak();
      else if (window.speechSynthesis) speechSynthesis.cancel();
    } catch (e) { }
  },
};
Voice.init();
