const categories = [
  ['Asosiy taomlar','Основные блюда'], ['Salatlar','Салаты'],
  ['Non va shirinliklar','Хлеб и десерты'], ['Ichimliklar','Напитки']
]

// The array index is also the photo name and the saved portion key.
const dishes = [
  [0,52000,400,'Toshkent oshi','Ташкентский плов','Guruch, mol go‘shti, sabzi, no‘xat, mayiz va sarimsoq','Рис, говядина, морковь, нут, изюм и чеснок'],
  [0,78000,350,'Qozon kabob','Казан-кабоб','Qo‘y go‘shti, kartoshka, qizil piyoz va zira','Баранина, картофель, красный лук и зира'],
  [0,44000,300,'Manti','Манты','Yupqa xamir, mol go‘shti, piyoz va qaymoq','Тонкое тесто, говядина, лук и сметана'],
  [0,46000,450,'Lag‘mon','Лагман','Cho‘zma ugra, mol go‘shti, qalampir va ko‘katlar','Тянутая лапша, говядина, сладкий перец и зелень'],
  [1,18000,180,'Achchiq-chuchuk','Ачичук','Pomidor, piyoz, achchiq qalampir va rayhon','Помидоры, лук, острый перец и базилик'],
  [1,16000,150,'Suzma','Сузьма','Suzilgan qatiq, shivit va dengiz tuzi','Сцеженный катык, укроп и морская соль'],
  [1,24000,200,'Bahor','Бахор','Bodring, rediska, tuxum va salat barglari','Огурец, редис, яйцо и салатные листья'],
  [2,8000,250,'Tandir noni','Лепёшка из тандыра','Bug‘doy uni, xamirturush, kunjut va tuz','Пшеничная мука, дрожжи, кунжут и соль'],
  [2,26000,160,'Chak-chak','Чак-чак','Qovurilgan xamir, asal va yong‘oq','Обжаренное тесто, мёд и грецкий орех'],
  [2,18000,120,'Nisholda','Нишалда','Tuxum oqi, shakar va yetmak ildizi','Яичный белок, сахар и корень етмака'],
  [3,10000,600,'Ko‘k choy','Зелёный чай','Yirik bargli ko‘k choy, bir choynak','Крупнолистовой зелёный чай, один чайник'],
  [3,10000,600,'Qora choy','Чёрный чай','Bargli qora choy, bir choynak','Листовой чёрный чай, один чайник'],
  [3,14000,300,'Kompot','Компот','Olma, olcha va shakar','Яблоки, вишня и сахар']
].map(([category,price,size,uz,ru,ingredients,ingredientsRu],id) =>
  ({id,category,price,size,name:[uz,ru],ingredients:[ingredients,ingredientsRu]}))

const branches = [
  {name:'Ko‘kcha',photo:'kokcha',district:['Shayxontohur tumani','Шайхантахурский район'],hours:'11:00 – 23:00'},
  {name:'Yunusobod',photo:'yunusobod',district:['Yunusobod tumani','Юнусабадский район'],hours:'10:00 – 23:00'}
]

const sections = ['menu','salatlar','non-va-shirinliklar','ichimliklar']
const stories = [
  ['toshkent-oshi',
    'Sabzini uzun qilib to‘g‘raymiz. Guruchni go‘sht va sabzi ustiga solib, past olovda damlaymiz. Lagan o‘rtasiga bir bosh sarimsoq qo‘yamiz.',
    'Морковь режем длинной соломкой. Поверх мяса и моркови выкладываем рис и даём ему дойти под крышкой. В центр лягана кладём целую головку чеснока.',[4,7,10]],
  ['qozon-kabob',
    'Avval kartoshkani qizartirib olamiz. Keyin uni qo‘y go‘shti bilan qozonda dimlaymiz. Ustiga yupqa to‘g‘ralgan piyoz sepamiz.',
    'Сначала обжариваем картофель до золотистой корочки. Потом томим его в казане с бараниной. Перед подачей добавляем тонкие кольца красного лука.',[5,4,11]],
  ['manti',
    'Xamirni yupqa yoyamiz, ichiga mayda chopilgan go‘sht va piyoz solamiz. Mantini bug‘da pishirib, yoniga qaymoq qo‘yamiz.',
    'В тонкое тесто заворачиваем рубленую говядину с луком. Готовим на пару, чтобы внутри осталось побольше бульона. Рядом кладём ложку сметаны.',[5,6,12]],
  ['lagmon',
    'Ugrani qo‘lda cho‘zamiz. Kosaga suzib, ustiga go‘sht va sabzavotli issiq qayla quyamiz. Oxirida yangi ko‘kat sepamiz.',
    'Лапшу вытягиваем вручную. Укладываем в глубокую касу и заливаем горячей подливой с говядиной и сладким перцем. Зелень рубим перед самой подачей.',[7,4,10]],
  ['achchiq-chuchuk',
    'Pomidor bilan piyozni juda yupqa to‘g‘raymiz. Pomidorning o‘z suvi salatga yetadi. Rayhon va bir oz achchiq qalampir qo‘shamiz.',
    'Помидоры и лук нарезаем почти прозрачными ломтиками. Заправкой служит сам томатный сок. Для аромата добавляем фиолетовый базилик и немного острого перца.',[0,1,7]],
  ['suzma',
    'Qatiqning zardobini sizdirib, quyuq suzma tayyorlaymiz. Shivit bilan aralashtiramiz. Issiq nonni ushatib, suzmaga botirib ko‘ring.',
    'Даём сыворотке стечь, пока катык не станет густым. Вмешиваем свежий укроп и щепотку соли. Попробуйте зачерпнуть сузьму кусочком горячей лепёшки.',[7,1,2]],
  ['bahor',
    'Bodring va rediskani yupqa qilib kesamiz. Qarsildoq salat barglari ustiga terib, qaynatilgan tuxum bilan tortamiz.',
    'Тонкие кружочки огурца и редиса раскладываем на хрустящих листьях салата. Сверху кладём дольки варёного яйца.',[2,3,12]],
  ['tandir-noni',
    'Nonning o‘rtasiga chekich bilan gul bosamiz, chetini esa qalin qoldiramiz. Tandirdan uziboq dasturxonga olib chiqamiz.',
    'В середине лепёшки выбиваем узор чекичем, а края оставляем пышными. В тандыре они покрываются румяной корочкой. Приносим горячей, чтобы разломить руками.',[5,0,3]],
  ['chak-chak',
    'Mayda xamir bo‘laklarini qovurib, hali iliqligida asal bilan aralashtiramiz. Ustiga maydalangan yong‘oq sepamiz.',
    'Маленькие кусочки теста обжариваем до хруста и ещё тёплыми смешиваем с мёдом. Собираем горкой и посыпаем колотым грецким орехом.',[11,10,9]],
  ['nisholda',
    'Yetmak ildizidan qaynatma tayyorlaymiz. Tuxum oqini shakar qiyomi bilan ko‘pirtirib, yengil, oppoq nisholdani piyolada tortamiz.',
    'Для нишалды варим отвар из корня етмака. Взбиваем белки с сиропом, пока пена не начнёт держать форму. Раскладываем по маленьким пиалам.',[10,11,8]],
  ['kok-choy',
    'Choynakni avval qaynoq suv bilan chayamiz. Ko‘k choyni qisqa damlab, piyolalarga oz-ozdan quyamiz.',
    'Прогреваем чайник горячей водой и ненадолго оставляем листья настояться. Светлый настой разливаем понемногу, чтобы чай в пиале не остывал.',[0,9,8]],
  ['qora-choy',
    'Qora choyni chinni choynakda damlaymiz. To‘q qahrabo rangli, biroz taxir choy asal qo‘shilgan chak-chakka juda mos.',
    'Завариваем листья в фарфоровом чайнике. У настоя глубокий янтарный цвет и лёгкая терпкость, которая особенно хороша с медовым чак-чаком.',[8,9,7]],
  ['kompot',
    'Olma tilimlarini olcha bilan qaynatamiz. Mevalarni kompotda sovitamiz, shunda olchaning nordon ta’mi yaxshiroq seziladi.',
    'Варим яблочные дольки с вишней. Даём компоту остыть вместе с фруктами, чтобы он набрал цвет и сохранил вишнёвую кислинку.',[1,2,6]]
]
dishes.forEach((dish,i)=>{
  const [slug,uz,ru,pairings]=stories[i]
  Object.assign(dish,{slug,description:[uz,ru],pairings})
})
const catalogue={categories,sections,dishes,branches}
if(typeof module!=='undefined') module.exports=catalogue

