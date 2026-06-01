// ══════════════════════════════════════
//  PROGRESS.JS — check-in log, chart, goal forecast, BMR calc
// ══════════════════════════════════════

let weightChart = null;
let currentChartMetric = 'weight';

function saveLog(){
  const w     = parseFloat(document.getElementById('log-weight').value);
  const waist = parseFloat(document.getElementById('log-waist').value)||null;
  const hips  = parseFloat(document.getElementById('log-hips').value)||null;
  const chest = parseFloat(document.getElementById('log-chest').value)||null;
  const mood  = document.getElementById('log-mood').value;
  if(isNaN(w)||w<40||w>150){ alert('Please enter a valid weight between 40–150 kg'); return; }
  entries.push({date:todayKey(), weight:w, waist, hips, chest, mood});
  save();
  ['log-weight','log-waist','log-hips','log-chest'].forEach(id=>document.getElementById(id).value='');
  document.getElementById('log-mood').value = '';
  const t = document.getElementById('log-success');
  t.style.display = 'block';
  setTimeout(()=>t.style.display='none', 2500);
  renderEntries();
  renderChart();
  renderOverview();
  renderStats();
  checkAndCelebrate();
  openPolaroidModal(entries.length-1);
}

function deleteEntry(i){
  if(confirm('Delete this entry?')){ entries.splice(i,1); save(); renderEntries(); renderChart(); renderOverview(); }
}

function renderEntries(){
  if(!entries.length){ document.getElementById('entries-list').innerHTML='<div class="empty">No check-ins yet!</div>'; return; }
  let html = '';
  [...entries].reverse().forEach((e,ri)=>{
    const i = entries.length-1-ri;
    let d = [];
    if(e.waist) d.push('waist '+e.waist+'cm');
    if(e.hips)  d.push('hips '+e.hips+'cm');
    if(e.chest) d.push('chest '+e.chest+'cm');
    if(e.mood)  d.push(e.mood);
    html += `<div class="entry"><div><div class="entry-date">${e.date}</div><div class="entry-weight">${e.weight.toFixed(1)} kg</div>${d.length?'<div class="entry-details">'+d.join(' · ')+'</div>':''}</div><button class="entry-del" onclick="deleteEntry(${i})">×</button></div>`;
  });
  document.getElementById('entries-list').innerHTML = html;
}

function switchChart(metric, btn){
  currentChartMetric = metric;
  document.querySelectorAll('.chart-tog').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  renderChart();
}

function renderChart(){
  const canvas   = document.getElementById('weightChart');
  const emptyMsg = document.getElementById('chart-empty-msg');
  if(!canvas) return;
  if(weightChart){ weightChart.destroy(); weightChart=null; }

  const metric  = currentChartMetric;
  const label   = {weight:'Weight (kg)', waist:'Waist (cm)', hips:'Hips (cm)', chest:'Chest (cm)'}[metric];
  const unit    = metric === 'weight' ? ' kg' : ' cm';
  const color   = {weight:'#D4537E', waist:'#4A9EE0', hips:'#9B6ED4', chest:'#E8924A'}[metric];
  const bgColor = {weight:'rgba(212,83,126,0.07)', waist:'rgba(74,158,224,0.07)', hips:'rgba(155,110,212,0.07)', chest:'rgba(232,146,74,0.07)'}[metric];

  const filtered = entries.filter(e=>e[metric] !== null && e[metric] !== undefined && e[metric] !== '');
  if(!filtered.length){
    canvas.style.display = 'none';
    if(emptyMsg){
      emptyMsg.style.display = 'block';
      emptyMsg.textContent = metric === 'weight'
        ? 'Log your first check-in to see your chart!'
        : `No ${metric} measurements logged yet — add them during a check-in!`;
    }
    return;
  }
  canvas.style.display = 'block';
  if(emptyMsg) emptyMsg.style.display = 'none';

  const dark      = window.matchMedia('(prefers-color-scheme:dark)').matches;
  const gridColor = dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  const tickColor = dark ? '#6A6962' : '#999890';
  const vals   = filtered.map(e=>e[metric]);
  const minVal = Math.floor((Math.min(...vals) - 3) / 5) * 5;
  const maxVal = Math.ceil((Math.max(...vals) + 3) / 5) * 5;

  const datasets = [{
    label, data: filtered.map(e=>e[metric]),
    borderColor: color, backgroundColor: bgColor,
    borderWidth: 2.5, pointRadius: 5,
    pointBackgroundColor: color, pointBorderColor: 'white', pointBorderWidth: 2,
    fill: true, tension: 0.35,
  }];

  if(metric === 'weight'){
    datasets.push({
      label:'Goal', data: filtered.map(()=>GOAL_WEIGHT),
      borderColor:'#1D9E75', borderWidth:1.5, borderDash:[5,5],
      pointRadius:0, fill:false,
    });
  }

  weightChart = new Chart(canvas, {
    type:'line',
    data:{ labels: filtered.map(e=>e.date), datasets },
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{legend:{display:false}},
      scales:{
        y:{
          min: metric==='weight' ? Math.floor(Math.min(GOAL_WEIGHT-2,...vals)/5)*5 : minVal,
          max: metric==='weight' ? Math.ceil(Math.max(START_WEIGHT+2,...vals)/5)*5 : maxVal,
          grid:{color:gridColor},
          ticks:{color:tickColor,font:{size:11},callback:v=>v+unit}
        },
        x:{grid:{display:false},ticks:{color:tickColor,font:{size:10},maxRotation:35,maxTicksLimit:6}},
      }
    }
  });
}

// ── Goal Forecast / BMR ───────────────

function getCurrentWeight(){
  const valid = [...entries].filter(e=>e.weight).sort((a,b)=>b.date.localeCompare(a.date));
  return valid[0]?.weight || START_WEIGHT;
}

function calcBMR(){
  if(!USER_HEIGHT_CM || !USER_AGE) return null;
  const w    = getCurrentWeight();
  const base = (10 * w) + (6.25 * USER_HEIGHT_CM) - (5 * USER_AGE);
  if(USER_SEX === 'male')   return Math.round(base + 5);
  if(USER_SEX === 'female') return Math.round(base - 161);
  return Math.round(base - 78);
}

function calcTDEE(){
  const bmr = calcBMR();
  if(!bmr) return null;
  return Math.round(bmr * USER_ACTIVITY);
}

function calcActualWeeklyLoss(){
  const valid = [...entries].filter(e=>e.weight).sort((a,b)=>a.date.localeCompare(b.date));
  if(valid.length < 4) return null;
  const first = new Date(valid[0].date);
  const last  = new Date(valid[valid.length-1].date);
  const weeks = (last - first) / (1000*60*60*24*7);
  if(weeks < 2) return null;
  const loss = valid[0].weight - valid[valid.length-1].weight;
  return loss / weeks;
}

function weeksToMonths(w){
  const m = Math.round(w / 4.33 * 10) / 10;
  if(m < 1.5)  return Math.round(w) + ' weeks';
  if(m < 12)   return '~' + Math.round(m) + ' months';
  const yrs = Math.floor(m/12), rem = Math.round(m%12);
  return '~' + yrs + (rem?` yr ${rem} mo`:' year');
}

function getIFWindowHours(windowType){
  if(windowType === '16:8') return 8;
  if(windowType === '18:6') return 6;
  if(windowType === '20:4') return 4;
  if(windowType === 'omad') return 2;
  return null;
}

function renderIFTimes(){
  const display   = document.getElementById('if-times-display');
  const customRow = document.getElementById('if-custom-row');
  const windowSel = document.getElementById('settings-ifwindow');
  if(!display || !windowSel) return;

  const windowType = windowSel.value;
  const isCustom   = windowType === 'custom';
  if(customRow) customRow.style.display = isCustom ? 'block' : 'none';

  if(isCustom){
    const startEl = document.getElementById('settings-if-start');
    const endEl   = document.getElementById('settings-if-end');
    const startH  = startEl?.value ? parseInt(startEl.value.split(':')[0]) : null;
    const endH    = endEl?.value   ? parseInt(endEl.value.split(':')[0])   : null;
    if(startH !== null && endH !== null){
      const hrs = endH > startH ? endH - startH : (24 - startH) + endH;
      display.innerHTML = buildIFDisplay(startH, endH, hrs, 24-hrs, false);
    } else {
      display.innerHTML = `<div style="font-size:12px;color:var(--text-3);padding:6px 0;">Set your eating start and end times above.</div>`;
    }
    return;
  }

  const windowHours = getIFWindowHours(windowType);
  if(!windowHours){ display.innerHTML = ''; return; }
  const eatEnd   = ((SLEEP_HOUR - 2) + 24) % 24;
  const eatStart = ((eatEnd - windowHours) + 24) % 24;
  const fastingHours = 24 - windowHours;
  const tooEarly = eatStart < WAKE_HOUR;
  display.innerHTML = buildIFDisplay(eatStart, eatEnd, windowHours, fastingHours, tooEarly);
}

function buildIFDisplay(eatStart, eatEnd, windowHours, fastingHours, tooEarly){
  const earlyWarning = tooEarly ? `
    <div style="font-size:12px;color:var(--amber);background:var(--amber-light);border-radius:6px;padding:8px 10px;margin-top:8px;line-height:1.5;">
      This window starts at ${fmtHr(eatStart)}, before your set wake time of ${fmtHr(WAKE_HOUR)}.
      Consider a shorter fasting window or adjusting your wake time.
    </div>` : '';
  return `
    <div style="background:var(--bg);border-radius:var(--radius-sm);padding:12px 14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span style="font-size:13px;color:var(--text-2);">Eating window</span>
        <span style="font-size:16px;font-weight:700;color:var(--green-dark);">${fmtHr(eatStart)} &ndash; ${fmtHr(eatEnd)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span style="font-size:13px;color:var(--text-2);">Fasting window</span>
        <span style="font-size:16px;font-weight:700;color:var(--pink);">${fmtHr(eatEnd)} &ndash; ${fmtHr(eatStart)}</span>
      </div>
      <div style="height:8px;background:var(--border);border-radius:99px;overflow:hidden;margin-bottom:8px;">
        <div style="height:100%;border-radius:99px;background:linear-gradient(90deg,var(--green),var(--green-dark));width:${Math.round(windowHours/24*100)}%;transition:width 0.3s;"></div>
      </div>
      <div style="display:flex;justify-content:space-between;">
        <span style="font-size:11px;color:var(--green-dark);">✓ Eating: ${windowHours}h</span>
        <span style="font-size:11px;color:var(--pink);">⏱ Fasting: ${fastingHours}h</span>
      </div>
      ${earlyWarning}
    </div>`;
}

function toggleIfWindow(){
  const lm    = document.getElementById('settings-lossmethod');
  const ifRow = document.getElementById('if-window-row');
  if(lm && ifRow) ifRow.style.display = lm.value === 'if' ? 'block' : 'none';
  if(lm && lm.value === 'if') renderIFTimes();
}

function renderGoalForecast(){
  const card = document.getElementById('goal-forecast-card');
  if(!card) return;

  const weightToLose = getCurrentWeight() - GOAL_WEIGHT;
  const tdee         = calcTDEE();
  const actualRate   = calcActualWeeklyLoss();
  const hasPersonalised = entries.filter(e=>e.weight).length >= 8;

  if(!USER_HEIGHT_CM || !USER_AGE){
    card.innerHTML = `
      <div class="card-label">🌿 Goal Forecast</div>
      <div style="font-size:13px;color:var(--text-2);line-height:1.6;padding:8px 0;">
        Add your height, age, and a few details in <strong>Settings</strong> below to unlock your personalised goal forecast.
      </div>`;
    return;
  }

  if(weightToLose <= 0){
    card.innerHTML = `<div class="card-label">🌿 Goal Forecast</div>
      <div style="font-size:13px;color:var(--green-dark);padding:8px 0;">You've reached your goal weight! 🏆</div>`;
    return;
  }

  const steadyWks   = weightToLose / 0.3;
  const moderateWks = weightToLose / 0.5;
  const fasterWks   = weightToLose / 0.75;

  let intakeLow = 0, intakeHigh = 0;
  if(tdee){
    if(LOSS_METHOD === 'gentle')       { intakeLow = tdee-350; intakeHigh = tdee-250; }
    else if(LOSS_METHOD === 'faster')  { intakeLow = tdee-800; intakeHigh = tdee-700; }
    else                               { intakeLow = tdee-550; intakeHigh = tdee-450; }
  }

  let personalisedHTML = '';
  if(hasPersonalised && actualRate !== null && actualRate > 0){
    const projWks  = weightToLose / actualRate;
    const projDate = new Date();
    projDate.setDate(projDate.getDate() + Math.round(projWks * 7));
    const months  = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const projStr = months[projDate.getMonth()] + ' ' + projDate.getFullYear();
    personalisedHTML = `
      <div style="background:var(--green-light);border-radius:var(--radius-sm);padding:12px 14px;margin-bottom:12px;">
        <div style="font-size:11px;font-weight:600;color:var(--green-dark);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;">Based on your actual progress</div>
        <div style="font-size:20px;font-weight:700;color:var(--green-dark);">${actualRate.toFixed(2)} kg/week</div>
        <div style="font-size:13px;color:var(--green-dark);margin-top:4px;">average over your last ${entries.filter(e=>e.weight).length} check-ins</div>
        <div style="font-size:13px;color:var(--green-dark);margin-top:8px;font-weight:600;">Projected goal: ${projStr} (${weeksToMonths(projWks)} from now)</div>
        <div style="font-size:11px;color:var(--green-dark);opacity:0.75;margin-top:4px;">This personalised estimate updates with every check-in</div>
      </div>`;
  } else if(!hasPersonalised){
    personalisedHTML = `
      <div style="font-size:12px;color:var(--text-3);background:var(--bg);border-radius:var(--radius-sm);padding:10px 12px;margin-bottom:12px;">
        After 8 check-ins I'll switch to a personalised forecast based on your actual progress (${entries.filter(e=>e.weight).length}/8 so far) 🌱
      </div>`;
  }

  const ifNote = LOSS_METHOD === 'if' ? (()=>{
    const wh = getIFWindowHours(IF_WINDOW);
    let timeStr = IF_WINDOW;
    if(wh){
      const eatEnd   = ((SLEEP_HOUR - 2) + 24) % 24;
      const eatStart = ((eatEnd - wh) + 24) % 24;
      timeStr = `${fmtHr(eatStart)}–${fmtHr(eatEnd)}`;
    }
    return `<div style="font-size:12px;color:var(--text-2);background:var(--bg);border-radius:var(--radius-sm);padding:10px 12px;margin-bottom:12px;line-height:1.55;">
      Eating window: <strong>${timeStr}</strong> (${IF_WINDOW}). IF works primarily by helping you maintain a calorie deficit naturally — the timeline uses the same maths as calorie counting.
    </div>`;
  })() : '';

  const fasterNote = LOSS_METHOD === 'faster' ? `
    <div style="font-size:12px;color:var(--amber);background:var(--amber-light);border-radius:var(--radius-sm);padding:10px 12px;margin-bottom:12px;line-height:1.55;">
      Faster loss may not suit everyone. Consider a gentler approach if you feel fatigued or very restricted.
    </div>` : '';

  card.innerHTML = `
    <div class="card-label">🌿 Goal Forecast</div>
    ${personalisedHTML}
    ${ifNote}
    ${fasterNote}
    ${tdee ? `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
      <div style="background:var(--bg);border-radius:var(--radius-sm);padding:12px 10px;text-align:center;">
        <div style="font-size:11px;color:var(--text-3);margin-bottom:4px;">Maintenance</div>
        <div style="font-size:18px;font-weight:700;color:var(--text);">≈${tdee.toLocaleString()}</div>
        <div style="font-size:11px;color:var(--text-3);">kcal/day</div>
      </div>
      <div style="background:var(--bg);border-radius:var(--radius-sm);padding:12px 10px;text-align:center;">
        <div style="font-size:11px;color:var(--text-3);margin-bottom:4px;">Suggested intake</div>
        <div style="font-size:18px;font-weight:700;color:var(--pink);">${intakeLow.toLocaleString()}–${intakeHigh.toLocaleString()}</div>
        <div style="font-size:11px;color:var(--text-3);">kcal/day</div>
      </div>
    </div>` : ''}
    <div style="font-size:12px;font-weight:600;color:var(--text-3);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px;">Estimated timeline to ${GOAL_WEIGHT.toFixed(1)} kg</div>
    <div style="display:flex;flex-direction:column;gap:7px;margin-bottom:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;background:var(--bg);border-radius:var(--radius-sm);padding:10px 12px;">
        <span style="font-size:14px;">🐢 Steady pace</span><span style="font-size:14px;font-weight:600;color:var(--text);">${weeksToMonths(steadyWks)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;background:var(--bg);border-radius:var(--radius-sm);padding:10px 12px;">
        <span style="font-size:14px;">🚶 Moderate pace</span><span style="font-size:14px;font-weight:600;color:var(--text);">${weeksToMonths(moderateWks)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;background:var(--bg);border-radius:var(--radius-sm);padding:10px 12px;">
        <span style="font-size:14px;">🏃 Faster pace</span><span style="font-size:14px;font-weight:600;color:var(--text);">${weeksToMonths(fasterWks)}</span>
      </div>
    </div>
    <div style="font-size:11px;color:var(--text-3);line-height:1.6;border-top:0.5px solid var(--border);padding-top:10px;">
      Estimates only. Actual progress depends on consistency, water retention, hormonal fluctuations, and many individual factors. Your body doesn't follow a perfect schedule — and that's completely normal 🌸
    </div>`;
}
