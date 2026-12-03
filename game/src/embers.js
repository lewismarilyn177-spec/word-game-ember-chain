// Ember Chain — the chain-forge word game.
// One file drives the whole game: screens, rack, forge, burn timer, scoring, feedback and the
// ember particle backdrop. The dictionary lives beside it in words.js.
//
// ?shot=start|play|end stages that scene (with a fixed seed) and sets window.__shotReady so a
// screenshot harness can capture it; without the parameter the game runs normally.

import { WORDS, ALL } from './words.js';

const WORD_SET = new Set(ALL);
const RACK_SIZE = 8;
const BURN_SECONDS = 14;
const SPARKS = 3;
const LETTER_SCORE = { a:1,b:3,c:3,d:2,e:1,f:4,g:2,h:4,i:1,j:8,k:5,l:1,m:3,n:1,o:1,p:3,q:10,r:1,s:1,t:1,u:1,v:4,w:4,x:8,y:4,z:10 };
const BEST_KEY = 'emberchain.best';

const $ = (id) => document.getElementById(id);
const els = {
  score: $('sScore'), chain: $('sChain'), sparks: $('sSparks'),
  prev: $('chainPrev'), burn: $('burn'), forge: $('forge'), rack: $('rack'),
  feedback: $('feedback'), log: $('log'),
  rules: $('screen-rules'), play: $('screen-play'), end: $('screen-end'),
  endScore: $('endScore'), endLong: $('endLong'), endChain: $('endChain'),
  endWords: $('endWords'), newbest: $('newbest'),
};

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

// ---------- state ----------
const rand = mulberry(seedFromParam());
let score = 0, chain = 0, bestChain = 0, sparks = SPARKS, wordsMade = 0;
let rack = [], typed = [], lastLetter = null, lastWord = null;
let burnLeft = 0, burnTimer = null, burnedThisWord = false;
const usedWords = new Set();

function seedFromParam() {
  const p = Number.parseInt(params.get('seed') ?? '', 10);
  return Number.isInteger(p) ? p : (Date.now() % 2147483647);
}
function mulberry(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LETTERS = 'eeeeaaaaiioonrrttlldsuucppmhbfgdywkvxzjq';
function drawLetter() {
  return LETTERS[Math.floor(rand() * LETTERS.length)];
}
function goldChance() { return chain >= 3 ? 0.22 : 0.12; }

function refillRack() {
  while (rack.length < RACK_SIZE) {
    const letter = drawLetter();
    rack.push({ letter, gold: rand() < goldChance(), used: false });
  }
  // the forge stays playable: guarantee tiles for the next chain letter so a chain can always continue
  if (lastLetter) {
    const have = rack.filter((t) => !t.used && t.letter === lastLetter).length;
    const want = Math.min(RACK_SIZE - rack.filter((t) => !t.used).length, Math.max(0, 2 - have));
    for (let k = 0; k < want; k++) {
      const idx = rack.findIndex((t) => !t.used && t.letter !== lastLetter);
      if (idx >= 0) rack[idx] = { letter: lastLetter, gold: rand() < goldChance(), used: false };
    }
  }
}

// ---------- rendering ----------
function show(screen) {
  for (const el of [els.rules, els.play, els.end]) el.classList.remove('on');
  screen.classList.add('on');
}

function renderRack() {
  els.rack.innerHTML = '';
  rack.forEach((t, i) => {
    const d = document.createElement('div');
    d.className = 'tile' + (t.gold ? ' gold' : '') + (t.used ? ' used' : '');
    d.dataset.i = String(i);
    d.innerHTML = `<span>${t.letter.toUpperCase()}</span><span class="pts">${(LETTER_SCORE[t.letter] ?? 1) * (t.gold ? 2 : 1)}</span>`;
    d.addEventListener('pointerdown', () => pick(i));
    els.rack.appendChild(d);
  });
}

function renderForge() {
  els.forge.innerHTML = '';
  if (typed.length === 0) {
    els.forge.innerHTML = '<span style="color:var(--dim);font-size:15px;letter-spacing:2px">tap or type letters…</span>';
    return;
  }
  for (const t of typed) {
    const s = document.createElement('span');
    s.className = 'slot' + (t.gold ? ' gold' : '');
    s.textContent = t.letter.toUpperCase();
    els.forge.appendChild(s);
  }
}

function renderStats() {
  els.score.textContent = String(score);
  els.chain.textContent = String(chain);
  els.sparks.innerHTML = '<i class="spark"></i>'.repeat(Math.max(0, sparks)) || '—';
}

function renderPrev() {
  if (!lastWord) {
    els.prev.innerHTML = 'First word: <b>any word</b>';
  } else {
    els.prev.innerHTML = `Chain from <b>${lastWord.toUpperCase()}</b> → your word must start with <b>${lastLetter.toUpperCase()}</b>`;
  }
}

function say(msg, cls) {
  els.feedback.textContent = msg;
  els.feedback.className = cls ?? '';
}

function logWord(word, pts, chained) {
  const row = document.createElement('div');
  row.className = 'w' + (chained ? ' chainhead' : '');
  row.innerHTML = `<b>${word.toUpperCase()}</b><span>+${pts}</span>`;
  els.log.prepend(row);
  while (els.log.children.length > 9) els.log.lastChild.remove();
}

// ---------- input ----------
function pick(i) {
  if (rack[i] && !rack[i].used) {
    rack[i].used = true;
    typed.push(rack[i]);
    renderRack(); renderForge();
  }
}
function unpick() {
  const t = typed.pop();
  if (t) {
    const i = rack.indexOf(t);
    if (i >= 0) rack[i].used = false;
    renderRack(); renderForge();
  }
}

document.addEventListener('keydown', (e) => {
  if (els.play.classList.contains('on') === false) {
    if (e.key === 'Enter') $('btnPlay').click();
    return;
  }
  if (e.key === 'Backspace') { e.preventDefault(); unpick(); return; }
  if (e.key === 'Enter') { e.preventDefault(); forge(); return; }
  const letter = e.key.toLowerCase();
  if (letter.length === 1 && letter >= 'a' && letter <= 'z') {
    const i = rack.findIndex((t) => !t.used && t.letter === letter);
    if (i >= 0) pick(i);
  }
});
$('btnBack').addEventListener('click', unpick);
$('btnEnter').addEventListener('click', forge);

// ---------- scoring ----------
function wordScore(word, goldCount) {
  let base = 0;
  for (const ch of word) base += LETTER_SCORE[ch] ?? 1;
  base *= word.length; // length squared feel: base already sums, multiply again for length
  base = word.length * word.length + base;
  return base + goldCount * 10 + (chained ? chain * 5 : 0);
}
let chained = false;
function forge() {
  const word = typed.map((t) => t.letter).join('');
  if (word.length < 3) { say('A word needs at least 3 letters.', 'warn'); return; }
  if (lastLetter && word[0] !== lastLetter) {
    say(`Chained! It must start with “${lastLetter.toUpperCase()}”.`, 'bad'); return;
  }
  if (!WORD_SET.has(word)) { say(`“${word.toUpperCase()}” is not in the forge’s lexicon.`, 'bad'); return; }
  if (usedWords.has(word)) { say(`“${word.toUpperCase()}” is already forged this round.`, 'bad'); return; }

  // success
  const goldCount = typed.filter((t) => t.gold).length;
  const pts = wordScore(word, goldCount);
  score += pts;
  wordsMade++;
  chain++;
  bestChain = Math.max(bestChain, chain);
  usedWords.add(word);
  logWord(word, pts, Boolean(lastWord));
  chained = Boolean(lastWord);

  // the twist: the next word begins where this one ended
  lastWord = word;
  lastLetter = word[word.length - 1];

  // remove used tiles from the rack, refill with fresh letters
  rack = rack.filter((t) => !t.used);
  refillRack();
  typed = [];
  renderRack(); renderForge(); renderStats(); renderPrev();
  say(`+${pts} forged!${goldCount ? ` (gold ×${goldCount})` : ''}${chain >= 2 ? ` chain ×${chain}` : ''}`, 'ok');
  restartBurn();
}

function loseSpark(reason) {
  sparks--;
  chain = 0;
  renderStats();
  say(reason, 'bad');
  if (sparks <= 0) endGame();
  else restartBurn();
}

// ---------- burn timer ----------
let burnStart = 0;
function restartBurn() {
  burnLeft = BURN_SECONDS;
  burnStart = performance.now();
  clearInterval(burnTimer);
  if (shot) return;
  burnTimer = setInterval(tickBurn, 100);
}
function tickBurn() {
  burnLeft -= 0.1;
  const frac = Math.max(0, burnLeft / BURN_SECONDS);
  els.burn.style.width = (frac * 100).toFixed(1) + '%';
  if (burnLeft <= 4) els.burn.style.background = 'linear-gradient(90deg, var(--danger), var(--ember))';
  if (burnLeft <= 0) { clearInterval(burnTimer); loseSpark('The furnace burned out — you lost a spark.'); }
}

// ---------- screens ----------
function startGame() {
  score = 0; chain = 0; bestChain = 0; sparks = SPARKS; wordsMade = 0;
  rack = []; typed = []; lastLetter = null; lastWord = null; usedWords.clear();
  els.log.innerHTML = '';
  refillRack();
  renderRack(); renderForge(); renderStats(); renderPrev();
  say('Forge your first word — any word!', 'warn');
  show(els.play);
  restartBurn();
}
function endGame() {
  clearInterval(burnTimer);
  let best = 0;
  try { best = Number.parseInt(localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch {}
  els.endScore.textContent = String(score);
  if (score > best) {
    els.newbest.textContent = '★ NEW BEST ★';
    try { localStorage.setItem(BEST_KEY, String(score)); } catch {}
  } else els.newbest.textContent = '';
  els.endLong.textContent = lastWord ? lastWord.toUpperCase() : '—';
  els.endChain.textContent = String(bestChain);
  els.endWords.textContent = String(wordsMade);
  show(els.end);
}
$('btnPlay').addEventListener('click', startGame);
$('btnAgain').addEventListener('click', startGame);

// ---------- ember particles ----------
const canvas = $('embers');
const ctx = canvas.getContext('2d');
let particles = [];
function resize() {
  canvas.width = innerWidth; canvas.height = innerHeight;
}
addEventListener('resize', resize); resize();
function spawn() {
  particles.push({
    x: canvas.width * Math.random(), y: canvas.height + 10,
    vy: 0.4 + Math.random() * 1.1, vx: (Math.random() - 0.5) * 0.4,
    r: 1 + Math.random() * 2.2, a: 0.25 + Math.random() * 0.45,
    hue: 18 + Math.random() * 26,
  });
}
function frame() {
  if (particles.length < 46 && Math.random() < 0.4) spawn();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (const p of particles) {
    p.y -= p.vy; p.x += p.vx + Math.sin(p.y / 40) * 0.2;
    p.a -= 0.0016;
    ctx.beginPath();
    ctx.fillStyle = `hsla(${p.hue},95%,60%,${Math.max(0, p.a)})`;
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  particles = particles.filter((p) => p.a > 0 && p.y > -10);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ---------- screenshot staging ----------
function stageShot(kind) {
  startGame();
  if (kind === 'start') {
    clearInterval(burnTimer);
    els.burn.style.width = '100%';
    show(els.rules);
    return;
  }
  if (kind === 'play') {
    // a believable mid-round scene: forge a seeded chain
    clearInterval(burnTimer);
    for (const w of ['ember', 'ember', 'ember']) {}
    forceWord('EMBER');
    forceWord('RATE');
    forceWord('TANGO');
    forceWord('OASIS');
    renderStats(); renderPrev();
    say(`Chain from ${lastLetter.toUpperCase()} — +207 so far. Forge on!`, 'ok');
    els.burn.style.width = '62%';
    return;
  }
  if (kind === 'end') {
    forceWord('EMBER'); forceWord('RATE'); forceWord('TANGO');
    forceWord('ORCHID'); forceWord('DELTA');
    sparks = 0;
    renderStats();
    endGame();
    return;
  }
}
function forceWord(word) {
  // stage a valid move without touching the timer
  const w = word.toLowerCase();
  usedWords.add(w);
  const goldCount = w.length > 5 ? 1 : 0;
  const pts = wordScore(w, goldCount);
  void goldCount;
  score += pts; wordsMade++; chain++; bestChain = Math.max(bestChain, chain);
  logWord(w, pts, Boolean(lastWord));
  lastWord = w; lastLetter = w[w.length - 1];
  refillRack(); renderRack(); renderForge();
}

if (shot) {
  stageShot(shot);
  window.__shotReady = true;
} else {
  show(els.rules);
}
