// All text except the exercises. Mongolian is the default.
// UI = buttons, setup, plan and messages. PAGE_EN = English for the fixed page text, matched to data-t="…" (the Mongolian is in index.html).
// Exercises: moves.js (English) and moves-mn.js (Mongolian). tools/check_lang.mjs reports anything missing.
const abc = ['A', 'B', 'C'], mnABC = ['А', 'Б', 'В'], join = (a, w) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ` ${w} ` + a.at(-1);
export const UI = {
  en: {
    title: 'Gym week. A free gym plan for beginners', about: 'A free weekly gym plan for beginners. Choose your goal, days and body weight, and get exercises, sets and starting weights, all shown in 3D.',
    groups: { chest: 'Chest', back: 'Back', shoulders: 'Shoulders', arms: 'Arms', glutes: 'Glutes', legs: 'Legs', abs: 'Abs and waist', cardio: 'Cardio' },
    kits: { machine: 'Machines', cable: 'Cable', dumbbell: 'Dumbbells', body: 'No equipment', cardio: 'Cardio' },
    muscles: { glute: 'Glutes', gmed: 'Side glutes', ham: 'Hamstrings', adductor: 'Inner thighs', lat: 'Lats', midback: 'Middle back', abs: 'Abs', oblique: 'Side waist', quad: 'Front thighs', chest: 'Chest', delt: 'Shoulders', tricep: 'Triceps', bicep: 'Biceps', calf: 'Calves', reardelt: 'Rear shoulders', lowback: 'Lower back' },
    setup: {
      sex: ['Your body.', 'Sets the 3D figure and your starting weights.'], sexes: { female: 'Woman', male: 'Man' },
      goal: ['Your goal.', 'Pick one.'], goals: { lose: ['Lose weight', 'Full workouts with short rests, then 20 minutes of cardio.'], muscle: ['Build muscle', '8–12 reps, with enough rest to do each set well.'], strong: ['Get stronger', 'Heavier weights, fewer reps and longer rests.'], fit: ['Get fit', 'A bit of everything, with 12 minutes of cardio.'] },
      focus: ['Muscles to focus on.', 'Optional. Pick one or two.'], days: ['Days a week.', 'Three is a good start.'], kg: ['Body weight.', 'Used to work out your starting weights. It stays on this device.'], unit: 'kg', less: 'Less', more: 'More',
      make: 'Make my plan', save: 'Update my plan', missing: { sex: 'Choose woman or man', goal: 'Choose a goal', kg: 'Enter a weight from 35 to 200 kg' }, day: n => `${n} days`, change: 'Changing these makes a new plan. Your saved weights stay.'
    },
    plan: {
      head: n => `Your ${n}-day week.`, sum: p => [p.goal, p.focus.length ? `extra ${join(p.focus, 'and').toLowerCase()}` : '', `${p.kg} kg`].filter(Boolean).join(' · '), edit: 'Change answers', weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], day: n => `Day ${n}`, min: n => `${n} min`,
      name: d => d.type === 'full' ? `Full body ${abc[d.n]}` : d.type === 'upper' ? `Upper body ${d.half}` : d.type === 'lower' ? `Legs and glutes ${d.half}` : d.focus.length ? `Extra ${join(d.focus, 'and').toLowerCase()}` : 'Small muscles',
      warm: 'Walk for 5 minutes, then do one very light set of 15 on the first exercise.', days: 'The days are a suggestion. Leave a rest day between two workouts for the same muscles.',
      weeks: ['Weeks 1–2', 'Week 3 on'], next: n => `Next: day ${n}`, again: 'Back to day 1', did: (a, b) => `${a} of ${b} sets done`, all: 'Workout done. Well done.', focus: 'Focus', cardio: 'Finish with cardio', rest: 'On the other days, rest or take a walk. After about 8 weeks, change your answers or swap a few exercises.'
    },
    weight: {
      start: 'Start with', now: 'Your weight', next: 'Today', how: { plates: 'No plates', bar: 'Empty bar' }, plus: kg => `+${kg} kg`, kg: kg => `${kg} kg`, note: { stack: '', cable: '', db: 'in each hand', db1: 'one dumbbell', cable2: 'on each side', disc: 'of plates', plates: 'of plates in total', bar: 'on the bar in total', help: 'of help' },
      tip: 'A careful guess. Do one light set first.', tipHelp: 'More help is easier. Do one light set first.', asked: 'How did it feel?', feel: { heavy: 'Too heavy', right: 'Just right', easy: 'Easy' },
      heavy: w => `Down to ${w}. Use this from the next set.`, right: (w, hi) => `Stay at ${w}. Go up when you reach ${hi} in every set.`, easy: w => `Next time: ${w}.`, lowest: 'This is the lightest setting. Do fewer reps, or swap the exercise.', less: 'Lighter', more: 'Heavier', none: 'Make a plan to get a starting weight', body: 'Your own body weight'
    },
    sets: 'sets', rest: 'rest', units: { reps: 'reps', side: 'reps each side', arm: 'reps each arm', leg: 'reps each leg', sec: 'seconds', secside: 'seconds each side', min: 'minutes' }, helps: m => `${m} (helps)`, feel: 'Feel it', avoid: 'Avoid', video: 'Watch a video', photos: 'See real photos', swap: 'Machine busy? Swap',
    done: 'Sets done today', set: n => `Set ${n}`, log: 'My note', logHint: 'Seat 4, pin 3', labels: 'Labels', play: 'Play', pause: 'Pause', timer: 'Rest', go: 'Next set', stop: 'Skip rest',
    lib: { all: 'All', count: n => `${n} exercises`, none: 'Nothing here. Try another filter.', like: 'Similar exercises', back: 'All exercises' },
    views: { best: 'Best', front: 'Front', side: 'Side', back: 'Back', feet: 'Feet', head: 'Head' },
    words: { start: 'Start', finish: 'Finish', middle: 'Moving', loop: 'Steady', up: ['Lift', 'Squeeze', 'Lower'], down: ['Lower', 'Hold', 'Lift'], hold: ['Lift', 'Hold', 'Lower'], press: ['Press', 'Hold', 'Return'], pull: ['Push, pull', 'Hold', 'Return'] },
    aria: { menu: 'Menu', which: 'Which week', view: 'Camera view', muscles: 'Muscles', range: 'Move through the exercise', still: n => `${n}, finish position`, scene: n => `3D view of the ${n.toLowerCase()}, moving from start to finish`, group: 'Filter by muscle', kit: 'Filter by equipment', focus: 'Working muscle in red' }
  },
  mn: {
    title: '7 хоногийн заал. Анхлан суралцагчийн үнэгүй хөтөлбөр', about: 'Заалд анх орж буй хүнд зориулсан үнэгүй хөтөлбөр. Зорилго, өдөр, биеийн жингээ сонгоход дасгал, сет, эхлэх жинг гаргаж, бүгдийг 3D-ээр харуулна.',
    groups: { chest: 'Цээж', back: 'Нуруу', shoulders: 'Мөр', arms: 'Гар', glutes: 'Өгзөг', legs: 'Хөл', abs: 'Гэдэс, бэлхүүс', cardio: 'Кардио' },
    kits: { machine: 'Тренажёр', cable: 'Кабель', dumbbell: 'Гантель', body: 'Багажгүй', cardio: 'Кардио' },
    muscles: { glute: 'Өгзөг', gmed: 'Өгзөгний хажуу', ham: 'Гуяны ар', adductor: 'Гуяны дотор', lat: 'Нурууны өргөн булчин', midback: 'Нурууны дунд', abs: 'Гэдэс', oblique: 'Бэлхүүсний хажуу', quad: 'Гуяны урд', chest: 'Цээж', delt: 'Мөр', tricep: 'Гарын ар', bicep: 'Гарын урд', calf: 'Шилбэ', reardelt: 'Мөрний ар', lowback: 'Нурууны доод' },
    setup: {
      sex: ['Таны бие.', '3D дүрс болон эхлэх жинг үүгээр тохируулна.'], sexes: { female: 'Эмэгтэй', male: 'Эрэгтэй' },
      goal: ['Таны зорилго.', 'Нэгийг сонгоно.'], goals: { lose: ['Жин хасах', 'Бүх биеийн дасгал, богино амралт, төгсгөлд нь 20 минут кардио.'], muscle: ['Булчин нэмэх', '8–12 давталт. Сет бүрийг сайн хийхэд хангалттай амралттай.'], strong: ['Хүчтэй болох', 'Илүү хүнд жин, цөөн давталт, урт амралт.'], fit: ['Чийрэгжих', 'Бүгдээс бага багаар, 12 минут кардиотой.'] },
      focus: ['Онцлох булчин.', 'Заавал биш. Нэг эсвэл хоёрыг сонгоно.'], days: ['Долоо хоногт хэдэн өдөр.', 'Эхлэхэд 3 өдөр тохиромжтой.'], kg: ['Биеийн жин.', 'Эхлэх жинг тооцоолоход хэрэглэнэ. Зөвхөн энэ төхөөрөмж дээр хадгална.'], unit: 'кг', less: 'Хасах', more: 'Нэмэх',
      make: 'Хөтөлбөр гаргах', save: 'Хөтөлбөрөө шинэчлэх', missing: { sex: 'Эмэгтэй, эрэгтэйгээс сонгоно уу', goal: 'Зорилгоо сонгоно уу', kg: '35–200 кг хооронд жин оруулна уу' }, day: n => `${n} өдөр`, change: 'Хариултаа өөрчилбөл шинэ хөтөлбөр гарна. Хадгалсан жингүүд хэвээр үлдэнэ.'
    },
    plan: {
      head: n => `Таны ${n} өдрийн хөтөлбөр.`, sum: p => [p.goal, p.focus.length ? `онцлох: ${join(p.focus, 'ба').toLowerCase()}` : '', `${p.kg} кг`].filter(Boolean).join(' · '), edit: 'Хариултаа өөрчлөх', weekdays: ['Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба', 'Ням'], day: n => `${n}-р өдөр`, min: n => `${n} мин`,
      name: d => d.type === 'full' ? `Бүх бие ${mnABC[d.n]}` : d.type === 'upper' ? `Биеийн дээд хэсэг ${d.half}` : d.type === 'lower' ? `Хөл ба өгзөг ${d.half}` : d.focus.length ? `Нэмэлт: ${join(d.focus, 'ба').toLowerCase()}` : 'Жижиг булчингууд',
      warm: '5 минут алхаад, эхний дасгалаа маш хөнгөн жингээр 15 давталттай нэг сет хийнэ.', days: 'Өдрүүд нь санал болгосон хуваарь. Ижил булчингийн хоёр дасгалын хооронд нэг өдөр амарна.',
      weeks: ['1–2 долоо хоног', '3-аас хойш'], next: n => `Дараагийнх: ${n}-р өдөр`, again: '1-р өдөр рүү буцах', did: (a, b) => `${b} сетээс ${a} хийсэн`, all: 'Өнөөдрийн дасгал дууслаа. Сайн байна!', focus: 'Онцлох', cardio: 'Төгсгөлд нь кардио', rest: 'Бусад өдөр амрах эсвэл алхана. 8 орчим долоо хоногийн дараа хариултаа өөрчлөх эсвэл хэдэн дасгалаа солино.'
    },
    weight: {
      start: 'Эхлэх жин', now: 'Таны жин', next: 'Өнөөдөр', how: { plates: 'Дискгүй', bar: 'Хоосон штанг' }, plus: kg => `+${kg} кг`, kg: kg => `${kg} кг`, note: { stack: '', cable: '', db: 'гар бүртээ', db1: 'нэг гантель', cable2: 'тал бүрд', disc: 'диск', plates: 'диск, нийт', bar: 'штанг дээр, нийт', help: 'туслах жин' },
      tip: 'Болгоомжтой тооцоолсон жин. Эхлээд нэг хөнгөн сет хийнэ.', tipHelp: 'Туслах жин их байх тусам амархан. Эхлээд нэг хөнгөн сет хийнэ.', asked: 'Ямар байсан бэ?', feel: { heavy: 'Хэт хүнд', right: 'Яг зөв', easy: 'Амархан' },
      heavy: w => `${w} болголоо. Дараагийн сетээс эхлэн үүгээр хийнэ.`, right: (w, hi) => `${w} хэвээр. Бүх сетэд ${hi} хүрвэл нэмнэ.`, easy: w => `Дараагийн удаа: ${w}.`, lowest: 'Энэ бол хамгийн хөнгөн нь. Давталтаа цөөлөх эсвэл дасгалаа солино.', less: 'Хөнгөлөх', more: 'Хүндрүүлэх', none: 'Хөтөлбөр гаргавал эхлэх жинг харуулна', body: 'Өөрийн биеийн жин'
    },
    sets: 'сет', rest: 'амралт', units: { reps: 'давталт', side: 'давталт, тал бүрд', arm: 'давталт, гар бүрд', leg: 'давталт, хөл бүрд', sec: 'секунд', secside: 'секунд, тал бүрд', min: 'минут' }, helps: m => `${m} (туслах)`, feel: 'Мэдрэх', avoid: 'Болохгүй', video: 'Видео үзэх', photos: 'Бодит зураг үзэх', swap: 'Тренажёр хүнтэй юу? Солих',
    done: 'Өнөөдөр хийсэн сет', set: n => `${n}-р сет`, log: 'Миний тэмдэглэл', logHint: 'Суудал 4, тээглүүр 3', labels: 'Нэрс', play: 'Тоглуулах', pause: 'Зогсоох', timer: 'Амралт', go: 'Дараагийн сет', stop: 'Амралтыг алгасах',
    lib: { all: 'Бүгд', count: n => `${n} дасгал`, none: 'Энд дасгал алга. Өөр шүүлтүүр сонгоно уу.', like: 'Төстэй дасгалууд', back: 'Бүх дасгал' },
    views: { best: 'Ерөнхий', front: 'Урд', side: 'Хажуу', back: 'Ар', feet: 'Хөл', head: 'Толгой' },
    words: { start: 'Эхлэл', finish: 'Төгсгөл', middle: 'Дунд', loop: 'Жигд', up: ['Хүчлэх', 'Чангалах', 'Буцаах'], down: ['Доошлох', 'Барих', 'Босох'], hold: ['Өргөх', 'Барих', 'Буулгах'], press: ['Түлхэх', 'Барих', 'Буцаах'], pull: ['Түлхэж татах', 'Барих', 'Буцах'] },
    aria: { menu: 'Цэс', which: 'Аль 7 хоног', view: 'Харах өнцөг', muscles: 'Булчин', range: 'Хөдөлгөөнийг гараар гүйлгэх', still: n => `${n}, төгсгөлийн байрлал`, scene: n => `${n}: эхлэлээс төгсгөл хүртэлх 3D хөдөлгөөн`, group: 'Булчингаар шүүх', kit: 'Багажаар шүүх', focus: 'Ажиллах булчин улаанаар' }
  }
};

export const PAGE_EN = {
  brand: 'Gym week', navPlan: 'My plan', navLib: 'Exercises', navTips: 'Good to know',
  h1: 'Walk in knowing what to do.',
  lead: 'Tell us your goal and body weight. You get a weekly plan with exercises, sets and starting weights, and every exercise in 3D. Free, with no sign-up.',
  start: 'Make my plan', browse: 'See all exercises',
  red: 'Red is the muscle doing the work', blue: 'Blue is what you touch or adjust', drag: 'Drag any exercise to turn it',
  libH: 'Every exercise.', libP: 'Tap one to see it move, how to set it up and what to avoid.',
  basics: 'Good to know before you start.',
  pickH: 'Pick the weight',
  pickP: 'Weight stack: push the pin fully into a hole. The top is light. Plates: start with none. The last 2–3 reps should feel hard with your form unchanged. If you reach the top rep number easily in every set, tap “Easy” and go up one step next time. If you swing or arch, go down.',
  calcH: 'Where your starting weight comes from',
  calcP: 'We take what a new lifter of your sex can usually lift once, mostly from <a href="https://strengthlevel.com/strength-standards">Strength Level’s user lifts</a>, scale it to your body weight and suggest about half. A few exercises have no good data, so those are our own estimate. Machines differ between gyms, so treat it as a first try, not a target.',
  repsH: 'Reps, sets and rest',
  repsP: 'One full movement is a rep. Three sets of 10 means 10 reps, rest, three times. Lift for about 1 second and lower for 2. Tick a set and the rest timer starts by itself.',
  whyH: 'Why the plan looks like this',
  whyP: 'Every big muscle group is trained at least twice a week, as <a href="https://acsm.org/resistance-training-guideline/">the American College of Sports Medicine advises</a>. Women and men get the same exercises for the same answers. Only the weights and the 3D figure change.',
  fatH: 'Losing weight',
  fatP: 'Lifting keeps your muscle while you lose weight, and cardio burns extra energy, but food decides most of it. You can’t choose where the fat comes off: <a href="https://doi.org/10.5114/HM.2022.110373">a 2022 review of 13 studies</a> found no fat loss specific to the trained area.',
  mannersH: 'Gym manners',
  mannersP: 'Wipe the seat after you. Put dumbbells and plates back. If someone is on your machine, ask “How many sets do you have left?” or tap “Swap”.',
  stopH: 'When to stop',
  stopP: 'Stop if you feel sharp or joint pain, chest pain, numbness or dizziness. Muscle burn, and soreness for 1–3 days, are normal. If you are pregnant, injured or have a health condition, check with a doctor first.',
  foot1: 'The first exercises came from three videos: <a href="https://www.youtube.com/shorts/i58lU4-nntk">glutes and hamstrings</a> by Calisthenics For Beginners, <a href="https://www.youtube.com/shorts/e7_zkMK53AU">hip thrust machine</a> by Sarahndorough and <a href="https://www.youtube.com/watch?v=jmAKeW0Wssc">back workout</a> by MDJ FITNESS. General fitness information, not medical advice. It has not been checked by a trainer.',
  foot2: '3D bodies from <a href="https://github.com/makehumancommunity/makehuman">MakeHuman</a> (CC0), drawn with <a href="https://threejs.org">three.js</a>. Photo textures from <a href="https://polyhaven.com">Poly Haven</a>, <a href="https://ambientcg.com">ambientCG</a> and <a href="https://github.com/pmndrs/assets">pmndrs</a> (CC0). Machines are generic, so yours may look a little different. Your answers, weights and ticked sets are saved only in this browser.'
};
