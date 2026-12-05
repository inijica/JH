/* 内力与活脉（从 game.js 拆出，需在 game.js 之前加载） */
const TANAFA_UNLOCKS = [
  { level: 10,  desc: '内力 +10' },
  { level: 20,  desc: '淬火呼吸法提供的内力提升速度 ×2' },
  { level: 50,  desc: '内力 +200' },
  { level: 100, desc: '内力 +500' }
];

function getTanafaLevel() {
  const s = player.skills.find(s => s.id === 'tanafa');
  return s ? s.level : 0;
}

/* 淬火呼吸法内力增速：只计算每重内力增速（0.002/分钟/重），二十重起 ×2 */
const TANAFA_RATE_PER_LEVEL = 0.002;
const TANAFA_RATE_DOUBLE_LEVEL = 20;

function calcNeiLiRate(level, luck) {
  if (!(Number(level) > 0)) return 0;
  let perMin = Number(level) * TANAFA_RATE_PER_LEVEL;
  if (Number(level) >= TANAFA_RATE_DOUBLE_LEVEL) perMin *= 2;
  perMin *= 1 + Math.max(0, Number(luck) || 0) * 0.025;
  return perMin;
}

/* 淬火呼吸法单独贡献的内力增速 */
function getTanafaRatePerMin() {
  const level = getTanafaLevel();
  if (level <= 0) return 0;
  const mult = getPerLayerMult(getMartialSkillById('tanafa'));
  let perMin = level * TANAFA_RATE_PER_LEVEL * mult;
  if (level >= TANAFA_RATE_DOUBLE_LEVEL) perMin *= 2;
  perMin *= getNeiLiSpeedMultiplier();
  return perMin;
}

/* ================= 医术 / 活脉养络法 ================= */

const HUOMAI_ID = 'huomai';
const HUOMAI_RATE_PER_LEVEL = 0.005;
const HUOMAI_UNLOCKS = [
  { level: 5,   desc: '战斗开始及每 5 秒获得一层【活脉】，每层提供医术/50 的每秒生命恢复' },
  { level: 20,  desc: '【活脉】的叠加速度提升到 3 秒一层，【活脉】效果增强至每层提供医术/30 的每秒生命恢复' },
  { level: 50,  desc: '每层【活脉】额外提升医术/100000 的行动速度' },
  { level: 100, desc: '【活脉】的叠加速度提升到 2 秒一层，【活脉】效果增强至每层提供医术/10 的每秒生命恢复' }
];

function getHuomaiSkill() {
  return (player.skills || []).find(s => s.id === HUOMAI_ID) || null;
}
function getHuomaiLevel() {
  const s = getHuomaiSkill();
  return s ? Math.max(0, Number(s.level) || 0) : 0;
}
function getHuomaiMedicineBonus(level = getHuomaiLevel()) {
  return Math.max(0, level) * 5 * getPerLayerMult(getMartialSkillById('huomai'));
}
function getHuomaiRootBonus(level = getHuomaiLevel()) {
  return Math.floor(Math.max(0, level) / 5) * getPerLayerMult(getMartialSkillById('huomai'));
}
function getTotalMedicine() {
  return (Number(player.medicine) || 0) + getHuomaiMedicineBonus() +
    (typeof getCompanionAttrBonus === 'function' ? getCompanionAttrBonus('medicine') : 0);
}
function getTotalPoison() {
  return (Number(player.poison) || 0) +
    (typeof getCompanionAttrBonus === 'function' ? getCompanionAttrBonus('poison') : 0);
}
function getHuomaiRatePerMin(level = getHuomaiLevel()) {
  if (level <= 0) return 0;
  const mult = getPerLayerMult(getMartialSkillById('huomai'));
  return (level * HUOMAI_RATE_PER_LEVEL * mult) * getNeiLiSpeedMultiplier();
}
/* 活脉叠层间隔（秒） */
function getHuomaiLayerInterval(level = getHuomaiLevel()) {
  if (level >= 100) return 2;
  if (level >= 20) return 3;
  return 5;
}
function getHuomaiRegenPerLayer(level = getHuomaiLevel(), medicine) {
  const m = medicine == null ? getTotalMedicine() : Number(medicine) || 0;
  if (level >= 100) return m / 10;
  if (level >= 20) return m / 30;
  return m / 50;
}
function getHuomaiSpeedPerLayer(level = getHuomaiLevel(), medicine) {
  if (level < 50) return 0;
  const m = medicine == null ? getTotalMedicine() : Number(medicine) || 0;
  return m / 100000;
}

/* ================= 玉虚功 ================= */

const YUXU_ID = 'yuxu';
const YUXU_RATE_PER_LEVEL = 0.1;
const YUXU_UNLOCKS = [
  { level: 10,  desc: '获得特质【先天罡气】（战斗开始时获得【内力】点护盾，身上存在护盾时获得相当于 内力 × 根骨 / 500 的伤害减免）' },
  { level: 30,  desc: '先天罡气获得额外效果（身上存在护盾时，每次受到伤害会反震，反震伤害为（自身内力 / 5），此伤害会被敌人内力抵扣，但无视其他减伤）' },
  { level: 50,  desc: '先天罡气获得额外效果（身上存在护盾时，每次受到伤害提升 30% 的行动条进度）' },
  { level: 70,  desc: '先天罡气的护盾量提升【玉虚功】%，反震伤害提升【玉虚功重数 × 2】%' },
  { level: 100, desc: '获得特质【归真】（造成伤害提升 30%，受到伤害 -20%，命中率提升 100%，闪避率提升 100%，每秒恢复 2% 的气血）' }
];

function getYuxuSkill() {
  return (player.skills || []).find(s => s && s.id === YUXU_ID) || null;
}
function getYuxuLevel() {
  const s = getYuxuSkill();
  return s ? Math.max(0, Number(s.level) || 0) : 0;
}
function getYuxuConBonus(level = getYuxuLevel()) {
  if (level <= 0) return 0;
  return level * 20 * getPerLayerMult(getMartialSkillById('yuxu'));
}
function getYuxuXiejinBonus(level = getYuxuLevel()) {
  if (level <= 0) return 0;
  return level * 1 * getPerLayerMult(getMartialSkillById('yuxu'));
}
function getYuxuMianmianBonus(level = getYuxuLevel()) {
  if (level <= 0) return 0;
  return level * 1 * getPerLayerMult(getMartialSkillById('yuxu'));
}
function getYuxuRatePerMin(level = getYuxuLevel()) {
  if (level <= 0) return 0;
  const mult = getPerLayerMult(getMartialSkillById('yuxu'));
  return (level * YUXU_RATE_PER_LEVEL * mult) * getNeiLiSpeedMultiplier();
}
function getYuxuShieldAmount(neiLi, level = getYuxuLevel()) {
  if (level < 10) return 0;
  const nl = Math.max(0, Number(neiLi) || 0);
  const mult = level >= 70 ? (1 + level / 100) : 1;
  return nl * mult;
}
function getYuxuRecoilAmount(neiLi, level = getYuxuLevel()) {
  if (level < 30) return 0;
  const nl = Math.max(0, Number(neiLi) || 0);
  const mult = level >= 70 ? (1 + (level * 2) / 100) : 1;
  return (nl / 5) * mult;
}

/* ================= 饮涧功 ================= */

const YINJIAN_ID = 'yinjian';
const YINJIAN_RATE_PER_LEVEL = 0.075;
const YINJIAN_UNLOCKS = [
  { level: 10, desc: '内力 +500，气血恢复 +150，根骨 +10' },
  { level: 20, desc: '神宁气静 +15，命中率 +20%，闪避率 +20%' },
  { level: 35, desc: '【山君】对【山君啸月】的伤害提升效果增至每层 7%，每层【山君】额外提供 5 点延绵不绝，一击制敌 +20' },
  { level: 50, desc: '内力 +3000，体魄 +350，气血恢复 +350，根骨 +20，施展【山君啸月】时，恢复相当于【25% 造成伤害】的气血' }
];

function getYinjianSkill() {
  return (player.skills || []).find(s => s && s.id === YINJIAN_ID) || null;
}
function getYinjianLevel() {
  const s = getYinjianSkill();
  return s ? Math.max(0, Number(s.level) || 0) : 0;
}
function getYinjianConBonus(level = getYinjianLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 20 * getPerLayerMult(getMartialSkillById('yinjian'));
  if (level >= 50) bonus += 350;
  return bonus;
}
function getYinjianMianmianBonus(level = getYinjianLevel()) {
  if (level <= 0) return 0;
  return level * 1 * getPerLayerMult(getMartialSkillById('yinjian'));
}
function getYinjianYijiBonus(level = getYinjianLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 0.5 * getPerLayerMult(getMartialSkillById('yinjian'));
  if (level >= 35) bonus += 20;
  return bonus;
}
function getYinjianNeiLiBonus(level = getYinjianLevel()) {
  let bonus = 0;
  if (level >= 10) bonus += 500;
  if (level >= 50) bonus += 3000;
  return bonus;
}
function getYinjianHpRegenBonus(level = getYinjianLevel()) {
  let bonus = 0;
  if (level >= 10) bonus += 150;
  if (level >= 50) bonus += 350;
  return bonus;
}
function getYinjianRootBonus(level = getYinjianLevel()) {
  let bonus = 0;
  if (level >= 10) bonus += 10;
  if (level >= 50) bonus += 20;
  return bonus;
}
function getYinjianShenningBonus(level = getYinjianLevel()) {
  return level >= 20 ? 15 : 0;
}
function getYinjianAccuracyBonus(level = getYinjianLevel()) {
  return level >= 20 ? 0.20 : 0;
}
function getYinjianEvasionBonus(level = getYinjianLevel()) {
  return level >= 20 ? 0.20 : 0;
}
function getYinjianRatePerMin(level = getYinjianLevel()) {
  if (level <= 0) return 0;
  const mult = getPerLayerMult(getMartialSkillById('yinjian'));
  return (level * YINJIAN_RATE_PER_LEVEL * mult) * getNeiLiSpeedMultiplier();
}

/* ================= 飞将吐纳诀 ================= */
const FEIJIANG_ID = 'feijiang';
const FEIJIANG_RATE_PER_LEVEL = 0.045;
const FEIJIANG_UNLOCKS = [
  { level: 10, desc: '内力 +350，根骨 +8，卸劲归元 +10；每次触发一击制敌时自身行动条前进 10%' },
  { level: 20, desc: '体魄 +120，内力 +800，一击制敌 +15；每层【戟势】额外提供 3 点延绵不绝与 3 点卸劲归元' },
  { level: 35, desc: '伤害减免 +150，内力 +1600，一击制敌 +20；一击制敌回血比例提升至 18%，每层【戟势】使【铁壁】减伤效果再增强 5%' },
  { level: 50, desc: '内力 +3000，体魄 +350，根骨 +15，一击制敌 +30；【戟势】达到 6 层及以上时，每次出手额外释放【飞将余劲】震伤（按内力 × 0.35 结算，享受一击制敌倍率）' }
];

function getFeijiangSkill() {
  return (player.skills || []).find(s => s && s.id === FEIJIANG_ID) || null;
}
function getFeijiangLevel() {
  const s = getFeijiangSkill();
  return s ? Math.max(0, Number(s.level) || 0) : 0;
}
function getFeijiangConBonus(level = getFeijiangLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 10 * getPerLayerMult(getMartialSkillById('feijiang'));
  if (level >= 20) bonus += 120;
  if (level >= 50) bonus += 350;
  return bonus;
}
function getFeijiangNeiLiBonus(level = getFeijiangLevel()) {
  let bonus = 0;
  if (level >= 10) bonus += 350;
  if (level >= 20) bonus += 800;
  if (level >= 35) bonus += 1600;
  if (level >= 50) bonus += 3000;
  return bonus;
}
function getFeijiangRootBonus(level = getFeijiangLevel()) {
  let bonus = 0;
  if (level >= 10) bonus += 8;
  if (level >= 50) bonus += 15;
  return bonus;
}
function getFeijiangYijiBonus(level = getFeijiangLevel()) {
  if (level <= 0) return 0;
  let bonus = level * 0.5 * getPerLayerMult(getMartialSkillById('feijiang'));
  if (level >= 20) bonus += 15;
  if (level >= 35) bonus += 20;
  if (level >= 50) bonus += 30;
  return bonus;
}
function getFeijiangMianmianBonus(level = getFeijiangLevel()) {
  if (level <= 0) return 0;
  return level * 0.6 * getPerLayerMult(getMartialSkillById('feijiang'));
}
function getFeijiangXiejinBonus(level = getFeijiangLevel()) {
  return level >= 10 ? 10 : 0;
}
function getFeijiangDRBonus(level = getFeijiangLevel()) {
  return level >= 35 ? 150 : 0;
}
function getFeijiangRatePerMin(level = getFeijiangLevel()) {
  if (level <= 0) return 0;
  const mult = getPerLayerMult(getMartialSkillById('feijiang'));
  return (level * FEIJIANG_RATE_PER_LEVEL * mult) * getNeiLiSpeedMultiplier();
}

function getNeiLiRatePerMin() {
  return getTanafaRatePerMin() + getHuomaiRatePerMin() + getYuxuRatePerMin() + getYinjianRatePerMin() + getFeijiangRatePerMin();
}
function getNeiLiRatePerSec() { return getNeiLiRatePerMin() / 60; }

function getNeiLiBonus() {
  const level = getTanafaLevel();
  let bonus = 0;
  if (level >= 10) bonus += 10;
  if (level >= 50) bonus += 200;
  if (level >= 100) bonus += 500;
  return bonus * getPerLayerMult(getMartialSkillById('tanafa'));
}
function getTotalNeiLi() {
  return player.neiLi + getNeiLiBonus() + getJiusiNeiLiBonus() + getYinjianNeiLiBonus() + getFeijiangNeiLiBonus() +
    (typeof getCompanionAttrBonus === 'function' ? getCompanionAttrBonus('neiLi') : 0);
}
function getNeiLiDamageBonus() { return getTotalNeiLi() * 0.5; }
function getNeiLiDR() { return getTotalNeiLi() * 0.5; }

let lastNeiLiTime = Date.now();
function neiLiTick() {
  const now = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
  const dt = Math.max(0, (now - lastNeiLiTime) / 1000);
  lastNeiLiTime = now;
  if (!player.surname) return;
  const rate = getNeiLiRatePerSec();
  if (rate > 0) player.neiLi += rate * dt;
}

function updateNeiLiDisplays() {
  const txt = fmtNeiLi(getTotalNeiLi());
  const sEl = $('s-neili'); if (sEl) sEl.textContent = txt;
  const aEl = $('a-neili'); if (aEl) aEl.textContent = txt;

  const rateEl = $('a-neili-rate');
  if (rateEl) rateEl.textContent = fmtRate(getNeiLiRatePerMin()) + '/分钟';
  const dmgEl = $('a-neili-dmg');
  if (dmgEl) dmgEl.textContent = fmtNum(Math.round(getNeiLiDamageBonus() * 10) / 10);
  const drEl = $('a-neili-dr');
  if (drEl) drEl.textContent = fmtNum(Math.round(getNeiLiDR() * 10) / 10);
  const totalDrEl = $('a-dr');
  if (totalDrEl) {
    totalDrEl.textContent = fmtNum(Math.round((getTotalCon() + getExtraDR() + getNeiLiDR()) * 10) / 10);
  }
  const shenningEl = $('a-shenning');
  if (shenningEl) shenningEl.textContent = formatPercent(getShenningRate());
  const xiejinEl = $('a-xiejin');
  if (xiejinEl && typeof getXiejinRate === 'function') xiejinEl.textContent = formatPercent(getXiejinRate());
}

setInterval(() => {
  neiLiTick();
  updateNeiLiDisplays();
}, 1000);
