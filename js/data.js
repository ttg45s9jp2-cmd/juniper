// ══════════════════════════════════════
//  DATA.JS — static constants
// ══════════════════════════════════════

const ACTIVITY_META = {
  rest:     {label:'Rest / Recovery',  badge:'badge-rest',    focuses:[],                                                             difficulty:false},
  running:  {label:'Run / C25K',       badge:'badge-run',     focuses:['C25K programme','Steady run','Intervals','Long slow run'],     difficulty:true},
  pilates:  {label:'Pilates',          badge:'badge-pilates', focuses:['Core & deep abs','Legs, glutes & hips','Upper body & posture','Full body flow'], difficulty:true},
  yoga:     {label:'Yoga',             badge:'badge-pilates', focuses:['Flexibility & stretch','Balance & strength','Breathwork & restoration'], difficulty:true},
  strength: {label:'Strength',         badge:'badge-flex',    focuses:['Upper body','Lower body','Full body','Core & stability'],      difficulty:true},
  walking:  {label:'Walk',             badge:'badge-rest',    focuses:['Easy pace','Brisk','Intervals','Hills'],                       difficulty:false},
  cycling:  {label:'Cycling',          badge:'badge-run',     focuses:['Steady','Intervals','Hills'],                                  difficulty:true},
  swimming: {label:'Swimming',         badge:'badge-run',     focuses:['Easy lengths','Technique','Intervals'],                        difficulty:true},
  dancing:  {label:'Dancing',          badge:'badge-flex',    focuses:['Freestyle','Structured class','Cardio dance'],                 difficulty:false},
};

const DIFFICULTY_LEVELS = ['beginner','intermediate','advanced'];
const PLAN_DAY_KEYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

const CHEERS = [
  'Just show up — that\'s the whole game 🌸',
  'Every session counts, however it goes 💪',
  'You\'ve got this. One step at a time ✨',
  'Progress over perfection, always 🌱',
  'Rest days count too. Recover well 💙',
  'Your future self is cheering you on 🎉',
  'Consistency beats intensity every time 🌸',
];

// Built-in recipes (empty — add recipes here or via the Add tab)
const RECIPES = [];

const CATEGORY_BADGE = {breakfast:'badge-rest',snack:'badge-rest',lunch:'badge-lunch',dinner:'badge-dinner',flex:'badge-flex',soup:'badge-soup'};
const CATEGORY_LABEL = {breakfast:'Breakfast',snack:'Snack',lunch:'Lunch',dinner:'Dinner',flex:'Flex / Weekend',soup:'Soup'};

const LEVELS = [
  {name:'Seedling',    emoji:'🌱', min:0,    max:99,   desc:'Just getting started'},
  {name:'Sprout',      emoji:'🌿', min:100,  max:299,  desc:'Finding your rhythm'},
  {name:'Blossom',     emoji:'🌸', min:300,  max:599,  desc:'Building momentum'},
  {name:'Bloom',       emoji:'🌺', min:600,  max:999,  desc:'Really flourishing'},
  {name:'In Full Flower',emoji:'🌳',min:1000,max:99999,desc:'Absolutely thriving'},
];

const PTS = {workout:10, water:5, checkin:15, streak3:10, streak7:25};

const BADGES_DEF = []; // legacy, kept for compatibility

const STRENGTH_ROUTINES = {
  'Upper body':[
    {name:'Dumbbell shoulder press',     b:'2 sets × 10 · 1kg',   m:'3 sets × 10 · 3kg',   a:'4 sets × 10 · 5kg',   sets:{b:2,m:3,a:4}},
    {name:'Bicep curls',                 b:'2 sets × 12 · 1kg',   m:'3 sets × 12 · 3kg',   a:'4 sets × 12 · 5kg',   sets:{b:2,m:3,a:4}},
    {name:'Tricep overhead extension',   b:'2 sets × 10 · 1kg',   m:'3 sets × 10 · 3kg',   a:'3 sets × 12 · 5kg',   sets:{b:2,m:3,a:3}},
    {name:'Resistance band chest press', b:'2 sets × 12 · light', m:'3 sets × 12 · medium',a:'3 sets × 15 · heavy', sets:{b:2,m:3,a:3}},
    {name:'Band lateral raises',         b:'2 sets × 12 · light', m:'3 sets × 12 · light', a:'3 sets × 15 · medium',sets:{b:2,m:3,a:3}},
  ],
  'Lower body':[
    {name:'Resistance band squats',  b:'2 sets × 12 · light band',m:'3 sets × 15 · medium band',a:'4 sets × 15 · heavy band',sets:{b:2,m:3,a:4}},
    {name:'Romanian deadlifts',      b:'2 sets × 10 · 3kg',       m:'3 sets × 12 · 5kg',        a:'4 sets × 12 · 5kg+',      sets:{b:2,m:3,a:4}},
    {name:'Glute bridges',           b:'2 sets × 12 · bodyweight',m:'3 sets × 15 · band',       a:'4 sets × 15 · 5kg on hips',sets:{b:2,m:3,a:4}},
    {name:'Side-lying clamshells',   b:'2 sets × 12 each side',   m:'3 sets × 15 · band',       a:'3 sets × 20 · band',      sets:{b:2,m:3,a:3}},
    {name:'Sumo squat hold',         b:'2 sets × 20s',            m:'3 sets × 30s · 3kg',       a:'3 sets × 40s · 5kg',      sets:{b:2,m:3,a:3}},
  ],
  'Full body':[
    {name:'Goblet squats',           b:'2 sets × 10 · 3kg',  m:'3 sets × 12 · 5kg', a:'4 sets × 12 · 5kg', sets:{b:2,m:3,a:4}},
    {name:'Dumbbell bent-over rows', b:'2 sets × 10 · 3kg',  m:'3 sets × 12 · 5kg', a:'4 sets × 12 · 5kg', sets:{b:2,m:3,a:4}},
    {name:'Glute bridges',           b:'2 sets × 12',        m:'3 sets × 15 · band',a:'3 sets × 15 · weighted',sets:{b:2,m:3,a:3}},
    {name:'Dumbbell deadlifts',      b:'2 sets × 10 · 3kg',  m:'3 sets × 10 · 5kg', a:'4 sets × 10 · 5kg', sets:{b:2,m:3,a:4}},
    {name:'Band pull-aparts',        b:'2 sets × 12 · light',m:'3 sets × 15 · light',a:'3 sets × 15 · medium',sets:{b:2,m:3,a:3}},
  ],
  'Core & stability':[
    {name:'Dead bugs',               b:'2 sets × 8 each side', m:'3 sets × 10 each side',a:'3 sets × 12 each side',sets:{b:2,m:3,a:3}},
    {name:'Bird dogs',               b:'2 sets × 8 each side', m:'3 sets × 10 each side',a:'3 sets × 12 each side',sets:{b:2,m:3,a:3}},
    {name:'Plank hold',              b:'2 sets × 20s',         m:'3 sets × 30s',         a:'3 sets × 45s',         sets:{b:2,m:3,a:3}},
    {name:'Side plank',              b:'2 sets × 15s each',    m:'3 sets × 20s each',    a:'3 sets × 30s each',    sets:{b:2,m:3,a:3}},
    {name:'Dumbbell Russian twists', b:'2 sets × 10 · 1kg',    m:'3 sets × 12 · 3kg',    a:'3 sets × 15 · 5kg',    sets:{b:2,m:3,a:3}},
  ],
};
const STRENGTH_FOCUS_NAMES = ['Upper body','Lower body','Full body','Core & stability'];

const JUNIPER_SVGS = {
  happy:   'assets/mascot/muntjac_deer_happy.svg',
  neutral: 'assets/mascot/muntjac_deer_neutral.svg',
  excited: 'assets/mascot/muntjac_deer_excited.svg',
  proud:   'assets/mascot/muntjac_deer_proud.svg',
  sleepy:  'assets/mascot/muntjac_deer_sleepy.svg',
  hungry:  'assets/mascot/muntjac_deer_hungry.svg',
  thirsty: 'assets/mascot/muntjac_deer_thirsty.svg',
};

const JUNIPER_MSGS = {
  happy: [
    "Ready when you are! What are we conquering today? 🌿",
    "You showed up. That's literally the hardest part 💪",
    "Every good habit starts with just one small step 🌱",
    "I believe in you more than you know 🌸",
    "Consistency is your superpower. Use it! ✨",
    "You're doing better than you think, honestly 🦌",
  ],
  neutral: [
    "Hey! Good to see you. How's today going? 🌿",
    "Just checking in. You've got this 🌱",
    "Another day, another chance to do something good 🌸",
    "How are you feeling today? 🦌",
  ],
  sleepy: [
    "Rest is part of the plan. Don't skip it 💤",
    "Your body rebuilds while you rest. Honour that 🌙",
    "Evening already? Nice work getting through today 🌿",
    "Rest isn't lazy — it's the whole point 💙",
    "Go to bed at a reasonable time. I'll be here tomorrow 🌙",
  ],
  excited: [
    "YES!!! Let's GO!! I'm absolutely feral with excitement!! 🎉",
    "DID YOU JUST DO THAT?! BECAUSE YOU JUST DID THAT!! ✨",
    "I knew you had it in you!! I KNEW IT!! 🌸🎉",
    "New achievement unlocked!! Look at you GO!! ⭐",
    "CONFETTI FOR A REASON!! You earned every bit of this!! 🎊",
  ],
  proud: [
    "Look at that streak. You built that. That's all you 🔥",
    "Quietly so proud of how far you've come 🌸",
    "You showed up again. That's the whole thing 💙",
    "Remember when today would have felt impossible? Look at you 🌿",
    "Your future self is going to thank you for this 🌺",
  ],
  thirsty: [
    "Psst — have you had any water yet? A small glass counts 💧",
    "I'm looking at your water tracker and... 👀 Go on then!",
    "Water first. Everything else after 💧",
    "Even just a mug of tea would make me happy right now 🍵",
    "You know what would be great right now? A big glass of water 💧",
  ],
  hungry: [
    "Is it getting close to meal time? Don't forget to eat 🌿",
    "Your body needs fuel too, not just water 🍽️",
    "Have you eaten today? No skipping meals! 🌸",
    "Eating window coming up — don't forget to nourish yourself 💙",
  ],
  morning: [
    "Good morning! Big day energy only 🌅",
    "Morning! Let's make today a good one 🌸",
    "Rise and shine! You've got this today 🌿",
  ],
  evening: [
    "Evening! How did today go? 🌙",
    "Perfect time for a gentle workout or a walk if you haven't yet 🌿",
    "Evening check-in time! 🌙",
  ],
};

const CONFETTI_COLORS = ['#D4537E','#E87FAA','#C4885A','#4A9EE0','#1D9E75','#F5C842','#E8AFAF','#9BB8D4','#FAD4A8','#B07848'];

const PLAN_DAYS  = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const FULL_DAYS  = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
