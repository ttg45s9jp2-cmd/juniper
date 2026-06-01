// ══════════════════════════════════════
//  APP.JS — state, init, navigation, onboarding, settings, backup/restore
// ══════════════════════════════════════

// ── Mutable config (set during onboarding / settings) ──
let WATER_GOAL = 2000;
let START_WEIGHT = 70;
let GOAL_WEIGHT  = 65;
let USER_NAME    = '';
let WAKE_HOUR    = 7;
let SLEEP_HOUR   = 23;
let USER_HEIGHT_CM = 0;
let USER_AGE       = 0;
let USER_SEX       = '';
let USER_ACTIVITY  = 1.375;
let LOSS_METHOD    = 'moderate';
let IF_WINDOW      = '16:8';
let WORKOUT_DAYS   = 6;
let WORKOUT_LIKES    = [];
let WORKOUT_DISLIKES = [];
let CUSTOM_LINKS     = [];
let CUSTOM_RECIPES   = [];
let WORKOUT_PLAN     = {};

// ── Runtime state ──
let currentWeek = 1;
let entries     = [];
let weekChecks  = {};
let waterLog    = {};
let weekPlan    = {};
let shopTicks   = {};
let shopItems   = [];

// ── Storage ──────────────────────────

function load(){
  try{entries   =JSON.parse(localStorage.getItem('juniper_entries')||'[]');}catch(e){entries=[];}
  try{weekChecks=JSON.parse(localStorage.getItem('juniper_checks')||'{}');}catch(e){weekChecks={};}
  try{waterLog  =JSON.parse(localStorage.getItem('juniper_water')||'{}');}catch(e){waterLog={};}
  try{weekPlan  =JSON.parse(localStorage.getItem('juniper_weekplan')||'{}');}catch(e){weekPlan={};}
  try{shopTicks =JSON.parse(localStorage.getItem('juniper_shopticks')||'{}');}catch(e){shopTicks={};}
  try{shopItems =JSON.parse(localStorage.getItem('juniper_shopitems')||'[]');}catch(e){shopItems=[];}
}

function save(){
  try{
    localStorage.setItem('juniper_entries',  JSON.stringify(entries));
    localStorage.setItem('juniper_checks',   JSON.stringify(weekChecks));
    localStorage.setItem('juniper_water',    JSON.stringify(waterLog));
    localStorage.setItem('juniper_weekplan', JSON.stringify(weekPlan));
    localStorage.setItem('juniper_shopticks',JSON.stringify(shopTicks));
    localStorage.setItem('juniper_shopitems',JSON.stringify(shopItems));
  }catch(e){}
}

// ── Navigation ────────────────────────

function showTab(id, btn){
  document.querySelectorAll('.section').forEach(s=>s.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById('tab-'+id).classList.add('active');
  if(btn) btn.classList.add('active');
  if(id==='log')      { renderChart(); renderGoalForecast(); }
  if(id==='overview') renderOverview();
  if(id==='meals')    { renderRecipes(); renderMealPicker(); }
  if(id==='stats')    renderStats();
  if(id==='workout')  { renderSchedule(); renderPlanBuilder(); renderStrengthRoutine(); }
}

// ── Overview ─────────────────────────

function renderOverview(){
  const latest = entries.length>0 ? entries[entries.length-1].weight : START_WEIGHT;
  const lost   = Math.max(0, +(START_WEIGHT-latest).toFixed(1));
  const pct    = Math.min(100, Math.round((lost/(START_WEIGHT-GOAL_WEIGHT))*100));
  document.getElementById('ov-weight').innerHTML = latest.toFixed(1)+'<span> kg</span>';
  document.getElementById('ov-lost').innerHTML   = lost.toFixed(1)+'<span> kg</span>';
  document.getElementById('ov-pct').textContent  = pct+'%';
  document.getElementById('prog-bar').style.width = pct+'%';
  if(entries.length>=3){
    const rate  = (entries[0].weight-latest)/entries.length;
    const wLeft = rate>0 ? Math.round((latest-GOAL_WEIGHT)/rate) : null;
    document.getElementById('ov-eta').textContent = wLeft
      ? `At your current pace: ~${wLeft} weeks to goal 💪`
      : 'Keep logging to see your timeline!';
  }
  const key    = 'w'+currentWeek;
  const checks = weekChecks[key]||{};
  const done   = Object.values(checks).filter(Boolean).length;
  document.getElementById('week-summary').textContent = done+' of 7 sessions done this week';
  const dynSched = buildSchedule();
  let dots = '';
  dynSched.forEach((s,i)=>{ dots+=`<div class="dot ${checks[i]?'done':''}" title="${s.day}"></div>`; });
  document.getElementById('streak-dots').innerHTML = dots;

  const si = new Date().getDay()===0 ? 6 : new Date().getDay()-1;
  const tw = dynSched[si] || dynSched[0];
  document.getElementById('today-activity').innerHTML = `<span class="badge ${badgeCls(tw.type)}" style="margin-right:8px;">${tw.activity}</span>`;
  document.getElementById('today-desc').textContent   = getActivityDesc(tw, currentWeek);

  const actCheers={
    running:["Lace up and go - you've got this run!","One foot in front of the other. That's all.","Every run gets a little easier. Promise."],
    pilates:["Roll out your mat - this one's for your core.","Slow and intentional today. Your body will thank you.","Pilates is quiet strength. You've got it."],
    strength:["Time to get strong. You have everything you need.","Pick up those weights. Even 1kg counts today.","Strength isn't built in a day, but today adds up."],
    yoga:["Breathe. Move slowly. This one's for your mind too.","Yoga today - be gentle with yourself.","Flexibility is built one breath at a time."],
    walking:["A walk counts. Movement is movement.","Fresh air and forward motion. Perfect combo.","Even a short walk is a win today."],
    cycling:["Saddle up! Great session ahead.","Pedal at your own pace - that's the only rule.","Every ride builds your base."],
    swimming:["The water is waiting. You'll feel great after.","Swimming is full-body magic. Enjoy it!","One length at a time. That's all you need."],
    dancing:["Put on your favourite playlist and just move.","Dancing is cardio that doesn't feel like cardio.","No wrong moves - just enjoy it!"],
    rest:["Rest is part of the plan. Recover well.","Your body rebuilds on rest days. Honour that.","Rest day - gentle walk or stretching if you fancy it."],
  };
  const todayT   = tw ? tw.type : 'rest';
  const cheerPool = actCheers[todayT] || CHEERS;
  document.getElementById('today-cheer').textContent = cheerPool[Math.floor(Math.random()*cheerPool.length)];

  renderWater();
  if(typeof renderJuniper === 'function') renderJuniper();
  renderStreakUI();
  renderGoalForecast();
}

// ── Profile: load / save / apply ─────

function loadProfile(){
  try {
    const p = JSON.parse(localStorage.getItem('juniper_profile')||'null');
    if(p){
      USER_NAME        = p.name        || '';
      START_WEIGHT     = p.startWeight || 70;
      GOAL_WEIGHT      = p.goalWeight  || 65;
      WAKE_HOUR        = p.wakeHour    ?? 7;
      SLEEP_HOUR       = p.sleepHour   ?? 23;
      WATER_GOAL       = p.waterGoal   || 2000;
      WORKOUT_DAYS     = p.workoutDays ?? 6;
      WORKOUT_LIKES    = p.workoutLikes    || [];
      WORKOUT_DISLIKES = p.workoutDislikes || [];
      WORKOUT_PLAN     = p.workoutPlan     || {};
      CUSTOM_LINKS     = p.customLinks     || [];
      CUSTOM_RECIPES   = p.customRecipes   || [];
      USER_HEIGHT_CM   = p.heightCm        || 0;
      USER_AGE         = p.age             || 0;
      USER_SEX         = p.sex             || '';
      USER_ACTIVITY    = p.activity        || 1.375;
      LOSS_METHOD      = p.lossMethod      || 'moderate';
      IF_WINDOW        = p.ifWindow        || '16:8';
      if(Object.keys(WORKOUT_PLAN).length===0 && WORKOUT_LIKES.length){
        migrateOldPrefsToPlan();
      }
    }
  } catch(e){}
}

function saveProfile(){
  localStorage.setItem('juniper_profile', JSON.stringify({
    name:USER_NAME, startWeight:START_WEIGHT, goalWeight:GOAL_WEIGHT,
    wakeHour:WAKE_HOUR, sleepHour:SLEEP_HOUR, waterGoal:WATER_GOAL,
    workoutDays:WORKOUT_DAYS, workoutLikes:WORKOUT_LIKES, workoutDislikes:WORKOUT_DISLIKES,
    workoutPlan:WORKOUT_PLAN, customLinks:CUSTOM_LINKS, customRecipes:CUSTOM_RECIPES,
    heightCm:USER_HEIGHT_CM, age:USER_AGE, sex:USER_SEX,
    activity:USER_ACTIVITY, lossMethod:LOSS_METHOD, ifWindow:IF_WINDOW,
  }));
}

function applyProfile(){
  document.getElementById('header-greeting').textContent = USER_NAME ? 'Hi '+USER_NAME+' 🌸' : 'Welcome 🌸';
  document.getElementById('ov-start-sub').textContent    = 'Start: '+START_WEIGHT.toFixed(1)+' kg';
  document.getElementById('ov-goal-sub').textContent     = 'Target: '+GOAL_WEIGHT.toFixed(1)+' kg';
  document.getElementById('prog-card-label').textContent = 'Progress to '+GOAL_WEIGHT.toFixed(1)+' kg';
  document.getElementById('prog-goal-text').textContent  = START_WEIGHT.toFixed(1)+' kg → '+GOAL_WEIGHT.toFixed(1)+' kg';
  const wakeEl  = document.getElementById('settings-wake');
  const sleepEl = document.getElementById('settings-sleep');
  if(wakeEl)  wakeEl.value  = String(WAKE_HOUR).padStart(2,'0')+':00';
  if(sleepEl) sleepEl.value = String(SLEEP_HOUR).padStart(2,'0')+':00';
  const wgEl = document.getElementById('settings-watergoal');
  if(wgEl) wgEl.value = WATER_GOAL;
  const htEl  = document.getElementById('settings-height');
  const ageEl = document.getElementById('settings-age');
  const sexEl = document.getElementById('settings-sex');
  const actEl = document.getElementById('settings-activity');
  const lmEl  = document.getElementById('settings-lossmethod');
  const ifEl  = document.getElementById('settings-ifwindow');
  if(htEl && USER_HEIGHT_CM) htEl.value = USER_HEIGHT_CM;
  if(ageEl && USER_AGE)      ageEl.value = USER_AGE;
  if(sexEl && USER_SEX)      sexEl.value = USER_SEX;
  if(actEl) actEl.value = USER_ACTIVITY;
  if(lmEl)  lmEl.value  = LOSS_METHOD;
  if(ifEl)  ifEl.value  = IF_WINDOW;
  const ifStart = localStorage.getItem('juniper_if_start');
  const ifEnd   = localStorage.getItem('juniper_if_end');
  const ifStartEl = document.getElementById('settings-if-start');
  const ifEndEl   = document.getElementById('settings-if-end');
  if(ifStartEl && ifStart) ifStartEl.value = ifStart;
  if(ifEndEl   && ifEnd)   ifEndEl.value   = ifEnd;
  toggleIfWindow();
}

// ── Settings ─────────────────────────

function saveSettings(){
  const wakeEl  = document.getElementById('settings-wake');
  const sleepEl = document.getElementById('settings-sleep');
  if(wakeEl?.value)  WAKE_HOUR  = parseInt(wakeEl.value.split(':')[0]);
  if(sleepEl?.value) SLEEP_HOUR = parseInt(sleepEl.value.split(':')[0]);
  const wgVal = parseInt(document.getElementById('settings-watergoal')?.value);
  if(!isNaN(wgVal) && wgVal>=500 && wgVal<=6000) WATER_GOAL = wgVal;
  const htVal  = parseFloat(document.getElementById('settings-height')?.value);
  const ageVal = parseInt(document.getElementById('settings-age')?.value);
  const sexVal = document.getElementById('settings-sex')?.value;
  const actVal = parseFloat(document.getElementById('settings-activity')?.value);
  const lmVal  = document.getElementById('settings-lossmethod')?.value;
  const ifVal  = document.getElementById('settings-ifwindow')?.value;
  if(!isNaN(htVal) && htVal>0)   USER_HEIGHT_CM = htVal;
  if(!isNaN(ageVal) && ageVal>0) USER_AGE       = ageVal;
  if(sexVal)  USER_SEX      = sexVal;
  if(actVal)  USER_ACTIVITY = actVal;
  if(lmVal)   LOSS_METHOD   = lmVal;
  if(ifVal)   IF_WINDOW     = ifVal;
  if(ifVal === 'custom'){
    const startEl = document.getElementById('settings-if-start');
    const endEl   = document.getElementById('settings-if-end');
    if(startEl?.value) localStorage.setItem('juniper_if_start', startEl.value);
    if(endEl?.value)   localStorage.setItem('juniper_if_end',   endEl.value);
  }
  saveProfile();
  renderJuniper();
  renderWater();
  renderGoalForecast();
  renderIFTimes();
  showToast('settings-toast', '✓ Settings saved!');
}

// ── Backup / restore ──────────────────

async function exportData(){
  try{
    let polaroids = [];
    try { polaroids = await dbGetAll(); } catch(e){ console.warn('Could not fetch polaroids', e); }
    const data = {
      exportedAt: new Date().toISOString(), version: 3,
      profile: {
        name:USER_NAME, startWeight:START_WEIGHT, goalWeight:GOAL_WEIGHT,
        wakeHour:WAKE_HOUR, sleepHour:SLEEP_HOUR,
        workoutPlan:WORKOUT_PLAN, customLinks:CUSTOM_LINKS, customRecipes:CUSTOM_RECIPES,
        heightCm:USER_HEIGHT_CM, age:USER_AGE, sex:USER_SEX,
        activity:USER_ACTIVITY, lossMethod:LOSS_METHOD, ifWindow:IF_WINDOW,
        ifStart: localStorage.getItem('juniper_if_start')||'',
        ifEnd:   localStorage.getItem('juniper_if_end')||'',
        waterGoal:WATER_GOAL, workoutDays:WORKOUT_DAYS,
        workoutLikes:WORKOUT_LIKES, workoutDislikes:WORKOUT_DISLIKES,
      },
      entries, weekChecks, currentWeek,
      waterLog, weekPlan, shopItems, shopTicks,
      strengthChecks,
      bestStreak: parseInt(localStorage.getItem('juniper_best_streak')||'0'),
      polaroids,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], {type:'application/json'});
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url;
    a.download = 'wellness-backup-'+todayKey()+'.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('backup-toast', '✓ Backup downloaded! ('+polaroids.length+' polaroids included)');
  } catch(err){
    console.error('Export failed', err);
    alert('Something went wrong exporting. Check the console for details.');
  }
}

async function importData(event){
  const file = event.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = async function(e){
    try{
      const data = JSON.parse(e.target.result);
      if(!data.version || !Array.isArray(data.entries)){
        alert("This doesn't look like a valid backup file."); return;
      }
      if(!confirm('This will replace ALL your current data (check-ins, plans, water, polaroids — everything). Continue?')) return;
      entries    = data.entries    || [];
      weekChecks = data.weekChecks || {};
      waterLog   = data.waterLog   || {};
      weekPlan   = data.weekPlan   || {};
      shopItems  = data.shopItems  || [];
      shopTicks  = data.shopTicks  || {};
      if(data.version >= 3 && data.profile){
        USER_NAME       = data.profile.name        || USER_NAME;
        START_WEIGHT    = data.profile.startWeight ?? START_WEIGHT;
        GOAL_WEIGHT     = data.profile.goalWeight  ?? GOAL_WEIGHT;
        WAKE_HOUR       = data.profile.wakeHour    ?? WAKE_HOUR;
        SLEEP_HOUR      = data.profile.sleepHour   ?? SLEEP_HOUR;
        WORKOUT_PLAN    = data.profile.workoutPlan   || {};
        CUSTOM_LINKS    = data.profile.customLinks   || [];
        CUSTOM_RECIPES  = data.profile.customRecipes || [];
      }
      if(typeof data.currentWeek === 'number') currentWeek = data.currentWeek;
      if(data.strengthChecks) strengthChecks = data.strengthChecks;
      if(typeof data.bestStreak === 'number') localStorage.setItem('juniper_best_streak', String(data.bestStreak));
      if(Array.isArray(data.polaroids)){
        try {
          const existing = await dbGetAll();
          for(const p of existing){ await dbDelete(p.id); }
          for(const p of data.polaroids){
            const { id, ...rest } = p;
            await dbAdd(rest);
          }
        } catch(err){ console.warn('Polaroid restore had issues', err); }
      }
      save(); saveProfile(); saveStrengthChecks();
      applyProfile();
      renderOverview(); renderSchedule(); renderPlanBuilder();
      renderEntries(); renderChart(); renderStats();
      renderJuniper(); renderStreakUI(); renderStrengthRoutine();
      renderCustomRecipesList(); renderCustomLinks();
      renderRecipes(); renderMealPicker();
      renderPolaroids(); renderGoalForecast();
      showToast('backup-toast', '✓ Backup restored!');
    } catch(err){
      console.error('Import failed', err);
      alert('Something went wrong reading that file: ' + err.message);
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

// ── Auto backup ───────────────────────

function autoBackup(){
  try {
    if(!entries.length && !Object.keys(weekChecks).length) return;
    const data = {
      exportedAt: new Date().toISOString(), version: 3, auto: true,
      profile: {
        name:USER_NAME, startWeight:START_WEIGHT, goalWeight:GOAL_WEIGHT,
        wakeHour:WAKE_HOUR, sleepHour:SLEEP_HOUR,
        workoutPlan:WORKOUT_PLAN, customLinks:CUSTOM_LINKS, customRecipes:CUSTOM_RECIPES,
        heightCm:USER_HEIGHT_CM, age:USER_AGE, sex:USER_SEX,
        activity:USER_ACTIVITY, lossMethod:LOSS_METHOD, ifWindow:IF_WINDOW,
        waterGoal:WATER_GOAL, workoutDays:WORKOUT_DAYS,
        workoutLikes:WORKOUT_LIKES, workoutDislikes:WORKOUT_DISLIKES,
      },
      entries, weekChecks, currentWeek,
      waterLog, weekPlan, shopItems, shopTicks,
      strengthChecks,
      bestStreak: parseInt(localStorage.getItem('juniper_best_streak')||'0'),
    };
    const slot = (Date.now() % 3);
    localStorage.setItem('juniper_autobackup_'+slot, JSON.stringify(data));
    localStorage.setItem('juniper_autobackup_last', new Date().toISOString());
  } catch(e){ console.warn('Auto-backup failed:', e); }
}

// ── Onboarding ────────────────────────

let OB_PICKED_TYPES = [];
let OB_PICKED_DAYS  = 5;

function migrateOldPrefsToPlan(){
  const liked = (WORKOUT_LIKES.length?WORKOUT_LIKES:['pilates','running','strength']).filter(t=>ACTIVITY_META[t]);
  const days  = Math.max(1, Math.min(WORKOUT_DAYS||5, 7));
  let activeIdx;
  if(days<=3)      activeIdx=[0,2,4];
  else if(days===4) activeIdx=[0,1,3,4];
  else if(days===5) activeIdx=[0,1,2,3,4];
  else if(days===6) activeIdx=[0,1,2,3,4,5];
  else activeIdx=[0,1,2,3,4,5,6];
  let pi=0;
  PLAN_DAY_KEYS.forEach((day,i)=>{
    if(activeIdx.includes(i)){
      WORKOUT_PLAN[day]={type:liked[pi%liked.length],focus:0,difficulty:'beginner'}; pi++;
    } else {
      WORKOUT_PLAN[day]={type:'rest'};
    }
  });
}

function showOnboarding(){
  document.getElementById('onboarding').style.display = 'block';
  document.getElementById('ob-name').focus();
}

function hideOnboarding(){
  document.getElementById('onboarding').style.display = 'none';
}

function obUpdateSteps(activeStep){
  document.querySelectorAll('.ob-step').forEach((s,i)=>{
    s.classList.toggle('ob-step-active', i === activeStep - 1);
  });
}

function previewGoalWarning(){
  const val  = parseFloat(document.getElementById('ob-goal').value);
  const warn = document.getElementById('ob-goal-warning');
  if(!warn) return;
  if(isNaN(val) || val >= START_WEIGHT){ warn.style.display='none'; return; }
  const diff = START_WEIGHT - val;
  const weeks = Math.round(diff / 0.5);
  const months = Math.round(weeks / 4.3);
  let msg = ''; let difficulty = '';
  if(diff <= 5){
    difficulty='🌱 Gentle goal';
    msg=`A ${diff.toFixed(1)} kg change is a lovely, manageable goal. At a comfortable pace this is roughly ${weeks} weeks. You've got this!`;
  } else if(diff <= 10){
    difficulty='🌿 Steady goal';
    msg=`A ${diff.toFixed(1)} kg change is a meaningful goal — totally achievable with consistency. At a comfortable pace, think ${months} months or so. Progress won't always be linear and that's completely normal.`;
  } else if(diff <= 20){
    difficulty='🌸 Ambitious goal';
    msg=`A ${diff.toFixed(1)} kg change is a bigger journey — around ${months} months at a sustainable pace. It's worth taking your time with. Consider setting a closer milestone first (like ${(START_WEIGHT - Math.round(diff/2)).toFixed(0)} kg) to celebrate along the way!`;
  } else {
    difficulty='💙 Big journey ahead';
    msg=`A ${diff.toFixed(1)} kg change is a significant goal and it's okay for that to take time — potentially a year or more at a healthy pace. This app will be here the whole way. You might find it helpful to focus on the first 5 kg first and see how you feel.`;
  }
  warn.style.display='block';
  warn.innerHTML=`<strong>${difficulty}</strong><br>${msg}`;
}

function obNext(currentStep){
  if(currentStep === 1){
    const name = document.getElementById('ob-name').value.trim();
    if(!name){ document.getElementById('ob-name').focus(); return; }
    USER_NAME = name;
    document.getElementById('ob-step-1').style.display='none';
    document.getElementById('ob-step-2').style.display='block';
    obUpdateSteps(2);
  } else if(currentStep === 2){
    const val = parseFloat(document.getElementById('ob-start').value);
    if(isNaN(val)||val<40||val>250){ document.getElementById('ob-start').focus(); return; }
    START_WEIGHT = val;
    document.getElementById('ob-step-2').style.display='none';
    document.getElementById('ob-step-3').style.display='block';
    obUpdateSteps(3);
  } else if(currentStep === 3){
    const val = parseFloat(document.getElementById('ob-goal').value);
    if(isNaN(val)||val<40||val>250){ document.getElementById('ob-goal').focus(); return; }
    if(val >= START_WEIGHT){ alert('Your goal weight should be less than your starting weight!'); return; }
    GOAL_WEIGHT = val;
    document.getElementById('ob-step-3').style.display='none';
    document.getElementById('ob-step-4').style.display='block';
    obUpdateSteps(4);
  }
}

function obBack(currentStep){
  const steps = ['ob-step-1','ob-step-2','ob-step-3','ob-step-4'];
  document.getElementById(steps[currentStep-1]).style.display='none';
  document.getElementById(steps[currentStep-2]).style.display='block';
  obUpdateSteps(currentStep-1);
}

function obTogglePick(btn){
  btn.classList.toggle('ob-pref-active');
  const val = btn.dataset.val;
  if(btn.classList.contains('ob-pref-active')){
    if(!OB_PICKED_TYPES.includes(val)) OB_PICKED_TYPES.push(val);
  } else {
    OB_PICKED_TYPES = OB_PICKED_TYPES.filter(v=>v!==val);
  }
}

function obSelectDays(btn){
  btn.parentElement.querySelectorAll('.ob-day-btn').forEach(b=>b.classList.remove('ob-pref-active'));
  btn.classList.add('ob-pref-active');
  OB_PICKED_DAYS = parseInt(btn.dataset.val);
}

function obFinish(){
  const liked = (OB_PICKED_TYPES.length?OB_PICKED_TYPES:['walking']).filter(t=>ACTIVITY_META[t]);
  const days  = Math.max(1, Math.min(OB_PICKED_DAYS||5, 7));
  let activeIdx;
  if(days<=3)      activeIdx=[0,2,4];
  else if(days===4) activeIdx=[0,1,3,4];
  else if(days===5) activeIdx=[0,1,2,3,4];
  else if(days===6) activeIdx=[0,1,2,3,4,5];
  else activeIdx=[0,1,2,3,4,5,6];
  let pi=0;
  PLAN_DAY_KEYS.forEach((day,i)=>{
    if(activeIdx.includes(i)){
      WORKOUT_PLAN[day]={type:liked[pi%liked.length],focus:0,difficulty:'beginner'}; pi++;
    } else {
      WORKOUT_PLAN[day]={type:'rest'};
    }
  });
  saveProfile();
  applyProfile();
  if(entries.length === 0){
    entries.push({date:todayKey(), weight:START_WEIGHT, waist:null, hips:null, chest:null, mood:''});
    save(); renderEntries(); renderChart();
  }
  hideOnboarding();
  launchConfetti(3000);
  renderOverview();
  renderSchedule();
  renderPlanBuilder();
  renderStats();
}

// ── Init ──────────────────────────────

function init(){
  const days   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const now    = new Date();
  document.getElementById('date-display').textContent = days[now.getDay()]+', '+now.getDate()+' '+months[now.getMonth()]+' '+now.getFullYear();
  load();
  loadProfile();
  loadStrengthChecks();
  applyProfile();
  renderOverview();
  renderSchedule();
  renderEntries();
  renderStats();
  renderJuniper();
  renderStrengthRoutine();
  renderCustomLinks();
  prevPts            = calcPoints();
  prevBadges         = calcBadges();
  prevWaterGoalDate  = getTodayWater().total >= WATER_GOAL ? todayKey() : '';
  initDB().then(()=>renderPolaroids()).catch(()=>console.warn('IndexedDB unavailable'));
  autoBackup();
  const hasProfile = !!localStorage.getItem('juniper_profile');
  if(!hasProfile) showOnboarding();
}

init();

// ── Service worker (PWA offline support) ──
if('serviceWorker' in navigator){
  window.addEventListener('load', ()=>{
    navigator.serviceWorker.register('sw.js').catch(err=>{
      console.warn('Service worker registration failed:', err);
    });
  });
}
