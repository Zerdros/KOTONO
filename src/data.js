export const locations = {
  bridge: { name: 'Мост', icon: '⌒', position: [80, 21], art: 'bridge.webp' },
  school: { name: 'Школа', japanese: 'がっこう', icon: '▦', art: 'school.webp', position: [51, 24], description: 'Первый урок и новые друзья.' },
  home: { name: 'Дом Кото', japanese: 'いえ', icon: '⌂', art: 'home.webp', position: [35, 54], description: 'Гардероб и тетрадь для учёбы.' },
  yui: { name: 'Дом Юи', japanese: 'ゆいのいえ', icon: '⌂', art: 'yui.webp', position: [69, 51], description: 'В гостях у новой подруги.' },
  park: { name: 'Парк', icon: '♣', position: [22, 30], art: 'park.webp' },
  library: { name: 'Библиотека', icon: '▤', position: [18, 75], art: 'library.webp' },
  grocery: { name: 'Продукты', icon: '▥', position: [41, 77], art: 'grocery.webp' },
  boutique: { name: 'Бутик', japanese: 'ふくや', icon: '♧', art: 'boutique.webp', position: [73, 77], description: 'Одежда и аксессуары за игровые йены.' },
};

export const lessons = [
  { id: 'a', title: 'Гласные', kana: ['あ', 'い', 'う', 'え', 'お'], readings: ['a', 'i', 'u', 'e', 'o'], words: [['あお', 'ao', 'синий'], ['いえ', 'ie', 'дом']] },
  { id: 'ka', title: 'Ряд ка', kana: ['か', 'き', 'く', 'け', 'こ'], readings: ['ka', 'ki', 'ku', 'ke', 'ko'], words: [['かお', 'kao', 'лицо'], ['こえ', 'koe', 'голос']] },
  { id: 'sa', title: 'Ряд са', kana: ['さ', 'し', 'す', 'せ', 'そ'], readings: ['sa', 'shi', 'su', 'se', 'so'], words: [['すし', 'sushi', 'суши'], ['せかい', 'sekai', 'мир']] },
  { id: 'ta', title: 'Ряд та', kana: ['た', 'ち', 'つ', 'て', 'と'], readings: ['ta', 'chi', 'tsu', 'te', 'to'], words: [['ちかてつ', 'chikatetsu', 'метро'], ['て', 'te', 'рука']] },
  { id: 'na', title: 'Ряд на', kana: ['な', 'に', 'ぬ', 'ね', 'の'], readings: ['na', 'ni', 'nu', 'ne', 'no'], words: [['ねこ', 'neko', 'кошка'], ['いぬ', 'inu', 'собака']] },
  { id: 'ha', title: 'Ряд ха', kana: ['は','ひ','ふ','へ','ほ'], readings: ['ha','hi','fu','he','ho'], words: [['はな','hana','цветок'], ['ほし','hoshi','звезда']] },
  { id: 'ma', title: 'Ряд ма', kana: ['ま','み','む','め','も'], readings: ['ma','mi','mu','me','mo'], words: [['まち','machi','городок'], ['うみ','umi','море']] },
  { id: 'ya', title: 'Ряд я', kana: ['や','ゆ','よ'], readings: ['ya','yu','yo'], words: [['やま','yama','гора'], ['ゆめ','yume','сон'], ['よこ','yoko','сбоку']] },
  { id:'ra', title:'Ряд ра', kana:['ら','り','る','れ','ろ'], readings:['ra','ri','ru','re','ro'], words:[['そら','sora','небо'],['とり','tori','птица'],['はる','haru','весна'],['あれ','are','вон то'],['しろ','shiro','белый цвет']] },
];

export const items = [
  { id: 'uniform', name: 'Матроска', icon: '🎀', slot: 'clothing', price: 0, color: '#253e83' },
  { id: 'cardigan', name: 'Кардиган', icon: '🧥', slot: 'clothing', price: 80, color: '#efb0b9' },
  { id: 'casual', name: 'Повседневный комплект', icon: '👕', slot: 'clothing', price: 120, color: '#99d6ed' },
  { id: 'bob', name: 'Каре', icon: '✂', slot: 'hair', price: 0, color: '#2d2549' },
  { id: 'ponytail', name: 'Хвостик', icon: '🎗', slot: 'hair', price: 90, color: '#a16b51' },
];

export const quests = [
  { id: 'boxes', text: 'Найти синий альбом' },
  { id: 'picture', text: 'Выбрать рисунок для рамки' },
  { id: 'lesson', text: 'Прочитать карточки с мамой' },
];
