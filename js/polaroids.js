// ══════════════════════════════════════
//  POLAROIDS.JS — photo management (IndexedDB)
// ══════════════════════════════════════

let polaroidDB = null;
let pendingPolaroidEntryIdx = null;
let lightboxCurrentId = null;

function initDB(){
  return new Promise((resolve, reject)=>{
    const req = indexedDB.open('juniper', 1);
    req.onupgradeneeded = e=>{
      const db = e.target.result;
      if(!db.objectStoreNames.contains('polaroids')){
        db.createObjectStore('polaroids', {keyPath:'id', autoIncrement:true});
      }
    };
    req.onsuccess = e=>{ polaroidDB=e.target.result; resolve(polaroidDB); };
    req.onerror   = ()=>reject(req.error);
  });
}

function dbGetAll(){
  return new Promise((resolve, reject)=>{
    if(!polaroidDB){ resolve([]); return; }
    const tx  = polaroidDB.transaction('polaroids','readonly');
    const req = tx.objectStore('polaroids').getAll();
    req.onsuccess = ()=>resolve(req.result||[]);
    req.onerror   = ()=>reject(req.error);
  });
}

function dbAdd(record){
  return new Promise((resolve, reject)=>{
    if(!polaroidDB){ reject('DB not ready'); return; }
    const tx  = polaroidDB.transaction('polaroids','readwrite');
    const req = tx.objectStore('polaroids').add(record);
    req.onsuccess = ()=>resolve(req.result);
    req.onerror   = ()=>reject(req.error);
  });
}

function dbDelete(id){
  return new Promise((resolve, reject)=>{
    if(!polaroidDB){ reject('DB not ready'); return; }
    const tx  = polaroidDB.transaction('polaroids','readwrite');
    const req = tx.objectStore('polaroids').delete(id);
    req.onsuccess = ()=>resolve();
    req.onerror   = ()=>reject(req.error);
  });
}

function openPolaroidModal(entryIdx){
  pendingPolaroidEntryIdx = entryIdx;
  document.getElementById('polaroid-caption').value = '';
  document.getElementById('polaroid-preview-wrap').style.display = 'none';
  document.getElementById('polaroid-file').value = '';
  const modal = document.getElementById('polaroid-modal');
  modal.style.display = 'flex';
}

function closePolaroidModal(){
  document.getElementById('polaroid-modal').style.display = 'none';
  pendingPolaroidEntryIdx = null;
}

function previewPolaroid(event){
  const file = event.target.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = e=>{
    const img = document.getElementById('polaroid-preview');
    img.src = e.target.result;
    document.getElementById('polaroid-preview-wrap').style.display = 'block';
  };
  reader.readAsDataURL(file);
}

function savePolaroid(){
  const file    = document.getElementById('polaroid-file').files[0];
  const caption = document.getElementById('polaroid-caption').value.trim();
  const entry   = pendingPolaroidEntryIdx !== null ? entries[pendingPolaroidEntryIdx] : null;

  if(!file){ closePolaroidModal(); return; }

  const reader = new FileReader();
  reader.onload = async e=>{
    const record = {
      dataUrl:  e.target.result,
      caption,
      date:     entry ? entry.date : todayKey(),
      weight:   entry ? entry.weight : null,
      mood:     entry ? entry.mood  : null,
      entryIdx: pendingPolaroidEntryIdx,
      rotation: (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 2.2),
    };
    try {
      await dbAdd(record);
      closePolaroidModal();
      renderPolaroids();
      launchConfetti(2000);
    } catch(err) {
      alert('Could not save photo. Storage may be full.');
      closePolaroidModal();
    }
  };
  reader.readAsDataURL(file);
}

async function renderPolaroids(){
  const gallery = document.getElementById('polaroid-gallery');
  if(!gallery) return;
  const all = await dbGetAll();
  if(!all.length){
    gallery.innerHTML = '<div class="empty">No polaroids yet — log a check-in to add your first one!</div>';
    return;
  }
  const sorted = [...all].sort((a,b)=>b.id-a.id);
  gallery.innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;padding:4px 2px;">${
    sorted.map(p=>`
      <div class="polaroid" style="transform:rotate(${p.rotation||0}deg);" onclick="openLightbox(${p.id})">
        <img src="${p.dataUrl}" alt="progress photo ${p.date}"/>
        <div class="polaroid-date">${p.date}</div>
        ${p.weight?`<div class="polaroid-weight">${p.weight.toFixed(1)} kg</div>`:''}
        ${p.caption?`<div class="polaroid-caption">${p.caption}</div>`:''}
      </div>
    `).join('')
  }</div>`;
}

async function openLightbox(id){
  const all = await dbGetAll();
  const p   = all.find(x=>x.id===id);
  if(!p) return;
  lightboxCurrentId = id;
  document.getElementById('lightbox-img').src             = p.dataUrl;
  document.getElementById('lightbox-caption').textContent = p.caption || '';
  document.getElementById('lightbox-date').textContent    = p.date + (p.weight ? ' · ' + p.weight.toFixed(1) + ' kg' : '');
  document.getElementById('lightbox-del').onclick = ()=>deletePolaroid(id);
  const lb = document.getElementById('lightbox');
  lb.style.display = 'flex';
}

function closeLightbox(){
  document.getElementById('lightbox').style.display = 'none';
  lightboxCurrentId = null;
}

async function deletePolaroid(id){
  if(!confirm('Delete this polaroid?')) return;
  await dbDelete(id);
  closeLightbox();
  renderPolaroids();
}

async function clearAllData(){
  const ok1 = confirm('This will permanently erase ALL your data — check-ins, photos, plans, settings, everything. Have you downloaded a backup?\n\nTap OK only if you are sure.');
  if(!ok1) return;
  const typed = prompt('To confirm, type ERASE in capitals:');
  if(typed !== 'ERASE'){ showToast('clear-toast','Cancelled — nothing was deleted.'); return; }
  try {
    Object.keys(localStorage).filter(k=>k.startsWith('juniper_')).forEach(k=>localStorage.removeItem(k));
    try {
      const existing = await dbGetAll();
      for(const p of existing){ await dbDelete(p.id); }
    } catch(e){ console.warn('Could not clear polaroids', e); }
    showToast('clear-toast','✓ All data cleared. Restarting...');
    setTimeout(()=>{ location.reload(); }, 900);
  } catch(err){
    console.error('Clear failed', err);
    alert('Something went wrong clearing data. Check the console.');
  }
}
