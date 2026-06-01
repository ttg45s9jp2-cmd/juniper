// ══════════════════════════════════════
//  STATS.JS — points, streaks, badges, levels
// ══════════════════════════════════════

let prevPts = 0;
let prevBadges = new Set();
let prevWaterGoalDate = '';

function getWeightMilestones(){
  const total = Math.abs(START_WEIGHT - GOAL_WEIGHT);
  if(total <= 0) return [];
  return [25, 50, 75, 100].map(pct=>{
    const kgNeeded = Math.round(total * pct / 100 * 10) / 10;
    return {
      id:   'wt-pct-' + pct,
      icon: pct === 100 ? '🏆' : pct >= 75 ? '🌟' : pct >= 50 ? '⭐' : '🎯',
      name: pct === 100 ? 'Goal reached!' : pct + '% of the way there',
      desc: pct === 100
        ? 'You reached your goal — what a milestone!'
        : pct + '% complete (' + kgNeeded + ' kg toward your goal)',
      kg: kgNeeded,
    };
  });
}

function getBadgesDef(){
  return [
    {id:'first-checkin', icon:'⚖️', name:'First check-in',  desc:'Log your first weight entry'},
    {id:'first-workout', icon:'💪', name:'First workout',   desc:'Tick your first scheduled session'},
    {id:'first-week',    icon:'🌅', name:'First full week', desc:'Tick every active day in a week'},
    {id:'hydro-hero',    icon:'💧', name:'Hydration hero',  desc:'Hit your water goal 7 days in a row'},
    {id:'streak-3',      icon:'✨', name:'3-day streak',    desc:'Be active 3 days in a row'},
    {id:'streak-7',      icon:'🔥', name:'7-day streak',    desc:'Be active 7 days in a row'},
    {id:'streak-14',     icon:'🔥', name:'14-day streak',   desc:'Two whole weeks in a row!'},
    {id:'streak-30',     icon:'🌟', name:'30-day streak',   desc:'A month of consistency'},
    ...getWeightMilestones(),
  ];
}

function calcPoints(){
  let pts = 0;
  Object.values(weekChecks).forEach(week=>{
    Object.values(week).forEach(done=>{ if(done) pts += PTS.workout; });
  });
  pts += entries.length * PTS.checkin;
  Object.values(waterLog).forEach(day=>{
    if(day.total >= WATER_GOAL) pts += PTS.water;
  });
  const streak = calcStreak();
  if(streak >= 7)      pts += PTS.streak7;
  else if(streak >= 3) pts += PTS.streak3;
  return pts;
}

function calcStreak(){
  const today = new Date();
  let streak  = 0;
  for(let i=0; i<90; i++){
    const d   = new Date(today);
    d.setDate(d.getDate()-i);
    const key = d.toISOString().split('T')[0];
    const hasWater = waterLog[key] && waterLog[key].total > 0;
    const hasEntry = entries.some(e=>e.date===key);
    if(hasWater || hasEntry || i===0){
      if(i===0 && !hasWater && !hasEntry){ continue; }
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

function calcBestStreak(){
  const activeDates = new Set([
    ...Object.keys(waterLog).filter(k=>waterLog[k].total>0),
    ...entries.map(e=>e.date),
  ]);
  const sorted = [...activeDates].sort();
  if(!sorted.length) return 0;
  let best=1, cur=1;
  for(let i=1; i<sorted.length; i++){
    const prev = new Date(sorted[i-1]);
    const curr = new Date(sorted[i]);
    const diff = (curr-prev)/(1000*60*60*24);
    if(diff===1){ cur++; best=Math.max(best,cur); }
    else cur=1;
  }
  return best;
}

function calcBadges(){
  const earned = new Set();
  if(entries.length > 0) earned.add('first-checkin');
  const anyTick = Object.values(weekChecks).some(w=>Object.values(w).some(Boolean));
  if(anyTick) earned.add('first-workout');
  const planLength = buildSchedule().filter(s=>s.type!=='rest').length || 7;
  if(Object.values(weekChecks).some(w=>Object.values(w).filter(Boolean).length >= planLength)) earned.add('first-week');
  const waterGoalDays = Object.values(waterLog).filter(d=>d.total>=WATER_GOAL).length;
  if(waterGoalDays >= 7) earned.add('hydro-hero');
  const s = calcStreak();
  if(s >= 3)  earned.add('streak-3');
  if(s >= 7)  earned.add('streak-7');
  if(s >= 14) earned.add('streak-14');
  if(s >= 30) earned.add('streak-30');
  if(entries.length > 0){
    const lowest = Math.min(...entries.map(e=>e.weight));
    const moved  = Math.abs(START_WEIGHT - lowest);
    getWeightMilestones().forEach(m=>{ if(moved >= m.kg) earned.add(m.id); });
  }
  return earned;
}

function getLevel(pts){
  for(let i=LEVELS.length-1; i>=0; i--){
    if(pts >= LEVELS[i].min) return i;
  }
  return 0;
}

function renderStats(){
  const pts    = calcPoints();
  const streak = calcStreak();
  const earned = calcBadges();
  const lvlIdx = getLevel(pts);
  const lvl    = LEVELS[lvlIdx];
  const next   = LEVELS[lvlIdx+1];

  document.getElementById('level-emoji').textContent = lvl.emoji;
  document.getElementById('level-name').textContent  = lvl.name;
  document.getElementById('level-desc').textContent  = lvl.desc;
  document.getElementById('stat-pts').innerHTML      = pts+'<span> pts</span>';
  document.getElementById('stat-streak').innerHTML   = streak+'<span> days</span>';
  document.getElementById('stat-streak-sub').textContent = streak>=7?'on fire!! 🔥🔥':streak>=3?'great streak! 🔥':'keep going!';

  if(next){
    const pctInLevel = Math.round(((pts-lvl.min)/(next.min-lvl.min))*100);
    document.getElementById('level-bar').style.width = pctInLevel+'%';
    document.getElementById('pts-label').textContent = pts+' pts';
    document.getElementById('pts-next').textContent  = (next.min-pts)+' pts to '+next.name;
  } else {
    document.getElementById('level-bar').style.width = '100%';
    document.getElementById('pts-label').textContent = pts+' pts';
    document.getElementById('pts-next').textContent  = 'Maximum level reached! 🏆';
  }

  const grid = document.getElementById('badges-grid');
  if(grid){
    grid.innerHTML = getBadgesDef().map(b=>{
      const e = earned.has(b.id);
      return `<div class="badge-card ${e?'earned':''}">
        <span class="badge-icon">${e?b.icon:'🔒'}</span>
        <div>
          <div class="badge-name">${b.name}</div>
          <div class="badge-desc">${e?'Earned! ✓':b.desc}</div>
        </div>
      </div>`;
    }).join('');
  }

  const roadmap = document.getElementById('level-roadmap');
  if(roadmap){
    roadmap.innerHTML = LEVELS.map((l,i)=>{
      const isCurrent = i===lvlIdx;
      const isDone    = i<lvlIdx;
      return `<div class="roadmap-row ${isCurrent?'current':''} ${isDone?'done':''}">
        <span class="roadmap-emoji">${l.emoji}</span>
        <div class="roadmap-info">
          <div class="roadmap-name">${l.name}</div>
          <div class="roadmap-pts">${l.min}${LEVELS[i+1]?' – '+(LEVELS[i+1].min-1):'+' } pts · ${l.desc}</div>
        </div>
        ${isCurrent?'<span class="roadmap-tag">you are here</span>':''}
        ${isDone?'<span style="font-size:16px;">✓</span>':''}
      </div>`;
    }).join('');
  }
}

function renderStreakUI(){
  const streak = calcStreak();
  const best   = Math.max(calcBestStreak(), streak);
  const savedBest = parseInt(localStorage.getItem('juniper_best_streak')||'0');
  const newBest   = Math.max(savedBest, best);
  localStorage.setItem('juniper_best_streak', newBest);

  const bigNum = document.getElementById('streak-big-num');
  if(bigNum) bigNum.textContent = streak;

  const fireBadge = document.getElementById('streak-fire-badge');
  if(fireBadge){
    if(streak>=7)      fireBadge.textContent='🔥🔥';
    else if(streak>=3) fireBadge.textContent='🔥';
    else if(streak>=1) fireBadge.textContent='✨';
    else               fireBadge.textContent='';
  }

  const msg = document.getElementById('streak-msg');
  if(msg){
    if(streak===0)      msg.textContent='Start today — even a little counts! 🌱';
    else if(streak===1) msg.textContent='Day one! Every streak starts here 🌸';
    else if(streak<3)   msg.textContent=`${streak} days in a row — keep it going!`;
    else if(streak<7)   msg.textContent=`${streak} days strong 🔥 You're building something real!`;
    else if(streak<14)  msg.textContent=`${streak} days in a row — this is becoming a habit 🌟`;
    else                msg.textContent=`${streak} days!! You're absolutely unstoppable 🏆`;
  }

  const bestEl = document.getElementById('streak-best');
  if(bestEl) bestEl.textContent = newBest + (newBest===1?' day':' days') + (newBest===streak && streak>1?' 🏆':'');

  const cal = document.getElementById('streak-calendar');
  if(cal){
    const today = new Date();
    const activeDates = new Set([
      ...Object.keys(waterLog).filter(k=>waterLog[k].total>0),
      ...entries.map(e=>e.date),
    ]);
    const dayLabels = ['S','M','T','W','T','F','S'];
    let html = '';
    for(let i=13; i>=0; i--){
      const d      = new Date(today);
      d.setDate(d.getDate()-i);
      const key      = d.toISOString().split('T')[0];
      const lbl      = dayLabels[d.getDay()];
      const isActive = activeDates.has(key);
      const isToday  = i===0;
      html += `<div class="streak-cal-day">
        <div class="streak-cal-dot ${isActive?'active':''} ${isToday?'today':''}"></div>
        <span class="streak-cal-lbl">${lbl}</span>
      </div>`;
    }
    cal.innerHTML = html;
  }
}

function checkAndCelebrate(){
  const newPts    = calcPoints();
  const newBadges = calcBadges();
  const todayWater = getTodayWater();
  const todayKey2  = todayKey();

  let newBadgeEarned = false;
  newBadges.forEach(b=>{ if(!prevBadges.has(b)) newBadgeEarned=true; });

  const prevLevel = getLevel(prevPts);
  const newLevel  = getLevel(newPts);
  const levelledUp = newLevel > prevLevel;

  const hitWaterToday = todayWater.total >= WATER_GOAL && prevWaterGoalDate !== todayKey2;
  if(hitWaterToday) prevWaterGoalDate = todayKey2;

  if(newBadgeEarned || levelledUp || hitWaterToday){
    launchConfetti(levelledUp ? 4000 : 2800);
    juniperCelebrate();
  }

  prevPts    = newPts;
  prevBadges = newBadges;
}
