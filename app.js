'use strict';
// Äkta eller AI? – the stations. core.js (stations, stars, sound, result) is Skolappar's engine and stays as it is;
// content.js holds the cases, posts, scenarios and the quiz bank.

const G = game({ id: 'aktaellerai', stations: [
  { id: 'sidled', max: 4, start: startSidled },
  { id: 'tecken', max: 5, start: startTecken },
  { id: 'grafen', max: 5, start: startGrafen },
  { id: 'deepfake', max: 4, start: startDeepfake },
  { id: 'dela', max: 5, start: startDela },
  { id: 'koll', max: 8, start: startKoll },
] });
const { finish } = G;
const NAMES = { sidled: 'Läs i sidled', tecken: 'AI-tecken', grafen: 'Grafen som lurar', deepfake: 'Deepfake-larmet', dela: 'Dela eller inte?' };
const MAX = { sidled: 4, tecken: 5, grafen: 5, deepfake: 4, dela: 5, koll: 8 };
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr, n) => shuffle(arr).slice(0, n);
const OK = '<b class="sym" aria-hidden="true">✓</b> ';
const NO = '<b class="sym" aria-hidden="true">✗</b> ';
const now = (t) => `<p class="now"><b>Det här kan du nu:</b> ${t}</p>`;

// ---------------------------------------------------------------------------------------------
// A round: tasks one at a time, progress dots, feedback with an explanation, and the ones you missed
// come back once at the end (they do not change the score – only first tries count).
function runRound(sid, items, show, endText, { again = true } = {}) {
  const stage = $(sid + '-stage'); const fb = $(sid + '-fb'); const next = $(sid + '-next'); const prog = $(sid + '-prog'); const count = $(sid + '-count');
  const n = items.length; const marks = Array(n).fill(''); let got = 0;
  const queue = items.map((it, i) => ({ it, i, first: true }));
  const draw = (cur, rep) => {
    prog.innerHTML = marks.map((m, i) => `<span class="dot ${m} ${i === cur && !rep ? 'cur' : ''}">${m === 'ok' ? '✓' : m === 'no' ? '✗' : ''}</span>`).join('')
      + (rep ? '<span class="rep">En gång till – den här missade du</span>' : '');
    prog.setAttribute('aria-label', `${marks.filter(Boolean).length} av ${n} klara, ${got} rätt`);
  };
  const step = () => {
    fb.className = 'feedback'; fb.innerHTML = ''; next.hidden = true;
    if (!queue.length) { count.textContent = ''; prog.innerHTML = ''; finish(sid, got, n, stage, endText(got, n)); stage.scrollIntoView?.({ block: 'start' }); return; }
    const q = queue.shift(); draw(q.i, !q.first); count.textContent = q.first ? `${q.i + 1}/${n}` : 'repetition';
    let answered = false;
    show(q.it, stage, (ok, html) => {
      if (answered) return; answered = true;
      if (q.first) { marks[q.i] = ok ? 'ok' : 'no'; if (ok) got++; else if (again) queue.push({ ...q, first: false }); }
      draw(q.i, !q.first);
      if (!ok) sk('hint');
      fb.className = 'feedback ' + (ok ? 'ok' : 'no'); fb.innerHTML = html; ok ? G.right() : G.wrong();
      next.hidden = false; next.textContent = queue.length ? 'Nästa' : 'Se resultatet'; next.onclick = step;
      setTimeout(() => fb.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }), 60);
    }, !q.first);
    window.scrollTo(0, 0);
  };
  step();
}

// The first screen of a station: one idea, then Start.
function intro(sid, html, label, go) {
  $(sid + '-prog').innerHTML = ''; $(sid + '-count').textContent = ''; $(sid + '-fb').innerHTML = ''; $(sid + '-fb').className = 'feedback'; $(sid + '-next').hidden = true;
  const stage = $(sid + '-stage');
  stage.innerHTML = `<div class="card intro">${html}<button class="primary" type="button" data-start>${label}</button></div>`;
  stage.querySelector('[data-start]').addEventListener('click', go);
}

// A post in an invented feed
function postHTML(p) {
  const initial = (p.name.match(/[A-ZÅÄÖa-zåäö]/) || ['?'])[0].toUpperCase();
  return `<article class="post" aria-label="Inlägg från ${p.name}">
    <header><span class="avatar" style="background:${p.color}" aria-hidden="true">${initial}</span>
      <span class="who"><b>${p.name}${p.badge ? ' <span class="badge" title="bock">✔</span>' : ''}</b><small>${p.handle}${p.time ? ' · ' + p.time : ''}</small></span></header>
    <p>${p.text}</p>
    ${p.media ? `<div class="media"><span aria-hidden="true">▦</span> <i>${p.media}</i></div>` : ''}
    <div class="meta" aria-hidden="true"><span>♡ ${rnd(2, 99)} ${rnd(0, 1) ? 'tn' : ''}</span><span>↻ ${rnd(12, 900)}</span><span>💬 ${rnd(3, 400)}</span></div>
  </article>`;
}

// =============================================================================================
// Station 1 – Läs i sidled
function startSidled() {
  intro('sidled', `<h3>Proffsen läser i sidled</h3>
    <p>Faktagranskare läser inte en okänd sajt noga först. De lämnar den, öppnar nya flikar och kollar vad <b>andra</b> säger. Metoden kallas SIFT:</p>
    <ol class="sift">
      <li><b>S – Stanna.</b> Känner du starkt? Vet du vad det här är? Agera inte än.</li>
      <li><b>I – Ifrågasätt avsändaren.</b> Vem ligger bakom? Sök på namnet.</li>
      <li><b>F – Finn andra källor.</b> Säger oberoende källor samma sak?</li>
      <li><b>T – Tillbaka till ursprunget.</b> Var kom citatet, bilden eller siffran ifrån först?</li>
    </ol>
    <p class="fine">SIFT kommer från den amerikanske forskaren Mike Caulfield. Förklaringarna är på svenska.</p>`, 'Börja granska', () => {
    const stats = { gut: 0, lateral: 0 };
    runRound('sidled', pick(CASES, 4), (c, stage, answer, rep) => showCase(c, stage, answer, rep, stats), (got, n) =>
      `rätt beslut på första försöket. Du kollade i sidled i ${stats.lateral} av ${n} fall, och magkänslan pekade rätt ${stats.gut} gånger.`
      + now('ta reda på vem som ligger bakom en källa och pröva den mot andra källor – innan du litar på den (SIFT).'));
  });
}
const VERDICT = { ja: '✔ Går att lita på', nej: '✘ Lita inte på det', delvis: '≈ Delvis – vinklat' };
const TABS = [
  ['about', 'Sajtens Om oss', 'på sajten', 'about'],
  ['who', 'Sök på avsändaren', 'I', 'who'],
  ['claim', 'Sök på påståendet', 'F', 'claim'],
  ['origin', 'Hitta ursprunget', 'T', 'origin'],
];
function showCase(c, stage, answer, rep, stats) {
  stage.innerHTML = `<div class="split">
    <div class="col">${postHTML(c)}</div>
    <div class="col">
      <div class="step"><p class="steph">1 · Magkänsla: tror du på det?</p>
        <div class="row two"><button class="chip" type="button" data-gut="1">Låter rimligt</button><button class="chip" type="button" data-gut="0">Låter fel</button></div></div>
      <div class="step" data-s="tabs" hidden><p class="steph">2 · Kolla. Öppna flikar:</p>
        <div class="tabs">${TABS.map(([k, label, tag]) => `<button class="tab" type="button" data-tab="${k}" aria-pressed="false"><span class="tag">${tag}</span> ${label}</button>`).join('')}</div>
        <div class="browser" data-s="panel" aria-live="polite" hidden></div></div>
      <div class="step" data-s="verdict" hidden><p class="steph">3 · Ditt beslut</p>
        <div class="verdicts">${Object.entries(VERDICT).map(([k, l]) => `<button class="choice" type="button" data-v="${k}">${l}</button>`).join('')}</div></div>
    </div></div>`;
  const q = (s) => stage.querySelector(s);
  let gut = null; const opened = new Set();
  stage.querySelectorAll('[data-gut]').forEach((b) => b.addEventListener('click', () => {
    gut = b.dataset.gut === '1'; stage.querySelectorAll('[data-gut]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    q('[data-s="tabs"]').hidden = false;
  }));
  stage.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.tab; opened.add(k);
    stage.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('on', x === b));
    b.setAttribute('aria-pressed', 'true'); b.classList.add('seen');
    const p = q('[data-s="panel"]'); p.hidden = false;
    const url = k === 'about' ? `${c.handle.replace(/^@/, '')} › om oss` : k === 'who' ? `sök: ”${c.name}”` : k === 'claim' ? 'sök: påståendet + nyheter' : 'bildsökning och citatsök';
    p.innerHTML = `<div class="urlbar"><span aria-hidden="true">${k === 'about' ? '🏠' : '🔎'}</span> ${url}</div><p>${c[k]}</p>${k === 'about' ? '<p class="note">Det här skriver avsändaren om sig själv.</p>' : ''}`;
    q('[data-s="verdict"]').hidden = false;
  }));
  stage.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => {
    const v = b.dataset.v; const ok = v === c.verdict;
    stage.querySelectorAll('[data-v],[data-tab],[data-gut]').forEach((x) => { x.disabled = true; });
    b.classList.add(ok ? 'right' : 'wrong');
    if (!ok) stage.querySelector(`[data-v="${c.verdict}"]`).classList.add('right');
    const lateral = ['who', 'claim', 'origin'].some((k) => opened.has(k));
    if (!rep) { if (lateral) stats.lateral++; if (gut !== null && gut === (c.verdict === 'ja')) stats.gut++; }
    let html = (ok ? OK + 'Rätt. ' : NO + `Inte riktigt – rätt beslut är <b>${VERDICT[c.verdict].slice(2)}</b>. `) + c.why;
    if (!ok) html += `<ul class="facts"><li><b>Avsändaren:</b> ${c.who}</li><li><b>Andra källor:</b> ${c.claim}</li><li><b>Ursprunget:</b> ${c.origin}</li></ul>`;
    if (!lateral) html += '<p class="tip">Du kollade inte i sidled den här gången. Om-sidan beskriver alltid avsändaren positivt – öppna minst en annan flik nästa gång.</p>';
    else if (opened.size === 4) html += '<p class="tip">Du öppnade alla flikar. Ofta räcker en eller två – sök på avsändaren först.</p>';
    answer(ok, html);
  }));
}

// =============================================================================================
// Station 2 – AI-tecken: a drawn "photo" with six places that can be wrong
const SPOT_BOX = { clock: [20, 15, 82, 82], sign: [210, 12, 182, 60], ears: [150, 98, 100, 56], hand: [262, 64, 76, 86], fence: [10, 158, 118, 82], shadow: [300, 150, 98, 146] };
const WALLS = ['#f1e4cf', '#e3ecf2', '#efe0e6', '#e6eedd'];
const SHIRTS = ['#3b6ea8', '#b5483a', '#3c8d6a', '#7a4fa0', '#c9822a'];
const SIGNS = ['#2f5d50', '#7b3045', '#2b4a7a', '#8a5a1c'];
function makeScenes(n) {
  const keys = Object.keys(SPOTS); const clean = rnd(0, n - 1); const caps = pick(CAPTIONS, n);
  return Array.from({ length: n }, (_, i) => ({
    flaws: new Set(i === clean ? [] : pick(keys, rnd(1, 3))), word: rnd(0, SIGN_WORDS.length - 1),
    wall: WALLS[rnd(0, WALLS.length - 1)], shirt: SHIRTS[rnd(0, SHIRTS.length - 1)], signc: SIGNS[rnd(0, SIGNS.length - 1)], caption: caps[i],
  }));
}
function sceneSVG(s) {
  const f = (k) => s.flaws.has(k); const skin = '#e9b48f'; const line = '#3a2f28';
  const finger = (cx, cy, a, len) => { const r = a * Math.PI / 180; const x = cx + Math.cos(r) * len; const y = cy + Math.sin(r) * len;
    return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${line}" stroke-width="10" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${skin}" stroke-width="6.5" stroke-linecap="round"/>`; };
  const angles = f('hand') ? [-140, -118, -97, -76, -55] : [-128, -104, -80, -56];
  const fingers = angles.map((a) => finger(300, 108, a, 27)).join('') + finger(300, 108, -175, 20);
  const bars = [18, 33, 48, 63, 78, 93, 108, 123].map((x, i) => {
    if (f('fence') && i === 3) return `<path d="M63 238 C63 205 50 196 48 165" fill="none" stroke="#6b5a45" stroke-width="5"/>`;
    if (f('fence') && i === 5) return `<path d="M93 238 Q101 205 93 192 Q85 180 96 165" fill="none" stroke="#6b5a45" stroke-width="5"/>`;
    return `<line x1="${x}" y1="165" x2="${x}" y2="238" stroke="#6b5a45" stroke-width="5"/>`; }).join('');
  const rail = f('fence') ? '<path d="M10 176 Q40 164 69 180 T128 171" fill="none" stroke="#6b5a45" stroke-width="5"/>' : '<line x1="10" y1="176" x2="128" y2="176" stroke="#6b5a45" stroke-width="5"/>';
  const nums = f('clock') ? ['13', '5', '8', '11'] : ['12', '3', '6', '9'];
  const word = SIGN_WORDS[s.word][f('sign') ? 1 : 0];
  return `<svg viewBox="0 0 400 300" role="img" aria-label="Tecknad bild: en person vinkar framför en vägg med en klocka och en skylt, ett staket och en lyktstolpe.">
    <rect width="400" height="240" fill="${s.wall}"/><rect y="236" width="400" height="64" fill="#cfc6b6"/><line x1="0" y1="236" x2="400" y2="236" stroke="#b3a993" stroke-width="2"/>
    <g><circle cx="60" cy="55" r="34" fill="#fff" stroke="#333" stroke-width="4"/>
      <text x="60" y="35" font-size="13" text-anchor="middle" fill="#222" font-family="system-ui,sans-serif" font-weight="700">${nums[0]}</text>
      <text x="85" y="60" font-size="13" text-anchor="middle" fill="#222" font-family="system-ui,sans-serif" font-weight="700">${nums[1]}</text>
      <text x="60" y="85" font-size="13" text-anchor="middle" fill="#222" font-family="system-ui,sans-serif" font-weight="700">${nums[2]}</text>
      <text x="35" y="60" font-size="13" text-anchor="middle" fill="#222" font-family="system-ui,sans-serif" font-weight="700">${nums[3]}</text>
      <line x1="60" y1="55" x2="60" y2="38" stroke="#222" stroke-width="3.5" stroke-linecap="round"/><line x1="60" y1="55" x2="75" y2="55" stroke="#222" stroke-width="3.5" stroke-linecap="round"/>
      ${f('clock') ? '<line x1="60" y1="55" x2="47" y2="69" stroke="#222" stroke-width="3" stroke-linecap="round"/>' : ''}<circle cx="60" cy="55" r="3" fill="#222"/></g>
    <g><rect x="216" y="18" width="172" height="48" rx="9" fill="${s.signc}"/><text x="302" y="50" font-size="19" text-anchor="middle" fill="#fff" font-family="system-ui,sans-serif" font-weight="800" textLength="150" lengthAdjust="spacingAndGlyphs">${word}</text></g>
    ${rail}<line x1="10" y1="214" x2="128" y2="214" stroke="#6b5a45" stroke-width="5"/>${bars}
    <polygon points="183,240 221,240 152,280 108,280" fill="#0003"/>
    <polygon points="342,240 348,240 ${f('shadow') ? '400,268 398,276' : '298,274 290,276'}" fill="#0003"/>
    <line x1="345" y1="240" x2="345" y2="160" stroke="#444" stroke-width="6"/><rect x="331" y="148" width="28" height="15" rx="5" fill="#444"/><circle cx="345" cy="166" r="5" fill="#ffe38a"/>
    <rect x="181" y="206" width="16" height="34" rx="5" fill="#3a3f55"/><rect x="204" y="206" width="16" height="34" rx="5" fill="#3a3f55"/>
    <line x1="171" y1="164" x2="157" y2="206" stroke="${s.shirt}" stroke-width="16" stroke-linecap="round"/><circle cx="156" cy="210" r="8" fill="${skin}" stroke="${line}" stroke-width="2"/>
    <line x1="229" y1="164" x2="289" y2="120" stroke="${s.shirt}" stroke-width="16" stroke-linecap="round"/>
    <rect x="164" y="150" width="72" height="64" rx="20" fill="${s.shirt}"/><rect x="192" y="140" width="16" height="14" fill="${skin}"/>
    ${fingers}<circle cx="300" cy="108" r="15" fill="${skin}" stroke="${line}" stroke-width="2"/>
    <circle cx="170" cy="121" r="6" fill="${skin}" stroke="${line}" stroke-width="2"/><circle cx="230" cy="121" r="6" fill="${skin}" stroke="${line}" stroke-width="2"/>
    <circle cx="200" cy="116" r="30" fill="${skin}" stroke="${line}" stroke-width="2"/>
    <path d="M169 113 Q171 82 200 84 Q229 82 231 113 Q220 96 200 97 Q181 96 169 113Z" fill="#4a3426"/>
    <circle cx="190" cy="119" r="3.2" fill="#2a1f1a"/><circle cx="210" cy="119" r="3.2" fill="#2a1f1a"/><path d="M190 131 Q200 139 210 131" fill="none" stroke="#7a3d2a" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="170" cy="137" r="8" fill="#e6b422" stroke="#8a6a10" stroke-width="2"/>
    ${f('ears') ? '<polygon points="230,127 241,141 230,152 219,141" fill="#3d7bd6" stroke="#1f4a8a" stroke-width="2"/>' : '<circle cx="230" cy="137" r="8" fill="#e6b422" stroke="#8a6a10" stroke-width="2"/>'}
  </svg>`;
}
function startTecken() {
  intro('tecken', `<h3>Tecken – och deras gräns</h3>
    <p>AI-bilder har ofta haft fel som avslöjar dem:</p>
    <ul class="tells"><li>text på skyltar som blir rappakalja</li><li>händer med fel antal fingrar</li><li>smycken och glasögon som inte matchar</li><li>raka, upprepade mönster som böjer sig och smälter ihop</li><li>skuggor och ljus som inte stämmer</li></ul>
    <p class="warn"><b>Men:</b> för varje ny AI-modell blir felen färre. Hittar du inga tecken betyder det <b>inte</b> att bilden är äkta. Metoden – vem publicerade, var fanns bilden först, säger andra samma sak – slår ögonen.</p>
    <p>Bilderna här är ritade, men felen är sådana som AI-bilder ofta har haft. Tryck på det som ser fel ut och lämna in.</p>`, 'Granska bilderna', () => {
    const stats = { clean: 0 };
    runRound('tecken', makeScenes(5), (s, stage, answer) => showScene(s, stage, answer, stats), (got) =>
      `bilder rätt bedömda på första försöket.${stats.clean ? ' En bild hade inga synliga fel – och kunde ändå vara AI.' : ''}`
      + now('känna igen typiska AI-fel i bilder – och veta att de inte räcker som bevis, så att du kollar källan.'));
  });
}
function showScene(s, stage, answer, stats) {
  const marked = new Set();
  stage.innerHTML = `<p class="caption">Bilden sprids med texten: <b>${s.caption}</b></p>
    <p class="hintline">Tryck på ett ställe i bilden för att förstora och markera det. Sex ställen går att markera.</p>
    <div class="pic">${sceneSVG(s)}${Object.entries(SPOT_BOX).map(([k, [x, y, w, h]]) =>
      `<button class="spot" type="button" data-k="${k}" aria-pressed="false" aria-label="${SPOTS[k].label}" style="left:${x / 4}%;top:${y / 3}%;width:${w / 4}%;height:${h / 3}%"><span class="pin" aria-hidden="true"></span></button>`).join('')}</div>
    <div class="loupe" data-loupe hidden></div>
    <div class="row"><button class="primary" type="button" data-done>Inga tydliga tecken – lämna in</button><span class="hintline" data-n aria-live="polite">Markerat: 0</span></div>`;
  const done = stage.querySelector('[data-done]');
  const upd = () => { stage.querySelector('[data-n]').textContent = `Markerat: ${marked.size}`; done.textContent = marked.size ? `Lämna in (${marked.size} markerade)` : 'Inga tydliga tecken – lämna in'; };
  stage.querySelectorAll('.spot').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.k; if (marked.has(k)) marked.delete(k); else marked.add(k);
    b.setAttribute('aria-pressed', String(marked.has(k))); b.querySelector('.pin').textContent = marked.has(k) ? '?' : ''; upd();
    const [x, y, w, h] = SPOT_BOX[k]; const l = stage.querySelector('[data-loupe]'); l.hidden = false;
    l.innerHTML = sceneSVG(s).replace('viewBox="0 0 400 300"', `viewBox="${x} ${y} ${w} ${h}"`).replace(/aria-label="[^"]*"/, `aria-label="Förstorat: ${SPOTS[k].label}"`)
      + `<p><b>Förstorat: ${SPOTS[k].label.toLowerCase()}</b><br>${marked.has(k) ? 'Markerat som misstänkt. Tryck igen för att ta bort.' : 'Inte markerat.'}</p>`;
  }));
  done.addEventListener('click', () => {
    done.disabled = true;
    const lines = [];
    stage.querySelectorAll('.spot').forEach((b) => {
      const k = b.dataset.k; b.disabled = true; const bad = s.flaws.has(k); const m = marked.has(k);
      const pin = b.querySelector('.pin');
      if (bad && m) { b.classList.add('hit'); pin.textContent = '✓'; lines.push(`<li>${OK}<b>${SPOTS[k].label}:</b> ${SPOTS[k].bad}</li>`); }
      else if (bad) { b.classList.add('missed'); pin.textContent = '!'; lines.push(`<li><b class="sym" aria-hidden="true">!</b> <b>Missat – ${SPOTS[k].label.toLowerCase()}:</b> ${SPOTS[k].bad}</li>`); }
      else if (m) { b.classList.add('false'); pin.textContent = '✗'; lines.push(`<li>${NO}<b>${SPOTS[k].label}:</b> ${SPOTS[k].ok} Inget fel där.</li>`); }
    });
    const ok = [...marked].every((k) => s.flaws.has(k)) && [...s.flaws].every((k) => marked.has(k));
    let html;
    if (!s.flaws.size) {
      stats.clean++;
      html = (ok ? OK + 'Rätt – inga tydliga tecken. ' : NO + 'Den här bilden hade inga synliga fel. ')
        + `<ul class="facts">${lines.join('')}</ul><p class="tip"><b>Men det betyder inte att den är äkta.</b> Nya AI-bilder har ofta inga synliga fel. Nästa steg: vem publicerade den, och fanns den någonstans tidigare?</p>`;
    } else {
      html = (ok ? OK + `Rätt – du hittade ${s.flaws.size === 1 ? 'felet' : 'alla ' + s.flaws.size + ' fel'}.` : NO + `Bilden hade ${s.flaws.size} fel. Så här:`)
        + `<ul class="facts">${lines.join('')}</ul><p class="tip">Fel i bilden är en stark ledtråd. Kolla ändå avsändaren – och kom ihåg att en äkta bild också kan spridas med en falsk text.</p>`;
    }
    answer(ok, html);
  });
}

// =============================================================================================
// Station 3 – Grafen som lurar: small charts drawn as SVG
const W = 320; const H = 220; const PL = 46; const PR = 12; const PT = 16; const PB = 34;
const yOf = (v, y0, y1) => PT + (H - PT - PB) * (1 - (v - y0) / (y1 - y0));
function niceTicks(y0, y1) {
  const raw = (y1 - y0) / 4; const mag = 10 ** Math.floor(Math.log10(raw)); const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((x) => x >= raw);
  const out = [y0]; for (let v = Math.ceil(y0 / step) * step; v <= y1 + 1e-9; v += step) if (v > y0 + step * 0.4) out.push(v);
  return out;
}
function axisY(y0, y1) {
  let s = ''; for (const v of niceTicks(y0, y1)) { const y = yOf(v, y0, y1);
    s += `<line x1="${PL}" y1="${y}" x2="${W - PR}" y2="${y}" stroke="#0001"/><text x="${PL - 6}" y="${y + 4}" font-size="11" text-anchor="end" fill="#555">${fmt(Math.round(v))}</text>`; }
  return s + `<line x1="${PL}" y1="${PT}" x2="${PL}" y2="${H - PB}" stroke="#333" stroke-width="1.5"/><line x1="${PL}" y1="${H - PB}" x2="${W - PR}" y2="${H - PB}" stroke="#333" stroke-width="1.5"/>`;
}
function barChart(vals, labels, y0, y1, { colors = ['#8aa4c8', '#e07a3f'], show = true, label = 'Stapeldiagram' } = {}) {
  const slot = (W - PL - PR) / vals.length; let s = axisY(y0, y1);
  vals.forEach((v, i) => { const x = PL + slot * i + slot * 0.2; const w = slot * 0.6; const y = yOf(Math.max(v, y0), y0, y1);
    s += `<rect x="${x}" y="${y}" width="${w}" height="${H - PB - y}" rx="3" fill="${colors[i % colors.length]}"/>`
      + (show ? `<text x="${x + w / 2}" y="${y - 5}" font-size="12" font-weight="700" text-anchor="middle" fill="#222">${fmt(v)}</text>` : '')
      + `<text x="${x + w / 2}" y="${H - PB + 16}" font-size="12" text-anchor="middle" fill="#333">${labels[i]}</text>`; });
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}: ${labels.map((l, i) => `${l} ${fmt(vals[i])}`).join(', ')}. Y-axeln börjar på ${fmt(y0)}.">${s}</svg>`;
}
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
function lineChart(series, labels, y0, y1, { noY = false, label = 'Linjediagram' } = {}) {
  const n = labels.length; const dx = (W - PL - PR) / Math.max(1, n - 1);
  let s = noY ? `<line x1="${PL}" y1="${H - PB}" x2="${W - PR}" y2="${H - PB}" stroke="#333" stroke-width="1.5"/>` : axisY(y0, y1);
  labels.forEach((l, i) => { if (n <= 6 || i % 2 === 0) s += `<text x="${PL + dx * i}" y="${H - PB + 16}" font-size="11" text-anchor="middle" fill="#333">${l}</text>`; });
  for (const se of series) {
    const pts = se.vals.map((v, i) => `${(PL + dx * i).toFixed(1)},${yOf(v, y0, y1).toFixed(1)}`).join(' ');
    s += `<polyline points="${pts}" fill="none" stroke="${se.color}" stroke-width="${se.dash ? 3 : 3.5}" ${se.dash ? 'stroke-dasharray="7 5"' : ''} stroke-linejoin="round" stroke-linecap="round"/>`;
    if (!se.dash) s += se.vals.map((v, i) => `<circle cx="${(PL + dx * i).toFixed(1)}" cy="${yOf(v, y0, y1).toFixed(1)}" r="3.2" fill="${se.color}"/>`).join('');
  }
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${s}</svg>`;
}
const legend = (items) => `<p class="legend">${items.map(([c, t, dash]) => `<span><i style="background:${dash ? 'transparent' : c};border-color:${c}" class="${dash ? 'dash' : ''}"></i>${t}</span>`).join('')}</p>`;
// choices: a list of buttons in one try; calls back (ok, the button)
function oneTry(box, answers, done) {
  box.innerHTML = '';
  for (const a of shuffle(answers)) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'choice'; b.innerHTML = a; b.dataset.r = a === answers[0] ? '1' : '';
    b.addEventListener('click', () => { const ok = a === answers[0]; box.querySelectorAll('button').forEach((x) => { x.disabled = true; if (x.dataset.r) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong'); done(ok); });
    box.append(b);
  }
}

function startGrafen() {
  // Explore first: predict, then the slider (PhET-style)
  const a = 210; const b = 222; const sid = 'grafen';
  intro(sid, `<h3>Samma siffror – olika intryck</h3>
    <p>Elever i matsalen: <b>måndag ${a}</b>, <b>tisdag ${b}</b>.</p>
    <p class="steph">Gissa först: om y-axeln börjar på 200 i stället för 0 – vad händer med skillnaden mellan staplarna?</p>
    <div class="row three" data-pred><button class="chip" type="button" data-p="big">Den ser större ut</button><button class="chip" type="button" data-p="small">Den ser mindre ut</button><button class="chip" type="button" data-p="same">Ingen ändring</button></div>
    <div data-lab hidden>
      <p class="predfb" data-pf></p>
      <div class="chartbox" data-ch></div>
      <label class="slider"><span>Y-axeln börjar på: <b data-y0>0</b></span><input type="range" min="0" max="200" step="10" value="0" aria-label="Y-axelns startvärde"></label>
      <p class="readout" data-ro></p>
    </div>`, 'Till uppgifterna', () => runRound(sid, pick(['axis', 'window', 'sample', 'corr', 'pct', 'area'], 5).map(makeGraph), showGraph, (got) =>
      'rätt på första försöket.' + now('genomskåda diagram och siffror som vilseleder: axlar, utvald tid, små urval, samband, procent och bildytor.')));
  const st = $(sid + '-stage'); const q = (s) => st.querySelector(s);
  const startBtn = q('[data-start]'); startBtn.hidden = true;
  const draw = (y0) => { q('[data-ch]').innerHTML = barChart([a, b], ['måndag', 'tisdag'], y0, 230);
    q('[data-y0]').textContent = y0; const looks = (b - y0) / (a - y0);
    q('[data-ro]').innerHTML = `Tisdagens stapel ser <b>${fmt(looks, 1)} gånger</b> så hög ut. Egentligen är det <b>${fmt(b / a, 2)} gånger</b> så många – ${b - a} elever fler.`; };
  st.querySelectorAll('[data-p]').forEach((btn) => btn.addEventListener('click', () => {
    st.querySelectorAll('[data-p]').forEach((x) => { x.setAttribute('aria-pressed', String(x === btn)); });
    q('[data-lab]').hidden = false; draw(+q('input').value);
    q('[data-pf]').innerHTML = btn.dataset.p === 'big' ? `${OK}Bra gissat. Prova själv – dra reglaget.` : `${NO}Inte riktigt. Dra reglaget och se vad som händer.`;
    startBtn.hidden = false;
  }));
  q('input').addEventListener('input', (e) => draw(+e.target.value));
}

function makeGraph(type) {
  if (type === 'axis') { const c = pick(AXIS_CTX, 1)[0]; const a = rnd(30, 60) * 10; const p = rnd(4, 9); const b = Math.round(a * (1 + p / 100)); const pp = Math.round((b - a) / a * 100);
    const y0 = Math.floor(a * 0.96 / 10) * 10; return { type, c, a, b, pp, y0, y1: Math.ceil(b * 1.01 / 10) * 10 }; }
  if (type === 'window') { const c = pick(WINDOW_CTX, 1)[0]; const shape = rnd(0, 1) ? 'flat' : 'down'; let v;
    if (shape === 'flat') v = [62, 70, 58, 66, 74, 60, 68, 57, 54, 59, 64, 69].map((x) => x + rnd(-2, 2));
    else v = [92, 88, 90, 83, 80, 76, 72, 66, 54, 57, 61, 65].map((x) => x + rnd(-2, 2));
    return { type, c, shape, v }; }
  if (type === 'sample') { const c = pick(SAMPLE_CTX, 1)[0]; const k = rnd(7, 9); const p = rnd(30, 52) / 100; return { type, c, k, p, ask: rnd(0, 1) }; }
  if (type === 'corr') { const c = pick(CORR_CTX, 1)[0]; return { type, c, noise: Array.from({ length: 24 }, () => rnd(-4, 4)) }; }
  if (type === 'pct') { const c = pick(PCT_CTX, 1)[0]; const a = rnd(1, 4); const k = rnd(2, 4); return { type, c, a, b: a * k, pct: (k - 1) * 100 }; }
  const c = pick(AREA_CTX, 1)[0]; const r = rnd(2, 3); const a = rnd(3, 8) * 10; return { type: 'area', c, r, a, b: a * r };
}
const PEAK = { summer: 6, winter: 0, autumn: 9.5 };
const THIRD_LABEL = { summer: 'Sol och värme', winter: 'Kyla', autumn: 'Regn' };
function showGraph(g, stage, answer) {
  stage.innerHTML = `<div class="split"><div class="col"><div class="post chartpost" data-post></div></div><div class="col"><div data-ctl></div><p class="steph" data-qh hidden></p><div class="choices one" data-ch></div></div></div>`;
  const q = (s) => stage.querySelector(s); const post = q('[data-post]'); const ctl = q('[data-ctl]');
  const ask = (question, answers, why) => { q('[data-qh]').hidden = false; q('[data-qh]').innerHTML = question;
    oneTry(q('[data-ch]'), answers, (ok) => answer(ok, (ok ? OK + 'Rätt. ' : NO + `Rätt svar: <b>${answers[0]}</b>. `) + why)); };
  const head = (title, claim) => `<header><span class="avatar" style="background:#5b6abf" aria-hidden="true">D</span><span class="who"><b>Dagens siffra</b><small>@dagens.siffra</small></span></header><p>${claim}</p><p class="ctitle">${title}</p>`;

  if (g.type === 'axis') {
    const { c, a, b, pp, y0, y1 } = g;
    post.innerHTML = head(c.title, c.claim) + '<div class="chartbox" data-chart></div>';
    ctl.innerHTML = `<p class="steph">Granska: flytta y-axelns startpunkt.</p><label class="slider"><span>Y-axeln börjar på: <b data-y>${fmt(y0)}</b></span><input type="range" min="0" max="${y0}" step="10" value="${y0}" aria-label="Y-axelns startvärde"></label><p class="readout" data-ro></p>`;
    const draw = (s) => { q('[data-chart]').innerHTML = barChart([a, b], [c.a, c.b], s, y1); q('[data-y]').textContent = fmt(s);
      q('[data-ro]').innerHTML = `${c.b}: stapeln ser <b>${fmt((b - s) / (a - s), 1)} gånger</b> så hög ut.`; };
    draw(y0); let asked = false;
    q('input').addEventListener('input', (e) => { draw(+e.target.value); if (!asked) { asked = true;
      ask(`Hur mycket större är värdet för <b>${c.b.toLowerCase()}</b> än för <b>${c.a.toLowerCase()}</b>?`, [`ungefär ${pp} %`, 'ungefär dubbelt så stort', 'ungefär tre gånger så stort', `ungefär ${pp * 10} %`],
        `(${fmt(b)} − ${fmt(a)}) / ${fmt(a)} ≈ ${pp} %. Axeln i inlägget börjar på ${fmt(y0)}, så bara topparna syns – då ser den högra stapeln ${fmt((b - y0) / (a - y0), 1)} gånger så hög ut.`); } });
  } else if (g.type === 'window') {
    const { c, shape, v } = g; const last = v.slice(8);
    post.innerHTML = head(c.title, c.claim) + `<div class="chartbox" data-chart>${lineChart([{ vals: last, color: '#e07a3f' }], MONTHS.slice(8), Math.min(...last) - 2, Math.max(...last) + 2)}</div>`;
    ctl.innerHTML = '<p class="steph">Granska: vad hände före de här månaderna?</p><button class="secondary" type="button" data-more>Visa hela året</button>';
    q('[data-more]').addEventListener('click', (e) => { e.target.disabled = true;
      q('[data-chart]').innerHTML = lineChart([{ vals: v, color: '#e07a3f' }], MONTHS, 0, 100);
      const flat = 'Det går upp och ner – i slutet är det ungefär som i början av året'; const down = 'Det har minskat under året, trots uppgången på slutet';
      ask('Vad visar hela året?', [shape === 'flat' ? flat : down, 'En stadig ökning hela året', 'Det ökar snabbare och snabbare', shape === 'flat' ? down : flat],
        `Inlägget visade bara de fyra sista månaderna, med en axel som gjorde uppgången brant. ${shape === 'flat' ? 'Över hela året går siffran upp och ner utan tydlig ökning.' : 'Över hela året har siffran minskat.'} Fråga alltid: hur såg det ut innan?`); });
  } else if (g.type === 'sample') {
    const { c, k, p, ask: variant } = g;
    post.innerHTML = head('Vår undersökning', `<b>${k} av 10</b> ${c.claim}`) + `<p class="foot">* ${c.who}</p><div class="dots" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < k ? 'y' : ''}"></i>`).join('')}</div>`;
    ctl.innerHTML = `<p class="steph">Granska: fråga ett stort, slumpvis urval.</p><button class="secondary" type="button" data-sim>Fråga 500 slumpvis valda ${c.pop}</button><div class="simbars" data-bars></div>`;
    q('[data-sim]').addEventListener('click', (e) => { e.target.disabled = true; let yes = 0; for (let i = 0; i < 500; i++) if (Math.random() < p) yes++; const pct = Math.round(yes / 5);
      q('[data-bars]').innerHTML = `<div class="sbar"><span>10 handplockade</span><b style="--w:${k * 10}%"></b><em>${k * 10} %</em></div><div class="sbar"><span>500 slumpvis valda</span><b style="--w:${pct}%"></b><em>${pct} %</em></div>`;
      if (variant) ask(`Vilken siffra säger mest om alla ${c.pop}?`, [`${pct} % (500 slumpvis valda)`, `${k * 10} % (10 handplockade)`, `${Math.round((pct + k * 10) / 2)} % (medelvärdet av båda)`, 'Ingen – siffror säger aldrig något'],
        `Ett stort urval som valts slumpvis liknar hela gruppen. Tio personer i den egna gruppen är få – och de gillar redan saken.`);
      else ask('Varför blev det så olika?', ['De 10 var få och valdes bland dem som redan gillar saken', '500 personer är för många för att räkna rätt', 'Folk hann ändra åsikt mellan undersökningarna', 'Det blir alltid olika – urvalet spelar ingen roll'],
        `Ett urval ska vara stort och slumpvis valt för att likna alla. ”Vi frågade våra egna” ger nästan alltid det svar man ville ha.`); });
  } else if (g.type === 'corr') {
    const { c, noise } = g; const pk = PEAK[c.season];
    const wave = (i, amp, base, j) => Math.round(base + amp * Math.cos(2 * Math.PI * (i - pk) / 12) + noise[j]);
    const xs = MONTHS.map((_, i) => wave(i, 32, 52, i)); const ys = MONTHS.map((_, i) => wave(i, 26, 46, i + 12)); const th = MONTHS.map((_, i) => Math.round(50 + 40 * Math.cos(2 * Math.PI * (i - pk) / 12)));
    const draw = (third) => lineChart([{ vals: xs, color: '#2b6cb0' }, { vals: ys, color: '#d0476e' }, ...(third ? [{ vals: th, color: '#2f8a4f', dash: true }] : [])], MONTHS, 0, 100, { noY: true, label: `Två kurvor som följs åt över året: ${c.x} och ${c.y}` });
    post.innerHTML = head(`${c.x} och ${c.y.toLowerCase()} per månad`, `Kolla kurvorna: när ${c.x.toLowerCase()} ökar, ökar ${c.y.toLowerCase()}. Bevisat samband! 👀`)
      + `<div class="chartbox" data-chart>${draw(false)}</div>` + legend([['#2b6cb0', c.x], ['#d0476e', c.y]]);
    ctl.innerHTML = `<p class="steph">Granska: finns det något annat som följer samma kurva?</p><button class="secondary" type="button" data-third>Visa ${THIRD_LABEL[c.season].toLowerCase()} under året</button>`;
    q('[data-third]').addEventListener('click', (e) => { e.target.disabled = true; q('[data-chart]').innerHTML = draw(true);
      post.querySelector('.legend').outerHTML = legend([['#2b6cb0', c.x], ['#d0476e', c.y], ['#2f8a4f', THIRD_LABEL[c.season], true]]);
      ask(`Inlägget menar att ${c.x.toLowerCase()} orsakar ${c.y.toLowerCase()}. Vad är troligast?`, [`En tredje sak påverkar båda: ${c.third}`, `Inlägget har rätt: ${c.x.toLowerCase()} orsakar ${c.y.toLowerCase()}`, `Det är tvärtom: ${c.y.toLowerCase()} orsakar ${c.x.toLowerCase()}`, 'Kurvorna har inget med varandra att göra'],
        `Att två kurvor följs åt är ett <i>samband</i> – inte ett bevis för att den ena orsakar den andra. Här styr ${c.third} båda.`); });
  } else if (g.type === 'pct') {
    const { c, a, b, pct } = g;
    post.innerHTML = head(c.what, `${c.what} har ökat med ${pct} %! 😱`) + `<div class="chartbox big" data-chart><div class="bigpct" role="img" aria-label="Ökning ${pct} procent">▲ +${pct} %</div></div>`;
    ctl.innerHTML = '<p class="steph">Granska: hur många är det egentligen?</p><button class="secondary" type="button" data-num>Visa antalen</button>';
    q('[data-num]').addEventListener('click', (e) => { e.target.disabled = true; q('[data-chart]').classList.remove('big'); q('[data-chart]').innerHTML = barChart([a, b], [c.a, c.b], 0, 20);
      ask('Vad är viktigast att veta om ökningen?', [`Det är ${b - a} fler än innan (${a} → ${b}) – små tal ger stora procent`, `Det är ${pct} fler än innan`, 'Procenten visar att det har blivit ett stort problem', 'Procent och antal betyder samma sak'],
        `Från ${a} till ${b} är en ökning med ${b - a}, och ${b - a} / ${a} = ${pct} %. När man börjar från ett litet tal blir procenten stor fast skillnaden är liten.`); });
  } else {
    const { c, r, a, b } = g; const s1 = r === 2 ? 52 : 40; const s2 = s1 * r;
    const icon = (x, s, col) => `<rect x="${x}" y="${H - PB - s}" width="${s}" height="${s}" rx="${s / 7}" fill="${col}"/><rect x="${x + s * 0.18}" y="${H - PB - s + s * 0.22}" width="${s * 0.64}" height="${s * 0.12}" rx="${s * 0.05}" fill="#fff7"/>`;
    const pict = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Bilddiagram: ${c.a} ${a}, ${c.b} ${b}, ritade som rutor"><line x1="20" y1="${H - PB}" x2="${W - 10}" y2="${H - PB}" stroke="#333" stroke-width="1.5"/>${icon(60, s1, '#8aa4c8')}${icon(150, s2, '#e07a3f')}
      <text x="${60 + s1 / 2}" y="${H - PB + 16}" font-size="12" text-anchor="middle">${c.a}: ${a}</text><text x="${150 + s2 / 2}" y="${H - PB + 16}" font-size="12" text-anchor="middle">${c.b}: ${b}</text></svg>`;
    post.innerHTML = head(c.what, c.claim) + `<div class="chartbox" data-chart>${pict}</div>`;
    ctl.innerHTML = '<p class="steph">Granska: rita samma siffror som staplar.</p><button class="secondary" type="button" data-bar>Visa som staplar</button>';
    q('[data-bar]').addEventListener('click', (e) => { e.target.disabled = true; q('[data-chart]').innerHTML = barChart([a, b], [c.a, c.b], 0, b + 20);
      const wrong = [r * r, r + 1, r === 2 ? 3 * 2 : 6].filter((x, i, arr) => x !== r && arr.indexOf(x) === i);
      ask(`Hur många gånger större är värdet för <b>${c.b}</b>?`, [`${r} gånger`, ...wrong.slice(0, 2).map((x) => `${x} gånger`), 'Lika stort'],
        `${b} / ${a} = ${r}. Men rutan blev ${r} gånger bredare <i>och</i> ${r} gånger högre – alltså ${r * r} gånger större yta. Ögat jämför ytan, och då ser skillnaden större ut än den är.`); });
  }
}

// =============================================================================================
// Station 4 – Deepfake-larmet: a message or a clip, and cards to sort
function mockHTML(f) {
  const wave = Array.from({ length: 26 }, () => `<i style="height:${rnd(20, 100)}%"></i>`).join('');
  if (f.kind === 'voice') return `<div class="mock chat"><div class="mhead"><span class="avatar" style="background:#7a6a55" aria-hidden="true">?</span><b>${f.from}</b></div>
    <div class="bubble"><span class="play" aria-hidden="true">▶</span><span class="wave" aria-hidden="true">${wave}</span><small>${f.title.split(' ').pop()}</small></div><p class="said"><b>Det som sägs:</b> ${f.said}</p></div>`;
  if (f.kind === 'call') return `<div class="mock call"><p class="incoming">Inkommande samtal</p><span class="avatar big" style="background:#1f5fa8" aria-hidden="true">B</span><b>${f.from}</b><span class="wave" aria-hidden="true">${wave}</span><p class="said"><b>Det som sägs:</b> ${f.said}</p></div>`;
  if (f.kind === 'image') return `<div class="mock vid"><div class="screen16 img"><svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#cfd6e0"/><circle cx="80" cy="36" r="14" fill="#9aa6b8"/><rect x="58" y="52" width="44" height="34" rx="12" fill="#9aa6b8"/><rect width="160" height="90" fill="#fff3"/></svg><span class="blur">bilden visas inte</span></div><p class="mfrom">${f.from} · ${f.title}</p><p class="said">${f.said}</p></div>`;
  return `<div class="mock vid"><div class="screen16"><svg viewBox="0 0 160 90" aria-hidden="true"><rect width="160" height="90" fill="#26303f"/><circle cx="80" cy="36" r="14" fill="#5d6b80"/><rect x="58" y="52" width="44" height="40" rx="12" fill="#5d6b80"/><circle cx="80" cy="45" r="14" fill="#0006"/><path d="M76 38 L87 45 L76 52Z" fill="#fff"/></svg></div><p class="mfrom">${f.from} · ${f.title}</p><p class="said">${f.said}</p></div>`;
}
function startDeepfake() {
  intro('deepfake', `<h3>När rösten eller ansiktet inte räcker</h3>
    <p>Med AI går det att härma en röst från några sekunders ljud och klistra in ett ansikte i en video. Därför räcker inte ”jag hörde ju att det var hon”.</p>
    <ul class="tells"><li><b>Stanna</b> – bråttom, hemligt eller pengar är varningssignaler.</li><li><b>Kolla på ett annat sätt</b> – ring numret du redan har, fråga efter ert kodord.</li><li><b>Leta upp ursprunget</b> – vem la ut klippet först, och säger andra samma sak?</li><li><b>AI-detektorer är inte pålitliga</b> – de har ofta fel. Se svaret som en ledtråd, aldrig som ett bevis.</li></ul>
    <p>Sortera korten: vad gör du – och vad gör du inte?</p>`, 'Starta', () =>
    runRound('deepfake', pick(FAKES, 4), showFake, (got) => 'situationer helt rätt på första försöket.'
      + now('känna igen falska röster och klipp och veta vad du gör: stanna, kolla på ett annat sätt, leta upp ursprunget.')
      + '<p class="fine">Råkat ut för en bluff eller ett hot? Berätta för en vuxen. Råd finns på <a href="https://polisen.se" target="_blank" rel="noopener">polisen.se</a> och <a href="https://www.umo.se" target="_blank" rel="noopener">umo.se</a>.</p>'));
}
function showFake(f, stage, answer) {
  const cards = shuffle([...pick(f.good, 2).map((c) => [...c, true]), ...pick(f.bad, 2).map((c) => [...c, false])]);
  const put = new Map();
  stage.innerHTML = `<div class="split"><div class="col">${mockHTML(f)}</div><div class="col"><p class="steph">Sortera korten: Gör eller Gör inte?</p>
    <div class="acards">${cards.map(([t], i) => `<div class="acard" data-i="${i}"><p>${t}</p><div class="row two"><button class="do" type="button" data-put="1" aria-pressed="false">✔ Gör</button><button class="dont" type="button" data-put="0" aria-pressed="false">✘ Gör inte</button></div><p class="why" hidden></p></div>`).join('')}</div>
    <button class="primary" type="button" data-done disabled>Lämna in</button></div></div>`;
  const done = stage.querySelector('[data-done]');
  stage.querySelectorAll('.acard').forEach((card) => card.querySelectorAll('[data-put]').forEach((b) => b.addEventListener('click', () => {
    put.set(+card.dataset.i, b.dataset.put === '1');
    card.querySelectorAll('[data-put]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    card.dataset.put = b.dataset.put; done.disabled = put.size < cards.length;
    done.textContent = put.size < cards.length ? `Lämna in (${put.size}/${cards.length} sorterade)` : 'Lämna in';
  })));
  done.textContent = `Lämna in (0/${cards.length} sorterade)`;
  done.addEventListener('click', () => {
    done.disabled = true; let right = 0;
    stage.querySelectorAll('.acard').forEach((card) => { const i = +card.dataset.i; const [, why, good] = cards[i]; const ok = put.get(i) === good; if (ok) right++;
      card.classList.add(ok ? 'ok' : 'no'); card.querySelectorAll('button').forEach((x) => { x.disabled = true; });
      const w = card.querySelector('.why'); w.hidden = false; w.innerHTML = `${ok ? OK : NO}<b>${good ? 'Gör' : 'Gör inte'}.</b> ${why}`; });
    const ok = right === cards.length;
    answer(ok, (ok ? OK + 'Alla rätt.' : NO + `${right} av ${cards.length} rätt. Läs förklaringen vid varje kort.`) + ` <span class="tip">Det viktigaste här: ${f.good[0][0].replace(/\.$/, '').replace(/^./, (ch) => ch.toLowerCase())}.</span>`);
  });
}

// =============================================================================================
// Station 5 – Dela eller inte? A post, a decision, and where it went in a small model network
function netSVG() {
  const cx = 150; const cy = 150; let lines = ''; let nodes = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * 60 - 90) * Math.PI / 180; const x = cx + Math.cos(a) * 68; const y = cy + Math.sin(a) * 68;
    lines += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="e1" data-e="${i}"/>`;
    for (let j = 0; j < 3; j++) { const b = a + (j - 1) * 0.36; const x2 = cx + Math.cos(b) * 128; const y2 = cy + Math.sin(b) * 128;
      lines += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="e2" data-p="${i}"/>`;
      nodes += `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="9" class="n2" data-p="${i}"/>`; }
    nodes += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12" class="n1" data-i="${i}"/>`;
  }
  return `<svg viewBox="0 0 300 300" role="img" aria-label="Ditt nätverk: du i mitten, sex vänner och deras vänner">${lines}${nodes}<circle cx="${cx}" cy="${cy}" r="18" class="me"/><text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">Du</text></svg>`;
}
function startDela() {
  intro('dela', `<h3>Det du delar når dem som litar på dig</h3>
    <p>Du får fem inlägg. För varje: <b>Dela</b>, <b>Dela inte</b> – eller <b>Kolla först</b>. Sen ser du vart det tog vägen i en enkel modell av ditt nätverk: du, sex vänner och deras vänner.</p>
    <p class="fine">Modellen är förenklad. Men forskning har visat att falska nyheter ofta sprids snabbare än sanna – de är gjorda för att väcka känslor.</p>`, 'Öppna flödet', () => {
    const stats = { checked: 0, stopped: 0, falses: 0, helped: 0, trues: 0, reached: 0 };
    const items = shuffle([...pick(SHARES.filter((s) => s.share), 2), ...pick(SHARES.filter((s) => !s.share), 3)]);
    runRound('dela', items, (s, stage, answer, rep) => showShare(s, stage, answer, rep, stats), (got, n) =>
      `bra beslut.<div class="profile"><p><b>Din spridningsprofil</b></p><p>Falska eller skadliga inlägg du stoppade: <b>${stats.stopped} av ${stats.falses}</b></p><p>Viktiga inlägg du delade: <b>${stats.helped} av ${stats.trues}</b></p><p>Du kollade först: <b>${stats.checked} av ${n}</b> gånger</p></div>`
      + now('bedöma om något ska spridas vidare – och förklara hur det du delar påverkar andra.'));
  });
}
function showShare(s, stage, answer, rep, stats) {
  stage.innerHTML = `<div class="split"><div class="col">${postHTML(s)}<div class="checkres" data-check hidden></div></div>
    <div class="col"><div class="row three acts"><button class="secondary" type="button" data-a="share">📤 Dela</button><button class="ghost" type="button" data-a="check">🔎 Kolla först</button><button class="secondary alt" type="button" data-a="skip">✋ Dela inte</button></div>
    <div class="net" data-net>${netSVG()}</div><p class="netcap" data-cap aria-live="polite">Ditt nätverk: du i mitten, sex vänner och deras vänner.</p></div></div>`;
  const q = (x) => stage.querySelector(x); let checked = false;
  q('[data-a="check"]').addEventListener('click', (e) => { checked = true; e.currentTarget.disabled = true; const c = q('[data-check]'); c.hidden = false; c.innerHTML = `<b>🔎 Du kollade:</b> ${s.check}`; });
  stage.querySelectorAll('[data-a="share"],[data-a="skip"]').forEach((b) => b.addEventListener('click', () => {
    const shared = b.dataset.a === 'share'; const ok = shared === s.share;
    stage.querySelectorAll('[data-a]').forEach((x) => { x.disabled = true; }); b.classList.add('chosen');
    const net = q('[data-net]'); net.classList.add(s.share ? 'good' : 'bad');
    let reached = 0;
    if (shared) {
      const p = s.hot ? 0.6 : 0.35; const sharers = [0, 1, 2, 3, 4, 5].filter(() => Math.random() < p);
      if (!sharers.length) sharers.push(rnd(0, 5));
      reached = 6 + sharers.length * 3;
      setTimeout(() => net.querySelectorAll('.e1,.n1').forEach((x) => x.classList.add('lit')), 250);
      setTimeout(() => sharers.forEach((i) => net.querySelectorAll(`[data-p="${i}"]`).forEach((x) => x.classList.add('lit'))), 850);
    }
    const cap = q('[data-cap]');
    cap.innerHTML = shared ? (s.share ? `Via dig fick <b>${reached} personer</b> informationen inom två led.` : `Via dig såg <b>${reached} personer</b> inlägget inom två led.${s.hot ? ' Det väcker känslor, så många delade vidare.' : ''}`)
      : (s.share ? 'Informationen stannade hos dig – den hade kunnat hjälpa någon.' : 'Det stannade hos dig. Du stoppade spridningen här.');
    if (!rep) { if (checked) stats.checked++; if (s.share) { stats.trues++; if (shared) stats.helped++; } else { stats.falses++; if (!shared) stats.stopped++; } }
    let html = (ok ? OK + (shared ? 'Bra att du delade. ' : 'Bra beslut. ') : NO + (shared ? 'Det här borde inte ha delats. ' : 'Det här hade varit bra att dela. ')) + s.after;
    if (checked) html += ' <span class="tip">Du kollade först – precis så.</span>';
    else if (!ok) html += ` <span class="tip">Ett snabbt koll visar: ${s.check}</span>`;
    answer(ok, html);
  }));
}

// =============================================================================================
// Station 6 – Din källkoll: eight mixed questions, one try each, an explanation after every answer, and a profile
function startKoll() {
  runRound('koll', pick(BANK, 8), (row, stage, answer) => {
    const [qq, ...rest] = row; const answers = rest.slice(0, 4); const why = rest[4];
    stage.innerHTML = `<p class="question">${qq}</p><div class="choices one" data-ch></div>`;
    oneTry(stage.querySelector('[data-ch]'), answers, (ok) => answer(ok, (ok ? OK + 'Rätt! ' : NO + `Rätt svar: <b>${answers[0]}</b>. `) + why));
  }, profile, { again: false });
}
function profile(got, n) {
  const stars = G.store.get('stars', {});
  const title = got === n ? 'Faktagranskare' : got >= n * 0.75 ? 'Skarp källkollare' : got >= n / 2 ? 'Källkollare på god väg' : 'Källkollare under träning';
  const rows = Object.keys(NAMES).map((k) => { const v = stars[k] || 0; return `<div class="pbar"><span>${NAMES[k]}</span><b style="--w:${Math.round(100 * v / MAX[k])}%"></b><em>${stars[k] === undefined ? 'inte spelad' : `${v}/${MAX[k]}`}</em></div>`; }).join('');
  const weak = Object.keys(NAMES).map((k) => [k, (stars[k] || 0) / MAX[k]]).sort((a, b) => a[1] - b[1])[0];
  return `rätt i slutprovet.<div class="profile"><p class="ptitle">Bluffradar: ${got}/${n} · <b>${title}</b></p>${rows}
    <p class="fine">Bästa resultat per station, sparat bara på den här enheten.${weak[1] < 1 ? ` Kör gärna <b>${NAMES[weak[0]]}</b> igen.` : ''}</p></div>`
    + '<p class="discuss"><b>Fundera eller diskutera:</b> När räcker det att titta noga – och när måste du kolla källan?</p>'
    + now('pröva källors tillförlitlighet med en metod: avsändare, andra källor och ursprung – också när bild, röst och video kan vara gjorda med AI.');
}
