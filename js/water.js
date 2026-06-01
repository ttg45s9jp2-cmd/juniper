// ══════════════════════════════════════
//  WATER.JS — water tracking
// ══════════════════════════════════════

function getTodayWater(){
  const k = wellnessDay();
  if(!waterLog[k]) waterLog[k] = {total:0, history:[]};
  return waterLog[k];
}

function addWater(ml){
  const w = getTodayWater();
  w.total += ml;
  w.history.push(ml);
  save();
  renderWater();
  checkAndCelebrate();
}

function undoWater(){
  const w = getTodayWater();
  if(!w.history.length) return;
  w.total = Math.max(0, w.total - w.history.pop());
  save();
  renderWater();
}

function renderWater(){
  const w = getTodayWater();
  const pct = Math.min(100, Math.round((w.total / WATER_GOAL) * 100));
  const display = w.total >= 1000 ? (w.total/1000).toFixed(1)+' L' : w.total+' ml';
  const goalL = (WATER_GOAL/1000).toFixed(1);
  document.getElementById('water-amount').innerHTML = display+' <span>of '+goalL+' L</span>';
  document.getElementById('water-prog').style.width = pct+'%';
  document.getElementById('water-done').style.display = w.total >= WATER_GOAL ? 'block' : 'none';
}
