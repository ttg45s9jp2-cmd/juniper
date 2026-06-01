// ══════════════════════════════════════
//  UTILS.JS — shared helpers
// ══════════════════════════════════════

function todayKey(){
  return new Date().toISOString().split('T')[0];
}

// Returns the current "wellness day" key — resets at wake time, not midnight
function wellnessDay(){
  const now = new Date();
  const resetHour = ((WAKE_HOUR - 3) + 24) % 24;
  const hour = now.getHours();
  if(hour < resetHour){
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate()-1);
    return yesterday.toISOString().split('T')[0];
  }
  return now.toISOString().split('T')[0];
}

function showToast(id, msg){
  const el = document.getElementById(id);
  if(!el) return;
  el.textContent = msg;
  el.style.display = 'block';
  setTimeout(()=>el.style.display='none', 3000);
}

function fmtHr(h){
  // Format a 0-23 hour as 12-hour am/pm, e.g. 13 → "1:00pm"
  const h12 = h % 12 || 12;
  return h12 + ':00' + (h >= 12 ? 'pm' : 'am');
}

function fmtTimeInput(h){
  return String(h).padStart(2,'0') + ':00';
}

// ── Confetti ──────────────────────────
let confettiAnim = null;
let confettiPieces = [];

function launchConfetti(duration=2800){
  const canvas = document.getElementById('confetti-canvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.display = 'block';

  if(confettiAnim) cancelAnimationFrame(confettiAnim);

  confettiPieces = [];
  const count = 110;
  for(let i=0; i<count; i++){
    confettiPieces.push({
      x: Math.random() * canvas.width,
      y: -10 - Math.random() * 80,
      w: 7 + Math.random() * 7,
      h: 4 + Math.random() * 5,
      color: CONFETTI_COLORS[Math.floor(Math.random()*CONFETTI_COLORS.length)],
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.18,
      vx: (Math.random() - 0.5) * 3.5,
      vy: 2.5 + Math.random() * 3.5,
      shape: Math.random() > 0.5 ? 'rect' : 'circle',
      opacity: 1,
    });
  }

  const startTime = performance.now();

  function draw(now){
    const elapsed = now - startTime;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    confettiPieces.forEach(p=>{
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.07;
      p.vx *= 0.99;
      p.rotation += p.rotSpeed;
      if(elapsed > duration - 600) p.opacity = Math.max(0, p.opacity - 0.018);

      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      if(p.shape === 'circle'){
        ctx.beginPath();
        ctx.arc(0, 0, p.w/2, 0, Math.PI*2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
      }
      ctx.restore();
    });

    if(elapsed < duration){
      confettiAnim = requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      canvas.style.display = 'none';
      confettiAnim = null;
    }
  }

  confettiAnim = requestAnimationFrame(draw);
}
