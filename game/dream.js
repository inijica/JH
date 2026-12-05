/* 入梦 · 特殊挑战（新文件，需在 battle-spar.js 之后、game.js 之前加载）
   普通入梦挑战：可重复进行，奖励只发放一次；
   特殊入梦挑战：可重复获取奖励，每次通关后下次奖励 +25%（叠加），敌方属性 +35%（叠乘）、全武功重数 +5。 */

const DREAM_CHAIN_CHANCE = 0.5;
const DREAM_SPECIAL_REWARD_STEP = 0.25;
const DREAM_SPECIAL_ATTR_MULT = 1.35;
const DREAM_SPECIAL_SKILL_STEP = 5;
const LUBU_BASE_SKILL_LEVEL = 15;

/* 五狗屠龙阵的原始属性（直接写死，不经过 NPC 成长系统） */
const DREAM_DOG_STATS = {
  root: 10,
  comp: 10,
  luck: 10,
  con: 35,
  neiLi: 0,
  speed: 0.35,
  fist: 70,
  blade: 0,
  sword: 0,
  changbing: 0,
  qimen: 0,
  hidden: 0,
  medicine: 0,
  accuracy: 1.1,
  evasion: 0.3,
  attackName: '咬你',
  attackMultiplier: 0.5,
  attackHits: 1
};

function makeDreamEnemy(name) {
  const s = DREAM_DOG_STATS;
  const maxHp = Math.round(80 + s.con * 20);
  return {
    name,
    hp: maxHp,
    maxHp,
    atk: 0,
    speed: s.speed,
    con: s.con,
    neiLi: s.neiLi,
    root: s.root,
    comp: s.comp,
    luck: s.luck,
    fist: s.fist,
    blade: s.blade,
    sword: s.sword,
    changbing: s.changbing,
    qimen: s.qimen,
    hidden: s.hidden,
    medicine: s.medicine,
    accuracy: s.accuracy,
    evasion: s.evasion,
    attack: {
      name: s.attackName,
      multiplier: s.attackMultiplier,
      hits: s.attackHits,
      stat: 'fist',
      /* 命中叠一层流血，无叠加上限 */
      bleed: true
    },
    skills: ['咬你'],
    memory: {},
    confused: false,
    isSpar: true,
    dreamEnemy: true
  };
}

/* 赵家村三杰：NPC 原始属性 ×3（不获得修行成长）
   另加：命中率 +10%、闪避率 +5%，
   虚实莫测/延绵不绝/神宁气静各 +10。
   注意：敌方三项判定值 = 悟性/根骨/定力 × 0.5（见 skills.js 的 getEnemySkillValue），
   因此 +10 点判定需要等效 +20 点对应属性。 */
const DREAM_THREE_HEROES_MULT = 3;
const DREAM_THREE_HEROES_EXTRA = {
  accuracy: 0.10,
  evasion: 0.05,
  xushi: 10,
  mianmian: 10,
  shenning: 10
};

/* 只按 NPC_DEFS 中配置的原始等级计算，不读取 player.npcLevels 的切磋成长 */
function getDreamNpcBaseStats(npcId) {
  const def = NPC_DEFS[npcId];
  const extra = { con: 0, neiLi: 0, fist: 0, blade: 0, sword: 0, changbing: 0, qimen: 0, hidden: 0, medicine: 0 };
  const levels = {};
  def.skills.forEach(sk => {
    const lv = Math.max(1, Number(sk.level) || 1);
    levels[sk.id] = lv;
    const key = String(sk.stat || '');
    if (extra[key] !== undefined) {
      const per = Number(sk.per) > 0 ? Number(sk.per) : 1;
      extra[key] += lv * per;
    }
    if (Number(sk.conPer) > 0) extra.con += lv * Number(sk.conPer);
  });
  return {
    con: def.baseCon + extra.con,
    neiLi: def.baseNeiLi + extra.neiLi,
    fist: (Number(def.fist) || 0) + extra.fist,
    blade: (Number(def.blade) || 0) + extra.blade,
    sword: (Number(def.sword) || 0) + extra.sword,
    changbing: (Number(def.changbing) || 0) + extra.changbing,
    qimen: (Number(def.qimen) || 0) + extra.qimen,
    hidden: (Number(def.hidden) || 0) + extra.hidden,
    medicine: (Number(def.medicine) || 0) + extra.medicine,
    levels
  };
}

function makeDreamNpcEnemy(npcId) {
  const def = NPC_DEFS[npcId];
  if (!def) return null;
  const st = getDreamNpcBaseStats(npcId);
  const M = DREAM_THREE_HEROES_MULT;
  const E = DREAM_THREE_HEROES_EXTRA;
  const con = st.con * M;
  const maxHp = Math.round(80 + con * 20);
  const techSkills = Array.isArray(def.techniques) ? def.techniques : [];
  const enemy = {
    name: def.name,
    npcId,
    hp: maxHp,
    maxHp,
    atk: 0,
    speed: (Number(def.speed) || 0) * M,
    con,
    neiLi: st.neiLi * M,
    fist: st.fist * M,
    blade: st.blade * M,
    sword: st.sword * M,
    changbing: st.changbing * M,
    qimen: st.qimen * M,
    hidden: st.hidden * M,
    medicine: st.medicine * M,
    accuracy: (Number(def.accuracy) || 0) + E.accuracy,
    evasion: Math.max(0, (Number(def.evasion) || 0) + E.evasion),
    root: (Number(def.root) || 0) * M + E.mianmian * 2,
    comp: (Number(def.comp) || 0) * M + E.xushi * 2,
    luck: (Number(def.luck) || 0) * M + E.shenning * 2,
    attack: def.attack,
    skills: def.skills.map(sk => `${sk.name}（${levelToChinese(st.levels[sk.id])}重）`).concat(techSkills),
    memory: {},
    confused: false,
    isSpar: true,
    dreamEnemy: true
  };
  /* 赵大夫自带的【活脉】被动照旧生效，数值同样计入 ×3 */
  if (def.huomai) {
    enemy.huomaiLayers = 1;
    enemy.huomaiInterval = 5000;
    enemy.huomaiNextAt = (typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now()) + enemy.huomaiInterval;
    enemy.huomaiRegenPerLayer = (Number(enemy.medicine) || 0) / 50;
    enemy.huomaiSpeedPerLayer = 0;
  }
  return enemy;
}

function makeGiantWhiteRobeEnemy() {
  const s = DREAM_DOG_STATS;
  const bAtk = { name: '白衣鬼爪', multiplier: s.attackMultiplier, hits: s.attackHits, stat: 'fist', bleed: true };
  /* 合体白衣怪人：在原属性基础上整体提升 50% */
  const M = 1.2 * 5 * 1.5;
  const con = s.con * M;
  const maxHp = Math.round(80 + con * 20);
  return {
    name: '超大型白衣怪人',
    npcId: 'giantWhiteRobe',
    hp: maxHp,
    maxHp,
    atk: 0,
    speed: 0.6 * 1.5,
    con,
    neiLi: 200 * 1.5,
    root: s.root * M,
    comp: s.comp * M,
    luck: s.luck * M,
    fist: s.fist * M,
    blade: s.blade * M,
    sword: s.sword * M,
    changbing: s.changbing * M,
    qimen: s.qimen * M,
    hidden: s.hidden * M,
    medicine: s.medicine * M,
    accuracy: s.accuracy * 1.2 * 1.5 * 1.5,
    evasion: s.evasion * 1.2 * 1.5 * 1.5,
    attack: bAtk,
    skills: ['白衣鬼爪'],
    memory: {},
    confused: false,
    isSpar: true,
    dreamEnemy: true,
    isGiantWhiteRobe: true,
    weirdPoisonHeal: true
  };
}

function getLubuFangtianStats(level) {
  const lv = Math.max(1, Number(level) || 1);
  let hits = 2;
  let multiplier = 0.45;
  if (lv >= 10) multiplier = 0.58;
  if (lv >= 20) { hits = 3; multiplier = 0.72; }
  if (lv >= 35) multiplier = 0.90;
  if (lv >= 50) multiplier = 1.10;
  return { hits, multiplier };
}

function makeLubuEnemy(clears = 0) {
  const c = Math.max(0, Math.floor(Number(clears) || 0));
  const attrMult = Math.pow(DREAM_SPECIAL_ATTR_MULT, c);
  const skillLv = LUBU_BASE_SKILL_LEVEL + c * DREAM_SPECIAL_SKILL_STEP;

  const fangtianLv = skillLv;
  const feijiangLv = skillLv;
  const hulaoLv = skillLv;

  /* 初始属性（每次通关成功 ×1.35 叠乘） */
  let root = 120 * attrMult;
  const comp = 90 * attrMult;
  const luck = 40 * attrMult;
  let con = 500 * attrMult;
  let neiLi = 1200 * attrMult;
  let changbing = 450 * attrMult;
  const otherMartial = 150 * attrMult;
  const fist = otherMartial;
  const blade = otherMartial;
  const sword = otherMartial;
  const qimen = otherMartial;
  const hidden = otherMartial;

  /* 1. 长兵：《方天画戟法》被动数值 */
  changbing += fangtianLv * 10 + (fangtianLv >= 10 ? 60 : 0) + (fangtianLv >= 35 ? 180 : 0);
  const fangtianAcc = fangtianLv * 0.008;
  const fangtianYiji = fangtianLv * 0.6 + (fangtianLv >= 10 ? 10 : 0) + (fangtianLv >= 35 ? 20 : 0) + (fangtianLv >= 50 ? 35 : 0);

  /* 2. 内功：《飞将吐纳诀》被动数值 */
  con += feijiangLv * 10 + (feijiangLv >= 20 ? 120 : 0) + (feijiangLv >= 50 ? 350 : 0);
  neiLi += (feijiangLv >= 10 ? 350 : 0) + (feijiangLv >= 20 ? 800 : 0) + (feijiangLv >= 35 ? 1600 : 0) + (feijiangLv >= 50 ? 3000 : 0);
  root += (feijiangLv >= 10 ? 8 : 0) + (feijiangLv >= 50 ? 15 : 0);
  const feijiangYiji = feijiangLv * 0.5 + (feijiangLv >= 20 ? 15 : 0) + (feijiangLv >= 35 ? 20 : 0) + (feijiangLv >= 50 ? 30 : 0);
  const feijiangMianmian = feijiangLv * 0.6;
  const feijiangXiejin = feijiangLv >= 10 ? 10 : 0;
  const feijiangDR = feijiangLv >= 35 ? 150 : 0;

  /* 3. 外功：《虎牢铁壁功》被动数值 */
  con += hulaoLv * 12 + (hulaoLv >= 10 ? 80 : 0) + (hulaoLv >= 20 ? 160 : 0) + (hulaoLv >= 50 ? 400 : 0);
  if (hulaoLv >= 50) con *= 1.12;
  root += (hulaoLv >= 20 ? 10 : 0);
  const hulaoEva = hulaoLv * 0.004;
  const hulaoDR = hulaoLv * 10 + (hulaoLv >= 10 ? 120 : 0) + (hulaoLv >= 20 ? 240 : 0) + (hulaoLv >= 35 ? 400 : 0) + (hulaoLv >= 50 ? 700 : 0);
  const hpRegen = (hulaoLv >= 10 ? 40 : 0) + (hulaoLv >= 35 ? 100 : 0);
  const hulaoYiji = hulaoLv >= 35 ? 20 : 0;

  /* 特质【无双】：固定减伤 200，每次挑战成功 ×1.5（叠乘） */
  const wushuangDR = Math.round(200 * Math.pow(1.5, c) * 100) / 100;
  const flatDR = Math.round((wushuangDR + hulaoDR + feijiangDR) * 100) / 100;

  /* 无轻功；基础行动速度 4.5（随挑战成功 ×1.35 叠乘），特质【赤兔】提供 +25% 行动速度与行动后 20% 读条起点 */
  const baseSpeed = Math.round(4.5 * attrMult * 1000) / 1000;
  const speed = Math.round(baseSpeed * 1.25 * 1000) / 1000;
  const accuracy = 1.80 + fangtianAcc;
  const evasion = 0.65 + hulaoEva;

  const maxMartial = Math.max(fist, blade, sword, changbing, qimen, hidden);
  const yijiPoints = maxMartial / 10 + fangtianYiji + feijiangYiji + hulaoYiji;
  const xushiPoints = comp * 0.5;
  const mianmianPoints = root * 0.5 + feijiangMianmian;
  const shenningPoints = luck * 0.5;
  const xiejinPoints = neiLi / 100 + feijiangXiejin;

  const ft = getLubuFangtianStats(fangtianLv);
  const maxHp = Math.round(80 + con * 20);

  return {
    name: '吕布',
    npcId: 'lubu',
    hp: maxHp,
    maxHp,
    hpRegen,
    atk: 0,
    baseSpeed,
    speed,
    con,
    neiLi,
    root,
    comp,
    luck,
    fist,
    blade,
    sword,
    changbing,
    qimen,
    hidden,
    medicine: 0,
    poison: 0,
    accuracy,
    evasion,
    yijiPoints,
    xushiPoints,
    mianmianPoints,
    shenningPoints,
    xiejinPoints,
    wushuangDR,
    flatDR,
    bonusDR: flatDR,
    chituActive: true,
    guishenActive: false,
    lifestealPct: 0,
    guishenCounterChance: 0,
    lubuRevivePending: true,
    lubuPhase2: false,
    lubuJustRevived: false,
    lubuFangtianLevel: fangtianLv,
    lubuFeijiangLevel: feijiangLv,
    lubuHulaoLevel: hulaoLv,
    lubuJishiLayers: 1,
    lubuTiebiLayers: 1,
    lubuJinshen: false,
    lubuHitCount: 0,
    attack: { name: '方天画戟法', multiplier: ft.multiplier, hits: ft.hits, stat: 'changbing' },
    skills: [
      `方天画戟法（${levelToChinese(fangtianLv)}重）`,
      `飞将吐纳诀（${levelToChinese(feijiangLv)}重）`,
      `虎牢铁壁功（${levelToChinese(hulaoLv)}重）`
    ],
    memory: {},
    confused: false,
    isSpar: true,
    dreamEnemy: true
  };
}

/* 挑战数据：新增挑战时照着这里的结构补充即可
   - chain: true 时启用【连携】判定（dreamChainAttackAfter）
   - battleLines: 进入战斗时写入战斗日志的开场台词 */
const DREAM_CHALLENGES = [
  {
    id: 'wugou',
    name: '五狗屠龙阵',
    unlocked: true,
    chain: true,
    tagline: '五条毛茸茸的小狗拦在路前，摆出了一个不得了的阵势。',
    lead: '村里的五只狗狗不知从哪学来了一套莫名其妙的阵法........',
    enemies: ['叉烧', '流沙', '奶黄', '核桃', '紫薯'],
    mechanics: [
      '任意一人行动时进行判定：其余四人各有 50% 的几率连携进攻，立刻发动一次攻击（分别判定）。',
      '每次【咬你】命中时叠加一层【流血】：每层流血每秒失去 1 点气血，无叠加上限。'
    ],
    notes: [
      '陪伴角色会与你一同入梦参战。',
      '挑战可以重复进行，但奖励只会获得一次。',
    ],
    rewards: [
      { label: '根骨 +3', apply() { player.root = (Number(player.root) || 0) + 5; } },
      { label: '悟性 +2', apply() { player.comp = (Number(player.comp) || 0) + 2; } },
      { label: '定力 +2', apply() { player.luck = (Number(player.luck) || 0) + 2; } },
      { label: '体魄 +25', apply() { player.constitution = (Number(player.constitution) || 0) + 25; } },
      { label: '气血恢复 +20', apply() { player.bonusHpRegen = (Number(player.bonusHpRegen) || 0) + 20; } }
    ],
    buildEnemies() {
      return this.enemies.map(name => makeDreamEnemy(name));
    }
  },
  {
    id: 'sanjie',
    name: '赵家村三杰',
    unlocked: true,
    tagline: '赵铁柱、赵十二、赵大夫三人并肩而立，赵家村三杰齐至。',
    lead: '据说这才是赵家村三杰的真实实力？',
    enemies: ['赵铁柱', '赵十二', '赵大夫'],
    battleLines: [
      { speaker: '赵 铁 柱', text: '『还真的敢挑战赵家村三杰，勇气可嘉。但足下不会以为真的可以胜过我铁柱？』' },
      { speaker: '赵 大 夫', text: '『大夫也来助阵！十二，助我一臂之力！！！』' },
      { speaker: '赵 十 二', text: '『十二得令！』' }
    ],
    mechanics: [
      '赵家村三杰获得【赵家村三杰】增益：全属性 ×3，命中率 +10%、闪避率 +5%、虚实莫测 +10、延绵不绝 +10、神宁气静 +10。'
    ],
    notes: [
      '陪伴角色会与你一同入梦参战。',
      '挑战可以重复进行，但奖励只会获得一次。',
    ],
    rewards: [
      { label: '悟性 +3', apply() { player.comp = (Number(player.comp) || 0) + 3; } },
      { label: '根骨 +3', apply() { player.root = (Number(player.root) || 0) + 3; } },
      { label: '定力 +5', apply() { player.luck = (Number(player.luck) || 0) + 5; } },
      { label: '内力 +50', apply() { player.neiLi = (Number(player.neiLi) || 0) + 50; } },
      { label: '体魄 +30', apply() { player.constitution = (Number(player.constitution) || 0) + 30; } },
      { label: '医术 +30', apply() { player.medicine = (Number(player.medicine) || 0) + 30; } }
    ],
    buildEnemies() {
      return ['zhaoTiezhu', 'zhaoShip', 'zhaoDaifu'].map(makeDreamNpcEnemy).filter(Boolean);
    }
  },
  {
    id: 'giantWhiteRobe',
    name: '合体！超巨大白衣怪人！',
    unlocked: () => !!(typeof storyFlags !== 'undefined' && storyFlags.peiStoryDone),
    tagline: '七名白衣怪人忽然齐声怪叫着撞作一团，转眼化作一道遮天蔽日的巨大白影。',
    lead: '白衣怪人莫名其妙地合体变成了一个超大型的白衣怪人.......',
    enemies: ['超大型白衣怪人'],
    mechanics: [
      '每秒给在场所有人（包括自己）叠加一层【诡异毒素】：每层每秒失去 10 点气血；作用在超大型白衣怪人身上时转变为每秒回复等量气血。'
    ],
    notes: [
      '陪伴角色会与你一同入梦参战。'
    ],
    rewards: [
      { label: '根骨 +7', apply() { player.root = (Number(player.root) || 0) + 7; } },
      { label: '悟性 +3', apply() { player.comp = (Number(player.comp) || 0) + 3; } },
      { label: '定力 +3', apply() { player.luck = (Number(player.luck) || 0) + 3; } },
      { label: '每秒生命恢复 +100', apply() { player.bonusHpRegen = (Number(player.bonusHpRegen) || 0) + 100; } },
      { label: '伤害减免 +200', apply() { player.bonusDR = (Number(player.bonusDR) || 0) + 200; } },
      {
        label: '全部武学属性 +30',
        apply() {
          player.fist = (Number(player.fist) || 0) + 30;
          player.blade = (Number(player.blade) || 0) + 30;
          player.sword = (Number(player.sword) || 0) + 30;
          player.changbing = (Number(player.changbing) || 0) + 30;
          player.qimen = (Number(player.qimen) || 0) + 30;
          player.hidden = (Number(player.hidden) || 0) + 30;
        }
      },
      { label: '医术 +30', apply() { player.medicine = (Number(player.medicine) || 0) + 30; } },
      { label: '毒术 +50', apply() { player.poison = (Number(player.poison) || 0) + 50; } }
    ],
    buildEnemies() {
      return [makeGiantWhiteRobeEnemy()];
    }
  },
  {
    id: 'wushuangFeijiang',
    name: '无双飞将',
    special: true,
    unlocked: true,
    tagline: '虎牢关风沙漫天，赤兔嘶鸣，画戟寒芒直指苍穹——温侯吕布横戟而立！',
    lead: '梦境深处战鼓震天，三国第一猛将吕布跨赤兔、擎方天画戟镇守关前。每破一次，战意与威势愈发滔天！',
    enemies: ['吕布'],
    battleLines: [
      { speaker: '吕 布', text: '『大丈夫生居天地间，岂能郁郁久居人下！来者何人，可敢接我方天画戟？』' }
    ],
    mechanics(clears) {
      const c = Math.max(0, Math.floor(Number(clears) || 0));
      const wushuang = formatDreamScaledVal(200 * Math.pow(1.5, c));
      return [
        `特质【无双】：固定伤害减免 ${wushuang} 点（初始 200 点，每次挑战成功 ×1.5 叠乘）。`,
        '特质【赤兔】：行动速度提升 25%，每次行动后行动条从 20% 起跑。',
        '【鬼神降世】：首次气血归零时满血复活，失去【赤兔】，觉醒特质【鬼神】（伤害吸血 35%、受击 50% 概率发动 0.5 倍率 1 段普攻反击、一击制敌 +100）。',
        '长兵《方天画戟法》：触发一击制敌时叠 1 层【戟势】（每层使戟法伤害 +8%、一击制敌 +5；10重起每层额外 +3% 命中）。20重触发一击制敌时追加一段 0.4 倍率【画戟穿阵】；35重满 6 层【戟势】无视目标 30% 减伤；50重上限升至 9 层，持有【虎牢金身】触发一击制敌时必定命中且伤害再 +25%。',
        '内功《飞将吐纳诀》：开场自带 1 层【戟势】；触发一击制敌时按造成伤害回复 12% 气血（35重升至 18%），10重起同时令行动条前进 10%。20重起每层【戟势】额外提供延绵不绝与卸劲归元各 +3；35重起每层【戟势】使【铁壁】减伤效果提升 5%；50重满 6 层【戟势】出手附带【飞将余劲】震伤。',
        '外功《虎牢铁壁功》：开场自带 1 层【铁壁】，每受击 3 次或触发一击制敌叠 1 层（每层降低受到的最终伤害 4%）。10重【铁壁】≥3 层时一击制敌 +15；20重触发一击制敌可消耗 2 层化作【虎牢金身】（下次受击最终伤害 -35%，50重不再消耗【铁壁】且上限升至 9 层）；35重持有【铁壁】受击时反叠 1 层【戟势】。'
      ];
    },
    notes: [
      '陪伴角色会与你一同入梦参战。',
      '【特殊入梦】奖励可重复获取；每次挑战成功后，下次奖励提升 25%（叠加）。',
      '每次挑战成功后，敌方基础属性提升 35%（叠乘）、全武功重数 +5，特质【无双】减伤 ×1.5（叠乘）。',
      '达成第 1 / 3 / 5 次挑战成功时，还可分别习得《方天画戟法》《飞将吐纳诀》《虎牢铁壁功》。'
    ],
    specialRewards: [
      { name: '一击制敌', base: 5, apply(amt) { player.bonusYiji = Math.round(((Number(player.bonusYiji) || 0) + amt) * 100) / 100; } },
      { name: '体魄', base: 35, apply(amt) { player.constitution = Math.round(((Number(player.constitution) || 0) + amt) * 100) / 100; } },
      { name: '伤害减免', base: 100, apply(amt) { player.bonusDR = Math.round(((Number(player.bonusDR) || 0) + amt) * 100) / 100; } }
    ],
    specialMilestones: [
      { clearCount: 1, id: 'fangtian', name: '方天画戟法', type: '长兵' },
      { clearCount: 3, id: 'feijiang', name: '飞将吐纳诀', type: '内功' },
      { clearCount: 5, id: 'hulao', name: '虎牢铁壁功', type: '外功' }
    ],
    buildEnemies(clears) {
      return [makeLubuEnemy(clears)];
    }
  }
];

let dreamSelectedId = '';

function isDreamChallengeUnlocked(def) {
  if (!def) return false;
  return typeof def.unlocked === 'function' ? !!def.unlocked() : !!def.unlocked;
}

function getDreamChallenge(id) {
  return DREAM_CHALLENGES.find(c => c && c.id === id) || null;
}

function ensureDreamState() {
  if (!player.dream || typeof player.dream !== 'object') player.dream = {};
  if (!player.dream.cleared || typeof player.dream.cleared !== 'object') player.dream.cleared = {};
  if (!player.dream.specialClears || typeof player.dream.specialClears !== 'object') player.dream.specialClears = {};
  return player.dream;
}

function isDreamCleared(id) {
  return !!ensureDreamState().cleared[id];
}

function getDreamSpecialClears(id) {
  const n = Math.floor(Number(ensureDreamState().specialClears[id]) || 0);
  return Math.max(0, n);
}

function getDreamSpecialRewardMult(clears) {
  return 1 + Math.max(0, Math.floor(Number(clears) || 0)) * DREAM_SPECIAL_REWARD_STEP;
}

function getDreamSpecialAttrMult(clears) {
  return Math.pow(DREAM_SPECIAL_ATTR_MULT, Math.max(0, Math.floor(Number(clears) || 0)));
}

function getDreamSpecialSkillExtra(clears) {
  return Math.max(0, Math.floor(Number(clears) || 0)) * DREAM_SPECIAL_SKILL_STEP;
}

function formatDreamScaledVal(val) {
  const n = Math.round((Number(val) || 0) * 100) / 100;
  if (Math.abs(n - Math.round(n)) < 1e-6) return String(Math.round(n));
  return String(Number(n.toFixed(2)));
}

function getDreamSpecialRewardEntries(def, clears) {
  const mult = getDreamSpecialRewardMult(clears);
  return (def.specialRewards || []).map(r => {
    const amount = Math.round(r.base * mult * 100) / 100;
    return {
      name: r.name,
      amount,
      label: `${r.name} +${formatDreamScaledVal(amount)}`,
      apply: () => r.apply(amount)
    };
  });
}

function getDreamRewardText(def, clears = 0) {
  if (def && def.special) {
    return getDreamSpecialRewardEntries(def, clears).map(r => r.label).join('、');
  }
  return (def.rewards || []).map(r => r.label).join('、');
}

/* 敌人名单（不展示属性面板） */
function dreamEnemyBlockHtml(def) {
  const names = def.enemies || [];
  const nameHtml = names.map(n => `<div class="dream-enemy-name">『${escapeHtml(n)}』</div>`).join('');
  return `<div class="dream-enemy-names">${nameHtml}</div>`;
}

function dreamIntroHtml(def, clears = 0) {
  const mechRaw = typeof def.mechanics === 'function' ? def.mechanics(clears) : (def.mechanics || []);
  const mechanics = mechRaw.map(t => `<li>${escapeHtml(t)}</li>`).join('');
  const notes = (def.notes || []).map(t => `<li>${escapeHtml(t)}</li>`).join('');
  let specialBanner = '';
  if (def.special) {
    const attrMult = getDreamSpecialAttrMult(clears);
    const skillExtra = getDreamSpecialSkillExtra(clears);
    const rewardMult = getDreamSpecialRewardMult(clears);
    specialBanner = `<div class="dream-special-banner">
      <div class="dream-special-banner-row"><span>当前战阶</span><b>第 ${clears + 1} 阶（已胜 ${clears} 次）</b></div>
      <div class="dream-special-banner-row"><span>敌方增幅</span><b>属性 ×${attrMult.toFixed(2)} · 全武功 +${skillExtra} 重</b></div>
      <div class="dream-special-banner-row"><span>奖励倍率</span><b>×${formatDreamScaledVal(rewardMult)}（每次通关 +25% 叠加）</b></div>
    </div>`;
  }
  return [
    specialBanner,
    `<div class="dream-intro-lead">${escapeHtml(def.lead || def.tagline || '')}</div>`,
    '<div class="dream-intro-sub">敌 方</div>',
    dreamEnemyBlockHtml(def),
    '<div class="dream-intro-sub">特 殊 机 制</div>',
    `<ul class="dream-intro-list">${mechanics}</ul>`,
    '<div class="dream-intro-sub">须 知</div>',
    `<ul class="dream-intro-list">${notes}</ul>`
  ].join('');
}

function dreamListItemHtml(c) {
  const isSpecial = !!c.special;
  const active = c.id === dreamSelectedId ? 'active' : '';
  if (isSpecial) {
    const clears = getDreamSpecialClears(c.id);
    const stateText = clears > 0 ? `已胜 ${clears} 次` : '可重复';
    return `<button type="button" class="dream-item is-special ${active}" data-dream-id="${escapeHtml(c.id)}">
      <span class="dream-item-main">
        <span class="dream-item-tag">特殊</span>
        <span class="dream-item-name">${escapeHtml(c.name)}</span>
      </span>
      <span class="dream-item-state ${clears > 0 ? 'cleared' : ''}">${escapeHtml(stateText)}</span>
    </button>`;
  }
  const cleared = isDreamCleared(c.id);
  return `<button type="button" class="dream-item ${active}" data-dream-id="${escapeHtml(c.id)}">
    <span class="dream-item-name">${escapeHtml(c.name)}</span>
    <span class="dream-item-state ${cleared ? 'cleared' : ''}">${cleared ? '已通关' : '未通关'}</span>
  </button>`;
}

function renderDreamPanel() {
  const listEl = $('dreamList');
  if (!listEl) return;

  const unlocked = DREAM_CHALLENGES.filter(isDreamChallengeUnlocked);
  if (!unlocked.length) {
    listEl.innerHTML = '<div class="dream-empty">暂无入梦挑战</div>';
    return;
  }
  if (!isDreamChallengeUnlocked(getDreamChallenge(dreamSelectedId))) {
    dreamSelectedId = unlocked[0].id;
  }

  const normalList = unlocked.filter(c => !c.special);
  const specialList = unlocked.filter(c => c.special);
  const sections = [];
  if (normalList.length) {
    sections.push('<div class="dream-group-title">普通入梦 · 首通奖励</div>');
    sections.push(normalList.map(dreamListItemHtml).join(''));
  }
  if (specialList.length) {
    sections.push('<div class="dream-group-title is-special">特殊入梦 · 递增重赏</div>');
    sections.push(specialList.map(dreamListItemHtml).join(''));
  }
  listEl.innerHTML = sections.join('');

  const def = getDreamChallenge(dreamSelectedId);
  if (!def) return;
  const isSpecial = !!def.special;
  const clears = isSpecial ? getDreamSpecialClears(def.id) : 0;
  const cleared = isDreamCleared(def.id);

  const detailPanel = $('dreamDetailPanel');
  if (detailPanel) detailPanel.classList.toggle('is-special', isSpecial);

  const titleEl = $('dreamTitle');
  if (titleEl) {
    titleEl.innerHTML = isSpecial
      ? `<span class="dream-detail-badge">特殊入梦</span>${escapeHtml(def.name)}`
      : escapeHtml(def.name);
  }
  const stateEl = $('dreamState');
  if (stateEl) {
    if (isSpecial) {
      stateEl.textContent = clears > 0 ? `已胜 ${clears} 次` : '首次迎战';
      stateEl.classList.toggle('cleared', clears > 0);
      stateEl.classList.add('is-special');
    } else {
      stateEl.textContent = cleared ? '已通关' : '未通关';
      stateEl.classList.toggle('cleared', cleared);
      stateEl.classList.remove('is-special');
    }
  }
  const introEl = $('dreamIntro');
  if (introEl) introEl.innerHTML = dreamIntroHtml(def, clears);

  const rewardEl = $('dreamRewards');
  if (rewardEl) {
    const rewardText = getDreamRewardText(def, clears);
    if (isSpecial) {
      const nextRewardText = getDreamRewardText(def, clears + 1);
      const nextMult = getDreamSpecialRewardMult(clears + 1);
      const milestones = Array.isArray(def.specialMilestones) ? def.specialMilestones : [];
      const milestoneLine = milestones.length
        ? `<div class="dream-reward-note">阶段武功奖励：${milestones.map(m => {
          const owned = Array.isArray(player.skills) && player.skills.some(s => s && s.id === m.id);
          const tag = m.clearCount === 1 ? '首胜' : `第 ${m.clearCount} 胜`;
          return `${tag}《${escapeHtml(m.name)}》（${owned ? '已习得' : '未领取'}）`;
        }).join(' · ')}</div>`
        : '';
      rewardEl.innerHTML = [
        `<div class="dream-reward-line">${escapeHtml(rewardText || '无')}</div>`,
        milestoneLine,
        `<div class="dream-reward-note">可重复获取 · 本次胜出即可领取；下次奖励提升至 ×${formatDreamScaledVal(nextMult)}（${escapeHtml(nextRewardText)}）。</div>`
      ].join('');
    } else {
      rewardEl.innerHTML = [
        `<div class="dream-reward-line">${escapeHtml(rewardText || '无')}</div>`,
        `<div class="dream-reward-note">${rewardText ? (cleared ? '奖励已获得（重复挑战不再发放）' : '首次通关时获得以上奖励，且只能获得一次。') : '暂无通关奖励，可随时入梦切磋试炼。'}</div>`
      ].join('');
    }
  }

  const startBtn = $('dreamStartBtn');
  if (startBtn) {
    startBtn.classList.toggle('is-special', isSpecial);
    if (isSpecial) {
      startBtn.textContent = clears > 0 ? `迎 战 第 ${clears + 1} 阶` : '挑 战 特 殊 入 梦';
    } else {
      startBtn.textContent = cleared ? '再 次 入 梦' : '入 梦 挑 战';
    }
    startBtn.disabled = false;
  }
}

/* 入梦挑战：进入战斗（夏扑萤随行参战） */
function startDreamBattle(challengeId) {
  const def = getDreamChallenge(challengeId);
  if (!def || !isDreamChallengeUnlocked(def)) return;
  if (!player.surname) {
    showToast('先踏入江湖再说吧');
    return;
  }
  if (battleActive()) {
    showToast('正在战斗中，先分出胜负吧');
    return;
  }

  capturePreBattleAction();
  cancelFishing();
  stopTraining();
  if (typeof stopPainting === 'function') stopPainting(true);
  stopBattleEngine();
  battleRunning = false;

  player.maxHp = getMaxHp();
  player.hp = player.maxHp;
  const specialClears = def.special ? getDreamSpecialClears(def.id) : 0;
  battle.enemies = sealFighters('enemy', def.buildEnemies(specialClears));
  /* 第二个参数 withCompanion = true：陪伴角色一同入梦参战 */
  battle.allies = buildAllyTeam(null, true);
  battle.over = false;
  battle.logs = [];
  battle.pozhan = 0;
  const dreamNow = typeof getGameClockMs === 'function' ? getGameClockMs() : Date.now();
  battle.lastPozhanAt = dreamNow;
  battle.jiumaiNextAt = dreamNow + JIUMAI_DECAY_MS;
  battle.lastWeirdPoisonAt = dreamNow;
  battle.sparNpcId = '';
  battle.dreamId = def.id;
  battle.storyBattleId = '';
  battle.whiteRobe = null;
  battle.forfeited = false;
  if (typeof initBattleEvents === 'function') initBattleEvents('');
  initBattleStrategy();
  const forfeitBtn = $('battleForfeitBtn');
  if (forfeitBtn) forfeitBtn.textContent = '放 弃 战 斗';
  const pauseBtn = $('battlePauseBtn');
  if (pauseBtn) pauseBtn.textContent = '暂 停 战 斗';

  if (def.special) {
    addLog(`【特殊入梦 · 第 ${specialClears + 1} 阶】${def.name}：${def.tagline || ''}`, 'crit');
  } else {
    addLog(`【入梦】${def.name}：${def.tagline || ''}`, '');
  }
  if (Array.isArray(def.battleLines)) {
    def.battleLines.forEach(l => addLog(`【${l.speaker}】${l.text}`, ''));
  }
  const compIds = typeof getActiveCompanionIds === 'function' ? getActiveCompanionIds() : [BOND_CHAR.id];
  compIds.forEach(cid => {
    const cDef = typeof getBondCharDef === 'function' ? getBondCharDef(cid) : BOND_CHAR;
    if (!cDef) return;
    const line = cid === 'xieXiaoju'
      ? '嘿嘿，这种热闹可少不了我！'
      : `${player.gender === '女' ? '姐姐' : '哥哥'}，我也来！`;
    addLog(`【入梦】${cDef.name}：『${line}』`, '');
  });
  addLog(def.special
    ? `（特殊入梦当前敌方属性 ×${getDreamSpecialAttrMult(specialClears).toFixed(2)}，武功额外 +${getDreamSpecialSkillExtra(specialClears)} 重；胜出即可获得递增奖励。）`
    : '（挑战中的敌人不会因胜负获得修行。）', '');
  renderBattleStructure();
  updateBattleUI();
  mainView = 'village';
  renderMainTab();
  switchTab('battle');
  battleRunning = true;
  startBattleEngine();
}

/* 发放特殊入梦阶段武功奖励（已习得则不重复发放） */
function learnDreamMartialSkill(m) {
  if (!m || !m.id || !Array.isArray(player.skills)) return false;
  if (player.skills.some(s => s && s.id === m.id)) return false;
  player.skills.push({
    id: m.id,
    name: m.name,
    type: m.type,
    level: 1,
    exp: 0,
    jianweizhizhuBase: 0,
    studyMinutes: 0
  });
  return true;
}

/* 入梦胜利结算：普通入梦只发一次；特殊入梦每次发放递增奖励并记录通关次数 */
function handleDreamWin(dreamId) {
  const def = getDreamChallenge(dreamId);
  const state = ensureDreamState();

  if (def && def.special) {
    const clears = getDreamSpecialClears(dreamId);
    const entries = getDreamSpecialRewardEntries(def, clears);
    entries.forEach(r => {
      try { r.apply(); } catch (err) {}
    });
    const nextClears = clears + 1;
    state.specialClears[dreamId] = nextClears;
    state.cleared[dreamId] = Date.now();
    const learnedSkills = [];
    if (Array.isArray(def.specialMilestones)) {
      def.specialMilestones.forEach(m => {
        if (m && nextClears >= m.clearCount && learnDreamMartialSkill(m)) {
          learnedSkills.push(`《${m.name}》`);
        }
      });
    }
    if (learnedSkills.length && typeof renderSkills === 'function') {
      renderSkills();
    }
    const rewardText = entries.map(r => r.label).join('、');
    const skillNote = learnedSkills.length ? `，并习得武功 ${learnedSkills.join('、')}` : '';
    const nextRewardMult = getDreamSpecialRewardMult(nextClears);
    const nextAttrMult = getDreamSpecialAttrMult(nextClears);
    addLog(`【特殊入梦】第 ${nextClears} 次破去「${def.name}」！获得奖励：${rewardText}${skillNote}。下次奖励提升至 ×${formatDreamScaledVal(nextRewardMult)}，敌方属性提升至 ×${nextAttrMult.toFixed(2)}、全武功再 +5 重！`, 'crit');
    addIntel(`你在特殊入梦中第 ${nextClears} 次破去「${def.name}」，获得奖励：${rewardText}${skillNote}。`, 'gold');
    showToast(learnedSkills.length ? `通关「${def.name}」，习得${learnedSkills.join('、')}！` : `特殊入梦「${def.name}」第 ${nextClears} 次通关！`);
  } else if (def && !state.cleared[dreamId]) {
    state.cleared[dreamId] = Date.now();
    (def.rewards || []).forEach(r => {
      try { r.apply(); } catch (err) {}
    });
    const rewardText = getDreamRewardText(def);
    if (rewardText) {
      addLog(`【入梦】破去${def.name}！获得奖励：${rewardText}。`, 'crit');
      addIntel(`你在入梦中破去${def.name}，获得奖励：${rewardText}。`, 'gold');
    } else {
      addLog(`【入梦】破去${def.name}！`, 'crit');
      addIntel(`你在入梦中破去${def.name}。`, 'gold');
    }
    showToast(`入梦挑战「${def.name}」通关！`);
  } else if (def) {
    addLog(`【入梦】${def.name}再破，并无新的所得。`, '');
  }

  player.maxHp = getMaxHp();
  player.hp = Math.min(player.hp, player.maxHp);
  if (typeof updateAttrUI === 'function') updateAttrUI();
  renderDreamPanel();
  if (typeof saveGame === 'function') saveGame();
}

/* 战斗引擎钩子：任意一人行动时，其余同伴分别判定连携进攻
   仅对标记了 chain: true 的挑战生效 */
function dreamChainAttackAfter(actor) {
  if (!battle.dreamId || battle.over) return;
  const def = getDreamChallenge(battle.dreamId);
  if (!def || !def.chain) return;
  if (!actor || actor.side !== 'enemy' || actor.hp <= 0) return;

  const others = (battle.enemies || []).filter(e => e && e.hp > 0 && e !== actor);
  if (!others.length) return;

  const attackers = others.filter(() => Math.random() < DREAM_CHAIN_CHANCE);
  if (!attackers.length) return;

  addLog(`【连携】${actor.name}一动，${attackers.map(a => a.name).join('、')}同时扑上！`, 'win');
  for (const a of attackers) {
    if (battle.over || a.hp <= 0) break;
    doEnemyAttack(a);
    if (!battle.over) checkBattleEnd();
  }
}

(function bindDreamEvents() {
  const listEl = $('dreamList');
  if (listEl) {
    listEl.addEventListener('click', ev => {
      const btn = ev.target.closest('.dream-item');
      if (!btn) return;
      const id = btn.dataset.dreamId;
      if (!id || id === dreamSelectedId) return;
      dreamSelectedId = id;
      renderDreamPanel();
    });
  }
  const startEl = $('dreamStartBtn');
  if (startEl) {
    startEl.addEventListener('click', () => {
      if (!dreamSelectedId) dreamSelectedId = (DREAM_CHALLENGES.find(isDreamChallengeUnlocked) || {}).id || '';
      if (dreamSelectedId) startDreamBattle(dreamSelectedId);
    });
  }
})();
