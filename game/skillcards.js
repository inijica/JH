/* 武功/技艺卡片 UI（从 game.js 拆出，需在 game.js 之前加载） */
function renderUnlockList(unlocks, lv) {
  return unlocks.map(u => {
    const unlocked = lv >= u.level;
    return `<div class="unlock-item ${unlocked ? 'unlocked' : ''}">
      <span class="unlock-lv">${levelToChinese(u.level)}重</span>
      <span class="unlock-desc">${u.desc}</span>
    </div>`;
  }).join('');
}

function skillCardShell(s, bodyRows, unlockHtml) {
  const lv = s.level;
  const need = getSkillExpNeed(lv, s);
  const difficulty = getSkillDifficulty(s);
  const difficultyRate = getSkillDifficultyMultiplier(s);
  const attrLabel = (s && (s.type === '外功' || s.type === '内功')) ? '根骨修炼加成' : '悟性修炼加成';
  return `<div class="skill-card">
    <div class="skill-card-name">${s.name}（${levelToChinese(lv)}重）</div>
    <div class="skill-card-row">升级经验：<b>${typeof fmtExpNum === 'function' ? fmtExpNum(s.exp || 0) : Math.floor(s.exp || 0)} / ${typeof fmtExpNum === 'function' ? fmtExpNum(need) : Math.floor(need)}</b></div>
    <div class="skill-card-row">难度系数：<b>${difficulty.toFixed(2)}</b>　经验需求倍率：<b>×${difficultyRate.toFixed(2)}</b></div>
    <div class="skill-card-row">见微知著：<b>${fmtBondStat(getJwzzTotal(s))}</b>　修炼要求减免：<b>${formatPercent(getJwzzRequirementReduction(s))}</b></div>
    <div class="skill-exp"><div class="skill-exp-fill" style="width:${Math.min(100, (s.exp || 0) / need * 100)}%"></div></div>
    <div class="skill-train-meta">${attrLabel}：${formatPercent(getSkillAttributeBonus(s))}　修炼效率：${formatPercent(getSkillTrainingEfficiency(s))}</div>
    <div class="skill-requirement">修炼要求：${getRequirementDetails(s)}</div>
    ${bodyRows}
    <div class="skill-unlocks">
      <div class="unlock-title">突 破 节 点</div>
      ${unlockHtml}
    </div>
  </div>`;
}

const SKILL_CARD_BUILDERS = {
  zhenshan: (s, lv) => {
    const st = getWangbaStats(lv);
    const zsMult = getPerLayerMult(getMartialSkillById('zhenshan'));
    const perLayerFist = fmtBondStat(3 * zsMult);
    const perLayer = HANSHAN_CON_PER_LAYER * (lv >= 100 ? 2 : 1) * getTotalCon();
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">赵十二传给你的拳法，据说练成以后有震山荡海之威.....怎么听都是他胡诌的。</div>
      <div class="skill-card-row">每一重提升：拳法+${perLayerFist}</div>
      <div class="skill-card-row">伤害次数：<b>${st.hits}</b></div>
      <div class="skill-card-row">伤害倍率：<b>${st.multiplier}</b></div>
      <div class="skill-card-row">【撼山势】：施展后叠加 1 层，上限 <b>${HANSHAN_MAX_LAYERS}</b> 层${lv >= 100 ? '；战斗中每秒自动叠加 1 层' : ''}</div>
      <div class="skill-card-row">每层使震山拳附加 <b>${HANSHAN_CON_PER_LAYER}×体魄</b> 的基础伤害（计入攻防计算）${lv >= 100 ? `，百重翻倍为 <b>${fmtBondStat(HANSHAN_CON_PER_LAYER * 2)}×体魄</b>` : ''}</div>
      <div class="skill-card-row">当前每层附加：<b>${fmtNum(Math.round(perLayer * 100) / 100)}</b>　满层附加：<b>${fmtNum(Math.round(perLayer * HANSHAN_MAX_LAYERS * 10) / 10)}</b></div>`;
    return { rows, unlockHtml: renderUnlockList(WANGBA_UNLOCKS, lv) };
  },

  jiusi: (s, lv) => {
    const st = getJiusiStats(lv);
    const jsMult = getPerLayerMult(getMartialSkillById('jiusi'));
    const perLayerSword = fmtBondStat(3 * jsMult);
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">九思而后动，剑出如思量。一退一进之间，剑意自生。</div>
      <div class="skill-card-row">每一重提升：剑法+${perLayerSword}</div>
      <div class="skill-card-row">伤害次数：<b>${st.hits}</b></div>
      <div class="skill-card-row">伤害倍率：<b>${st.multiplier}</b></div>
      <div class="skill-card-row">当前剑法：<b>${fmtBondStat(getTotalSword())}</b></div>
      <div class="skill-card-row">【思退】：每次使用后叠 1 层，上限 <b>${JIUSI_SITUI_MAX}</b> 层，每层闪避 <b>+${Math.round(JIUSI_SITUI_EVA * 100)}%</b></div>
      <div class="skill-card-row">【思进】：【思退】满 <b>${JIUSI_SITUI_MAX}</b> 层后触发，九思剑法伤害 <b>+45%</b>，反击伤害 <b>+100%</b></div>
      ${lv >= 20 ? `<div class="skill-card-row">【思退·反击】：满 ${JIUSI_SITUI_MAX} 层时，闪避后以九思剑法反击</div>` : ''}
      ${lv >= 100 ? `<div class="skill-card-row">【先手】：进入战斗时立刻使用七次九思剑法</div>` : ''}`;
    return { rows, unlockHtml: renderUnlockList(JIUSI_UNLOCKS, lv) };
  },

  paodingDao: (s, lv) => {
    const st = getPaodingDaoStats(lv);
    const pd = getPaodingLevel();
    const youren = getPaodingDaoYourenPerLayer(lv);
    const pdMult = getPerLayerMult(getMartialSkillById('paodingDao'));
    const perLayerBlade = fmtBondStat(3 * pdMult);
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">烹饪百道，刀工火候间自成刀法。游刃于筋骨之间，不见全牛。</div>
      <div class="skill-card-row">每一重提升：刀法+${perLayerBlade}</div>
      <div class="skill-card-row">伤害次数：<b>${st.hits}</b></div>
      <div class="skill-card-row">伤害倍率：<b>${st.multiplier}</b></div>
      <div class="skill-card-row">当前刀法：<b>${fmtBondStat(getTotalBlade())}</b></div>
      <div class="skill-card-row">【庖丁】：伤害提升 <b>${pd}%</b>，修炼效率提升 <b>${pd}%</b></div>
      <div class="skill-card-row">【游刃】：伤害忽视敌人防御；每次命中叠 1 层，每层每段伤害 <b>+${fmtNum(Math.round(youren * 100) / 100)}</b>（最小 2${lv >= 100 ? '，百重翻倍' : ''}）</div>
      ${getPaodingDaoAccuracyBonus(lv) > 0 ? `<div class="skill-card-row">命中率加成：<b>+${Math.round(getPaodingDaoAccuracyBonus(lv) * 100)}%</b></div>` : ''}`;
    return { rows, unlockHtml: renderUnlockList(PAODINGDAO_UNLOCKS, lv) };
  },

  taiyi: (s, lv) => {
    const st = getTaiyiStats(lv);
    const tyMult = getPerLayerMult(getMartialSkillById('taiyi'));
    const perSword = fmtBondStat(15 * tyMult);
    const perAcc = fmtRate(1 * tyMult);
    const perYiji = fmtBondStat(1 * tyMult);
    const stackPerCast = lv >= 35 ? 3 : 1;
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">青城派伏魔剑阵化繁为简而成的一路剑法，剑出七星连环，后劲绵长。</div>
      <div class="skill-card-row">每一重提升：剑法+${perSword}、命中率+${perAcc}%、一击制敌+${perYiji}</div>
      <div class="skill-card-row">伤害次数：<b>${st.hits}</b>　伤害倍率：<b>${st.multiplier}</b></div>
      <div class="skill-card-row">当前加成：剑法 <b>+${fmtBondStat(getTaiyiSwordBonus(lv))}</b>　命中率 <b>+${fmtRate(getTaiyiAccuracyBonus(lv) * 100)}%</b>　一击制敌 <b>+${fmtBondStat(getTaiyiYijiBonus(lv))}</b></div>
      <div class="skill-card-row">【太乙】：每次施展叠加 <b>${stackPerCast}</b> 层（上限 <b>${TAIYI_MAX_LAYERS}</b> 层），每层命中率 <b>+${Math.round(TAIYI_STACK_ACC * 100)}%</b>、闪避率 <b>+${Math.round(TAIYI_STACK_EVA * 100)}%</b></div>
      ${lv >= 10 ? `<div class="skill-card-row">太乙伏魔剑伤害额外提升：<b>命中率 / 10%</b>（当前 <b>+${fmtRate(getAccuracyRate() * 10)}%</b>）</div>` : ''}
      ${lv >= 25 ? `<div class="skill-card-row">全数命中时：闪避率 <b>+100%</b>，持续至敌人下次攻击结束</div>` : ''}
      ${lv >= 70 ? `<div class="skill-card-row">【太乙剑气】：【太乙】满 ${TAIYI_MAX_LAYERS} 层后施展太乙伏魔剑获得，每次造成剑法伤害额外附加 <b>${Math.floor(lv / 10)}</b> 段 <b>剑法 + 内力/20</b> 点伤害</div>` : ''}`;
    return { rows, unlockHtml: renderUnlockList(TAIYI_UNLOCKS, lv) };
  },

  shanjun: (s, lv) => {
    const st = getShanjunStats(lv);
    const sjMult = getPerLayerMult(getMartialSkillById('shanjun'));
    const perBlade = fmtBondStat(20 * sjMult);
    const perEva = fmtRate(0.6 * sjMult);
    const perAcc = fmtRate(0.6 * sjMult);
    const perYiji = fmtBondStat(0.5 * sjMult);
    const perXushi = fmtBondStat(0.5 * sjMult);
    const yjLv = typeof getYinjianLevel === 'function' ? getYinjianLevel() : 0;
    const stackPct = yjLv >= 35 ? 7 : 5;
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">刀出如虎啸月明，凶威内敛而锋芒暴烈，越战越盛。</div>
      <div class="skill-card-row">每一重提升：刀法+${perBlade}、闪避率+${perEva}%、命中率+${perAcc}%、一击制敌+${perYiji}、虚实莫测+${perXushi}</div>
      <div class="skill-card-row">伤害次数：<b>${st.hits}</b>　伤害倍率：<b>${st.multiplier}</b></div>
      <div class="skill-card-row">当前加成：刀法 <b>+${fmtBondStat(getShanjunBladeBonus(lv))}</b>　命中率 <b>+${fmtRate(getShanjunAccuracyBonus(lv) * 100)}%</b>　闪避率 <b>+${fmtRate(getShanjunEvasionBonus(lv) * 100)}%</b>　一击制敌 <b>+${fmtBondStat(getShanjunYijiBonus(lv))}</b>　虚实莫测 <b>+${fmtBondStat(getShanjunXushiBonus(lv))}</b></div>
      <div class="skill-card-row">【山君】：施展本招式触发一击制敌时叠加 <b>${lv >= 50 ? '1（首次×3）' : '1'}</b> 层（上限 <b>${SHANJUN_MAX_LAYERS}</b> 层），每层提升本招式 <b>${stackPct}%</b> 伤害；满 ${SHANJUN_MAX_LAYERS} 层后一击制敌 <b>+70</b></div>`;
    return { rows, unlockHtml: renderUnlockList(SHANJUN_UNLOCKS, lv) };
  },

  fangtian: (s, lv) => {
    const st = getFangtianStats(lv);
    const ftMult = getPerLayerMult(getMartialSkillById('fangtian'));
    const perChangbing = fmtBondStat(10 * ftMult);
    const perAcc = fmtRate(0.8 * ftMult);
    const perYiji = fmtBondStat(0.6 * ftMult);
    const maxJishi = lv >= 50 ? 9 : 6;
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">画戟纵横，一往无前，专取千军中一点破绽，势成则锋芒难挡。</div>
      <div class="skill-card-row">每一重提升：长兵+${perChangbing}、命中率+${perAcc}%、一击制敌+${perYiji}</div>
      <div class="skill-card-row">伤害次数：<b>${st.hits}</b>　伤害倍率：<b>${st.multiplier}</b></div>
      <div class="skill-card-row">当前加成：长兵 <b>+${fmtBondStat(getFangtianChangbingBonus(lv))}</b>　命中率 <b>+${fmtRate(getFangtianAccuracyBonus(lv) * 100)}%</b>　一击制敌 <b>+${fmtBondStat(getFangtianYijiBonus(lv))}</b></div>
      <div class="skill-card-row">【戟势】：触发一击制敌时叠加 1 层（上限 <b>${maxJishi}</b> 层），每层使本招式伤害 <b>+8%</b>、一击制敌 <b>+5</b>${lv >= 10 ? '、命中率 <b>+3%</b>' : ''}${lv >= 20 ? '；触发一击制敌时额外追击 1 段【画戟穿阵】（0.40 倍率）' : ''}${lv >= 35 ? '；满 6 层时破甲无视目标 30% 减伤' : ''}${lv >= 50 ? '；持有【虎牢金身】触发一击制敌时必定命中且伤害 +25%' : ''}</div>`;
    return { rows, unlockHtml: renderUnlockList(FANGTIAN_UNLOCKS, lv) };
  },

  feishipo: (s, lv) => {
    const st = getFeishipoStats(lv);
    const fsMult = getPerLayerMult(getMartialSkillById('feishipo'));
    const perLayerHidden = fmtBondStat(3 * fsMult);
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">夏扑萤用来打果子的手段，指间石子一弹即出，破空无声。</div>
      <div class="skill-card-row">每一重提升：暗器+${perLayerHidden}</div>
      <div class="skill-card-row">伤害次数：<b>${st.hits}</b></div>
      <div class="skill-card-row">伤害倍率：<b>${st.multiplier}</b></div>
      <div class="skill-card-row">【打穴】：每段命中给敌人叠加 1 层，无上限</div>
      <div class="skill-card-row">每层使目标内力 <b>-${DAXUE_NEILI_DOWN}</b>（最低降至 0）</div>
      <div class="skill-card-row">打穴随时间消退：每秒消退 <b>(1 + 当前内力/100)</b> 层${getFeishipoDaxueSlowdown(lv) > 0 ? `，速度降低 <b>${Math.round(getFeishipoDaxueSlowdown(lv) * 100)}%</b>` : ''}</div>
      <div class="skill-card-row">按当前段数，一次施展最多叠加 <b>${st.hits}</b> 层</div>`;
    return { rows, unlockHtml: renderUnlockList(FEISHIPO_UNLOCKS, lv) };
  },

  qiangshen: (s, lv) => {
    const qsMult = getPerLayerMult(getMartialSkillById('qiangshen'));
    const perLayerCon = fmtBondStat(2 * qsMult);
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">以铁匠锤锻之法熬炼筋骨，一锤一火皆入皮肉。炉火不熄，肉身不坏。</div>
      <div class="skill-card-row">每一重提升：体魄+${perLayerCon}</div>`;
    return { rows, unlockHtml: renderUnlockList(QIANGSHEN_UNLOCKS, lv) };
  },

  hulao: (s, lv) => {
    const hlMult = getPerLayerMult(getMartialSkillById('hulao'));
    const perCon = fmtBondStat(12 * hlMult);
    const perDR = fmtBondStat(10 * hlMult);
    const perEva = fmtRate(0.4 * hlMult);
    const maxTiebi = lv >= 50 ? 9 : 6;
    const rootBonus = getHulaoRootBonus(lv);
    const regenBonus = getHulaoHpRegenBonus(lv);
    const yijiBonus = getHulaoYijiBonus(lv);
    const extraParts = [
      `体魄 <b>+${fmtBondStat(getHulaoConBonus(lv))}</b>${lv >= 50 ? '（五十重总体魄 ×1.12）' : ''}`,
      `固定减伤 <b>+${fmtBondStat(getHulaoDRBonus(lv))}</b>`,
      `闪避率 <b>+${fmtRate(getHulaoEvasionBonus(lv) * 100)}%</b>`
    ];
    if (rootBonus > 0) extraParts.push(`根骨 <b>+${fmtBondStat(rootBonus)}</b>`);
    if (regenBonus > 0) extraParts.push(`气血恢复 <b>+${fmtBondStat(regenBonus)}/秒</b>`);
    if (yijiBonus > 0) extraParts.push(`一击制敌 <b>+${fmtBondStat(yijiBonus)}</b>`);
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">仿虎牢关前独战群雄之势，身如铁壁屹立不倒，守中藏杀。</div>
      <div class="skill-card-row">每一重提升：体魄+${perCon}、固定减伤+${perDR}、闪避率+${perEva}%</div>
      <div class="skill-card-row">当前加成：${extraParts.join('　')}</div>
      <div class="skill-card-row">【铁壁】：开场自带 1 层（上限 <b>${maxTiebi}</b> 层），每受击 3 次或触发一击制敌叠 1 层，每层降低受到的最终伤害 <b>4%</b>${lv >= 10 ? '；【铁壁】≥3 层时一击制敌 <b>+15</b>' : ''}${lv >= 20 ? (lv >= 50 ? '；触发一击制敌直接凝成【虎牢金身】（下次受击最终伤害 -35%）' : '；触发一击制敌且【铁壁】≥2 层时消耗 2 层化作【虎牢金身】（下次受击最终伤害 -35%）') : ''}${lv >= 35 ? '；持有【铁壁】受击时反叠 1 层【戟势】' : ''}</div>`;
    return { rows, unlockHtml: renderUnlockList(HULAO_UNLOCKS, lv) };
  },

  huomai: (s, lv) => {
    const rowRate = (v) => (v >= 0.1 ? fmtRate(v) : v.toFixed(4).replace(/0+$/, '').replace(/\.$/, ''));
    const layers = 5;
    const hmMult = getPerLayerMult(getMartialSkillById('huomai'));
    const hmPerLevelRate = HUOMAI_RATE_PER_LEVEL * hmMult;
    const perLevelMed = 5 * hmMult;
    const perFiveRoot = 1 * hmMult;
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">以针理脉，以脉养气。血行无碍，气自生焉。</div>
      <div class="skill-card-row">每一重提升：内力增速 <b>+${rowRate(hmPerLevelRate)}/分钟</b>、医术 <b>+${fmtBondStat(perLevelMed)}</b></div>
      <div class="skill-card-row">每五重提升：根骨 <b>+${fmtBondStat(perFiveRoot)}</b></div>
      <div class="skill-card-row">当前内力增速：<b>${rowRate(getHuomaiRatePerMin(lv))}/分钟</b>　当前医术：<b>${fmtBondStat(getTotalMedicine())}</b></div>
      <div class="skill-card-row">活脉：<b>${lv >= layers ? `战斗中每 ${getHuomaiLayerInterval(lv)} 秒一层，每层每秒恢复 ${fmtBondStat(getHuomaiRegenPerLayer(lv))} 气血` : `五重解锁`}</b>${lv >= 50 ? `<br>每层行动速度 <b>+${fmtBondStat(getHuomaiSpeedPerLayer(lv))}</b>` : ''}</div>`;
    return { rows, unlockHtml: renderUnlockList(HUOMAI_UNLOCKS, lv) };
  },

  tanafa: (s, lv) => {
    const dbl = TANAFA_RATE_DOUBLE_LEVEL;
    const rowRate = (v) => (v >= 0.1 ? fmtRate(v) : v.toFixed(4).replace(/0+$/, '').replace(/\.$/, ''));
    const tfMult = getPerLayerMult(getMartialSkillById('tanafa'));
    const perLevel = TANAFA_RATE_PER_LEVEL * tfMult;
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">依淬火之机调理呼吸，一呼一吸间如冷水入炉。日久天长，内力自生。</div>
      <div class="skill-card-row">每一重提升：内力增速 <b>+${rowRate(perLevel)}/分钟</b>（${dbl} 重起翻倍）</div>
      <div class="skill-card-row">定力内力速度加成：<b>${formatPercent(getNeiLiSpeedMultiplier() - 1)}</b></div>
      <div class="skill-card-row">当前内力增速：<b>${rowRate(getTanafaRatePerMin())}/分钟</b></div>`;
    return { rows, unlockHtml: renderUnlockList(TANAFA_UNLOCKS, lv) };
  },

  yuxu: (s, lv) => {
    const rowRate = (v) => (v >= 0.1 ? fmtRate(v) : v.toFixed(4).replace(/0+$/, '').replace(/\.$/, ''));
    const yxMult = getPerLayerMult(getMartialSkillById('yuxu'));
    const perCon = fmtBondStat(20 * yxMult);
    const perRate = YUXU_RATE_PER_LEVEL * yxMult;
    const perXiejin = fmtBondStat(1 * yxMult);
    const perMian = fmtBondStat(1 * yxMult);
    const shieldAmt = getYuxuShieldAmount(getTotalNeiLi(), lv);
    const recoilAmt = getYuxuRecoilAmount(getTotalNeiLi(), lv);
    const drAmt = getTotalNeiLi() * getTotalRoot() / 500;
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">青城镇派内功心法，气清如玉虚云表，守御如山岳难撼。</div>
      <div class="skill-card-row">每一重提升：体魄 <b>+${perCon}</b>、内力增速 <b>+${rowRate(perRate)}/分钟</b>、卸劲归元 <b>+${perXiejin}</b>、延绵不绝 <b>+${perMian}</b></div>
      <div class="skill-card-row">当前内力增速：<b>${rowRate(getYuxuRatePerMin(lv))}/分钟</b>　体魄加成：<b>+${fmtBondStat(getYuxuConBonus(lv))}</b></div>
      <div class="skill-card-row">当前加成：卸劲归元 <b>+${fmtBondStat(getYuxuXiejinBonus(lv))}</b>　延绵不绝 <b>+${fmtBondStat(getYuxuMianmianBonus(lv))}</b></div>
      ${lv >= 10 ? `<div class="skill-card-row">【先天罡气】：开场护盾 <b>${fmtNum(Math.round(shieldAmt))}</b> 点，护盾存在时减伤 <b>+${fmtNum(Math.round(drAmt))}</b></div>` : ''}
      ${lv >= 30 ? `<div class="skill-card-row">反震伤害：<b>${fmtNum(Math.round(recoilAmt))}</b> 点（会被敌人内力抵扣，无视其他减伤）</div>` : ''}`;
    return { rows, unlockHtml: renderUnlockList(YUXU_UNLOCKS, lv) };
  },

  yinjian: (s, lv) => {
    const rowRate = (v) => (v >= 0.1 ? fmtRate(v) : v.toFixed(4).replace(/0+$/, '').replace(/\.$/, ''));
    const yjMult = getPerLayerMult(getMartialSkillById('yinjian'));
    const perCon = fmtBondStat(20 * yjMult);
    const perRate = YINJIAN_RATE_PER_LEVEL * yjMult;
    const perMian = fmtBondStat(1 * yjMult);
    const perYiji = fmtBondStat(0.5 * yjMult);
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">汲溪涧清流之意入内息，吐纳沉浑绵长，最善助长刀势。</div>
      <div class="skill-card-row">每一重提升：体魄 <b>+${perCon}</b>、内力增速 <b>+${rowRate(perRate)}/分钟</b>、延绵不绝 <b>+${perMian}</b>、一击制敌 <b>+${perYiji}</b></div>
      <div class="skill-card-row">当前内力增速：<b>${rowRate(getYinjianRatePerMin(lv))}/分钟</b>　体魄加成：<b>+${fmtBondStat(getYinjianConBonus(lv))}</b></div>
      <div class="skill-card-row">当前加成：延绵不绝 <b>+${fmtBondStat(getYinjianMianmianBonus(lv))}</b>　一击制敌 <b>+${fmtBondStat(getYinjianYijiBonus(lv))}</b>${getYinjianNeiLiBonus(lv) > 0 ? `　内力 <b>+${fmtBondStat(getYinjianNeiLiBonus(lv))}</b>` : ''}</div>`;
    return { rows, unlockHtml: renderUnlockList(YINJIAN_UNLOCKS, lv) };
  },

  feijiang: (s, lv) => {
    const rowRate = (v) => (v >= 0.1 ? fmtRate(v) : v.toFixed(4).replace(/0+$/, '').replace(/\.$/, ''));
    const fjMult = getPerLayerMult(getMartialSkillById('feijiang'));
    const perCon = fmtBondStat(10 * fjMult);
    const perRate = FEIJIANG_RATE_PER_LEVEL * fjMult;
    const perMian = fmtBondStat(0.6 * fjMult);
    const perYiji = fmtBondStat(0.5 * fjMult);
    const neiBonus = getFeijiangNeiLiBonus(lv);
    const rootBonus = getFeijiangRootBonus(lv);
    const xiejinBonus = getFeijiangXiejinBonus(lv);
    const drBonus = getFeijiangDRBonus(lv);
    const extraParts = [
      `延绵不绝 <b>+${fmtBondStat(getFeijiangMianmianBonus(lv))}</b>`,
      `一击制敌 <b>+${fmtBondStat(getFeijiangYijiBonus(lv))}</b>`
    ];
    if (neiBonus > 0) extraParts.push(`内力 <b>+${fmtBondStat(neiBonus)}</b>`);
    if (rootBonus > 0) extraParts.push(`根骨 <b>+${fmtBondStat(rootBonus)}</b>`);
    if (xiejinBonus > 0) extraParts.push(`卸劲归元 <b>+${fmtBondStat(xiejinBonus)}</b>`);
    if (drBonus > 0) extraParts.push(`固定减伤 <b>+${fmtBondStat(drBonus)}</b>`);
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">沙场飞将行军吐纳法门，气沉丹田而势如惊雷，以战养战，愈斗愈烈。</div>
      <div class="skill-card-row">每一重提升：体魄 <b>+${perCon}</b>、内力增速 <b>+${rowRate(perRate)}/分钟</b>、延绵不绝 <b>+${perMian}</b>、一击制敌 <b>+${perYiji}</b></div>
      <div class="skill-card-row">当前内力增速：<b>${rowRate(getFeijiangRatePerMin(lv))}/分钟</b>　体魄加成：<b>+${fmtBondStat(getFeijiangConBonus(lv))}</b></div>
      <div class="skill-card-row">当前加成：${extraParts.join('　')}</div>
      <div class="skill-card-row">【战息】：开场自带 1 层【戟势】；触发一击制敌时回复造成伤害的 <b>${lv >= 35 ? '18%' : '12%'}</b> 气血${lv >= 10 ? '，并令行动条前进 <b>10%</b>' : ''}${lv >= 20 ? '；每层【戟势】额外提供延绵不绝 <b>+3</b>、卸劲归元 <b>+3</b>' : ''}${lv >= 35 ? '，并强化【铁壁】每层减伤效果 <b>+5%</b>' : ''}${lv >= 50 ? '；满 6 层【戟势】出手附带【飞将余劲】震伤' : ''}</div>`;
    return { rows, unlockHtml: renderUnlockList(FEIJIANG_UNLOCKS, lv) };
  },

  qingyuan: (s, lv) => {
    const qyMult = getPerLayerMult(getMartialSkillById('qingyuan'));
    const perSpd = 0.02 * qyMult;
    const perAcc = 0.0075 * qyMult;
    const perEva = 0.01 * qyMult;
    const acc = lv * perAcc;
    const eva = lv * perEva + (lv >= 25 ? 0.1 : 0);
    const spd = lv * perSpd + getQingyuanSpeedBonus(lv);
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">青者天之远色，鸢者风之捷影。举步不沾尘，回身已过数丈——非身轻也，乃心先至耳。</div>
      <div class="skill-card-row">每一重提升：行动速度 +${fmtRate(perSpd)}、命中率 +${fmtRate(perAcc * 100)}%、闪避率 +${fmtRate(perEva * 100)}%</div>
      <div class="skill-card-row">当前加成：行动速度 <b>+${fmtRate(spd)}</b>　命中率 <b>+${fmtRate(acc * 100)}%</b>　闪避率 <b>+${fmtRate(eva * 100)}%</b></div>`;
    return { rows, unlockHtml: renderUnlockList(QINGYUAN_UNLOCKS, lv) };
  },

  lingxu: (s, lv) => {
    const lxMult = getPerLayerMult(getMartialSkillById('lingxu'));
    const perSpd = 0.07 * lxMult;
    const perAcc = 0.03 * lxMult;
    const perEva = 0.025 * lxMult;
    const perXushi = 1 * lxMult;
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">青城派独门轻功，步履踏风而起，身形如飘然乘云，令人捉摸不定。</div>
      <div class="skill-card-row">每一重提升：行动速度 +${fmtRate(perSpd)}、命中率 +${fmtRate(perAcc * 100)}%、闪避率 +${fmtRate(perEva * 100)}%、虚实莫测 +${fmtBondStat(perXushi)}</div>
      <div class="skill-card-row">当前加成：行动速度 <b>+${fmtRate(getLingxuSpeedBonus(lv))}</b>　命中率 <b>+${fmtRate(getLingxuAccuracyBonus(lv) * 100)}%</b>　闪避率 <b>+${fmtRate(getLingxuEvasionBonus(lv) * 100)}%</b>　虚实莫测 <b>+${fmtBondStat(getLingxuXushiBonus(lv))}</b></div>
      ${lv >= 30 ? `<div class="skill-card-row">【冯虚御风】：闪避成功叠 1 层（上限 ${FENGXU_MAX_LAYERS} 层），每层闪避率 +10%、每秒恢复 1% 最大气血</div>` : ''}
      ${lv >= 70 ? `<div class="skill-card-row">【凌虚】：必定闪避敌人的第一次攻击（无视攻击段数）${lv >= 100 ? '，破除后每 10 秒重新凝结' : ''}</div>` : ''}`;
    return { rows, unlockHtml: renderUnlockList(LINGXU_UNLOCKS, lv) };
  },

  xiaozui: (s, lv) => {
    const xzMult = getPerLayerMult(getMartialSkillById('xiaozui'));
    const perSpd = 0.09 * xzMult;
    const perAcc = 0.02 * xzMult;
    const perEva = 0.02 * xzMult;
    const perMian = 0.5 * xzMult;
    const perXushi = 0.5 * xzMult;
    const rows = `
      <div class="skill-card-row">类型：<b>${s.type}</b></div>
      <div class="skill-card-intro">踏九溪而行，步意微醺却灵巧难测，最宜借闪转之势蓄养刀威。</div>
      <div class="skill-card-row">每一重提升：行动速度 +${fmtRate(perSpd)}、命中率 +${fmtRate(perAcc * 100)}%、闪避率 +${fmtRate(perEva * 100)}%、延绵不绝 +${fmtBondStat(perMian)}、虚实莫测 +${fmtBondStat(perXushi)}</div>
      <div class="skill-card-row">当前加成：行动速度 <b>+${fmtRate(getXiaozuiSpeedBonus(lv))}</b>　命中率 <b>+${fmtRate(getXiaozuiAccuracyBonus(lv) * 100)}%</b>　闪避率 <b>+${fmtRate(getXiaozuiEvasionBonus(lv) * 100)}%</b>　延绵不绝 <b>+${fmtBondStat(getXiaozuiMianmianBonus(lv))}</b>　虚实莫测 <b>+${fmtBondStat(getXiaozuiXushiBonus(lv))}</b></div>`;
    return { rows, unlockHtml: renderUnlockList(XIAOZUI_UNLOCKS, lv) };
  }
};

function generateCard(s) {
  const builder = SKILL_CARD_BUILDERS[s.id];
  if (!builder) return '';
  const { rows, unlockHtml } = builder(s, s.level);
  return skillCardShell(s, rows, unlockHtml);
}

function renderSkills() {
  updateSkillStudyBtn();
  const categories = { '招式': [], '轻功': [], '外功': [], '内功': [] };

  for (const cat of SKILL_TYPES) {
    const select = $(`train-select-${cat}`);
    if (!select) continue;
    const eligible = player.skills.filter(s => skillMatchesCategory(s, cat));
    const selected = player.trainingSelections?.[cat] || '';
    select.innerHTML = '<option value="">未选择</option>' +
      eligible.map(sk => `<option value="${sk.id}">${sk.name}（${sk.level}重）</option>`).join('');
    select.value = eligible.some(sk => sk.id === selected) ? selected : '';
    select.onchange = () => {
      if (!player.trainingSelections) player.trainingSelections = {};
      player.trainingSelections[cat] = select.value;
      if (player.trainingActivity && TRAINING_ACTIVITY[player.trainingActivity] &&
          TRAINING_ACTIVITY[player.trainingActivity].cat === cat) {
        player.trainingLastTick = Date.now();
      }
      saveGame();
      updateTrainingUI();
      renderSkills();
    };
  }

  player.skills.forEach(s => {
    if (s.type === '招式' || s.type === '拳法' || s.type === '剑法' || s.type === '刀法' || s.type === '长兵' || s.type === '奇门' || s.type === '暗器') {
      categories['招式'].push(s);
    } else if (s.type === '轻功') {
      categories['轻功'].push(s);
    } else if (s.type === '外功') {
      categories['外功'].push(s);
    } else if (s.type === '内功') {
      categories['内功'].push(s);
    }
  });

  /* 每类只显示当前修炼的那一门，避免界面啰嗦 */
  for (const cat of ['招式', '轻功', '外功', '内功']) {
    const el = $(`skill-col-${cat}`);
    if (!el) continue;
    const sel = (player.trainingSelections || {})[cat] || '';
    const cur = categories[cat].find(s => s.id === sel) || null;
    el.innerHTML = cur
      ? generateCard(cur)
      : `<div class="skill-card-empty">尚未选择当前修炼的${cat}<br><span>请在上方下拉框中选择</span></div>`;
  }
  renderCombatTechniques();
}

function buildJinzhenTechniqueCard() {
  if (!getJinzhenTechnique()) return '';
  return `<div class="skill-card">
    <div class="skill-card-name">金针渡穴</div>
    <div class="skill-card-intro">赵大夫倾囊相授的毕生针法。取金针疏通经络，可在危急时为自己或同伴续上一口气。</div>
    <div class="skill-card-row">类型：<b>特技</b></div>
    <div class="skill-card-row">效果：为自己或同伴恢复医术×5 点气血，随后停止行动 3 秒</div>
    <div class="skill-card-row">限制：<b>每场战斗最多使用一次</b></div>
  </div>`;
}

function renderCombatTechniques() {
  const el = $('skillCombatTechPanel');
  if (!el) return;
  const html = buildJinzhenTechniqueCard();
  el.innerHTML = html || '<div class="tech-empty">尚未习得任何特技</div>';
}

/* 钻研入口仅在领悟《玄览通微》后显示 */
function updateSkillStudyBtn() {
  const btn = $('skillStudyBtn');
  if (!btn) return;
  btn.style.display = storyFlags.xuanlanLearned ? '' : 'none';
}

const STUDY_TYPE_ORDER = ['拳法', '剑法', '刀法', '长兵', '奇门', '暗器'];
const STUDY_GROUP_TYPES = SKILL_TYPES;

function getStudySkillTypeOrder(skill) {
  if (!skill) return 999;
  const idx = STUDY_TYPE_ORDER.indexOf(skill.type);
  /* 震山拳的 type 是笼统的“招式”，归在拳法之前 */
  return idx >= 0 ? idx : 0;
}

function buildStudyRow(s) {
  const active = s.id === player.studyTargetId;
  return `<button type="button" class="study-row${active ? ' active' : ''}" data-skill-id="${s.id}">
    <span class="study-name">${s.name}</span>
    <span class="study-lv">${levelToChinese(s.level)}重</span>
    <span class="study-jwzz">见微知著 ${fmtBondStat(getJwzzTotal(s))}</span>
    <span class="study-diff">原始难度 ${getOriginalDifficulty(s).toFixed(2)}</span>
  </button>`;
}

function renderStudyList() {
  const el = $('studyList');
  if (!el) return;
  const groups = {};
  (player.skills || []).forEach(s => {
    if (!s || !s.id) return;
    let group = null;
    for (const type of STUDY_GROUP_TYPES) {
      if (skillMatchesCategory(s, type)) { group = type; break; }
    }
    if (!group) return;
    if (!groups[group]) groups[group] = [];
    groups[group].push(s);
  });
  STUDY_GROUP_TYPES.forEach(type => {
    if (groups[type] && type === '招式') {
      groups[type].sort((a, b) => getStudySkillTypeOrder(a) - getStudySkillTypeOrder(b));
    }
  });
  el.innerHTML = STUDY_GROUP_TYPES.map(type => {
    const list = groups[type];
    if (!list || !list.length) return '';
    return `<div class="study-group">
      <div class="study-group-title">${type}</div>
      ${list.map(buildStudyRow).join('')}
    </div>`;
  }).join('') || '<div class="tech-empty">尚未掌握任何武功</div>';
}

function openStudy() {
  if (!storyFlags.xuanlanLearned) return;
  renderStudyList();
  const ov = $('studyOverlay');
  if (ov) ov.classList.add('show');
}

function closeStudy() {
  const ov = $('studyOverlay');
  if (ov) ov.classList.remove('show');
}

function selectStudyTarget(skillId) {
  if (!storyFlags.xuanlanLearned || typeof skillId !== 'string' || !skillId) return;
  const skill = (player.skills || []).find(s => s && s.id === skillId);
  if (!skill) return;
  player.studyTargetId = skillId;
  saveGame();
  closeStudy();
  showToast(`开始钻研【${skill.name}】`);
  renderSkills();
}

function buildFishingTechniqueCard() {
  const skill = getFishingTechnique();
  if (!skill) return '';
  const lv = Math.max(0, Number(skill.level) || 0);
  const need = getFishingExpNeed(lv);
  const dblChance = typeof getFishingDoubleChance === 'function'
    ? getFishingDoubleChance(lv)
    : (lv >= 50 ? Math.min(1, Math.max(0, lv - 20) / 100) : 0);
  const unlocks = [
    { level: 5,   desc: '钓鱼品质固定 +10' },
    { level: 10,  desc: '定力 +2，钓鱼品质提升 10%' },
    { level: 20,  desc: '钓鱼品质固定 +35' },
    { level: 30,  desc: '定力 +20，钓鱼品质再次提升 20%，钓鱼时间 -1s' },
    { level: 50,  desc: '每次钓鱼有 [渔者等级-20]% 概率双倍产出，钓鱼时间 -2s' },
    { level: 70,  desc: '定力 +50，钓鱼品质再次提升 50%' },
    { level: 100, desc: '可以在钓鱼过程中进行别的行动，但是会降低 60% 的钓鱼读条速度（减算）' },
    { level: 125, desc: '获得特质【沉渊】：敌人行动速度减少，减少值相当于渔者等级/30' }
  ];
  const unlockHtml = unlocks.map(u => `<div class="unlock-item ${lv >= u.level ? 'unlocked' : ''}"><span class="unlock-lv">Lv.${u.level}</span><span class="unlock-desc">${u.desc}</span></div>`).join('');
  const expStr = typeof fmtExpRound === 'function' ? fmtExpRound(skill.exp || 0) : Math.round(skill.exp || 0);
  const needStr = typeof fmtExpRound === 'function' ? fmtExpRound(need) : Math.round(need);
  return `<div class="skill-card">
    <div class="skill-card-name">渔者（Lv.${lv}）</div>
    <div class="skill-card-row">升级经验：<b>${expStr} / ${needStr}</b></div>
    <div class="skill-exp"><div class="skill-exp-fill" style="width:${Math.min(100, (skill.exp || 0) / need * 100)}%"></div></div>
    <div class="skill-train-meta">每级提升：钓鱼品质提升，钓鱼时间缩短　每2级定力 +1</div>
    <div class="skill-card-row">定力修炼加成：<b>${formatPercent(getFishingExpMultiplier())}</b></div>
    <div class="skill-card-row">当前双倍产出概率：<b>${formatPercent(dblChance)}</b></div>
    <div class="skill-card-row">当前钓鱼时间：<b>${(getFishingDuration()/1000).toFixed(2)} 秒</b></div>
    <div class="skill-unlocks"><div class="unlock-title">突 破 节 点</div>${unlockHtml}</div>
  </div>`;
}

function buildPaodingTechniqueCard() {
  const skill = getPaodingTechnique();
  if (!skill) return '';
  const lv = Math.max(0, Number(skill.level) || 0);
  const need = getPaodingExpNeed(lv);
  const unlocks = [
    { level: 5,   desc: '烹饪品质固定 +10' },
    { level: 10,  desc: '烹饪品质 +5%，刀法 +5' },
    { level: 25,  desc: '悟性 +10，刀法 +35，烹饪品质固定 +30' },
    { level: 50,  desc: '悟性 +25，刀法 +100，烹饪品质 +20%，每次烹饪有 [庖丁等级-20]% 概率双倍产出' },
    { level: 75,  desc: '烹饪品质固定 +100，烹饪品质 +35%' },
    { level: 100, desc: '获得特质【解牛】：战斗中每 2 秒给敌人叠加一层破绽，敌人每次受到伤害时消耗一层，造成（庖丁等级 × 体魄 / 10）的固定伤害' }
  ];
  const unlockHtml = unlocks.map(u => `<div class="unlock-item ${lv >= u.level ? 'unlocked' : ''}"><span class="unlock-lv">Lv.${u.level}</span><span class="unlock-desc">${u.desc}</span></div>`).join('');
  const expStr = typeof fmtExpRound === 'function' ? fmtExpRound(skill.exp || 0) : Math.round(skill.exp || 0);
  const needStr = typeof fmtExpRound === 'function' ? fmtExpRound(need) : Math.round(need);
  return `<div class="skill-card">
    <div class="skill-card-name">庖丁（Lv.${lv}）</div>
    <div class="skill-card-row">升级经验：<b>${expStr} / ${needStr}</b></div>
    <div class="skill-exp"><div class="skill-exp-fill" style="width:${Math.min(100, (skill.exp || 0) / need * 100)}%"></div></div>
    <div class="skill-train-meta">每级提升：刀法 +1，烹饪品质提升　每2级悟性 +1</div>
    <div class="skill-card-row">悟性修炼加成：<b>${formatPercent(getPaodingExpMultiplier())}</b></div>
    <div class="skill-card-row">当前双倍产出概率：<b>${formatPercent(getPaodingDoubleChance())}</b></div>
    <div class="skill-unlocks"><div class="unlock-title">突 破 节 点</div>${unlockHtml}</div>
  </div>`;
}

function buildFarmerTechniqueCard() {
  if (typeof getFarmerTechnique !== 'function') return '';
  const skill = getFarmerTechnique();
  if (!skill) return '';
  const lv = Math.max(0, Number(skill.level) || 0);
  const need = getFarmerExpNeed(lv);
  const unlocks = [
    { level: 10,  desc: '基础收获时间 -30s，收获品质 +10%' },
    { level: 25,  desc: '根骨 +15，收获品质 +20%' },
    { level: 50,  desc: '基础收获时间 -90s，收获品质 +30%，每次收获有 [农夫等级-20]% 概率双倍产出' },
    { level: 80,  desc: '根骨 +50，收获品质 +40%' },
    { level: 100, desc: '根骨 +100，收获品质 +50%' },
    { level: 125, desc: '获得特质【勤耕不辍】：见微知著获取速度提升 [10+农夫等级/5]%' }
  ];
  const unlockHtml = unlocks.map(u => `<div class="unlock-item ${lv >= u.level ? 'unlocked' : ''}"><span class="unlock-lv">Lv.${u.level}</span><span class="unlock-desc">${u.desc}</span></div>`).join('');
  const durSec = getFarmerDurationMs(lv) / 1000;
  const durLabel = typeof fmtDurationCN === 'function'
    ? `${fmtDurationCN(Math.round(durSec))}（${durSec.toFixed(1).replace(/\.0$/, '')} 秒）`
    : `${durSec.toFixed(1).replace(/\.0$/, '')} 秒`;
  const expStr = typeof fmtExpRound === 'function' ? fmtExpRound(skill.exp || 0) : Math.round(skill.exp || 0);
  const needStr = typeof fmtExpRound === 'function' ? fmtExpRound(need) : Math.round(need);
  return `<div class="skill-card">
    <div class="skill-card-name">农夫（Lv.${lv}）</div>
    <div class="skill-card-row">升级经验：<b>${expStr} / ${needStr}</b></div>
    <div class="skill-exp"><div class="skill-exp-fill" style="width:${Math.min(100, (skill.exp || 0) / need * 100)}%"></div></div>
    <div class="skill-train-meta">每级提升：收获品质提升，收获速度 +2%，收获时间减少　每2级根骨 +1</div>
    <div class="skill-card-row">根骨修炼加成：<b>${formatPercent(getFarmerExpMultiplier())}</b></div>
    <div class="skill-card-row">当前双倍产出概率：<b>${formatPercent(getFarmerDoubleChance(lv))}</b></div>
    <div class="skill-card-row">当前收获时间：<b>${durLabel}</b></div>
    ${lv >= 125 ? `<div class="skill-card-row">【勤耕不辍】：见微知著获取速度 <b>+${fmtBondStat(getFarmerQinGengBonus(lv))}%</b></div>` : ''}
    <div class="skill-unlocks"><div class="unlock-title">突 破 节 点</div>${unlockHtml}</div>
  </div>`;
}

function buildDanshengTechniqueCard() {
  if (typeof getDanshengTechnique !== 'function') return '';
  const skill = getDanshengTechnique();
  if (!skill) return '';
  const lv = Math.max(0, Number(skill.level) || 0);
  const need = getDanshengExpNeed(lv);
  const unlocks = [
    { level: 10,  desc: '悟性 +5，定力 +5，技艺升级经验需求减少 10%，神宁气静 +5' },
    { level: 25,  desc: '悟性 +15，技艺经验获取提升 20%，技艺升级经验需求减少 10%，神宁气静 +5' },
    { level: 50,  desc: '定力 +20，技艺经验获取提升 30%，技艺升级经验需求减少 20%，神宁气静 +10，可以同时选择两个陪伴角色' },
    { level: 100, desc: '悟性 +25，定力 +25，技艺经验获取提升 50%，技艺升级经验需求减少 30%，神宁气静 +20' },
    { level: 120, desc: '可以同时选择三个陪伴角色' }
  ];
  const unlockHtml = unlocks.map(u => `<div class="unlock-item ${lv >= u.level ? 'unlocked' : ''}"><span class="unlock-lv">Lv.${u.level}</span><span class="unlock-desc">${u.desc}</span></div>`).join('');
  const expStr = typeof fmtExpRound === 'function' ? fmtExpRound(skill.exp || 0) : Math.round(skill.exp || 0);
  const needStr = typeof fmtExpRound === 'function' ? fmtExpRound(need) : Math.round(need);
  const techMult = typeof getDanshengTechExpMult === 'function' ? getDanshengTechExpMult(lv) : 1;
  const durSec = typeof getPaintingDurationMs === 'function' ? getPaintingDurationMs(lv) / 1000 : 900;
  const durLabel = typeof fmtDurationCN === 'function'
    ? `${fmtDurationCN(Math.round(durSec))}`
    : `${Math.round(durSec)} 秒`;
  const paintCfgLabel = typeof getPaintingConfigSummary === 'function'
    ? getPaintingConfigSummary()
    : '尚未选定绘画对象 · 点击配置';
  const drawnCount = typeof getPaintingsDrawnCount === 'function' ? getPaintingsDrawnCount() : 0;
  const paintExpPerSec = typeof getPaintingExpPerSec === 'function' ? getPaintingExpPerSec() : 0;
  const paintExpStr = typeof fmtExpNum === 'function' ? fmtExpNum(paintExpPerSec, true) : paintExpPerSec.toFixed(2);
  return `<div class="skill-card">
    <div class="skill-card-name">丹生（Lv.${lv}）</div>
    <div class="skill-card-row">升级经验：<b>${expStr} / ${needStr}</b></div>
    <div class="skill-exp"><div class="skill-exp-fill" style="width:${Math.min(100, (skill.exp || 0) / need * 100)}%"></div></div>
    <div class="skill-train-meta">每级提升：技艺经验获取 +2.5%（独立乘区），绘画速度 +1%　每2级悟性 +1</div>
    <div class="skill-card-row">悟性修炼加成：<b>${formatPercent(getDanshengExpMultiplier())}</b></div>
    <div class="skill-card-row">当前技艺经验独立倍率：<b>×${techMult.toFixed(2)}</b>　经验需求减免：<b>-${Math.round(getDanshengExpNeedReduction(lv) * 100)}%</b></div>
    <div class="skill-card-row">当前绘画速度：<b>${100 + lv}%</b>（单幅耗时约 ${durLabel}）</div>
    <div class="skill-card-row">绘画经验获取：<b>${paintExpStr} / 秒</b>　累计完成画作：<b>${drawnCount} 幅</b></div>
    <button type="button" class="dansheng-paint-box" id="danshengPaintConfigBox" onclick="openPaintingConfigModal()">
      <span class="dansheng-paint-box-title">绘 画 设 定</span>
      <span class="dansheng-paint-box-val">${escapeHtml(paintCfgLabel)}</span>
    </button>
    <div class="skill-unlocks"><div class="unlock-title">突 破 节 点</div>${unlockHtml}</div>
  </div>`;
}

let techniquePageStart = 0;
const TECHNIQUE_MAX_VISIBLE = 4;

function shiftTechniquePage(delta) {
  techniquePageStart += Number(delta) || 0;
  renderTechniques();
}

function renderTechniques() {
  const el = $('technique-list');
  if (!el) return;
  const cards = [
    buildFishingTechniqueCard(),
    buildPaodingTechniqueCard(),
    buildFarmerTechniqueCard(),
    buildDanshengTechniqueCard()
  ].filter(Boolean);

  const navEl = $('techniqueNav');
  if (!cards.length) {
    techniquePageStart = 0;
    if (navEl) navEl.style.display = 'none';
    el.classList.remove('tech-single');
    el.style.removeProperty('--tech-cols');
    el.innerHTML = '<div class="tech-empty">尚未习得任何技艺</div>';
    return;
  }

  const maxStart = Math.max(0, cards.length - TECHNIQUE_MAX_VISIBLE);
  if (techniquePageStart < 0) techniquePageStart = 0;
  if (techniquePageStart > maxStart) techniquePageStart = maxStart;

  const visible = cards.slice(techniquePageStart, techniquePageStart + TECHNIQUE_MAX_VISIBLE);
  el.style.setProperty('--tech-cols', String(Math.max(1, visible.length)));
  el.classList.toggle('tech-single', visible.length === 1);
  el.innerHTML = visible.join('');

  if (navEl) {
    if (cards.length > TECHNIQUE_MAX_VISIBLE) {
      navEl.style.display = 'flex';
      const prevBtn = $('techniquePrevBtn');
      const nextBtn = $('techniqueNextBtn');
      const infoEl = $('techniquePageInfo');
      if (prevBtn) prevBtn.disabled = techniquePageStart <= 0;
      if (nextBtn) nextBtn.disabled = techniquePageStart >= maxStart;
      if (infoEl) {
        infoEl.textContent = `显示第 ${techniquePageStart + 1} - ${techniquePageStart + visible.length} 项（共 ${cards.length} 项）`;
      }
    } else {
      navEl.style.display = 'none';
    }
  }
}
