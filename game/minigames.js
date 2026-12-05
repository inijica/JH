/* ================= 小游戏系统：叠石归元（内功）/ 踏云落渊（轻功）/ 飞瀑镇岳（外功）/ 对影试招（招式） ================= */
/* 加载顺序：位于 skillcards.js 后、game.js 前；运行期访问 player / storyFlags / TRAINING_ACTIVITY / getSkillDifficulty 等全局符号 */

/* 叠石归元：11×18 异形奇石棋盘（宽 352px） */
const MG_TETRIS_COLS = 11;
const MG_TETRIS_ROWS = 18;
const MG_TETRIS_CELL = 32;
const MG_TETRIS_W = MG_TETRIS_COLS * MG_TETRIS_CELL; // 352
const MG_TETRIS_H = MG_TETRIS_ROWS * MG_TETRIS_CELL; // 576

/* 踏云落渊 / 飞瀑镇岳 / 对影试招 统一宽画布 450×520 */
const MG_SHAFT_W = 450;
const MG_SHAFT_H = 520;
const MG_SHAFT_CEILING_H = 26;
const MG_SHAFT_BASE_SCROLL_PX = 42;
const MG_SHAFT_BASE_JUMP_VY = -360 * Math.sqrt(1.35); // 基础跳跃高度 +35%
const MG_SHAFT_QI_INTERVAL = 3.5;
const MG_SHAFT_QI_SCORE_BASE = 5;
const MG_SHAFT_ARROW_BASE_INTERVAL = 5.0;
const MG_SHAFT_ARROW_BASE_CROSS_SEC = 3.0;
const MG_SHAFT_ARROW_DEBUFF_SEC = 2.0;
const MG_SHAFT_ARROW_SLOW_MULT = 0.65;        // 移速降低 35%
const MG_SHAFT_ARROW_JUMP_HEIGHT_MULT = 0.65; // 跳跃能力降低 35%

const MG_WF_W = 450;
const MG_WF_H = 520;
const MG_WF_BASE_SCORE_MULT = 1.0;

/* 对影试招（招式：1v1 躲红区抓破绽，不能回血，连势不封顶，攻速上限每秒最多 3 刀） */
const MG_INK_W = 450;
const MG_INK_H = 520;
const MG_INK_MAX_FOCUS = 4;
const MG_DUEL_ARENA_PAD = 20;
const MG_DUEL_ARENA_TOP = 64;
const MG_DUEL_PLAYER_R = 13;
const MG_DUEL_BOSS_R = 22;
const MG_DUEL_PLAYER_SPEED = 205;
const MG_DUEL_ATTACK_CD = 1 / 3;          // 攻速上限：每秒最多 3 刀
const MG_DUEL_ATTACK_RANGE = 76;          // 近身自动出招半径
const MG_DUEL_DASH_DIST = 112;
const MG_DUEL_DASH_DUR = 0.16;
const MG_DUEL_DASH_IFRAMES = 0.27;
const MG_DUEL_DASH_CD = 1.15;
const MG_DUEL_INSIGHT_DUR = 2.0;          // 极限闪避「识破」持续 2 秒
const MG_DUEL_INSIGHT_MULT = 1.5;         // 「识破」期间积分获取 +50%
const MG_DUEL_STAGGER_DUR = 2.0;          // 「门户大开」硬直持续 2 秒
const MG_DUEL_BASE_POSTURE = 100;         // 初始架势条上限（每次破防递增，绝不回血）

/* 叠石归元四脉灵色（青玉 / 鎏金 / 朱砂 / 靛蓝，高对比便于辨识同脉共振） */
const MG_STONE_ELEMENTS = {
  jade:    { color: '#4e9482', border: '#265448', glow: '#9ee6d1' },
  gold:    { color: '#c9a24b', border: '#7a5f21', glow: '#f7e1a3' },
  crimson: { color: '#bd5a4a', border: '#742e23', glow: '#f5a99a' },
  indigo:  { color: '#5478a8', border: '#2c4466', glow: '#a4c4ee' }
};
const MG_ELEM_KEYS = Object.keys(MG_STONE_ELEMENTS);

/* 叠石归元奇石形状（2/3/4/5格混合，最高可竖向覆盖5行，支持三/四/五连消） */
const MG_STONE_SHAPES = {
  B2:  { cells: [[0,0],[1,0]], size: 2 },
  B3I: { cells: [[0,1],[1,1],[2,1]], size: 3 },
  B3L: { cells: [[0,0],[0,1],[1,1]], size: 2 },
  B4I: { cells: [[0,1],[1,1],[2,1],[3,1]], size: 4 },
  B4O: { cells: [[0,0],[1,0],[0,1],[1,1]], size: 2 },
  B4L: { cells: [[0,0],[0,1],[1,1],[2,1]], size: 3 },
  B4J: { cells: [[2,0],[0,1],[1,1],[2,1]], size: 3 },
  P5L: { cells: [[0,0],[0,1],[1,1],[2,1],[3,1]], size: 4 },
  P5I: { cells: [[0,2],[1,2],[2,2],[3,2],[4,2]], size: 5 }
};
const MG_PIECE_KEYS = Object.keys(MG_STONE_SHAPES);

const minigame = {
  activeGame: 'tetris', // 'tetris' | 'shaft' | 'waterfall' | 'inkslash'
  state: 'TITLE_MENU',  // 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER'
  soundEnabled: false,  // 默认关闭音效
  rafId: 0,
  lastFrameAt: 0,
  elapsedSec: 0,
  score: 0,
  difficulty: 1.0,
  baseSpeed: 2.0,
  targetSkillId: '',
  targetSkillName: '',
  targetSkillCat: '内功',
  expPerSecSnapshot: 0,
  keys: { left: false, right: false, up: false, down: false },
  tetris: null,
  shaft: null,
  waterfall: null,
  inkslash: null,
  audioCtx: null,
  bound: false
};

/* ---------- 轻量 Web Audio 合成音效 ---------- */
function mgPlayTone(freq, duration = 0.07, type = 'triangle', gainVal = 0.06, slideTo = null) {
  if (!minigame.soundEnabled) return;
  if (typeof window === 'undefined') return;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return;
  try {
    if (!minigame.audioCtx) minigame.audioCtx = new AudioCtor();
    const ctx = minigame.audioCtx;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo && slideTo > 0) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch (e) {}
}

/* ---------- 对应修炼武功与难度/经验查询 ---------- */
function mgGetCategoryForGame(gameKey = minigame.activeGame) {
  if (gameKey === 'shaft') return '轻功';
  if (gameKey === 'waterfall') return '外功';
  if (gameKey === 'inkslash') return '招式';
  return '内功';
}

function mgGetGameDisplayName(gameKey = minigame.activeGame) {
  if (gameKey === 'shaft') return '踏云落渊';
  if (gameKey === 'waterfall') return '飞瀑镇岳';
  if (gameKey === 'inkslash') return '对影试招';
  return '叠石归元';
}

function mgGetSelectedSkill(gameKey = minigame.activeGame) {
  if (typeof player === 'undefined' || !player) return null;
  const cat = mgGetCategoryForGame(gameKey);
  const selId = (player.trainingSelections || {})[cat];
  if (!selId) return null;
  const skills = Array.isArray(player.skills) ? player.skills : [];
  return skills.find(s => s && s.id === selId && (typeof skillMatchesCategory !== 'function' || skillMatchesCategory(s, cat))) || null;
}

function mgGetSkillDifficulty(skill) {
  if (!skill) return 1.0;
  if (typeof getSkillDifficulty === 'function') {
    const d = Number(getSkillDifficulty(skill));
    if (Number.isFinite(d) && d > 0) return d;
  }
  return 1.0;
}

function mgGetBaseSpeed(gameKey, difficulty) {
  const d = Number.isFinite(Number(difficulty)) && Number(difficulty) > 0 ? Number(difficulty) : 1.0;
  if (gameKey === 'tetris') return 1 + d;     // 叠石归元：下坠速度 = 1 + 难度系数
  return 1 + d * 0.5;                         // 踏云落渊 / 飞瀑镇岳 / 对影试招：基础速度 = 1 + 难度系数 × 50%
}

function mgGetSkillExpPerSec(skill, cat) {
  if (!skill || typeof getSkillTrainingExpPerMinute !== 'function') return 0;
  let inter = 25;
  const inCapital = typeof storyFlags !== 'undefined' && !!storyFlags.arrivedCapital;
  const curAct = typeof TRAINING_ACTIVITY !== 'undefined' && player ? TRAINING_ACTIVITY[player.trainingActivity] : null;
  if (curAct && curAct.cat === cat) {
    inter = Number(player.trainingInteractionEfficiency) || curAct.interactionEfficiency || 25;
  } else if (typeof TRAINING_ACTIVITY !== 'undefined') {
    if (cat === '内功') {
      inter = inCapital ? TRAINING_ACTIVITY.capitalInternal.interactionEfficiency : TRAINING_ACTIVITY.internal.interactionEfficiency;
    } else if (cat === '轻功') {
      inter = inCapital ? TRAINING_ACTIVITY.waterPlum.interactionEfficiency : TRAINING_ACTIVITY.plum.interactionEfficiency;
    } else if (cat === '外功') {
      inter = inCapital ? TRAINING_ACTIVITY.stoneLock.interactionEfficiency : TRAINING_ACTIVITY.external.interactionEfficiency;
    } else if (cat === '招式') {
      inter = inCapital ? TRAINING_ACTIVITY.sparPractice.interactionEfficiency : TRAINING_ACTIVITY.dummy.interactionEfficiency;
    }
  }
  const perMin = getSkillTrainingExpPerMinute(skill, inter, player ? player.trainingOtherBonus : 1);
  return Math.max(0, perMin / 60);
}

function mgGetScoreRate(elapsedSec = minigame.elapsedSec) {
  return 1 + 0.10 * Math.max(0, Number(elapsedSec) || 0);
}

function mgGetLineClearCombo(lines) {
  const n = Math.max(1, Math.floor(Number(lines) || 1));
  return Math.pow(1.5, n - 1);
}

function mgGetTetrisFlowMult(streak) {
  const s = Math.max(0, Math.floor(Number(streak) || 0));
  return 1 + Math.max(0, s - 1) * 0.15;
}

function mgCalcLineClearScore(lines, elapsedSec = minigame.elapsedSec) {
  const n = Math.max(0, Math.floor(Number(lines) || 0));
  if (n <= 0) return 0;
  return n * 10 * mgGetScoreRate(elapsedSec) * mgGetLineClearCombo(n);
}

function mgGetInkStreakMult(streak) {
  /* 连势不封顶：每叠 1 连额外 +10% 积分 */
  const s = Math.max(0, Math.floor(Number(streak) || 0));
  return 1 + Math.max(0, s - 1) * 0.10;
}

function mgGetSpeedTimeMult(elapsedSec = minigame.elapsedSec) {
  return 1 + 0.015 * Math.max(0, Number(elapsedSec) || 0);
}

function mgGetEffectiveSpeed(elapsedSec = minigame.elapsedSec) {
  return minigame.baseSpeed * mgGetSpeedTimeMult(elapsedSec);
}

function mgRefreshSkillContext() {
  const cat = mgGetCategoryForGame(minigame.activeGame);
  const skill = mgGetSelectedSkill(minigame.activeGame);
  const diff = mgGetSkillDifficulty(skill);
  const baseSpd = mgGetBaseSpeed(minigame.activeGame, diff);
  minigame.targetSkillCat = cat;
  minigame.targetSkillId = skill ? skill.id : '';
  minigame.targetSkillName = skill ? `${skill.name}（${skill.level}重）` : '';
  minigame.difficulty = diff;
  minigame.baseSpeed = baseSpd;
  minigame.expPerSecSnapshot = mgGetSkillExpPerSec(skill, cat);
}

/* ============================================================================
   1. 叠石归元（内功）
   ============================================================================ */
function mgShuffleList(arr) {
  const bag = arr.slice();
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = bag[i];
    bag[i] = bag[j];
    bag[j] = t;
  }
  return bag;
}

function mgShuffleBag() {
  return mgShuffleList(MG_PIECE_KEYS);
}

function mgPullPieceKey(ts) {
  if (!ts.bag.length) ts.bag = mgShuffleBag();
  return ts.bag.pop();
}

function mgPullElemKey(ts) {
  if (!ts.elemBag || !ts.elemBag.length) ts.elemBag = mgShuffleList(MG_ELEM_KEYS);
  return ts.elemBag.pop();
}

function mgPullNextSpec(ts) {
  const key = mgPullPieceKey(ts);
  const elem = mgPullElemKey(ts);
  ts.crackedCounter = (ts.crackedCounter || 0) - 1;
  let cracked = false;
  if (ts.crackedCounter <= 0) {
    cracked = true;
    ts.crackedCounter = 4 + (Math.random() < 0.5 ? 1 : 0);
  }
  return { key, elem, cracked };
}

function mgCreatePiece(spec) {
  const key = typeof spec === 'string' ? spec : spec.key;
  const elem = (spec && spec.elem && MG_STONE_ELEMENTS[spec.elem]) ? spec.elem : 'jade';
  const cracked = !!(spec && spec.cracked);
  const def = MG_STONE_SHAPES[key];
  const pal = MG_STONE_ELEMENTS[elem];
  let minY = 9;
  def.cells.forEach(([, y]) => { if (y < minY) minY = y; });
  return {
    key,
    elem,
    cracked,
    color: pal.color,
    border: pal.border,
    size: def.size,
    cells: def.cells.map(([x, y]) => [x, y]),
    x: Math.floor((MG_TETRIS_COLS - def.size) / 2),
    y: -minY
  };
}

function mgInitTetris() {
  const board = [];
  for (let r = 0; r < MG_TETRIS_ROWS; r++) {
    board.push(new Array(MG_TETRIS_COLS).fill(null));
  }
  const ts = {
    board,
    bag: mgShuffleBag(),
    elemBag: mgShuffleList(MG_ELEM_KEYS),
    crackedCounter: 3,
    current: null,
    nextSpec: null,
    dropAccum: 0,
    lockTimer: 0,
    lockMoves: 0,
    moveHoldTimer: 0,
    moveHoldDir: 0,
    linesCleared: 0,
    flowStreak: 0,
    resonanceCount: 0,
    bursts: [],
    flashTimer: 0,
    popupText: '',
    popupTimer: 0
  };
  ts.nextSpec = mgPullNextSpec(ts);
  minigame.tetris = ts;
  mgSpawnTetrisPiece();
}

function mgTetrisCollides(board, cells, px, py) {
  for (let i = 0; i < cells.length; i++) {
    const cx = px + cells[i][0];
    const cy = py + cells[i][1];
    if (cx < 0 || cx >= MG_TETRIS_COLS || cy >= MG_TETRIS_ROWS) return true;
    if (cy >= 0 && board[cy][cx]) return true;
  }
  return false;
}

function mgSpawnTetrisPiece() {
  const ts = minigame.tetris;
  if (!ts) return false;
  const spec = ts.nextSpec || mgPullNextSpec(ts);
  ts.nextSpec = mgPullNextSpec(ts);
  const piece = mgCreatePiece(spec);
  ts.current = piece;
  ts.dropAccum = 0;
  ts.lockTimer = 0;
  ts.lockMoves = 0;
  mgRenderNextCanvas();
  if (mgTetrisCollides(ts.board, piece.cells, piece.x, piece.y)) {
    return false;
  }
  return true;
}

function mgTetrisMove(dx, dy) {
  const ts = minigame.tetris;
  if (!ts || !ts.current) return false;
  const p = ts.current;
  if (!mgTetrisCollides(ts.board, p.cells, p.x + dx, p.y + dy)) {
    p.x += dx;
    p.y += dy;
    if (dx !== 0 && ts.lockTimer > 0 && ts.lockMoves < 8) {
      ts.lockTimer = 0;
      ts.lockMoves++;
    }
    if (dx !== 0) mgPlayTone(260, 0.035, 'triangle', 0.03);
    return true;
  }
  return false;
}

function mgTetrisRotate() {
  const ts = minigame.tetris;
  if (!ts || !ts.current) return false;
  const p = ts.current;
  const rotated = p.cells.map(([x, y]) => [p.size - 1 - y, x]);
  const kicks = [0, -1, 1, -2, 2];
  for (let i = 0; i < kicks.length; i++) {
    const kx = kicks[i];
    if (!mgTetrisCollides(ts.board, rotated, p.x + kx, p.y)) {
      p.cells = rotated;
      p.x += kx;
      if (ts.lockTimer > 0 && ts.lockMoves < 8) {
        ts.lockTimer = 0;
        ts.lockMoves++;
      }
      mgPlayTone(360, 0.045, 'sine', 0.04, 440);
      return true;
    }
    if (!mgTetrisCollides(ts.board, rotated, p.x + kx, p.y - 1)) {
      p.cells = rotated;
      p.x += kx;
      p.y -= 1;
      if (ts.lockTimer > 0 && ts.lockMoves < 8) {
        ts.lockTimer = 0;
        ts.lockMoves++;
      }
      mgPlayTone(360, 0.045, 'sine', 0.04, 440);
      return true;
    }
  }
  return false;
}

function mgTetrisFindResonance(board) {
  const visited = [];
  for (let r = 0; r < MG_TETRIS_ROWS; r++) visited.push(new Array(MG_TETRIS_COLS).fill(false));
  const toClear = [];
  let groups = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let r = 0; r < MG_TETRIS_ROWS; r++) {
    for (let c = 0; c < MG_TETRIS_COLS; c++) {
      const cell = board[r][c];
      if (!cell || !cell.elem || visited[r][c]) continue;
      const elem = cell.elem;
      const queue = [[r, c]];
      const comp = [];
      visited[r][c] = true;
      while (queue.length) {
        const [cr, cc] = queue.pop();
        comp.push([cr, cc]);
        for (let d = 0; d < 4; d++) {
          const nr = cr + dirs[d][0];
          const nc = cc + dirs[d][1];
          if (nr >= 0 && nr < MG_TETRIS_ROWS && nc >= 0 && nc < MG_TETRIS_COLS && !visited[nr][nc]) {
            const nb = board[nr][nc];
            if (nb && nb.elem === elem) {
              visited[nr][nc] = true;
              queue.push([nr, nc]);
            }
          }
        }
      }
      if (comp.length >= 16) {
        groups++;
        for (let i = 0; i < comp.length; i++) toClear.push(comp[i]);
      }
    }
  }
  return { cells: toClear, groups };
}

function mgTetrisCrumbleSand(ts, placedSet, triggeredByClear) {
  const board = ts.board;
  let moved = 0;
  for (let r = MG_TETRIS_ROWS - 2; r >= 0; r--) {
    for (let c = 0; c < MG_TETRIS_COLS; c++) {
      const cell = board[r][c];
      if (!cell || !cell.cracked) continue;
      const pressedFromAbove = placedSet && r > 0 && placedSet.has(`${r - 1},${c}`);
      const isJustPlaced = placedSet && placedSet.has(`${r},${c}`);
      if (!triggeredByClear && (!pressedFromAbove || isJustPlaced)) continue;
      if (board[r + 1][c] !== null) continue;
      let nr = r;
      while (nr + 1 < MG_TETRIS_ROWS && board[nr + 1][c] === null) nr++;
      if (nr > r) {
        board[nr][c] = {
          elem: cell.elem,
          color: cell.color,
          border: cell.border,
          cracked: false,
          sand: true
        };
        board[r][c] = null;
        ts.bursts.push({ c, r: nr, color: '#e5d4a8', life: 0.34, maxLife: 0.34, kind: 'sand' });
        moved++;
      }
    }
  }
  return moved;
}

function mgTetrisLockAndClear() {
  const ts = minigame.tetris;
  if (!ts || !ts.current) return;
  const p = ts.current;
  let overflowTop = false;
  const placedSet = new Set();
  for (let i = 0; i < p.cells.length; i++) {
    const cx = p.x + p.cells[i][0];
    const cy = p.y + p.cells[i][1];
    if (cy < 0) {
      overflowTop = true;
    } else if (cy < MG_TETRIS_ROWS && cx >= 0 && cx < MG_TETRIS_COLS) {
      ts.board[cy][cx] = {
        elem: p.elem,
        color: p.color,
        border: p.border,
        cracked: !!p.cracked,
        sand: false
      };
      placedSet.add(`${cy},${cx}`);
    }
  }
  if (overflowTop) {
    mgTriggerGameOver('奇石触顶');
    return;
  }

  let totalLines = 0;
  let totalResCells = 0;
  let totalResGroups = 0;
  let totalSandMoved = 0;

  for (let step = 0; step < 6; step++) {
    let stepLines = 0;
    for (let r = MG_TETRIS_ROWS - 1; r >= 0; r--) {
      if (ts.board[r].every(cell => cell !== null)) {
        ts.board.splice(r, 1);
        ts.board.unshift(new Array(MG_TETRIS_COLS).fill(null));
        stepLines++;
        r++;
      }
    }
    totalLines += stepLines;

    const res = mgTetrisFindResonance(ts.board);
    if (res.cells.length > 0) {
      for (let i = 0; i < res.cells.length; i++) {
        const [rr, rc] = res.cells[i];
        const cell = ts.board[rr][rc];
        const glow = (cell && cell.elem && MG_STONE_ELEMENTS[cell.elem]) ? MG_STONE_ELEMENTS[cell.elem].glow : '#f0d89d';
        ts.bursts.push({ c: rc, r: rr, color: glow, life: 0.42, maxLife: 0.42, kind: 'res' });
        ts.board[rr][rc] = null;
      }
      totalResCells += res.cells.length;
      totalResGroups += res.groups;
    }

    const hadClearThisStep = stepLines > 0 || res.cells.length > 0;
    const sandMoved = mgTetrisCrumbleSand(ts, step === 0 ? placedSet : null, hadClearThisStep);
    totalSandMoved += sandMoved;
    if (sandMoved === 0) break;
  }

  if (totalLines > 0 || totalResCells > 0) {
    ts.linesCleared += totalLines;
    ts.resonanceCount += totalResGroups;
    ts.flowStreak++;
    const flowMult = mgGetTetrisFlowMult(ts.flowStreak);
    const lineScore = totalLines > 0 ? mgCalcLineClearScore(totalLines, minigame.elapsedSec) * flowMult : 0;
    const resScore = totalResCells > 0 ? totalResCells * 1.5 * mgGetScoreRate(minigame.elapsedSec) * flowMult : 0;
    const gained = lineScore + resScore;
    minigame.score += gained;
    ts.flashTimer = 0.22;

    const parts = [];
    if (ts.flowStreak >= 2) parts.push(`行云流水 ${ts.flowStreak} 连`);
    if (totalLines > 0) parts.push(totalLines > 1 ? `连消 ${totalLines} 行` : '消 1 行');
    if (totalResCells > 0) parts.push(`同脉共振 ${totalResCells} 格`);
    if (totalSandMoved > 0 && parts.length < 3) parts.push('碎沙补缺');
    ts.popupText = `${parts.join(' · ')}  +${gained.toFixed(1)} 分`;
    ts.popupTimer = 1.35;
    mgPlayTone(480 + Math.min(6, totalLines + totalResGroups + ts.flowStreak) * 70, 0.14, 'sine', 0.07, 720 + totalLines * 80);
  } else {
    ts.flowStreak = 0;
    if (totalSandMoved > 0) {
      ts.popupText = `碎沙填坑 ${totalSandMoved} 格`;
      ts.popupTimer = 0.85;
      mgPlayTone(290, 0.08, 'triangle', 0.04, 210);
    } else {
      mgPlayTone(170, 0.05, 'triangle', 0.04);
    }
  }
  if (!mgSpawnTetrisPiece()) {
    mgTriggerGameOver('奇石堆积触顶');
  }
}

function mgTetrisHardDrop() {
  const ts = minigame.tetris;
  if (!ts || !ts.current) return;
  const p = ts.current;
  while (!mgTetrisCollides(ts.board, p.cells, p.x, p.y + 1)) {
    p.y += 1;
  }
  mgTetrisLockAndClear();
}

function mgUpdateTetris(dt) {
  const ts = minigame.tetris;
  if (!ts || !ts.current) return;
  if (ts.flashTimer > 0) ts.flashTimer = Math.max(0, ts.flashTimer - dt);
  if (ts.popupTimer > 0) ts.popupTimer = Math.max(0, ts.popupTimer - dt);
  if (ts.bursts && ts.bursts.length) {
    for (let i = ts.bursts.length - 1; i >= 0; i--) {
      ts.bursts[i].life -= dt;
      if (ts.bursts[i].life <= 0) ts.bursts.splice(i, 1);
    }
  }

  const dir = (minigame.keys.right ? 1 : 0) - (minigame.keys.left ? 1 : 0);
  if (dir !== 0) {
    if (ts.moveHoldDir !== dir) {
      ts.moveHoldDir = dir;
      ts.moveHoldTimer = 0.16;
    } else {
      ts.moveHoldTimer -= dt;
      if (ts.moveHoldTimer <= 0) {
        mgTetrisMove(dir, 0);
        ts.moveHoldTimer = 0.055;
      }
    }
  } else {
    ts.moveHoldDir = 0;
    ts.moveHoldTimer = 0;
  }

  const effSpeed = mgGetEffectiveSpeed();
  const dropSpeed = minigame.keys.down ? Math.max(effSpeed * 4, 14) : effSpeed;
  const p = ts.current;
  const onGround = mgTetrisCollides(ts.board, p.cells, p.x, p.y + 1);

  if (onGround) {
    ts.lockTimer += dt;
    if (ts.lockTimer >= (minigame.keys.down ? 0.08 : 0.28)) {
      mgTetrisLockAndClear();
    }
  } else {
    ts.lockTimer = 0;
    ts.dropAccum += dropSpeed * dt;
    while (ts.dropAccum >= 1) {
      ts.dropAccum -= 1;
      if (!mgTetrisCollides(ts.board, p.cells, p.x, p.y + 1)) {
        p.y += 1;
      } else {
        ts.dropAccum = 0;
        break;
      }
    }
  }
}

/* ============================================================================
   2. 踏云落渊（轻功）
   ============================================================================ */
function mgGetShaftWidthMult(elapsedSec = minigame.elapsedSec) {
  return Math.max(0.30, 1 - 0.0025 * Math.max(0, Number(elapsedSec) || 0));
}

function mgGetShaftArrowRate(elapsedSec = minigame.elapsedSec) {
  /* 每秒加快 1%，最多加快 200%（即最高 3.0 倍） */
  return Math.min(3.0, 1 + 0.01 * Math.max(0, Number(elapsedSec) || 0));
}

function mgMakeShaftPlatform(y, forceSolid = false, prevX = null, fixedBounds = null, rowId = 0) {
  const widthMult = forceSolid ? 1.0 : mgGetShaftWidthMult(minigame.elapsedSec);
  const rawW = forceSolid ? 148 : (96 + Math.random() * 38) * widthMult;
  let w = Math.max(24, Math.round(rawW));
  let x;
  if (fixedBounds) {
    w = Math.max(24, Math.min(w, fixedBounds.maxX - fixedBounds.minX));
    const lo = fixedBounds.minX;
    const hi = Math.max(lo, fixedBounds.maxX - w);
    x = Math.round(lo + Math.random() * (hi - lo));
  } else if (forceSolid && prevX == null) {
    x = Math.round((MG_SHAFT_W - w) / 2);
  } else {
    const minX = 16;
    const maxX = MG_SHAFT_W - w - 16;
    if (prevX != null) {
      const span = 195;
      const lo = Math.max(minX, prevX - span);
      const hi = Math.min(maxX, prevX + span);
      x = Math.round(lo + Math.random() * Math.max(12, hi - lo));
    } else {
      x = Math.round(minX + Math.random() * (maxX - minX));
    }
  }
  let type = 'solid';
  if (!forceSolid) {
    const r = Math.random();
    if (r < 0.16) type = 'fragile';
    else if (r < 0.25) type = 'left';
    else if (r < 0.34) type = 'right';
    else if (r < 0.46) type = 'spring';
  }
  return {
    x,
    y,
    w,
    h: 14,
    type,
    rowId,
    touched: false,
    crumbleTimer: 0.38,
    broken: false,
    counted: false
  };
}

function mgSpawnShaftRow(y, prevX, rowId) {
  const p1 = mgMakeShaftPlatform(y, false, prevX, null, rowId);
  const row = [p1];
  /* 20% 概率同层额外生成第 2 个台子（避免与主台重叠） */
  if (Math.random() < 0.20) {
    const margin = 16;
    const gap = 26;
    const leftAvail = p1.x - gap - margin;
    const rightStart = p1.x + p1.w + gap;
    const rightAvail = (MG_SHAFT_W - margin) - rightStart;
    const minSecondW = Math.max(26, Math.round(48 * mgGetShaftWidthMult(minigame.elapsedSec)));
    const sides = [];
    if (leftAvail >= minSecondW) sides.push({ minX: margin, maxX: p1.x - gap });
    if (rightAvail >= minSecondW) sides.push({ minX: rightStart, maxX: MG_SHAFT_W - margin });
    if (sides.length > 0) {
      const chosen = sides.length === 2 ? sides[Math.random() < 0.5 ? 0 : 1] : sides[0];
      const p2 = mgMakeShaftPlatform(y, false, null, chosen, rowId);
      row.push(p2);
    }
  }
  return row;
}

function mgInitShaft() {
  const spacing = 74;
  const platforms = [];
  let nextRowId = 1;
  const startPlat = mgMakeShaftPlatform(225, true, null, null, nextRowId++);
  startPlat.counted = true;
  platforms.push(startPlat);
  let lastX = startPlat.x;
  for (let y = 225 + spacing; y <= MG_SHAFT_H + spacing; y += spacing) {
    const row = mgSpawnShaftRow(y, lastX, nextRowId++);
    row.forEach(pl => platforms.push(pl));
    lastX = row[0].x;
  }
  minigame.shaft = {
    spacing,
    platforms,
    nextRowId,
    floorCount: 1,
    mistPhase: 0,
    qiOrbs: [],
    qiTimer: MG_SHAFT_QI_INTERVAL,
    arrows: [],
    arrowTimer: MG_SHAFT_ARROW_BASE_INTERVAL,
    particles: [],
    popups: [],
    hitFlash: 0,
    bleedDripTimer: 0,
    player: {
      x: startPlat.x + startPlat.w / 2 - 11,
      y: startPlat.y - 26,
      w: 22,
      h: 26,
      vx: 0,
      vy: 0,
      facing: 1,
      groundedPlat: startPlat,
      coyoteTimer: 0.09,
      jumpBuffer: 0,
      arrowDebuffTimer: 0
    }
  };
}

function mgShaftSpawnQiOrb(sh) {
  const x = 30 + Math.random() * (MG_SHAFT_W - 60);
  const y = MG_SHAFT_CEILING_H + 46 + Math.random() * (MG_SHAFT_H - MG_SHAFT_CEILING_H - 92);
  sh.qiOrbs.push({
    x,
    y,
    baseY: y,
    r: 12,
    age: 0,
    life: 10.5,
    phase: Math.random() * Math.PI * 2
  });
}

function mgShaftSpawnArrow(sh, elapsedSec = minigame.elapsedSec) {
  const rate = mgGetShaftArrowRate(elapsedSec);
  const dir = Math.random() < 0.5 ? 1 : -1;
  const y = Math.round(MG_SHAFT_CEILING_H + 34 + Math.random() * (MG_SHAFT_H - MG_SHAFT_CEILING_H - 68));
  const warnDur = Math.max(0.26, 0.52 / Math.sqrt(rate));
  const speed = (MG_SHAFT_W / MG_SHAFT_ARROW_BASE_CROSS_SEC) * rate;
  sh.arrows.push({
    state: 'warn',
    x: dir === 1 ? 0 : MG_SHAFT_W,
    y,
    dir,
    len: 34,
    speed,
    warnTimer: warnDur,
    maxWarn: warnDur,
    hit: false
  });
  sh.arrowTimer = MG_SHAFT_ARROW_BASE_INTERVAL / rate;
}

function mgShaftEmitBlood(sh, x, y, arrowDir) {
  const colors = ['#991b1b', '#dc2626', '#ef4444', '#b91c1c', '#7f1d1d'];
  for (let i = 0; i < 22; i++) {
    const spread = (Math.random() - 0.5) * 1.45;
    const baseAngle = arrowDir >= 0 ? -0.25 : Math.PI + 0.25;
    const angle = i < 16 ? (baseAngle + spread) : (Math.random() * Math.PI * 2);
    const spd = (75 + Math.random() * 195) * (i < 16 ? 1.0 : 0.55);
    const maxLife = 0.45 + Math.random() * 0.48;
    sh.particles.push({
      kind: 'blood',
      x: x + (Math.random() - 0.5) * 6,
      y: y + (Math.random() - 0.5) * 8,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 40,
      r: 2.0 + Math.random() * 2.8,
      life: maxLife,
      maxLife,
      color: colors[i % colors.length]
    });
  }
}

function mgShaftEmitQiBurst(sh, x, y) {
  const colors = ['#6ee7b7', '#a7f3d0', '#fde68a', '#34d399'];
  for (let i = 0; i < 14; i++) {
    const angle = (Math.PI * 2 * i) / 14 + Math.random() * 0.35;
    const spd = 45 + Math.random() * 105;
    const maxLife = 0.35 + Math.random() * 0.30;
    sh.particles.push({
      kind: 'qi',
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 15,
      r: 2.0 + Math.random() * 2.2,
      life: maxLife,
      maxLife,
      color: colors[i % colors.length]
    });
  }
}

function mgShaftPerformJump(p) {
  p.groundedPlat = null;
  p.coyoteTimer = 0;
  p.jumpBuffer = 0;
  const jumpMult = p.arrowDebuffTimer > 0 ? Math.sqrt(MG_SHAFT_ARROW_JUMP_HEIGHT_MULT) : 1.0;
  p.vy = MG_SHAFT_BASE_JUMP_VY * jumpMult;
  mgPlayTone(p.arrowDebuffTimer > 0 ? 310 : 390, 0.07, 'sine', 0.045, p.arrowDebuffTimer > 0 ? 410 : 540);
}

function mgShaftJump() {
  const sh = minigame.shaft;
  if (!sh || !sh.player) return;
  const p = sh.player;
  if (p.groundedPlat || p.coyoteTimer > 0) {
    mgShaftPerformJump(p);
  } else {
    p.jumpBuffer = 0.12;
  }
}

function mgUpdateShaft(dt) {
  const sh = minigame.shaft;
  if (!sh) return;
  const p = sh.player;
  const effSpeed = mgGetEffectiveSpeed();
  const scrollPx = MG_SHAFT_BASE_SCROLL_PX * effSpeed;
  if (p.arrowDebuffTimer > 0) {
    p.arrowDebuffTimer = Math.max(0, p.arrowDebuffTimer - dt);
    sh.bleedDripTimer -= dt;
    if (sh.bleedDripTimer <= 0) {
      sh.bleedDripTimer = 0.14;
      sh.particles.push({
        kind: 'blood',
        x: p.x + p.w * (0.25 + Math.random() * 0.5),
        y: p.y + p.h * (0.4 + Math.random() * 0.35),
        vx: (Math.random() - 0.5) * 28,
        vy: -12 + Math.random() * 25,
        r: 1.8 + Math.random() * 1.4,
        life: 0.42,
        maxLife: 0.42,
        color: '#dc2626'
      });
    }
  }
  if (sh.hitFlash > 0) sh.hitFlash = Math.max(0, sh.hitFlash - dt);

  const moveMult = p.arrowDebuffTimer > 0 ? MG_SHAFT_ARROW_SLOW_MULT : 1.0;
  const movePx = Math.max(290, scrollPx * 2.5) * moveMult;
  sh.mistPhase = (sh.mistPhase + dt * 48) % 360;
  if (p.jumpBuffer > 0) p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);

  for (let i = 0; i < sh.platforms.length; i++) {
    const plat = sh.platforms[i];
    plat.y -= scrollPx * dt;
    if (plat.type === 'fragile' && plat.touched && !plat.broken) {
      plat.crumbleTimer -= dt;
      if (plat.crumbleTimer <= 0) {
        plat.broken = true;
        if (p.groundedPlat === plat) p.groundedPlat = null;
        mgPlayTone(190, 0.08, 'sawtooth', 0.035, 110);
      }
    }
  }

  const dir = (minigame.keys.right ? 1 : 0) - (minigame.keys.left ? 1 : 0);
  let windVx = 0;
  if (p.groundedPlat && !p.groundedPlat.broken) {
    if (p.groundedPlat.type === 'left') windVx = -75;
    if (p.groundedPlat.type === 'right') windVx = 75;
  }
  p.vx = dir * movePx + windVx;
  if (dir !== 0) p.facing = dir;
  p.x += p.vx * dt;
  if (p.x < 4) p.x = 4;
  if (p.x + p.w > MG_SHAFT_W - 4) p.x = MG_SHAFT_W - 4 - p.w;

  const prevBottom = p.y + p.h;
  if (p.groundedPlat) {
    const gp = p.groundedPlat;
    const stillOver = !gp.broken && (p.x + p.w - 3 > gp.x) && (p.x + 3 < gp.x + gp.w);
    if (stillOver) {
      p.y = gp.y - p.h;
      p.vy = 0;
      p.coyoteTimer = 0.09;
      if (p.jumpBuffer > 0) mgShaftPerformJump(p);
    } else {
      p.groundedPlat = null;
    }
  } else if (p.coyoteTimer > 0) {
    p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
  }

  if (!p.groundedPlat) {
    const gravity = minigame.keys.down ? 1700 : 1180;
    const maxFall = minigame.keys.down ? 650 : 490;
    p.vy = Math.min(maxFall, p.vy + gravity * dt);
    p.y += p.vy * dt;
    const newBottom = p.y + p.h;

    if (p.vy >= 0) {
      for (let i = 0; i < sh.platforms.length; i++) {
        const plat = sh.platforms[i];
        if (plat.broken) continue;
        const withinX = (p.x + p.w - 3 > plat.x) && (p.x + 3 < plat.x + plat.w);
        if (withinX && prevBottom <= plat.y + 8 && newBottom >= plat.y) {
          p.y = plat.y - p.h;
          if (!plat.counted) {
            plat.counted = true;
            for (let j = 0; j < sh.platforms.length; j++) {
              if (sh.platforms[j].rowId === plat.rowId) sh.platforms[j].counted = true;
            }
            sh.floorCount++;
          }
          if (plat.type === 'spring') {
            p.vy = -380;
            p.groundedPlat = null;
            p.coyoteTimer = 0;
            p.jumpBuffer = 0;
            mgPlayTone(460, 0.08, 'sine', 0.05, 640);
          } else {
            p.vy = 0;
            p.groundedPlat = plat;
            p.coyoteTimer = 0.09;
            if (!plat.touched) {
              plat.touched = true;
              mgPlayTone(plat.type === 'fragile' ? 290 : 340, 0.045, 'triangle', 0.04);
            }
            if (p.jumpBuffer > 0) mgShaftPerformJump(p);
          }
          break;
        }
      }
    }
  }

  /* 灵气团：每 3.5 秒随机位置生成，触碰吸收 +10×时间倍率 积分 */
  sh.qiTimer -= dt;
  if (sh.qiTimer <= 0) {
    sh.qiTimer += MG_SHAFT_QI_INTERVAL;
    mgShaftSpawnQiOrb(sh);
  }
  for (let i = sh.qiOrbs.length - 1; i >= 0; i--) {
    const orb = sh.qiOrbs[i];
    orb.age += dt;
    orb.phase += dt * 3.2;
    orb.y = orb.baseY + Math.sin(orb.phase) * 5;
    if (orb.age >= orb.life) {
      sh.qiOrbs.splice(i, 1);
      continue;
    }
    const nearX = Math.max(p.x, Math.min(orb.x, p.x + p.w));
    const nearY = Math.max(p.y, Math.min(orb.y, p.y + p.h));
    const dx = orb.x - nearX;
    const dy = orb.y - nearY;
    const hitR = orb.r + 4;
    if (dx * dx + dy * dy <= hitR * hitR) {
      const gain = MG_SHAFT_QI_SCORE_BASE * mgGetScoreRate(minigame.elapsedSec);
      minigame.score += gain;
      mgShaftEmitQiBurst(sh, orb.x, orb.y);
      sh.popups.push({
        x: Math.max(46, Math.min(MG_SHAFT_W - 46, orb.x)),
        y: orb.y - 6,
        text: `+${gain.toFixed(1)} 积分`,
        color: '#a7f3d0',
        timer: 1.05,
        maxTimer: 1.05
      });
      mgPlayTone(587, 0.09, 'sine', 0.055, 880);
      sh.qiOrbs.splice(i, 1);
    }
  }

  /* 箭矢：基础每 5 秒随机一行射出、3 秒穿行，速度与间隔随时间 +1%/秒（最高 +200%） */
  sh.arrowTimer -= dt;
  if (sh.arrowTimer <= 0) {
    mgShaftSpawnArrow(sh, minigame.elapsedSec);
  }
  for (let i = sh.arrows.length - 1; i >= 0; i--) {
    const arr = sh.arrows[i];
    if (arr.state === 'warn') {
      arr.warnTimer -= dt;
      if (arr.warnTimer <= 0) {
        arr.state = 'fly';
        arr.x = arr.dir === 1 ? 0 : MG_SHAFT_W;
        mgPlayTone(290, 0.06, 'triangle', 0.04, 180);
      }
      continue;
    }
    arr.x += arr.dir * arr.speed * dt;
    const tailX = arr.x - arr.dir * arr.len;
    if ((arr.dir === 1 && tailX > MG_SHAFT_W + 12) || (arr.dir === -1 && tailX < -12)) {
      sh.arrows.splice(i, 1);
      continue;
    }
    if (!arr.hit) {
      const aLeft = Math.min(arr.x, tailX);
      const aRight = Math.max(arr.x, tailX);
      const aTop = arr.y - 4;
      const aBot = arr.y + 4;
      if (aRight >= p.x + 2 && aLeft <= p.x + p.w - 2 && aBot >= p.y + 2 && aTop <= p.y + p.h - 2) {
        arr.hit = true;
        p.arrowDebuffTimer = MG_SHAFT_ARROW_DEBUFF_SEC;
        sh.hitFlash = 0.36;
        sh.bleedDripTimer = 0.1;
        mgShaftEmitBlood(sh, p.x + p.w / 2, arr.y, arr.dir);
        sh.popups.push({
          x: Math.max(70, Math.min(MG_SHAFT_W - 70, p.x + p.w / 2)),
          y: p.y - 8,
          text: '中箭！移速/跳跃 -35%',
          color: '#fca5a5',
          timer: 1.25,
          maxTimer: 1.25
        });
        mgPlayTone(135, 0.16, 'sawtooth', 0.06, 75);
        sh.arrows.splice(i, 1);
      }
    }
  }

  /* 血花 / 灵气粒子与飘字更新 */
  for (let i = sh.particles.length - 1; i >= 0; i--) {
    const pt = sh.particles[i];
    pt.life -= dt;
    if (pt.life <= 0) {
      sh.particles.splice(i, 1);
      continue;
    }
    if (pt.kind === 'blood') {
      pt.vy += 520 * dt;
      pt.vx *= Math.exp(-2.2 * dt);
    } else {
      pt.vx *= Math.exp(-3.5 * dt);
      pt.vy *= Math.exp(-3.5 * dt);
    }
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
  }
  for (let i = sh.popups.length - 1; i >= 0; i--) {
    const pop = sh.popups[i];
    pop.timer -= dt;
    pop.y -= 28 * dt;
    if (pop.timer <= 0) sh.popups.splice(i, 1);
  }

  while (sh.platforms.length && sh.platforms[0].y + sh.platforms[0].h < MG_SHAFT_CEILING_H - 12) {
    if (p.groundedPlat === sh.platforms[0]) p.groundedPlat = null;
    sh.platforms.shift();
  }
  let lowest = sh.platforms.length ? sh.platforms[sh.platforms.length - 1] : null;
  while (!lowest || lowest.y < MG_SHAFT_H + sh.spacing) {
    const ny = lowest ? lowest.y + sh.spacing : MG_SHAFT_H;
    const row = mgSpawnShaftRow(ny, lowest ? lowest.x : null, sh.nextRowId++);
    row.forEach(pl => sh.platforms.push(pl));
    lowest = row[row.length - 1];
  }

  if (p.y <= MG_SHAFT_CEILING_H) {
    mgTriggerGameOver('触碰顶部罡风结界');
    return;
  }
  if (p.y > MG_SHAFT_H + 18) {
    mgTriggerGameOver('失足坠入幽渊');
  }
}

/* ============================================================================
   3. 飞瀑镇岳（外功：瀑布下扎马步抗压稳重心）
   ============================================================================ */
function mgInitWaterfall() {
  const drops = [];
  for (let i = 0; i < 42; i++) {
    drops.push({
      x: 95 + Math.random() * 260,
      y: Math.random() * 355,
      len: 18 + Math.random() * 28,
      spd: 260 + Math.random() * 180,
      alpha: 0.14 + Math.random() * 0.24
    });
  }
  minigame.waterfall = {
    pos: 0,           // 重心位置 [-1, 1]
    vel: 0,           // 重心速度
    stability: 100,   // 下盘稳度 0~100
    safeHalf: 0.38,   // 镇岳安全区半宽（红区起始占 62%）
    coreHalf: 0.13,   // 磐石核心区半宽（1.5倍积分）
    zoneCenter: 0,    // 安全区中心（随水脉缓缓游走）
    targetZoneCenter: 0,
    zoneTimer: 4.0,
    coreCenter: 0,    // 金色磐石核心中心（在安全区内微幅游走）
    currentForce: 0,
    targetCurrent: (Math.random() < 0.5 ? -1 : 1) * 0.72,
    currentTimer: 1.0,
    surgeState: 'idle', // 'idle' | 'warn' | 'active'
    surgeDir: 1,
    surgeTimer: 2.2,
    surgeClean: true,   // 本轮狂澜期间是否全程未入红区
    taishanStreak: 0,   // 连续「稳如泰山」波次
    rock: null,         // { state: 'warn'|'fall'|'splash', pos, half, timer, maxTimer, y }
    rockTimer: 3.4,
    slowTimer: 0,       // 遭落石砸中后的减速剩余秒数
    hitFlash: 0,
    popupText: '',
    popupType: 'good',
    popupTimer: 0,
    inCore: true,
    inSafe: true,
    animPhase: 0,
    drops
  };
}

function mgUpdateWaterfall(dt) {
  const wf = minigame.waterfall;
  if (!wf) return;
  const effSpeed = mgGetEffectiveSpeed();
  wf.animPhase = (wf.animPhase + dt * (1.5 + effSpeed * 0.45)) % (Math.PI * 2);
  if (wf.slowTimer > 0) wf.slowTimer = Math.max(0, wf.slowTimer - dt);
  if (wf.hitFlash > 0) wf.hitFlash = Math.max(0, wf.hitFlash - dt);
  if (wf.popupTimer > 0) wf.popupTimer = Math.max(0, wf.popupTimer - dt);

  /* 随速度收窄安全区（红区由 62% 逐步扩至最高 76%） */
  wf.safeHalf = Math.max(0.24, 0.38 - Math.max(0, effSpeed - 1.4) * 0.055);

  /* 水脉挪移：安全区与金色磐石核心缓缓游走 */
  const maxZoneShift = Math.max(0.16, Math.min(0.42, 0.84 - wf.safeHalf));
  wf.zoneTimer -= dt;
  if (wf.zoneTimer <= 0) {
    const dir = wf.zoneCenter > 0.08 ? -1 : (wf.zoneCenter < -0.08 ? 1 : (Math.random() < 0.5 ? -1 : 1));
    const mag = (0.35 + Math.random() * 0.65) * maxZoneShift;
    wf.targetZoneCenter = Math.max(-maxZoneShift, Math.min(maxZoneShift, dir * mag));
    wf.zoneTimer = Math.max(2.6, (4.8 + Math.random() * 2.2) / Math.pow(effSpeed, 0.25));
  }
  const zoneMoveSpd = (0.20 + effSpeed * 0.055) * dt;
  const dz = wf.targetZoneCenter - wf.zoneCenter;
  if (Math.abs(dz) <= zoneMoveSpd) wf.zoneCenter = wf.targetZoneCenter;
  else wf.zoneCenter += Math.sign(dz) * zoneMoveSpd;
  wf.zoneCenter = Math.max(-maxZoneShift, Math.min(maxZoneShift, wf.zoneCenter));
  const coreSlack = Math.max(0, wf.safeHalf - wf.coreHalf);
  wf.coreCenter = wf.zoneCenter + Math.sin(wf.animPhase * 0.48) * coreSlack * 0.72;

  /* 高频随机暗流推力 */
  wf.currentTimer -= dt;
  if (wf.currentTimer <= 0) {
    const amp = (0.62 + Math.random() * 0.52) * (0.76 + effSpeed * 0.28);
    const sign = Math.random() < 0.76 ? (wf.targetCurrent >= 0 ? -1 : 1) : (Math.random() < 0.5 ? -1 : 1);
    wf.targetCurrent = sign * amp;
    wf.currentTimer = Math.max(0.45, (0.85 + Math.random() * 0.65) / Math.pow(effSpeed, 0.38));
  }
  wf.currentForce += (wf.targetCurrent - wf.currentForce) * Math.min(1, dt * 4.8);

  /* 高频狂澜暗涌（预告 0.62s，猛推 1.05s；全程未入红区触发「稳如泰山」） */
  wf.surgeTimer -= dt;
  let surgePush = 0;
  if (wf.surgeState === 'idle') {
    if (wf.surgeTimer <= 0) {
      wf.surgeState = 'warn';
      wf.surgeDir = Math.random() < 0.5 ? -1 : 1;
      wf.surgeTimer = 0.62;
      mgPlayTone(250, 0.12, 'triangle', 0.045, 310);
    }
  } else if (wf.surgeState === 'warn') {
    if (wf.surgeTimer <= 0) {
      wf.surgeState = 'active';
      wf.surgeTimer = 1.05;
      wf.surgeClean = wf.inSafe;
      mgPlayTone(160, 0.18, 'sawtooth', 0.04, 120);
    }
  } else if (wf.surgeState === 'active') {
    surgePush = wf.surgeDir * (0.98 + effSpeed * 0.38);
    if (!wf.inSafe) wf.surgeClean = false;
    if (wf.surgeTimer <= 0) {
      if (wf.surgeClean) {
        wf.taishanStreak++;
        const bonus = (2.4 + Math.min(6, wf.taishanStreak - 1) * 0.6) * mgGetScoreRate(minigame.elapsedSec);
        minigame.score += bonus;
        wf.stability = Math.min(100, wf.stability + 12);
        wf.popupText = wf.taishanStreak > 1
          ? `稳如泰山 ×${wf.taishanStreak}  +${bonus.toFixed(1)} 分 · 稳度 +12%`
          : `稳如泰山  +${bonus.toFixed(1)} 分 · 稳度 +12%`;
        wf.popupType = 'good';
        wf.popupTimer = 1.5;
        mgPlayTone(523, 0.14, 'triangle', 0.055, 659);
      } else {
        wf.taishanStreak = 0;
      }
      wf.surgeState = 'idle';
      wf.surgeTimer = Math.max(1.2, (2.2 + Math.random() * 1.3) / Math.pow(effSpeed, 0.35));
    }
  }

  /* 落石砸击（红线预警 → 疾坠砸落；落点偏在当前重心附近但始终在安全区留有闪避通道） */
  if (!wf.rock) {
    wf.rockTimer -= dt;
    if (wf.rockTimer <= 0) {
      const rockHalf = 0.14;
      const aimPos = Math.random() < 0.65 ? wf.pos : wf.coreCenter;
      const minR = Math.max(-0.80, wf.zoneCenter - wf.safeHalf + 0.02);
      const maxR = Math.min(0.80, wf.zoneCenter + wf.safeHalf - 0.02);
      const rPos = Math.max(minR, Math.min(maxR, aimPos + (Math.random() - 0.5) * 0.10));
      const warnDur = Math.max(0.78, 1.18 / Math.pow(effSpeed, 0.22));
      wf.rock = {
        state: 'warn',
        pos: rPos,
        half: rockHalf,
        timer: warnDur,
        maxTimer: warnDur,
        y: -26
      };
      mgPlayTone(340, 0.08, 'sine', 0.04, 270);
    }
  } else {
    const rk = wf.rock;
    rk.timer -= dt;
    if (rk.state === 'warn') {
      if (rk.timer <= 0) {
        rk.state = 'fall';
        rk.maxTimer = 0.26;
        rk.timer = 0.26;
        rk.y = -24;
      }
    } else if (rk.state === 'fall') {
      const p = 1 - Math.max(0, rk.timer / rk.maxTimer);
      rk.y = -24 + p * p * 354;
      if (rk.timer <= 0) {
        if (Math.abs(wf.pos - rk.pos) <= rk.half) {
          wf.stability = Math.max(0, wf.stability - 35);
          wf.slowTimer = 1.5;
          const knockDir = wf.pos === rk.pos ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(wf.pos - rk.pos);
          wf.vel += knockDir * 1.45;
          wf.taishanStreak = 0;
          wf.surgeClean = false;
          wf.hitFlash = 0.45;
          wf.popupText = '遭落石砸中 · 稳度 -35% · 减速 1.5 秒';
          wf.popupType = 'bad';
          wf.popupTimer = 1.45;
          mgPlayTone(110, 0.20, 'sawtooth', 0.06, 65);
        } else if (wf.inSafe) {
          const dodgeBonus = 1.0 * mgGetScoreRate(minigame.elapsedSec);
          minigame.score += dodgeBonus;
          if (wf.popupTimer <= 0.15) {
            wf.popupText = `身法避石  +${dodgeBonus.toFixed(1)} 分`;
            wf.popupType = 'good';
            wf.popupTimer = 0.95;
          }
          mgPlayTone(440, 0.08, 'sine', 0.04, 520);
        }
        rk.state = 'splash';
        rk.maxTimer = 0.30;
        rk.timer = 0.30;
        rk.y = 330;
      }
    } else if (rk.state === 'splash') {
      if (rk.timer <= 0) {
        wf.rock = null;
        wf.rockTimer = Math.max(2.1, (4.6 + Math.random() * 2.2) / Math.pow(effSpeed, 0.30));
      }
    }
  }

  /* 玩家左右顶力（受落石减速 48% 与红区减速 25% 影响）+ 水流惯性阻尼 */
  const inputDir = (minigame.keys.right ? 1 : 0) - (minigame.keys.left ? 1 : 0);
  const inRedNow = Math.abs(wf.pos - wf.zoneCenter) > wf.safeHalf;
  const rockSlowMult = wf.slowTimer > 0 ? 0.52 : 1.0;
  const redSlowMult = inRedNow ? 0.75 : 1.0;
  const playerForce = inputDir * (2.18 + effSpeed * 0.52) * rockSlowMult * redSlowMult;
  const microWave = Math.sin(wf.animPhase * 3.2) * 0.20 * effSpeed;
  const totalAcc = wf.currentForce + surgePush + microWave + playerForce;

  wf.vel += totalAcc * dt;
  wf.vel *= Math.exp(-3.6 * dt);
  wf.pos += wf.vel * dt;

  let hitWall = false;
  if (wf.pos < -1) { wf.pos = -1; wf.vel = Math.max(0, wf.vel * -0.2); hitWall = true; }
  if (wf.pos > 1) { wf.pos = 1; wf.vel = Math.min(0, wf.vel * -0.2); hitWall = true; }

  wf.inSafe = Math.abs(wf.pos - wf.zoneCenter) <= wf.safeHalf;
  wf.inCore = Math.abs(wf.pos - wf.coreCenter) <= wf.coreHalf;
  if (wf.surgeState === 'active' && !wf.inSafe) wf.surgeClean = false;

  /* 积分：安全区基础 1.0×，磐石核心区 1.5×；红区不给分、移速 -25%，稳度损耗较之前降低 60% */
  if (wf.inSafe) {
    const mult = MG_WF_BASE_SCORE_MULT * (wf.inCore ? 1.5 : 1.0);
    minigame.score += mgGetScoreRate(minigame.elapsedSec) * mult * dt;
    wf.stability = Math.min(100, wf.stability + (wf.inCore ? 4.5 : 2.7) * dt);
  } else {
    const baseDrain = 48 + Math.min(32, Math.max(0, effSpeed - 1) * 13) + (hitWall ? 28 : 0);
    const drain = baseDrain * 0.4;
    wf.stability = Math.max(0, wf.stability - drain * dt);
  }

  /* 水瀑粒子更新 */
  const dropBoost = wf.surgeState === 'active' ? 1.55 : 1.0;
  for (let i = 0; i < wf.drops.length; i++) {
    const d = wf.drops[i];
    d.y += d.spd * dropBoost * dt;
    if (wf.surgeState === 'active') d.x += wf.surgeDir * 48 * dt;
    if (d.y > 360 || d.x < 85 || d.x > 365) {
      d.y = -d.len;
      d.x = 95 + Math.random() * 260;
    }
  }

  if (wf.stability <= 0) {
    mgTriggerGameOver('重心失衡，被飞瀑冲落青石');
  }
}

/* ============================================================================
   4. 对影试招（招式：1v1 走位躲红区 + 贴脸抓破绽，攻速上限 3 刀/秒，连势不封顶，不回血）
   ============================================================================ */
function mgDistPointToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq <= 0.0001) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function mgDuelWrapAngle(a) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

function mgDuelClampArena(ent, padExtra = 0) {
  const r = (ent.r || 14) + padExtra;
  const minX = MG_DUEL_ARENA_PAD + r;
  const maxX = MG_INK_W - MG_DUEL_ARENA_PAD - r;
  const minY = MG_DUEL_ARENA_TOP + r;
  const maxY = MG_INK_H - MG_DUEL_ARENA_PAD - r;
  ent.x = Math.max(minX, Math.min(maxX, ent.x));
  ent.y = Math.max(minY, Math.min(maxY, ent.y));
}

function mgInitInkslash() {
  minigame.inkslash = {
    focus: MG_INK_MAX_FOCUS,
    maxFocus: MG_INK_MAX_FOCUS,
    streak: 0,
    totalHits: 0,
    breaks: 0,
    pointerTarget: null,
    player: {
      x: MG_INK_W / 2,
      y: 382,
      r: MG_DUEL_PLAYER_R,
      facing: -Math.PI / 2,
      moveDx: 0,
      moveDy: -1,
      attackCd: 0,
      slashSide: 1,
      dashCd: 0,
      dashTimer: 0,
      dashVx: 0,
      dashVy: 0,
      dashIframes: 0,
      invulnTimer: 0,
      hurtBlinkTimer: 0,
      insightTimer: 0
    },
    boss: {
      x: MG_INK_W / 2,
      y: 192,
      r: MG_DUEL_BOSS_R,
      facing: Math.PI / 2,
      state: 'chase', // 'chase' | 'telegraph' | 'strike' | 'vuln' | 'stagger'
      timer: 0.75,
      maxTimer: 0.75,
      posture: 0,
      maxPosture: MG_DUEL_BASE_POSTURE,
      attack: null,
      comboFollowup: 0,
      vulnHitCount: 0,
      lastPattern: '',
      hitFlash: 0
    },
    waves: [],
    waveTimer: 46,
    slashes: [],
    afterimages: [],
    sparks: [],
    floatTexts: [],
    hurtFlash: 0,
    insightFlash: 0,
    popupText: '',
    popupTimer: 0
  };
}

function mgAddInkSparks(x, y, color, count = 10) {
  const ink = minigame.inkslash;
  if (!ink) return;
  for (let i = 0; i < count; i++) {
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.45;
    const spd = 65 + Math.random() * 145;
    ink.sparks.push({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      r: 2 + Math.random() * 2.2,
      life: 0.28 + Math.random() * 0.22,
      maxLife: 0.50,
      color
    });
  }
}

function mgDuelAddFloat(ink, x, y, text, color = '#f0d89d') {
  ink.floatTexts.push({
    x: Math.max(36, Math.min(MG_INK_W - 36, x)),
    y,
    text,
    color,
    life: 0.78,
    maxLife: 0.78
  });
}

function mgDuelTakeDamage(ink, msg) {
  const p = ink.player;
  if (p.invulnTimer > 0 || p.dashIframes > 0) return;
  ink.focus = Math.max(0, ink.focus - 1);
  ink.streak = 0;
  p.invulnTimer = 0.78;
  p.hurtBlinkTimer = 0.78;
  p.insightTimer = 0;
  ink.hurtFlash = 0.42;
  ink.popupText = msg;
  ink.popupTimer = 1.2;
  mgAddInkSparks(p.x, p.y, '#ef4444', 18);
  mgPlayTone(155, 0.16, 'sawtooth', 0.06, 90);
  if (ink.focus <= 0) {
    mgTriggerGameOver('护体心神耗尽，败于剑影宗师');
  }
}

function mgDuelTriggerInsight(ink) {
  const p = ink.player;
  p.dashCd = 0;
  p.invulnTimer = Math.max(p.invulnTimer, 0.45);
  p.dashIframes = Math.max(p.dashIframes, 0.22);
  p.insightTimer = MG_DUEL_INSIGHT_DUR;
  ink.insightFlash = 0.36;
  ink.popupText = '⚡ 识破！闪避刷新 · 2秒内积分 +50%';
  ink.popupTimer = 1.25;
  mgAddInkSparks(p.x, p.y, '#6ee7b7', 16);
  mgDuelAddFloat(ink, p.x, p.y - 18, '⚡ 识破', '#6ee7b7');
  mgPlayTone(659, 0.10, 'triangle', 0.06, 988);
}

function mgDuelDash() {
  const ink = minigame.inkslash;
  if (!ink || minigame.state !== 'PLAYING') return;
  const p = ink.player;
  if (p.dashCd > 0 || p.dashTimer > 0) return;

  let dx = (minigame.keys.right ? 1 : 0) - (minigame.keys.left ? 1 : 0);
  let dy = (minigame.keys.down ? 1 : 0) - (minigame.keys.up ? 1 : 0);
  if (dx === 0 && dy === 0 && ink.pointerTarget) {
    const pdx = ink.pointerTarget.x - p.x;
    const pdy = ink.pointerTarget.y - p.y;
    const pd = Math.hypot(pdx, pdy);
    if (pd > 6) { dx = pdx / pd; dy = pdy / pd; }
  }
  if (dx === 0 && dy === 0) {
    dx = p.moveDx || Math.cos(p.facing);
    dy = p.moveDy || Math.sin(p.facing);
  }
  const len = Math.hypot(dx, dy) || 1;
  dx /= len;
  dy /= len;

  const spd = MG_DUEL_DASH_DIST / MG_DUEL_DASH_DUR;
  p.dashVx = dx * spd;
  p.dashVy = dy * spd;
  p.dashTimer = MG_DUEL_DASH_DUR;
  p.dashIframes = MG_DUEL_DASH_IFRAMES;
  p.dashCd = MG_DUEL_DASH_CD;
  p.facing = Math.atan2(dy, dx);
  mgPlayTone(440, 0.07, 'sine', 0.045, 620);
}

function mgDuelBuildAttack(ink, forcedType = null) {
  const b = ink.boss;
  const p = ink.player;
  const t = minigame.elapsedSec;
  const effSpeed = mgGetEffectiveSpeed();
  const angleToP = Math.atan2(p.y - b.y, p.x - b.x);
  b.facing = angleToP;

  let type = forcedType;
  if (!type) {
    const pool = ['thrust', 'sweep', 'slam'];
    if (t >= 18) pool.push('rain');
    if (t >= 34) pool.push('cross');
    if (t >= 52) pool.push('double_sweep');
    const filtered = pool.filter(k => k !== b.lastPattern);
    const pick = filtered.length ? filtered : pool;
    type = pick[Math.floor(Math.random() * pick.length)];
    b.lastPattern = type;
  }

  const speedScale = Math.pow(effSpeed, 0.34);
  if (type === 'thrust') {
    const dist = 250;
    const endPos = { x: b.x + Math.cos(angleToP) * dist, y: b.y + Math.sin(angleToP) * dist, r: b.r };
    mgDuelClampArena(endPos, 4);
    const dur = Math.max(0.56, 0.96 / speedScale);
    return {
      type: 'thrust',
      name: '破军突刺',
      x1: b.x, y1: b.y,
      x2: endPos.x, y2: endPos.y,
      halfW: 22,
      teleDur: dur,
      strikeDur: 0.18,
      vulnDur: Math.max(0.90, 1.24 / Math.pow(effSpeed, 0.18)),
      dealtDamage: false,
      perfectDodged: false
    };
  }
  if (type === 'sweep' || type === 'double_sweep') {
    const isDouble = type === 'double_sweep';
    const dur = Math.max(0.52, (forcedType ? 0.62 : 0.90) / speedScale);
    return {
      type: 'sweep',
      name: isDouble ? '回风二连斩' : '横扫千军',
      cx: b.x, cy: b.y,
      angle: angleToP,
      halfArc: 1.26, // ~144° 扇形
      radius: 138,
      teleDur: dur,
      strikeDur: 0.18,
      vulnDur: Math.max(0.95, (isDouble ? 1.38 : 1.22) / Math.pow(effSpeed, 0.18)),
      followupCount: isDouble ? 1 : 0,
      dealtDamage: false,
      perfectDodged: false
    };
  }
  if (type === 'slam') {
    const distP = Math.hypot(p.x - b.x, p.y - b.y);
    const leap = distP > 115;
    const tx = leap ? p.x : b.x;
    const ty = leap ? p.y : b.y;
    const target = { x: tx, y: ty, r: b.r };
    mgDuelClampArena(target, 6);
    const dur = Math.max(0.60, 1.02 / speedScale);
    return {
      type: 'slam',
      name: leap ? '踏岳重劈' : '裂地重劈',
      cx: target.x, cy: target.y,
      radius: 112,
      leapTarget: leap,
      startX: b.x, startY: b.y,
      teleDur: dur,
      strikeDur: 0.20,
      vulnDur: Math.max(0.92, 1.26 / Math.pow(effSpeed, 0.18)),
      dealtDamage: false,
      perfectDodged: false
    };
  }
  if (type === 'rain') {
    const count = t >= 70 ? 5 : (t >= 40 ? 4 : 3);
    const circles = [{ x: p.x, y: p.y, r: 44 }];
    for (let i = 1; i < count; i++) {
      let cx = MG_DUEL_ARENA_PAD + 56 + Math.random() * (MG_INK_W - (MG_DUEL_ARENA_PAD + 56) * 2);
      let cy = MG_DUEL_ARENA_TOP + 56 + Math.random() * (MG_INK_H - MG_DUEL_ARENA_TOP - MG_DUEL_ARENA_PAD - 112);
      for (let tries = 0; tries < 25; tries++) {
        const tx = MG_DUEL_ARENA_PAD + 56 + Math.random() * (MG_INK_W - (MG_DUEL_ARENA_PAD + 56) * 2);
        const ty = MG_DUEL_ARENA_TOP + 56 + Math.random() * (MG_INK_H - MG_DUEL_ARENA_TOP - MG_DUEL_ARENA_PAD - 112);
        if (circles.every(c => Math.hypot(tx - c.x, ty - c.y) >= 72)) { cx = tx; cy = ty; break; }
      }
      circles.push({ x: Math.round(cx), y: Math.round(cy), r: 44 });
    }
    const dur = Math.max(0.64, 1.08 / speedScale);
    return {
      type: 'rain',
      name: '万剑点名',
      circles,
      teleDur: dur,
      strikeDur: 0.20,
      vulnDur: Math.max(0.90, 1.18 / Math.pow(effSpeed, 0.18)),
      dealtDamage: false,
      perfectDodged: false
    };
  }
  /* cross: 十字纵横斩 */
  const baseAng = Math.random() < 0.5 ? 0 : Math.PI / 4;
  const dur = Math.max(0.62, 1.05 / speedScale);
  return {
    type: 'cross',
    name: '十字纵横斩',
    cx: b.x, cy: b.y,
    angle: baseAng,
    halfW: 20,
    len: 460,
    teleDur: dur,
    strikeDur: 0.19,
    vulnDur: Math.max(0.92, 1.25 / Math.pow(effSpeed, 0.18)),
    dealtDamage: false,
    perfectDodged: false
  };
}

function mgDuelCheckAttackHit(atk, px, py, pr) {
  if (!atk) return false;
  if (atk.type === 'thrust') {
    return mgDistPointToSegment(px, py, atk.x1, atk.y1, atk.x2, atk.y2) <= atk.halfW + pr - 2;
  }
  if (atk.type === 'sweep') {
    const dx = px - atk.cx;
    const dy = py - atk.cy;
    const dist = Math.hypot(dx, dy);
    if (dist > atk.radius + pr - 3) return false;
    if (dist <= 18) return true;
    const diff = Math.abs(mgDuelWrapAngle(Math.atan2(dy, dx) - atk.angle));
    return diff <= atk.halfArc + 0.06;
  }
  if (atk.type === 'slam') {
    return Math.hypot(px - atk.cx, py - atk.cy) <= atk.radius + pr - 3;
  }
  if (atk.type === 'rain') {
    for (let i = 0; i < atk.circles.length; i++) {
      const c = atk.circles[i];
      if (Math.hypot(px - c.x, py - c.y) <= c.r + pr - 3) return true;
    }
    return false;
  }
  if (atk.type === 'cross') {
    for (let k = 0; k < 2; k++) {
      const a = atk.angle + k * (Math.PI / 2);
      const ca = Math.cos(a) * atk.len;
      const sa = Math.sin(a) * atk.len;
      if (mgDistPointToSegment(px, py, atk.cx - ca, atk.cy - sa, atk.cx + ca, atk.cy + sa) <= atk.halfW + pr - 2) {
        return true;
      }
    }
    return false;
  }
  return false;
}

function mgDuelSpawnAmbientWave(ink) {
  const effSpeed = mgGetEffectiveSpeed();
  const side = Math.floor(Math.random() * 4);
  let x, y, dx, dy;
  if (side === 0) {
    x = MG_DUEL_ARENA_PAD;
    y = MG_DUEL_ARENA_TOP + 45 + Math.random() * (MG_INK_H - MG_DUEL_ARENA_TOP - MG_DUEL_ARENA_PAD - 90);
    dx = 1; dy = (Math.random() - 0.5) * 0.35;
  } else if (side === 1) {
    x = MG_INK_W - MG_DUEL_ARENA_PAD;
    y = MG_DUEL_ARENA_TOP + 45 + Math.random() * (MG_INK_H - MG_DUEL_ARENA_TOP - MG_DUEL_ARENA_PAD - 90);
    dx = -1; dy = (Math.random() - 0.5) * 0.35;
  } else if (side === 2) {
    x = MG_DUEL_ARENA_PAD + 45 + Math.random() * (MG_INK_W - (MG_DUEL_ARENA_PAD + 45) * 2);
    y = MG_DUEL_ARENA_TOP;
    dx = (Math.random() - 0.5) * 0.35; dy = 1;
  } else {
    x = MG_DUEL_ARENA_PAD + 45 + Math.random() * (MG_INK_W - (MG_DUEL_ARENA_PAD + 45) * 2);
    y = MG_INK_H - MG_DUEL_ARENA_PAD;
    dx = (Math.random() - 0.5) * 0.35; dy = -1;
  }
  const len = Math.hypot(dx, dy) || 1;
  ink.waves.push({
    state: 'warn',
    warnTimer: 0.65,
    maxWarn: 0.65,
    x, y,
    dx: dx / len,
    dy: dy / len,
    speed: 205 + effSpeed * 32,
    r: 15,
    hit: false,
    perfectDodged: false
  });
  ink.waveTimer = Math.max(3.6, 6.8 / Math.pow(effSpeed, 0.35));
}

function mgDuelPerformPlayerSlash(ink) {
  const p = ink.player;
  const b = ink.boss;
  p.attackCd = MG_DUEL_ATTACK_CD; // 严格锁定攻速上限：每秒最多 3 刀
  p.slashSide *= -1;
  ink.totalHits++;

  const ang = Math.atan2(b.y - p.y, b.x - p.x);
  p.facing = ang;
  const isStagger = b.state === 'stagger';
  const isVuln = b.state === 'vuln';
  const hasInsight = p.insightTimer > 0;
  const insightMult = hasInsight ? MG_DUEL_INSIGHT_MULT : 1.0;

  if (isVuln && b.vulnHitCount === 0) {
    ink.streak++;
  }
  if (isVuln) b.vulnHitCount++;

  const streakMult = mgGetInkStreakMult(ink.streak);
  const rate = mgGetScoreRate(minigame.elapsedSec);
  /* 基础积分降低 30%：破绽 0.735、门户大开 1.155、非破绽为破绽的 35%（0.25725） */
  const vulnBase = 1.05 * 0.7;
  const staggerBase = 1.65 * 0.7;
  const normalBase = vulnBase * 0.35;
  const baseMult = isStagger ? staggerBase : (isVuln ? vulnBase : normalBase);
  const gained = baseMult * rate * streakMult * insightMult;
  minigame.score += gained;

  b.hitFlash = 0.12;
  const slashColor = isStagger ? '#fde047' : (hasInsight ? '#6ee7b7' : (isVuln ? '#f0d89d' : '#cbd5e1'));
  ink.slashes.push({
    x: p.x + Math.cos(ang) * 26,
    y: p.y + Math.sin(ang) * 26,
    angle: ang,
    side: p.slashSide,
    radius: isStagger ? 42 : (isVuln ? 36 : 28),
    life: 0.16,
    maxLife: 0.16,
    color: slashColor
  });
  mgAddInkSparks(
    b.x - Math.cos(ang) * b.r * 0.6,
    b.y - Math.sin(ang) * b.r * 0.6,
    slashColor,
    isStagger ? 10 : (isVuln ? 7 : 4)
  );
  mgDuelAddFloat(
    ink,
    b.x + (Math.random() - 0.5) * 26,
    b.y - b.r - 8,
    `+${gained.toFixed(1)}`,
    isStagger ? '#fde047' : (hasInsight ? '#6ee7b7' : (isVuln ? '#f5e2ad' : '#cbd5e1'))
  );
  if (isVuln || isStagger) {
    mgPlayTone(isStagger ? 660 : (hasInsight ? 587 : 500), 0.06, 'triangle', 0.045, isStagger ? 820 : 620);
  } else {
    mgPlayTone(310, 0.04, 'sine', 0.025);
  }

  /* 削减 Boss 架势条（满槽触发【门户大开】硬直 2 秒，绝不回血） */
  if (!isStagger) {
    const postureDmg = (isVuln ? 16 : 4) * 0.65 * (hasInsight ? 1.35 : 1.0);
    b.posture = Math.min(b.maxPosture, b.posture + postureDmg);
    if (b.posture >= b.maxPosture) {
      ink.breaks++;
      ink.streak++;
      const breakBonus = (3.0 * 0.7) * rate * mgGetInkStreakMult(ink.streak);
      minigame.score += breakBonus;
      b.posture = 0;
      b.maxPosture = MG_DUEL_BASE_POSTURE + ink.breaks * 25;
      b.state = 'stagger';
      b.timer = MG_DUEL_STAGGER_DUR;
      b.maxTimer = MG_DUEL_STAGGER_DUR;
      b.attack = null;
      b.comboFollowup = 0;
      ink.popupText = `⚔ 门户大开！破防 +${breakBonus.toFixed(1)} 分`;
      ink.popupTimer = 1.35;
      mgAddInkSparks(b.x, b.y, '#fde047', 22);
      mgPlayTone(523, 0.16, 'triangle', 0.07, 880);
    }
  }
}

function mgUpdateInkslash(dt) {
  const ink = minigame.inkslash;
  if (!ink) return;
  const p = ink.player;
  const b = ink.boss;
  const effSpeed = mgGetEffectiveSpeed();

  if (ink.hurtFlash > 0) ink.hurtFlash = Math.max(0, ink.hurtFlash - dt);
  if (ink.insightFlash > 0) ink.insightFlash = Math.max(0, ink.insightFlash - dt);
  if (ink.popupTimer > 0) ink.popupTimer = Math.max(0, ink.popupTimer - dt);
  if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
  if (p.attackCd > 0) p.attackCd = Math.max(0, p.attackCd - dt);
  if (p.dashCd > 0) p.dashCd = Math.max(0, p.dashCd - dt);
  if (p.dashIframes > 0) p.dashIframes = Math.max(0, p.dashIframes - dt);
  if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
  if (p.hurtBlinkTimer > 0) p.hurtBlinkTimer = Math.max(0, p.hurtBlinkTimer - dt);
  if (p.insightTimer > 0) p.insightTimer = Math.max(0, p.insightTimer - dt);

  /* 1. 玩家 360° 走位与身法闪避 */
  if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
    ink.afterimages.push({ x: p.x, y: p.y, life: 0.22, maxLife: 0.22, color: p.insightTimer > 0 ? '#6ee7b7' : '#93c5fd' });
    p.x += p.dashVx * dt;
    p.y += p.dashVy * dt;
  } else {
    let dx = (minigame.keys.right ? 1 : 0) - (minigame.keys.left ? 1 : 0);
    let dy = (minigame.keys.down ? 1 : 0) - (minigame.keys.up ? 1 : 0);
    if (dx === 0 && dy === 0 && ink.pointerTarget) {
      const pdx = ink.pointerTarget.x - p.x;
      const pdy = ink.pointerTarget.y - p.y;
      const pd = Math.hypot(pdx, pdy);
      if (pd > 6) {
        dx = pdx / pd;
        dy = pdy / pd;
        const step = Math.min(pd, MG_DUEL_PLAYER_SPEED * dt);
        p.x += dx * step;
        p.y += dy * step;
        p.moveDx = dx;
        p.moveDy = dy;
        p.facing = Math.atan2(dy, dx);
        dx = 0; dy = 0;
      }
    }
    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      p.x += dx * MG_DUEL_PLAYER_SPEED * dt;
      p.y += dy * MG_DUEL_PLAYER_SPEED * dt;
      p.moveDx = dx;
      p.moveDy = dy;
      p.facing = Math.atan2(dy, dx);
    }
  }
  mgDuelClampArena(p);

  /* 2. 剑影宗师状态机：游走 → 红区蓄力预警 → 挥招判定 → 金色破绽 / 崩防硬直 */
  b.timer -= dt;
  if (b.state === 'chase') {
    const dx = p.x - b.x;
    const dy = p.y - b.y;
    const dist = Math.hypot(dx, dy) || 1;
    b.facing = Math.atan2(dy, dx);
    const chaseSpd = 95 + Math.min(85, effSpeed * 22);
    if (dist > 78) {
      b.x += (dx / dist) * chaseSpd * dt;
      b.y += (dy / dist) * chaseSpd * dt;
      mgDuelClampArena(b);
    }
    if (b.timer <= 0) {
      const atk = mgDuelBuildAttack(ink);
      b.attack = atk;
      b.comboFollowup = atk.followupCount || 0;
      b.state = 'telegraph';
      b.timer = atk.teleDur;
      b.maxTimer = atk.teleDur;
      mgPlayTone(230, 0.08, 'triangle', 0.04, 280);
    }
  } else if (b.state === 'telegraph') {
    if (b.timer <= 0) {
      const atk = b.attack;
      b.state = 'strike';
      b.timer = atk ? atk.strikeDur : 0.18;
      b.maxTimer = b.timer;
      mgPlayTone(180, 0.12, 'sawtooth', 0.05, 110);
    }
  } else if (b.state === 'strike') {
    const atk = b.attack;
    if (atk) {
      const ratio = 1 - Math.max(0, b.timer / Math.max(0.01, b.maxTimer));
      if (atk.type === 'thrust') {
        b.x = atk.x1 + (atk.x2 - atk.x1) * ratio;
        b.y = atk.y1 + (atk.y2 - atk.y1) * ratio;
      } else if (atk.type === 'slam' && atk.leapTarget) {
        b.x = atk.startX + (atk.cx - atk.startX) * ratio;
        b.y = atk.startY + (atk.cy - atk.startY) * ratio;
      }
      if (!atk.perfectDodged && mgDuelCheckAttackHit(atk, p.x, p.y, p.r)) {
        if (p.dashIframes > 0) {
          atk.perfectDodged = true;
          mgDuelTriggerInsight(ink);
        } else if (!atk.dealtDamage && p.invulnTimer <= 0) {
          atk.dealtDamage = true;
          mgDuelTakeDamage(ink, `遭【${atk.name}】击中 · 护体 -1`);
          if (minigame.state !== 'PLAYING') return;
        }
      }
    }
    if (b.timer <= 0) {
      if (b.comboFollowup > 0) {
        b.comboFollowup--;
        const nextAtk = mgDuelBuildAttack(ink, 'sweep');
        nextAtk.name = '回风二连·续斩';
        b.attack = nextAtk;
        b.state = 'telegraph';
        b.timer = nextAtk.teleDur;
        b.maxTimer = nextAtk.teleDur;
        mgPlayTone(250, 0.07, 'triangle', 0.04, 310);
      } else {
        const vulnDur = (b.attack && b.attack.vulnDur) || 1.15;
        b.state = 'vuln';
        b.timer = vulnDur;
        b.maxTimer = vulnDur;
        b.attack = null;
        b.vulnHitCount = 0;
      }
    }
  } else if (b.state === 'vuln') {
    if (b.timer <= 0) {
      b.state = 'chase';
      b.timer = Math.max(0.32, 0.72 / Math.pow(effSpeed, 0.30));
      b.maxTimer = b.timer;
    }
  } else if (b.state === 'stagger') {
    if (b.timer <= 0) {
      b.state = 'chase';
      b.timer = Math.max(0.35, 0.65 / Math.pow(effSpeed, 0.25));
      b.maxTimer = b.timer;
    }
  }

  /* 轻柔身位分离（仅防止重叠穿模，贴身不扣血） */
  const sepDx = p.x - b.x;
  const sepDy = p.y - b.y;
  const sepDist = Math.hypot(sepDx, sepDy);
  const minSep = p.r + b.r;
  if (sepDist > 0.001 && sepDist < minSep && p.dashTimer <= 0) {
    const push = minSep - sepDist;
    p.x += (sepDx / sepDist) * push;
    p.y += (sepDy / sepDist) * push;
    mgDuelClampArena(p);
  }

  /* 3. 中后期场边游走剑气干扰（45 秒起启用） */
  if (minigame.elapsedSec >= 45) {
    ink.waveTimer -= dt;
    if (ink.waveTimer <= 0) mgDuelSpawnAmbientWave(ink);
  }
  for (let i = ink.waves.length - 1; i >= 0; i--) {
    const w = ink.waves[i];
    if (w.state === 'warn') {
      w.warnTimer -= dt;
      if (w.warnTimer <= 0) w.state = 'fly';
      continue;
    }
    const prevX = w.x;
    const prevY = w.y;
    w.x += w.dx * w.speed * dt;
    w.y += w.dy * w.speed * dt;
    if (w.x < -30 || w.x > MG_INK_W + 30 || w.y < MG_DUEL_ARENA_TOP - 30 || w.y > MG_INK_H + 30) {
      ink.waves.splice(i, 1);
      continue;
    }
    if (!w.hit && !w.perfectDodged && mgDistPointToSegment(p.x, p.y, prevX, prevY, w.x, w.y) <= w.r + p.r - 3) {
      if (p.dashIframes > 0) {
        w.perfectDodged = true;
        mgDuelTriggerInsight(ink);
      } else if (p.invulnTimer <= 0) {
        w.hit = true;
        mgDuelTakeDamage(ink, '遭游走剑气割伤 · 护体 -1');
        if (minigame.state !== 'PLAYING') return;
      }
    }
  }

  /* 4. 玩家近身自动挥招（严格上限：每秒最多 3 刀） */
  if (p.attackCd <= 0 && Math.hypot(p.x - b.x, p.y - b.y) <= MG_DUEL_ATTACK_RANGE) {
    mgDuelPerformPlayerSlash(ink);
  }

  /* 5. 特效生命周期衰减 */
  for (let i = ink.slashes.length - 1; i >= 0; i--) {
    ink.slashes[i].life -= dt;
    if (ink.slashes[i].life <= 0) ink.slashes.splice(i, 1);
  }
  for (let i = ink.afterimages.length - 1; i >= 0; i--) {
    ink.afterimages[i].life -= dt;
    if (ink.afterimages[i].life <= 0) ink.afterimages.splice(i, 1);
  }
  for (let i = ink.sparks.length - 1; i >= 0; i--) {
    const sp = ink.sparks[i];
    sp.life -= dt;
    sp.x += sp.vx * dt;
    sp.y += sp.vy * dt;
    sp.vx *= 0.92;
    sp.vy *= 0.92;
    if (sp.life <= 0) ink.sparks.splice(i, 1);
  }
  for (let i = ink.floatTexts.length - 1; i >= 0; i--) {
    const ft = ink.floatTexts[i];
    ft.life -= dt;
    ft.y -= 28 * dt;
    if (ft.life <= 0) ink.floatTexts.splice(i, 1);
  }
}

/* ============================================================================
   渲染系统
   ============================================================================ */
function mgSetupCanvasSize(canvas, cssW, cssH) {
  if (!canvas || typeof window === 'undefined') return null;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
  }
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function mgDrawStoneCell(ctx, x, y, size, color, border, opts = null) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x + 1.5, y + 1.5, size - 3, size - 3);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(x + 3, y + 3, size - 6, 3);
  ctx.fillRect(x + 3, y + 3, 3, size - 6);
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x + 1.5, y + 1.5, size - 3, size - 3);
  ctx.strokeStyle = 'rgba(248,245,235,0.16)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 5.5, y + 5.5, size - 11, size - 11);

  if (opts && opts.cracked) {
    /* 碎沙裂石：醒目锯齿裂纹 + 沙粒点缀 */
    ctx.strokeStyle = 'rgba(25,28,26,0.78)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x + size * 0.22, y + size * 0.18);
    ctx.lineTo(x + size * 0.46, y + size * 0.46);
    ctx.lineTo(x + size * 0.36, y + size * 0.62);
    ctx.lineTo(x + size * 0.78, y + size * 0.82);
    ctx.moveTo(x + size * 0.46, y + size * 0.46);
    ctx.lineTo(x + size * 0.76, y + size * 0.30);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(246,236,204,0.68)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(x + size * 0.25, y + size * 0.18);
    ctx.lineTo(x + size * 0.49, y + size * 0.46);
    ctx.lineTo(x + size * 0.79, y + size * 0.80);
    ctx.stroke();
  } else if (opts && opts.sand) {
    /* 落定碎沙：细密沙纹 */
    ctx.fillStyle = 'rgba(248,238,208,0.45)';
    ctx.fillRect(x + size * 0.28, y + size * 0.35, 2, 2);
    ctx.fillRect(x + size * 0.62, y + size * 0.44, 2, 2);
    ctx.fillRect(x + size * 0.44, y + size * 0.68, 2, 2);
  }
  ctx.restore();
}

function mgRenderNextCanvas() {
  const nextCanvas = $('mgNextCanvas');
  if (!nextCanvas) return;
  const ctx = mgSetupCanvasSize(nextCanvas, 120, 84);
  if (!ctx) return;
  ctx.fillStyle = '#1f2825';
  ctx.fillRect(0, 0, 120, 84);
  const ts = minigame.tetris;
  if (!ts || !ts.nextSpec || !MG_STONE_SHAPES[ts.nextSpec.key]) return;
  const spec = ts.nextSpec;
  const def = MG_STONE_SHAPES[spec.key];
  const pal = MG_STONE_ELEMENTS[spec.elem] || MG_STONE_ELEMENTS.jade;
  const cell = 19;
  let minX = 9, maxX = 0, minY = 9, maxY = 0;
  def.cells.forEach(([cx, cy]) => {
    if (cx < minX) minX = cx;
    if (cx > maxX) maxX = cx;
    if (cy < minY) minY = cy;
    if (cy > maxY) maxY = cy;
  });
  const bw = (maxX - minX + 1) * cell;
  const bh = (maxY - minY + 1) * cell;
  const ox = Math.floor((120 - bw) / 2);
  const oy = Math.floor((84 - bh) / 2) - (spec.cracked ? 5 : 0);
  def.cells.forEach(([cx, cy]) => {
    mgDrawStoneCell(ctx, ox + (cx - minX) * cell, oy + (cy - minY) * cell, cell, pal.color, pal.border, { cracked: spec.cracked });
  });
  if (spec.cracked) {
    ctx.fillStyle = '#f0d89d';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('碎沙裂石', 60, 81);
  }
}

function mgRenderTetrisCanvas() {
  const canvas = $('mgCanvas');
  if (!canvas) return;
  const ctx = mgSetupCanvasSize(canvas, MG_TETRIS_W, MG_TETRIS_H);
  if (!ctx) return;

  ctx.fillStyle = '#1f2825';
  ctx.fillRect(0, 0, MG_TETRIS_W, MG_TETRIS_H);

  ctx.strokeStyle = 'rgba(244,241,232,0.07)';
  ctx.lineWidth = 1;
  for (let c = 1; c < MG_TETRIS_COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(c * MG_TETRIS_CELL + 0.5, 0);
    ctx.lineTo(c * MG_TETRIS_CELL + 0.5, MG_TETRIS_H);
    ctx.stroke();
  }
  for (let r = 1; r < MG_TETRIS_ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * MG_TETRIS_CELL + 0.5);
    ctx.lineTo(MG_TETRIS_W, r * MG_TETRIS_CELL + 0.5);
    ctx.stroke();
  }

  const ts = minigame.tetris;
  if (!ts) return;

  for (let r = 0; r < MG_TETRIS_ROWS; r++) {
    for (let c = 0; c < MG_TETRIS_COLS; c++) {
      const cell = ts.board[r][c];
      if (cell) {
        mgDrawStoneCell(ctx, c * MG_TETRIS_CELL, r * MG_TETRIS_CELL, MG_TETRIS_CELL, cell.color, cell.border, cell);
      }
    }
  }

  if (ts.current) {
    const p = ts.current;
    p.cells.forEach(([cx, cy]) => {
      const dr = p.y + cy;
      if (dr >= 0) {
        mgDrawStoneCell(ctx, (p.x + cx) * MG_TETRIS_CELL, dr * MG_TETRIS_CELL, MG_TETRIS_CELL, p.color, p.border, p);
      }
    });
  }

  if (ts.bursts && ts.bursts.length) {
    for (let i = 0; i < ts.bursts.length; i++) {
      const b = ts.bursts[i];
      const a = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.globalAlpha = a * 0.85;
      ctx.fillStyle = b.color;
      const pad = (1 - a) * 6;
      ctx.fillRect(
        b.c * MG_TETRIS_CELL + pad,
        b.r * MG_TETRIS_CELL + pad,
        MG_TETRIS_CELL - pad * 2,
        MG_TETRIS_CELL - pad * 2
      );
      ctx.restore();
    }
  }

  if (ts.flashTimer > 0) {
    ctx.fillStyle = `rgba(166,138,82,${Math.min(0.28, ts.flashTimer * 1.4)})`;
    ctx.fillRect(0, 0, MG_TETRIS_W, MG_TETRIS_H);
  }

  if (ts.flowStreak >= 2) {
    ctx.save();
    ctx.fillStyle = 'rgba(166,138,82,0.26)';
    ctx.strokeStyle = 'rgba(232,207,145,0.75)';
    ctx.lineWidth = 1;
    ctx.fillRect(10, 10, 112, 24);
    ctx.strokeRect(10.5, 10.5, 111, 23);
    ctx.fillStyle = '#f5e2ad';
    ctx.font = 'bold 11.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`行云流水 ×${ts.flowStreak}`, 66, 22);
    ctx.restore();
  }

  if (ts.popupTimer > 0 && ts.popupText) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, ts.popupTimer * 1.5);
    ctx.fillStyle = 'rgba(24,32,29,0.84)';
    ctx.fillRect(18, 42, MG_TETRIS_W - 36, 30);
    ctx.strokeStyle = 'rgba(166,138,82,0.78)';
    ctx.lineWidth = 1;
    ctx.strokeRect(18.5, 42.5, MG_TETRIS_W - 37, 29);
    ctx.fillStyle = '#f0d89d';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ts.popupText, MG_TETRIS_W / 2, 57);
    ctx.restore();
  }
}

function mgRenderShaftCanvas() {
  const canvas = $('mgCanvas');
  if (!canvas) return;
  const ctx = mgSetupCanvasSize(canvas, MG_SHAFT_W, MG_SHAFT_H);
  if (!ctx) return;

  const bg = ctx.createLinearGradient(0, 0, 0, MG_SHAFT_H);
  bg.addColorStop(0, '#1a2320');
  bg.addColorStop(0.55, '#222e2a');
  bg.addColorStop(1, '#2b3833');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, MG_SHAFT_W, MG_SHAFT_H);

  ctx.strokeStyle = 'rgba(244,241,232,0.045)';
  ctx.lineWidth = 1;
  for (let x = 50; x < MG_SHAFT_W; x += 50) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, MG_SHAFT_CEILING_H);
    ctx.lineTo(x + 0.5, MG_SHAFT_H);
    ctx.stroke();
  }

  const sh = minigame.shaft;
  if (sh) {
    for (let i = 0; i < sh.platforms.length; i++) {
      const plat = sh.platforms[i];
      if (plat.broken) continue;
      if (plat.type === 'fragile') {
        const ratio = Math.max(0.25, plat.crumbleTimer / 0.38);
        ctx.save();
        ctx.globalAlpha = plat.touched ? ratio : 1;
        ctx.fillStyle = '#b99660';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.strokeStyle = '#6f5228';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(plat.x + 0.5, plat.y + 0.5, plat.w - 1, plat.h - 1);
        ctx.beginPath();
        ctx.moveTo(plat.x + plat.w * 0.28, plat.y + 1);
        ctx.lineTo(plat.x + plat.w * 0.35, plat.y + plat.h - 1);
        ctx.moveTo(plat.x + plat.w * 0.70, plat.y + 1);
        ctx.lineTo(plat.x + plat.w * 0.63, plat.y + plat.h - 1);
        ctx.stroke();
        ctx.restore();
      } else if (plat.type === 'left' || plat.type === 'right') {
        ctx.fillStyle = '#4c6f7a';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.strokeStyle = '#2d4750';
        ctx.lineWidth = 1;
        ctx.strokeRect(plat.x + 0.5, plat.y + 0.5, plat.w - 1, plat.h - 1);
        ctx.fillStyle = 'rgba(248,245,235,0.88)';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const windGlyph = plat.w < 56 ? (plat.type === 'left' ? '«' : '»') : (plat.type === 'left' ? '« « «' : '» » »');
        ctx.fillText(windGlyph, plat.x + plat.w / 2, plat.y + plat.h / 2 + 0.5);
      } else if (plat.type === 'spring') {
        ctx.fillStyle = '#7c628a';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.strokeStyle = '#4d3957';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(plat.x + 0.5, plat.y + 0.5, plat.w - 1, plat.h - 1);
        ctx.fillStyle = '#f4e7c8';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(plat.w < 64 ? '▲' : '▲ 弹 跃 ▲', plat.x + plat.w / 2, plat.y + plat.h / 2 + 0.5);
      } else {
        ctx.fillStyle = '#5c7c6d';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(plat.x + 1, plat.y + 1, plat.w - 2, 3);
        ctx.strokeStyle = '#334a3f';
        ctx.lineWidth = 1;
        ctx.strokeRect(plat.x + 0.5, plat.y + 0.5, plat.w - 1, plat.h - 1);
      }
    }

    /* 灵气团绘制 */
    for (let i = 0; i < sh.qiOrbs.length; i++) {
      const orb = sh.qiOrbs[i];
      const fadeIn = Math.min(1, orb.age / 0.25);
      const fadeOut = Math.min(1, Math.max(0, (orb.life - orb.age) / 1.4));
      const alpha = fadeIn * fadeOut;
      const pulse = 1 + Math.sin(orb.phase * 1.6) * 0.12;
      ctx.save();
      ctx.globalAlpha = alpha;
      const halo = ctx.createRadialGradient(orb.x, orb.y, 2, orb.x, orb.y, orb.r * 1.9 * pulse);
      halo.addColorStop(0, 'rgba(167, 243, 208, 0.85)');
      halo.addColorStop(0.5, 'rgba(52, 211, 153, 0.36)');
      halo.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r * 1.9 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#6ee7b7';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r * 0.62 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(orb.x - 1.5, orb.y - 1.5, orb.r * 0.3, 0, Math.PI * 2);
      ctx.fill();

      for (let k = 0; k < 2; k++) {
        const ang = orb.phase * 1.5 + k * Math.PI;
        const mx = orb.x + Math.cos(ang) * (orb.r * 1.15);
        const my = orb.y + Math.sin(ang) * (orb.r * 0.72);
        ctx.fillStyle = '#d1fae5';
        ctx.beginPath();
        ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    /* 箭矢预警与飞行绘制 */
    for (let i = 0; i < sh.arrows.length; i++) {
      const arr = sh.arrows[i];
      if (arr.state === 'warn') {
        const blink = 0.45 + 0.55 * Math.abs(Math.sin((arr.maxWarn - arr.warnTimer) * 18));
        ctx.save();
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.28 + blink * 0.28})`;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(0, arr.y);
        ctx.lineTo(MG_SHAFT_W, arr.y);
        ctx.stroke();
        ctx.setLineDash([]);

        const edgeX = arr.dir === 1 ? 14 : MG_SHAFT_W - 14;
        ctx.fillStyle = `rgba(220, 38, 38, ${0.55 + blink * 0.45})`;
        ctx.beginPath();
        if (arr.dir === 1) {
          ctx.moveTo(edgeX + 9, arr.y);
          ctx.lineTo(edgeX - 6, arr.y - 7);
          ctx.lineTo(edgeX - 6, arr.y + 7);
        } else {
          ctx.moveTo(edgeX - 9, arr.y);
          ctx.lineTo(edgeX + 6, arr.y - 7);
          ctx.lineTo(edgeX + 6, arr.y + 7);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        const tipX = arr.x;
        const tailX = arr.x - arr.dir * arr.len;
        ctx.save();
        /* 破风残影 */
        const trailGrad = ctx.createLinearGradient(tailX - arr.dir * 26, arr.y, tipX, arr.y);
        trailGrad.addColorStop(0, 'rgba(248, 113, 113, 0)');
        trailGrad.addColorStop(1, 'rgba(248, 113, 113, 0.38)');
        ctx.strokeStyle = trailGrad;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(tailX - arr.dir * 26, arr.y);
        ctx.lineTo(tipX, arr.y);
        ctx.stroke();

        /* 箭杆 */
        ctx.strokeStyle = '#d6b47c';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(tailX, arr.y);
        ctx.lineTo(tipX - arr.dir * 7, arr.y);
        ctx.stroke();

        /* 赤羽箭尾 */
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(tailX + arr.dir * 5, arr.y);
        ctx.lineTo(tailX - arr.dir * 2, arr.y - 4.5);
        ctx.moveTo(tailX + arr.dir * 5, arr.y);
        ctx.lineTo(tailX - arr.dir * 2, arr.y + 4.5);
        ctx.stroke();

        /* 铁镞箭头 */
        ctx.fillStyle = '#e5e7eb';
        ctx.strokeStyle = '#7f1d1d';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tipX, arr.y);
        ctx.lineTo(tipX - arr.dir * 9, arr.y - 4.2);
        ctx.lineTo(tipX - arr.dir * 7, arr.y);
        ctx.lineTo(tipX - arr.dir * 9, arr.y + 4.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    const p = sh.player;
    const cx = p.x + p.w / 2;
    ctx.save();
    if (p.arrowDebuffTimer > 0) {
      ctx.fillStyle = 'rgba(220, 38, 38, 0.24)';
      ctx.beginPath();
      ctx.arc(cx, p.y + p.h / 2, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = p.arrowDebuffTimer > 0 ? '#dc2626' : '#a34e3f';
    ctx.beginPath();
    ctx.moveTo(cx, p.y + 10);
    ctx.lineTo(cx - p.facing * 13, p.y + 15);
    ctx.lineTo(cx - p.facing * 9, p.y + 22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = p.arrowDebuffTimer > 0 ? '#fee2e2' : '#f4f1e8';
    ctx.fillRect(p.x + 4, p.y + 10, p.w - 8, p.h - 11);
    ctx.strokeStyle = p.arrowDebuffTimer > 0 ? '#991b1b' : '#30483d';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(p.x + 4, p.y + 10, p.w - 8, p.h - 11);
    ctx.fillStyle = '#a68a52';
    ctx.fillRect(p.x + 4, p.y + 17, p.w - 8, 3);
    ctx.fillStyle = '#f8f2e4';
    ctx.beginPath();
    ctx.arc(cx, p.y + 6.5, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#b59a63';
    ctx.beginPath();
    ctx.moveTo(cx - 10, p.y + 4.5);
    ctx.lineTo(cx, p.y - 1);
    ctx.lineTo(cx + 10, p.y + 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    /* 喷血与灵气粒子 */
    for (let i = 0; i < sh.particles.length; i++) {
      const pt = sh.particles[i];
      const alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      if (pt.kind === 'blood') {
        const ang = Math.atan2(pt.vy, pt.vx);
        ctx.translate(pt.x, pt.y);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.r * 1.45, pt.r * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    /* 浮动飘字 */
    for (let i = 0; i < sh.popups.length; i++) {
      const pop = sh.popups[i];
      const alpha = Math.max(0, Math.min(1, pop.timer / Math.min(0.4, pop.maxTimer)));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(15, 23, 20, 0.85)';
      ctx.lineWidth = 3;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }

    /* 中箭红闪与负面状态提示 */
    if (sh.hitFlash > 0) {
      ctx.save();
      ctx.strokeStyle = `rgba(220, 38, 38, ${Math.min(0.65, sh.hitFlash * 1.8)})`;
      ctx.lineWidth = 10;
      ctx.strokeRect(0, MG_SHAFT_CEILING_H, MG_SHAFT_W, MG_SHAFT_H - MG_SHAFT_CEILING_H);
      ctx.restore();
    }
    if (p.arrowDebuffTimer > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(127, 29, 29, 0.84)';
      ctx.fillRect(MG_SHAFT_W - 146, MG_SHAFT_CEILING_H + 8, 138, 22);
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.7)';
      ctx.lineWidth = 1;
      ctx.strokeRect(MG_SHAFT_W - 146 + 0.5, MG_SHAFT_CEILING_H + 8.5, 137, 21);
      ctx.fillStyle = '#fecaca';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`中箭减速/滞跳 ${p.arrowDebuffTimer.toFixed(1)}s`, MG_SHAFT_W - 77, MG_SHAFT_CEILING_H + 19);
      ctx.restore();
    }
  }

  const barGrad = ctx.createLinearGradient(0, 0, 0, MG_SHAFT_CEILING_H);
  barGrad.addColorStop(0, 'rgba(130, 44, 34, 0.94)');
  barGrad.addColorStop(1, 'rgba(163, 78, 63, 0.35)');
  ctx.fillStyle = barGrad;
  ctx.fillRect(0, 0, MG_SHAFT_W, MG_SHAFT_CEILING_H);

  const phase = sh ? sh.mistPhase * 0.08 : 0;
  ctx.strokeStyle = '#e8c499';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = 0; x <= MG_SHAFT_W; x += 12) {
    const wy = MG_SHAFT_CEILING_H - 3 + Math.sin(x * 0.06 + phase) * 2.5;
    if (x === 0) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.stroke();

  ctx.fillStyle = 'rgba(248,242,228,0.85)';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('罡  风  压  顶  ·  触  之  即  败', MG_SHAFT_W / 2, 11);
}

function mgRenderWaterfallCanvas() {
  const canvas = $('mgCanvas');
  if (!canvas) return;
  const ctx = mgSetupCanvasSize(canvas, MG_WF_W, MG_WF_H);
  if (!ctx) return;

  /* 苍岩深潭背景 */
  const bg = ctx.createLinearGradient(0, 0, 0, MG_WF_H);
  bg.addColorStop(0, '#17201d');
  bg.addColorStop(0.65, '#21302b');
  bg.addColorStop(1, '#1a2729');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, MG_WF_W, MG_WF_H);

  /* 左右岩壁 */
  ctx.fillStyle = '#151c1a';
  ctx.fillRect(0, 0, 82, 370);
  ctx.fillRect(MG_WF_W - 82, 0, 82, 370);

  /* 瀑布水柱底色 */
  const wfGrad = ctx.createLinearGradient(0, 0, 0, 365);
  wfGrad.addColorStop(0, 'rgba(180,206,204,0.22)');
  wfGrad.addColorStop(0.75, 'rgba(148,184,186,0.14)');
  wfGrad.addColorStop(1, 'rgba(220,235,232,0.28)');
  ctx.fillStyle = wfGrad;
  ctx.fillRect(88, 0, MG_WF_W - 176, 365);

  const wf = minigame.waterfall;
  if (wf) {
    /* 飞瀑雨线 */
    ctx.lineWidth = 2;
    for (let i = 0; i < wf.drops.length; i++) {
      const d = wf.drops[i];
      ctx.strokeStyle = `rgba(224,238,236,${d.alpha})`;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x + (wf.surgeState === 'active' ? wf.surgeDir * 6 : 0), d.y + d.len);
      ctx.stroke();
    }

    /* 水脉灵光（对应游走中的磐石核心位置） */
    const coreSceneX = MG_WF_W / 2 + wf.coreCenter * 82;
    const beamGrad = ctx.createLinearGradient(coreSceneX - 24, 0, coreSceneX + 24, 0);
    beamGrad.addColorStop(0, 'rgba(229,210,164,0)');
    beamGrad.addColorStop(0.5, 'rgba(229,210,164,0.16)');
    beamGrad.addColorStop(1, 'rgba(229,210,164,0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(coreSceneX - 24, 0, 48, 355);

    /* 落石红线预警 / 坠石 / 水花 */
    if (wf.rock) {
      const rk = wf.rock;
      const rkSceneX = MG_WF_W / 2 + rk.pos * 82;
      const rkHalfPx = rk.half * 82;
      if (rk.state === 'warn') {
        const pulse = 0.5 + 0.5 * Math.sin(wf.animPhase * 9);
        ctx.fillStyle = `rgba(214,88,68,${0.12 + pulse * 0.14})`;
        ctx.fillRect(rkSceneX - rkHalfPx, 0, rkHalfPx * 2, 352);
        ctx.strokeStyle = `rgba(235,120,96,${0.55 + pulse * 0.35})`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(rkSceneX, 0);
        ctx.lineTo(rkSceneX, 348);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#f5d2c8';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('▼ 落石', rkSceneX, 74);
      } else if (rk.state === 'fall') {
        ctx.save();
        ctx.translate(rkSceneX, rk.y);
        ctx.fillStyle = '#5a554c';
        ctx.strokeStyle = '#d4b89c';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-13, -6);
        ctx.lineTo(-4, -14);
        ctx.lineTo(11, -10);
        ctx.lineTo(14, 4);
        ctx.lineTo(4, 13);
        ctx.lineTo(-11, 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (rk.state === 'splash') {
        const alpha = Math.max(0, rk.timer / rk.maxTimer);
        ctx.strokeStyle = `rgba(232,240,238,${alpha * 0.85})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(rkSceneX, 336, 12 + (1 - alpha) * 26, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
    }

    /* 潭面与青石 */
    ctx.fillStyle = '#1d3234';
    ctx.fillRect(0, 352, MG_WF_W, MG_WF_H - 352);
    ctx.fillStyle = '#475750';
    ctx.beginPath();
    ctx.ellipse(MG_WF_W / 2, 356, 108, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#73877d';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    /* 瀑布下扎马步的武者（随重心位置在青石上移动并倾身） */
    const px = MG_WF_W / 2 + wf.pos * 82;
    const py = 294;
    ctx.save();
    ctx.translate(px, py + 48);
    ctx.rotate((wf.pos - wf.zoneCenter) * 0.25);
    ctx.translate(0, -48);
    /* 核心区金光气罩 */
    if (wf.inCore && minigame.state === 'PLAYING') {
      ctx.strokeStyle = 'rgba(229,210,164,0.62)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 26, 30, 0, Math.PI * 2);
      ctx.stroke();
    }
    /* 马步双腿 */
    ctx.strokeStyle = '#2d3b36';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-4, 34); ctx.lineTo(-14, 48);
    ctx.moveTo(4, 34);  ctx.lineTo(14, 48);
    ctx.stroke();
    /* 武者躯干与双拳护身 */
    ctx.fillStyle = '#f4f1e8';
    ctx.fillRect(-10, 12, 20, 24);
    ctx.strokeStyle = '#30483d';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-10, 12, 20, 24);
    ctx.fillStyle = '#a68a52';
    ctx.fillRect(-10, 25, 20, 4);
    ctx.fillStyle = '#f8f2e4';
    ctx.beginPath();
    ctx.arc(0, 4, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    /* 狂澜暗涌预警 / 冲击横幅 */
    if (wf.surgeState === 'warn' || wf.surgeState === 'active') {
      const isActive = wf.surgeState === 'active';
      ctx.save();
      ctx.fillStyle = isActive ? 'rgba(163,78,63,0.88)' : 'rgba(166,138,82,0.85)';
      ctx.fillRect(102, 20, MG_WF_W - 204, 32);
      ctx.strokeStyle = '#f4e7c8';
      ctx.lineWidth = 1;
      ctx.strokeRect(102.5, 20.5, MG_WF_W - 205, 31);
      ctx.fillStyle = '#fbfaf6';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const arrow = wf.surgeDir < 0 ? '◀◀ 狂澜左冲' : '狂澜右冲 ▶▶';
      ctx.fillText(isActive ? `【冲击】${arrow}` : `【预警】${arrow}`, MG_WF_W / 2, 36);
      ctx.restore();
    }

    /* 稳如泰山连势徽标与事件飘字 */
    if (wf.taishanStreak > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(166,138,82,0.24)';
      ctx.strokeStyle = 'rgba(232,207,145,0.72)';
      ctx.lineWidth = 1;
      ctx.fillRect(14, 18, 92, 24);
      ctx.strokeRect(14.5, 18.5, 91, 23);
      ctx.fillStyle = '#f5e2ad';
      ctx.font = 'bold 11.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`稳如泰山 ×${wf.taishanStreak}`, 60, 30);
      ctx.restore();
    }

    if (wf.popupTimer > 0 && wf.popupText) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, wf.popupTimer * 1.4);
      ctx.fillStyle = wf.popupType === 'bad' ? 'rgba(163,78,63,0.9)' : 'rgba(42,74,59,0.9)';
      ctx.fillRect(86, 234, MG_WF_W - 172, 28);
      ctx.strokeStyle = wf.popupType === 'bad' ? '#f4b5a7' : '#e8cf91';
      ctx.lineWidth = 1;
      ctx.strokeRect(86.5, 234.5, MG_WF_W - 173, 27);
      ctx.fillStyle = '#fbfaf6';
      ctx.font = 'bold 12.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(wf.popupText, MG_WF_W / 2, 248);
      ctx.restore();
    }

    /* ===== 下方镇岳平衡槽 ===== */
    const barX = 34;
    const barY = 408;
    const barW = MG_WF_W - 68;
    const barH = 26;
    const midX = barX + barW / 2;

    /* 槽底（红区危险域） */
    ctx.fillStyle = 'rgba(176,72,56,0.48)';
    ctx.fillRect(barX, barY, barW, barH);
    /* 镇岳安全区（随 zoneCenter 游走） */
    const safeCenterX = midX + wf.zoneCenter * (barW / 2);
    const safeW = wf.safeHalf * barW;
    ctx.fillStyle = 'rgba(76,101,88,0.74)';
    ctx.fillRect(safeCenterX - safeW / 2, barY, safeW, barH);
    /* 磐石核心区（随 coreCenter 游走，1.5× 加成） */
    const coreCenterX = midX + wf.coreCenter * (barW / 2);
    const coreW = wf.coreHalf * barW;
    ctx.fillStyle = 'rgba(186,154,84,0.86)';
    ctx.fillRect(coreCenterX - coreW / 2, barY, coreW, barH);

    /* 落石砸击危险区标注（叠加在平衡槽上） */
    if (wf.rock && (wf.rock.state === 'warn' || wf.rock.state === 'fall')) {
      const rk = wf.rock;
      const rkX = midX + rk.pos * (barW / 2);
      const rkW = rk.half * barW;
      const pulse = rk.state === 'fall' ? 1 : (0.45 + 0.55 * Math.sin(wf.animPhase * 10));
      ctx.fillStyle = `rgba(218,68,52,${0.32 + pulse * 0.35})`;
      ctx.fillRect(rkX - rkW / 2, barY, rkW, barH);
      ctx.strokeStyle = '#ffccc2';
      ctx.lineWidth = 2;
      ctx.strokeRect(rkX - rkW / 2 + 1, barY + 1, rkW - 2, barH - 2);
    }

    ctx.strokeStyle = '#d4cfc2';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(barX, barY, barW, barH);

    /* 核心中线刻度 */
    ctx.strokeStyle = 'rgba(248,245,235,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(coreCenterX, barY - 4);
    ctx.lineTo(coreCenterX, barY + barH + 4);
    ctx.stroke();

    /* 重心指针 */
    const knobX = midX + wf.pos * (barW / 2);
    ctx.fillStyle = wf.inCore ? '#f5e2ad' : (wf.inSafe ? '#f4f1e8' : '#e06c5a');
    ctx.beginPath();
    ctx.moveTo(knobX, barY - 6);
    ctx.lineTo(knobX + 8, barY + barH / 2);
    ctx.lineTo(knobX, barY + barH + 6);
    ctx.lineTo(knobX - 8, barY + barH / 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1f2825';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    /* 区段标注（跟随核心位置，防出界） */
    const labelX = Math.max(barX + 54, Math.min(barX + barW - 54, coreCenterX));
    ctx.fillStyle = '#e8d8b0';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('磐石核心（1.5×）', labelX, barY - 12);

    /* 下盘稳度条 */
    const stY = 468;
    const stH = 12;
    ctx.fillStyle = 'rgba(244,241,232,0.14)';
    ctx.fillRect(barX, stY, barW, stH);
    ctx.fillStyle = wf.stability > 40 ? '#6b947f' : '#c95c4b';
    ctx.fillRect(barX, stY, barW * (wf.stability / 100), stH);
    ctx.strokeStyle = 'rgba(244,241,232,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, stY, barW, stH);
    ctx.fillStyle = wf.slowTimer > 0 ? '#f4b5a7' : '#e4dfd2';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    const stabLabel = wf.slowTimer > 0
      ? `下盘稳度 ${Math.round(wf.stability)}% · 减速 ${wf.slowTimer.toFixed(1)}s`
      : `下盘稳度 ${Math.round(wf.stability)}%`;
    ctx.fillText(stabLabel, barX, stY - 7);
    ctx.fillStyle = '#e4dfd2';
    ctx.textAlign = 'right';
    ctx.fillText(wf.inCore ? '稳如磐石（1.5×积分）' : (wf.inSafe ? '镇岳稳守（1.0×积分）' : '红区失稳 · 移速 -25%'), barX + barW, stY - 7);

    if (wf.stability < 35 || wf.hitFlash > 0) {
      const a = Math.max(
        wf.stability < 35 ? (0.35 + (35 - wf.stability) / 70) : 0,
        wf.hitFlash * 1.4
      );
      ctx.strokeStyle = `rgba(195,78,62,${Math.min(0.95, a)})`;
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, MG_WF_W - 6, MG_WF_H - 6);
    }
  }
}

function mgRenderInkslashCanvas() {
  const canvas = $('mgCanvas');
  if (!canvas) return;
  const ctx = mgSetupCanvasSize(canvas, MG_INK_W, MG_INK_H);
  if (!ctx) return;

  /* 演武宣墨底板 */
  const bg = ctx.createRadialGradient(MG_INK_W / 2, MG_INK_H / 2 + 16, 40, MG_INK_W / 2, MG_INK_H / 2 + 16, 320);
  bg.addColorStop(0, '#25312c');
  bg.addColorStop(1, '#171f1c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, MG_INK_W, MG_INK_H);

  /* 演武擂台边界与暗纹太极圆环 */
  const arenaX = MG_DUEL_ARENA_PAD;
  const arenaY = MG_DUEL_ARENA_TOP;
  const arenaW = MG_INK_W - MG_DUEL_ARENA_PAD * 2;
  const arenaH = MG_INK_H - MG_DUEL_ARENA_TOP - MG_DUEL_ARENA_PAD;
  ctx.strokeStyle = 'rgba(229,210,164,0.18)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(arenaX, arenaY, arenaW, arenaH);

  ctx.strokeStyle = 'rgba(244,241,232,0.06)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(MG_INK_W / 2, arenaY + arenaH / 2, 162, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(MG_INK_W / 2, arenaY + arenaH / 2, 86, 0, Math.PI * 2);
  ctx.stroke();

  const ink = minigame.inkslash;
  if (!ink) return;
  const p = ink.player;
  const b = ink.boss;

  /* ===== 顶部 HUD：护体心神、连势、宗师架势条、闪避状态 ===== */
  ctx.fillStyle = 'rgba(248,245,235,0.88)';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('护体：', 18, 20);
  for (let i = 0; i < ink.maxFocus; i++) {
    const alive = i < ink.focus;
    ctx.fillStyle = alive ? '#6ee7b7' : 'rgba(244,241,232,0.15)';
    ctx.beginPath();
    ctx.arc(62 + i * 16, 20, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = alive ? '#d1fae5' : 'rgba(244,241,232,0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = '#e5d2a4';
  ctx.fillText(`连势：${ink.streak} 连（×${mgGetInkStreakMult(ink.streak).toFixed(2)}）`, MG_INK_W - 18, 20);

  /* 宗师架势条（左）+ 身法闪避状态（右） */
  const barX = 18;
  const barY = 39;
  const barW = 266;
  const barH = 10;
  const postureRatio = b.state === 'stagger'
    ? Math.max(0, b.timer / Math.max(0.01, b.maxTimer))
    : Math.max(0, Math.min(1, b.posture / Math.max(1, b.maxPosture)));
  ctx.fillStyle = 'rgba(244,241,232,0.14)';
  ctx.fillRect(barX, barY, barW, barH);
  ctx.fillStyle = b.state === 'stagger' ? '#fde047' : '#d4a653';
  ctx.fillRect(barX, barY, barW * postureRatio, barH);
  ctx.strokeStyle = 'rgba(229,210,164,0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(barX + 0.5, barY + 0.5, barW - 1, barH - 1);
  ctx.fillStyle = b.state === 'stagger' ? '#fef08a' : 'rgba(244,241,232,0.78)';
  ctx.font = 'bold 10.5px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(b.state === 'stagger' ? '门户大开！全力抢攻' : `宗师架势 ${Math.round(postureRatio * 100)}%`, barX + 4, barY + 5);

  const dashReady = p.dashCd <= 0;
  ctx.textAlign = 'right';
  ctx.fillStyle = p.insightTimer > 0 ? '#6ee7b7' : (dashReady ? '#93c5fd' : 'rgba(244,241,232,0.45)');
  ctx.font = 'bold 11px system-ui, sans-serif';
  const dashTxt = p.insightTimer > 0
    ? `⚡ 识破 +50%分 (${p.insightTimer.toFixed(1)}s)`
    : (dashReady ? '闪避就绪 [空格]' : `闪避冷却 ${p.dashCd.toFixed(1)}s`);
  ctx.fillText(dashTxt, MG_INK_W - 18, barY + 5);

  /* ===== 擂台内剪裁区域 ===== */
  ctx.save();
  ctx.beginPath();
  ctx.rect(arenaX, arenaY, arenaW, arenaH);
  ctx.clip();

  /* 1. Boss 红区预警 / 挥招特效 */
  if (b.attack && (b.state === 'telegraph' || b.state === 'strike')) {
    const atk = b.attack;
    const isStrike = b.state === 'strike';
    const prog = isStrike ? 1 : (1 - Math.max(0, b.timer / Math.max(0.01, b.maxTimer)));
    const baseAlpha = isStrike ? 0.58 : (0.14 + prog * 0.24);

    ctx.save();
    if (atk.type === 'thrust') {
      const ang = Math.atan2(atk.y2 - atk.y1, atk.x2 - atk.x1);
      const len = Math.hypot(atk.x2 - atk.x1, atk.y2 - atk.y1);
      ctx.translate(atk.x1, atk.y1);
      ctx.rotate(ang);
      ctx.fillStyle = `rgba(220,38,38,${baseAlpha})`;
      ctx.fillRect(0, -atk.halfW, len, atk.halfW * 2);
      ctx.fillStyle = isStrike ? 'rgba(254,202,202,0.72)' : 'rgba(239,68,68,0.34)';
      ctx.fillRect(0, -atk.halfW, len * prog, atk.halfW * 2);
      ctx.strokeStyle = isStrike ? '#fecaca' : 'rgba(248,113,113,0.85)';
      ctx.lineWidth = isStrike ? 2.5 : 1.5;
      ctx.strokeRect(0, -atk.halfW, len, atk.halfW * 2);
    } else if (atk.type === 'sweep') {
      ctx.fillStyle = `rgba(220,38,38,${baseAlpha})`;
      ctx.beginPath();
      ctx.moveTo(atk.cx, atk.cy);
      ctx.arc(atk.cx, atk.cy, atk.radius, atk.angle - atk.halfArc, atk.angle + atk.halfArc);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = isStrike ? 'rgba(254,202,202,0.68)' : 'rgba(239,68,68,0.32)';
      ctx.beginPath();
      ctx.moveTo(atk.cx, atk.cy);
      ctx.arc(atk.cx, atk.cy, atk.radius * prog, atk.angle - atk.halfArc, atk.angle + atk.halfArc);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = isStrike ? '#fecaca' : 'rgba(248,113,113,0.85)';
      ctx.lineWidth = isStrike ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(atk.cx, atk.cy);
      ctx.arc(atk.cx, atk.cy, atk.radius, atk.angle - atk.halfArc, atk.angle + atk.halfArc);
      ctx.closePath();
      ctx.stroke();
    } else if (atk.type === 'slam') {
      ctx.fillStyle = `rgba(220,38,38,${baseAlpha})`;
      ctx.beginPath();
      ctx.arc(atk.cx, atk.cy, atk.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isStrike ? 'rgba(254,202,202,0.68)' : 'rgba(239,68,68,0.32)';
      ctx.beginPath();
      ctx.arc(atk.cx, atk.cy, atk.radius * prog, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isStrike ? '#fecaca' : 'rgba(248,113,113,0.85)';
      ctx.lineWidth = isStrike ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(atk.cx, atk.cy, atk.radius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (atk.type === 'rain') {
      for (let i = 0; i < atk.circles.length; i++) {
        const c = atk.circles[i];
        ctx.fillStyle = `rgba(220,38,38,${baseAlpha})`;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isStrike ? 'rgba(254,202,202,0.72)' : 'rgba(239,68,68,0.34)';
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r * prog, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isStrike ? '#fecaca' : 'rgba(248,113,113,0.85)';
        ctx.lineWidth = isStrike ? 2.2 : 1.4;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (atk.type === 'cross') {
      for (let k = 0; k < 2; k++) {
        ctx.save();
        ctx.translate(atk.cx, atk.cy);
        ctx.rotate(atk.angle + k * (Math.PI / 2));
        ctx.fillStyle = `rgba(220,38,38,${baseAlpha})`;
        ctx.fillRect(-atk.len, -atk.halfW, atk.len * 2, atk.halfW * 2);
        ctx.fillStyle = isStrike ? 'rgba(254,202,202,0.68)' : 'rgba(239,68,68,0.30)';
        ctx.fillRect(-atk.len, -atk.halfW * prog, atk.len * 2, atk.halfW * 2 * prog);
        ctx.strokeStyle = isStrike ? '#fecaca' : 'rgba(248,113,113,0.82)';
        ctx.lineWidth = isStrike ? 2.2 : 1.3;
        ctx.strokeRect(-atk.len, -atk.halfW, atk.len * 2, atk.halfW * 2);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  /* 2. 中后期场边游走剑气 */
  for (let i = 0; i < ink.waves.length; i++) {
    const w = ink.waves[i];
    ctx.save();
    const ang = Math.atan2(w.dy, w.dx);
    if (w.state === 'warn') {
      ctx.strokeStyle = 'rgba(248,113,113,0.45)';
      ctx.setLineDash([5, 6]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w.x, w.y);
      ctx.lineTo(w.x + w.dx * 520, w.y + w.dy * 520);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(w.x, w.y, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.translate(w.x, w.y);
      ctx.rotate(ang);
      ctx.strokeStyle = '#fecaca';
      ctx.fillStyle = 'rgba(239,68,68,0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(-4, 0, w.r, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.quadraticCurveTo(6, 0, -4 + Math.cos(-Math.PI * 0.45) * w.r, Math.sin(-Math.PI * 0.45) * w.r);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  /* 3. Boss：剑影宗师 */
  ctx.save();
  if (b.state === 'vuln' || b.state === 'stagger') {
    const remRatio = Math.max(0, b.timer / Math.max(0.01, b.maxTimer));
    const ringR = b.r + 14 + Math.sin(minigame.elapsedSec * 12) * 3;
    ctx.strokeStyle = b.state === 'stagger' ? 'rgba(253,224,71,0.92)' : 'rgba(240,216,157,0.85)';
    ctx.lineWidth = b.state === 'stagger' ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.arc(b.x, b.y, ringR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remRatio);
    ctx.stroke();
    ctx.fillStyle = b.state === 'stagger' ? 'rgba(253,224,71,0.14)' : 'rgba(240,216,157,0.10)';
    ctx.beginPath();
    ctx.arc(b.x, b.y, ringR, 0, Math.PI * 2);
    ctx.fill();
  }
  /* 宗师身形 */
  ctx.fillStyle = b.hitFlash > 0 ? '#fca5a5' : (b.state === 'stagger' ? '#3f3828' : '#181c20');
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = b.state === 'stagger' ? '#fde047' : (b.state === 'vuln' ? '#f0d89d' : '#c95c4b');
  ctx.lineWidth = 2.4;
  ctx.stroke();

  /* 宗师披风与长剑朝向 */
  const fx = Math.cos(b.facing);
  const fy = Math.sin(b.facing);
  ctx.strokeStyle = b.state === 'stagger' ? '#a68a52' : '#e5e7eb';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(b.x + fx * 10, b.y + fy * 10);
  ctx.lineTo(b.x + fx * (b.r + 16), b.y + fy * (b.r + 16));
  ctx.stroke();
  /* 宗师双目 */
  ctx.fillStyle = b.state === 'stagger' ? '#fde047' : '#f87171';
  ctx.beginPath();
  ctx.arc(b.x + fx * 8 - fy * 5, b.y + fy * 8 + fx * 5, 2.3, 0, Math.PI * 2);
  ctx.arc(b.x + fx * 8 + fy * 5, b.y + fy * 8 - fx * 5, 2.3, 0, Math.PI * 2);
  ctx.fill();

  /* 宗师头顶状态字样 */
  ctx.font = 'bold 11.5px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (b.state === 'stagger') {
    ctx.fillStyle = '#fde047';
    ctx.fillText('门 户 大 开', b.x, b.y - b.r - 16);
  } else if (b.state === 'vuln') {
    ctx.fillStyle = '#f5e2ad';
    ctx.fillText('破 绽', b.x, b.y - b.r - 15);
  } else if (b.state === 'telegraph' && b.attack) {
    ctx.fillStyle = '#fca5a5';
    ctx.fillText(b.attack.name, b.x, b.y - b.r - 15);
  }
  ctx.restore();

  /* 4. 玩家闪避残影 */
  for (let i = 0; i < ink.afterimages.length; i++) {
    const af = ink.afterimages[i];
    const alpha = Math.max(0, af.life / af.maxLife) * 0.45;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = af.color;
    ctx.beginPath();
    ctx.arc(af.x, af.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* 5. 玩家近身攻击圈（极淡提示）与武者本体 */
  ctx.save();
  ctx.strokeStyle = Math.hypot(p.x - b.x, p.y - b.y) <= MG_DUEL_ATTACK_RANGE
    ? 'rgba(240,216,157,0.22)'
    : 'rgba(244,241,232,0.06)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(p.x, p.y, MG_DUEL_ATTACK_RANGE - b.r + 8, 0, Math.PI * 2);
  ctx.stroke();

  if (p.insightTimer > 0) {
    ctx.strokeStyle = 'rgba(110,231,183,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r + 6, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (p.hurtBlinkTimer > 0 && Math.floor(p.hurtBlinkTimer * 18) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }
  ctx.fillStyle = p.dashIframes > 0 ? '#bae6fd' : '#f4f1e8';
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = p.insightTimer > 0 ? '#34d399' : '#30483d';
  ctx.lineWidth = 2;
  ctx.stroke();
  /* 侠客发带 / 朝向尖 */
  const pfx = Math.cos(p.facing);
  const pfy = Math.sin(p.facing);
  ctx.fillStyle = '#4e9482';
  ctx.beginPath();
  ctx.moveTo(p.x + pfx * (p.r + 4), p.y + pfy * (p.r + 4));
  ctx.lineTo(p.x + pfx * 4 - pfy * 5, p.y + pfy * 4 + pfx * 5);
  ctx.lineTo(p.x + pfx * 4 + pfy * 5, p.y + pfy * 4 - pfx * 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  /* 6. 玩家挥剑弧光 */
  for (let i = 0; i < ink.slashes.length; i++) {
    const sl = ink.slashes[i];
    const alpha = Math.max(0, sl.life / sl.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha * 0.92;
    ctx.strokeStyle = sl.color;
    ctx.lineWidth = 2 + alpha * 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(sl.x, sl.y, sl.radius, sl.angle - 0.85, sl.angle + 0.85);
    ctx.stroke();
    ctx.restore();
  }

  /* 7. 火花粒子与跳分飘字 */
  for (let i = 0; i < ink.sparks.length; i++) {
    const sp = ink.sparks[i];
    ctx.save();
    ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
    ctx.fillStyle = sp.color;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r || 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (let i = 0; i < ink.floatTexts.length; i++) {
    const ft = ink.floatTexts[i];
    const alpha = Math.max(0, Math.min(1, ft.life / Math.min(0.3, ft.maxLife)));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeStyle = 'rgba(15,23,20,0.85)';
    ctx.lineWidth = 3;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore(); // 结束擂台剪裁

  if (ink.insightFlash > 0) {
    ctx.strokeStyle = `rgba(110,231,183,${Math.min(0.7, ink.insightFlash * 1.9)})`;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, MG_INK_W - 6, MG_INK_H - 6);
  }

  if (ink.hurtFlash > 0) {
    ctx.fillStyle = `rgba(185,56,44,${Math.min(0.32, ink.hurtFlash)})`;
    ctx.fillRect(0, 0, MG_INK_W, MG_INK_H);
  }

  if (ink.popupTimer > 0 && ink.popupText) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, ink.popupTimer * 1.4);
    ctx.fillStyle = 'rgba(24,32,29,0.86)';
    ctx.fillRect(52, 70, MG_INK_W - 104, 28);
    ctx.strokeStyle = 'rgba(229,210,164,0.78)';
    ctx.lineWidth = 1;
    ctx.strokeRect(52.5, 70.5, MG_INK_W - 105, 27);
    ctx.fillStyle = '#f5e2ad';
    ctx.font = 'bold 12.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ink.popupText, MG_INK_W / 2, 84);
    ctx.restore();
  }
}

function mgRenderCanvas() {
  const g = minigame.activeGame;
  if (g === 'shaft') mgRenderShaftCanvas();
  else if (g === 'waterfall') mgRenderWaterfallCanvas();
  else if (g === 'inkslash') mgRenderInkslashCanvas();
  else mgRenderTetrisCanvas();
}

/* ============================================================================
   HUD、交互与状态机控制
   ============================================================================ */
function mgFmtExp(val) {
  if (typeof fmtExpNum === 'function') return fmtExpNum(val, val < 100);
  return val >= 100 ? String(Math.round(val)) : val.toFixed(1);
}

function mgUpdateHUD() {
  const g = minigame.activeGame;
  const isTetris = g === 'tetris';
  const isShaft = g === 'shaft';
  const isWaterfall = g === 'waterfall';
  const isInk = g === 'inkslash';

  const stageTitle = $('mgStageTitle');
  if (stageTitle) {
    stageTitle.textContent = isShaft ? '踏 云 落 渊'
      : isWaterfall ? '飞 瀑 镇 岳'
      : isInk ? '对 影 试 招'
      : '叠 石 归 元';
  }
  const stageSub = $('mgStageSub');
  if (stageSub) {
    stageSub.textContent = isShaft ? '对应当前修炼轻功 · 触碰顶部罡风或坠渊即败'
      : isWaterfall ? '对应当前修炼外功 · 稳住重心，失衡即败'
      : isInk ? '对应当前修炼招式 · 躲红区抓破绽，护体耗尽即败'
      : '对应当前修炼内功 · 消行连击得分 · 触顶即败';
  }

  const typeLabel = $('mgSkillTypeLabel');
  if (typeLabel) typeLabel.textContent = `当前修炼${mgGetCategoryForGame(g)}`;
  const nameEl = $('mgSkillName');
  if (nameEl) nameEl.textContent = minigame.targetSkillName || '未选择';
  const diffEl = $('mgSkillDiff');
  if (diffEl) diffEl.textContent = minigame.difficulty.toFixed(2);
  const baseEl = $('mgBaseSpeed');
  if (baseEl) baseEl.textContent = minigame.baseSpeed.toFixed(2);
  const rateEl = $('mgSkillRate');
  if (rateEl) rateEl.textContent = `${mgFmtExp(minigame.expPerSecSnapshot)} / 秒`;
  const warnEl = $('mgNoSkillWarn');
  if (warnEl) warnEl.style.display = minigame.targetSkillId ? 'none' : '';

  const nextWrap = $('mgNextWrap');
  if (nextWrap) nextWrap.style.display = isTetris ? '' : 'none';
  const linesRow = $('mgLinesRow');
  if (linesRow) linesRow.style.display = isTetris ? '' : 'none';
  if (isTetris && minigame.tetris) {
    const lnEl = $('mgStatLines');
    if (lnEl) lnEl.textContent = `${minigame.tetris.linesCleared} 行`;
  }
  const floorRow = $('mgFloorRow');
  if (floorRow) floorRow.style.display = isShaft ? '' : 'none';
  if (isShaft && minigame.shaft) {
    const flEl = $('mgStatFloor');
    if (flEl) flEl.textContent = `第 ${minigame.shaft.floorCount} 层`;
  }
  const stabRow = $('mgStabilityRow');
  if (stabRow) stabRow.style.display = isWaterfall ? '' : 'none';
  if (isWaterfall && minigame.waterfall) {
    const stEl = $('mgStatStability');
    if (stEl) stEl.textContent = `${Math.round(minigame.waterfall.stability)}%`;
  }
  const focusRow = $('mgFocusRow');
  if (focusRow) focusRow.style.display = isInk ? '' : 'none';
  const streakRow = $('mgStreakRow');
  if (streakRow) {
    streakRow.style.display = (isInk || isTetris) ? '' : 'none';
    const nameSpan = streakRow.querySelector ? streakRow.querySelector('.name') : null;
    if (nameSpan) nameSpan.textContent = isTetris ? '行云流水' : '破绽连势';
  }
  if (isInk && minigame.inkslash) {
    const fcEl = $('mgStatFocus');
    if (fcEl) fcEl.textContent = `${minigame.inkslash.focus} / ${minigame.inkslash.maxFocus}`;
    const skEl = $('mgStatStreak');
    if (skEl) skEl.textContent = `${minigame.inkslash.streak} 连（×${mgGetInkStreakMult(minigame.inkslash.streak).toFixed(2)}）`;
  } else if (isTetris && minigame.tetris) {
    const skEl = $('mgStatStreak');
    if (skEl) skEl.textContent = `${minigame.tetris.flowStreak} 连（×${mgGetTetrisFlowMult(minigame.tetris.flowStreak).toFixed(2)}）`;
  }

  const timeEl = $('mgStatTime');
  if (timeEl) timeEl.textContent = `${minigame.elapsedSec.toFixed(1)} 秒`;
  const scoreEl = $('mgStatScore');
  if (scoreEl) scoreEl.textContent = minigame.score.toFixed(1);
  const sRateLabel = $('mgScoreRateLabel');
  if (sRateLabel) {
    sRateLabel.textContent = (isShaft || isWaterfall) ? '积分获取速度' : '时间积分倍率';
  }
  const sRateEl = $('mgStatScoreRate');
  if (sRateEl) {
    if (isWaterfall && minigame.waterfall) {
      const m = minigame.waterfall.inCore ? (MG_WF_BASE_SCORE_MULT * 1.5) : (minigame.waterfall.inSafe ? MG_WF_BASE_SCORE_MULT : 0);
      sRateEl.textContent = `${(mgGetScoreRate() * m).toFixed(2)} 分/秒`;
    } else if (isShaft) {
      sRateEl.textContent = `${mgGetScoreRate().toFixed(2)} 分/秒`;
    } else {
      sRateEl.textContent = `×${mgGetScoreRate().toFixed(2)}`;
    }
  }
  const spdLabel = $('mgSpeedLabel');
  if (spdLabel) {
    spdLabel.textContent = isShaft ? '当前顶部降落速度'
      : isWaterfall ? '当前飞瀑冲击强度'
      : isInk ? '当前出招节奏倍率'
      : '当前下坠速度';
  }
  const spdEl = $('mgStatSpeed');
  if (spdEl) spdEl.textContent = mgGetEffectiveSpeed().toFixed(2);

  const rewardSec = minigame.score / 10;
  const rewardExp = minigame.expPerSecSnapshot * rewardSec;
  const rewEl = $('mgStatReward');
  if (rewEl) {
    rewEl.textContent = minigame.targetSkillId
      ? `${mgFmtExp(rewardExp)}（${rewardSec.toFixed(1)} 秒）`
      : `0（${rewardSec.toFixed(1)} 秒 · 未选武功）`;
  }

  const stats = typeof ensureMinigameStats === 'function' ? ensureMinigameStats() : null;
  const bestEl = $('mgStatBest');
  if (bestEl && stats && stats[g]) {
    bestEl.textContent = stats[g].bestScore.toFixed(1);
  }

  const spBtn = $('mgStartPauseBtn');
  if (spBtn) {
    if (minigame.state === 'PLAYING') spBtn.textContent = '暂 停';
    else if (minigame.state === 'PAUSED') spBtn.textContent = '继 续';
    else spBtn.textContent = '开 始';
  }
  const endBtn = $('mgEndBtn');
  if (endBtn) {
    endBtn.disabled = !(minigame.state === 'PLAYING' || minigame.state === 'PAUSED');
  }
}

function mgRenderTouchControls() {
  const box = $('mgTouchControls');
  if (!box) return;
  const g = minigame.activeGame;
  if (g === 'shaft') {
    box.innerHTML = `
      <button type="button" class="mg-ctrl-btn" data-hold="left">◀ 左移</button>
      <button type="button" class="mg-ctrl-btn" data-tap="jump">▲ 跳跃</button>
      <button type="button" class="mg-ctrl-btn" data-hold="down">▼ 急坠</button>
      <button type="button" class="mg-ctrl-btn" data-hold="right">右移 ▶</button>
    `;
  } else if (g === 'waterfall') {
    box.innerHTML = `
      <button type="button" class="mg-ctrl-btn" data-hold="left">◀ 向左发力顶住</button>
      <button type="button" class="mg-ctrl-btn" data-hold="right">向右发力顶住 ▶</button>
    `;
  } else if (g === 'inkslash') {
    box.innerHTML = `
      <button type="button" class="mg-ctrl-btn" data-hold="left">◀ 左</button>
      <button type="button" class="mg-ctrl-btn" data-hold="up">▲ 上</button>
      <button type="button" class="mg-ctrl-btn" data-hold="down">▼ 下</button>
      <button type="button" class="mg-ctrl-btn" data-hold="right">右 ▶</button>
      <button type="button" class="mg-ctrl-btn mg-ctrl-wide" data-tap="dash">⚡ 身法闪避（空格）</button>
    `;
  } else {
    box.innerHTML = `
      <button type="button" class="mg-ctrl-btn" data-tap="left" data-hold="left">◀ 左</button>
      <button type="button" class="mg-ctrl-btn" data-tap="rotate">↻ 旋转</button>
      <button type="button" class="mg-ctrl-btn" data-hold="down">▼ 加速</button>
      <button type="button" class="mg-ctrl-btn" data-tap="right" data-hold="right">右 ▶</button>
      <button type="button" class="mg-ctrl-btn mg-ctrl-wide" data-tap="harddrop">⤓ 瞬间落底</button>
    `;
  }
  box.querySelectorAll('button').forEach(btn => {
    const holdKey = btn.dataset.hold;
    const tapAction = btn.dataset.tap;
    const pressStart = e => {
      e.preventDefault();
      if (minigame.state !== 'PLAYING') return;
      if (tapAction === 'left') mgTetrisMove(-1, 0);
      else if (tapAction === 'right') mgTetrisMove(1, 0);
      else if (tapAction === 'rotate') mgTetrisRotate();
      else if (tapAction === 'harddrop') mgTetrisHardDrop();
      else if (tapAction === 'jump') mgShaftJump();
      else if (tapAction === 'dash') mgDuelDash();
      if (holdKey) minigame.keys[holdKey] = true;
    };
    const pressEnd = () => {
      if (holdKey) minigame.keys[holdKey] = false;
    };
    btn.addEventListener('pointerdown', pressStart);
    btn.addEventListener('pointerup', pressEnd);
    btn.addEventListener('pointerleave', pressEnd);
    btn.addEventListener('pointercancel', pressEnd);
  });
}

function mgRenderRules() {
  const el = $('mgRulesText');
  if (!el) return;
  const g = minigame.activeGame;
  if (g === 'shaft') {
    el.innerHTML =
      '<div><b>怎么玩</b>：A/D 或 ←/→ 左右走，W/↑/空格 跳跃，S/↓ 加速下坠，P 暂停。</div>' +
      '<div><b>踏板变化</b>：青石最稳；脆竹踩一下就断；疾风会把你往一边吹；青莲踩上去会弹高。每层有 20% 概率刷出 2 个台子，且台子会随时间越来越短（每秒缩 0.25%，最低至 30%）。</div>' +
      '<div><b>灵气与箭矢</b>：每隔 3.5 秒随机出现一团绿色【灵气】，碰到吸收可加 5×时间倍率 积分；每隔 5 秒会从随机一行射出【箭矢】（速度和频率随时间加快，最高提速 200%），中箭会流血并降低 35% 移速与跳跃，持续 2 秒。</div>' +
      '<div><b>目标与结算</b>：别撞顶、别坠渊；活着每秒涨分，结束或失败后每 10 分换算 1 秒当前轻功修炼经验。</div>';
  } else if (g === 'waterfall') {
    el.innerHTML =
      '<div><b>怎么玩</b>：长按 A/D、←/→ 或下方按钮左右顶住水流，把指针稳在会移动的绿区或金色核心里，P 暂停。</div>' +
      '<div><b>区域效果</b>：绿区正常拿分（1×），金色核心 1.5 倍分；滑进红区不拿分、移速变慢 25% 且持续掉稳度，稳度归零就失败。</div>' +
      '<div><b>小心事件</b>：顶过「狂澜暗涌」全程没进红区会触发【稳如泰山】加分并回稳度；看到红线【落石】赶紧躲开，砸中扣 35% 稳度并减速 1.5 秒。</div>' +
      '<div><b>结算</b>：撑得越久水流越猛、拿分也越快，结束后每 10 分换算 1 秒当前外功经验。</div>';
  } else if (g === 'inkslash') {
    el.innerHTML =
      '<div><b>怎么玩</b>：WASD 或方向键（也可在画布上按住拖动）走位，按<b>空格</b>（或 Shift / J）瞬步闪避，靠近宗师会自动出剑砍他（每秒最多 3 刀），P 暂停。</div>' +
      '<div><b>躲招与识破</b>：看到地面红区就赶紧躲开；用闪避贴着红招躲过去会触发【识破】，立刻刷新闪避并在 2 秒内所有攻击多拿 50% 积分。共 4 点护体，被打中扣 1 点并断连击，<b>不能回血</b>，扣光就输。</div>' +
      '<div><b>怎么拿高分</b>：平时贴身砍也能拿分，但只有破绽时的 35%；等宗师收招亮起金圈【破绽】时冲上去砍分最高，每抓到一轮破绽还会叠一层【连势】（每层多加 10% 积分，<b>不封顶</b>）。打满上方黄色进度条会让宗师【门户大开】愣住 2 秒，趁机猛砍拿大把积分。</div>' +
      '<div><b>结算</b>：结束或失败后，每 10 分换算 1 秒当前招式修炼经验。</div>';
  } else {
    el.innerHTML =
      '<div><b>怎么玩</b>：A/D 或 ←/→ 左右挪，W/↑ 旋转，S/↓ 加速，空格直接落底，P 暂停（无落点虚影）。</div>' +
      '<div><b>怎么拿分</b>：填满整行就消行拿分，一次同时消多行叠乘加分（每多消 1 行额外 ×1.5）；<b>同色奇石</b>上下左右连成 16 格以上会触发【同脉共振】直接整片消散并加分。</div>' +
      '<div><b>连击与裂石</b>：连续每块落石都有消行或共振就叠【行云流水】（每连一次额外 +15% 分）；带裂纹的【碎沙裂石】被上方压住或遇消除时会碎成流沙，自动漏进下方空洞填坑，甚至触发连锁消除。</div>' +
      '<div><b>结算</b>：堆到顶就结束，结束后每 10 分换算 1 秒当前内功修炼经验。</div>';
  }
}

function mgShowOverlay(title, desc, btnText, summaryHtml = '') {
  const ov = $('mgOverlay');
  if (!ov) return;
  ov.classList.remove('hidden');
  const tEl = $('mgOverlayTitle');
  if (tEl) tEl.textContent = title;
  const dEl = $('mgOverlayDesc');
  if (dEl) dEl.textContent = desc;
  const sEl = $('mgOverlaySummary');
  if (sEl) {
    if (summaryHtml) {
      sEl.style.display = '';
      sEl.innerHTML = summaryHtml;
    } else {
      sEl.style.display = 'none';
      sEl.innerHTML = '';
    }
  }
  const bEl = $('mgOverlayStartBtn');
  if (bEl) bEl.textContent = btnText;
}

function mgHideOverlay() {
  const ov = $('mgOverlay');
  if (ov) ov.classList.add('hidden');
}

function mgStopLoop() {
  if (minigame.rafId && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(minigame.rafId);
  }
  minigame.rafId = 0;
  minigame.lastFrameAt = 0;
  minigame.keys.left = false;
  minigame.keys.right = false;
  minigame.keys.up = false;
  minigame.keys.down = false;
  if (minigame.inkslash) {
    minigame.inkslash.pointerTarget = null;
  }
}

function mgLoop(ts) {
  if (minigame.state !== 'PLAYING') {
    minigame.rafId = 0;
    return;
  }
  if (!minigame.lastFrameAt) minigame.lastFrameAt = ts;
  const dt = Math.min(0.05, Math.max(0, (ts - minigame.lastFrameAt) / 1000));
  minigame.lastFrameAt = ts;

  minigame.elapsedSec += dt;

  if (minigame.activeGame === 'shaft') {
    minigame.score += mgGetScoreRate(minigame.elapsedSec) * dt;
    mgUpdateShaft(dt);
  } else if (minigame.activeGame === 'waterfall') {
    mgUpdateWaterfall(dt);
  } else if (minigame.activeGame === 'inkslash') {
    mgUpdateInkslash(dt);
  } else {
    mgUpdateTetris(dt);
  }

  mgRenderCanvas();
  mgUpdateHUD();

  if (minigame.state === 'PLAYING' && typeof requestAnimationFrame === 'function') {
    minigame.rafId = requestAnimationFrame(mgLoop);
  }
}

function mgStartNewGame() {
  mgStopLoop();
  mgRefreshSkillContext();
  minigame.elapsedSec = 0;
  minigame.score = 0;
  if (minigame.activeGame === 'shaft') mgInitShaft();
  else if (minigame.activeGame === 'waterfall') mgInitWaterfall();
  else if (minigame.activeGame === 'inkslash') mgInitInkslash();
  else mgInitTetris();
  minigame.state = 'PLAYING';
  mgHideOverlay();
  mgRenderCanvas();
  mgUpdateHUD();
  mgPlayTone(420, 0.08, 'sine', 0.05, 560);
  if (typeof requestAnimationFrame === 'function') {
    minigame.rafId = requestAnimationFrame(mgLoop);
  }
}

function mgPauseGame() {
  if (minigame.state !== 'PLAYING') return;
  mgStopLoop();
  minigame.state = 'PAUSED';
  mgUpdateHUD();
  mgShowOverlay('已 暂 停', '点击继续即可恢复演练，暂停期间不计入存活时间。', '继 续 游 戏');
}

function mgResumeGame() {
  if (minigame.state !== 'PAUSED') return;
  minigame.state = 'PLAYING';
  minigame.lastFrameAt = 0;
  mgHideOverlay();
  mgUpdateHUD();
  if (typeof requestAnimationFrame === 'function') {
    minigame.rafId = requestAnimationFrame(mgLoop);
  }
}

function mgTriggerGameOver(reason) {
  mgStopLoop();
  minigame.state = 'GAME_OVER';
  mgPlayTone(220, 0.22, 'sawtooth', 0.06, 110);

  const finalScore = minigame.score;
  const finalTime = minigame.elapsedSec;
  const rewardSec = finalScore / 10;
  const gameKey = minigame.activeGame;
  const gameName = mgGetGameDisplayName(gameKey);

  if (typeof ensureMinigameStats === 'function') {
    const stats = ensureMinigameStats();
    const rec = stats[gameKey];
    if (rec) {
      rec.plays = (rec.plays || 0) + 1;
      if (finalScore > rec.bestScore) rec.bestScore = finalScore;
      if (finalTime > rec.bestTime) rec.bestTime = finalTime;
    }
  }

  let rewardText = '未选择对应修炼武功，本次未获得经验';
  const skill = mgGetSelectedSkill(gameKey);
  if (skill && rewardSec > 0) {
    const cat = mgGetCategoryForGame(gameKey);
    const expPerSec = mgGetSkillExpPerSec(skill, cat);
    const expGain = expPerSec * rewardSec;
    if (expGain > 0 && typeof addSkillExp === 'function') {
      addSkillExp(skill, expGain);
      const expStr = mgFmtExp(expGain);
      rewardText = `${skill.name} 经验 +${expStr}（折合修炼 ${rewardSec.toFixed(1)} 秒）`;
      if (typeof addIntel === 'function') {
        addIntel(`【${gameName}】存活 ${finalTime.toFixed(1)} 秒，获得 ${finalScore.toFixed(1)} 积分，${skill.name} 经验 +${expStr}。`, 'good');
      }
      if (typeof showToast === 'function') {
        showToast(`${skill.name} 经验 +${expStr}`, 2200);
      }
      if (typeof renderSkills === 'function') renderSkills();
      if (typeof updateAttrUI === 'function') updateAttrUI();
    }
  } else if (skill && rewardSec <= 0) {
    rewardText = '本次积分为 0，未获得经验';
  }
  if (typeof saveGame === 'function') saveGame();

  const summaryHtml = `
    <div>存活时间：<b>${finalTime.toFixed(1)} 秒</b></div>
    <div>最终积分：<b>${finalScore.toFixed(1)}</b></div>
    <div>结算奖励：<b>${typeof escapeHtml === 'function' ? escapeHtml(rewardText) : rewardText}</b></div>
  `;
  mgRefreshSkillContext();
  mgRenderCanvas();
  mgUpdateHUD();
  mgShowOverlay('演 练 结 束', `${reason}，已按本次积分结算奖励。`, '再 来 一 局', summaryHtml);
}

function mgSelectGame(gameKey) {
  const valid = ['tetris', 'shaft', 'waterfall', 'inkslash'];
  const next = valid.includes(gameKey) ? gameKey : 'tetris';
  mgStopLoop();
  minigame.activeGame = next;
  minigame.state = 'TITLE_MENU';
  minigame.elapsedSec = 0;
  minigame.score = 0;
  mgRefreshSkillContext();
  if (next === 'shaft') mgInitShaft();
  else if (next === 'waterfall') mgInitWaterfall();
  else if (next === 'inkslash') mgInitInkslash();
  else mgInitTetris();

  document.querySelectorAll('.minigame-switch-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mg === next);
  });
  const canvas = $('mgCanvas');
  if (canvas && canvas.classList) {
    canvas.classList.toggle('mg-ink-cursor', next === 'inkslash');
  }

  mgRenderRules();
  mgRenderTouchControls();
  mgRenderCanvas();
  mgUpdateHUD();

  const descMap = {
    tetris: '操纵奇石消行获取积分，多行连消触发叠乘连击，失败后按积分折算当前内功修炼经验。',
    shaft: '左右移动并踏云往下跳，避开顶部罡风结界，失败后按积分折算当前轻功修炼经验。',
    waterfall: '在飞瀑冲击下左右发力稳住重心，停在磐石核心区享 1.5 倍积分，失败后折算当前外功修炼经验。',
    inkslash: '与剑影宗师 1v1 演武：走位躲避红区杀招、贴脸抓金色破绽并打崩架势，失败后按积分折算当前招式修炼经验。'
  };
  mgShowOverlay(mgGetGameDisplayName(next), descMap[next], '开 始 游 戏');
}

function pauseMinigameIfActive() {
  if (minigame.state === 'PLAYING') mgPauseGame();
}

function stopMinigameHard() {
  mgStopLoop();
  minigame.state = 'TITLE_MENU';
  minigame.elapsedSec = 0;
  minigame.score = 0;
}

let mgInkStrokeSeq = 0;
function mgGetCanvasPoint(canvas, e) {
  const rect = canvas.getBoundingClientRect();
  if (!rect || !rect.width || !rect.height) return { x: 0, y: 0 };
  return {
    x: ((e.clientX - rect.left) / rect.width) * MG_INK_W,
    y: ((e.clientY - rect.top) / rect.height) * MG_INK_H
  };
}

function mgBindEvents() {
  if (minigame.bound) return;
  minigame.bound = true;

  document.querySelectorAll('.minigame-switch-btn').forEach(btn => {
    btn.addEventListener('click', () => mgSelectGame(btn.dataset.mg));
  });

  const soundBtn = $('mgSoundToggleBtn');
  if (soundBtn) {
    soundBtn.textContent = minigame.soundEnabled ? '音效：开' : '音效：关';
    soundBtn.addEventListener('click', () => {
      minigame.soundEnabled = !minigame.soundEnabled;
      soundBtn.textContent = minigame.soundEnabled ? '音效：开' : '音效：关';
      if (minigame.soundEnabled) mgPlayTone(440, 0.06, 'sine', 0.04);
    });
  }

  const overlayBtn = $('mgOverlayStartBtn');
  if (overlayBtn) {
    overlayBtn.addEventListener('click', () => {
      if (minigame.state === 'PAUSED') mgResumeGame();
      else mgStartNewGame();
    });
  }

  const spBtn = $('mgStartPauseBtn');
  if (spBtn) {
    spBtn.addEventListener('click', () => {
      if (minigame.state === 'PLAYING') mgPauseGame();
      else if (minigame.state === 'PAUSED') mgResumeGame();
      else mgStartNewGame();
    });
  }

  const restartBtn = $('mgRestartBtn');
  if (restartBtn) {
    restartBtn.addEventListener('click', () => mgStartNewGame());
  }

  const endBtn = $('mgEndBtn');
  if (endBtn) {
    endBtn.addEventListener('click', () => {
      if (minigame.state === 'PLAYING' || minigame.state === 'PAUSED') {
        mgTriggerGameOver('主动收功结束演练');
      }
    });
  }

  /* 对影试招：画布拖拽牵引走位 */
  const canvas = $('mgCanvas');
  if (canvas) {
    canvas.addEventListener('pointerdown', e => {
      if (minigame.activeGame !== 'inkslash' || minigame.state !== 'PLAYING') return;
      e.preventDefault();
      if (typeof canvas.setPointerCapture === 'function') {
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      }
      const ink = minigame.inkslash;
      if (!ink) return;
      ink.pointerTarget = mgGetCanvasPoint(canvas, e);
    });

    canvas.addEventListener('pointermove', e => {
      if (minigame.activeGame !== 'inkslash' || minigame.state !== 'PLAYING') return;
      const ink = minigame.inkslash;
      if (!ink || !ink.pointerTarget) return;
      e.preventDefault();
      ink.pointerTarget = mgGetCanvasPoint(canvas, e);
    });

    const endMove = () => {
      if (minigame.inkslash) {
        minigame.inkslash.pointerTarget = null;
      }
    };
    canvas.addEventListener('pointerup', endMove);
    canvas.addEventListener('pointercancel', endMove);
    canvas.addEventListener('pointerleave', endMove);
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('keydown', e => {
      const tab = $('minigameTab');
      if (!tab || tab.classList.contains('hidden')) return;
      const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key;
      if (key === 'p' || key === 'P') {
        if (minigame.state === 'PLAYING') { e.preventDefault(); mgPauseGame(); }
        else if (minigame.state === 'PAUSED') { e.preventDefault(); mgResumeGame(); }
        return;
      }
      if (minigame.state !== 'PLAYING') return;

      if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        e.preventDefault();
        if (!minigame.keys.left && minigame.activeGame === 'tetris') mgTetrisMove(-1, 0);
        minigame.keys.left = true;
      } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        e.preventDefault();
        if (!minigame.keys.right && minigame.activeGame === 'tetris') mgTetrisMove(1, 0);
        minigame.keys.right = true;
      } else if (key === 'ArrowDown' || key === 's' || key === 'S') {
        if (minigame.activeGame === 'waterfall') return;
        e.preventDefault();
        minigame.keys.down = true;
      } else if (key === 'ArrowUp' || key === 'w' || key === 'W') {
        if (minigame.activeGame === 'tetris') { e.preventDefault(); mgTetrisRotate(); }
        else if (minigame.activeGame === 'shaft') { e.preventDefault(); mgShaftJump(); }
        else if (minigame.activeGame === 'inkslash') { e.preventDefault(); minigame.keys.up = true; }
      } else if (key === ' ' || key === 'Shift' || key === 'j' || key === 'J') {
        if (key === ' ' && minigame.activeGame === 'tetris') { e.preventDefault(); mgTetrisHardDrop(); }
        else if (key === ' ' && minigame.activeGame === 'shaft') { e.preventDefault(); mgShaftJump(); }
        else if (minigame.activeGame === 'inkslash') { e.preventDefault(); mgDuelDash(); }
      }
    });

    document.addEventListener('keyup', e => {
      const key = e.key;
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') minigame.keys.left = false;
      else if (key === 'ArrowRight' || key === 'd' || key === 'D') minigame.keys.right = false;
      else if (key === 'ArrowUp' || key === 'w' || key === 'W') minigame.keys.up = false;
      else if (key === 'ArrowDown' || key === 's' || key === 'S') minigame.keys.down = false;
    });
  }
}

function renderMinigameTab() {
  mgBindEvents();
  if (minigame.state === 'TITLE_MENU') {
    mgSelectGame(minigame.activeGame);
  } else {
    mgRefreshSkillContext();
    mgRenderCanvas();
    mgUpdateHUD();
  }
}
