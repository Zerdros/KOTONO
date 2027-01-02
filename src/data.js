export const locations = {
  shrine:{name:'Храм',icon:'⛩',position:[22,15],art:'shrine.webp'},
  tram: { name:'Трамвай', icon:'🚋', position:[54,43], art:'tram.webp' },
  bridge: { name: 'Мост', icon: '⌒', position: [80, 21], art: 'bridge.webp' },
  school: { name: 'Школа', icon: '▦', art: 'school.webp', position: [51, 24] },
  home: { name: 'Дом Кото', icon: '⌂', art: 'home.webp', position: [35, 54] },
  yui: { name: 'Дом Юи', icon: '⌂', art: 'yui.webp', position: [69, 51] },
  park: { name: 'Парк', icon: '♣', position: [22, 30], art: 'park.webp' },
  library: { name: 'Библиотека', icon: '▤', position: [18, 75], art: 'library.webp' },
  grocery: { name: 'Продукты', icon: '▥', position: [41, 77], art: 'grocery.webp' },
  boutique: { name: 'Подарки', icon: '☆', art: 'boutique.webp', position: [73, 77] },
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
  { id:'wa', title:'わ・を・ん', kana:['わ','を','ん'], readings:['wa','o','n'], words:[['わたし','watashi','я'],['ほん','hon','книга']] },
  { id:'ga', title:'Ряд га', voiced:true, kana:['が','ぎ','ぐ','げ','ご'], readings:['ga','gi','gu','ge','go'], words:[
    ['かぎ','kagi','ключ'],['ごはん','gohan','варёный рис, еда'],['たまご','tamago','яйцо'],['りんご','ringo','яблоко'],
    ['ごめんね','gomen ne','прости'],['ありがとう','arigatō','спасибо'],
  ] },
  { id:'za', title:'Ряд дза', voiced:true, kana:['ざ','じ','ず','ぜ','ぞ'], readings:['za','ji','zu','ze','zo'], words:[
    ['みず','mizu','вода'],['ちず','chizu','карта'],['かぜ','kaze','ветер'],
    ['すごい','sugoi','ух ты!'],['いいね','ii ne','хорошая идея'],
  ] },
  { id:'da', title:'Ряд да', voiced:true, kana:['だ','ぢ','づ','で','ど'], readings:['da','ji','zu','de','do'], words:[
    ['だれ','dare','кто'],['どこ','doko','где'],['どうぞ','dōzo','вот, держи'],['どうも','dōmo','спасибо за небольшую услугу'],
  ] },
  { id:'ba', title:'Ряд ба', voiced:true, kana:['ば','び','ぶ','べ','ぼ'], readings:['ba','bi','bu','be','bo'], words:[
    ['かばん','kaban','сумка'],['べんとう','bentō','обед с собой'],['すみません','sumimasen','извините'],
  ] },
  { id:'pa', title:'Ряд па', voiced:true, kana:['ぱ','ぴ','ぷ','ぺ','ぽ'], readings:['pa','pi','pu','pe','po'], words:[
    ['ただいま','tadaima','я дома'],['おかえり','okaeri','с возвращением'],['えんぴつ','enpitsu','карандаш'],['さんぽ','sanpo','прогулка'],
  ] },
];
export const basicKana = lessons.filter(l=>!l.voiced).flatMap(l=>l.kana);

export const items = [
  { id:'stars', name:'Звёзды на потолок', price:100, note:'Светятся над кроватью' },
  { id:'candy', name:'Конфеты для Юи', price:150, note:'История в дневнике', quest:'walk', chapter:2 },
  { id:'stamps', name:'Морские марки', price:190, note:'Украсят дневник' },
  { id:'cat', name:'Кот на счастье', price:250, note:'На магнитофон у кровати' },
  { id:'print', name:'Печать снимка', price:300, note:'Пятеро друзей на стене', quest:'photo', chapter:15 },
  { id:'lights', name:'Гирлянда', price:350, note:'Тёплый свет у окна' },
];

export const quests = [
  { id: 'boxes', text: 'Найти синий альбом' },
  { id: 'picture', text: 'Выбрать рисунок для рамки' },
  { id: 'lesson', text: 'Прочитать карточки с мамой' },
];
