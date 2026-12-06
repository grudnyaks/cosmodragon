// Персонализация драконов: имена, текстовые подстановки, наряды и альбом рисунков
'use strict';

// Готовые имена для выбора без клавиатуры
const NAME_IDEAS = ['Дракоша', 'Пушок', 'Уголёк', 'Снежок', 'Звёздочка', 'Тучка', 'Ириска', 'Мармелад', 'Черныш', 'Пломбир', 'Кексик', 'Ветерок'];
// Наряды: слот head / neck / face, цена во вкусняшках текущей планеты
const OUTFITS = [
  { id: 'party', slot: 'head', name: 'Праздничный колпак', price: 10 },
  { id: 'bow', slot: 'head', name: 'Бантик', price: 10 },
  { id: 'beanie', slot: 'head', name: 'Шапочка с помпоном', price: 15 },
  { id: 'flower', slot: 'head', name: 'Цветочек', price: 15 },
  { id: 'cap', slot: 'head', name: 'Кепка', price: 20 },
  { id: 'crown', slot: 'head', name: 'Корона', price: 40 },
  { id: 'scarf', slot: 'neck', name: 'Шарфик', price: 15 },
  { id: 'bowtie', slot: 'neck', name: 'Бабочка', price: 15 },
  { id: 'bell', slot: 'neck', name: 'Колокольчик', price: 20 },
  { id: 'medal', slot: 'neck', name: 'Медаль героя', price: 30 },
  { id: 'glasses', slot: 'face', name: 'Очки', price: 20 },
  { id: 'shades', slot: 'face', name: 'Тёмные очки', price: 25 },
  { id: 'starhat', slot: 'head', name: 'Шапка звёздного года', price: 0, event: true },
  { id: 'snowscarf', slot: 'neck', name: 'Шарф снежной искры', price: 0, event: true },
];
const OUTFIT_BY_ID = {}; OUTFITS.forEach(o => { OUTFIT_BY_ID[o.id] = o; });

const Care = {
  defaults() {
    const pets = {};
    for (const d of DRAGONS) pets[d.id] = { name: '', outfit: {} };
    return { pets, owned: [], album: [] };
  },
  data() {
    if (!S.data.care) S.data.care = this.defaults();
    const c = S.data.care, def = this.defaults();
    // Сохранения прежних версий могут содержать поля удалённой системы потребностей.
    for (const k of ['t', 'bedtime', 'sleepUntil', 'lastCall']) delete c[k];
    for (const d of DRAGONS) {
      c.pets[d.id] = Object.assign(def.pets[d.id], c.pets[d.id] || {});
      for (const k of ['food', 'clean', 'fun', 'energy']) delete c.pets[d.id][k];
    }
    if (!Array.isArray(c.owned)) c.owned = [];
    if (!Array.isArray(c.album)) c.album = [];
    return c;
  },
  pet(id) { return this.data().pets[id]; },
  // ---------- имена ----------
  name(id) { const p = this.pet(id); return (p && p.name) || DRAGON_BY_ID[id].name; },
  custom(id) { const p = this.pet(id); return !!(p && p.name && p.name !== DRAGON_BY_ID[id].name); },
  // винительный падеж: для своих имён — «дракончика Тучка»
  acc(id) { return this.custom(id) ? 'дракончика ' + this.name(id) : DRAGON_BY_ID[id].acc; },
  both(ids) {
    ids = ids || ['dark', 'light'];
    if (ids.length < 2) return this.acc(ids[0]);
    return ids.some(id => this.custom(id)) ? 'обоих дракончиков' : DRAGON_BY_ID[ids[0]].acc + ' и ' + DRAGON_BY_ID[ids[1]].acc;
  },
  // подставляем свои имена в готовые фразы (там имена в именительном падеже)
  fill(text) {
    let s = text;
    if (this.custom('dark')) s = s.replace(/Дракоша/g, this.name('dark'));
    if (this.custom('light')) s = s.replace(/Пушок/g, this.name('light'));
    return s;
  },
  setName(id, n) { this.pet(id).name = n; S.save(); },
  // ---------- наряды ----------
  owned(oid) { return this.data().owned.includes(oid); },
  buy(oid) {
    const o = OUTFIT_BY_ID[oid];
    if (this.owned(oid)) return true;
    if (PS().treats < o.price) return false;
    PS().treats -= o.price; this.data().owned.push(oid); stat('outfits'); S.save();
    return true;
  },
  wear(id, oid) {
    const o = OUTFIT_BY_ID[oid], out = this.pet(id).outfit;
    out[o.slot] = out[o.slot] === oid ? null : oid; S.save();
    return out[o.slot] === oid;
  },
  outfit(id) { return this.pet(id).outfit; },
};
