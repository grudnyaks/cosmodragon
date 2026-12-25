// Основная галактика: 12 планет. Секретное Зазеркалье хранится отдельно и не меняет условие вылупления.
'use strict';
// g(scene, icon, color, title) — игра на планете; scene — механика, title — название на этой планете
const g = (scene, icon, color, title) => ({ scene, icon, color, title });

const PLANETS = [
  { id: 'nyam', name: 'Ням-Ням', of: 'планеты Ням-Ням', mult: 1,
    sky: ['#1d1660', '#6a40c0', '#ff9ad5'], ground: ['#62d8c4', '#3fb8a9', '#2a8f8a'], mount: '#9b6fe0', mount2: '#7d55c8',
    treatName: 'вкусняшки', treatGen: 'вкусняшек', obstacle: 'meteor', critter: 'bunny', beacon: ['#ff7eb6', '#8f6cf2'],
    treats: ['cupcake', 'cookie', 'candy', 'donut', 'starpop', 'strawberry'],
    games: [g('treasure', 'map', '#ffb23a', 'Сокровища'), g('puzzle', 'puzzle', '#3fb8ff', 'Пазлы'), g('catch', 'catch', '#41d982', 'Лови вкусняшки'),
      g('memory', 'memory', '#ff9a3c', 'Найди пару'), g('bowling', 'bowling', '#8f6cf2', 'Конфетный боулинг'),
      g('cake', 'cake', '#ff9ad5', 'Торт для дракончика'), g('sling', 'sling', '#ffb23a', 'Леденцовая рогатка')],
    intro: ['Это планета Ням-Ням, здесь живут Дракоша и Пушок.'],
    beaconText: 'Маяк Ням-Ням зажёгся! Его луч показал дорогу к морской планете Аквария.' },
  { id: 'water', name: 'Аквария', of: 'планеты Аквария', mult: 1,
    sky: ['#06306b', '#1f7fd0', '#8ee8ff'], ground: ['#f3dca0', '#e3c27a', '#c99d55'], mount: '#2a9fd8', mount2: '#1c7fb8',
    treatName: 'жемчужинки', treatGen: 'жемчужинок', obstacle: 'jelly', critter: 'fish', beacon: ['#38d6ff', '#1f6fd0'],
    treats: ['pearl', 'fishjelly', 'starfish', 'shell', 'jelly', 'bubbletea'],
    games: [g('fishing', 'fishing', '#1f7fd0', 'Рыбалка'), g('pop', 'pop', '#7ee8ff', 'Пузырьки-цифры'), g('maze', 'maze', '#1f7fd0', 'Подводный лабиринт'),
      g('catch', 'catch', '#41d982', 'Поймай рыбок-мармеладок'), g('crystal', 'crystals', '#38d6c3', 'Свет китов'),
      g('dive', 'dive', '#1f7fd0', 'Ныряльщик'), g('shells', 'shells', '#ffd8a8', 'Ракушки по росту')],
    intro: ['Луч маяка привёл ракету на планету Аквария. Здесь тёплое море, песчаные острова и жемчужные конфеты.',
      'Из волн выпрыгнул водный дракончик Бульк! Он ждал тебя. Угости его жемчужинками!'],
    beaconText: 'Маяк Акварии зажёгся! Его луч осветил путь к огненной планете Вулкания.' },
  { id: 'fire', name: 'Вулкания', of: 'планеты Вулкания', mult: 1,
    sky: ['#2a0a18', '#a8261c', '#ffb347'], ground: ['#5a3a3a', '#43292e', '#2c1a20'], mount: '#7a2a28', mount2: '#5a1e22',
    treatName: 'искорки', treatGen: 'искорок', obstacle: 'lava', critter: 'sprite', beacon: ['#ffb23a', '#ff4d2d'],
    treats: ['pepper', 'lavapie', 'ember', 'spark', 'volcake', 'fireberry'],
    games: [g('bowling', 'bowling', '#ff6a1a', 'Лавовый боулинг'), g('stars', 'constellation', '#3a5ad8', 'Огненные созвездия'), g('bunny', 'bunny', '#ffb23a', 'Огоньки-прыгунки'),
      g('treasure', 'map', '#ff9a3c', 'Сундук в пепле'), g('tower', 'tower', '#c8502a', 'Каменная башня'),
      g('lava', 'lava', '#ff6a1a', 'Потуши лаву'), g('campfire', 'campfire', '#c8502a', 'Костёр и зефирки')],
    intro: ['Ракета прилетела на огненную планету Вулкания. Здесь дымятся вулканы и растут огненные перчики-карамельки.',
      'Из-за камня выглянул огненный дракончик Уголёк! Он тёплый, как печка. Угости его искорками!'],
    beaconText: 'Маяк Вулкании зажёгся! Его луч полетел к ветреной планете Эолия.' },
  { id: 'wind', name: 'Эолия', of: 'планеты Эолия', mult: 1,
    sky: ['#3a7ad8', '#8ec5ff', '#e8f6ff'], ground: ['#9be37a', '#6fc35a', '#4a9a48'], mount: '#c8e4ff', mount2: '#a6d0f5',
    treatName: 'облачка', treatGen: 'облачков', obstacle: 'storm', critter: 'bird', beacon: ['#ffffff', '#7ec0ff'],
    treats: ['cottoncandy', 'marsh', 'feather', 'balloon', 'pinwheel', 'dandelion'],
    games: [g('tower', 'tower', '#7ec0ff', 'Облачная башня'), g('pop', 'pop', '#ff7eb6', 'Воздушные шарики'), g('puzzle', 'puzzle', '#3fb8ff', 'Облачные картинки'),
      g('stars', 'constellation', '#3a5ad8', 'Созвездия ветра'), g('catch', 'catch', '#41d982', 'Лови облачка'),
      g('kite', 'kite', '#ff5e7a', 'Воздушный змей'), g('sail', 'sail', '#3fb8ff', 'Подуй на кораблик')],
    intro: ['Ракета взлетела высоко-высоко, на планету Эолия. Тут парят острова, крутятся мельницы и дует весёлый ветер.',
      'С облака спорхнул ветряной дракончик Ветерок! Он лёгкий, как пёрышко. Угости его облачками!'],
    beaconText: 'Маяк Эолии зажёгся! Его луч долетел до ледяной планеты Кристаллия.' },
  { id: 'ice', name: 'Кристаллия', of: 'планеты Кристаллия', mult: 1,
    sky: ['#0a1a4a', '#2a5aa8', '#a8e8ff'], ground: ['#f4fbff', '#d6ecfa', '#b0d4ee'], mount: '#8ec5ef', mount2: '#6aa8d8',
    treatName: 'мороженки', treatGen: 'мороженок', obstacle: 'icicle', critter: 'penguin', beacon: ['#bff5ff', '#4fb7ff'],
    treats: ['icecream', 'snowcookie', 'icecrystal', 'popsicle', 'snowball', 'frostberry'],
    games: [g('memory', 'memory', '#ff9a3c', 'Ледяные пары'), g('treasure', 'map', '#ffb23a', 'Клад подо льдом'), g('bunny', 'bunny', '#38d6c3', 'Пингвинчики'),
      g('maze', 'maze', '#4fb7ff', 'Ледяной лабиринт'), g('crystal', 'crystals', '#7ee8ff', 'Ледяной свет'),
      g('snowman', 'snowman', '#7ec0ff', 'Слепи снеговика'), g('floes', 'floes', '#38d6c3', 'Пингвин на льдинах')],
    intro: ['Брр! Ракета приземлилась на ледяной планете Кристаллия. Тут сверкают ледяные горы, а в небе танцует северное сияние.',
      'Из сугроба выкатился ледяной дракончик Снежок! Угости его мороженками.'],
    beaconText: 'Маяк Кристаллии зажёгся! Его луч стал разноцветным и показал путь к планете Радуга.' },
  { id: 'rainbow', name: 'Радуга', of: 'планеты Радуга', mult: 1,
    sky: ['#5a3ac8', '#ff8ad8', '#ffe9a8'], ground: ['#ffb3e0', '#c89bff', '#8ec5ff'], mount: '#ffd0f0', mount2: '#e0b0ff',
    treatName: 'радужинки', treatGen: 'радужинок', obstacle: 'blot', critter: 'unicorn', beacon: ['#ffffff', '#ff7eb6'],
    treats: ['swirlpop', 'rainbowstar', 'heartcandy', 'gummybear', 'rainbowjelly', 'dragee'],
    games: [g('pop', 'pop', '#7ee8ff', 'Радужные шарики'), g('memory', 'memory', '#ff9a3c', 'Радужные пары'), g('puzzle', 'puzzle', '#3fb8ff', 'Радужные пазлы'),
      g('crystal', 'crystals', '#b07cff', 'Радужные лучи'), g('bowling', 'bowling', '#ff7eb6', 'Радужный боулинг'),
      g('rainbowpaint', 'rainbowpaint', '#b07cff', 'Раскрась радугу'), g('colorjars', 'colorjars', '#ff9ad5', 'Цветные баночки')],
    intro: ['Ракета прилетела на планету Радуга. Здесь всё разноцветное: холмы, облака и даже дождик!',
      'По радуге скатился радужный дракончик Радужок! Угости его радужинками. Только говорят, тут видели странного космонавта в чёрном шлеме…'],
    beaconText: 'Маяк Радуги зажёгся! Луч показал путь в далёкие джунгли.' },
  { id: 'jungle', name: 'Джунгария', of: 'планеты Джунгария', mult: 1,
    sky: ['#0d3a2a', '#2f8a4a', '#c8f07a'], ground: ['#4caf50', '#2e8b3e', '#1e6a2e'], mount: '#2a7a4a', mount2: '#1e5a38',
    treatName: 'фрукты', treatGen: 'фруктов', obstacle: 'thorn', critter: 'monkey', beacon: ['#ffe14a', '#41d982'],
    treats: ['banana', 'mango', 'coconut', 'pineapple', 'grapes', 'watermelon'],
    games: [g('treasure', 'map', '#ffb23a', 'Клад в джунглях'), g('maze', 'maze', '#41d982', 'Тропинки джунглей'), g('catch', 'catch', '#ff9a3c', 'Лови фрукты'),
      g('bunny', 'bunny', '#a8742a', 'Обезьянки'), g('stars', 'constellation', '#3a5ad8', 'Следы зверей'),
      g('vines', 'vines', '#41d982', 'Прыжки по лианам'), g('bananas', 'bananas', '#ffd23f', 'Сколько бананов?')],
    intro: ['Ракета приземлилась в джунглях планеты Джунгария. Здесь огромные листья, лианы и сладкие фрукты.',
      'С лианы спрыгнул лесной дракончик Листик! Угости его фруктами.'],
    beaconText: 'Маяк Джунгарии зажёгся! Его луч осветил цветочную планету Цветения.' },
  { id: 'flower', name: 'Цветения', of: 'планеты Цветения', mult: 1,
    sky: ['#4a7ad8', '#9ad8ff', '#fff4c8'], ground: ['#9be37a', '#7ccf5a', '#58a840'], mount: '#c8a8ff', mount2: '#a888e8',
    treatName: 'медовые капельки', treatGen: 'медовых капелек', obstacle: 'thorn', critter: 'bird', beacon: ['#ffd23f', '#ff9ad5'],
    treats: ['honey', 'flowercandy', 'heartcandy', 'dandelion', 'honeycomb', 'strawberry'],
    games: [g('pop', 'pop', '#ffd23f', 'Пыльца-шарики'), g('catch', 'catch', '#ff9ad5', 'Лови нектар'), g('puzzle', 'puzzle', '#41d982', 'Цветочные пазлы'),
      g('memory', 'memory', '#ff9a3c', 'Цветочные пары'), g('tower', 'tower', '#ffb23a', 'Башня из ульев'),
      g('bee', 'bee', '#ffd23f', 'Пчёлка-опылитель'), g('bouquet', 'bouquet', '#ff7eb6', 'Собери букет')],
    intro: ['Ракета опустилась на планету Цветения. Тут цветы выше деревьев, жужжат пчёлки и пахнет мёдом.',
      'Из большого цветка вылетел дракончик-пчёлка Медок! Угости его медовыми капельками.'],
    beaconText: 'Маяк Цветении зажёгся! Его луч убежал за горизонт, к жаркой планете Песчания.' },
  { id: 'sand', name: 'Песчания', of: 'планеты Песчания', mult: 1,
    sky: ['#e86a3a', '#ffb06a', '#ffe8b0'], ground: ['#f0c878', '#e0a858', '#c88a40'], mount: '#e89a5a', mount2: '#d07a40',
    treatName: 'финики', treatGen: 'фиников', obstacle: 'meteor', critter: 'monkey', beacon: ['#ffe14a', '#ff7a3a'],
    treats: ['date', 'sandcake', 'cactusjelly', 'coconut', 'cookie', 'mango'],
    games: [g('treasure', 'map', '#ffb23a', 'Клад в дюнах'), g('maze', 'maze', '#c88a40', 'Пирамида-лабиринт'), g('bowling', 'bowling', '#ff7a3a', 'Песчаный боулинг'),
      g('stars', 'constellation', '#3a5ad8', 'Звёзды пустыни'), g('fishing', 'fishing', '#38d6c3', 'Рыбалка в оазисе'),
      g('dig', 'dig', '#c88a40', 'Раскопки'), g('pattern', 'pattern', '#ff7a3a', 'Узоры каравана')],
    intro: ['Жарко! Ракета приземлилась на планете Песчания. Здесь золотые дюны, пирамиды и колючие кактусы.',
      'Из-за бархана выскочил песчаный дракончик Финик! Угости его финиками.'],
    beaconText: 'Маяк Песчании зажёгся! Его луч отразился от пирамиды и показал путь в Робоград.' },
  { id: 'robo', name: 'Робоград', of: 'планеты Робоград', mult: 1,
    sky: ['#0a1a3a', '#2a4a8a', '#7ad8e8'], ground: ['#8a9ab0', '#6a7a92', '#4a5872'], mount: '#3a5a8a', mount2: '#2a4472',
    treatName: 'шестерёнки', treatGen: 'шестерёнок', obstacle: 'storm', critter: 'penguin', beacon: ['#7ee8ff', '#41d982'],
    treats: ['gearcookie', 'battery', 'boltjelly', 'icecrystal', 'popsicle', 'dragee'],
    games: [g('tower', 'tower', '#7ee8ff', 'Робо-башня'), g('crystal', 'crystals', '#41d982', 'Робо-энергия'), g('puzzle', 'puzzle', '#3fb8ff', 'Робо-пазлы'),
      g('maze', 'maze', '#8f6cf2', 'Провода-лабиринт'), g('pop', 'pop', '#ffd23f', 'Лампочки-цифры'),
      g('robot', 'robot', '#7ee8ff', 'Собери робота'), g('wires', 'wires', '#41d982', 'Почини провода')],
    intro: ['Бип-бип! Ракета прилетела в Робоград. Здесь мигают лампочки, крутятся шестерёнки и гудят добрые роботы.',
      'Из гаража выкатился железный дракончик Винтик! Угости его шестерёнками.'],
    beaconText: 'Маяк Робограда зажёгся! Его луч нашёл в темноте грибную планету Грибландия.' },
  { id: 'shroom', name: 'Грибландия', of: 'планеты Грибландия', mult: 1,
    sky: ['#1a0a3a', '#4a2a7a', '#8a5ac8'], ground: ['#5a8a6a', '#3a6a5a', '#2a4a42'], mount: '#3a2a6a', mount2: '#2a1a52',
    treatName: 'светящиеся ягодки', treatGen: 'светящихся ягодок', obstacle: 'thorn', critter: 'sprite', beacon: ['#7effc8', '#b07cff'],
    treats: ['glowberry', 'mushcandy', 'acorn', 'grapes', 'frostberry', 'jelly'],
    games: [g('bunny', 'bunny', '#7effc8', 'Светлячки'), g('memory', 'memory', '#b07cff', 'Грибные пары'), g('catch', 'catch', '#41d982', 'Лови ягодки'),
      g('crystal', 'crystals', '#7ee8ff', 'Грибные огоньки'), g('fishing', 'fishing', '#38d6c3', 'Грибное озеро'),
      g('fireflies', 'fireflies', '#c8ff5a', 'Светлячки в баночку'), g('shroomjump', 'shroomjump', '#ff5a7a', 'Прыжки по грибам')],
    intro: ['Ракета мягко села на планету Грибландия. Здесь растут грибы до неба, и они светятся в темноте!',
      'Из-под шляпки гриба вылетел светящийся дракончик Светлячок! Угости его светящимися ягодками.'],
    beaconText: 'Маяк Грибландии зажёгся! Его луч долетел до самой тёмной планеты галактики — Сумрак.' },
  { id: 'night', name: 'Сумрак', of: 'планеты Сумрак', mult: 1,
    sky: ['#02020e', '#0e0e30', '#2a2a5a'], ground: ['#3a3a6a', '#2a2a52', '#1a1a3a'], mount: '#1e1e44', mount2: '#16163a',
    treatName: 'лунные печенья', treatGen: 'лунных печений', obstacle: 'blot', critter: 'unicorn', beacon: ['#fff3a0', '#8f6cf2'],
    treats: ['mooncookie', 'starcandy', 'nightberry', 'rainbowstar', 'marsh', 'snowball'],
    games: [g('stars', 'constellation', '#3a5ad8', 'Ночные созвездия'), g('treasure', 'map', '#ffb23a', 'Клад в темноте'), g('maze', 'maze', '#8f6cf2', 'Тёмный лабиринт'),
      g('memory', 'memory', '#fff3a0', 'Лунные пары'), g('pop', 'pop', '#7ee8ff', 'Звёздные пузырьки'),
      g('flashlight', 'flashlight', '#fff3a0', 'Найди с фонариком'), g('owls', 'owls', '#a8845a', 'Совушки в дуплах')],
    intro: ['Ракета прилетела на планету Сумрак. Тут очень темно: маяк погас, и звёзды едва светят.',
      'А где же дракончик этой планеты? Гнездо пустое… Только следы, похожие на следы космонавта.'],
    beaconText: 'Маяк Сумрака зажёгся! Теперь светло во всей галактике!' },
];
PLANETS.forEach((p, i) => { p.order = i; });

// Тринадцатая планета не входит в PLANETS: маяки, достижения и следующая обычная планета считаются только по двенадцати.
const SECRET_PLANET = { id: 'mirror', secret: true, order: 12, name: 'Зазеркалье', of: 'планеты Зазеркалье', mult: 1,
  sky: ['#09082c', '#283576', '#8fd8e8'], ground: ['#9ad8e8', '#7476c8', '#38366f'], mount: '#8ba6d8', mount2: '#46568e',
  treatName: 'блестяшки', treatGen: 'блестяшек', obstacle: 'meteor', critter: 'bunny', beacon: ['#c8fbff', '#d49aff'],
  treats: ['starcandy', 'icecrystal', 'dragee', 'mooncookie', 'rainbowstar', 'frostberry'],
  games: [g('mirrorpath', 'maze', '#7ee8ff', 'Отражённый маршрут'), g('mirrorpuzzle', 'puzzle', '#ff9ad5', 'Зеркальная картинка'),
    g('mirrorcopy', 'memory', '#b07cff', 'Повтори наоборот'), g('mirrorprism', 'crystals', '#7ee8ff', 'Звезда и отражение'),
    g('mirrordiff', 'flashlight', '#ffd23f', 'Два мира'), g('mirrorstars', 'constellation', '#ff9ad5', 'Созвездие-двойник'),
    g('mirrorcatch', 'catch', '#41d982', 'Ловля отражений')],
  intro: [], beaconText: 'Лучи маяков светят в обе стороны! Зазеркалье больше не прячется.' };

// Цветляндия — следующая отдельная история после Зазеркалья. Она тоже не входит в PLANETS.
const STORM_PLANET = { id: 'cvetlyandia', storm: true, order: 13, name: 'Цветляндия', of: 'планеты Цветляндия', mult: 1,
  sky: ['#39246f', '#8a68d8', '#ffd0e8'], ground: ['#a8ed82', '#61c975', '#318f65'], mount: '#c49be8', mount2: '#8968c0',
  treatName: 'ягодки', treatGen: 'ягодок', obstacle: 'storm', critter: 'bird', beacon: ['#ff7eb6', '#7ee8ff'],
  treats: ['strawberry', 'glowberry', 'grapes', 'frostberry', 'heartcandy', 'rainbowjelly'],
  games: [g('bloomcatch', 'catch', '#ff7eb6', 'Малиновый урожай'), g('bloomcolors', 'palette', '#ffd23f', 'Цветочные краски'),
    g('bloommemory', 'memory', '#b07cff', 'Пары лепестков'), g('bloompath', 'route', '#41d982', 'Дорожка цветов'),
    g('bloomdew', 'crystals', '#7ee8ff', 'Капли для цветов'), g('bloompuzzle', 'puzzle', '#ff9a3c', 'Собери клумбу'),
    g('bloomlights', 'constellation', '#ffd23f', 'Солнечные искорки')],
  intro: [], beaconText: 'Над Цветляндией снова сияет радуга, а доброе облако поливает цветы!' };
const WANDERER_PLANET = {
  id: 'strannica', wanderer: true, order: 15, name: 'Странница', of: 'планеты Странница', mult: 1,
  sky: ['#101b4b', '#355e9a', '#a0e8d8'], ground: ['#8be0b2', '#42a889', '#276379'],
  mount: '#7fcbc4', mount2: '#4b7ca5', treatName: 'звёздные семена', treatGen: 'звёздных семян', obstacle: 'wind', critter: 'butterfly',
  beacon: ['#7ee8ff', '#ffd23f'],
  treats: ['glowberry', 'starfruit', 'frostberry', 'cloud', 'heartcandy', 'rainbowjelly'],
  games: [
    g('naviorbit', 'route', '#7ee8ff', 'Следующая орбита'),
    g('navidock', 'catch', '#ff7eb6', 'Звёздная стыковка'),
    g('navistars', 'constellation', '#ffd23f', 'Маршрут созвездий'),
    g('navicargo', 'palette', '#41d982', 'Комнаты стихий'),
    g('navigrav', 'crystals', '#b07cff', 'Искусственная гравитация'),
    g('navimap', 'puzzle', '#ff9a3c', 'Карта из фрагментов'),
    g('navicompass', 'memory', '#7ee8ff', 'Живой компас')
  ],
  intro: [], beaconText: 'Двенадцать маяков стали навигационной сетью. Странница знает маршрут, а Космик остаётся с друзьями!'
};

const STELLAR_PLANET = {
  id: 'zvezda', stellar: true, order: 16, name: 'Горячая звезда', of: 'Горячей звезды', mult: 1,
  sky: ['#160d35', '#6c285d', '#ff9866'], ground: ['#ffb45e', '#d95750', '#733154'],
  mount: '#ff8a5c', mount2: '#8c3e67', treatName: 'солнечные капли', treatGen: 'солнечных капель', obstacle: 'wind', critter: 'butterfly',
  beacon: ['#fff3a0', '#7ee8ff'],
  treats: ['sun', 'starfruit', 'glowberry', 'starcandy', 'heartcandy', 'rainbowstar'],
  games: [
    g('suninflate', 'suninflate', '#ff9a3c', 'Пузыри нужного размера'),
    g('suntrace', 'suntrace', '#ffd23f', 'Тёплый след'),
    g('sundust', 'sundust', '#b07cff', 'Очисти звёздную пыль'),
    g('sunchoir', 'sunchoir', '#7ee8ff', 'Пузырьковый хор'),
    g('sunbalance', 'sunbalance', '#ff7eb6', 'Весы тепла'),
    g('sunshield', 'sunshield', '#41d982', 'Солнечный зонт'),
    g('sunbloom', 'sunbloom', '#fff3a0', 'Тёплый вихрь')
  ],
  intro: [], beaconText: 'Сердце звезды снова горит! Лучик пускает пузыри в тёплом золотом свете.'
};

const INVISIBLE_PLANET = {
  id: 'nevidimiya', invisible: true, order: 17, name: 'Невидимия', of: 'планеты Невидимия', mult: 1,
  sky: ['#090b2c', '#35477e', '#b8fff0'], ground: ['#8ce6c5', '#6179b8', '#343664'],
  mount: '#94b9d5', mount2: '#53658f', treatName: 'светящиеся пылинки', treatGen: 'светящихся пылинок', obstacle: 'blot', critter: 'butterfly',
  beacon: ['#b8fff0', '#ff9ad5'],
  treats: ['glowberry', 'starcandy', 'mooncookie', 'rainbowstar', 'icecrystal', 'dragee'],
  games: [
    g('hidtrail', 'route', '#7ee8ff', 'Светящиеся следы'),
    g('hidshadow', 'puzzle', '#ff9ad5', 'Тени вещей'),
    g('hidrustle', 'fireflies', '#41d982', 'Шорох в траве'),
    g('hidoutline', 'constellation', '#ffd23f', 'Волшебный контур'),
    g('hidprints', 'map', '#ff9a3c', 'Чьи отпечатки?'),
    g('hidsignal', 'crystals', '#b07cff', 'Тук-тук'),
    g('hidpeek', 'flashlight', '#7ee8ff', 'Прятки с Космиком')
  ],
  intro: [], beaconText: 'Невидимия больше не прячется одна! Находка сияет, а друзья продолжают весёлые прятки уже вместе.'
};

// Маляндрия — отдельная творческая планета, не входит в двенадцать обычных миров.
const MALYANDRIA_PLANET = {
  id: 'malyandria', malyandria: true, order: 18,
  name: 'Маляндрия', of: 'планеты Маляндрия', mult: 1,
  sky: ['#514579', '#c7b4df', '#fff6dc'], ground: ['#fffdf4', '#e9ddf2', '#b7a4cf'],
  mount: '#e6d8ed', mount2: '#aa96c1', treatName: 'цветные крошки', treatGen: 'цветных крошек',
  obstacle: 'blot', critter: 'butterfly', beacon: ['#ff8fc8', '#7ee8ff'],
  treats: ['starcandy', 'rainbowstar', 'dragee', 'mooncookie', 'glowberry', 'icecrystal'],
  games: [
    g('malpaint', 'puzzle', '#ff7eb6', 'Раскрась холмы'),
    g('malbridge', 'route', '#ffd23f', 'Нарисуй мосты'),
    g('malmix', 'crystals', '#b07cff', 'Волшебные краски'),
    g('malflag', 'map', '#ff9a3c', 'Флаг планеты'),
    g('malstars', 'constellation', '#7ee8ff', 'Своё созвездие'),
    g('malislands', 'fireflies', '#41d982', 'Придумай острова'),
    g('malcreatures', 'flashlight', '#ff8fc8', 'Оживи эскизы')
  ],
  intro: [], beaconText: 'Теперь у общего черновика галактики есть собственный маяк! Здесь всегда можно придумать и нарисовать что-то новое.'
};

// Перлия — самостоятельный подводный мир русалок; местных драконов здесь нет.
const MERMAID_PLANET = {
  id: 'perliya', mermaid: true, order: 19,
  name: 'Перлия', of: 'планеты Перлия', mult: 1,
  sky: ['#061c4c', '#087f9f', '#8ff5e8'], ground: ['#f5dca8', '#74c9bd', '#246b83'],
  mount: '#55b7bd', mount2: '#285778', treatName: 'морские бусинки', treatGen: 'морских бусинок',
  obstacle: 'jelly', critter: 'fish', beacon: ['#8ff5e8', '#ff9ad5'],
  treats: ['pearl', 'shell', 'fishjelly', 'starfish', 'bubbletea', 'jelly'],
  games: [
    g('mercurrent', 'route', '#7ee8ff', 'Оживи течения'),
    g('mercoral', 'palette', '#ff7eb6', 'Разбуди кораллы'),
    g('merrescue', 'catch', '#41d982', 'Пузырьки для рыб'),
    g('mercompass', 'puzzle', '#ffd23f', 'Жемчужный компас'),
    g('merink', 'flashlight', '#b07cff', 'Чернильный след'),
    g('merlights', 'fireflies', '#ff9a3c', 'Рыбы-фонарики'),
    g('merbeam', 'crystals', '#7ee8ff', 'Луч в ракушках')
  ],
  intro: [], beaconText: 'Маяк Перлии сияет над живым морем! Жемчужина Жизни согревает кораллы, а русалки снова поют среди ярких течений.'
};

// Кострания — самостоятельный мир тёплых костров и водяного дракона Плеска.
const KOSTRANIYA_PLANET = {
  id: 'kostraniya', kostraniya: true, order: 20,
  name: 'Кострания', of: 'планеты Кострания', mult: 1,
  sky: ['#17133f', '#80405f', '#ffad67'], ground: ['#7b4b58', '#43354f', '#25243e'],
  mount: '#c66b5d', mount2: '#56344e', treatName: 'тёплые искорки', treatGen: 'тёплых искорок',
  obstacle: 'blot', critter: 'butterfly', beacon: ['#ffb13b', '#7ee8ff'],
  treats: ['starcandy', 'glowberry', 'sun', 'heartcandy', 'dragee', 'rainbowstar'],
  games: [
    g('kostspark', 'kostspark', '#ffd23f', 'Верни блуждающие искры'),
    g('kostwater', 'kostwater', '#7ee8ff', 'Водяная струя Плеска'),
    g('kostwood', 'kostwood', '#ff9a3c', 'Сложи безопасный костёр'),
    g('kostchannels', 'kostchannels', '#41d982', 'Ручьи для тёплых садов'),
    g('kostshield', 'kostshield', '#b07cff', 'Защити светлячков'),
    g('kostkettles', 'kostkettles', '#ff7eb6', 'Чайники для праздника'),
    g('koststeam', 'koststeam', '#fff3a0', 'Большой паровой цветок')
  ],
  intro: [], beaconText: 'Маяк Кострании сияет! Добрые костры горят в каменных кругах, а вода Плеска помогает тёплым садам расти.'
};

// Шипляндия находится на отдельном звёздном поле. В Большой пещере живёт семья Шипуна.
const HOMELAND_PLANET = {
  id: 'shipunland', homeland: true, order: 21,
  name: 'Шипляндия', of: 'планеты Шипляндия', mult: 1,
  sky: ['#100d30', '#393068', '#7f76a8'], ground: ['#625277', '#352e55', '#1d1a36'],
  mount: '#82719b', mount2: '#3e355b', treatName: 'семейные блестяшки', treatGen: 'семейных блестяшек',
  obstacle: 'blot', critter: 'butterfly', beacon: ['#d8e88a', '#ff9ad5'],
  treats: ['mooncookie', 'starcandy', 'glowberry', 'heartcandy', 'pearl', 'rainbowstar'],
  games: [
    g('familytrail', 'familytrail', '#d8e88a', 'Дорога к дому'),
    g('familyecho', 'familyecho', '#7ee8ff', 'Пещерное эхо'),
    g('familykeys', 'familykeys', '#ffd23f', 'Старые ключи'),
    g('familybraid', 'familybraid', '#ff9ad5', 'Семейный клубок'),
    g('familylantern', 'familylantern', '#b07cff', 'Кристаллы большого фонаря'),
    g('familyfeast', 'familyfeast', '#41d982', 'Ужин для всей семьи'),
    g('familyphoto', 'familyphoto', '#ff9a3c', 'Семейный портрет')
  ],
  intro: [], beaconText: 'Семейный маяк Шипляндии зажжён! В Большой пещере всегда ждут Шипуна, его друзей и всех драконов галактики.'
};

// Три самостоятельные истории Звёздного рубежа. Они не входят в PLANETS и не влияют на вылупление Космика.
const BULL_PLANET = {
  id: 'topotuniya', frontier: 'bull', order: 22, name: 'Топотуния', of: 'планеты Топотуния', mult: 1,
  sky: ['#17284c', '#727fc0', '#ffd89a'], ground: ['#a6d779', '#669c62', '#365660'],
  mount: '#e0b876', mount2: '#7d6a76', treatName: 'медовые колокольчики', treatGen: 'медовых колокольчиков',
  obstacle: 'meteor', critter: 'bird', beacon: ['#ffd23f', '#ff9a3c'],
  treats: ['honeycomb', 'honey', 'starcandy', 'cookie', 'glowberry', 'dragee'],
  games: [
    g('bullbells', 'bullbells', '#ffd23f', 'Колокольные холмы'),
    g('bullstones', 'bullstones', '#ff9a3c', 'Камни для арок'),
    g('bullpath', 'bullpath', '#7ee8ff', 'Тропа осторожных шагов'),
    g('bullstrength', 'bullstrength', '#ff7eb6', 'Сила без спешки'),
    g('bullseeds', 'bullseeds', '#41d982', 'Урожай для моста'),
    g('bullarches', 'bullarches', '#b07cff', 'Повороты звёздных арок'),
    g('bullchimes', 'bullchimes', '#fff3a0', 'Большой перезвон')
  ],
  intro: [], beaconText: 'Маяк Топотунии сияет! Звёздный мост крепок, колокольные холмы звенят, а Громик умеет быть сильным и бережным.'
};
const CAT_PLANET = {
  id: 'lentosvetiya', frontier: 'cat', order: 23, name: 'Лентосветия', of: 'планеты Лентосветия', mult: 1,
  sky: ['#142a62', '#477bd8', '#d8fbff'], ground: ['#e8fbff', '#8bc9e8', '#537bb8'],
  mount: '#b8e8ff', mount2: '#637fc0', treatName: 'светлые ленточки', treatGen: 'светлых ленточек',
  obstacle: 'wind', critter: 'butterfly', beacon: ['#7ee8ff', '#ffffff'],
  treats: ['cloud', 'starcandy', 'mooncookie', 'rainbowstar', 'icecrystal', 'snowball'],
  games: [
    g('catribbons', 'catribbons', '#7ee8ff', 'Ленты по цвету'),
    g('catstars', 'catstars', '#fff3a0', 'Звёзды на хвосте'),
    g('catpath', 'catpath', '#ff9ad5', 'Дорога между островами'),
    g('catstretch', 'catstretch', '#41d982', 'Мягкое растяжение'),
    g('catparcels', 'catparcels', '#ff9a3c', 'Посылки с небес'),
    g('catknots', 'catknots', '#b07cff', 'Волшебные узелки'),
    g('catlights', 'catlights', '#ffffff', 'Лентосветный фестиваль')
  ],
  intro: [], beaconText: 'Маяк Лентосветии сияет! Длинное тело Ленты соединяет острова, а сине-белые огни бегут от самого носа до кончика хвоста.'
};
const GHOST_PLANET = {
  id: 'mertsaniya', frontier: 'ghost', order: 24, name: 'Мерцания', of: 'планеты Мерцания', mult: 1,
  sky: ['#080c30', '#343779', '#a9e8dd'], ground: ['#a9d9d0', '#686a9d', '#353455'],
  mount: '#8da7c7', mount2: '#444879', treatName: 'мерцающие огоньки', treatGen: 'мерцающих огоньков',
  obstacle: 'blot', critter: 'butterfly', beacon: ['#b8fff0', '#d8baff'],
  treats: ['glowberry', 'mooncookie', 'starcandy', 'icecrystal', 'rainbowstar', 'frostberry'],
  games: [
    g('ghostwisps', 'ghostwisps', '#b8fff0', 'Разбуди огоньки'),
    g('ghostkeys', 'ghostkeys', '#ffd23f', 'Ключи двух миров'),
    g('ghostpath', 'ghostpath', '#7ee8ff', 'Тропа сквозь туман'),
    g('ghostforms', 'ghostforms', '#ff9ad5', 'Прозрачный и осязаемый'),
    g('ghostlights', 'ghostlights', '#b07cff', 'Ловец отражений'),
    g('ghostdoors', 'ghostdoors', '#41d982', 'Двери-фонари'),
    g('ghostdawn', 'ghostdawn', '#fff3a0', 'Рассветный узор')
  ],
  intro: [], beaconText: 'Маяк Мерцании сияет! Рассвет вернулся, а Мерцай остался собой: драконом-призраком, который умеет светиться и становиться осязаемым.'
};
const TURTLE_PLANET = {
  id: 'chasoviya', frontier: 'turtle', wave: 2, order: 25, name: 'Часовия', of: 'планеты Часовия', mult: 1,
  sky: ['#172c50', '#5f8fa8', '#ffe1a3'], ground: ['#b9d693', '#64947c', '#38576a'],
  mount: '#d8b77c', mount2: '#6f7180', treatName: 'золотые минутки', treatGen: 'золотых минуток',
  obstacle: 'meteor', critter: 'bird', beacon: ['#ffd23f', '#7ee8ff'],
  treats: ['sun', 'gearcookie', 'starcandy', 'honeycomb', 'dragee', 'glowberry'],
  games: [
    g('turtledawns', 'turtledawns', '#ffd23f', 'Лучи доброго утра'),
    g('turtlegears', 'turtlegears', '#ff9a3c', 'Шестерёнки по цвету'),
    g('turtlepath', 'turtlepath', '#7ee8ff', 'Дорожка солнца'),
    g('turtlependulum', 'turtlependulum', '#ff9ad5', 'Спокойный маятник'),
    g('turtleminutes', 'turtleminutes', '#41d982', 'Ловец минуток'),
    g('turtlehands', 'turtlehands', '#b07cff', 'Стрелки на место'),
    g('turtlechorus', 'turtlechorus', '#fff3a0', 'Большой часовой хор')
  ],
  intro: [], beaconText: 'Маяк Часовии сияет! Каждый колокол звучит в своём темпе, а вместе они складываются в добрый звёздный день.'
};
const SHEEP_PLANET = {
  id: 'puhoviya', frontier: 'sheep', wave: 2, order: 26, name: 'Пуховия', of: 'планеты Пуховия', mult: 1,
  sky: ['#47345f', '#c07eb5', '#fff0e8'], ground: ['#fff8fa', '#d7b9df', '#806caa'],
  mount: '#f2d8ee', mount2: '#9a7fb8', treatName: 'пушистые облачка', treatGen: 'пушистых облачков',
  obstacle: 'wind', critter: 'butterfly', beacon: ['#ff9ad5', '#ffffff'],
  treats: ['cloud', 'marsh', 'cottoncandy', 'heartcandy', 'snowball', 'rainbowjelly'],
  games: [
    g('sheepclouds', 'sheepclouds', '#ffffff', 'Верни облачные дома'),
    g('sheepblankets', 'sheepblankets', '#ff9ad5', 'Пледы по цвету'),
    g('sheeppath', 'sheeppath', '#7ee8ff', 'Пушистая дорожка'),
    g('sheepwool', 'sheepwool', '#ffd23f', 'Мягкие клубочки'),
    g('sheepcatch', 'sheepcatch', '#41d982', 'Лови пушинки'),
    g('sheeplooms', 'sheeplooms', '#b07cff', 'Звёздные прялки'),
    g('sheepfestival', 'sheepfestival', '#fff3a0', 'Праздник облачной шерсти')
  ],
  intro: [], beaconText: 'Маяк Пуховии сияет! Облачные дороги восстановлены, а Пух знает: мягкость может быть очень прочной, особенно рядом с друзьями.'
};
const BAT_PLANET = {
  id: 'ehoniya', frontier: 'bat', wave: 2, order: 27, name: 'Эхония', of: 'планеты Эхония', mult: 1,
  sky: ['#090d2b', '#373466', '#9e8cc8'], ground: ['#7e78a8', '#48466f', '#292b4d'],
  mount: '#887eb0', mount2: '#3b3b65', treatName: 'звенящие искорки', treatGen: 'звенящих искорок',
  obstacle: 'blot', critter: 'butterfly', beacon: ['#b8fff0', '#b07cff'],
  treats: ['glowberry', 'mooncookie', 'starcandy', 'icecrystal', 'frostberry', 'dragee'],
  games: [
    g('echorings', 'echorings', '#b8fff0', 'Кольца доброго эха'),
    g('echostones', 'echostones', '#ffd23f', 'Звенящие камни'),
    g('echopath', 'echopath', '#7ee8ff', 'Тропа ответов'),
    g('echovoice', 'echovoice', '#ff9ad5', 'Тихий и смелый голос'),
    g('echolights', 'echolights', '#41d982', 'Светлячки в гроте'),
    g('echodoors', 'echodoors', '#b07cff', 'Двери звуковых лучей'),
    g('echosong', 'echosong', '#fff3a0', 'Песня всех пещер')
  ],
  intro: [], beaconText: 'Маяк Эхонии сияет! Пещеры отвечают Эхе дружным эхом, а её собственный голос стал самым верным проводником.'
};
const STARFRONTIER_FIRST_WAVE = [BULL_PLANET, CAT_PLANET, GHOST_PLANET];
const STARFRONTIER_BEYOND = [TURTLE_PLANET, SHEEP_PLANET, BAT_PLANET];
const STARFRONTIER_PLANETS = STARFRONTIER_FIRST_WAVE.concat(STARFRONTIER_BEYOND);
const STARFRONTIER_BY_ID = {};
STARFRONTIER_PLANETS.forEach(p => { STARFRONTIER_BY_ID[p.id] = p; });

const STORM_STOLEN = ['lutik', 'vasilek', 'myata', 'pion'];

// Драконы всех планет. Внешность — собственные дизайны игры.
// marks — узор, tip — кончик хвоста, wingType — крылья, extra — особенность головы
const DRAGONS = [
  { id: 'dark', planet: 'nyam', name: 'Дракоша', acc: 'Дракошу', gen: 'Дракоши', dat: 'Дракоше', voice: 'nyam',
    body: '#2a2833', hi: '#5a5868', shade: '#121119', belly: '#3d3a48', bellyHi: '#6a6678', spot: '#8d8c9c', horn: '#efe2c4', hornShade: '#b59f78',
    wing: '#24222c', wingMem: '#4a4658', iris: ['#d8ffc0', '#4ccf5a', '#165a20'], claw: '#efe2c4', tip: 'spade', marks: 'spots' },
  { id: 'light', planet: 'nyam', name: 'Пушок', acc: 'Пушка', gen: 'Пушка', dat: 'Пушку', voice: 'wind',
    body: '#f3efe8', hi: '#ffffff', shade: '#b8b0c4', belly: '#fbf3df', bellyHi: '#fffaf0', spot: '#e3c17a', horn: '#e8c27a', hornShade: '#a8823c',
    wing: '#e9e3ee', wingMem: '#f8eef4', iris: ['#d8f2ff', '#4aa8f0', '#15407a'], claw: '#d8b46a', tip: 'tuft', marks: 'freckles' },
  { id: 'bulk', planet: 'water', name: 'Бульк', acc: 'Булька', gen: 'Булька', dat: 'Бульку', voice: 'water',
    body: '#2f9fe0', hi: '#8ad8ff', shade: '#165a98', belly: '#d8fbff', bellyHi: '#ffffff', spot: '#9ff5e6', horn: '#e8fbff', hornShade: '#7ab8d0',
    wing: '#1f7fb8', wingMem: '#7ff0e0', iris: ['#e0fff8', '#3fe0c8', '#0b6a7a'], claw: '#e8fbff', tip: 'fin', marks: 'scales', wingType: 'fin', extra: 'earfins' },
  { id: 'ugolek', planet: 'fire', name: 'Уголёк', acc: 'Уголька', gen: 'Уголька', dat: 'Угольку', voice: 'fire',
    body: '#e8432a', hi: '#ff9a6a', shade: '#8a1e14', belly: '#ffe08a', bellyHi: '#fff4c8', spot: '#a82418', horn: '#3a2020', hornShade: '#1a0a0a',
    wing: '#8a1e14', wingMem: '#ff8a3a', iris: ['#fffbd0', '#ffd23f', '#c0400a'], claw: '#3a2020', tip: 'flame', marks: 'stripes' },
  { id: 'veter', planet: 'wind', name: 'Ветерок', acc: 'Ветерка', gen: 'Ветерка', dat: 'Ветерку', voice: 'wind',
    body: '#bfe0ff', hi: '#f2faff', shade: '#7aa0d8', belly: '#ffffff', bellyHi: '#ffffff', spot: '#ffffff', horn: '#8ec5ff', hornShade: '#4a7ac8',
    wing: '#a8d0ff', wingMem: '#ffffff', iris: ['#e8fbff', '#5ab8ff', '#1a4a9a'], claw: '#8ec5ff', tip: 'cloud', marks: 'swirl', wingType: 'feather' },
  { id: 'snezhok', planet: 'ice', name: 'Снежок', acc: 'Снежка', gen: 'Снежка', dat: 'Снежку', voice: 'ice',
    body: '#8fd8ff', hi: '#e0f8ff', shade: '#3f8ac8', belly: '#ffffff', bellyHi: '#ffffff', spot: '#ffffff', horn: '#d8f8ff', hornShade: '#6ab8e8',
    wing: '#5ab0e0', wingMem: '#d6f4ff', iris: ['#ffffff', '#7ac8ff', '#2a5ad8'], claw: '#d8f8ff', tip: 'snowflake', marks: 'frost', extra: 'crystals' },
  { id: 'raduzhok', planet: 'rainbow', name: 'Радужок', acc: 'Радужка', gen: 'Радужка', dat: 'Радужку', voice: 'rainbow',
    body: '#fff0fa', hi: '#ffffff', shade: '#d8a8e0', belly: '#fff6d6', bellyHi: '#ffffff', spot: '#ff9ad5', horn: '#ffd23f', hornShade: '#c8901a',
    wing: '#e8c8ff', wingMem: '#ffd6f6', iris: ['#ffe0f8', '#e060c0', '#6a1a8a'], claw: '#ffd23f', tip: 'rainbow', marks: 'hearts', extra: 'mane' },
  { id: 'listik', planet: 'jungle', name: 'Листик', acc: 'Листика', gen: 'Листика', dat: 'Листику', voice: 'jungle',
    body: '#4cc85a', hi: '#a8f0a0', shade: '#1e7a2e', belly: '#fff2a8', bellyHi: '#fffbe0', spot: '#2a8a3a', horn: '#a8742a', hornShade: '#6a4a1a',
    wing: '#2a8a3a', wingMem: '#9cf08a', iris: ['#fffbd0', '#ffd23f', '#6a7a0a'], claw: '#a8742a', tip: 'leaf', marks: 'spots', wingType: 'leaf', extra: 'sprout' },
  { id: 'medok', planet: 'flower', name: 'Медок', acc: 'Медка', gen: 'Медка', dat: 'Медку', voice: 'rainbow',
    body: '#ffc83a', hi: '#fff0a0', shade: '#c8841a', belly: '#fff6d0', bellyHi: '#ffffff', spot: '#5a3a1a', horn: '#5a3a1a', hornShade: '#2a1a0a',
    wing: '#e8f4ff', wingMem: '#ffffff', iris: ['#e8d0ff', '#8a5ad8', '#2a1a6a'], claw: '#5a3a1a', tip: 'flower', marks: 'bee', wingType: 'bee', extra: 'antennae' },
  { id: 'finik', planet: 'sand', name: 'Финик', acc: 'Финика', gen: 'Финика', dat: 'Финику', voice: 'fire',
    body: '#e8a858', hi: '#ffd8a0', shade: '#9a6020', belly: '#fff0d0', bellyHi: '#ffffff', spot: '#b8702a', horn: '#fff0d0', hornShade: '#c8a070',
    wing: '#b8702a', wingMem: '#ffcf8a', iris: ['#e8fff0', '#2ac8a8', '#0a5a4a'], claw: '#fff0d0', tip: 'sun', marks: 'diamonds', extra: 'bigears' },
  { id: 'vintik', planet: 'robo', name: 'Винтик', acc: 'Винтика', gen: 'Винтика', dat: 'Винтику', voice: 'ice',
    body: '#a8b8c8', hi: '#f0f6ff', shade: '#5a6a80', belly: '#d8e8f0', bellyHi: '#ffffff', spot: '#41d982', horn: '#ffd23f', hornShade: '#b8901a',
    wing: '#6a7a90', wingMem: '#9ae8ff', iris: ['#e0fff8', '#41e8ff', '#0a5a8a'], claw: '#5a6a80', tip: 'bolt', marks: 'rivets', extra: 'antenna' },
  { id: 'svetlyachok', planet: 'shroom', name: 'Светлячок', acc: 'Светлячка', gen: 'Светлячка', dat: 'Светлячку', voice: 'water',
    body: '#5a4ab8', hi: '#9a8af0', shade: '#2a1a6a', belly: '#c8fff0', bellyHi: '#ffffff', spot: '#7effc8', horn: '#7effc8', hornShade: '#2aa878',
    wing: '#3a2a8a', wingMem: '#8ae8d0', iris: ['#fffbd0', '#c8ff5a', '#4a8a0a'], claw: '#7effc8', tip: 'glow', marks: 'glow', extra: 'cap' },
  { id: 'tenek', planet: 'night', name: 'Тенёк', acc: 'Тенька', gen: 'Тенька', dat: 'Теньку', voice: 'jungle',
    body: '#2a2a6a', hi: '#5a5aa8', shade: '#10102e', belly: '#c8c8f0', bellyHi: '#ffffff', spot: '#fff3a0', horn: '#fff3a0', hornShade: '#c8b860',
    wing: '#1a1a4a', wingMem: '#4a4a9a', iris: ['#fffbe0', '#ffd23f', '#8a6a0a'], claw: '#fff3a0', tip: 'moon', marks: 'stars' },
  // звёздный дракон, который вылупится из ракеты, когда загорятся все 12 маяков
  { id: 'kosmik', planet: 'sky', name: 'Космик', acc: 'Космика', gen: 'Космика', dat: 'Космику', voice: 'wind',
    body: '#4a3ac8', hi: '#9a8af8', shade: '#1e1460', belly: '#fff0c0', bellyHi: '#ffffff', spot: '#fff3a0', horn: '#ffd23f', hornShade: '#c8901a',
    wing: '#2a1e8a', wingMem: '#c89aff', iris: ['#ffffff', '#7ee8ff', '#1a4ab8'], claw: '#ffd23f', tip: 'star', marks: 'stars', extra: 'shellcap' },
  { id: 'zerkalik', planet: 'mirror', name: 'Зеркалик', acc: 'Зеркалика', gen: 'Зеркалика', dat: 'Зеркалику', voice: 'ice',
    body: '#91a8d8', hi: '#f0fdff', shade: '#46548c', belly: '#d8f8ff', bellyHi: '#ffffff', spot: '#f4c8ff', horn: '#d8fbff', hornShade: '#7a8ac8',
    wing: '#778bd0', wingMem: '#d8baff', iris: ['#ffffff', '#a985ff', '#2a286a'], claw: '#e8fcff', tip: 'star', marks: 'stars', wingType: 'feather', extra: 'crystals' },
  { id: 'yagodka', planet: 'cvetlyandia', name: 'Ягодка', acc: 'Ягодку', gen: 'Ягодки', dat: 'Ягодке', voice: 'rainbow',
    body: '#d93670', hi: '#ff9abc', shade: '#84244f', belly: '#ffe0ea', bellyHi: '#ffffff', spot: '#ffd23f', horn: '#a8ed82', hornShade: '#4b9b56',
    wing: '#a83268', wingMem: '#ff9abc', iris: ['#fff4d0', '#ff8a3c', '#7a2040'], claw: '#d8f0a0', tip: 'leaf', marks: 'freckles', wingType: 'leaf', extra: 'sprout' },
  { id: 'lutik', planet: 'cvetlyandia', name: 'Лютик', acc: 'Лютика', gen: 'Лютика', dat: 'Лютику', voice: 'fire',
    body: '#f2bd32', hi: '#fff3a0', shade: '#a56a1a', belly: '#fff8d8', bellyHi: '#ffffff', spot: '#ff8a3c', horn: '#fff0b0', hornShade: '#c8901a',
    wing: '#d89a24', wingMem: '#ffe88a', iris: ['#fffbd0', '#d88a20', '#61340a'], claw: '#fff0b0', tip: 'sun', marks: 'spots' },
  { id: 'vasilek', planet: 'cvetlyandia', name: 'Василёк', acc: 'Василька', gen: 'Василька', dat: 'Васильку', voice: 'water',
    body: '#477bd8', hi: '#a8d8ff', shade: '#25438a', belly: '#d8f4ff', bellyHi: '#ffffff', spot: '#7ee8ff', horn: '#d8f4ff', hornShade: '#7398c8',
    wing: '#345ab0', wingMem: '#8ac8ff', iris: ['#ffffff', '#5ad8e8', '#163a78'], claw: '#d8f4ff', tip: 'star', marks: 'frost', wingType: 'feather' },
  { id: 'myata', planet: 'cvetlyandia', name: 'Мята', acc: 'Мяту', gen: 'Мяты', dat: 'Мяте', voice: 'jungle',
    body: '#42b982', hi: '#b0f0c8', shade: '#1d7058', belly: '#e0ffe8', bellyHi: '#ffffff', spot: '#c8ff8a', horn: '#e0ffe8', hornShade: '#67a878',
    wing: '#2a8a68', wingMem: '#90e8b8', iris: ['#fffbd0', '#70d858', '#175838'], claw: '#e0ffe8', tip: 'leaf', marks: 'swirl', wingType: 'leaf', extra: 'sprout' },
  { id: 'pion', planet: 'cvetlyandia', name: 'Пион', acc: 'Пиона', gen: 'Пиона', dat: 'Пиону', voice: 'rainbow',
    body: '#ed78b8', hi: '#ffd0ec', shade: '#983a78', belly: '#fff0f8', bellyHi: '#ffffff', spot: '#ffe14a', horn: '#ffe8f8', hornShade: '#c078a8',
    wing: '#c858a0', wingMem: '#ffc0e0', iris: ['#ffffff', '#b06ae8', '#4a1a70'], claw: '#ffe8f8', tip: 'flower', marks: 'hearts' },
  { id: 'rul', planet: 'strannica', name: 'Руль', acc: 'Руля', gen: 'Руля', dat: 'Рулю', voice: 'water',
    body: '#42b8b2', hi: '#a8fff0', shade: '#246a85', belly: '#ffe0a8', bellyHi: '#fff4d0', spot: '#d6fff0', horn: '#fff1c9', hornShade: '#c8901a',
    wing: '#4479b8', wingMem: '#7ee8ff', iris: ['#ffffff', '#41d9c8', '#164a78'], claw: '#fff1c9', tip: 'star', marks: 'stripes', extra: 'antennae' },
  { id: 'luchik', planet: 'zvezda', name: 'Лучик', acc: 'Лучика', gen: 'Лучика', dat: 'Лучику', voice: 'fire',
    body: '#ffb52e', hi: '#fff3a0', shade: '#e85b35', belly: '#fff4c8', bellyHi: '#ffffff', spot: '#7ee8ff', horn: '#d8fbff', hornShade: '#65b8d8',
    wing: '#ff8a55', wingMem: '#b8fff0', iris: ['#ffffff', '#41d9e8', '#165a98'], claw: '#fff3a0', tip: 'glow', marks: 'stars', extra: 'crystals' },
  { id: 'nahodka', planet: 'nevidimiya', name: 'Находка', acc: 'Находку', gen: 'Находки', dat: 'Находке', voice: 'wind',
    body: '#78d8c8', hi: '#d8fff4', shade: '#426b9c', belly: '#f1e8ff', bellyHi: '#ffffff', spot: '#ff9ad5',
    horn: '#fff3a0', hornShade: '#b08a4a', wing: '#776ac2', wingMem: '#b8fff0', iris: ['#ffffff', '#ff8ad8', '#4a277a'],
    claw: '#fff3a0', tip: 'star', marks: 'stars', wingType: 'feather', extra: 'antennae' },
  { id: 'mazok', planet: 'malyandria', name: 'Мазок', acc: 'Мазка', gen: 'Мазка', dat: 'Мазку', voice: 'rainbow',
    body: '#f6e7ff', hi: '#ffffff', shade: '#9d79bd', belly: '#fff4c8', bellyHi: '#ffffff', spot: '#ff7eb6',
    horn: '#7ee8ff', hornShade: '#6b7bb8', wing: '#b07cff', wingMem: '#ffd6ec', iris: ['#ffffff', '#41d9c8', '#4a277a'],
    claw: '#ffd23f', tip: 'star', marks: 'freckles', wingType: 'feather', extra: 'antennae' },
  { id: 'plesk', planet: 'kostraniya', name: 'Плеск', acc: 'Плеска', gen: 'Плеска', dat: 'Плеску', voice: 'water',
    body: '#278fc9', hi: '#a8f4ff', shade: '#174d89', belly: '#d8fbff', bellyHi: '#ffffff', spot: '#7ee8ff',
    horn: '#b8fff0', hornShade: '#4d91ad', wing: '#266aa8', wingMem: '#8ce8e0', iris: ['#ffffff', '#41d9e8', '#163a78'],
    claw: '#d8fbff', tip: 'fin', marks: 'scales', wingType: 'fin', extra: 'earfins' },
  { id: 'mertsai', planet: 'mertsaniya', name: 'Мерцай', acc: 'Мерцая', gen: 'Мерцая', dat: 'Мерцаю', voice: 'wind', ghost: true,
    body: '#a8d8e8', hi: '#f2ffff', shade: '#626da8', belly: '#e8e0ff', bellyHi: '#ffffff', spot: '#b8fff0',
    horn: '#e4d5ff', hornShade: '#8b7bb8', wing: '#777bc0', wingMem: '#b8fff0', iris: ['#ffffff', '#7ee8ff', '#33417d'],
    claw: '#e8fbff', tip: 'glow', marks: 'stars', wingType: 'feather', extra: 'antennae' },
];
const DRAGON_BY_ID = {};
DRAGONS.forEach(d => { DRAGON_BY_ID[d.id] = d; });
const PLANET_BY_ID = {};
PLANETS.forEach(p => { PLANET_BY_ID[p.id] = p; });
PLANET_BY_ID[SECRET_PLANET.id] = SECRET_PLANET;
PLANET_BY_ID[STORM_PLANET.id] = STORM_PLANET;
PLANET_BY_ID[WANDERER_PLANET.id] = WANDERER_PLANET;
PLANET_BY_ID[STELLAR_PLANET.id] = STELLAR_PLANET;
PLANET_BY_ID[INVISIBLE_PLANET.id] = INVISIBLE_PLANET;
PLANET_BY_ID[MALYANDRIA_PLANET.id] = MALYANDRIA_PLANET;
PLANET_BY_ID[MERMAID_PLANET.id] = MERMAID_PLANET;
PLANET_BY_ID[KOSTRANIYA_PLANET.id] = KOSTRANIYA_PLANET;
PLANET_BY_ID[HOMELAND_PLANET.id] = HOMELAND_PLANET;
STARFRONTIER_PLANETS.forEach(p => { PLANET_BY_ID[p.id] = p; });
function nextPlanet(id) { const p = PLANET_BY_ID[id]; return PLANETS[p.order + 1] || null; }
// На Цветляндии до финала виден только Ягодка; остальных возвращает раскаявшийся Грозовик.
function dragonsOf(pid) {
  return DRAGONS.filter(d => d.planet === pid &&
    (d.id !== 'tenek' || (S.data.thief && S.data.thief.friend)) &&
    (pid !== STORM_PLANET.id || d.id === 'yagodka' || (S.data.storm && S.data.storm.friend)));
}

S.load();
