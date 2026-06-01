// ══════════════════════════════════════
//  RECIPES.JS — recipe cards, meal planner, shopping list, custom recipes
// ══════════════════════════════════════

function showMealSubtab(sub){
  ['recipes','planner','shopping','addrecipe'].forEach(s=>{
    const el = document.getElementById('subtab-'+s);
    if(el) el.style.display = s===sub ? 'block' : 'none';
  });
  ['subnav-recipes','subnav-planner','subnav-shopping','subnav-addrecipe'].forEach(id=>{
    const active = id==='subnav-'+sub;
    const el = document.getElementById(id);
    if(!el) return;
    el.style.background  = active ? 'var(--pink)' : 'none';
    el.style.color       = active ? 'white' : 'var(--text-2)';
    el.style.borderColor = active ? 'var(--pink)' : 'var(--border-mid)';
  });
  if(sub==='shopping')  renderShoppingList();
  if(sub==='addrecipe') renderCustomRecipesList();
}

function renderRecipes(){
  const grid = document.getElementById('recipe-grid');
  if(!grid) return;
  const allR = [...RECIPES, ...CUSTOM_RECIPES];
  if(allR.length === 0){
    grid.innerHTML = `<div class="empty" style="padding:32px 16px;">
      No recipes yet — tap <strong>+ Add</strong> above to create your first one! 🌿
    </div>`;
    return;
  }
  grid.innerHTML = allR.map(r=>`
    <div class="recipe-card" id="rc-${r.id}" onclick="toggleRecipe('${r.id}')">
      <div class="recipe-header">
        <span class="recipe-emoji">${r.emoji}</span>
        <div class="recipe-header-info">
          <div class="recipe-name">${r.name}</div>
          <div class="recipe-meta">
            <span class="badge ${CATEGORY_BADGE[r.category]||'badge-rest'}">${CATEGORY_LABEL[r.category]||'Other'}</span>
            &nbsp;⏱ ${r.time||'–'} &nbsp;serves ${r.serves||1}
          </div>
          <div class="tag-row">${(r.tags||[]).map(t=>`<span class="tag">${t}</span>`).join('')}</div>
        </div>
        <span class="recipe-chevron">›</span>
      </div>
      <div class="recipe-body">
        <div class="recipe-section-title">Ingredients</div>
        ${(r.ingredients||[]).map(ing=>`<div class="ingredient-row"><span class="ingredient-amount">${ing.amount}</span><span class="ingredient-name">${ing.name}</span></div>`).join('')}
        <div class="recipe-section-title">Method</div>
        ${(r.steps||[]).map((s,i)=>`<div class="step-row"><span class="step-num">${i+1}</span><span>${s}</span></div>`).join('')}
        ${r.notes?`<div class="recipe-note"><strong>Notes:</strong> ${r.notes}</div>`:''}
        <div style="margin-top:12px;border-top:0.5px solid var(--border);padding-top:10px;">
          <button onclick="event.stopPropagation();downloadRecipeCard('${r.id}')" style="background:none;border:0.5px solid var(--border-mid);border-radius:var(--radius-sm);padding:7px 13px;font-size:12px;color:var(--text-2);cursor:pointer;">
            ↓ Download recipe card
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

function toggleRecipe(id){
  const card = document.getElementById('rc-'+id);
  card.classList.toggle('open');
}

function downloadRecipeCard(id){
  const r = [...RECIPES,...(CUSTOM_RECIPES||[])].find(r=>r.id===id);
  if(!r) return;
  const lines = [];
  lines.push(r.emoji + ' ' + r.name.toUpperCase());
  lines.push('='.repeat(Math.min(50, r.name.length + 4)));
  lines.push('');
  const cat = {breakfast:'Breakfast',snack:'Snack',lunch:'Lunch',dinner:'Dinner',flex:'Flex / Weekend',soup:'Soup'}[r.category]||r.category;
  lines.push('Category : ' + cat);
  if(r.time)     lines.push('Time     : ' + r.time);
  if(r.serves)   lines.push('Serves   : ' + r.serves);
  if(r.calories) lines.push('Calories : ' + r.calories + ' kcal');
  if(r.tags?.length) lines.push('Tags     : ' + r.tags.join(', '));
  lines.push('');
  lines.push('INGREDIENTS');
  lines.push('-'.repeat(30));
  (r.ingredients||[]).forEach(ing=>{
    lines.push((ing.amount ? ing.amount.padEnd(10) : '          ') + ing.name);
  });
  lines.push('');
  lines.push('METHOD');
  lines.push('-'.repeat(30));
  (r.steps||[]).forEach((step,i)=>{ lines.push((i+1) + '. ' + step); });
  if(r.notes){
    lines.push('');
    lines.push('NOTES');
    lines.push('-'.repeat(30));
    lines.push(r.notes);
  }
  lines.push('');
  lines.push('Generated from Juniper — ' + new Date().toLocaleDateString());
  const blob = new Blob([lines.join('\n')], {type:'text/plain'});
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = r.name.toLowerCase().replace(/\s+/g,'-') + '-recipe.txt';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ── Meal planner ──────────────────────

function recipesForSlot(slot){
  const all = [...RECIPES,...(CUSTOM_RECIPES||[])];
  if(slot==='breakfast') return all.filter(r=>r.category==='breakfast');
  if(slot==='snack')     return all.filter(r=>r.category==='snack');
  if(slot==='lunch')     return all.filter(r=>r.category==='lunch');
  return all.filter(r=>['dinner','flex','soup'].includes(r.category));
}

function findRecipe(id){
  return [...RECIPES,...(CUSTOM_RECIPES||[])].find(r=>r.id===id);
}

function dayCalories(plan){
  const slots = ['breakfast','snack','lunch','dinner'];
  let total = 0; let missing = false;
  slots.forEach(s=>{
    if(!plan[s]) return;
    const r = findRecipe(plan[s]);
    if(r?.calories) total += r.calories;
    else if(r) missing = true;
  });
  return {total, missing};
}

function renderMealPicker(){
  const container = document.getElementById('meal-picker-days');
  if(!container) return;
  if([...RECIPES,...CUSTOM_RECIPES].length === 0){
    container.innerHTML = `<div class="empty" style="padding:24px 12px;">
      Add some recipes first (tap <strong>+ Add</strong> in the Recipes tab) and they'll appear here for planning. 🌿
    </div>`;
    return;
  }
  let html = '';
  PLAN_DAYS.forEach((day,i)=>{
    const plan      = weekPlan[day] || {};
    const bfOpts    = recipesForSlot('breakfast');
    const snackOpts = recipesForSlot('snack');
    const lunchOpts = recipesForSlot('lunch');
    const dinnerOpts= recipesForSlot('dinner');
    const {total:kcal, missing} = dayCalories(plan);
    const kcalHtml = kcal > 0
      ? `<span style="font-size:12px;font-weight:600;color:var(--pink);">${kcal} kcal${missing?'+':''}</span>`
      : '';
    html += `<div class="picker-day">
      <div class="picker-day-title" style="display:flex;justify-content:space-between;align-items:center;">
        <span>${FULL_DAYS[i]}</span>${kcalHtml}
      </div>
      <div class="picker-slots">
        ${bfOpts.length?`<div class="picker-slot">
          <span class="picker-slot-label" style="width:60px;">Breakfast</span>
          <select class="picker-select" onchange="updatePlan('${day}','breakfast',this.value)">
            <option value="">— skip —</option>
            ${bfOpts.map(r=>`<option value="${r.id}" ${plan.breakfast===r.id?'selected':''}>${r.emoji} ${r.name}${r.calories?' ('+r.calories+'kcal)':''}</option>`).join('')}
          </select>
        </div>`:''}
        ${snackOpts.length?`<div class="picker-slot">
          <span class="picker-slot-label" style="width:60px;">Snack</span>
          <select class="picker-select" onchange="updatePlan('${day}','snack',this.value)">
            <option value="">— skip —</option>
            ${snackOpts.map(r=>`<option value="${r.id}" ${plan.snack===r.id?'selected':''}>${r.emoji} ${r.name}${r.calories?' ('+r.calories+'kcal)':''}</option>`).join('')}
          </select>
        </div>`:''}
        <div class="picker-slot">
          <span class="picker-slot-label">Lunch</span>
          <select class="picker-select" onchange="updatePlan('${day}','lunch',this.value)">
            <option value="">— skip —</option>
            ${lunchOpts.map(r=>`<option value="${r.id}" ${plan.lunch===r.id?'selected':''}>${r.emoji} ${r.name}${r.calories?' ('+r.calories+'kcal)':''}</option>`).join('')}
          </select>
        </div>
        <div class="picker-slot">
          <span class="picker-slot-label">Dinner</span>
          <select class="picker-select" onchange="updatePlan('${day}','dinner',this.value)">
            <option value="">— skip —</option>
            ${dinnerOpts.map(r=>`<option value="${r.id}" ${plan.dinner===r.id?'selected':''}>${r.emoji} ${r.name}${r.calories?' ('+r.calories+'kcal)':''}</option>`).join('')}
          </select>
        </div>
      </div>
    </div>`;
  });
  container.innerHTML = html;
}

function updatePlan(day, slot, val){
  if(!weekPlan[day]) weekPlan[day] = {};
  weekPlan[day][slot] = val;
  save();
}

// ── Shopping list ─────────────────────

function categoriseIngredient(name){
  const n = name.toLowerCase();
  if(/salmon|prawn|tuna|smoked salmon|fish|seafood|cream cheese|feta|halloumi|goats cheese|tzatziki|egg|yoghurt|sour cream|creme fraiche|bagel/.test(n)) return 'Fridge / chilled';
  if(/tofu|edamame|veggie sausage|pizza|frozen/.test(n)) return 'Freezer';
  if(/pepper|cucumber|tomato|apple|lemon|onion|garlic|beetroot|carrot|potato|dill|basil|spinach|rocket|spring onion|fresh/.test(n)) return 'Fresh';
  if(/rice|quinoa|pasta|couscous|olive oil|soy sauce|teriyaki|sesame oil|sesame seed|kalamata|sun.?dried|stock|cumin|turmeric|chilli|honey|balsamic|vinegar|wrap|flatbread|pitta|bagel/.test(n)) return 'Cupboard';
  return 'Other';
}

function generateShoppingList(){
  const selectedIds = new Set();
  PLAN_DAYS.forEach(day=>{
    const plan = weekPlan[day] || {};
    if(plan.lunch)  selectedIds.add(plan.lunch);
    if(plan.dinner) selectedIds.add(plan.dinner);
  });
  if(selectedIds.size === 0){ alert('Pick at least one meal first!'); return; }

  const allRecipes = [...RECIPES, ...CUSTOM_RECIPES];
  const combined = {};

  selectedIds.forEach(id=>{
    const recipe = allRecipes.find(r=>r.id===id);
    if(!recipe) return;
    if(recipe.ingredients && recipe.ingredients.length){
      recipe.ingredients.forEach(ing=>{
        if(!ing.name) return;
        const norm = ing.name.toLowerCase().replace(/,.*$/,'').trim();
        const cat  = categoriseIngredient(ing.name);
        if(!combined[norm]) combined[norm] = {display: ing.name, amounts:[], cat};
        if(ing.amount && ing.amount !== 'to taste' && ing.amount !== 'optional'){
          combined[norm].amounts.push(ing.amount);
        }
      });
    } else if(recipe.shopItems){
      Object.entries(recipe.shopItems).forEach(([cat,items])=>{
        items.forEach(item=>{
          const norm = item.toLowerCase().replace(/\(.*?\)/g,'').trim();
          if(!combined[norm]) combined[norm] = {display:item, amounts:[], cat};
        });
      });
    }
  });

  shopItems = Object.values(combined).map(({display,amounts,cat})=>({
    cat,
    item: amounts.length ? `${display} — ${amounts.join(', ')}` : display,
  }));

  const catOrder = ['Fridge / chilled','Freezer','Fresh','Cupboard','Other'];
  shopItems.sort((a,b)=>catOrder.indexOf(a.cat)-catOrder.indexOf(b.cat));
  save();
  showMealSubtab('shopping');
}

function renderShoppingList(){
  const el = document.getElementById('shopping-list-content');
  if(!el) return;
  if(!shopItems.length){
    el.innerHTML = '<div class="empty">Plan your week first, then tap Generate to build your list!</div>';
    return;
  }
  const grouped = {};
  shopItems.forEach(({cat,item})=>{
    if(!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(item);
  });
  const catEmoji = {'Freezer':'🧊','Fridge / chilled':'❄️','Fresh':'🌿','Cupboard':'📦'};
  let html = '';
  Object.entries(grouped).forEach(([cat,items])=>{
    html += `<div class="shop-section">
      <div class="shop-section-title">${catEmoji[cat]||'🛒'} ${cat}</div>`;
    items.forEach(item=>{
      const key    = cat+'::'+item;
      const ticked = shopTicks[key];
      const safeKey = encodeURIComponent(key);
      html += `<div class="shop-item ${ticked?'ticked':''}" data-key="${safeKey}" onclick="toggleShopItem(decodeURIComponent(this.dataset.key))">
        <div class="shop-check ${ticked?'ticked':''}">
          <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <span class="shop-item-text">${item}</span>
      </div>`;
    });
    html += '</div>';
  });
  el.innerHTML = html;
}

function toggleShopItem(key){
  shopTicks[key] = !shopTicks[key];
  save();
  renderShoppingList();
}

function clearTicks(){
  shopTicks = {};
  save();
  renderShoppingList();
}

// ── Custom recipes ────────────────────

function pickEmoji(el){
  document.querySelectorAll('#nr-emoji-picker .emoji-opt').forEach(e=>e.classList.remove('sel'));
  el.classList.add('sel');
  document.getElementById('nr-emoji').value = el.dataset.emoji;
}

function saveCustomRecipe(){
  const name    = document.getElementById('nr-name').value.trim();
  const emoji   = document.getElementById('nr-emoji').value || '🍽️';
  const cat     = document.getElementById('nr-category').value;
  const time    = document.getElementById('nr-time').value;
  const serves  = parseInt(document.getElementById('nr-serves').value)||1;
  const cals    = document.getElementById('nr-calories').value;
  const tagsTxt = document.getElementById('nr-tags').value.trim();
  const ingTxt  = document.getElementById('nr-ingredients').value.trim();
  const stpTxt  = document.getElementById('nr-steps').value.trim();
  const notes   = document.getElementById('nr-notes').value.trim();

  if(!name)   { showToast('recipe-toast','Please add a recipe name'); return; }
  if(!ingTxt) { showToast('recipe-toast','Please add at least one ingredient'); return; }
  if(!stpTxt) { showToast('recipe-toast','Please add at least one step'); return; }

  const ingredients = ingTxt.split('\n').filter(Boolean).map(line=>{
    const match = line.match(/^([0-9½¼¾\s/]+[a-zA-Z]*)\s+(.+)$/);
    return match ? {amount: match[1].trim(), name: match[2].trim()} : {amount: '', name: line.trim()};
  });
  const steps = stpTxt.split('\n').filter(Boolean);
  const tags  = tagsTxt
    ? tagsTxt.split(',').map(t=>t.trim()).filter(Boolean)
    : [CATEGORY_LABEL[cat] || 'your recipe'];

  const recipe = {
    id:       'custom-' + Date.now(),
    emoji, name,
    category: cat,
    time:     time ? time+' mins' : '–',
    serves,
    calories: cals ? parseInt(cals) : null,
    tags, ingredients, steps,
    notes:    notes || '',
    shopItems: {},
    custom: true,
  };

  CUSTOM_RECIPES.push(recipe);
  saveProfile();
  ['nr-name','nr-time','nr-calories','nr-tags','nr-ingredients','nr-steps','nr-notes'].forEach(id=>{
    const el = document.getElementById(id); if(el) el.value = '';
  });
  document.getElementById('nr-serves').value = '1';
  document.getElementById('nr-emoji').value  = '🥗';
  document.querySelectorAll('#nr-emoji-picker .emoji-opt').forEach(e=>e.classList.remove('sel'));
  renderCustomRecipesList();
  renderRecipes();
  renderMealPicker();
  showToast('recipe-toast','✓ Recipe saved! 🌿');
}

function deleteCustomRecipe(id){
  if(!confirm('Delete this recipe?')) return;
  CUSTOM_RECIPES = CUSTOM_RECIPES.filter(r=>r.id!==id);
  saveProfile();
  renderCustomRecipesList();
  renderRecipes();
}

function renderCustomRecipesList(){
  const card = document.getElementById('custom-recipes-card');
  const list = document.getElementById('custom-recipes-list');
  if(!card||!list) return;
  if(!CUSTOM_RECIPES.length){ card.style.display='none'; return; }
  card.style.display = 'block';
  list.innerHTML = CUSTOM_RECIPES.map(r=>`
    <div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:0.5px solid var(--border);">
      <span style="font-size:20px;">${r.emoji}</span>
      <div style="flex:1;">
        <div style="font-size:14px;font-weight:600;color:var(--text);">${r.name}</div>
        <div style="font-size:12px;color:var(--text-2);">${r.time} · serves ${r.serves}${r.calories?' · '+r.calories+' kcal':''}</div>
      </div>
      <button onclick="deleteCustomRecipe('${r.id}')" style="background:none;border:none;color:var(--text-3);font-size:18px;cursor:pointer;">×</button>
    </div>
  `).join('');
}
