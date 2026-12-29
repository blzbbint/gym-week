// Languages. Mongolian is the default. Page text: Mongolian in index.html, English in PAGE_EN below.
// Exercises and days: English in plan.js, Mongolian in DAYS_MN and MOVES_MN below.
// To fix a translation, edit the matching line below. tools/check_lang.mjs reports anything missing.
export const UI = {
  en: {
    title: 'Back, glutes and waist week', about: 'A 7-day beginner gym plan for back, glutes and waist. Every exercise shown in interactive 3D.', day: n => `Day ${n}`, dayTitle: (n, t) => `Day ${n}. ${t}.`, restTile: 'No gym. Sleep, eat and walk.',
    weeks: ['Weeks 1–2', 'Week 3 on'], sets: 'sets', rest: 'rest', helps: m => `${m} helps`, feel: 'Feel it', avoid: 'Avoid', video: 'Watch it in the video', photos: 'See real photos',
    done: 'Sets done today', set: n => `Set ${n}`, log: 'My weight and seat', logHint: '15 kg, seat 4', labels: 'Labels', play: 'Play', pause: 'Pause',
    views: { best: 'Best', front: 'Front', side: 'Side', back: 'Back', feet: 'Feet', head: 'Head' },
    words: { start: 'Start', finish: 'Finish', middle: 'Moving', up: ['Lift', 'Squeeze', 'Lower'], down: ['Lower', 'Hold', 'Lift'], hold: ['Lift', 'Hold', 'Lower'], press: ['Press', 'Hold', 'Return'] },
    aria: { days: 'Days', which: 'Which week', view: 'Camera view', muscles: 'Muscles', range: 'Move through the exercise', still: n => `${n}, finish position`, scene: n => `3D view of the ${n.toLowerCase()}, moving from start to finish` },
    muscles: { glute: 'Glutes', gmed: 'Side glutes', ham: 'Hamstrings', adductor: 'Inner thighs', lat: 'Lats', midback: 'Middle back', abs: 'Abs', oblique: 'Side waist', quad: 'Front thighs', chest: 'Chest', delt: 'Front shoulders', tricep: 'Triceps' }
  },
  mn: {
    title: 'Нуруу, өгзөг, бэлхүүсний 7 хоног', about: 'Нуруу, өгзөг, бэлхүүсний 7 хоногийн хөтөлбөр. Анхлан суралцагчдад зориулж, дасгал бүрийг 3D-ээр харуулна.', day: n => `${n}-р өдөр`, dayTitle: (n, t) => `${n}-р өдөр. ${t}.`, restTile: 'Заал байхгүй. Унтаж, хооллож, алхана.',
    weeks: ['1–2 долоо хоног', '3-аас хойш'], sets: 'сет', rest: 'амралт', helps: m => `${m} (туслах)`, feel: 'Мэдрэх', avoid: 'Болохгүй', video: 'Видеог үзэх', photos: 'Бодит зураг үзэх',
    done: 'Өнөөдөр хийсэн сет', set: n => `${n}-р сет`, log: 'Миний жин ба суудал', logHint: '15 кг, суудал 4', labels: 'Нэрс', play: 'Тоглуулах', pause: 'Зогсоох',
    views: { best: 'Ерөнхий', front: 'Урд', side: 'Хажуу', back: 'Ар', feet: 'Хөл', head: 'Толгой' },
    words: { start: 'Эхлэл', finish: 'Төгсгөл', middle: 'Дунд', up: ['Хүчлэх', 'Чангалах', 'Буцаах'], down: ['Доошлох', 'Барих', 'Босох'], hold: ['Өргөх', 'Барих', 'Буулгах'], press: ['Түлхэх', 'Барих', 'Буцаах'] },
    aria: { days: 'Өдрүүд', which: 'Аль 7 хоног', view: 'Харах өнцөг', muscles: 'Булчин', range: 'Хөдөлгөөнийг гараар гүйлгэх', still: n => `${n}, төгсгөлийн байрлал`, scene: n => `${n}: эхлэлээс төгсгөл хүртэлх 3D хөдөлгөөн` },
    muscles: { glute: 'Өгзөг', gmed: 'Өгзөгний хажуу', ham: 'Гуяны ар', adductor: 'Гуяны дотор', lat: 'Нурууны өргөн булчин', midback: 'Нурууны дунд', abs: 'Гэдэс', oblique: 'Бэлхүүсний хажуу', quad: 'Гуяны урд', chest: 'Цээж', delt: 'Мөрний урд', tricep: 'Гарын ар' }
  }
};

// Fixed page text in English, matched to data-t="…". The Mongolian is in index.html itself.
export const PAGE_EN = {
  brand: 'Gym week',
  h1: 'Your first gym week.',
  lead: 'Back, glutes and waist. Four lifting days, two easy days and one rest day, with every exercise in 3D.',
  start: 'Start day 1',
  how: 'How to pick a weight',
  red: 'Red is the muscle doing the work',
  blue: 'Blue is what you touch or adjust',
  drag: 'Drag any exercise to turn it',
  week: 'The week.',
  weekLead: 'Glutes and back each come up twice, with a gap to recover.',
  basics: 'Before you touch a machine.',
  pickH: 'Pick the weight',
  pickP: 'Weight stack: push the pin fully into a hole. Start near the top, which is light. Plates: start with none. The last 2–3 reps should feel hard with your form unchanged. If you hit the top rep number easily in every set, go up one step next time. If you swing or arch, go down.',
  warmH: 'Warm up',
  warmP: 'Walk for 5 minutes. Then do one very light set of 15 on the first machine.',
  repsH: 'Reps and sets',
  repsP: 'One full movement is a rep. Three sets of 10 means 10 reps, rest, three times. Lift for about 1 second and lower for 2.',
  waistH: 'About the waist',
  waistP: 'Core work strengthens your middle, but don’t count on it to burn waist fat. <a href="https://doi.org/10.5114/HM.2022.110373">A 2022 review of 13 studies</a> found no fat loss specific to the trained area. <a href="https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10680576/">One small 2023 trial in men</a> disagrees. A fuller back and glutes also make the waist look smaller by comparison.',
  threeH: 'Only 3 days?',
  threeP: 'Do days 1, 2 and 4, with a day off between them when you can.',
  stopH: 'When to stop',
  stopP: 'Stop if you feel sharp or joint pain, numbness or dizziness. Muscle burn, and soreness for 1–3 days, are normal. If soreness changes your form, take the next lifting day off. If you are pregnant, injured or have a health condition, check with a doctor first.',
  foot1: 'Exercises come from three videos: <a href="https://www.youtube.com/shorts/i58lU4-nntk">glutes and hamstrings</a> by Calisthenics For Beginners, <a href="https://www.youtube.com/shorts/e7_zkMK53AU">hip thrust machine</a> by Sarahndorough and <a href="https://www.youtube.com/watch?v=jmAKeW0Wssc">back workout</a> by MDJ FITNESS. The leg press, chest press, core exercises, weekly order, hip thrust sets and lighter first two weeks were added here.',
  foot2: '3D body from <a href="https://github.com/makehumancommunity/makehuman">MakeHuman</a> (CC0), drawn with <a href="https://threejs.org">three.js</a>. Machines are generic, so yours may look a little different. Weights and ticked sets are saved only in this browser.'
};

export const DAYS_MN = [
  { title: 'Өгзөг', short: 'Өгзөг', time: '45 мин', text: 'Ядраагүй байхдаа ташаа өргөх дасгалаас эхэлнэ.' },
  { title: 'Нуруу', short: 'Нуруу', time: '50 мин', text: 'Суниалт хамгийн хэцүү тул эхэнд хийнэ.' },
  { title: 'Гэдэс, бэлхүүс ба алхалт', short: 'Гэдэс', time: '35 мин', text: 'Хөнгөн өдөр. Гүйлтийн зам дээр бага зэргийн налуутай, ярьж чадахуйц хурдаар 20 минут алхана. Дараа нь гэдэсний дасгалаа хийнэ.' },
  { title: 'Өгзөг, гантельтай', short: 'Өгзөг', time: '55 мин', text: 'Өнөөдөр гантельтай хоёр дасгал бий. Хөнгөн гантель сонгож, нуруугаа толинд хянана.' },
  { title: 'Нуруу ба цээж', short: 'Нуруу', time: '45 мин', text: 'Цээжээр түлхэх дасгал нь олон таталтыг тэнцвэржүүлнэ. Энэ болон нэг гараар дээрээс татах дасгал өнөөдөр шинэ тул аажуухан хийнэ.' },
  { title: 'Гэдэс, бэлхүүс ба алхалт', short: 'Гэдэс', time: '35 мин', text: '3-р өдөртэй адил, харин Паллоф түлхэлтийн оронд гэдэсний таталт хийнэ. Заавал биш тул ядарсан бол алгасаж болно.' },
  { title: 'Амралт', short: 'Амралт', time: '', text: 'Заал байхгүй. Сайн унтаж, хэвийн хооллож, хүсвэл аажуухан алхана. Дараа долоо хоногт хөтөлбөрөө давтаж, нэг давталт эсвэл нэг шат жин нэмж үзнэ.' }
];

export const MOVES_MN = {
  legpress: { name: 'Хөлөөр түлхэх тренажёр', unit: 'давталт', rest: '2 мин', warn: 'Хоосон тавцан нь өөрөө хүнд. Эхний сетээ дискгүй хийнэ.', steps: ['Нуруу, ташаагаа зөөлөвчид бүрэн наан сууна.', 'Хөлөө тавцангийн дунд, ташааны өргөнтэй зайтай тавина.', 'Тавцанг бага зэрэг түлхээд, хамгаалалтын бариулыг гадагш эргүүлнэ.', 'Ташаагаа суудлаас хөндийрүүлэлгүй өвдгөө 90 градус орчим нугална.', 'Бүтэн тавхайгаараа түлхэж, хөлөө бараг шулуун болгоно. Дуусаад хамгаалалтын бариулыг буцааж дотогш эргүүлнэ.'], feel: 'Гуяны урд тал ба өгзөг.', avoid: 'Өвдгөө хүчтэй түгжих, ташаагаа суудлаас хөндийрүүлэх.' },
  chest: { name: 'Цээжээр түлхэх тренажёр', unit: 'давталт', rest: '60–90 сек', steps: ['Бариул цээжний дунд хэсэгтэй нэг түвшинд байхаар суудлаа тохируулна.', 'Нуруу, толгойгоо зөөлөвчид наан сууж, тавхайгаа шалан дээр хавтгай тавина.', 'Гараа бараг шулуун болтол бариулыг урагш түлхэнэ.', 'Цээж бага зэрэг сунах хүртэл аажмаар буцаана.'], feel: 'Цээж, мөрний урд тал, гарын ар булчин.', avoid: 'Мөрөө хавчих, нуруугаа зөөлөвчөөс хөндийрүүлэх.' },
  pallof: { name: 'Паллоф түлхэлт', unit: 'давталт, тал бүрд', rest: '60 сек', steps: ['Кабелийг цээжний түвшинд тохируулж, нэг бариул залгана. Хөнгөн жин сонгоно.', 'Тренажёрт хажуугаараа, нэг алхмын зайд зогсоно. Бариулыг хоёр гараараа цээжиндээ барина.', 'Гараа эгц урагш түлхээд 2 секунд барина. Кабель биеийг тань эргүүлэх ёсгүй.', 'Гараа аажмаар буцаана. Нэг талаа дуусгаад эргэж зогсоно.'], feel: 'Биеэ эргүүлэхгүй барих үед бэлхүүсний гүнд.', avoid: 'Тренажёраас холдож налах, эсвэл түүн рүү мушгирах.' },
  thrust: { name: 'Ташаа өргөх тренажёр', unit: 'давталт', rest: '2 мин', steps: ['Нуруугаа зөөлөвчид наан сууна. Онгоцны суудлын бүс шиг ташаандаа бүсээ бүсэлнэ.', 'Хөлөө ташааны өргөнтэй зайтай, урагшаа тавина. Дээд байрлалд шилбэ бараг босоо байх ёстой.', 'Хамгаалалтын хөшүүрэгтэй бол суллана.', 'Ташаагаа өвдөгний түвшинд хүртэл өргөнө. 1 секунд чангалаад, бүрэн буулгана.'], feel: 'Өгзөг. Гуяанд илүү мэдрэгдвэл хөлөө бага зэрэг урагшлуулна.', avoid: 'Нуруугаа нумлах, өвдгөө дотогш унагах.' },
  abd: { name: 'Суугаа гуя дэлгэх тренажёр', unit: 'давталт', rest: '60–90 сек', steps: ['Суудалд нуруугаа бүрэн наан сууж, зөөлөвчийг өвдөгнийхөө гадна талд байрлуулна.', 'Хөл ойрхон байрлалаас эхлэхээр хөшүүргийг тохируулна.', 'Өвдгөө эвтэйхэн хэмжээнд хоёр тийш дэлгэнэ. 1 секунд барина.', 'Аажмаар буцаана. Жинг цохиулж болохгүй.'], feel: 'Өгзөгний дээд, гадна тал.', avoid: 'Хэт хүнд жингээр савлаж хийх.' },
  scurl: { name: 'Суугаа хөл нугалах тренажёр', unit: 'давталт', rest: '60–90 сек', steps: ['Өвдгөө тренажёрын эргэдэг тэнхлэгтэй нэг шугамд байрлуулна.', 'Булыг өсгийнхөө яг дээр тавьж, гуяны зөөлөвчийг доошлуулан түгжинэ.', 'Өсгийгөө доош, суудлын доогуур татна.', 'Хөлөө бараг шулуун болтол аажмаар буцаана.'], feel: 'Гуяны ар тал.', avoid: 'Ташаагаа суудлаас хөндийрүүлэх.' },
  bridge: { name: 'Өгзөгний гүүр', unit: 'давталт', rest: '60–90 сек', steps: ['Дэвсгэр дээр дээшээ харж хэвтээд өвдгөө нугална. Тавхайгаа ташаандаа ойрхон, хавтгай тавина.', 'Өсгийгөөрөө түлхэж ташаагаа өргөнө.', 'Мөрнөөс өвдөг хүртэл шулуун шугам болгоод 1 секунд чангална.', 'Хяналттай буулгана.'], feel: 'Өгзөг.', avoid: 'Ташааны оронд нурууны доод хэсгээ дээш түлхэх.' },
  pull: { name: 'Туслалттай суниалтын тренажёр', reps: '10 хүртэл', unit: 'давталт', rest: '2 мин', warn: 'Энэ тренажёрын жин урвуу ажилладаг. Жин их байх тусам амархан. Биеийн жингийнхээ 70 орчим хувиас эхэлнэ.', steps: ['Тээглүүрийг хийж жингээ сонгоно.', 'Бариулаас барьж, нэг өвдгөө зөөлөвч дээр тавиад, дараа нь нөгөөг нь тавина.', 'Гэдсээ чангалж, цээжээ бариул руу татна.', 'Гараа шулуун болтол доошилно. Зөөлөвч дээш үсэрдэг тул хөлөө нэг нэгээр нь буулгана.'], feel: 'Суганы доорх, нурууны хоёр тал.', avoid: 'Хөнгөн юм шиг харагдсан тул бага тоо сонгох. Тэр нь хамгийн хүнд тохиргоо.' },
  lat: { name: 'Дээрээс доош татах тренажёр', unit: 'давталт', rest: '60–90 сек', steps: ['Гуяны зөөлөвчийг хөлөө сайтар дарж барихаар тохируулна.', 'Бариулыг мөрнөөсөө арай өргөн, алгаа урагш харуулан барина.', 'Бага зэрэг хойш налж, тохойгоо хавирга руугаа доош татна.', 'Бариул эрүүний яг доор ирэхэд зогсоод, нуруу сунах хүртэл буцааж дээшлүүлнэ.'], feel: 'Нурууны хоёр тал.', avoid: 'Савлах, бариулыг хүзүүний ард татах.' },
  row: { name: 'Суугаа кабель татах', unit: 'давталт', rest: '60–90 сек', steps: ['V хэлбэрийн бариул залгаж, алгаа өөд өөдөөс нь харуулна.', 'Хөлөө тулгуурт тавьж, өвдгөө бага зэрэг нугалж, цээжээ тэнэгэр барина.', 'Бариулыг хүйс рүүгээ татаж, хоёр далаа хооронд нь шахна.', 'Нуруугаа бөгтийлгөлгүй аажмаар урагш сунгана.'], feel: 'Нурууны дунд хэсэг.', avoid: 'Жинг хөдөлгөх гэж биеэрээ урагш хойш савлах.' },
  push: { name: 'Шулуун гараар доош татах', unit: 'давталт', rest: '60–90 сек', steps: ['Кабелийг хамгийн дээр тохируулж, шулуун бариул залгана.', 'Нэг алхам ухарч, гараа сунган бага зэрэг урагш тонгойно.', 'Тохойгоо бараг шулуун барьж, бариулыг гуя хүртэл доош татна.', 'Нүдний түвшин хүртэл аажмаар буцааж дээшлүүлнэ.'], feel: 'Суганы доор, биеийн хоёр тал.', avoid: 'Тохойгоо нугалах. Тэгвэл гарын дасгал болчихно.' },
  high: { name: 'Нэг гараар дээрээс татах', unit: 'давталт, гар бүрд', rest: '60–90 сек', steps: ['Цээжээ зөөлөвчид тулгаад бариулд арай ядан хүрэхээр суудлаа тохируулна.', 'Нэг бариулаас барьж, тэр гар, мөрөө урагш сунгана.', 'Тохойгоо доош, хойш татна.', 'Аажмаар буцааж бүрэн сунгана. Сет дууссаны дараа гараа солино.'], feel: 'Нурууны хажуу ба дээд хэсэг.', avoid: 'Давталтаа дуусгах гэж биеэ мушгих.', note: 'Тренажёр байхгүй юу? Дээд кабелийн дэргэд өвдөглөж, нэг бариулаар татна.' },
  dl: { name: 'Гантельтай тонгойлт', unit: 'давталт', rest: '60–90 сек', steps: ['Гантелиудаа гуяныхаа урд барьж эгц зогсоод, өвдгөө бага зэрэг суллана.', 'Хаалгыг ташаагаараа хааж буй мэт ташаагаа эгц хойш түлхэнэ.', 'Гантелиудаа хөлдөө ойрхон, шилбэний дунд хүртэл буулгана. Нуруу шулуун байна.', 'Ташаагаа урагш түлхэж босно.'], feel: 'Гуяны ар тал сунаж, дараа нь өгзөг ажиллана.', avoid: 'Нуруугаа бөгтийлгөх. Зөвхөн нуруугаа шулуун барьж чадах хэмжээнд доошилно.' },
  sumo: { name: 'Гантельтай сумо суулт', unit: 'давталт', rest: '60–90 сек', steps: ['Хөлөө өргөн тавьж, хөлийн хуруугаа гадагш харуулна.', 'Нэг гантелийг хоёр гараараа хөлийнхөө завсар барина.', 'Өвдгөө хөлийн хурууны чиглэлд байлгаж, эгц доош сууна.', 'Шалыг түлхэж байгаа мэт босно.'], feel: 'Өгзөг ба гуяны дотор тал.', avoid: 'Өвдөг дотогш орох, өсгий хөндийрөх.' },
  lcurl: { name: 'Хэвтээ хөл нугалах тренажёр', unit: 'давталт', rest: '60–90 сек', steps: ['Доошоо харж хэвтээд, өвдгөө зөөлөвчийн ирмэгээс дөнгөж гаргана.', 'Булыг өсгийнхөө яг дээр тохируулна.', 'Өсгийгөө өгзөг рүүгээ татна.', 'Аажмаар буулгана.'], feel: 'Гуяны ар тал.', avoid: 'Ташаагаа хөндийрүүлэх.', note: 'Видеон дээр хөлийн завсар гантель хавчиж хийдэг. Тренажёр дээр сурахад амархан.' },
  kick: { name: 'Хөлөө хойш өргөх', unit: 'давталт, хөл бүрд', rest: '60–90 сек', steps: ['Шагайны оосрыг хамгийн доод кабельд залгана. Заалд өгзөгний тренажёр байвал түүнийг ашиглаж болно.', 'Тулгуураас барьж, бага зэрэг урагш нална.', 'Нэг хөлөө савлалгүй эгц хойш түлхэнэ.', 'Аажмаар буцаана. Нэг хөлөө дуусгаад нөгөөг нь хийнэ.'], feel: 'Хөдөлж буй хөлийн талын өгзөг.', avoid: 'Илүү өндөр өргөх гэж нурууны доод хэсгээ нумлах.' },
  splank: { name: 'Хажуугийн планк', unit: 'секунд, тал бүрд', rest: '60 сек', steps: ['Хажуугаараа хэвтэж, тохойгоо мөрнийхөө доор тавина.', 'Биеэ нэг шулуун шугам болгож ташаагаа өргөнө.', 'Хэвийн амьсгалж, байрлалаа барина.'], feel: 'Бэлхүүсний хажуу тал.', avoid: 'Ташаа доошоо унжих. Хэцүү бол өвдгөө нугалж, өвдөг дээрээ тулна.' },
  crunch: { name: 'Гэдэсний таталт, хөл сандал дээр', unit: 'давталт', rest: '60 сек', steps: ['Дээшээ харж хэвтээд шилбээ сандал дээр тавина.', 'Хурууны үзүүрээ чихнийхээ хажууд байрлуулна.', 'Амьсгалаа гаргаж, зөвхөн мөрөө шалнаас өргөнө.', 'Аажмаар буулгана.'], feel: 'Гэдэсний урд тал.', avoid: 'Толгойгоо гараараа урагш татах.' },
  hipr: { name: 'Урвуу гэдэсний таталт', unit: 'давталт', rest: '60 сек', steps: ['Дэвсгэр дээр хэвтэж, гараа биеийнхээ хажууд тавиад өвдгөө нугална.', 'Өвдгөө цээж рүүгээ ойртуулж, ташаагаа шалнаас өргөнө.', 'Нуруугаа нумлалгүй аажмаар буулгана.'], feel: 'Гэдэсний доод хэсэг.', avoid: 'Хөлөө савлаж хүч авах.' }
};

// Labels drawn on the 3D scenes, keyed by the English text in gym.js
export const TAGS_MN = {
  'Belt pad': 'Бүсний зөөлөвч', 'Back pad': 'Нурууны зөөлөвч', 'Foot plate': 'Хөлийн тавцан', 'Foot plates': 'Хөлийн тулгуур', 'Knee pad': 'Өвдөгний зөөлөвч', 'Knee pads': 'Өвдөгний зөөлөвч', 'Thigh pad': 'Гуяны зөөлөвч', 'Thigh pads': 'Гуяны зөөлөвч', 'Chest pad': 'Цээжний зөөлөвч',
  'Handle': 'Бариул', 'Handles': 'Бариул', 'Bar': 'Бариул', 'Roller': 'Бул', 'Weight pin': 'Жингийн тээглүүр', 'Bench': 'Сандал', 'Dumbbell': 'Гантель', 'Dumbbells': 'Гантель', 'Ankle strap': 'Шагайны оосор', 'Hold here': 'Эндээс барина',
  'Shoulders stay down': 'Мөр доор байна', 'Push through heels': 'Өсгийгөөр түлхэнэ', 'Flat back': 'Шулуун нуруу', 'Knees over toes': 'Өвдөг хурууны чиглэлд', 'Knees just off the pad': 'Өвдөг ирмэгээс гадна', 'One straight line': 'Нэг шулуун шугам', 'Elbow under shoulder': 'Тохой мөрний доор',
  'Shoulders lift, not the neck': 'Хүзүү биш, мөрөө өргөнө', 'Hips curl off the floor': 'Ташаа шалнаас хөндийрнө', 'Hands press down': 'Гараараа шал дарна', 'Safety handles': 'Хамгаалалтын бариул', 'Hips face forward': 'Ташаа урагш харна'
};
