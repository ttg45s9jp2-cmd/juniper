// ══════════════════════════════════════
//  MASCOT.JS — Juniper mood logic + rendering
// ══════════════════════════════════════

let juniperCurrentMood = 'happy';
let juniperExcitedTimeout = null;

function getJuniperMood(){
  const hour  = new Date().getHours();
  const water = getTodayWater();
  const streak = calcStreak();

  // 1. Outside waking hours → sleepy
  if(hour >= SLEEP_HOUR || hour < WAKE_HOUR) return 'sleepy';

  // 2. No water at all, 3+ hours after wake → thirsty
  const hoursAwake = (hour - WAKE_HOUR + 24) % 24;
  if(water.total === 0 && hoursAwake >= 3) return 'thirsty';

  // 3. Streak 3+ OR just hit water goal → proud
  if(streak >= 3 || water.total >= WATER_GOAL) return 'proud';

  // 4. Past midpoint of waking day, water very low → hungry
  const wakingHours  = (SLEEP_HOUR - WAKE_HOUR + 24) % 24 || 16;
  const dayProgress  = hoursAwake / wakingHours;
  if(dayProgress > 0.5 && water.total < WATER_GOAL * 0.2) return 'hungry';

  // 5. First hour of waking day → neutral
  if(hoursAwake < 1) return 'neutral';

  // 6. Default → happy
  return 'happy';
}

function pickMessage(mood){
  const hour = new Date().getHours();
  let pool = JUNIPER_MSGS[mood] || JUNIPER_MSGS.happy;
  if(mood === 'happy' || mood === 'neutral'){
    if(hour >= 6  && hour < 11) pool = [...pool, ...JUNIPER_MSGS.morning];
    if(hour >= 18 && hour < 22) pool = [...pool, ...JUNIPER_MSGS.evening];
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

function setJuniperMood(mood, temporary=false){
  juniperCurrentMood = mood;

  const img = document.getElementById('juniper-img');
  if(img){
    const src = JUNIPER_SVGS[mood] || JUNIPER_SVGS.happy;
    if(img.getAttribute('src') !== src) img.src = src;
  }

  const bubble = document.getElementById('juniper-bubble');
  if(bubble) bubble.textContent = pickMessage(mood);

  if(temporary && mood === 'excited'){
    if(juniperExcitedTimeout) clearTimeout(juniperExcitedTimeout);
    juniperExcitedTimeout = setTimeout(()=>{
      setJuniperMood(getJuniperMood());
    }, 4000);
  }
}

function juniperCelebrate(){
  setJuniperMood('excited', true);
}

function renderJuniper(){
  setJuniperMood(getJuniperMood());
}
