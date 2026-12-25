// Достижения: условия, проверка и выдача
'use strict';
const ACH = (function () {
  const st = k => (S.data.stats[k] || 0);
  const list = [
    { id: 'feed1', title: 'Первое угощение', desc: 'Покорми дракончика', icon: 'feed', ok: () => st('fed') >= 1 },
    { id: 'feed100', title: 'Заботливый друг', desc: 'Скорми 100 вкусняшек', icon: 'feed', goal: 100, val: () => st('fed') },
    { id: 'feed500', title: 'Повар галактики', desc: 'Скорми 500 вкусняшек', icon: 'feed', goal: 500, val: () => st('fed') },
    { id: 'treats300', title: 'Копилка', desc: 'Собери 300 вкусняшек', icon: 'feed', goal: 300, val: () => st('treats') },
    { id: 'treats1500', title: 'Сокровищница', desc: 'Собери 1500 вкусняшек', icon: 'map', goal: 1500, val: () => st('treats') },
    { id: 'wins10', title: 'Игрок', desc: 'Выиграй 10 игр', icon: 'star', goal: 10, val: () => st('wins') },
    { id: 'wins50', title: 'Чемпион', desc: 'Выиграй 50 игр', icon: 'star', goal: 50, val: () => st('wins') },
    { id: 'wins200', title: 'Легенда', desc: 'Выиграй 200 игр', icon: 'trophy', goal: 200, val: () => st('wins') },
    { id: 'pet50', title: 'Мур-мур', desc: 'Погладь дракончиков 50 раз', icon: 'skills', goal: 50, val: () => st('pet') },
    { id: 'astro20', title: 'Весельчак', desc: 'Нажми на космонавта 20 раз', icon: 'skills', goal: 20, val: () => st('astro') },
    { id: 'launch', title: 'Поехали!', desc: 'Запусти ракету', icon: 'route', ok: () => st('launch') >= 1 },
    { id: 'rescue', title: 'Спаситель', desc: 'Спаси дракончиков от Шипуна', icon: 'sword', ok: () => st('rescued') >= 1 },
    { id: 'rescue5', title: 'Гроза Шипуна', desc: 'Спаси дракончиков 5 раз', icon: 'sword', goal: 5, val: () => st('rescued') },
    { id: 'friend', title: 'Новый друг', desc: 'Подружись со Змеем Шипуном', icon: 'snake', ok: () => V().friend },
    { id: 'hide5', title: 'Мастер пряток', desc: 'Найди дракончиков в прятках 5 раз', icon: 'snake', goal: 5, val: () => V().hides || 0 },
    { id: 'friend2', title: 'Звёздная подруга', desc: 'Подружись с кометой Шкодой', icon: 'comet', ok: () => V().friend2 },
    { id: 'comet3', title: 'Ловец комет', desc: 'Поймай комету Шкоду 3 раза', icon: 'comet', goal: 3, val: () => st('cometCaught') },
    { id: 'cameo10', title: 'Зоркий глаз', desc: 'Заметь Шипуна в играх 10 раз', icon: 'snake', goal: 10, val: () => st('cameo') },
    { id: 'chest5', title: 'Кладоискатель', desc: 'Открой сундук в пещере 5 раз', icon: 'chest', goal: 5, val: () => st('chest') },
    { id: 'cave10', title: 'Смельчак', desc: 'Зайди в пещеру Шипуна 10 раз', icon: 'snake', goal: 10, val: () => st('cave') },
    { id: 'maze10', title: 'Следопыт', desc: 'Пройди 10 лабиринтов', icon: 'maze', goal: 10, val: () => sumGames('maze') },
    { id: 'puzzle10', title: 'Мастер пазлов', desc: 'Собери 10 пазлов', icon: 'puzzle', goal: 10, val: () => sumGames('puzzle') },
    { id: 'count10', title: 'Умею считать', desc: 'Выиграй 10 игр со счётом', icon: 'pop', goal: 10, val: () => sumGames('pop') + sumGames('stars') },
    { id: 'music10', title: 'Хранитель кристаллов', desc: 'Проведи 10 звёздных потоков', icon: 'crystals', goal: 10, val: () => sumGames('crystal') },
    { id: 'fish10', title: 'Рыболов', desc: 'Выиграй 10 рыбалок', icon: 'fishing', goal: 10, val: () => sumGames('fishing') },
    { id: 'tower10', title: 'Строитель', desc: 'Построй 10 облачных башен', icon: 'tower', goal: 10, val: () => sumGames('tower') },
    { id: 'strike', title: 'Страйк!', desc: 'Сбей все кегли одним броском', icon: 'bowling', ok: () => st('strike') >= 1 },
    { id: 'style5', title: 'Модник', desc: 'Купи 5 нарядов', icon: 'hat', goal: 5, val: () => st('outfits') },
    { id: 'paint5', title: 'Художник', desc: 'Нарисуй 5 картинок для альбома', icon: 'palette', goal: 5, val: () => st('paint') },
    { id: 'duo5', title: 'Команда', desc: 'Выиграй 5 игр вдвоём', icon: 'duo', goal: 5, val: () => sumGames('duo') },
    { id: 'allgames', title: 'Всё попробовал', desc: 'Выиграй во всех 12 играх', icon: 'trophy', goal: 12, val: () => ['treasure', 'puzzle', 'catch', 'memory', 'bowling', 'maze', 'pop', 'fishing', 'crystal', 'stars', 'bunny', 'tower'].filter(k => sumGames(k) > 0).length },
    { id: 'beacon1', title: 'Первый маяк', desc: 'Зажги маяк на планете', icon: 'star', ok: () => st('beacons') >= 1 },
    { id: 'beacon6', title: 'Хранитель маяков', desc: 'Зажги 6 маяков', icon: 'star', goal: 6, val: () => PLANETS.filter(p => S.data.planets[p.id].beacon).length },
    { id: 'beacon12', title: 'Свет галактики', desc: 'Зажги все 12 маяков', icon: 'galaxy', goal: 12, val: () => PLANETS.filter(p => S.data.planets[p.id].beacon).length },
    { id: 'travel', title: 'Путешественник', desc: 'Побывай на всех планетах', icon: 'galaxy', goal: 12, val: () => PLANETS.filter(p => S.data.planets[p.id].visited).length },
    { id: 'thief1', title: 'Догонялки', desc: 'Догони воришку в чёрном шлеме', icon: 'star', ok: () => st('thiefCaught') >= 1 },
    { id: 'egg5', title: 'Тук-тук', desc: 'Послушай ракету 5 раз', icon: 'galaxy', goal: 5, val: () => st('eggTaps') },
    { id: 'kosmik', title: 'Звёздный дракон', desc: 'Узнай, что пряталось в ракете', icon: 'star', ok: () => Egg.hatched() },
    { id: 'tenek', title: 'Тайна чёрного шлема', desc: 'Узнай, кто прятался под шлемом', icon: 'moon', ok: () => T().friend },
    { id: 'mirrorOpen', title: 'По ту сторону', desc: 'Открой отражённое созвездие', icon: 'galaxy', ok: () => st('mirrorOpen') >= 1 },
    { id: 'mirror7', title: 'Друг Зеркалика', desc: 'Выиграй все 7 игр Зазеркалья', icon: 'star', goal: 7, val: () => typeof Mirror !== 'undefined' ? Mirror.count() : 0 },
    { id: 'mirrorDone', title: 'Свет в обе стороны', desc: 'Освещай обе стороны галактики', icon: 'galaxy', ok: () => st('mirrorDone') >= 1 },
    { id: 'stormOpen', title: 'Зов малинового куста', desc: 'Открой путь на Цветляндию', icon: 'galaxy', ok: () => st('stormOpen') >= 1 },
    { id: 'stormProtect', title: 'Щит для Ягодки', desc: 'Трижды защити Ягодку от Грозовика', icon: 'shield', goal: 3, val: () => st('stormProtect') },
    { id: 'stormDone', title: 'Доброе облако', desc: 'Верни всех драконов и подружись с Грозовиком', icon: 'star', ok: () => st('stormDone') >= 1 },
    { id: 'shipunGames', title: 'Игры Шипуна', desc: 'Победи в змейке, прятках и хитрых ключах', icon: 'snake', ok: () => (S.data.lairGames || []).length >= 3 },
    { id: 'wandererOpen', title: 'Подвижная орбита', desc: 'Предскажи маршрут и открой Странницу', icon: 'rocket', ok: () => st('wandererOpen') >= 1 },
    { id: 'wanderer7', title: 'Почётный штурман', desc: 'Выиграй все 7 игр Странницы', icon: 'star', goal: 7, val: () => typeof Wanderer !== 'undefined' ? Wanderer.count() : 0 },
    { id: 'wandererDone', title: 'Живой компас', desc: 'Соедини 12 маяков в навигационную сеть', icon: 'galaxy', ok: () => st('wandererDone') >= 1 },
    { id: 'stellarOpen', title: 'Драконья мастерская', desc: 'Начни строить особо прочную ракету', icon: 'rocket', ok: () => st('stellarOpen') >= 1 },
    { id: 'rocket20', title: 'Двадцать деталей', desc: 'Собери и запусти прочную ракету', icon: 'rocket', goal: 20, val: () => st('rocketParts') },
    { id: 'stellar7', title: 'Проводник тепла', desc: 'Выиграй все 7 игр Горячей звезды', icon: 'star', goal: 7, val: () => typeof Stellar !== 'undefined' ? Stellar.count() : 0 },
    { id: 'stellarDone', title: 'Сердце горячей звезды', desc: 'Зажги звезду пузырями Лучика', icon: 'galaxy', ok: () => st('stellarDone') >= 1 },
    { id: 'lightGarden', title: 'Садовник звёзд', desc: 'Вырасти 7 цветов и создай 7 звёзд в световом саду', icon: 'glow', ok: () => S.data.garden && S.data.garden.flowers.length >= 7 && S.data.garden.stars.length >= 7 },
    { id: 'invisibleOpen', title: 'Лишняя тень', desc: 'Найди вход на Невидимию по следам и стуку', icon: 'flashlight', ok: () => st('invisibleOpen') >= 1 },
    { id: 'invisible7', title: 'Зоркий искатель', desc: 'Выиграй все 7 игр Невидимии', icon: 'star', goal: 7, val: () => typeof Invisible !== 'undefined' ? Invisible.count() : 0 },
    { id: 'invisibleDone', title: 'Я тебя нашёл!', desc: 'Заверши большие прятки и прояви Невидимию', icon: 'glow', ok: () => st('invisibleDone') >= 1 },
    { id: 'malyandriaOpen', title: 'Новый автор', desc: 'Создай портал на планету-черновик', icon: 'galaxy', ok: () => st('malyandriaOpen') >= 1 },
    { id: 'malyandria7', title: 'Семь идей', desc: 'Выиграй все 7 творческих игр Маляндрии', icon: 'star', goal: 7, val: () => typeof Malyandria !== 'undefined' ? Malyandria.count() : 0 },
    { id: 'malyandriaDone', title: 'Общий черновик', desc: 'Верни жителям Маляндрии их собственные идеи', icon: 'glow', ok: () => st('malyandriaDone') >= 1 },
    { id: 'mermaidOpen', title: 'Зов из океана', desc: 'Открой подводную планету русалок', icon: 'galaxy', ok: () => st('mermaidOpen') >= 1 },
    { id: 'mermaid7', title: 'Семь морских следов', desc: 'Выиграй все 7 игр Перлии', icon: 'star', goal: 7, val: () => typeof Mermaid !== 'undefined' ? Mermaid.count() : 0 },
    { id: 'mermaidDone', title: 'Жемчужина Жизни', desc: 'Верни жемчужину и подари Блику собственный свет', icon: 'glow', ok: () => st('mermaidDone') >= 1 },
    { id: 'kostraniyaOpen', title: 'Тёплый дым', desc: 'Открой костровые поляны Кострании', icon: 'galaxy', ok: () => st('kostraniyaOpen') >= 1 },
    { id: 'kostraniya7', title: 'Вода и огонь', desc: 'Выиграй все 7 игр Кострании', icon: 'star', goal: 7, val: () => typeof Kostraniya !== 'undefined' ? Kostraniya.count() : 0 },
    { id: 'kostraniyaDone', title: 'Паровой цветок', desc: 'Помоги Плеску соединить воду и добрый огонь', icon: 'glow', ok: () => st('kostraniyaDone') >= 1 },
    { id: 'homelandOpen', title: 'Семейный сигнал', desc: 'Открой родную Шипляндию', icon: 'galaxy', ok: () => st('homelandOpen') >= 1 },
    { id: 'homeland7', title: 'Дорога домой', desc: 'Выиграй все 7 семейных игр Шипляндии', icon: 'star', goal: 7, val: () => typeof Homeland !== 'undefined' ? Homeland.count() : 0 },
    { id: 'homelandDone', title: 'Дома всегда ждут', desc: 'Зажги семейный фонарь и верни Шипуна домой', icon: 'glow', ok: () => st('homelandDone') >= 1 },
    { id: 'gather1', title: 'Первый гость', desc: 'Пригласи дракона в Большой зал друзей', icon: 'duo', ok: () => st('dragonsGathered') >= 1 },
    { id: 'gather6', title: 'Дружная пещера', desc: 'Собери 6 драконов в Большом зале друзей', icon: 'duo', goal: 6, val: () => S.data.homeland ? S.data.homeland.gathered.length : 0 },
    { id: 'gatherAll', title: 'Вся драконья семья', desc: 'Собери всех драконов галактики в Большом зале', icon: 'galaxy', goal: DRAGONS.length, val: () => S.data.homeland ? S.data.homeland.gathered.length : 0 },
    { id: 'bullOpen', title: 'Три новых сигнала', desc: 'Открой Звёздный рубеж и путь на Топотунию', icon: 'galaxy', ok: () => st('bullOpen') >= 1 },
    { id: 'bull7', title: 'Бережная сила', desc: 'Выиграй все 7 игр Топотунии', icon: 'star', goal: 7, val: () => typeof Starfrontier !== 'undefined' ? Starfrontier.count(BULL_PLANET.id) : 0 },
    { id: 'bullDone', title: 'Большой перезвон', desc: 'Восстанови звёздный мост вместе с Громиком', icon: 'glow', ok: () => st('bullDone') >= 1 },
    { id: 'catOpen', title: 'Длинный-длинный маршрут', desc: 'Открой путь на Лентосветию', icon: 'route', ok: () => st('catOpen') >= 1 },
    { id: 'cat7', title: 'Связь между островами', desc: 'Выиграй все 7 игр Лентосветии', icon: 'star', goal: 7, val: () => typeof Starfrontier !== 'undefined' ? Starfrontier.count(CAT_PLANET.id) : 0 },
    { id: 'catDone', title: 'Длина — суперсила', desc: 'Соедини острова и зажги фестиваль с котом Лентой', icon: 'glow', ok: () => st('catDone') >= 1 },
    { id: 'ghostOpen', title: 'Тихое мерцание', desc: 'Открой путь на Мерцанию', icon: 'glow', ok: () => st('ghostOpen') >= 1 },
    { id: 'ghost7', title: 'Две формы дружбы', desc: 'Выиграй все 7 игр Мерцании', icon: 'star', goal: 7, val: () => typeof Starfrontier !== 'undefined' ? Starfrontier.count(GHOST_PLANET.id) : 0 },
    { id: 'ghostDone', title: 'Призрачный рассвет', desc: 'Верни рассвет, не меняя призрачную природу Мерцая', icon: 'glow', ok: () => st('ghostDone') >= 1 },
    { id: 'turtleOpen', title: 'Дальний часовой сигнал', desc: 'Открой путь на Часовию', icon: 'galaxy', ok: () => st('turtleOpen') >= 1 },
    { id: 'turtle7', title: 'Внимательный темп', desc: 'Выиграй все 7 игр Часовии', icon: 'star', goal: 7, val: () => typeof Starfrontier !== 'undefined' ? Starfrontier.count(TURTLE_PLANET.id) : 0 },
    { id: 'turtleDone', title: 'Большой часовой хор', desc: 'Помоги Темпе согласовать разные ритмы неба', icon: 'glow', ok: () => st('turtleDone') >= 1 },
    { id: 'sheepOpen', title: 'Пушистый ответ', desc: 'Открой путь на Пуховию', icon: 'galaxy', ok: () => st('sheepOpen') >= 1 },
    { id: 'sheep7', title: 'Облачные нити', desc: 'Выиграй все 7 игр Пуховии', icon: 'star', goal: 7, val: () => typeof Starfrontier !== 'undefined' ? Starfrontier.count(SHEEP_PLANET.id) : 0 },
    { id: 'sheepDone', title: 'Мягкость и прочность', desc: 'Восстанови облачные дороги вместе с Пухом', icon: 'glow', ok: () => st('sheepDone') >= 1 },
    { id: 'batOpen', title: 'Ответ издалека', desc: 'Открой путь на Эхонию', icon: 'galaxy', ok: () => st('batOpen') >= 1 },
    { id: 'bat7', title: 'Светлые ответы', desc: 'Выиграй все 7 игр Эхонии', icon: 'star', goal: 7, val: () => typeof Starfrontier !== 'undefined' ? Starfrontier.count(BAT_PLANET.id) : 0 },
    { id: 'batDone', title: 'Собственный голос', desc: 'Помоги Эхе подружиться с эхом и вернуть песню пещер', icon: 'glow', ok: () => st('batDone') >= 1 },
    { id: 'alliance1', title: 'Первый союз', desc: 'Заверши задание двумя разными драконами', icon: 'duo', ok: () => st('alliancesCompleted') >= 1 },
    { id: 'alliance5', title: 'Дружные способности', desc: 'Сохрани 5 разных союзов в альбоме', icon: 'duo', goal: 5, val: () => st('alliancesCompleted') },
    { id: 'alliance10', title: 'Вместе веселее', desc: 'Заверши 10 совместных заданий, включая повторные', icon: 'trophy', goal: 10, val: () => st('alliancesPlayed') },
  ];
  // победы в игре на всех планетах вместе
  function sumGames(k) { let n = 0; for (const p of PLANETS) n += (S.data.planets[p.id].games[k] || 0); if (k === 'duo') n += S.data.planets.mirror.games.mirrorDuo || 0; return n; }
  return list;
})();

const Ach = {
  check() {
    if (!S.data) return;
    for (const a of ACH) {
      if (S.data.ach[a.id]) continue;
      const done = a.ok ? a.ok() : a.val() >= a.goal;
      if (done) {
        S.data.ach[a.id] = Date.now();
        if (typeof G !== 'undefined' && G.toast) { G.toast('Достижение: ' + a.title, a.icon); Sound.levelUp && Sound.chime(1.3); }
      }
    }
  },
  progress(a) { if (a.ok) return S.data.ach[a.id] ? 1 : 0; return Math.min(1, a.val() / a.goal); },
  count() { return ACH.filter(a => S.data.ach[a.id]).length; },
};
