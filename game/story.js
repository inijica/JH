/* 剧情对话数据（从 game.js 拆出，需在 game.js 之前加载；引用 player 等需在运行时求值的全局变量） */
window.DIALOG_TREE = {
  start: {
    speaker: '夏 扑 萤',
    text: () => `“${callName()}！${callName()}！我想吃烤鱼！”`,
    options: [
      { label: '好', next: 'goodEnd' },
      { label: '不行', next: 'refuse1' },
      { label: '吃吃吃，就知道吃，你是猪吗', next: 'pigReact' }
    ]
  },
  goodEnd: {
    speaker: '夏 扑 萤',
    unlockFishing: true,
    text: () => `“耶！${callName()}最好啦！”\n她兴高采烈地跳起来，仿佛得到了天大的好处一般。\n烤鱼也吃了好几次，但只要和你一起，她总是吃不腻的。\n（解锁：溪边垂钓）`,
    options: []
  },
  refuse1: {
    speaker: '夏 扑 萤',
    text: () => `“.......”\n她的表情一下子蔫了下来，像是霜打的茄子。\n那双黑不溜秋的眸子，直愣愣地盯着你。\n“不行吗？真的不行吗？”\n你知道，如果不答应她，她就会像这样一直时不时地哀怨几句，直到你妥协为止。`,
    options: [
      { label: '算了，答应她吧。', next: 'goodEnd' },
      { label: '不行就是不行。', next: 'refuseFinal' }
    ]
  },
  refuseFinal: {
    speaker: '夏 扑 萤',
    setFlag: 'fishRefusedOnce',
    text: () => `“哦....好吧.......”\n她不再言语，也没有不高兴，只是一个人静静地待着，等你什么时候心情好了，找她去一起抓鱼。`,
    options: [
      { label: '（继续）', next: 'end' }
    ]
  },
  refuseRetry: {
    speaker: '夏 扑 萤',
    text: () => `“${brotherSister()}，今天心情怎么样呀？”\n她泪眼汪汪地看着你，期待着你的应允。`,
    options: [
      { label: '走吧', next: 'goodEnd' },
      { label: '今天还不行', next: 'end' }
    ]
  },
  pigReact: {
    speaker: '夏 扑 萤',
    text: () => `“.......”\n她愣住了，似乎是没想到你会是这个反应。\n片刻后，她噗嗤笑了出来。\n“哈哈哈~嗯！没错，我是小猪！”\n她用双手将脸扮作猪头，哼唧了几声。\n“到底好不好嘛——${callName()}的小猪想吃烤鱼啦。”`,
    options: [
      { label: '好', next: 'goodEnd' },
      { label: '不行', next: 'refuse1' }
    ]
  },
  cookingStart: {
    speaker: '夏 扑 萤',
    unlockCooking: true,
    text: () => `你一竿骤起，刹那间，只见银梭掠月、钓缕牵风，惊起一池碎月影。\n身旁的夏扑萤兴奋地拍起了手。\n“${callName()}好厉害！”\n你知道，她对你的崇拜是千真万确的。\n却也知道，她真正想说的多半不是这句。\n“快！快！开始烤鱼吧！${player.gender === '女' ? '姐' : '哥'}！柴火我都已经拾好啦！”\n夏扑萤拽着你的衣袖摇晃，几滴哈喇子从嘴角缓缓曳下，连烤鱼的影子都还没见到，她却好像已经在幻想中大快朵颐了一般。`,
    options: []
  },
  fishBurnt: {
    speaker: '夏 扑 萤',
    text: () => `“.......”\n夏扑萤呆愣愣地看着你递过来的“烤鱼”，瞪大了眼。\n“${brotherSister()}！这怎么看都不像是能吃的东西吧！”\n“再烤，再烤一次嘛！我相信你一定可以的！${callName()}最棒了！爱你！”\n她摆出可怜兮兮的表情，央求着你再烤一次，看来是没办法用烤糊的鱼蒙混过关了。`,
    options: []
  },
  fishHalf: {
    speaker: '夏 扑 萤',
    text: () => `“........”\n“${brotherSister()}，虽然我很想说半焦也别有一般风味啦.....但是你真的忍心让可爱的妹妹吃这个吗？”`,
    options: [
      { label: '忍心', next: 'fishHalfEat' },
      { label: '不忍心', next: 'fishHalfRetry' }
    ]
  },
  fishHalfEat: {
    speaker: '夏 扑 萤',
    consumeFish: true,
    triggersLuoying: true,
    finishFishReview: true,
    text: () => `“唔....好吧。”\n虽然有些不开心，但她还是乖巧地咬了一口，随即三下五除二地吃进了肚子里去。\n“嗯——比想象的味道要好些，其实还不错？嘿嘿~”\n她朝你露出笑容，你一时之间分不清究竟是真心的还是在安慰你。`,
    options: []
  },
  fishHalfRetry: {
    speaker: '夏 扑 萤',
    text: () => `你决定再努力一下，见状，夏扑萤高兴地挥起拳头给你打气。\n“${callName()}加油！”`,
    options: []
  },
  fishCooked: {
    speaker: '夏 扑 萤',
    consumeFish: true,
    bondGain: 10,
    text: () => `“哇哦！”\n夏扑萤双臂大张，发出夸张的欢呼声。\n“我就知道${callName()}你一定可以的！${callName()}最棒了！”\n她兴高采烈地接过你递来的烤鱼，狼吞虎咽起来，丝毫没有顾及形象的打算。\n“好吃！好吃！${brotherSister()}，你手艺这么好，要不我们以后去开烤鱼摊子吧！你负责烤鱼，我在旁边给你扇风和收银子！”`,
    options: [
      { label: '好啊', next: 'fishCookedAgree' },
      { label: '才不要', next: 'fishCookedRefuse' }
    ]
  },
  fishCookedAgree: {
    speaker: '夏 扑 萤',
    text: () => `“嘿嘿~那就说好啦~”\n听见你的回答，她露出心满意足的笑容。`,
    options: [
      { label: '（继续）', next: 'fishCookedCommon' }
    ]
  },
  fishCookedRefuse: {
    speaker: '夏 扑 萤',
    text: () => `“诶——为什么啦，答应我嘛，答应我嘛~”\n她撒娇似地摇晃起你的手。`,
    options: [
      { label: '（继续）', next: 'fishCookedCommon' }
    ]
  },
  fishCookedCommon: {
    speaker: '夏 扑 萤',
    grantItem: 'chuilunxinwu',
    triggersLuoying: true,
    finishFishReview: true,
    text: () => {
      if (storyFlags.chuilunObtained) {
        return `.....\n你闭眼歇息起来。\n夏扑萤挪动屁股，靠到你的身侧，酣然入睡。\n你们就这样依偎在江边，恰有春风拂面，好不惬意。`;
      }
      return `.....\n“啊！对了！”\n忽然，夏扑萤像是想起了什么，在怀中摩挲起来，取出一本小册子。\n“${brotherSister()}，这个给你。”\n你取过来一看，上书《垂纶心悟》四字，却不知是何人所著。\n“在路上捡到的。”\n夏扑萤耸了耸肩，她总是能捡到些莫名其妙的东西，偏偏还找不到失主。\n你翻开看了几眼，内容似乎是些钓鱼的心得。\n说不定有用，你将之收入怀中。\n见状，夏扑萤狡黠地眨了眨眼。\n“${callName()}，我待你这般好，你以后可得千倍万倍地返还于我，便是知恩图报了~”\n你没有与她的歪理争辩，闭眼歇息起来。\n夏扑萤挪动屁股，靠到你的身侧，酣然入睡。\n你们就这样依偎在江边，恰有春风拂面，好不惬意。`;
    },
    options: []
  },

  luoyingStart: {
    speaker: '夏 扑 萤',
    text: () => `“${brotherSister()}，对岸的桃花......”\n夏扑萤露出诧异的表情，摇晃着你的身子。\n“李先生说过，如果桃花飘落就说明有人在试图破阵.......”\n“有坏人想闯进赵家村！”\n她口中的李先生，便是你们村子里的教书先生——李乾元。对他的事你知之甚少，只知道他自打三年前来到赵家村后便在这里定居了下来，村民的武功大多是由他所授，而这桃花阵也是他亲自布下的。\n桃花阵乃迷踪之阵，对渺渺众生大多无用，却能将那些命数颇重之人阻之门外。`,
    options: [
      { label: '哈哈，他不是吹嘘说这阵法天下无人可破吗？', next: 'luoyingJoke' },
      { label: '哦，那咋了。', next: 'luoyingCalm' },
      { label: '....快回去通知李先生！', next: 'luoyingUrgent' }
    ]
  },
  luoyingJoke: {
    speaker: '夏 扑 萤',
    text: () => `“哈哈哈~不对不对，${brotherSister()}！这不是重点吧喂！”\n“总之我们快回去告诉李先生吧！”`,
    options: [
      { label: '赶 路', next: 'rushStart', scene: true }
    ]
  },
  luoyingCalm: {
    speaker: '夏 扑 萤',
    text: () => `“.....”\n她呆呆地看着你，似乎不知道该如何答话。\n半晌后，她没好气地扯起你的脸颊。\n你们又无意义地打闹了一会后，最终决定回去通知李先生一声。`,
    options: [
      { label: '赶 路', next: 'rushStart', scene: true }
    ]
  },
  luoyingUrgent: {
    speaker: '夏 扑 萤',
    text: () => `“嗯，我们快回村子里告诉李先生吧！”`,
    options: [
      { label: '赶 路', next: 'rushStart', scene: true }
    ]
  },
  rushStart: {
    speaker: '夏 扑 萤',
    text: () => `你与夏扑萤飞驰于林木之间，但是没过多久，她便朝你扮起鬼脸，嫌弃你跑得太慢。\n“${brotherSister()}，你别慢吞吞的啦！”\n她学过轻功，而且天赋不俗，此刻更是轻松地领跑在你前面。\n然而你隐隐觉得，比起嫌弃你的速度，她倒更像是别有所图。\n而夏扑萤接下来的提议果真印证了你的猜测。\n“要不，我抱着你跑吧~”\n她一脸坏笑道，眼眸中闪烁着对你会作何反应的期待。`,
    options: [
      { label: '好', next: 'carryAccept' },
      { label: '滚', next: 'carryRefuse' }
    ]
  },
  carryAccept: {
    speaker: '夏 扑 萤',
    text: () => `“诶？”\n她愣住了，没想到你会答应得这么痛快。\n不过既然你应下了，她也没有甩手不干的打算，于是停在你的身后，一把将你揽腰抱起。\n“嘿嘿~走吧！”\n她脚下一踏，飞掠向前。\n遍途草木花莺，尽皆在你眼前闪过。\n明明多了个人的重量，她的速度却丝毫未减，脚步反似更轻盈了几分。`,
    options: [
      { label: '（继续）', next: 'carryInsight' }
    ]
  },
  carryRefuse: {
    speaker: '夏 扑 萤',
    text: () => `“诶诶诶？！！”\n她停下脚步，可怜巴巴地看着你。\n“干嘛说这么让人伤心的话.....”\n“来嘛，来嘛，就试一次！”\n夏扑萤绕到你身后，不管三七二十一的就想将你抱起来。`,
    options: [
      { label: '抵抗', next: 'carryResist' },
      { label: '不抵抗', next: 'carryYield' }
    ]
  },
  carryResist: {
    speaker: '夏 扑 萤',
    text: () => `你拼命地抵抗着，见你不肯妥协，夏扑萤只好作罢。\n她不高兴地鼓起脸颊，瞪了你一眼后就自己跑走了。\n虽然眼下生你的气，但是你知道过上一会，她又会变得像个没事人一样了。`,
    options: [
      { label: '（继续）', next: 'walkInsight' }
    ]
  },
  carryYield: {
    speaker: '夏 扑 萤',
    text: () => `你最终还是决定纵容她这一次，便不再抵抗，任由她将自己抱起。\n“嘿嘿~走吧！”\n她脚下一踏，飞掠向前。\n遍途的草木花莺，在你眼中如流水般倒去。\n明明多了个人的重量，她的速度却丝毫未减，脚步反似更轻盈了几分。`,
    options: [
      { label: '（继续）', next: 'carryInsight' }
    ]
  },
  carryInsight: {
    speaker: '夏 扑 萤',
    grantQingyuan: { exp: 1000, bond: 30 },
    text: () => storyFlags.qingyuanAlreadyKnown
      ? `你任由她抱着，却是忽然心有所悟，只觉她之步法、呼吸，尽皆印入你的脑海之中。\n（青鸢飞纵获得2000经验）`
      : `你任由她抱着，却是忽然心有所悟，只觉她之步法、呼吸，尽皆印入你的脑海之中。\n（领悟了青鸢飞纵）\n（青鸢飞纵获得1000经验）`,
    options: []
  },
  walkInsight: {
    speaker: '夏 扑 萤',
    grantQingyuan: { exp: 0, bond: 0 },
    text: () => `.....\n夏扑萤的身影消失在林间后，你回忆着她的步法，不断调整自己的步法，速度逐渐快上几分。\n（领悟了青鸢飞纵）`,
    options: []
  },

  npcTiezhu: {
    speaker: '赵 铁 柱',
    text: () => fillPlayerName(NPC_DEFS.zhaoTiezhu.greeting),
    options: [
      { label: '聊天', next: 'npcTiezhuChat' },
      { label: '切磋', action: 'spar', npc: 'zhaoTiezhu' },
      { label: '道别', next: 'farewellTiezhu', hide: () => !storyFlags.departUnlocked || !!storyFlags.farewellTiezhu },
      { label: '离开', action: 'leave' }
    ]
  },
  npcTiezhuChat: {
    speaker: '赵 铁 柱',
    waitClick: true,
    text: () => fillPlayerName(NPC_DEFS.zhaoTiezhu.chat.join('\n')),
    options: []
  },
  npcShip: {
    speaker: '赵 十 二',
    text: () => fillPlayerName(NPC_DEFS.zhaoShip.greeting),
    options: [
      { label: '聊天', next: 'npcShipChat' },
      { label: '切磋', action: 'spar', npc: 'zhaoShip' },
      { label: '道别', next: 'farewellShip', hide: () => !storyFlags.departUnlocked || !!storyFlags.farewellShip },
      { label: '离开', action: 'leave' }
    ]
  },
  npcShipChat: {
    speaker: '赵 十 二',
    waitClick: true,
    text: () => fillPlayerName(NPC_DEFS.zhaoShip.chat.join('\n')),
    options: []
  },

  npcDaifu: {
    speaker: '赵 大 夫',
    text: () => `“呵呵.....是铁柱家的孩子啊。”\n躺在摇椅上的老人看见你来后，露出了和蔼的笑容。\n“怎么啦？找爷爷有什么事？”`,
    options: [
      { label: '聊天', next: 'npcDaifuChat' },
      { label: '切磋', action: 'spar', npc: 'zhaoDaifu' },
      { label: '请教医术', action: 'teachMedicine', hide: () => getMedicineLessonCount() >= 10 },
      { label: '道别', next: 'farewellDaifu', hide: () => !storyFlags.departUnlocked || !!storyFlags.farewellDaifu },
      { label: '离开', action: 'leave' }
    ]
  },
  npcDaifuChat: {
    speaker: '赵 大 夫',
    waitClick: true,
    text: () => `“唔.....”\n老人忽然摸起胡子，眉头微微皱起。\n“不知是不是岁数到了，最近......怎的总感觉这赵家村要变天呢.....”\n“唉....风雨欲来，风雨欲来啊......”\n他摇了摇头，不再言语。`,
    options: []
  },
  npcDaifuTeachFirst: {
    speaker: '赵 大 夫',
    waitClick: true,
    text: () => `“学医？”\n老人有些讶异，随即笑呵呵地点头道。\n“好呀，好呀，既然你有心要学，我便教你。”\n老人明明已经上了年岁，手脚却没有丝毫不便的样子，他领着你走进医馆，从辨药、切脉讲到针法，不知不觉间，竟已是日薄西山。\n医术的修行不在一朝一夕之间，纵使你天资过人，一天下来也就学到了些皮毛而已。\n（你的医术提升了5点）\n（你学会了活脉养络法）\n（活脉养络法经验 +${lastMedicineLessonExp}）\n（之后可以找赵大夫学习医术了）`,
    options: []
  },
  npcDaifuTeachRepeat: {
    speaker: '赵 大 夫',
    waitClick: true,
    text: () => `“${playerChildName()}儿来啦，今天我们学.....”\n老人笑意盈盈地看着你，他一生未娶，一直以来都将你视若亲孙般疼爱。\n如今向你传授起自己的毕生所学，亦是毫无保留。\n（你的医术提升了5点）\n（活脉养络法经验 +${lastMedicineLessonExp}）`,
    options: []
  },
  npcDaifuTeachTenth: {
    speaker: '赵 大 夫',
    waitClick: true,
    text: () => `“${playerChildName()}儿来啦，今天我们学.....”\n老人笑意盈盈地看着你，他一生未娶，一直以来都将你视若亲孙般疼爱。\n如今向你传授起自己的毕生所学，亦是毫无保留。\n（你的医术提升了5点）\n（活脉养络法经验 +${lastMedicineLessonExp}）\n积小流以成江海，赵大夫的毕生所学，你已尽数掌握。\n你学会了特技：金针渡穴`,
    options: []
  },

  npcShutong: {
    speaker: '书 童',
    text: () => `“......那个，你们看着我干什么？”\n他怯生生地缩了缩身子，心里有种不祥的预感。`,
    options: [
      { label: '对上视线就要战斗', action: 'spar', npc: 'shutong' },
      { label: '道别', next: 'farewellShutong', hide: () => !storyFlags.departUnlocked || !!storyFlags.farewellShutong },
      { label: '离开', action: 'leave' }
    ]
  },

  lqStart: {
    speaker: '李 乾 元',
    text: () => `你们来到时，李乾元正坐在院子里茗茶。
瞧见你们，他先是露出微笑，随即便察觉到你们不自然的神情，疑惑道。
“怎么了，发生什么事了吗？”
你们将后山的事一一道来。
听罢，李乾元的脸色变得十分凝重。
“.....终于还是来了。”
他缓缓起身，有些不安地来回踟蹰。
“却不知来的是谁，若是那几位护法，我还有办法应付......可若是那位大人......”
你与夏扑萤对视一眼，面面相觑，不知道李乾元在说什么。
“李先生，你把话说清楚些会死吗？”
夏扑萤不满道。
“咳咳.....”
闻言，李乾元有些尴尬地咳嗽了两声。
“这事却不是三言两语说得清的，何况你们尚且年幼，我亦不愿将你们牵扯进来.....”`,
    options: [
      { label: '李先生，自你暂居于赵家村起，这事便已将全村人牵扯进来了', next: 'lqRespond' }
    ]
  },
  lqRespond: {
    speaker: '李 乾 元',
    text: () => `“......”
李乾元的脸上闪过一丝黯然。
“你说得对。我本以为......不，事到如今再说这些却是无用。”
“不过你们也不必担心，莲教的人还不至于对手无寸铁的百姓出手。”`,
    options: [
      { label: '莲教？', next: 'lqLianjiao' },
      { label: '都怪你', next: 'lqBlame' }
    ]
  },
  lqBlame: {
    speaker: '李 乾 元',
    text: () => `“.......”
他一脸惭愧，不敢看你的眼睛。
“在下无言可辩。”`,
    options: [
      { label: '莲教？', next: 'lqLianjiao' }
    ]
  },
  lqLianjiao: {
    speaker: '李 乾 元',
    text: () => `李乾元点了点头，解释道。
“你们深居山中，却是不晓村外之事。”
“莲教，既是打着救世济民旗号之义军，亦是朝廷明令剿灭的邪教。”
“究竟是义军，还是邪教.....却不是区区在下分辨得清的了。”`,
    options: [
      { label: '听先生的意思，似乎更偏向前者？', next: 'lqFormer' }
    ]
  },
  lqFormer: {
    speaker: '李 乾 元',
    text: () => `“这....或许确是如此。”
他叹了口气，其中似乎还有许多隐情。`,
    options: [
      { label: '莲教为什么盯上你？', next: 'lqWhy' }
    ]
  },
  lqWhy: {
    speaker: '李 乾 元',
    waitClick: true,
    setFlag: 'liQianyuanTalked',
    text: () => `“这......”
他一脸尴尬，似乎不愿提及此事。
见状，还没等你开口，夏扑萤就挥着拳头不满道。
“我${brotherSister()}问你话呢！别以为我们是小孩就可以蒙混过去！快说！不然的话.....”
她努力摆出恶狠狠的表情，虽然看上去有些笨拙，但村里人都知道这小妮子的威胁从来不是嘴上说说而已，对此李乾元自然也再清楚不过。
“咳咳.....我实是不愿将你们卷入进来，若是听了，你们便不再是对此事不知情的无辜村民了。”
他叹了口气，无奈道。
“既然如此.....若是你们能胜过我半成功力，我便告诉你们，如何？”
听到要打架，夏扑萤立刻便退到了你的身后。
李乾元笑了笑，接着道。
“不用着急，即使是莲教首领亲自出马，我那桃花阵没有一个月的功夫也破不开来，这一个月里，在下随时恭候。”
（可以跟李乾元切磋了）`,
    options: []
  },
  lqAfterWin: {
    speaker: '李 乾 元',
    text: () => `“难以置信....我所传于村民的，不过是些粗浅武功，而你习武不过数月，却已能胜过我半成功力。”
李乾元收功纳气，一脸感慨地摇了摇头。
“闻所未闻，闻所未闻啊！”
一旁的夏扑萤见他光顾着感慨，便立刻不满地打断道。
“李！先！生！你现在总该告诉我们了吧！那个什么教，到底为什么要找你？”
“这.....”
李乾元面露为难之色，盯着你们看了许久，终于下定决心。
“也罢，或许这便是冥冥之中的定数吧。”
他喃喃自语着，从怀中取出一个檀木盒子，装饰华美，看上去颇有几分贵气。
“这是公孙家特制的机关木盒，如果不用特定的手法打开，里面的东西就会被立刻粉碎。公孙家造出来的东西什么都好，就是非得弄成漂漂亮亮的，过于高调.......”
眼看他又要唠叨个不停，夏扑萤没好气地朝他脑门处丢了个石子。
有浩然气护体，这点攻击自然伤不了李乾元分毫，他尴尬地停止了讲解，转而用奇妙的手法在木盒上时而轻抚，时而敲击，最后只听咔哒一声，李乾元挪开盒盖，将里面的东西取了出来——竟是一副山水画。
这幅画的构图很奇特，视角是从高处俯瞰，画面的主体却是山水之间的小人，笔触细致入微，每个小人只有豆粒大小，身上的衣装打扮却清晰可辨，而这幅画中，更是有着数以千记这样的小人。
即使你不通丹青，亦能看出此画之不俗。
但是，夏扑萤显然对这个结果并不满意。
“什么啊！不就是幅破画吗？”
她伸出手指，撇着嘴就想去戳，李乾元吓了一跳，赶忙拿着画避开，解释道。
“你们可还记得裴清晏？我曾经跟你们提到过的。”
提到裴清晏，李乾元的脸上罕见地流露出了几分崇敬之色。
“此人才艺无双，琴棋书画俱臻妙境，又以艺入武，自创曲书画三绝，在二十年前的落雁山之战中诛杀莲教首领墨念卿，救武林于水火之中，堪称一代传奇......咳咳，扯远了。”
“总而言之，这幅画乃是他离世前所绘的遗作，传闻其中便记录着三绝之一的'画'。”
闻言，夏扑萤凑近了些，好奇地打量起那副山水画。
“啊——？真的假的，完全看不出来诶？真的有人学会过吗？”
李乾元愣了一下，随即有些尴尬地说道。
“这.....我也是受一位前辈所托，保管这幅画。至于是不是真的有人从中学会过.....我确实未曾亲眼目睹，不敢妄语。”`,
    options: [
      { label: '确实是真的', next: 'lqAfterWinAck' }
    ]
  },

  lqAfterWinAck: {
    speaker: '夏 扑 萤',
    text: () => `“诶？”
见你忽然如此笃定，夏扑萤有些不明所以地眨了眨眼。`,
    options: [
      { label: '因为我已经学会了', next: 'lqAfterWinEnd', onSelect: () => learnXuanlan() }
    ]
  },

  lqAfterWinEnd: {
    speaker: '旁 白',
    text: () => `“........”
“........”
你转身走出屋内，只留下石化的二人呆呆地看着你的背影。`,
    options: []
  },

  homeXuanlanIntro: {
    speaker: '旁 白',
    text: () => `离开书院之前，李乾元特意叮嘱你，无论是不是真的学会了玄览通微，都不要再提起此事。\n身怀此技，必遭人觊觎。\n无论是为了保护自己，还是保护身边的人，都不能将此事道出。`,
    options: [
      { label: '（继续）', next: 'homeXuanlanAsk' }
    ]
  },
  homeXuanlanAsk: {
    speaker: '夏 扑 萤',
    text: () => `“${brotherSister()}，你说你学会了那个什么玄览通微，到底是不是真的呀？”\n一回到家，夏扑萤就扑闪着大眼睛，一脸好奇地仰头看向你。`,
    options: [
      { label: '真的', next: 'homeXuanlanTrue' },
      { label: '假的，我开玩笑的', next: 'homeXuanlanFalse' }
    ]
  },
  homeXuanlanTrue: {
    speaker: '夏 扑 萤',
    text: () => `“果然是真的啊......”\n听到你的回答，她却好似并不惊讶。\n她忽然停下脚步，望向院中那颗老槐树。\n你还记得，小时候你经常带着她在树荫下嬉戏。\n不知何时起，那样的日常却是不再有了。\n夏扑萤看了许久，待到一阵秋风拂过，吹动着枝丫摇摇晃晃，她才缓缓开口。\n“......${brotherSister()}，你会一直留在我身边的，对吗？”`,
    options: [
      { label: '嗯', next: 'homeXuanlanTrueYes' },
      { label: '.......', next: 'homeXuanlanTrueSilent' },
      { label: '你总要独立的', next: 'homeXuanlanTrueIndependent' }
    ]
  },
  homeXuanlanTrueYes: {
    speaker: '夏 扑 萤',
    bondDelta: 30,
    finishHomeTalk: true,
    text: () => `“什么啊，听起来勉强的很。”\n她有些不满地撇过脸，脸上的喜悦之情却是掩藏不住。\n“.....那就说好了，你得陪我胡闹一辈子才行。我肚子饿了！要去休息！你快做饭给我吃！”\n她提出蛮不讲理的要求，而后开心地向屋内跑去，生怕你逮着她去打下手。\n你也不在意，只要让她自己待上一会，没多时就又会闹着要帮忙的。`,
    options: []
  },
  homeXuanlanTrueSilent: {
    speaker: '夏 扑 萤',
    bondDelta: 5,
    finishHomeTalk: true,
    text: () => `“.........”\n“算啦，不用回答我也可以。”\n“反正我也不想听。”\n她满不在乎地甩甩手，迈步向屋内走去，仿佛什么都没有发生过。`,
    options: []
  },
  homeXuanlanTrueIndependent: {
    speaker: '夏 扑 萤',
    bondDelta: 5,
    finishHomeTalk: true,
    text: () => `听到你的回答后，她沉默了许久。\n就在你以为她不会再开口时，她却忽而说道。\n“....不要。”\n“我是你的妹妹，生来便是要缠着你的！”\n“就是缠着你一辈子，你也只得到阎王爷那里去埋怨，叫它下辈子别再让我做你妹妹。不要我的话，却是怎样也不许对我说！”\n她捂住耳朵，一副我不听我不听的表情，迈腿向屋内跑去。`,
    options: []
  },
  homeXuanlanFalse: {
    speaker: '夏 扑 萤',
    text: () => `“你骗人！”\n她生气地指着你。\n“你只要一撒谎，我就看得出来。”\n“${callName()}变坏了，会跟萤儿撒谎了！你不再宠我了！”`,
    options: [
      { label: '哦', next: 'homeXuanlanFalseOh' },
      { label: '我是担心你受此牵连.......', next: 'homeXuanlanFalseWorry' }
    ]
  },
  homeXuanlanFalseOh: {
    speaker: '夏 扑 萤',
    bondDelta: -20,
    finishHomeTalk: true,
    text: () => `你试图同以往一样，用无所谓的态度敷衍过去。\n但不知为何，这次却没能奏效。\n夏扑萤并没有同你预想的那般，不满地埋怨你。\n她保持着姿势不动，脸上的表情从愤怒转为呆愣，又从呆愣转为失落。\n她缓缓收回了手指。\n“对不起......”\n夏扑萤转过身，低垂着脑袋，一言不发地朝屋内走去。`,
    options: []
  },
  homeXuanlanFalseWorry: {
    speaker: '夏 扑 萤',
    bondDelta: 30,
    finishHomeTalk: true,
    text: () => `“.......”\n听到你情真意切的言语，夏扑萤愣住了。\n片刻之后，她忽然钻进了你的怀里，一脸幸福地将脸蛋在你的胸口处蹭来蹭去。\n比起你究竟会不会玄览通微这件事，她更在乎你会不会同以往一样对她好。\n如今，她已经得到了想要的答案，比什么时候都安心。\n许久之后，她退后半步，任性道。\n“.....我肚子饿了！要去休息！你快做饭给我吃！”\n言罢，她开心地向屋内跑去，生怕你逮着她去打下手。\n你也不在意，只要让她自己待上一会，没多时就又会闹着要帮忙的。`,
    options: []
  },

  /* ================= 不速之客 · 裴文秀 ================= */
  peiArrive: {
    speaker: '裴 文 秀',
    text: () => `“没想到你当真学会了玄览通微.......”
你循声回望，言者一袭青衫、天水碧绿，年纪与你相仿，神情恬淡，近在眼前，却又似在天边。
“.....失礼了，初次见面，小女子裴文秀，见过兄长。”
她微微颔首，言语之间透露着不同寻常的亲昵。
“......”
也许是猜到了你的心中所想，她忽然莞尔一笑。
“兄长多虑了，文秀只是以礼相称而已，你我之间并无什么特别的关系。”`,
    options: [
      { label: '你就是那个破阵的人？', next: 'peiAnswerBreak', hide: () => !!storyFlags.peiAskedBreak },
      { label: '你是莲教的人？', next: 'peiAnswerLotus', hide: () => !!storyFlags.peiAskedLotus },
      {
        label: '懒得废话，先揍她一顿',
        action: 'peiSpar',
        hide: () => !!storyFlags.peiSparDone || !!storyFlags.peiSparWinBond || !!(storyFlags.peiAskedBreak && storyFlags.peiAskedLotus)
      },
      {
        label: '你为何破阵，又为何出现在这里',
        next: 'peiWhyHere',
        hide: () => !(storyFlags.peiAskedBreak && storyFlags.peiAskedLotus)
      }
    ]
  },
  peiAnswerBreak: {
    speaker: '裴 文 秀',
    setFlag: 'peiAskedBreak',
    nextOnClick: 'peiChoice',
    text: () => `“是，也不是。”
裴文秀垂着眼眸，面露歉意。
“.....文秀确实行了破阵之事，打搅了兄长与村民的安宁生活，对此......无可辩驳。”`,
    options: []
  },
  peiAnswerLotus: {
    speaker: '裴 文 秀',
    setFlag: 'peiAskedLotus',
    nextOnClick: 'peiChoice',
    text: () => `“兄长误会了。”
裴文秀摇了摇头，解释道。
“文秀与莲教纠葛颇多，却并非莲教之人。确切的说，莲教.....是文秀的敌人。”`,
    options: []
  },
  peiChoice: {
    speaker: '裴 文 秀',
    text: () => `“.......”`,
    options: [
      { label: '你就是那个破阵的人？', next: 'peiAnswerBreak', hide: () => !!storyFlags.peiAskedBreak },
      { label: '你是莲教的人？', next: 'peiAnswerLotus', hide: () => !!storyFlags.peiAskedLotus },
      {
        label: '懒得废话，先揍她一顿',
        action: 'peiSpar',
        hide: () => !!storyFlags.peiSparDone || !!storyFlags.peiSparWinBond || !!(storyFlags.peiAskedBreak && storyFlags.peiAskedLotus)
      },
      {
        label: '你为何破阵，又为何出现在这里',
        next: 'peiWhyHere',
        hide: () => !(storyFlags.peiAskedBreak && storyFlags.peiAskedLotus)
      }
    ]
  },
  peiSparLose: {
    speaker: '旁 白',
    text: () => `剑尖悬于你的眉心之上，却没有刺下。
她缓缓收剑，朝你一揖。
“兄长，多有得罪，还请海涵。”`,
    options: [
      { label: '你就是那个破阵的人？', next: 'peiAnswerBreak', hide: () => !!storyFlags.peiAskedBreak },
      { label: '你是莲教的人？', next: 'peiAnswerLotus', hide: () => !!storyFlags.peiAskedLotus }
    ]
  },
  peiSparWin: {
    speaker: '裴 文 秀',
    peiBondDelta: 30,
    peiBondFlag: 'peiSparWinBond',
    text: () => `“.....好厉害。”
她愣了愣，似乎没想到自己会败。
不过她也并未因此气恼，莞尔一笑，柔声道。
“爷爷说过，天外有天，人外有人，果真如此。”
“兄长之武艺、气量，令文秀钦佩不已。”
她认真朝你作揖，眼中多了几许崇拜。
（裴文秀羁绊 +30）`,
    options: [
      { label: '你就是那个破阵的人？', next: 'peiAnswerBreak', hide: () => !!storyFlags.peiAskedBreak },
      { label: '你是莲教的人？', next: 'peiAnswerLotus', hide: () => !!storyFlags.peiAskedLotus }
    ]
  },
  peiWhyHere: {
    speaker: '裴 文 秀',
    text: () => `“嗯.....文秀此来，本是欲助乾元先生度过此难。”
她沉吟片刻，缓缓道。
“然而玄览通微重见天日之事，却是在文秀意料之外。”
“此事非同寻常，牵扯甚多。”
“莲教主人通晓术理，偏偏挑在这个时候来到赵家村，或许........”
裴文秀顿了顿，清秀的眉宇之间闪过浓浓忧色。
“山雨欲来，无人能够独善其身。”
她叹了口气，随即看向你，认真道。
“兄长，你可愿随文秀一同离开？倘若继续留在此地，兄长恐遭大劫。”
“乾元先生算错了，他以为只要你不说，就一直是个无关之人。”
“可若是莲教此来的目的并非他李乾元，而是你${player.surname}${player.givenName}呢？”`,
    options: [
      {
        label: '留在赵家村',
        next: 'peiAttackStart',
        onSelect: () => gainXiaStoryBond(50)
      },
      {
        label: '和她一起离开',
        next: 'peiAttackStart',
        onSelect: () => gainPeiStoryBond(30, 'peiLeaveBond')
      }
    ]
  },
  peiAttackStart: {
    speaker: '旁 白',
    text: () => `你的话语还没来得及说出口，只听一声笛响，悠扬的曲声回荡于木舍之间。
“糟了。”
裴文秀面色凝重，一把将你护在身后。
“莲教的人来了。”
话音刚落，一群白衣覆面的怪人从四面八方窜出，将你们包围。
这群怪人身形各异，有的高大魁梧，有的却又短小如鼠，或站或蹲，像雕塑般一动不动，透露着说不出来的诡异。
“终日看山不厌山，买山终待老山间......文秀姑娘，你出现在这里，可是也生了退隐山林的心思么？”
人群中传来少年慵懒的声音，语调平缓，似叹似问。
他迈步而出，襕衫道冠，看上去怪异之至，手中折扇焦躁地摇着，眼神却是沉寂如渊。
少年看了看裴文秀，又看向她身后的你，目光在你身上停留了许久，似乎是在确认什么。
片刻之后，他将手中的折扇啪嗒一声收起，对着你恭恭谨谨地行了一礼。
“莲教法幢护法——孟清秋，见过大人。”
还没等你有何反应，裴文秀却是皱眉道。
“.......大人？你们又想玩什么把戏？”
孟清秋微微一笑，解释道。
“大人，大人，意思便是你身后这位${player.surname}${player.gender === '女' ? '姑娘' : '公子'}，地位要比我尊贵的多了。”
“你不会想说，这次是来请${player.gender === '女' ? '她' : '他'}回去当教主的吧？”
裴文秀面露讥讽之色，忽地拔剑出鞘，横剑身前。
“莲教的肮脏伎俩我见多了，表面一套，背后一套，尤其是你，孟清秋。我绝不会让你们带走${player.gender === '女' ? '她' : '他'}。”
“就凭你们这些人，绝非我的对手！”
她身上忽地爆发出一股惊人威压，袖口大鼓，罡气朝四周席卷而去，所过之处，沙飞土扬，气势比之与你相斗之时，犹有过之而无不及。
“寻死者，上前一步便是！”
那些白衣怪人再也不能维持一动不动的身姿，开始剧烈颤抖起来，好几个内力不佳的甚至直接趴倒在了地上。
孟清秋虽然不至于那么狼狈，却也是面露苦涩，只能勉强支撑着身子不至于倾倒。
唯有你，那股骇人威压独独在经过你时，刻意放轻了脚步，小心翼翼地绕开了你。
“咳咳......过分了啊，文秀姑娘，我们也算是旧识，拜托给我留点面子......”
孟清秋的嘴角缓缓溢出鲜血，明明身体不停地打着颤，嘴上却一刻不停，看起来滑稽至极。
裴文秀也不睬他，接着朗声道。
“我数三声，再不退下，就只有死路一条！”
“三！”
“二！”
最后一声倒数还没响起，孟清秋猛然抬起手，示意众人撤退。
随着他的动作，还能站起来的莲教弟子们便赶忙扶着周边的同伴向后撤去。
“还有你，孟清秋，还不滚是想死吗？！”
“靠！你看我像是走得动的样子吗！你还讲不讲道理！”
就在你松了一口气时，却忽然察觉到一丝异样。
——笛声，悠扬不断。
极其不妙的预感在你的脑海中迸发开来。
“${brotherSister()}！”
而印证了这股预感的，便是从身后传来的呼唤与脚步声。
裴文秀的身子一滞，由于玄览通微的奇妙功效，你能感觉到她的呼吸节奏陡然一变，短促而充满不安。
你循声回头，却见一人领着你的妹妹缓步而来。
夏扑萤瞧见你，赶忙哭哭啼啼地跑了过来。
你心中一紧，那人却丝毫未作阻拦，自顾自地吹着笛子。
夏扑萤平安地扑入你的怀中，你这才有功夫打量起来人。
只见他一袭紫衣，衣摆长得在地面上铺展开来，却丝毫没有因为行走而变得凌乱。
衣襟大开，颈上长发却是打理得一丝不苟，用发髻轻巧盘起。
那张脸，未施粉黛、俊美异常，却又有着说不出的俏丽可爱，让人辨不清性别。
一曲奏罢，他缓缓睁开眼睛，视线越过几人，直直地停留在你身上，视线轻柔。
“在下天残，斗胆一问阁下名讳。”`,
    options: [
      { label: '报上姓名', next: 'peiNameCommon' },
      { label: '沉默不语', next: 'peiNameCommon' }
    ]
  },
  peiNameCommon: {
    speaker: '天 残',
    text: () => `“是也，是也，原来是${player.zi || player.givenName}兄。”
你未曾告知其表字，却不知其从何得知。
他喃喃一笑，闭目把玩起手中的一串佛珠。
“不知${player.zi || player.givenName}兄意欲何为，欲往何处？”`,
    options: [
      { label: '.......', next: 'peiIntentCommon' },
      { label: '什么意思？', next: 'peiIntentCommon' }
    ]
  },
  peiIntentCommon: {
    speaker: '天 残',
    text: () => `“是也，是也........”
你没有回答，他却好似已经得到了答案，面露满意之色。
“天残！你别装神弄鬼的！”
裴文秀不满地瞪起眼睛，挡在你身前，你察觉到她原本还微微颤抖着的身子，忽然再无动摇。
“裴文秀，我跟${player.zi || player.givenName}兄聊天，却与你何干。”
“与我何干？凡是你莲教的事，我裴文秀都要管上一管！”
“喔.....不知我们莲教哪里得罪了你？”
“哼，谋财害命，鱼肉百姓，串通倭匪，暗害各派掌门.....莲教为了你那肮脏的野心，所做的一桩桩祸事，罄竹难书！你还有脸问哪里得罪了我？”
“哎呀呀......”
天残挑了挑眉，脸上笑意更甚。
“好大的帽子，这所谓的鱼肉百姓、串通倭匪，我莲教却是不敢认下的。至于其他的.....倒也确属事实。”
裴文秀还想再说些什么，天残却没有理她，而是忽地看向你，微笑道。
“${player.zi || player.givenName}兄，可愿入我莲教？从今往后，你我二人平起平坐，若是你有意，我也可以辞去教主之位，转让给你。”
“只要你同意，我等便会助你集齐剩余的'曲''书'二绝，不择手段。”
“届时，你便是这世间第一人，天地之大，却是再无你不能去得的地方啦。”
这份诱惑可谓是肤浅至极，任谁都会感觉其中有诈。
但是，你心中却隐隐有一股感觉。
——他并未说谎。`,
    options: [
      { label: '拒绝', next: 'peiRefuse' }
    ]
  },
  peiRefuse: {
    speaker: '天 残',
    battleOnNext: 'whiteRobe',
    text: () => `“是也，是也，看来你我确非一路人。”
你断然拒绝，他却似乎早有预料一般点了点头。
“既然如此......”
他忽地睁开眼睛，周围原本已经退去的白衣怪人们忽然群起而攻之！`,
    options: []
  },
  baiYiVictory: {
    speaker: '旁 白',
    finishPeiStory: true,
    text: () => `“......”
天残看着地上七零八落的白衣怪人，陷入沉思。
“确是，杀你不得.......”
与他相斗的裴文秀气喘吁吁，他却气息平稳，似乎尚未使出全力。
他忽然长叹一口气，缓缓道。
“清秋，我们走吧。”
“.......”
闻言，一直在旁边观战的孟清秋眼中闪过几缕哀意，良久之后方才答道。
“是。”
你们和裴文秀眼睁睁地看着他们离去，却是再无余力阻拦。`,
    options: []
  },

  npcLiQianyuan: {
    speaker: '李 乾 元',
    text: () => {
      if (storyFlags.departUnlocked) {
        return storyFlags.farewellLiQianyuan
          ? '“放心去吧，赵家村有我护着。”'
          : '李乾元正站在院中清点书卷，见你到来，微微颔首。';
      }
      if (storyFlags.xuanlanLearned) {
        return '李乾元正负手立于庭前，见你走来，神色温和地点了点头。';
      }
      return NPC_DEFS.liQianyuan.greeting;
    },
    options: [
      { label: '切磋', action: 'spar', npc: 'liQianyuan', hide: () => !!storyFlags.xuanlanLearned },
      { label: '招式讲解', action: 'teachMartial', hide: () => !storyFlags.xuanlanLearned },
      { label: '道别', next: 'farewellLiQianyuan', hide: () => !storyFlags.departUnlocked || !!storyFlags.farewellLiQianyuan },
      { label: '离开', action: 'leave' }
    ]
  },

  /* ================= 白衣怪人战后 · 裴文秀 ================= */
  peiPostStart: {
    speaker: '裴 文 秀',
    text: () => `“兄长，你没事吧？”
裴文秀关切地看着你，从袖口中探出指尖，想要给你把脉。
“慢着——！”
一旁的夏扑萤警觉地扑了过来，挡在你的身前。
“你，你，你谁啊？！”
“突然出现，又装出十分好心的样子，谁知道你是不是心怀鬼胎！”
眼见自己被怀疑，裴文秀也不生气，莞尔道。
“抱歉，是文秀失礼了。”
她收回手，见你气色如常，已知你并无大碍。
“兄长，此间事了，这赵家村....却是不能再待了。”`,
    options: [
      { label: '....为什么？', next: 'peiPostWhy' }
    ]
  },
  peiPostWhy: {
    speaker: '裴 文 秀',
    text: () => `“莲教的人既然已经盯上了你，便会千方百计想要取你性命，兄长若继续留在赵家村，只恐村内永无宁日。”`,
    options: [
      { label: '即使离去，也不代表莲教就不会对村子出手', next: 'peiPostVillageSafe' }
    ]
  },
  peiPostVillageSafe: {
    speaker: '裴 文 秀',
    text: () => `“兄长是担心莲教以村民性命为要挟吗？”
裴文秀微微颔首，随即道。
“有乾元先生在，莲教想要攻入此地也并非易事，只要兄长不在，以天残的性子，想来不会再大动干戈地入侵此地。”
“另外文秀也已经以书信向附近的一位前辈求援了，有那位前辈在，必可保赵家村无虞。”`,
    options: [
      { label: '前辈？', next: 'peiPostSenior' }
    ]
  },
  peiPostSenior: {
    speaker: '裴 文 秀',
    text: () => `“嗯，很厉害的前辈。”
裴文秀笑道。`,
    options: [
      { label: '有多厉害？', next: 'peiPostSeniorLevel' }
    ]
  },
  peiPostSeniorLevel: {
    speaker: '裴 文 秀',
    text: () => `“.....文秀与之相比，却如萤火逐月。”
裴文秀的表情有些复杂，其中既有崇敬，却也有几分愧色。`,
    options: [
      { label: '离开这里，又该往何处呢', next: 'peiPostDestination' }
    ]
  },
  peiPostDestination: {
    speaker: '裴 文 秀',
    text: () => `“京城。”
似乎早就准备好了答案，裴文秀脱口而出。
“三绝中的'书’便在京城，若能得到它，兄长的武功定然能够更上一层楼。”
“若能集齐三绝，即使是天残也.......”`,
    options: [
      { label: '原来你的目的是想让我去对付天残', next: 'peiPostPurpose' }
    ]
  },
  peiPostPurpose: {
    speaker: '裴 文 秀',
    text: () => `“........确是如此。”
目的被揭穿，裴文秀的脸上泛起几抹羞红，乖巧道。
“文秀并非有意隐瞒，对不起.......”
你还没说话，夏扑萤便气冲冲地捏起了裴文秀的脸。
“哈？！你在说什么傻话！竟然要我${callName()}去跟那个变态打！凭什么！”
裴文秀也不反抗，任由她捏着脸，自顾自地道。
“唔唔......兄长你命数非凡，即使一心想要避世不出，像今天这样的麻烦也会一直接连不断地找上门来的。”
“文秀，文秀会帮助兄长的，只要兄长答应，文秀定会倾尽全力帮助兄长的，求求你了嘛.....痛！”
裴文秀扑打着手，在夏扑萤的魔掌下挣扎。`,
    options: [
      { label: '答应她', next: 'peiPostAgree' }
    ]
  },
  peiPostAgree: {
    speaker: '裴 文 秀',
    finishPeiPostTalk: true,
    text: () => `听见你答应，裴文秀立即喜笑颜开，只是这幅表情在那被扯来扯去的脸蛋上显得有些滑稽。
“嘿嘿，那就这么说定啦。”
眼瞅着夏扑萤又要发难，裴文秀赶忙补充道。
“夏姑娘，你难道不想和兄长一道，四处游山玩水吗？赵家村虽然安逸，日子久了，却也有些平淡乏味吧？”
一语中的，夏扑萤脸上的气愤瞬间消失不见。
她松开手，煞有其事般地围着裴文秀转起圈，沉思起来。
片刻后，她可怜巴巴地投入你的怀中，开口道。
“${brotherSister()}！我们什么时候出发？”
“........”`,
    options: []
  },

  /* ================= 赵家村道别剧情 ================= */
  farewellTiezhu: {
    speaker: '赵 铁 柱',
    farewellEffect: 'tiezhu',
    text: () => `“要走了吗？”
你与他相视无言，片刻后，赵铁柱取出一块玉佩，将其系在你的腰间。
“家里传下来的，可以温养气血。”
他拍了拍你的肩膀，露出微笑。
（根骨 +2，气血恢复 +10）`,
    options: []
  },
  farewellShip: {
    speaker: '赵 十 二',
    farewellEffect: 'ship',
    text: () => `“哎哟，夏扑萤那小祖宗终于要走了？这赵家村总算能清净下来了。”
赵十二乐呵呵的，让你稍等片刻，转身走回屋中取出一壶酒。
“蛇胆酒，泡了两个月，送你了。”
“.....来日方长，没事常回来看看。”
（内力 +30）`,
    options: []
  },
  farewellDaifu: {
    speaker: '赵 大 夫',
    farewellEffect: 'daifu',
    text: () => `“.....”
看见你来了，老人微微一笑，没有提你要离开的事，而是如往常一般跟你讲解起了医术。
${storyFlags.farewellDaifuJinzhen ? '（定力 +1，医术 +20，学会了特技：金针渡穴）' : '（定力 +1，医术 +20）'}`,
    options: [
      { label: '（继续）', next: 'farewellDaifuEnd' }
    ]
  },
  farewellDaifuEnd: {
    speaker: '赵 大 夫',
    text: () => `讲完以后，他才慢悠悠地嘱咐起来。
“此去京城，路途遥远，可要多加小心。”
“顾好自己，若有余力的话，再帮帮他人，行好事，积善缘。”
他摸了摸你的脑袋。
“去吧。”`,
    options: []
  },
  farewellLiQianyuan: {
    speaker: '李 乾 元',
    farewellEffect: 'liQianyuan',
    text: () => `刚走进书院，你就看见院子里躺倒着好些白衣怪人，一动不动。
看来这里也是莲教袭击的目标之一。
瞧见你来了，李乾元的表情有些尴尬。
“抱歉，莲教来时我没能帮上忙，先前我还跟你说不用担心.....若不是裴姑娘来援，唉，惭愧惭愧.......”
“如今说这些也是于事无补，我便将我对武功的些许见解告知于你，或许能派上些用场吧。”
（悟性 +3，定力 +1）`,
    options: [
      { label: '（继续）', next: 'farewellLiQianyuanEnd' }
    ]
  },
  farewellLiQianyuanEnd: {
    speaker: '李 乾 元',
    text: () => `讲授过后，他接着道。
“放心去吧，我李乾元一定会竭尽全力护住村中百姓。”
“或许再见时，你便已经是天下第一了。”
仿佛是看到了那样的未来，李乾元的脸上流露出几分感慨。`,
    options: []
  },
  farewellShutong: {
    speaker: '书 童',
    farewellEffect: 'shutong',
    text: () => `“.......”
“.......”
“.......”
“干嘛？！你不会还想从我这拿东西吧！”
书童愤愤地看着你。
“我没有东西给你！快走啦！”
你表示不交出好东西就揍他。
“........”
“给你.......”
书童给了你一本武学心得。
（获得：武学心得 ×1）`,
    options: [
      { label: '继续勒索', next: 'farewellShutongExtort' },
      { label: '见好就收', action: 'leave' }
    ]
  },
  farewellShutongExtort: {
    speaker: '书 童',
    farewellEffect: 'shutongExtort',
    text: () => `“........”
见你抬起拳头，书童只好哭着鼻子再给了你一本武学心得。
（获得：武学心得 ×1）`,
    options: []
  },

  /* ================= 马车 ================= */
  carriageXia: {
    speaker: '夏 扑 萤',
    text: () => `“哈哈哈~好好玩~”
夏扑萤趴在车窗边，不顾车夫的劝阻将脑袋探出，朝过路的人挥舞着手中的炊饼。
直到听见你的呼唤，她才乖乖缩回身子。`,
    options: [
      { label: '摸头', next: 'carriageXiaPat' },
      { label: '离开', action: 'leave' }
    ]
  },
  carriageXiaPat: {
    speaker: '夏 扑 萤',
    text: () => `“.....诶？”
你突然摸起她的脑袋，她愣了愣，反应过来后便心满意足地闭上眼睛，蹭起你的手掌。
“嘿嘿~”`,
    options: []
  },
  carriagePei: {
    speaker: '裴 文 秀',
    text: () => `“兄长......”
裴文秀看着你，眼神之中混杂着说不出的意味。
“我欠你的，实在太多........”`,
    options: [
      { label: '为何称我为兄长？', next: 'carriagePeiBrother', hide: () => player.gender !== '女' },
      { label: '询问她的事', next: 'carriagePeiAbout' },
      { label: '询问莲教的事', next: 'carriagePeiLotus' },
      { label: '离开', action: 'leave' }
    ]
  },
  carriagePeiBrother: {
    speaker: '裴 文 秀',
    text: () => `“嗯？”
裴文秀眨了眨眼，嘴角缓缓扬起，露出狡黠的微笑。
“有什么不好吗。”
“姊，女兄也，你既比我年长，我称呼你一声兄长，亦不违礼法。”
“还是说......兄长嫌我愚笨，不肯认我这个妹妹？”
她故作委屈地瞥向它处，看来这称呼你是无论如何都只能认下了。`,
    options: []
  },
  carriagePeiAbout: {
    speaker: '裴 文 秀',
    text: () => `“....我的事？”
裴文秀有些诧异，随即莞尔道。
“是文秀不好，近日思虑苦多，竟是忘记向兄长介绍一下自己了。”
“小女子裴文秀，父亲....便是那鼎鼎大名的裴清晏了。”
她的脸上闪过一丝黯然，紧接着便被她很好地隐藏了起来。
“父亲生性固执，能够说动他改变主意的人，便只有我的母亲而已——当年的落雁山之战，也是经过母亲的劝说，他才最终决定出手。”
“父亲一生钟情于诗书风雅，对于除此之外的事物，却是无暇他顾。”
“因此，从小我便跟着爷爷生活。”`,
    options: [
      { label: '你的母亲呢？', next: 'carriagePeiMother' }
    ]
  },
  carriagePeiMother: {
    speaker: '裴 文 秀',
    text: () => `“......母亲她.....最终还是选择陪伴在父亲身边。”
裴文秀露出苦涩的笑容，手指也不由自主地将衣服攥紧了些。
“做一对神仙眷侣，自然也是极好的。”`,
    options: [
      { label: '生而不养，枉为父母', next: 'carriagePeiAboutAngry' },
      { label: '......', next: 'carriagePeiAboutSilent' }
    ]
  },
  carriagePeiAboutAngry: {
    speaker: '裴 文 秀',
    peiBondDelta: 20,
    peiBondFlag: 'carriagePeiAboutBond',
    text: () => `“......”
裴文秀看着你愤愤不平的表情，一时之间有些愣神。
片刻后，她笑着道。
“至少文秀被生下来后，交了许多意气相投的朋友，有一个对我千般万般好的爷爷，还有兄长你......我想我已经比太多人幸运，却是不敢奢求过多。”
（裴文秀羁绊 +20）`,
    options: []
  },
  carriagePeiAboutSilent: {
    speaker: '裴 文 秀',
    text: () => `“算啦，不提这些了，我可不想刚将兄长拐上贼船，就对着你大倒苦水呢。”
她朝你眨了眨眼睛，嘻嘻笑道。`,
    options: []
  },
  carriagePeiLotus: {
    speaker: '裴 文 秀',
    text: () => `“莲教......怎么说呢.......”
裴文秀似是被你的问题难住了，陷入纠结之中。
良久过后，她终于想出了一个能让自己满意的答案，点了点头，认真道。
“莲教就是一群大坏蛋！”
“.......”`,
    options: [
      { label: '怎么个坏法', next: 'carriagePeiLotusEvil' }
    ]
  },
  carriagePeiLotusEvil: {
    speaker: '裴 文 秀',
    text: () => `“莲教声称三五年之间，大宋必遭浩劫，为了挽救国家，必须先统一武林，将正邪各派整合起来，共抗外敌。”
“可如今国家昌盛，政治尚且清明，百姓们也都安居乐业，哪里瞧得出衰退之象？”
“说一千道一万，这些只不过是天残用来遮掩自己野心的幌子罢了，就和他的父亲王天生一样。”
“更别提莲教为了统一武林，用的尽是些见不得人的龌龊手段了。”`,
    options: [
      { label: '王天生？', next: 'carriagePeiWangTiansheng' }
    ]
  },
  carriagePeiWangTiansheng: {
    speaker: '裴 文 秀',
    text: () => `“王天生.....就是二十年前在落雁山上被我父亲枭首的莲教前首领。”
“此人生性洒脱，天赋异禀，又颇具将者之风，若不是死于父亲之手，或许当真给他统一了武林也说不定。”`,
    options: [
      { label: '看来你与莲教确实渊源颇深', next: 'carriagePeiLotusOrigin' }
    ]
  },
  carriagePeiLotusOrigin: {
    speaker: '裴 文 秀',
    peiBondDelta: 10,
    peiBondFlag: 'carriagePeiLotusBond',
    text: () => `“哈哈。”
裴文秀自嘲般地笑了笑。
“文秀不敢欺瞒兄长，自父亲去世、母亲亦随之而去后，便常常有武林前辈找上门来，请文秀出面组织联盟，统领各门各派共抗莲教。”
“可文秀哪有那般本事，论艺，文秀弗如父亲远甚，论武.....亦不外如是。”
“父亲留下的三绝，我身为女儿，曾阅过不下千回，却是丝毫不能领悟.......”
“昔日父亲阵斩王天生，如今我却远不是天残的对手，又有何脸面领导众人。”
她的表情变得落寞，虽然和你们一同挤在这车厢里，那单薄的身形却显得那么孤独。
一时之间，对于她如此亲昵你的缘由，你似乎有所明悟。
（裴文秀羁绊 +10）`,
    options: []
  },

  /* ================= 京城住处 · 裴文秀 ================= */
  capitalPeiTalk: {
    speaker: '旁 白',
    unlockFarm: true,
    text: () => `你们终于抵达了住处，之后便要在这小宅待上好一段时日了。
小宅虽不大，可要容下你们三人倒也绰绰有余。
裴文秀十分娴熟地打扫起来，仅仅一炷香的功夫，便不再见一丝灰尘。
据她所说，这一年来，她都一个人住在这里，虽有闲钱，却不喜人伺候，因此家务琐事便都由她自己一手操办了。
她也不觉得麻烦，只说在打扫时感觉格外安心。
后院有一处农田，裴文秀说你想的话可以在那里随意种些蔬果，你仔细瞧了瞧，田地被照料得极好，比之村里的田地，犹有过之。（提示：解锁了农田）（提示：解锁了技艺“农夫”）
裴文秀一边探查着“书”的下落，一边还能将小宅中的各项事务操持得极好，你和夏扑萤倒是比在赵家村时还要清闲上几分了。
令你意外的是，夏扑萤这几日格外老实，白天乖乖待在家里，晚上竟也不偷溜出去，亦不再整日黏着你了。
她一有空就扑进房间里，说是要读书，还总是不让你瞧。
你问起裴文秀，她也只是莞尔一笑，避而不答。
这样的日子过了几天，你却是有些不习惯，便决定去城里转转。`,
    options: []
  },

  /* ================= 京城西巷 · 青城三战 ================= */
  qingchengDiziIntro: {
    speaker: '旁 白',
    text: () => `青城弟子，走在街上用鼻孔看人，牛气哄哄的，要不要揍他一顿？`,
    options: [
      { label: '揍他丫的', action: 'qingchengDiziBattle' },
      { label: '离开', action: 'leave' }
    ]
  },
  qingchengDiziWin: {
    speaker: '青城弟子',
    text: () => `“可恶！有本事你别跑！我去叫我师叔来！”
他狼狈地逃走，你原本打算追上去再揍他一顿，却见他身上掉下来一本秘籍，你捡起来一瞧，竟是《太乙伏魔剑》。
回过神来时，已经不见那人身影。`,
    options: [],
    onEnd: () => {
      if (!storyFlags.qingchengDiziDefeated) {
        storyFlags.qingchengDiziDefeated = true;
        grantWestAlleySkill('taiyi');
        updateCapitalNpcs();
        saveGame();
        showToast('你学会了《太乙伏魔剑》');
      }
    }
  },
  qingchengDiziLose: {
    speaker: '青城弟子',
    text: () => `“哼！看你还敢不敢欺负我们青城弟子！”`,
    options: []
  },

  shishuIntro: {
    speaker: '青城壮汉',
    text: () => `你面前站着个魁梧的壮汉，仿佛有两层楼那么高，身上的道袍都快被撑破了。
他怒气冲冲地瞪着你，看起来凶神恶煞的，完全没有修道之人的样子。
“喂，小不点，就是你欺负我们青城山的人？”
“什么废话也不用说，今天你必须给我一个交代！”`,
    options: [
      { label: '谁怕谁！', action: 'qingchengZhuanghanBattle' },
      { label: '逃跑！', next: 'shishuRun', onSelect: () => { storyFlags.qingchengShishuRan = true; saveGame(); } }
    ]
  },
  shishuRun: {
    speaker: '青城壮汉',
    text: () => `“靠！有本事欺负人，有本事别跑啊！”
壮汉看着你逃窜的背影叫骂着，好在他并没有追上来。`,
    options: []
  },
  shishuRetry: {
    speaker: '青城壮汉',
    text: () => `“哟呵，你还敢回来？”`,
    options: [
      { label: '揍他丫的！', action: 'qingchengZhuanghanBattle' },
      { label: '逃跑！', next: 'shishuRun', onSelect: () => { storyFlags.qingchengShishuRan = true; saveGame(); } }
    ]
  },
  shishuWin: {
    speaker: '青城壮汉',
    text: () => `“我擦！这么能打？！”
壮汉被你打得连连后退，毫无招架之力，只得弃剑投降。
“别打了，别打了，我错了！”
正所谓好汉不吃眼前亏，他一个滑跪跪在你的身前，连连求饶。`,
    options: [
      { label: '继续揍他', next: 'shishuWinHit' },
      { label: '放他一马', next: 'shishuWinSpare' }
    ]
  },
  shishuWinHit: {
    speaker: '旁 白',
    text: () => `“诶？！”
他不可置信地看着你，紧接着又挨了一顿胖揍。
“靠，有本事你别跑！我去叫我师叔来给我讨回公道！”
一番惨无人道的欺凌过后，他鼻青脸肿地放下狠话，逃走了。
......
壮汉似乎也没有察觉到自己身上掉下了一本秘籍......
你捡起来一瞧，上面写着《凌虚步》。`,
    options: [],
    onEnd: () => {
      if (!storyFlags.qingchengShishuDefeated) {
        completeShishuStage(false);
        showToast('你学会了凌虚步');
      }
    }
  },
  shishuWinSpare: {
    speaker: '旁 白',
    text: () => `“多谢少侠！多谢少侠！”
他感激涕零地对你拜了几拜，起身跑走了。
就在你渐渐看不见他的身影时，远处却忽然传来了他的声音。
“哈哈哈哈！有本事你别跑！我去叫我师叔来给我讨回公道！”
......
壮汉似乎也没有察觉到自己身上掉下了一本秘籍......
你捡起来一瞧，上面写着《凌虚步》。`,
    options: [],
    onEnd: () => {
      if (!storyFlags.qingchengShishuDefeated) {
        completeShishuStage(true);
        showToastSequence(['道渺渺羁绊+20', '你学会了凌虚步']);
      }
    }
  },
  shishuLose: {
    speaker: '青城壮汉',
    text: () => `“臭小鬼，现在知道一山还比一山高了吧！滚回去再练练吧！别天天仗着武力欺负人！”`,
    options: []
  },

  laoShishuIntro: {
    speaker: '道 渺 渺',
    text: () => `“.......”
出乎你意料，站在你面前的并非是预想中老气横秋的长者，而是看起来只到你腰间高的小女孩。
她穿着明显过分宽大的道袍，袍子的下摆和袖口都拖曳在地上........不对？！
你察觉到非常违和的情况，不禁眉头一挑。
下摆和袖口......看似拖曳在地上，实则微微鼓起，与地面有着较为明显的空隙。
这已经不是一句内功深厚就能解释的了。
女孩缓缓抬起头，那张脸上面无表情，却又能叫人看出几分慵懒。
她就这么仰望着你，从口中淡淡吐出一个字。
“打。”`,
    options: [],
    battleOnNext: 'daoMiaomiao'
  },
  laoShishuRematch: {
    speaker: '道 渺 渺',
    text: () => `道渺渺仍静静立在巷口，宽大的道袍下摆悬于地面。
她懒洋洋地抬眼看了你一眼，淡淡道：
“还打么。”`,
    options: [
      { label: '请老师叔赐教！', action: 'daoMiaomiaoBattle' },
      { label: '离开', action: 'leave' }
    ]
  },
  laoShishuWin: {
    speaker: '道 渺 渺',
    text: () => `“.....”
她微微一笑。
“不错。”
你能感觉到她并没有使出全力，恐怕她真正的实力甚至远在裴文秀之上。
女孩转身向来处走去，随手抛给你一本秘籍。
“送你。”
你接住秘籍，定睛一看——是《玉虚功》。`,
    options: [],
    onEnd: () => {
      if (!storyFlags.yuxuObtained) {
        storyFlags.yuxuObtained = true;
        grantWestAlleySkill('yuxu');
        updateCapitalNpcs();
        saveGame();
        showToast('你学会了《玉虚功》');
      }
    }
  },
  laoShishuWinRepeat: {
    speaker: '道 渺 渺',
    text: () => `“.....”
她微微一笑。
“不错。”`,
    options: []
  },
  laoShishuLoseFirst: {
    speaker: '道 渺 渺',
    text: () => `“........”
她摇了摇头，但随即又点着嘴唇，轻轻点头。
“尚可。”
女孩转身向来处走去，随手抛给你一本秘籍。
“送你。”
你接住秘籍，定睛一看——是《玉虚功》。`,
    options: [],
    onEnd: () => {
      if (!storyFlags.yuxuObtained) {
        storyFlags.yuxuObtained = true;
        grantWestAlleySkill('yuxu');
        updateCapitalNpcs();
        saveGame();
        showToast('你学会了《玉虚功》');
      }
    }
  },
  laoShishuLoseRepeat: {
    speaker: '道 渺 渺',
    text: () => `“........”
她轻轻摇了摇头。`,
    options: []
  },

  /* ================= 京城天街 · 踉跄 ================= */
  tianjieStumble: {
    speaker: '旁 白',
    onEnter: () => {
      if (!storyFlags.tianjieStumbleDone) {
        storyFlags.tianjieStumbleDone = true;
        updateCapitalNpcs();
        saveGame();
      }
    },
    text: () => `你在天街上闲逛，好奇地左右张望，只觉眼前所见都稀奇得紧。
——啪嗒
“唉呀？！对不起！对不起！”
一时不慎，竟不小心撞到了人。
与你相撞之人光顾着点头道歉，看不清样貌。
听声音，尚显几分稚嫩，似乎是与你年纪相仿的少女。
“那个，虽然很对不起你.....但是我还有急事，就先走了！抱歉！”
话音刚落，她匆匆忙忙地就绕开你跑走了。
你若有所悟地摸了摸怀中，果然，钱袋没了。
“........”
花开两朵，各表一枝。
“嘿嘿~那家伙虽然看起来呆头呆脑的，衣饰却华贵得很，一看就是突然得到泼天富贵的傻蛋。”
少女钻进阴暗的小巷里，迫不及待地打开你的钱袋查看。
“.....诶？”
下一瞬间，她的表情凝固了。
她缓缓抽出手，只见原本白净的手掌之间，忽然变得鲜血横溢。
“痛哇哇哇哇！！！！！！！”
“为什么会有人在钱袋里做机关啊喂！不怕拿钱的时候手被捅穿吗喂？！小二哥看到了会吓死的啊！”
她泪眼花花地拔出手掌间的铁刺，从腰间的布包中取出些许止血散撒上，再小心翼翼地包扎好。
“而且，为什么只有一两张小银票啊，比我还穷诶！”
少女气鼓鼓地摸向怀中。
“诶.......”
“骗人的吧.......”
“真的假的........”
摸了好半天，少女的脸色变得越来越差。
“——我的钱袋呢！！！！”
另一边，你捡起了掉落地上的绣花钱袋，翻开一看，却是有着好几张大额银票。
这下赚了。
至于那个被你的好妹妹以“万一被人偷走了怎么办”为由，胡乱装了好几个机关的钱袋..........
——再也不要回来了。`,
    options: []
  },

  /* ================= 京城天街 · 凤年楼 ================= */
  tianjieFengnianlou: {
    speaker: '旁 白',
    text: () => `你路过天街最煊赫的酒楼——凤年楼，只见里面吵吵嚷嚷的，时不时传出几句骂声，似乎是起了什么纷争。`,
    options: [
      { label: '进去劝和', next: 'tianjieFengnianlouFall' },
      { label: '莫管闲事', next: 'tianjieFengnianlouFall' },
      { label: '进去把两边都骂一顿，然后逃跑', next: 'tianjieFengnianlouFall' }
    ]
  },
  tianjieFengnianlouFall: {
    speaker: '旁 白',
    text: () => `你刚要有所动作，只听呲啦一声，高楼的窗台上忽然摔落下一道人影。
“啊啊啊啊啊啊啊！！！！小心啊！！！！！！”`,
    options: [
      {
        label: '接住',
        next: () => (getTotalCon() * 2 + getTotalNeiLi() > 1500 ? 'tianjieFnlCatchOk' : 'tianjieFnlCatchFail')
      },
      {
        label: '踹回去',
        next: () => (getTotalCon() * 2 + getTotalNeiLi() > 2500 ? 'tianjieFnlKickOk' : 'tianjieFnlKickFail')
      },
      {
        label: '避开',
        next: () => (getEvasionRate() > 0.5 ? 'tianjieFnlDodgeOk' : 'tianjieFnlDodgeFail')
      }
    ]
  },
  tianjieFnlCatchOk: {
    speaker: '旁 白',
    onEnter: () => {
      if (!storyFlags.tianjieFengnianlouDone) {
        storyFlags.tianjieFengnianlouDone = true;
        player.bondLongZhen = (Number(player.bondLongZhen) || 0) + 20;
        updateCapitalNpcs();
        saveGame();
      }
    },
    text: () => `你连抬脚的功夫都懒得废，手一伸，轻而易举地接住了他。
“.......”
你与他大眼瞪小眼，几息功夫过去，他的脸上忽地泛起几分羞红。
“咳咳！”
他连忙从你怀中尴尬地脱离出来。
你仔细一瞧，竟是个丰神俊朗的少年。
身形谈不上高大魁梧，却透露着几分精悍之气，似有千钧之力、偏又隐而不发。`,
    options: [],
    nextOnClick: 'tianjieFnlEnd'
  },
  tianjieFnlCatchFail: {
    speaker: '旁 白',
    onEnter: () => {
      if (!storyFlags.tianjieFengnianlouDone) {
        storyFlags.tianjieFengnianlouDone = true;
        updateCapitalNpcs();
        saveGame();
      }
    },
    text: () => `你想要接住他，但眼见他落得离你越来越近，心中却忽然涌起不妙的预感。
凭你的气力，似乎接不住他。
就在你以为这下完蛋了的时候，那人眼见自己就要砸到你身上，忽地深吸一口气，强行在半空中扭转身子，翻旋起来，以险之又险的距离与你擦身而过，摔倒在地上。
“好险好险.....你没事吧？”
坠落之人缓缓从地上爬起，心有余悸。
他那一袭白衣之上全是泥尘，样子狼狈不堪。
可若仔细一瞧，亦能辨出狼狈之下所掩藏着的，是个丰神俊朗的少年。
身形谈不上高大魁梧，却透露着几分精悍之气，似有千钧之力、偏又隐而不发。`,
    options: [],
    nextOnClick: 'tianjieFnlEnd'
  },
  tianjieFnlKickOk: {
    speaker: '旁 白',
    onEnter: () => {
      if (!storyFlags.tianjieFengnianlouDone) {
        storyFlags.tianjieFengnianlouDone = true;
        player.bondGuXianchan = (Number(player.bondGuXianchan) || 0) + 20;
        storyFlags.airCujuSwitch = true;
        updateCapitalNpcs();
        saveGame();
      }
    },
    text: () => `你的脸上毫无惧色，纵身而起，迎着那道下坠的人影就是一脚。
“诶诶诶诶？！！！！”
这一脚结结实实地落在对方身上，将其踹回窗台的方向。
他一脸懵逼，还没反应过来发生了什么，紧接着就又被窗台处的倩丽身影一记侧踢，飞踹回了你的方向。
你也丝毫没有客气的打算，抬腿就又是一脚。
就这么和另一人玩起了空中蹴鞠。
“呜啊？！噗——！”
“靠！你们还有没有公德——噗哇！！！！”
那小子也是耐揍得紧，被你们这般折磨，却还有力气开口谴责。
一番折腾后，窗台上那人似乎是玩够了，轻哼一声，一记回旋踢将“蹴鞠”踢至旁处，而后回身走入房中。
你也懒得去接，便任由“蹴鞠”扑腾一声落在地上。
半晌过后，“蹴鞠”缓缓爬起，你仔细一瞧，竟是个丰神俊朗的少年。
身形谈不上高大魁梧，却透露着几分精悍之气，似有千钧之力、偏又隐而不发。`,
    options: [],
    nextOnClick: 'tianjieFnlEnd'
  },
  tianjieFnlKickFail: {
    speaker: '旁 白',
    onEnter: () => {
      if (!storyFlags.tianjieFengnianlouDone) {
        storyFlags.tianjieFengnianlouDone = true;
        updateCapitalNpcs();
        saveGame();
      }
    },
    text: () => `你的脸上毫无惧色，纵身而起，迎着那道下坠的人影就是一脚。
“诶诶诶诶？！！！！”
然而，你高估了自己的气力。
这一脚结结实实地落在对方身上，但是却没能将其踹回，反倒是你们两人双双砸落到了地面上。
不过也多亏了这一脚，至少你不用落得被人砸中而重伤倒地的下场了。
“咳咳咳......”
那人狼狈地从地上爬起，发觉自己压在你身上，赶忙跳至一旁，担心道。
“你，你没事吧？！”
你仔细一瞧，竟是个丰神俊朗的少年。
身形谈不上高大魁梧，却透露着几分精悍之气，似有千钧之力、偏又隐而不发。`,
    options: [],
    nextOnClick: 'tianjieFnlEnd'
  },
  tianjieFnlDodgeOk: {
    speaker: '旁 白',
    onEnter: () => {
      if (!storyFlags.tianjieFengnianlouDone) {
        storyFlags.tianjieFengnianlouDone = true;
        player.bondLongZhen = (Number(player.bondLongZhen) || 0) + 10;
        updateCapitalNpcs();
        saveGame();
      }
    },
    text: () => `你轻轻一踏，巧妙地避开了坠落的人影，让他摔了个狗啃泥。
“咳咳咳，你没事吧？”
坠落之人缓缓从地上爬起。
他那一袭白衣之上全是泥尘，样子狼狈不堪。
可若仔细一瞧，亦能辨出狼狈之下所掩藏着的，是个丰神俊朗的少年。
身形谈不上高大魁梧，却透露着几分精悍之气，似有千钧之力、偏又隐而不发。
“身手不错嘛，真有你的。”
他乐呵呵道。`,
    options: [],
    nextOnClick: 'tianjieFnlEnd'
  },
  tianjieFnlDodgeFail: {
    speaker: '旁 白',
    onEnter: () => {
      if (!storyFlags.tianjieFengnianlouDone) {
        storyFlags.tianjieFengnianlouDone = true;
        updateCapitalNpcs();
        saveGame();
      }
    },
    text: () => `你想要避开，可惜轻功底子不佳，没能及时躲开。
就在你以为这下完蛋了的时候，那人眼见自己就要砸到你身上，忽地深吸一口气，强行在半空中扭转身子，翻旋起来，以险之又险的距离与你擦身而过，摔倒在地上。
“好险好险.....你没事吧？”
坠落之人缓缓从地上爬起，心有余悸。
他那一袭白衣之上全是泥尘，样子狼狈不堪。
可若仔细一瞧，亦能辨出狼狈之下所掩藏着的，是个丰神俊朗的少年。
身形谈不上高大魁梧，却透露着几分精悍之气，似有千钧之力、偏又隐而不发。`,
    options: [],
    nextOnClick: 'tianjieFnlEnd'
  },
  tianjieFnlEnd: {
    speaker: '旁 白',
    onEnter: () => {
      if (!storyFlags.tianjieFengnianlouDone) {
        storyFlags.tianjieFengnianlouDone = true;
        updateCapitalNpcs();
        saveGame();
      }
    },
    text: () => `少年从容地拍了拍衣服上的尘土，随即转过身指着已经空无一人的窗台处破口大骂。
“顾衔蝉，我XXX！”
“........”
没能等来任何回应，少年有些尴尬地保持着动作。
眼见路人纷纷侧目，他咳嗽一声，向周围一拱手，接着便撒开腿、飞也似地逃走了。`,
    options: []
  },

  /* ================= 京城住处 · 裴文秀（天街归来） ================= */
  capitalPeiReturn: {
    speaker: '裴 文 秀',
    text: () => `“啊，兄长，您回来啦。”
正在扫着院子落花的裴文秀瞧见你归来的身影，翩然一笑。
“怎么样，玩得还开心吗？”
“.......”
你一时之间不知该如何作答，便摇了摇头。
“哈哈~这样啊~”
裴文秀的笑容似乎变得更灿烂了些，嫣然道。
“兄长虽然嘴上不说，但眉宇之间还是隐隐流露出几分喜色呢。”
“想来是遇到了些趣事吧。”`,
    options: [
      { label: '问起夏扑萤的事', next: 'capitalPeiReturnXia' }
    ]
  },
  capitalPeiReturnXia: {
    speaker: '裴 文 秀',
    text: () => `“萤儿吗？”
裴文秀的脸上露出狡黠的笑容。
连昵称都用上了，也不知这俩人何时变得这般亲昵。
“她可是在奋发图强，准备给兄长一份大大的惊喜呢。”
“总之有我照看着，兄长您不用担心啦。”`,
    options: [
      { label: '问起“书”的事', next: 'capitalPeiReturnBook' }
    ]
  },
  capitalPeiReturnBook: {
    speaker: '裴 文 秀',
    onEnter: () => {
      if (!storyFlags.capitalPeiReturnDone) {
        storyFlags.capitalPeiReturnDone = true;
        updateCapitalNpcs();
        saveGame();
      }
    },
    text: () => `“唔嗯.....”
她点着下巴，苦恼道。
“不怎么顺利呢。”
“我打听了好几日，却是不闻‘书’的下落。”
“早知如此，儿时就不该背着爷爷，把‘书’卖掉换钱买糖吃了......”
“........”
似乎无意间听到了什么黑历史。
裴文秀忽然反应过来，俏脸一红，连连摆手道。
“没，没有的事！我，我是说，呃.......都怪爷爷背着我悄悄把‘书’卖掉换酒钱了！”
“哼！没错！爷爷怎么这么坏！太坏了！大坏蛋！”
她翘起鼻子，一边跺脚一边埋怨道。
你不禁在心中对那名未曾谋面的“爷爷”心生几分怜悯。
“兄长你不用操心啦，虽然进展不太顺利，但我也已经找到些线索了，再过些时日应当就有着落了！快，快，你刚回来，一定累慌了吧，快去歇息着，文秀待会便去给你烧水洗洗身子。”
她连推带拉地将你带入屋内。`,
    options: []
  },

  /* ================= 京城住处 · 小偷少女（谢小菊） ================= */
  xieXiaojuIntro: {
    speaker: '小偷少女',
    text: () => `“.......呜哇？！是你！”
一出门，你就看到熟悉的身影。
“快把我的钱袋还回来！”
她气愤地叉着腰，正是那天偷走你钱袋的小偷少女。`,
    options: [
      { label: '你怎么知道我住在这里？', next: 'xieXiaojuHowKnow' },
      { label: '哇！你后面有只在天上飞的猪！', next: 'xieXiaojuPig' },
      { label: '想要的话就自己来拿', next: 'xieXiaojuChallenge' }
    ]
  },
  xieXiaojuChoices: {
    speaker: '小偷少女',
    text: () => `“总、总之！快把我的钱袋还回来！”
她气鼓鼓地盯着你，丝毫没有退让的意思。`,
    options: [
      { label: '你怎么知道我住在这里？', next: 'xieXiaojuHowKnow' },
      { label: '哇！你后面有只在天上飞的猪！', next: 'xieXiaojuPig' },
      { label: '想要的话就自己来拿', next: 'xieXiaojuChallenge' }
    ]
  },
  xieXiaojuHowKnow: {
    speaker: '小偷少女',
    text: () => `“什么啊！我才不知道你住在这里，不要说得好像我特意来找你一样好不好！”`,
    options: [],
    nextOnClick: 'xieXiaojuChoices'
  },
  xieXiaojuPig: {
    speaker: '小偷少女',
    text: () => `“诶？！真的假的？！”
她不敢置信地扭头向身后看去。`,
    options: [
      { label: '就是现在，先手必胜！', action: 'xieXiaojuPreemptBattle' }
    ]
  },
  xieXiaojuChallenge: {
    speaker: '小偷少女',
    text: () => `“可恶，竟然摆出那么嚣张的嘴脸！那我就不客气了！待会你可别喊疼，哼！”`,
    options: [],
    battleOnNext: 'xieXiaoju'
  },
  xieXiaojuWin: {
    speaker: '谢 小 菊',
    text: () => `“哇？！什么鬼！你这家伙还蛮能打的嘛！”
少女被你打得连连后退，也顾不上什么反击，只能狼狈地在院落间逃窜。
“别打啦！别打啦！文秀——救命啊！”
似乎是听见了这边的吵闹，裴文秀从农田那边噔噔噔地跑了过来。
“小菊？！唉呀，兄长，快收手啦。”
裴文秀来到你的身边，一脸好笑地看着小偷少女。
“谢小菊，你又惹什么事了？”
“为什么一上来就咬定是我惹事啊！好过分！文秀秀——！”
看见来人以后，谢小菊立刻跑上前，哭唧唧地扯着裴文秀衣角。
裴文秀却不吃她这套，翻了个白眼，没好气地甩开她的手。
“少来，从小到大哪次不是人家找上门来，我一个人在那里帮你道歉赔罪，你自己倒是溜没影了。”
“嘿嘿但这次不一样，是${player.gender === '女' ? '她' : '他'}偷了我的钱包！”
谢小菊理直气壮地指着你，见她一脸自信的样子，裴文秀好奇地眨了眨眼睛，看向你。
“兄长，到底是怎么回事？”`,
    options: [
      { label: '将事情经过一一道出', next: 'xieXiaojuExplain' }
    ]
  },
  xieXiaojuExplain: {
    speaker: '旁 白',
    text: () => `你的话还没说到一半，预感不妙的谢小菊已经蹑手蹑脚地准备开溜了
“.......谢小菊！！！”
杀气！
这份杀气，甚至比在赵家村独战百人时来得更加浓烈、瘆人！
谢小菊的第二步还没落下，只听唰的一声，银白长剑不偏不倚地嵌进谢小菊前方三寸之地。
“.......呃，有话好好说！千错万错都是我的错呀！文秀大人饶命！”
眼见逃脱无望，谢小菊立刻调转身子，一个滑跪来到裴文秀脚下，抱住她的小腿哭着求饶。
“哼，你长本事了啊，连当街行窃这种事都做得出来了！”
“咳咳，误会，误会呀，啊哈哈”
自知理亏的谢小菊心虚地挪开视线，黑不溜秋的眼珠子转来转去，最终停留在你的身上，陡然发亮。
“${player.gender === '女' ? '大姐头' : '大哥'}！”
她屁颠屁颠地爬到你脚边，嘿嘿笑着将脸蛋往你裤腿上蹭去。
“你快告诉文秀，都是误会，对吧~”
谢小菊仰起小脸，可怜兮兮地望着你，满脸写着“求求你了”四个大字。
“......”`,
    options: [
      {
        label: '确实是误会.....',
        next: 'xieXiaojuChoiceMisunderstand'
      },
      {
        label: '才不是什么误会',
        next: 'xieXiaojuChoiceNot'
      }
    ]
  },
  xieXiaojuChoiceMisunderstand: {
    speaker: '旁 白',
    text: () => `“......”
裴文秀狐疑地挑了挑眉，半晌后叹气道。
“算了，既然兄长你这么说......谢小菊，可别再让我逮到你做这种事！”
听到裴文秀的话，原本还哭丧着脸的谢小菊立刻如蒙大赦一般蹦了起来，信誓旦旦地保证道。
“绝对不会！”
你对此抱持怀疑态度.....
她看你的眼神，似是亮了几分，喜笑颜开地拉起你的手，笑嘻嘻道。
“${brotherSister()}！救命之恩，小女子无以为报！你以后就是我亲${brotherSister()}啦，不，我一定待你比亲${brotherSister()}还亲！”`,
    options: [],
    onEnd: () => {
      if (!storyFlags.xieXiaojuDone) {
        storyFlags.xieXiaojuDone = true;
        storyFlags.xieXiaojuMisunderstand = true;
        player.bondXieXiaoju = (Number(player.bondXieXiaoju) || 0) + 30;
        updateCapitalNpcs();
        saveGame();
        showToast('谢小菊羁绊+30');
      }
    }
  },
  xieXiaojuChoiceNot: {
    speaker: '旁 白',
    text: () => `“......救命啊！！！！”
你的话音未落，谢小菊已经撒开腿朝着院门口狂奔了。
“杀人啦！！！！”
然而还没等她跑出多远，裴文秀的身形已经如同鬼魅一般闪至她的身前，拦住去路。
“你想去哪呀，小菊？”
她微笑道。
“笑面罗刹！”
谢小菊惊恐地指着她的脸，而后便毫无挣扎之力地被裴文秀拖入屋中。
“${brotherSister()}！${brotherSister()}！救命啊！！！”
她朝着你哭喊，而你，只是微笑。`,
    options: [],
    onEnd: () => {
      if (!storyFlags.xieXiaojuDone) {
        storyFlags.xieXiaojuDone = true;
        storyFlags.xieXiaojuMisunderstand = false;
        player.luck = (Number(player.luck) || 0) + 5;
        updateAttrUI();
        updateCapitalNpcs();
        saveGame();
        showToast('定力+5');
      }
    }
  },
  capitalPeiXieTalk: {
    speaker: '裴 文 秀',
    text: () => `“啊，兄长——”
这日，你刚走出房间，便被在院子里扫落叶的裴文秀喊住。
“昨日睡得可还安稳？”
她微微笑道，随即又有些局促地缓缓开口。
“唔...小菊性格顽劣，却是文秀的好友，昨日之事，还望兄长不要太过怪罪她.......”
“别看她那样，却是京城里数一数二的丹青大家哦，就连父亲都曾赞誉过她的画技呢。”`,
    options: [
      { label: '那怎么沦落到在街头行窃了？', next: 'capitalPeiXieTalk2' }
    ]
  },
  capitalPeiXieTalk2: {
    speaker: '裴 文 秀',
    text: () => `闻言，裴文秀的小脸一红，有些为难地开口道。
“咳嗯......小菊虽然画技绝伦，但是却......只画......那个.......”`,
    options: [
      { label: '哪个？', next: 'capitalPeiXieTalk3' }
    ]
  },
  capitalPeiXieTalk3: {
    speaker: '裴 文 秀',
    text: () => `“......春宫图。”
“.....”
见你一脸无语，裴文秀尴尬地咳嗽两声，接着道。
“饶是如此也就算了，她还只画男子的春宫图.......被城里的那些画士和儒生们抨击，说是不合礼教。”
“原本还有些千金小姐会偷偷买她的画，但是自不久前出了那档子事后.......”`,
    options: [
      { label: '什么事？', next: 'capitalPeiXieTalk4' }
    ]
  },
  capitalPeiXieTalk4: {
    speaker: '裴 文 秀',
    text: () => `“.....”
裴文秀踌躇了一会，缓缓道。
“顾家二小姐出嫁以后，私藏的小菊画作被婆家人发现，被......被.....活生生打死了。”`,
    options: [
      { label: '就因为几幅画，便要夺人性命？！简直荒唐！', next: 'capitalPeiXieTalk5' }
    ]
  },
  capitalPeiXieTalk5: {
    speaker: '裴 文 秀',
    text: () => {
      const branchText = storyFlags.xieXiaojuMisunderstand
        ? `言罢，裴文秀莞尔一笑。
“兄长先前既有心护着她，日后便也拜托兄长帮我盯紧着些了，若是她再行此等不轨之事，你狠狠打她屁股便是。”`
        : `言罢，裴文秀莞尔一笑。
“不过我昨日才狠狠收拾了她一顿，想来她也不敢再行此等不轨之事了。”
她的笑容令人如沐春风，可一想到昨天谢小菊那杀猪般的嚎叫，你又不禁有些不寒而栗。`;
      return `“虽然听起来荒唐，但这样的事在京城却算不上少。”
“只不过因为牵扯到了小菊，才传得沸沸扬扬。”
裴文秀叹了口气。
“我的老师曾经说过，为天子者，上承天道，下抚万民，当有如沧海纳百川、青天覆万物之胸襟。”
“可在这天子脚下，却是比何处都来得封闭狭隘。”
她摇摇头，接着道。
“自那以后，便再也没人敢买小菊的画，就连那些卖笔墨纸砚的铺子也都谢绝她入内。”
“我想她会向兄长行窃，或许也有泄愤之意吧。”
“但不管怎么说，错，便是错了。”
${branchText}
“唔....”
裴文秀张了张嘴，似乎还想说些什么，半晌后却又憋了回去。
“算啦，兄长你若有心学画，倒是可以去向小菊请教一二，如此一来，她或许也能安分些吧。”`;
    },
    options: [],
    onEnd: () => {
      if (!storyFlags.capitalPeiXieTalkDone) {
        storyFlags.capitalPeiXieTalkDone = true;
        const branchGain = storyFlags.xieXiaojuMisunderstand ? 20 : 10;
        const totalGain = branchGain + 10;
        player.bondPeiWenxiu = (Number(player.bondPeiWenxiu) || 0) + totalGain;
        updateCapitalNpcs();
        saveGame();
        showToast(`裴文秀羁绊+${totalGain}`);
      }
    }
  },
  tianjieXieXiaojuMenu: {
    speaker: '谢 小 菊',
    text: () => `“嗯？是你呀，怎么啦，有什么事吗？”
你找到她时，她正悠哉悠哉地坐在木箱上，叼着草根，百无聊赖地嚼嚼嚼。`,
    options: [
      { label: '聊天', next: () => (storyFlags.xieChatStoryDone ? 'xieChatRepeat' : 'xieChatFirst1') },
      { label: '学画', action: 'xieLearnPaint' },
      { label: '离开', action: 'leave' }
    ]
  },
  xieChatFirst1: {
    speaker: '谢 小 菊',
    text: () => `“....哈？聊天？”
她有些讶异地瞥了你一眼，随即嘿嘿笑道。
“倒不是讨厌和你聊天。”
“但可惜啦，我这却是没什么话料。”`,
    options: [
      { label: '文秀和我说了你的事', next: 'xieChatFirst2' }
    ]
  },
  xieChatFirst2: {
    speaker: '谢 小 菊',
    text: () => `“........”
她愣了一会，随即瞪大了眼睛。
“哇！那贼婆娘，怎么把别人的私事到处说！”
谢小菊气鼓鼓地吐出草根，抱着胸道。
“我的事没什么好说的啦——”`,
    options: [
      { label: '想知道那件事的后续', next: 'xieChatFirst3' }
    ]
  },
  xieChatFirst3: {
    speaker: '谢 小 菊',
    text: () => `“.......她没跟你说后面发生的事？”
谢小菊有些疑惑地眨了眨眼。
“你当真想知道？”`,
    options: [
      { label: '想', next: 'xieChatFirst4' },
      { label: '不想', next: 'xieChatRefuse' }
    ]
  },
  xieChatRefuse: {
    speaker: '旁 白',
    text: () => `你最终决定不刨根问底，摇了摇头离开。`,
    options: []
  },
  xieChatFirst4: {
    speaker: '谢 小 菊',
    text: () => `“.......”
她踌躇片刻，缓缓道。
“......顾家的大小姐与那位出嫁的二小姐感情极深，自小到大都是同衣同食同寝，两姐妹总是没有分开的时候。”
“原本出嫁的应该是那位大小姐，但她不想嫁人，便在新婚之夜大闹了一番，趁乱逃走。”
“按原定的计划，本应把二小姐也接走的......”
“但事情出了意外.......唉，说起来复杂得很，一句两句说不清啦。”`,
    options: [
      { label: '你知道得还蛮多.....', next: 'xieChatFirst5' }
    ]
  },
  xieChatFirst5: {
    speaker: '谢 小 菊',
    text: () => `“嘿嘿~”
她笑了笑，笑容有些苦涩。
“毕竟，我也是参与者之一。”`,
    options: [
      { label: '后来呢？', next: 'xieChatFirst6' }
    ]
  },
  xieChatFirst6: {
    speaker: '谢 小 菊',
    text: () => `“.....后来，二小姐终究没能逃掉。”
“大小姐不在，那便只能由她顶上婚事，嫁去了那陆家。”
“原本二小姐是宁死不从的，她认的那好义兄在陆家庄内以一当百，好不潇洒。”
“话虽如此，人力终有尽时，为了不让事情没法收场，二小姐最后还是决定替姐姐嫁了。”
她轻佻地朝你挑了挑眉。
“.....大小姐当时还在城外火急火燎地等着妹妹被接出来，消息传到她的耳中时，她既没发怒，也没哭鼻子，只是一言不发地骑着马走了。”
“再回来时，便是一年以后了。”
“我不知道她经历了什么，只知道她的武功突然变得极好极好。”
“回京城的当天，她便闯进顾家，唰唰唰几剑就让当初逼迫姐妹俩的长老们人头落了地。”
她绘声绘色地用手比划着，就好像当时她也在现场一般。
“她接管了顾家，挂了个不管事的家主之名，连一天都不想多等，当晚便找上了陆家，准备把自己妹妹接回来。”
“结果呢，那个时候二小姐早就已经死啦。”
谢小菊叹了口气。
“那一晚，大雨倾盆，那位大小姐呀，就这样提着剑在陆家庄大开杀戒。”
“她剑法通神，杀人靠的却不是剑，而是毒。”
“凡是被那剑尖划过的人，无一不是疯癫了去，求生不得、求死不能。”
“就这样，她用毒把当年逼妹妹嫁人和害死妹妹的人一一找出来折磨致死。哀嚎声传遍了整座京城。”
“.....怎样，不是什么好故事吧。”
谢小菊托着下巴，黑不溜秋的大眼睛一眨不眨地盯着你看。
“呐，你觉得这个故事里，谁最可怜呢？”
还没等你开口作答，她便摇了摇头，叹气道。
“.......算啦，只是个故事而已，你随便听听就好，别放在心上。”
关于这个故事，还有太多未解之谜。
大小姐的武功为什么突飞猛进，官府的人究竟抱持什么态度，还有很多很多......
但无论你怎么问，她都闭口不言了。`,
    options: [],
    onEnd: () => {
      if (!storyFlags.xieChatStoryDone) {
        storyFlags.xieChatStoryDone = true;
        player.bondXieXiaoju = (Number(player.bondXieXiaoju) || 0) + 20;
        player.bondGuXianchan = (Number(player.bondGuXianchan) || 0) + 30;
        if (typeof renderBondPanel === 'function') renderBondPanel();
        saveGame();
        showToast('谢小菊羁绊+20');
        setTimeout(() => showToast('顾衔蝉羁绊+30'), 1400);
      }
    }
  },
  xieChatRepeat: {
    speaker: '谢 小 菊',
    text: () => `“干嘛？”
她眼皮耷拉。
“又要聊天？不要不要，我最讨厌聊天了，你去找别人嘛。”`,
    options: []
  },
  xieLearnPaint1: {
    speaker: '谢 小 菊',
    text: () => `“.......学画？”
她嘴角一抽。
“你认真的？既然你找我学，应该知道我只画....那个吧？”`,
    options: [
      { label: '想学画人物', next: 'xieLearnPaintPortrait' },
      {
        label: '想学画春宫图',
        next: 'xieLearnPaintErotic',
        onSelect: () => {
          if (!storyFlags.danshengUnlocked && !storyFlags.xieLearnEroticBond) {
            storyFlags.xieLearnEroticBond = true;
            player.bondXieXiaoju = (Number(player.bondXieXiaoju) || 0) + 10;
            showToast('谢小菊羁绊+10');
          }
        }
      }
    ]
  },
  xieLearnPaintPortrait: {
    speaker: '谢 小 菊',
    text: () => `“呃....这个倒也不是不行.....”`,
    options: [],
    nextOnClick: 'xieLearnPaintCommon'
  },
  xieLearnPaintErotic: {
    speaker: '谢 小 菊',
    text: () => `“........”
她一脸无语。
“不教不教，要是让文秀知道我教你画这个，她不得劈了我。”
“干嘛用那种表情看着我......”
“......啊啊啊——我知道了啦，我教你怎么画人物吧，这是我的底线了！”`,
    options: [],
    nextOnClick: 'xieLearnPaintCommon'
  },
  xieLearnPaintCommon: {
    speaker: '旁 白',
    text: () => {
      const femaleExtra = player.gender === '女'
        ? `\n“什么？为什么是男的？”\n谢小菊歪了歪脑袋，理直气壮道。\n“哼，本姑娘只画男人，不画女人。”\n“......”\n这人没救了。`
        : '';
      return `她跳下木箱，从你手中接过笔墨纸砚，将纸往箱子上随手一铺，沾起墨水便是几笔落下。\n不过片刻功夫，一个样貌与你如出一辙的少年便跃然纸上。\n“不错吧？”\n谢小菊看看画，又看看你，满意地点点头。${femaleExtra}\n“怎样，学会了吗？”\n谁学得会啊！\n你一边吐槽一边揪起她的脸颊。\n“痛痛痛！我知道了，我知道了，我会好好教你的，饶了我吧！”`;
    },
    options: [],
    onEnd: () => {
      if (!storyFlags.danshengUnlocked) {
        storyFlags.danshengUnlocked = true;
        storyFlags.xieXiaojuBondUnlocked = true;
        if (typeof ensureDanshengTechnique === 'function') ensureDanshengTechnique();
        if (typeof ensureAllBondChars === 'function') ensureAllBondChars();
        if (typeof updateCapitalNpcs === 'function') updateCapitalNpcs();
        if (typeof renderTechniques === 'function') renderTechniques();
        if (typeof renderBondPanel === 'function') renderBondPanel();
        if (typeof updateAttrUI === 'function') updateAttrUI();
        saveGame();
        showToast('你可以跟谢小菊学习绘画了');
        setTimeout(() => showToast('解锁新技艺【丹生】'), 1500);
        setTimeout(() => showToast('解锁羁绊角色：谢小菊'), 3000);
      }
    }
  },
  xiePaintLesson: {
    speaker: '谢 小 菊',
    text: () => `“你来了啊，今天我们学........”
谢小菊虽然老不正经，但教起你丹青绘画时却是格外地认真细致。
偶尔她心血来潮时，还会即兴画几幅春宫图给你欣赏。
然后第二天便鼻青脸肿，状若无事地给你上课.......`,
    options: [],
    onEnd: () => {
      if (typeof ensureDanshengTechnique === 'function') ensureDanshengTechnique();
      const lv = typeof getDanshengLevel === 'function' ? Math.max(1, getDanshengLevel()) : 1;
      const expGain = Math.round(500 * lv);
      if (typeof addDanshengExp === 'function') addDanshengExp(expGain);
      const expStr = typeof fmtExpRound === 'function' ? fmtExpRound(expGain) : String(expGain);
      if (typeof addIntel === 'function') addIntel(`你向谢小菊学习绘画，丹生经验+${expStr}。`, 'good');
      if (typeof updateAttrUI === 'function') updateAttrUI();
      if (typeof renderTechniques === 'function') renderTechniques();
      saveGame();
      showToast(`丹生经验+${expStr}`);
    }
  }
};


