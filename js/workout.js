// ══════════════════════════════════════
//  WORKOUT.JS — schedule, plan builder, strength routine, custom links
// ══════════════════════════════════════

function changeWeek(d){
  currentWeek = Math.max(1, currentWeek+d);
  document.getElementById('week-label').textContent =
    currentWeek<=9 ? 'Week '+currentWeek : 'Post-C25K '+(currentWeek-9);
  renderSchedule();
}

function badgeCls(type){
  return (ACTIVITY_META[type] && ACTIVITY_META[type].badge) || 'badge-rest';
}

function diffToLevel(difficulty){
  if(difficulty==='advanced')     return 'a';
  if(difficulty==='intermediate') return 'm';
  return 'b';
}

function getPilatesDesc(focusIdx, difficulty){
  const T=[
    {name:'Core & deep abs',b:'Pelvic floor, transverse abs, spinal articulation. Slow and controlled — great for posture.',m:'Add oblique work and single-leg challenges. Keep every movement deliberate.',a:'Incorporate the Pilates 100s, rolling exercises and advanced ab series.'},
    {name:'Legs, glutes & hips',b:'Side-lying leg series, clamshells and standing glute work. No jumping needed.',m:'Add a resistance band above your knees for extra glute activation throughout.',a:'Single-leg balance work, arabesque variations and weighted glute bridges.'},
    {name:'Upper body & posture',b:'Arm circles, chest expansion, spine stretch and swan prep. Great for desk posture.',m:'Add light dumbbells (1–2kg) to the arm series and increase rep counts.',a:'Push-up variations, tricep dips on mat, full swan and the swimming exercise.'},
    {name:'Full body flow',b:'A gentle mix of all areas — great for variety days.',m:'Aim for continuous flow with minimal rest between exercises.',a:'Add balance challenges and light dumbbell movements throughout.'},
  ];
  const theme = T[focusIdx%T.length];
  return theme.name+' — '+theme[diffToLevel(difficulty)];
}

function getYogaDesc(focusIdx, difficulty){
  const T=[
    {name:'Flexibility & stretch',b:'Yin-style long holds, no pressure to go deep.',m:'Sun salutations A & B with deeper holds. Stay 5+ breaths in each pose.',a:'Full yin stretches with longer holds, use cushions as bolster alternatives.'},
    {name:'Balance & strength',b:'Tree pose, warrior I & II — use a wall for support if needed.',m:'Warrior III, half-moon and chair pose flows without wall support.',a:'Standing splits, crow pose prep and single-leg balance sequences.'},
    {name:'Breathwork & restoration',b:'Restorative yoga with cushions/blankets as props.',m:'Add pranayama between poses: 4-count inhale, 4-count exhale.',a:'Box breathing, 4-7-8 technique and a full body scan meditation to close.'},
  ];
  const theme = T[focusIdx%T.length];
  return theme.name+' — '+theme[diffToLevel(difficulty)];
}

function getRunDesc(w){
  if(w===1) return 'C25K Week 1 — Run 60s, walk 90s, repeat 8 times (~20 min). A guided C25K app or YouTube run can be helpful.';
  if(w===2) return "C25K Week 2 — Run 90s, walk 2 min, repeat 6 times. You're building already!";
  if(w===3) return 'C25K Week 3 — Alternate 90s run/walk with 3 min run/3 min walk. Great progress!';
  if(w===4) return 'C25K Week 4 — Run 3 min, walk 90s, run 5 min, walk 2.5 min, repeat. Getting strong!';
  if(w===5) return 'C25K Week 5 — Varied intervals ending in your first 20 min continuous run. Huge milestone!';
  if(w===6) return "C25K Week 6 — Mixed intervals then a 22 min continuous run. You've got this!";
  if(w===7) return 'C25K Week 7 — Three 25 min continuous runs. Incredible!';
  if(w===8) return 'C25K Week 8 — Three 28 min runs. The finish line is so close!';
  if(w===9) return 'C25K Week 9 — Three 30 min runs. C25K complete! Consider a local parkrun to celebrate.';
  const post = w-9;
  if(post<=4)  return '30 min run or 5K — maintain your base. Try a local parkrun on Saturday mornings!';
  if(post<=8)  return '35 min run — push your distance. Aim for 6K if 5K feels comfortable.';
  if(post<=12) return '40 min run — building toward 10K territory. Brilliant consistency!';
  return "45 min run — you're a runner now. A 10K race could be your next goal!";
}

function getRunFocusDesc(focusIdx, difficulty, w){
  if(focusIdx===0) return getRunDesc(w);
  const mins = difficulty==='advanced'?'40–45 min':difficulty==='intermediate'?'30–35 min':'20–25 min';
  if(focusIdx===1) return `Steady run — ${mins} at a comfortable, conversational pace.`;
  if(focusIdx===2) return `Intervals — alternate hard efforts with recovery jogs over ${mins}.`;
  return `Long slow run — keep it easy and build time on feet (${mins}+).`;
}

function getActivityDesc(s, w){
  const fi   = s.themeIdx || 0;
  const diff = s.difficulty || 'beginner';
  switch(s.type){
    case 'running': return getRunFocusDesc(fi, diff, w);
    case 'pilates': return getPilatesDesc(fi, diff);
    case 'yoga':    return getYogaDesc(fi, diff);
    case 'strength':{
      const n = ['Upper body','Lower body','Full body','Core & stability'];
      return n[fi%n.length]+' — '+diff+'. See the routine card below 💪';
    }
    case 'walking':{
      const f = ['Easy pace','Brisk','Intervals','Hills'][fi%4];
      return f+' walk — 20–45 min outdoors. Fresh air counts!';
    }
    case 'cycling':{
      const f = ['Steady','Intervals','Hills'][fi%3];
      const mins = diff==='advanced'?'45 min':diff==='intermediate'?'30–40 min':'20–30 min';
      return f+` ride — ${mins}.`;
    }
    case 'swimming':{
      const f = ['Easy lengths','Technique','Intervals'][fi%3];
      const mins = diff==='advanced'?'40 min':diff==='intermediate'?'30 min':'20 min';
      return f+` — ${mins}. Every length counts!`;
    }
    case 'dancing':{
      const f = ['Freestyle','Structured class','Cardio dance'][fi%3];
      return f+' — 20–45 min. Move however feels good!';
    }
    case 'rest': return 'Active recovery — gentle walk, light stretching or foam rolling. Listen to your body.';
    default: return s.desc || '';
  }
}

function buildSchedule(){
  return PLAN_DAY_KEYS.map(day=>{
    const p = WORKOUT_PLAN[day];
    if(!p || p.type==='rest' || !p.type){
      return {day, type:'rest', activity:'Rest / Recovery', focus:null, difficulty:null, themeIdx:0};
    }
    const meta = ACTIVITY_META[p.type] || ACTIVITY_META.rest;
    return {
      day,
      type: p.type,
      activity: meta.label,
      focus: (typeof p.focus==='number') ? p.focus : 0,
      difficulty: p.difficulty || 'beginner',
      themeIdx: (typeof p.focus==='number') ? p.focus : 0,
    };
  });
}

function planIsEmpty(){
  return !PLAN_DAY_KEYS.some(d=>WORKOUT_PLAN[d] && WORKOUT_PLAN[d].type && WORKOUT_PLAN[d].type!=='rest');
}

function renderSchedule(){
  const dynSchedule = buildSchedule();
  const key = 'w'+currentWeek;
  const checks = weekChecks[key] || {};
  let html = '<div class="card-label">Daily schedule - week '+currentWeek+'</div>';
  dynSchedule.forEach((s,i)=>{
    const done = checks[i];
    const desc = getActivityDesc(s, currentWeek);
    html += `<div class="workout-row">
      <span class="workout-day-label">${s.day}</span>
      <div class="workout-info">
        <div style="margin-bottom:2px;"><span class="badge ${badgeCls(s.type)}">${s.activity}</span></div>
        <div class="workout-desc">${desc}</div>
      </div>
      <button class="check-btn ${done?'done':''}" onclick="toggleCheck(${i})" aria-label="Mark done">
        <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
      </button>
    </div>`;
  });
  document.getElementById('workout-schedule').innerHTML = html;

  // Also update today's focus card
  const si = new Date().getDay()===0 ? 6 : new Date().getDay()-1;
  const tw = dynSchedule[si] || dynSchedule[0];
  const ta = document.getElementById('today-activity');
  const td = document.getElementById('today-desc');
  if(ta) ta.innerHTML = `<span class="badge ${badgeCls(tw.type)}" style="margin-right:8px;">${tw.activity}</span>`;
  if(td) td.textContent = getActivityDesc(tw, currentWeek);
}

function toggleCheck(i){
  const key = 'w'+currentWeek;
  if(!weekChecks[key]) weekChecks[key] = {};
  weekChecks[key][i] = !weekChecks[key][i];
  save();
  renderSchedule();
  renderOverview();
  renderStats();
  if(weekChecks[key][i]) checkAndCelebrate();
}

// ── Strength routine ──────────────────

let strengthChecks = {};

function getTodayStrengthKey(){
  return 'strength-' + wellnessDay();
}

function loadStrengthChecks(){
  try { strengthChecks = JSON.parse(localStorage.getItem('juniper_strength')||'{}'); } catch(e){ strengthChecks={}; }
}

function saveStrengthChecks(){
  try { localStorage.setItem('juniper_strength', JSON.stringify(strengthChecks)); } catch(e){}
}

function toggleSet(key){
  strengthChecks[key] = !strengthChecks[key];
  saveStrengthChecks();
  renderStrengthRoutine();
}

function renderStrengthRoutine(){
  const card    = document.getElementById('strength-routine-card');
  const content = document.getElementById('strength-routine-content');
  if(!card || !content) return;

  const sched    = buildSchedule();
  const todayIdx = new Date().getDay()===0 ? 6 : new Date().getDay()-1;
  const todaySlot = sched[todayIdx];

  if(!todaySlot || todaySlot.type!=='strength'){ card.style.display='none'; return; }
  card.style.display = 'block';

  const focusName = STRENGTH_FOCUS_NAMES[(todaySlot.focus||0) % STRENGTH_FOCUS_NAMES.length];
  const difficulty = todaySlot.difficulty || 'beginner';
  const lvl     = diffToLevel(difficulty);
  const routine = STRENGTH_ROUTINES[focusName] || STRENGTH_ROUTINES['Full body'];
  const dayKey  = getTodayStrengthKey();

  let html = `<div style="font-size:13px;font-weight:600;color:var(--pink);margin-bottom:10px;">${focusName} · ${difficulty} 💪</div>`;
  routine.forEach((ex, ei)=>{
    const nSets   = ex.sets[lvl] || 3;
    const detail  = ex[lvl] || ex.m;
    const setChips = Array.from({length:nSets},(_,si)=>{
      const key  = `${dayKey}-${focusName}-${ei}-${si}`;
      const done = strengthChecks[key];
      return `<button class="set-chip ${done?'done':''}" onclick="toggleSet('${key}')">Set ${si+1}</button>`;
    }).join('');
    html += `<div class="exercise-row">
      <div class="exercise-name">${ex.name}</div>
      <div class="exercise-detail">${detail}</div>
      <div class="exercise-sets">${setChips}</div>
    </div>`;
  });
  content.innerHTML = html;
}

// ── Weekly plan builder ───────────────

const PLAN_FULL_DAYS = {Mon:'Monday',Tue:'Tuesday',Wed:'Wednesday',Thu:'Thursday',Fri:'Friday',Sat:'Saturday',Sun:'Sunday'};

function renderPlanBuilder(){
  const wrap = document.getElementById('plan-builder');
  if(!wrap) return;
  const typeOptions = Object.keys(ACTIVITY_META);
  let html = '';
  PLAN_DAY_KEYS.forEach(day=>{
    const p    = WORKOUT_PLAN[day] || {type:'rest'};
    const meta = ACTIVITY_META[p.type] || ACTIVITY_META.rest;
    const typeSel = typeOptions.map(t=>`<option value="${t}" ${p.type===t?'selected':''}>${ACTIVITY_META[t].label}</option>`).join('');
    let focusSel = '';
    if(meta.focuses.length){
      const opts = meta.focuses.map((f,i)=>`<option value="${i}" ${(p.focus||0)===i?'selected':''}>${f}</option>`).join('');
      focusSel = `<select class="plan-sel" onchange="updatePlanDay('${day}','focus',this.value)">${opts}</select>`;
    }
    let diffSel = '';
    if(meta.difficulty){
      const opts = DIFFICULTY_LEVELS.map(d=>`<option value="${d}" ${(p.difficulty||'beginner')===d?'selected':''}>${d.charAt(0).toUpperCase()+d.slice(1)}</option>`).join('');
      diffSel = `<select class="plan-sel" onchange="updatePlanDay('${day}','difficulty',this.value)">${opts}</select>`;
    }
    const subRow = (focusSel||diffSel) ? `<div class="plan-sub-row">${focusSel}${diffSel}</div>` : '';
    html += `<div class="plan-row">
      <div class="plan-day-name">${PLAN_FULL_DAYS[day]}</div>
      <div class="plan-selects">
        <select class="plan-sel" onchange="updatePlanDay('${day}','type',this.value)">${typeSel}</select>
        ${subRow}
      </div>
    </div>`;
  });
  wrap.innerHTML = html;
}

function updatePlanDay(day, field, value){
  if(!WORKOUT_PLAN[day]) WORKOUT_PLAN[day] = {type:'rest'};
  if(field==='type'){
    WORKOUT_PLAN[day] = {type:value, focus:0, difficulty:'beginner'};
  } else if(field==='focus'){
    WORKOUT_PLAN[day].focus = parseInt(value);
  } else if(field==='difficulty'){
    WORKOUT_PLAN[day].difficulty = value;
  }
  renderPlanBuilder();
}

function saveWorkoutPlan(){
  saveProfile();
  renderSchedule();
  renderOverview();
  renderStrengthRoutine();
  showToast('plan-toast', '✓ Weekly plan saved!');
}

function exportWorkoutOutline(){
  let out = `MY WEEKLY WORKOUT PLAN\n`;
  out += `Generated from Juniper on ${new Date().toLocaleDateString()}\n`;
  out += `${'='.repeat(40)}\n\n`;

  let activeCount = 0;
  const typeCounts = {};

  PLAN_DAY_KEYS.forEach(day=>{
    const p    = WORKOUT_PLAN[day] || {type:'rest'};
    const meta = ACTIVITY_META[p.type] || ACTIVITY_META.rest;
    out += `${PLAN_FULL_DAYS[day].toUpperCase()}\n`;
    if(p.type==='rest' || !p.type){ out += `  Rest / Recovery\n\n`; return; }
    activeCount++;
    typeCounts[p.type] = (typeCounts[p.type]||0)+1;
    const focusName = meta.focuses.length ? meta.focuses[p.focus||0] : '—';
    out += `  Activity:   ${meta.label}\n`;
    if(meta.focuses.length)  out += `  Focus:      ${focusName}\n`;
    if(meta.difficulty)      out += `  Difficulty: ${p.difficulty||'beginner'}\n`;
    const slot = {type:p.type, themeIdx:p.focus||0, focus:p.focus||0, difficulty:p.difficulty||'beginner'};
    out += `  Details:    ${getActivityDesc(slot, currentWeek)}\n`;
    if(p.type==='strength'){
      const fn  = STRENGTH_FOCUS_NAMES[(p.focus||0)%STRENGTH_FOCUS_NAMES.length];
      const lvl = diffToLevel(p.difficulty||'beginner');
      const routine = STRENGTH_ROUTINES[fn]||[];
      out += `  Exercises:\n`;
      routine.forEach(ex=>{ out += `    - ${ex.name}: ${ex[lvl]||ex.m}\n`; });
    }
    out += `\n`;
  });

  out += `${'='.repeat(40)}\n`;
  out += `SUMMARY\n`;
  out += `  Active days/week: ${activeCount}\n`;
  Object.keys(typeCounts).forEach(t=>{
    out += `  ${ACTIVITY_META[t].label}: ${typeCounts[t]}x/week\n`;
  });
  out += `\nGOALS CHECK:\n`;
  out += `  - If doing C25K, aim for 3 running days/week.\n`;
  out += `  - Allow at least 1 full rest day for recovery.\n`;
  out += `  - Mix cardio and strength across the week.\n`;

  const blob = new Blob([out], {type:'text/plain'});
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = 'my-workout-plan.txt';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('plan-toast','✓ Outline downloaded!');
}

// ── Custom links ──────────────────────

function addCustomLink(){
  const label = document.getElementById('link-label').value.trim();
  const url   = document.getElementById('link-url').value.trim();
  const type  = document.getElementById('link-type').value;
  if(!label || !url){ showToast('link-toast','Please fill in both label and URL'); return; }
  if(!url.startsWith('http')){ showToast('link-toast','Please enter a full URL starting with https://'); return; }
  CUSTOM_LINKS.push({label, url, type, id: Date.now()});
  saveProfile();
  document.getElementById('link-label').value = '';
  document.getElementById('link-url').value   = '';
  renderCustomLinks();
  showToast('link-toast','✓ Link added!');
}

function deleteCustomLink(id){
  CUSTOM_LINKS = CUSTOM_LINKS.filter(l=>l.id!==id);
  saveProfile();
  renderCustomLinks();
}

function renderCustomLinks(){
  const el = document.getElementById('custom-links-list');
  if(!el) return;
  if(!CUSTOM_LINKS.length){ el.innerHTML=''; document.getElementById('links-empty').style.display='block'; return; }
  document.getElementById('links-empty').style.display='none';
  el.innerHTML = CUSTOM_LINKS.map(l=>`
    <div class="yt-link" style="position:relative;">
      <span class="badge ${badgeCls(l.type)}" style="flex-shrink:0;">${l.type==='running'?'Run':l.type==='pilates'?'Pilates':l.type==='strength'?'Strength':'Other'}</span>
      <a href="${l.url}" target="_blank" style="flex:1;font-size:13px;color:var(--text);text-decoration:none;">${l.label} ↗</a>
      <button onclick="deleteCustomLink(${l.id})" style="background:none;border:none;color:var(--text-3);font-size:18px;cursor:pointer;padding:0 4px;">×</button>
    </div>
  `).join('');
}
