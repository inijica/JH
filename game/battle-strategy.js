/* 战斗策略 UI 与决策（从 battle.js 拆出，需在 battle.js 之前加载） */
function defaultStrategy() {
  return {
    enabled: false,
    rounds: Array.from({ length: 10 }, () => ({ skillId: '', maxUses: -1 })),
    lowHp: { threshold: 30, skillId: '' },
    allyLowHp: { threshold: 30, skillId: '' }
  };
}

function normalizeStrategy(raw) {
  const s = (raw && typeof raw === 'object') ? raw : defaultStrategy();
  if (!Array.isArray(s.rounds)) s.rounds = [];
  while (s.rounds.length < 10) s.rounds.push({ skillId: '', maxUses: -1 });
  if (s.rounds.length > 10) s.rounds.length = 10;
  for (let i = 0; i < s.rounds.length; i++) {
    let r = s.rounds[i];
    if (!r || typeof r !== 'object') r = { skillId: '', maxUses: -1 };
    if (typeof r.skillId !== 'string') r.skillId = '';
    let n = Number(r.maxUses);
    if (!Number.isFinite(n)) n = -1;
    r.maxUses = Math.max(-1, Math.floor(n));
    s.rounds[i] = r;
  }
  if (!s.lowHp || typeof s.lowHp !== 'object') s.lowHp = { threshold: 30, skillId: '' };
  let th = Number(s.lowHp.threshold);
  if (!Number.isFinite(th)) th = 30;
  s.lowHp.threshold = Math.max(1, Math.min(100, Math.floor(th)));
  if (typeof s.lowHp.skillId !== 'string') s.lowHp.skillId = '';

  if (!s.allyLowHp || typeof s.allyLowHp !== 'object') s.allyLowHp = { threshold: 30, skillId: '' };
  let ath = Number(s.allyLowHp.threshold);
  if (!Number.isFinite(ath)) ath = 30;
  s.allyLowHp.threshold = Math.max(1, Math.min(100, Math.floor(ath)));
  if (typeof s.allyLowHp.skillId !== 'string') s.allyLowHp.skillId = '';

  if (typeof s.enabled !== 'boolean') s.enabled = false;
  return s;
}

function ensureStrategy() {
  player.strategy = normalizeStrategy(player.strategy);
  return player.strategy;
}

let activeBondStrategyCharId = 'xiaPuying';

function ensureBondStrategy(charId = 'xiaPuying') {
  const cid = charId || 'xiaPuying';
  if (!player.bondStrategies || typeof player.bondStrategies !== 'object') {
    player.bondStrategies = {};
    if (player.bondStrategy && typeof player.bondStrategy === 'object') {
      player.bondStrategies.xiaPuying = normalizeStrategy(player.bondStrategy);
    }
  }
  player.bondStrategies[cid] = normalizeStrategy(player.bondStrategies[cid]);
  if (cid === 'xiaPuying') {
    player.bondStrategy = player.bondStrategies.xiaPuying;
  }
  return player.bondStrategies[cid];
}

function isPlayerSkillEquipped(skillId) {
  if (!skillId || !Array.isArray(player.skills) || !player.skills.some(x => x && x.id === skillId)) return false;
  const s = ensureStrategy();
  const defStyle = typeof getPlayerAttackStyle === 'function'
    ? getPlayerAttackStyle()
    : ((player.trainingSelections || {})['招式'] || 'zhenshan');
  if (!s.enabled) return defStyle === skillId;
  const inRounds = (s.rounds || []).some(r => r && r.skillId === skillId && r.maxUses !== 0);
  const inLow = s.lowHp && s.lowHp.skillId === skillId;
  const inAllyLow = s.allyLowHp && s.allyLowHp.skillId === skillId;
  if (inRounds || inLow || inAllyLow) return true;
  const hasInfiniteRound = (s.rounds || []).some(r => r && r.skillId && r.maxUses === -1);
  return !hasInfiniteRound && defStyle === skillId;
}

function getBattleSkillOptions() {
  const opts = [];
  if (player.skills.some(x => x.id === 'zhenshan')) opts.push({ id: 'zhenshan', name: '震山拳' });
  if (player.skills.some(x => x.id === 'feishipo')) opts.push({ id: 'feishipo', name: '飞石破' });
  if (player.skills.some(x => x.id === 'jiusi')) opts.push({ id: 'jiusi', name: '九思剑法' });
  if (player.skills.some(x => x.id === 'paodingDao')) opts.push({ id: 'paodingDao', name: '庖丁刀法' });
  if (player.skills.some(x => x.id === 'taiyi')) opts.push({ id: 'taiyi', name: '太乙伏魔剑' });
  if (player.skills.some(x => x.id === 'shanjun')) opts.push({ id: 'shanjun', name: '山君啸月' });
  if (player.skills.some(x => x.id === 'fangtian')) opts.push({ id: 'fangtian', name: '方天画戟法' });
  if (typeof hasJinzhenTechnique === 'function' && hasJinzhenTechnique()) {
    opts.push({ id: 'jinzhen', name: '金针渡穴' });
  }
  return opts;
}

function getBondBattleSkillOptions(charId = 'xiaPuying') {
  const cid = charId || 'xiaPuying';
  const b = typeof ensureBondChar === 'function' ? ensureBondChar(cid) : (player.bond || {});
  const levels = (b && b.levels) || {};
  const opts = [];
  if ((Number(levels.zhenshan) || 0) > 0) opts.push({ id: 'zhenshan', name: '震山拳' });
  if ((Number(levels.feishipo) || 0) > 0) opts.push({ id: 'feishipo', name: '飞石破' });
  if ((Number(levels.jiusi) || 0) > 0) opts.push({ id: 'jiusi', name: '九思剑法' });
  if ((Number(levels.paodingDao) || 0) > 0) opts.push({ id: 'paodingDao', name: '庖丁刀法' });
  if ((Number(levels.taiyi) || 0) > 0) opts.push({ id: 'taiyi', name: '太乙伏魔剑' });
  if ((Number(levels.shanjun) || 0) > 0) opts.push({ id: 'shanjun', name: '山君啸月' });
  if ((Number(levels.fangtian) || 0) > 0) opts.push({ id: 'fangtian', name: '方天画戟法' });
  return opts;
}

function initBattleStrategy() {
  ensureStrategy();
  ensureBondStrategy('xiaPuying');
  battle.strategyCursor = 0;
  battle.strategyRemaining = player.strategy.rounds.map(r => r.maxUses);
  battle.bondStrategyCursors = {};
  battle.bondStrategyRemainings = {};
  const ids = typeof getUnlockedBondCharIds === 'function' ? getUnlockedBondCharIds() : ['xiaPuying'];
  ids.forEach(cid => {
    const bs = ensureBondStrategy(cid);
    battle.bondStrategyCursors[cid] = 0;
    battle.bondStrategyRemainings[cid] = bs.rounds.map(r => r.maxUses);
  });
  battle.bondStrategyCursor = 0;
  battle.bondStrategyRemaining = ensureBondStrategy('xiaPuying').rounds.map(r => r.maxUses);
  /* 每场战斗开始时重置开场效果与自动叠层计时 */
  battle.startEffectsDone = false;
  battle.lastHanShanAt = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
}

function tryLowHpStrategy() {
  const s = ensureStrategy();
  if (!s.enabled) return false;
  if (!s.lowHp || !s.lowHp.skillId) return false;
  if (player.maxHp <= 0) return false;
  const pct = player.hp / player.maxHp * 100;
  if (pct > s.lowHp.threshold) return false;
  const sid = s.lowHp.skillId;
  if (sid === 'feishipo' && getFeishipoLevel() > 0) {
    addLog('【战斗策略】自身气血过低，立刻施展飞石破！', 'crit');
    doFeishipoAttack();
    return true;
  }
  if (sid === 'zhenshan') {
    addLog('【战斗策略】自身气血过低，立刻施展震山拳！', 'crit');
    doZhenshanAttack();
    return true;
  }
  if (sid === 'jiusi' && getJiusiLevel() > 0) {
    addLog('【战斗策略】自身气血过低，立刻施展九思剑法！', 'crit');
    doJiusiAttack();
    return true;
  }
  if (sid === 'paodingDao' && hasPaodingDao()) {
    addLog('【战斗策略】自身气血过低，立刻施展庖丁刀法！', 'crit');
    doPaodingDaoAttack();
    return true;
  }
  if (sid === 'taiyi' && getTaiyiLevel() > 0) {
    addLog('【战斗策略】自身气血过低，立刻施展太乙伏魔剑！', 'crit');
    doTaiyiAttack();
    return true;
  }
  if (sid === 'shanjun' && typeof getShanjunLevel === 'function' && getShanjunLevel() > 0) {
    addLog('【战斗策略】自身气血过低，立刻施展山君啸月！', 'crit');
    doShanjunAttack();
    return true;
  }
  if (sid === 'fangtian' && typeof getFangtianLevel === 'function' && getFangtianLevel() > 0) {
    addLog('【战斗策略】自身气血过低，立刻施展方天画戟法！', 'crit');
    doFangtianAttack();
    return true;
  }
  if (sid === 'jinzhen' && typeof hasJinzhenTechnique === 'function' && hasJinzhenTechnique()) {
    const me = typeof playerFighter === 'function' ? playerFighter() : null;
    if (!me || me.hp <= 0 || me.jinzhenUsed || me.hp >= me.maxHp) return false;
    addLog('【战斗策略】自身气血过低，立刻施展金针渡穴！', 'crit');
    doPlayerJinzhen(me);
    return true;
  }
  return false;
}

function tryAllyLowHpStrategy() {
  const s = ensureStrategy();
  if (!s.enabled) return false;
  if (!s.allyLowHp || !s.allyLowHp.skillId) return false;
  const injured = (battle.allies || [])
    .filter(f => f && !f.isPlayer && f.hp > 0 && f.maxHp > 0 && (f.hp / f.maxHp * 100) <= s.allyLowHp.threshold)
    .sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp));
  if (!injured.length) return false;
  const targetAlly = injured[0];
  const sid = s.allyLowHp.skillId;

  if (sid === 'jinzhen' && typeof hasJinzhenTechnique === 'function' && hasJinzhenTechnique()) {
    const me = typeof playerFighter === 'function' ? playerFighter() : null;
    if (!me || me.hp <= 0 || me.jinzhenUsed || targetAlly.hp >= targetAlly.maxHp) return false;
    addLog(`【战斗策略】同伴${targetAlly.name}气血过低，立刻对其施展金针渡穴！`, 'crit');
    doPlayerJinzhen(targetAlly);
    return true;
  }
  if (sid === 'feishipo' && getFeishipoLevel() > 0) {
    addLog(`【战斗策略】同伴${targetAlly.name}气血过低，立刻施展飞石破！`, 'crit');
    doFeishipoAttack();
    return true;
  }
  if (sid === 'zhenshan') {
    addLog(`【战斗策略】同伴${targetAlly.name}气血过低，立刻施展震山拳！`, 'crit');
    doZhenshanAttack();
    return true;
  }
  if (sid === 'jiusi' && getJiusiLevel() > 0) {
    addLog(`【战斗策略】同伴${targetAlly.name}气血过低，立刻施展九思剑法！`, 'crit');
    doJiusiAttack();
    return true;
  }
  if (sid === 'paodingDao' && hasPaodingDao()) {
    addLog(`【战斗策略】同伴${targetAlly.name}气血过低，立刻施展庖丁刀法！`, 'crit');
    doPaodingDaoAttack();
    return true;
  }
  if (sid === 'taiyi' && getTaiyiLevel() > 0) {
    addLog(`【战斗策略】同伴${targetAlly.name}气血过低，立刻施展太乙伏魔剑！`, 'crit');
    doTaiyiAttack();
    return true;
  }
  if (sid === 'shanjun' && typeof getShanjunLevel === 'function' && getShanjunLevel() > 0) {
    addLog(`【战斗策略】同伴${targetAlly.name}气血过低，立刻施展山君啸月！`, 'crit');
    doShanjunAttack();
    return true;
  }
  if (sid === 'fangtian' && typeof getFangtianLevel === 'function' && getFangtianLevel() > 0) {
    addLog(`【战斗策略】同伴${targetAlly.name}气血过低，立刻施展方天画戟法！`, 'crit');
    doFangtianAttack();
    return true;
  }
  return false;
}

function tryBondLowHpStrategy(f) {
  const cid = (f && f.id) || 'xiaPuying';
  const s = ensureBondStrategy(cid);
  if (!s.enabled) return '';
  if (!s.lowHp || !s.lowHp.skillId) return '';
  if (!f || f.maxHp <= 0) return '';
  const pct = f.hp / f.maxHp * 100;
  if (pct > s.lowHp.threshold) return '';
  const opt = getBondBattleSkillOptions(cid).find(o => o.id === s.lowHp.skillId);
  if (!opt) return '';
  addLog(`【羁绊战斗策略】${f.name}气血过低，立刻施展${opt.name}！`, 'crit');
  return opt.id;
}

function tryBondAllyLowHpStrategy(f) {
  const cid = (f && f.id) || 'xiaPuying';
  const s = ensureBondStrategy(cid);
  if (!s.enabled) return '';
  if (!s.allyLowHp || !s.allyLowHp.skillId) return '';
  if (!f || f.hp <= 0) return '';
  const injured = (battle.allies || [])
    .filter(a => a && a !== f && a.hp > 0 && a.maxHp > 0 && (a.hp / a.maxHp * 100) <= s.allyLowHp.threshold)
    .sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp));
  if (!injured.length) return '';
  const targetAlly = injured[0];
  const opt = getBondBattleSkillOptions(cid).find(o => o.id === s.allyLowHp.skillId);
  if (!opt) return '';
  const label = targetAlly.isPlayer ? '你' : `同伴${targetAlly.name}`;
  addLog(`【羁绊战斗策略】${label}气血过低，${f.name}立刻施展${opt.name}！`, 'crit');
  return opt.id;
}

function resolveStrategySkill() {
  const s = ensureStrategy();
  if (!s.enabled) return '';
  const rounds = s.rounds;
  const n = rounds.length;
  if (!n) return '';
  if (!Array.isArray(battle.strategyRemaining) || battle.strategyRemaining.length !== n) {
    battle.strategyRemaining = rounds.map(r => r.maxUses);
  }
  for (let step = 0; step < n; step++) {
    const idx = battle.strategyCursor % n;
    const r = rounds[idx];
    const rem = battle.strategyRemaining[idx];
    if (r && r.skillId && rem !== 0) {
      if (rem > 0) battle.strategyRemaining[idx] = rem - 1;
      battle.strategyCursor = (battle.strategyCursor + 1) % n;
      return r.skillId;
    }
    battle.strategyCursor = (battle.strategyCursor + 1) % n;
  }
  return '';
}

function resolveBondStrategySkill(charId = 'xiaPuying') {
  const cid = charId || 'xiaPuying';
  const s = ensureBondStrategy(cid);
  if (!s.enabled) return '';
  const rounds = s.rounds;
  const n = rounds.length;
  if (!n) return '';
  if (!battle.bondStrategyCursors || typeof battle.bondStrategyCursors !== 'object') battle.bondStrategyCursors = {};
  if (!battle.bondStrategyRemainings || typeof battle.bondStrategyRemainings !== 'object') battle.bondStrategyRemainings = {};
  if (!Array.isArray(battle.bondStrategyRemainings[cid]) || battle.bondStrategyRemainings[cid].length !== n) {
    battle.bondStrategyRemainings[cid] = rounds.map(r => r.maxUses);
  }
  if (!Number.isFinite(Number(battle.bondStrategyCursors[cid]))) battle.bondStrategyCursors[cid] = 0;
  const remArr = battle.bondStrategyRemainings[cid];
  for (let step = 0; step < n; step++) {
    const idx = battle.bondStrategyCursors[cid] % n;
    const r = rounds[idx];
    const rem = remArr[idx];
    if (r && r.skillId && rem !== 0) {
      if (rem > 0) remArr[idx] = rem - 1;
      battle.bondStrategyCursors[cid] = (battle.bondStrategyCursors[cid] + 1) % n;
      return r.skillId;
    }
    battle.bondStrategyCursors[cid] = (battle.bondStrategyCursors[cid] + 1) % n;
  }
  return '';
}

function renderStrategyUI() {
  const s = ensureStrategy();
  const enableEl = $('strategyEnable');
  if (enableEl) enableEl.checked = !!s.enabled;
  const opts = getBattleSkillOptions();
  const roundsEl = $('strategyRounds');
  if (roundsEl) {
    roundsEl.innerHTML = s.rounds.map((r, i) => {
      const optHtml = '<option value="">— 不选择 —</option>' + opts.map(o =>
        `<option value="${o.id}" ${r.skillId === o.id ? 'selected' : ''}>${o.name}</option>`
      ).join('');
      return `<div class="strategy-row">
        <span class="strategy-turn">第 ${i + 1} 回合</span>
        <select class="strategy-skill" data-turn="${i}">${optHtml}</select>
        <input class="strategy-uses" type="number" data-turn="${i}" min="-1" step="1" value="${r.maxUses}">
        <span class="strategy-uses-label">次循环</span>
      </div>`;
    }).join('');
  }
  const pctEl = $('strategyLowHpPct');
  if (pctEl) pctEl.value = s.lowHp.threshold;
  const lowSkillEl = $('strategyLowHpSkill');
  if (lowSkillEl) {
    lowSkillEl.innerHTML = '<option value="">— 不启用 —</option>' + opts.map(o =>
      `<option value="${o.id}" ${s.lowHp.skillId === o.id ? 'selected' : ''}>${o.name}</option>`
    ).join('');
    lowSkillEl.value = opts.some(o => o.id === s.lowHp.skillId) ? s.lowHp.skillId : '';
  }
  const allyPctEl = $('strategyAllyLowHpPct');
  if (allyPctEl) allyPctEl.value = s.allyLowHp.threshold;
  const allySkillEl = $('strategyAllyLowHpSkill');
  if (allySkillEl) {
    allySkillEl.innerHTML = '<option value="">— 不启用 —</option>' + opts.map(o =>
      `<option value="${o.id}" ${s.allyLowHp.skillId === o.id ? 'selected' : ''}>${o.name}</option>`
    ).join('');
    allySkillEl.value = opts.some(o => o.id === s.allyLowHp.skillId) ? s.allyLowHp.skillId : '';
  }
}

function openStrategy() {
  ensureStrategy();
  renderStrategyUI();
  const ov = $('strategyOverlay');
  if (ov) ov.classList.add('show');
}

function closeStrategy() {
  const ov = $('strategyOverlay');
  if (ov) ov.classList.remove('show');
}

function saveStrategyFromUI() {
  const s = ensureStrategy();
  const enableEl = $('strategyEnable');
  s.enabled = !!(enableEl && enableEl.checked);
  const roundsEl = $('strategyRounds');
  if (roundsEl) {
    roundsEl.querySelectorAll('.strategy-skill').forEach(sel => {
      const i = Number(sel.dataset.turn);
      if (s.rounds[i]) s.rounds[i].skillId = sel.value;
    });
    roundsEl.querySelectorAll('.strategy-uses').forEach(inp => {
      const i = Number(inp.dataset.turn);
      if (s.rounds[i]) {
        let n = Number(inp.value);
        if (!Number.isFinite(n)) n = -1;
        s.rounds[i].maxUses = Math.max(-1, Math.floor(n));
      }
    });
  }
  const pctEl = $('strategyLowHpPct');
  if (pctEl) {
    let th = Number(pctEl.value);
    if (!Number.isFinite(th)) th = 30;
    s.lowHp.threshold = Math.max(1, Math.min(100, Math.floor(th)));
  }
  const lowSkillEl = $('strategyLowHpSkill');
  if (lowSkillEl) s.lowHp.skillId = lowSkillEl.value;

  const allyPctEl = $('strategyAllyLowHpPct');
  if (allyPctEl) {
    let ath = Number(allyPctEl.value);
    if (!Number.isFinite(ath)) ath = 30;
    s.allyLowHp.threshold = Math.max(1, Math.min(100, Math.floor(ath)));
  }
  const allySkillEl = $('strategyAllyLowHpSkill');
  if (allySkillEl) s.allyLowHp.skillId = allySkillEl.value;

  battle.strategyCursor = 0;
  battle.strategyRemaining = s.rounds.map(r => r.maxUses);
  saveGame();
  showToast('战斗策略已保存');
  closeStrategy();
}

function renderBondBattleStrategyUI() {
  const unlocked = typeof getUnlockedBondCharIds === 'function' ? getUnlockedBondCharIds() : ['xiaPuying'];
  if (!unlocked.includes(activeBondStrategyCharId)) activeBondStrategyCharId = unlocked[0] || 'xiaPuying';
  const charRow = $('bondBattleStrategyCharRow');
  const charSel = $('bondBattleStrategyCharSelect');
  if (charRow && charSel) {
    charRow.style.display = unlocked.length > 1 ? '' : 'none';
    charSel.innerHTML = unlocked.map(cid => {
      const def = typeof getBondCharDef === 'function' ? getBondCharDef(cid) : BOND_CHAR;
      return `<option value="${cid}" ${cid === activeBondStrategyCharId ? 'selected' : ''}>${def ? def.name : cid}</option>`;
    }).join('');
    charSel.onchange = () => {
      activeBondStrategyCharId = charSel.value || 'xiaPuying';
      renderBondBattleStrategyUI();
    };
  }
  const cid = activeBondStrategyCharId;
  const s = ensureBondStrategy(cid);
  const enableEl = $('bondBattleStrategyEnable');
  if (enableEl) enableEl.checked = !!s.enabled;
  const opts = getBondBattleSkillOptions(cid);
  const roundsEl = $('bondBattleStrategyRounds');
  if (roundsEl) {
    roundsEl.innerHTML = s.rounds.map((r, i) => {
      const optHtml = '<option value="">— 不选择 —</option>' + opts.map(o =>
        `<option value="${o.id}" ${r.skillId === o.id ? 'selected' : ''}>${o.name}</option>`
      ).join('');
      return `<div class="strategy-row">
        <span class="strategy-turn">第 ${i + 1} 回合</span>
        <select class="strategy-skill" data-turn="${i}">${optHtml}</select>
        <input class="strategy-uses" type="number" data-turn="${i}" min="-1" step="1" value="${r.maxUses}">
        <span class="strategy-uses-label">次循环</span>
      </div>`;
    }).join('');
  }
  const pctEl = $('bondBattleStrategyLowHpPct');
  if (pctEl) pctEl.value = s.lowHp.threshold;
  const lowSkillEl = $('bondBattleStrategyLowHpSkill');
  if (lowSkillEl) {
    lowSkillEl.innerHTML = '<option value="">— 不启用 —</option>' + opts.map(o =>
      `<option value="${o.id}" ${s.lowHp.skillId === o.id ? 'selected' : ''}>${o.name}</option>`
    ).join('');
    lowSkillEl.value = opts.some(o => o.id === s.lowHp.skillId) ? s.lowHp.skillId : '';
  }
  const allyPctEl = $('bondBattleStrategyAllyLowHpPct');
  if (allyPctEl) allyPctEl.value = s.allyLowHp.threshold;
  const allySkillEl = $('bondBattleStrategyAllyLowHpSkill');
  if (allySkillEl) {
    allySkillEl.innerHTML = '<option value="">— 不启用 —</option>' + opts.map(o =>
      `<option value="${o.id}" ${s.allyLowHp.skillId === o.id ? 'selected' : ''}>${o.name}</option>`
    ).join('');
    allySkillEl.value = opts.some(o => o.id === s.allyLowHp.skillId) ? s.allyLowHp.skillId : '';
  }
}

function openBondBattleStrategy(charId) {
  if (charId) activeBondStrategyCharId = charId;
  else if (typeof selectedBondCharId === 'string' && selectedBondCharId) activeBondStrategyCharId = selectedBondCharId;
  ensureBondStrategy(activeBondStrategyCharId);
  renderBondBattleStrategyUI();
  const ov = $('bondBattleStrategyOverlay');
  if (ov) ov.classList.add('show');
}

function closeBondBattleStrategy() {
  const ov = $('bondBattleStrategyOverlay');
  if (ov) ov.classList.remove('show');
}

function saveBondBattleStrategyFromUI() {
  const cid = activeBondStrategyCharId || 'xiaPuying';
  const s = ensureBondStrategy(cid);
  const enableEl = $('bondBattleStrategyEnable');
  s.enabled = !!(enableEl && enableEl.checked);
  const roundsEl = $('bondBattleStrategyRounds');
  if (roundsEl) {
    roundsEl.querySelectorAll('.strategy-skill').forEach(sel => {
      const i = Number(sel.dataset.turn);
      if (s.rounds[i]) s.rounds[i].skillId = sel.value;
    });
    roundsEl.querySelectorAll('.strategy-uses').forEach(inp => {
      const i = Number(inp.dataset.turn);
      if (s.rounds[i]) {
        let n = Number(inp.value);
        if (!Number.isFinite(n)) n = -1;
        s.rounds[i].maxUses = Math.max(-1, Math.floor(n));
      }
    });
  }
  const pctEl = $('bondBattleStrategyLowHpPct');
  if (pctEl) {
    let th = Number(pctEl.value);
    if (!Number.isFinite(th)) th = 30;
    s.lowHp.threshold = Math.max(1, Math.min(100, Math.floor(th)));
  }
  const lowSkillEl = $('bondBattleStrategyLowHpSkill');
  if (lowSkillEl) s.lowHp.skillId = lowSkillEl.value;

  const allyPctEl = $('bondBattleStrategyAllyLowHpPct');
  if (allyPctEl) {
    let ath = Number(allyPctEl.value);
    if (!Number.isFinite(ath)) ath = 30;
    s.allyLowHp.threshold = Math.max(1, Math.min(100, Math.floor(ath)));
  }
  const allySkillEl = $('bondBattleStrategyAllyLowHpSkill');
  if (allySkillEl) s.allyLowHp.skillId = allySkillEl.value;

  if (!battle.bondStrategyCursors || typeof battle.bondStrategyCursors !== 'object') battle.bondStrategyCursors = {};
  if (!battle.bondStrategyRemainings || typeof battle.bondStrategyRemainings !== 'object') battle.bondStrategyRemainings = {};
  battle.bondStrategyCursors[cid] = 0;
  battle.bondStrategyRemainings[cid] = s.rounds.map(r => r.maxUses);
  if (cid === 'xiaPuying') {
    battle.bondStrategyCursor = 0;
    battle.bondStrategyRemaining = s.rounds.map(r => r.maxUses);
  }
  saveGame();
  const def = typeof getBondCharDef === 'function' ? getBondCharDef(cid) : BOND_CHAR;
  showToast(`${def ? def.name : '羁绊角色'}战斗策略已保存`);
  closeBondBattleStrategy();
}
