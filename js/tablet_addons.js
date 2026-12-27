/* =====================================================================
   THRIVE DESK STUDIO — Real Analog Clock, 100+ Controls & Addons Pack
   (js/tablet_addons.js)
   5 Swiss-grade Analog Skins • Fixed Tabular Seconds • Word Clock
   18 Productivity Addons • 5 Next-Level Desk Widgets
   ===================================================================== */

const TabletAddons = (() => {
    const FLASH_KEY = 'thrive_desk_flashcards_v1';
    const TIMEBLOCK_KEY = 'thrive_desk_timeblocks_v1';
    const MATRIX_KEY = 'thrive_desk_eisenhower_v1';
    const ENERGY_KEY = 'thrive_desk_energy_v1';

    function loadJSON(k, fb) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fb; } catch { return fb; } }
    function saveJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
    function esc(s) { return String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m])); }
    function todayKey() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    }

    /* ===== EXTRA THEMES (combined with base 8 = 16 themes!) ===== */
    const EXTRA_THEMES = [
        { id: 'catppuccin', name: 'Catppuccin',     bg: '#1E1E2E', accent: '#CBA6F7', accent2: '#F38BA8' },
        { id: 'dracula',    name: 'Dracula',        bg: '#282A36', accent: '#BD93F9', accent2: '#FF79C6' },
        { id: 'nord',       name: 'Nord Frost',     bg: '#242933', accent: '#88C0D0', accent2: '#81A1C1' },
        { id: 'solarized',  name: 'Solarized Dark', bg: '#002B36', accent: '#2AA198', accent2: '#B58900' },
        { id: 'gruvbox',    name: 'Gruvbox Warm',   bg: '#1D2021', accent: '#FE8019', accent2: '#FABD2F' },
        { id: 'matcha',     name: 'Matcha Light',   bg: '#EEF3EA', accent: '#4D7C5D', accent2: '#B45309' },
        { id: 'abyss',      name: 'Ocean Abyss',    bg: '#040E1A', accent: '#38BDF8', accent2: '#2DD4BF' },
        { id: 'sunset',     name: 'Sunset Gold',    bg: '#140A12', accent: '#FB923C', accent2: '#F43F5E' },
        { id: 'linear',     name: 'Linear Slate',   bg: '#08090A', accent: '#5E6AD2', accent2: '#94A3B8' },
        { id: 'moss',       name: 'Forest Moss',    bg: '#0B110D', accent: '#84CC16', accent2: '#EAB308' },
        { id: 'cream',      name: 'Tokyo Cream',    bg: '#F7F4EE', accent: '#4F46E5', accent2: '#EA580C' },
        { id: 'graphite',   name: 'Graphite Pro',   bg: '#141517', accent: '#2DD4BF', accent2: '#60A5FA' }
    ];

    const FONT_PACKS = [
        { id: 'editorial', label: 'Editorial',  display: "'Outfit', sans-serif",        body: "'Inter', sans-serif",        serif: "'Instrument Serif', Georgia, serif" },
        { id: 'modern',    label: 'Modern',     display: "'Inter', sans-serif",         body: "'Inter', sans-serif",        serif: "'Inter', sans-serif" },
        { id: 'mono',      label: 'Mono Tech',  display: "'JetBrains Mono', monospace", body: "'JetBrains Mono', monospace",serif: "'JetBrains Mono', monospace" },
        { id: 'classic',   label: 'Classic',    display: "Georgia, serif",              body: "system-ui, sans-serif",      serif: "Georgia, serif" },
        { id: 'rounded',   label: 'Soft Round', display: "'Outfit', system-ui, sans-serif", body: "'Outfit', sans-serif",   serif: "'Instrument Serif', Georgia, serif" }
    ];

    const ANALOG_SKINS = [
        { id: 'swiss',   label: 'Swiss' },
        { id: 'braun',   label: 'Braun' },
        { id: 'roman',   label: 'Roman' },
        { id: 'chrono',  label: 'Chrono' },
        { id: 'nothing', label: 'Dot' }
    ];

    /* ===== REAL ANALOG CLOCK SVG RENDERER (5 Dial Skins!) ===== */
    function buildAnalogSVG(skin = 'swiss', opts = {}, sizeClass = 'real-analog-svg', idPrefix = 'ra') {
        const showNums = opts.analogNums !== false;
        const showTicks = opts.analogTicks !== false;
        const showDate = opts.analogDate !== false;
        const d = new Date();
        const dayNum = d.getDate();

        const romanMap = { 12:'XII', 1:'I', 2:'II', 3:'III', 4:'IV', 5:'V', 6:'VI', 7:'VII', 8:'VIII', 9:'IX', 10:'X', 11:'XI' };
        let ticks = '';
        if (showTicks) {
            for (let i = 0; i < 60; i++) {
                const isHr = i % 5 === 0;
                const y1 = skin === 'braun' ? (isHr ? 13 : 14) : 11;
                const y2 = isHr ? (skin === 'nothing' ? 16 : 21) : 15.5;
                const sw = isHr ? (skin === 'swiss' ? 3.1 : skin === 'braun' ? 2.4 : 2.1) : 0.9;
                const col = isHr
                    ? (skin === 'braun' && i === 0 ? 'var(--accent)' : 'var(--text)')
                    : 'var(--text-3)';
                if (skin === 'nothing' && !isHr) continue;
                if (skin === 'nothing' && isHr) {
                    ticks += `<circle cx="100" cy="14" r="${i % 15 === 0 ? 3.4 : 2}" fill="${i === 0 ? 'var(--accent)' : 'var(--text)'}" transform="rotate(${i * 6} 100 100)"/>`;
                } else {
                    ticks += `<line x1="100" y1="${y1}" x2="100" y2="${y2}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" transform="rotate(${i * 6} 100 100)"/>`;
                }
            }
        }

        let numerals = '';
        if (showNums && skin !== 'nothing') {
            const set = skin === 'roman' ? [12, 3, 6, 9] : skin === 'swiss' ? [12, 3, 6, 9] : [12,1,2,3,4,5,6,7,8,9,10,11];
            const rad = skin === 'braun' ? 68 : 66;
            set.forEach(n => {
                const ang = ((n % 12) * 30 - 90) * Math.PI / 180;
                const x = 100 + rad * Math.cos(ang);
                const y = 100 + rad * Math.sin(ang);
                const txt = skin === 'roman' ? romanMap[n] : n;
                const fsize = skin === 'roman' ? 13.5 : set.length === 4 ? 14.5 : 11.5;
                const ff = skin === 'roman' ? 'var(--font-serif)' : 'var(--font-display)';
                numerals += `<text x="${x.toFixed(1)}" y="${(y + 4.5).toFixed(1)}" text-anchor="middle" font-family="${ff}" font-weight="${skin === 'roman' ? 600 : 700}" font-size="${fsize}" fill="var(--text-2)">${txt}</text>`;
            });
        }

        const subdial = skin === 'chrono'
            ? `<circle cx="100" cy="134" r="20" fill="none" stroke="var(--border-strong)" stroke-width="1.2"/>
               <text x="100" y="138" text-anchor="middle" font-family="var(--font-mono)" font-size="8.5" font-weight="700" fill="var(--text-2)" id="${idPrefix}-subsec">00</text>`
            : '';

        const dateWin = showDate
            ? `<g transform="translate(116, 91)">
                 <rect x="0" y="0" width="22" height="18" rx="4" fill="var(--input-bg)" stroke="var(--border-strong)" stroke-width="1"/>
                 <text x="11" y="12.5" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" font-weight="700" fill="var(--text)" id="${idPrefix}-date">${dayNum}</text>
               </g>`
            : '';

        const secCol = skin === 'swiss' ? '#E11D48' : skin === 'braun' ? '#F59E0B' : 'var(--accent)';
        const faceFill = skin === 'nothing' ? 'rgba(0,0,0,0.4)' : 'var(--bg-elev-solid)';
        const bezelStroke = skin === 'roman' ? 'var(--accent)' : 'var(--border-strong)';

        const hrHand = skin === 'swiss'
            ? `<path d="M96.8,108 L97.5,52 L100,47 L102.5,52 L103.2,108 Z" fill="var(--text)"/>`
            : `<line x1="100" y1="110" x2="100" y2="52" stroke="var(--text)" stroke-width="${skin === 'braun' ? 5.2 : 6}" stroke-linecap="round"/>`;
        const minHand = skin === 'swiss'
            ? `<path d="M97.6,112 L98.2,30 L100,25 L101.8,30 L102.4,112 Z" fill="var(--text)"/>`
            : `<line x1="100" y1="112" x2="100" y2="28" stroke="var(--text)" stroke-width="${skin === 'braun' ? 3.5 : 4.2}" stroke-linecap="round"/>`;
        const secHand = skin === 'swiss'
            ? `<g id="${idPrefix}-sec"><line x1="100" y1="124" x2="100" y2="26" stroke="${secCol}" stroke-width="2" stroke-linecap="round"/><circle cx="100" cy="34" r="4.8" fill="${secCol}"/></g>`
            : `<g id="${idPrefix}-sec"><line x1="100" y1="124" x2="100" y2="20" stroke="${secCol}" stroke-width="1.8" stroke-linecap="round"/><circle cx="100" cy="116" r="2.6" fill="${secCol}"/></g>`;

        return `
        <svg viewBox="0 0 200 200" class="${sizeClass}" aria-label="Analog Clock">
            <defs>
                <radialGradient id="${idPrefix}FaceGrad" cx="35%" cy="28%" r="75%">
                    <stop offset="0%" stop-color="rgba(255,255,255,0.06)"/>
                    <stop offset="100%" stop-color="rgba(0,0,0,0.08)"/>
                </radialGradient>
            </defs>
            <circle cx="100" cy="100" r="95" fill="${faceFill}" stroke="${bezelStroke}" stroke-width="2.5"/>
            <circle cx="100" cy="100" r="92" fill="url(#${idPrefix}FaceGrad)"/>
            <circle cx="100" cy="100" r="88" fill="none" stroke="var(--border)" stroke-width="0.8"/>
            ${ticks}
            ${numerals}
            ${subdial}
            ${dateWin}
            <g id="${idPrefix}-hr">${hrHand}</g>
            <g id="${idPrefix}-min">${minHand}</g>
            ${secHand}
            <circle cx="100" cy="100" r="5" fill="${secCol}" stroke="${faceFill}" stroke-width="2"/>
        </svg>`;
    }

    function updateAnalogHands(idPrefix = 'ra', d = new Date(), smooth = false) {
        const hr = document.getElementById(`${idPrefix}-hr`);
        const mn = document.getElementById(`${idPrefix}-min`);
        const sc = document.getElementById(`${idPrefix}-sec`);
        if (!hr && !mn && !sc) return;
        const ms = smooth ? d.getMilliseconds() / 1000 : 0;
        const s = d.getSeconds() + ms;
        const m = d.getMinutes() + s / 60;
        const h = (d.getHours() % 12) + m / 60;
        if (hr) hr.setAttribute('transform', `rotate(${(h * 30).toFixed(2)} 100 100)`);
        if (mn) mn.setAttribute('transform', `rotate(${(m * 6).toFixed(2)} 100 100)`);
        if (sc) sc.setAttribute('transform', `rotate(${(s * 6).toFixed(2)} 100 100)`);
        const dt = document.getElementById(`${idPrefix}-date`);
        if (dt) dt.textContent = d.getDate();
        const ss = document.getElementById(`${idPrefix}-subsec`);
        if (ss) ss.textContent = String(d.getSeconds()).padStart(2, '0');
    }

    /* ===== WORD CLOCK ===== */
    function formatWordClock(d = new Date()) {
        const ONES = ['Twelve','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'];
        let h = d.getHours() % 12 || 12;
        const m = d.getMinutes();
        const nextH = ONES[(h % 12) + 1];
        const curH = ONES[h];
        if (m < 3) return `${curH} o’clock`;
        if (m < 8) return `Five past ${curH}`;
        if (m < 13) return `Ten past ${curH}`;
        if (m < 18) return `Quarter past ${curH}`;
        if (m < 23) return `Twenty past ${curH}`;
        if (m < 28) return `Twenty-five past ${curH}`;
        if (m < 33) return `Half past ${curH}`;
        if (m < 38) return `Twenty-five to ${nextH}`;
        if (m < 43) return `Twenty to ${nextH}`;
        if (m < 48) return `Quarter to ${nextH}`;
        if (m < 53) return `Ten to ${nextH}`;
        if (m < 58) return `Five to ${nextH}`;
        return `Almost ${nextH}`;
    }

    /* ===== ISO WEEK NUMBER ===== */
    function getWeekNumber(d = new Date()) {
        const tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
        tmp.setUTCDate(tmp.getUTCDate() + 4 - (tmp.getUTCDay() || 7));
        const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
        return Math.ceil((((tmp - yearStart) / 86400000) + 1) / 7);
    }

    /* ===== CONFETTI CELEBRATION (LIGHTWEIGHT CSS) ===== */
    function burstConfetti() {
        const wrap = document.createElement('div');
        wrap.className = 'confetti-burst';
        const colors = ['#8B7CFF', '#FF8C66', '#2DD4A0', '#FBBF24', '#F472B6', '#38BDF8'];
        for (let i = 0; i < 28; i++) {
            const p = document.createElement('i');
            p.style.left = `${20 + Math.random() * 60}%`;
            p.style.background = colors[i % colors.length];
            p.style.setProperty('--dx', `${(Math.random() - 0.5) * 260}px`);
            p.style.setProperty('--rot', `${Math.random() * 540}deg`);
            p.style.animationDelay = `${Math.random() * 0.18}s`;
            wrap.appendChild(p);
        }
        document.body.appendChild(wrap);
        setTimeout(() => wrap.remove(), 1400);
    }

    /* ===== UI CLICK SOUND (reuses single AudioContext — zero leak/stall!) ===== */
    let _clickCtx = null;
    function playClickSound() {
        try {
            if (!_clickCtx) _clickCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (_clickCtx.state === 'suspended') _clickCtx.resume();
            const o = _clickCtx.createOscillator(), g = _clickCtx.createGain();
            o.frequency.value = 640; g.gain.setValueAtTime(0.035, _clickCtx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, _clickCtx.currentTime + 0.04);
            o.connect(g).connect(_clickCtx.destination); o.start(); o.stop(_clickCtx.currentTime + 0.045);
        } catch {}
    }

    /* ===== PRODUCTIVITY ADDON SCHEDULER ===== */
    let _addonTimer = null, _lastEyeMin = -1, _lastWaterMin = -1, _lastChimeHr = -1;
    function startAddonLoop(getPrefs, toast, playChime, applyThemeId) {
        if (_addonTimer) clearInterval(_addonTimer);
        _addonTimer = setInterval(() => {
            if (document.hidden) return;
            const p = getPrefs();
            const now = new Date();
            const totalMin = now.getHours() * 60 + now.getMinutes();

            // Hourly chime
            if (p.hourlyChime && now.getMinutes() === 0 && _lastChimeHr !== now.getHours()) {
                _lastChimeHr = now.getHours();
                playChime();
                toast(`🔔 ${now.getHours() % 12 || 12}:00 — Posture & breathe check!`);
            }
            // 20-20-20 Eye Care (configurable interval)
            const eyeInt = parseInt(p.eyeInt || 20, 10);
            if (p.eyeCare && totalMin > 0 && totalMin % eyeInt === 0 && now.getSeconds() === 0 && _lastEyeMin !== totalMin) {
                _lastEyeMin = totalMin;
                toast(`👀 Eye Care (${eyeInt}m): Look 20 ft away for 20 sec!`);
            }
            // Hydration Smart Nudge (configurable interval)
            const waterInt = parseInt(p.waterInt || 60, 10);
            if (p.waterNudge && totalMin > 0 && totalMin % waterInt === 0 && now.getSeconds() === 0 && _lastWaterMin !== totalMin) {
                _lastWaterMin = totalMin;
                toast('💧 Hydration nudge: Grab a sip of water!');
            }
            // Auto Night Theme Switch (configurable hour & target theme)
            if (p.autoNight && now.getSeconds() === 0) {
                const startH = parseInt(p.nightHour ?? 21, 10);
                const target = p.nightTheme || 'espresso';
                if ((now.getHours() >= startH || now.getHours() < 6) && p.theme !== target) {
                    applyThemeId(target);
                }
            }
            // Top micro progress bar
            const bar = document.getElementById('top-micro-bar');
            if (bar) {
                bar.classList.toggle('hidden', !p.topProgressBar);
                const pct = ((now.getHours() * 60 + now.getMinutes()) / 1440) * 100;
                const fill = bar.querySelector('i');
                if (fill) fill.style.width = `${pct.toFixed(1)}%`;
            }
        }, 1000);
    }

    /* ===== 5 NEW NEXT-LEVEL PRODUCTIVITY WIDGETS ===== */

    // 1. Time-Block Schedule
    function renderTimeblockWidget(body, acts) {
        const today = todayKey();
        let data = loadJSON(TIMEBLOCK_KEY, { date: today, blocks: [
            { label: 'Morning', time: '06–12', text: 'Deep work & hard tasks', done: false },
            { label: 'Afternoon', time: '12–18', text: 'Lectures & practice', done: false },
            { label: 'Evening', time: '18–23', text: 'Revision & planning', done: false }
        ]});
        if (data.date !== today) {
            data.date = today;
            data.blocks.forEach(b => b.done = false);
            saveJSON(TIMEBLOCK_KEY, data);
        }
        const hr = new Date().getHours();
        const curIdx = hr < 12 ? 0 : hr < 18 ? 1 : 2;
        acts.innerHTML = `<span class="badge">${data.blocks.filter(b=>b.done).length}/3</span>`;
        body.innerHTML = `<div class="tb-list">${data.blocks.map((b, i) => `
            <div class="tb-row ${i === curIdx ? 'now' : ''} ${b.done ? 'done' : ''}" data-i="${i}">
                <button class="todo-check">${b.done ? '✓' : ''}</button>
                <div class="tb-info">
                    <div class="tb-top"><strong>${esc(b.label)}</strong><span class="mono">${esc(b.time)}</span></div>
                    <input type="text" value="${esc(b.text)}" placeholder="Focus block…">
                </div>
            </div>`).join('')}</div>`;
        body.querySelectorAll('.tb-row').forEach(row => {
            const i = parseInt(row.dataset.i, 10);
            row.querySelector('.todo-check').onclick = () => { data.blocks[i].done = !data.blocks[i].done; saveJSON(TIMEBLOCK_KEY, data); renderTimeblockWidget(body, acts); };
            row.querySelector('input').oninput = e => { data.blocks[i].text = e.target.value; saveJSON(TIMEBLOCK_KEY, data); };
        });
    }

    // 2. Eisenhower Priority Matrix
    function renderEisenhowerWidget(body, acts) {
        const data = loadJSON(MATRIX_KEY, { q1: '', q2: '', q3: '', q4: '' });
        acts.innerHTML = `<button class="link-btn" id="w-ei-clr">Clear</button>`;
        acts.querySelector('#w-ei-clr').onclick = () => { saveJSON(MATRIX_KEY, { q1:'',q2:'',q3:'',q4:'' }); renderEisenhowerWidget(body, acts); };
        const quads = [
            ['q1', '🔥 Do Now', 'var(--bad)'],
            ['q2', '📅 Schedule', 'var(--accent)'],
            ['q3', '⚡ Quick', 'var(--warn)'],
            ['q4', '🧊 Later', 'var(--text-3)']
        ];
        body.innerHTML = `<div class="ei-grid">${quads.map(([k, lbl, col]) => `
            <div class="ei-cell" style="border-top:2px solid ${col}">
                <span>${lbl}</span>
                <textarea data-k="${k}" placeholder="Add…">${esc(data[k] || '')}</textarea>
            </div>`).join('')}</div>`;
        body.querySelectorAll('textarea').forEach(ta => {
            ta.oninput = () => { data[ta.dataset.k] = ta.value; saveJSON(MATRIX_KEY, data); };
        });
    }

    // 3. Revision Flashcards (Add & Flip!)
    function renderFlashcardsWidget(body, acts, openModal, closeModal, toast) {
        let deck = loadJSON(FLASH_KEY, {
            idx: 0, flipped: false,
            cards: [
                { q: 'Ohm’s Law?', a: 'V = I × R (Voltage = Current × Resistance)' },
                { q: 'Thevenin’s Theorem?', a: 'Any linear network reduces to Vth in series with Rth.' },
                { q: 'Pareto 80/20 Rule?', a: '80% of results come from 20% of high-leverage effort.' }
            ]
        });
        acts.innerHTML = `<button class="w-icon-btn" id="w-fc-add" title="Add Card">＋</button>`;
        acts.querySelector('#w-fc-add').onclick = () => {
            openModal('Add Flashcard', `
                <form class="stack-form" id="fc-form" autocomplete="off">
                    <input type="text" id="fc-q" placeholder="Question / Prompt" required maxlength="120">
                    <textarea id="fc-a" rows="3" placeholder="Answer / Formula" required maxlength="240"></textarea>
                    <button type="submit" class="btn-solid">Add to Deck</button>
                </form>`, b => {
                b.querySelector('#fc-form').onsubmit = e => {
                    e.preventDefault();
                    deck.cards.push({ q: b.querySelector('#fc-q').value.trim(), a: b.querySelector('#fc-a').value.trim() });
                    deck.idx = deck.cards.length - 1; deck.flipped = false;
                    saveJSON(FLASH_KEY, deck); closeModal();
                    renderFlashcardsWidget(body, acts, openModal, closeModal, toast);
                    toast('Card added 🗂️');
                };
            });
        };
        const cur = deck.cards[deck.idx % Math.max(1, deck.cards.length)] || { q: 'Add your first card!', a: 'Tap ＋ above.' };
        body.innerHTML = `
            <div class="fc-wrap">
                <button class="fc-card ${deck.flipped ? 'flipped' : ''}" id="fc-flip">
                    <span class="fc-tag">${deck.flipped ? 'ANSWER' : 'TAP TO FLIP'} • ${(deck.idx % deck.cards.length) + 1}/${deck.cards.length}</span>
                    <div class="fc-text">${esc(deck.flipped ? cur.a : cur.q)}</div>
                </button>
                <div class="fc-nav">
                    <button class="w-icon-btn" id="fc-prev">←</button>
                    <button class="w-icon-btn" id="fc-del" title="Remove card">🗑</button>
                    <button class="w-icon-btn" id="fc-next">→</button>
                </div>
            </div>`;
        body.querySelector('#fc-flip').onclick = () => { deck.flipped = !deck.flipped; saveJSON(FLASH_KEY, deck); renderFlashcardsWidget(body, acts, openModal, closeModal, toast); };
        body.querySelector('#fc-next').onclick = () => { deck.idx = (deck.idx + 1) % deck.cards.length; deck.flipped = false; saveJSON(FLASH_KEY, deck); renderFlashcardsWidget(body, acts, openModal, closeModal, toast); };
        body.querySelector('#fc-prev').onclick = () => { deck.idx = (deck.idx - 1 + deck.cards.length) % deck.cards.length; deck.flipped = false; saveJSON(FLASH_KEY, deck); renderFlashcardsWidget(body, acts, openModal, closeModal, toast); };
        body.querySelector('#fc-del').onclick = () => {
            if (deck.cards.length <= 1) return toast('Keep at least 1 card');
            deck.cards.splice(deck.idx, 1); deck.idx = 0; deck.flipped = false; saveJSON(FLASH_KEY, deck);
            renderFlashcardsWidget(body, acts, openModal, closeModal, toast);
        };
    }

    // 4. Desk Calculator
    function renderCalcWidget(body) {
        let expr = '';
        const draw = () => {
            body.querySelector('#calc-disp').textContent = expr || '0';
        };
        body.innerHTML = `
            <div class="calc-wrap">
                <div class="calc-disp mono" id="calc-disp">0</div>
                <div class="calc-grid">
                    ${['C','(',')','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','⌫','='].map(k =>
                        `<button class="calc-btn ${['÷','×','−','+','='].includes(k) ? 'op' : ''}" data-k="${k}">${k}</button>`).join('')}
                </div>
            </div>`;
        body.querySelectorAll('.calc-btn').forEach(btn => {
            btn.onclick = () => {
                const k = btn.dataset.k;
                if (k === 'C') expr = '';
                else if (k === '⌫') expr = expr.slice(0, -1);
                else if (k === '=') {
                    try {
                        const safe = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
                        if (!/^[0-9+\-*/().\s]+$/.test(safe)) throw new Error();
                        const res = Function(`"use strict"; return (${safe})`)();
                        expr = Number.isFinite(res) ? String(Math.round(res * 1e6) / 1e6) : 'Err';
                    } catch { expr = 'Err'; }
                } else {
                    if (expr === 'Err') expr = '';
                    expr += k;
                }
                draw();
            };
        });
    }

    // 5. Daily Mood & Energy Sparkline
    function renderEnergyWidget(body, acts) {
        const today = todayKey();
        const log = loadJSON(ENERGY_KEY, { days: {}, note: '' });
        const moods = [['😴', 1], ['😐', 2], ['🙂', 3], ['⚡', 4], ['🔥', 5]];
        const cur = log.days[today] || 0;
        acts.innerHTML = `<span class="badge">${cur ? `Lvl ${cur}/5` : 'Check in'}</span>`;
        const last7 = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(); d.setDate(d.getDate() - (6 - i));
            const k = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
            return { lbl: d.toLocaleDateString('en-IN', { weekday: 'narrow' }), v: log.days[k] || 0 };
        });
        body.innerHTML = `
            <div class="energy-wrap">
                <div class="energy-moods">${moods.map(([em, v]) => `<button class="em-btn ${cur===v?'active':''}" data-v="${v}">${em}</button>`).join('')}</div>
                <div class="energy-bars">${last7.map(x => `<div class="ebar"><i style="height:${Math.max(12, x.v * 20)}%"></i><span>${x.lbl}</span></div>`).join('')}</div>
            </div>`;
        body.querySelectorAll('.em-btn').forEach(b => {
            b.onclick = () => {
                log.days[today] = parseInt(b.dataset.v, 10);
                saveJSON(ENERGY_KEY, log);
                renderEnergyWidget(body, acts);
            };
        });
    }

    // 6. 7-Day Habit Streak Grid (4 custom daily habits)
    const HABITGRID_KEY = 'thrive_desk_habitgrid_v1';
    function renderHabitGridWidget(body, acts) {
        const defaultHabits = [
            { id: 'h1', name: 'Deep Study', log: {} },
            { id: 'h2', name: 'Workout',    log: {} },
            { id: 'h3', name: 'Read 20m',   log: {} },
            { id: 'h4', name: 'Revise',     log: {} }
        ];
        const data = loadJSON(HABITGRID_KEY, defaultHabits);
        const days = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(); d.setDate(d.getDate() - (6 - i));
            return { key: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`, lbl: d.toLocaleDateString('en-IN', { weekday: 'narrow' }) };
        });
        const todayDone = data.filter(h => h.log[days[6].key]).length;
        acts.innerHTML = `<span class="badge">${todayDone}/${data.length} today</span>`;
        body.innerHTML = `
            <div class="hg-wrap">
                <div class="hg-head"><span></span>${days.map(d => `<span>${d.lbl}</span>`).join('')}</div>
                ${data.map((h, hi) => `
                    <div class="hg-row">
                        <input class="hg-name" value="${esc(h.name)}" data-hi="${hi}" maxlength="14">
                        ${days.map(d => `<button class="hg-dot ${h.log[d.key] ? 'on' : ''}" data-hi="${hi}" data-dk="${d.key}" title="${esc(d.key)}"></button>`).join('')}
                    </div>`).join('')}
            </div>`;
        body.querySelectorAll('.hg-name').forEach(inp => {
            inp.onchange = () => { data[parseInt(inp.dataset.hi, 10)].name = inp.value.trim() || 'Habit'; saveJSON(HABITGRID_KEY, data); };
        });
        body.querySelectorAll('.hg-dot').forEach(btn => {
            btn.onclick = () => {
                const h = data[parseInt(btn.dataset.hi, 10)];
                h.log[btn.dataset.dk] = !h.log[btn.dataset.dk];
                saveJSON(HABITGRID_KEY, data);
                renderHabitGridWidget(body, acts);
            };
        });
    }

    // 7. Focus Scratchpad with Word Count & Copy
    const SCRATCH_KEY = 'thrive_desk_scratch_v1';
    function renderScratchpadWidget(body, acts, toast) {
        const text = localStorage.getItem(SCRATCH_KEY) || '';
        acts.innerHTML = `<button class="link-btn" id="sc-copy">Copy</button><button class="link-btn" id="sc-clr">Clear</button>`;
        const countWords = t => t.trim() ? t.trim().split(/\s+/).length : 0;
        body.innerHTML = `<textarea class="sticky-textarea" placeholder="Brain dump, essay draft, or quick notes…">${esc(text)}</textarea><div class="sc-meta mono"><span id="sc-wc">${countWords(text)} words</span><span id="sc-cc">${text.length} chars</span></div>`;
        const ta = body.querySelector('textarea');
        ta.oninput = () => {
            localStorage.setItem(SCRATCH_KEY, ta.value);
            body.querySelector('#sc-wc').textContent = `${countWords(ta.value)} words`;
            body.querySelector('#sc-cc').textContent = `${ta.value.length} chars`;
        };
        acts.querySelector('#sc-copy').onclick = () => { navigator.clipboard?.writeText(ta.value); toast?.('Copied scratchpad ⧉'); };
        acts.querySelector('#sc-clr').onclick = () => { ta.value = ''; localStorage.setItem(SCRATCH_KEY, ''); body.querySelector('#sc-wc').textContent = '0 words'; body.querySelector('#sc-cc').textContent = '0 chars'; };
    }

    // 8. Instant Unit Converter
    function renderConverterWidget(body) {
        const UNITS = [
            { id: 'km_mi',  lbl: 'km → mi',   fn: v => v * 0.621371 },
            { id: 'c_f',    lbl: '°C → °F',   fn: v => v * 9 / 5 + 32 },
            { id: 'kg_lb',  lbl: 'kg → lb',   fn: v => v * 2.20462 },
            { id: 'm_ft',   lbl: 'm → ft',    fn: v => v * 3.28084 },
            { id: 'min_hr', lbl: 'min → hr',  fn: v => v / 60 },
            { id: 'inr_usd',lbl: '₹ → $ (~)', fn: v => v / 84 }
        ];
        body.innerHTML = `
            <div class="cv-wrap">
                <select id="cv-mode" class="compact-select">${UNITS.map(u => `<option value="${u.id}">${u.lbl}</option>`).join('')}</select>
                <input type="number" id="cv-in" class="drawer-input mono" value="10" placeholder="Value">
                <div class="cv-out mono" id="cv-out">6.21</div>
            </div>`;
        const calc = () => {
            const u = UNITS.find(x => x.id === body.querySelector('#cv-mode').value) || UNITS[0];
            const v = parseFloat(body.querySelector('#cv-in').value);
            body.querySelector('#cv-out').textContent = Number.isFinite(v) ? (Math.round(u.fn(v) * 100) / 100) : '—';
        };
        body.querySelector('#cv-mode').onchange = calc;
        body.querySelector('#cv-in').oninput = calc;
        calc();
    }

    // 9. 3 Daily Wins & Gratitude Anchor
    const WINS_KEY = 'thrive_desk_wins_v1';
    function renderDailyWinsWidget(body, acts) {
        const today = todayKey();
        let data = loadJSON(WINS_KEY, { date: today, wins: ['', '', ''] });
        if (data.date !== today) { data = { date: today, wins: ['', '', ''] }; saveJSON(WINS_KEY, data); }
        const filled = data.wins.filter(w => w.trim()).length;
        acts.innerHTML = `<span class="badge">${filled}/3 wins</span>`;
        body.innerHTML = `<div class="wins-list">${data.wins.map((w, i) => `
            <div class="win-row"><span>${i + 1}.</span><input type="text" data-wi="${i}" value="${esc(w)}" placeholder="Win #${i + 1} today…" maxlength="60"></div>`).join('')}</div>`;
        body.querySelectorAll('input').forEach(inp => {
            inp.oninput = () => {
                data.wins[parseInt(inp.dataset.wi, 10)] = inp.value;
                saveJSON(WINS_KEY, data);
                acts.innerHTML = `<span class="badge">${data.wins.filter(w => w.trim()).length}/3 wins</span>`;
            };
        });
    }

    // 10. Typing / Focus Warmup Sprint (WPM)
    const WPM_KEY = 'thrive_desk_wpm_best_v1';
    function renderTypingPacerWidget(body, acts) {
        const SENTENCES = [
            'Small daily actions compound into extraordinary results.',
            'Clarity and consistency beat intensity every single day.',
            'Guard your attention like your most valuable resource.',
            'Finish the one task that makes everything else easier.'
        ];
        const target = SENTENCES[Math.floor(Math.random() * SENTENCES.length)];
        const best = parseInt(localStorage.getItem(WPM_KEY) || '0', 10);
        acts.innerHTML = `<span class="badge">Best ${best || '—'} WPM</span>`;
        body.innerHTML = `
            <div class="tp-wrap">
                <p class="tp-prompt">${esc(target)}</p>
                <input type="text" class="drawer-input" id="tp-in" placeholder="Type above to measure WPM…" autocomplete="off">
                <div class="tp-foot"><span id="tp-stat" class="mono">Ready</span><button class="link-btn" id="tp-new">New line</button></div>
            </div>`;
        let startTs = 0;
        const inp = body.querySelector('#tp-in'), stat = body.querySelector('#tp-stat');
        inp.oninput = () => {
            if (!startTs) startTs = performance.now();
            if (inp.value === target) {
                const mins = Math.max(0.05, (performance.now() - startTs) / 60000);
                const wpm = Math.round(target.split(' ').length / mins);
                stat.textContent = `✓ ${wpm} WPM!`;
                if (wpm > best) { localStorage.setItem(WPM_KEY, String(wpm)); acts.innerHTML = `<span class="badge">Best ${wpm} WPM</span>`; }
            } else {
                const ok = target.startsWith(inp.value);
                stat.textContent = ok ? `${Math.round((inp.value.length / target.length) * 100)}%` : 'Fix typo…';
                stat.style.color = ok ? 'var(--good)' : 'var(--bad)';
            }
        };
        body.querySelector('#tp-new').onclick = () => renderTypingPacerWidget(body, acts);
    }

    // 11. 7-Day Mini Week Focus Board
    const WEEK_KEY = 'thrive_desk_weekplan_v1';
    function renderWeekPlanWidget(body, acts) {
        const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
        const data = loadJSON(WEEK_KEY, {});
        const todayIdx = (new Date().getDay() + 6) % 7;
        acts.innerHTML = `<span class="badge">${DAYS[todayIdx]}</span>`;
        body.innerHTML = `<div class="wp-list">${DAYS.map((d, i) => `
            <div class="wp-row ${i === todayIdx ? 'today' : ''}">
                <strong>${d}</strong>
                <input type="text" data-d="${d}" value="${esc(data[d] || '')}" placeholder="Main focus…">
            </div>`).join('')}</div>`;
        body.querySelectorAll('input').forEach(inp => {
            inp.oninput = () => { data[inp.dataset.d] = inp.value; saveJSON(WEEK_KEY, data); };
        });
    }

    // 12. Cheat Sheet / Reference Switcher (GATE / Shortcuts / Focus Rules)
    function renderCheatSheetWidget(body, acts) {
        const DECKS = [
            { name: 'Shortcuts', items: [['Ctrl+K','Command Palette'],['◷','Cycle Clock'],['◐','Tint Card'],['◎','Zen Focus']] },
            { name: 'EE Quick',  items: [['P = V×I','Power Law'],['V = I×R','Ohm Law'],['τ = R×C','Time Const'],['ω = 2πf','Ang Freq']] },
            { name: 'Rules',     items: [['MIT First','Win morning'],['20-20-20','Rest eyes'],['No Tabs','Single-task'],['3 Wins','Close day']] }
        ];
        let idx = parseInt(localStorage.getItem('thrive_desk_cs_idx') || '0', 10) % DECKS.length;
        const draw = () => {
            const dk = DECKS[idx];
            acts.innerHTML = `<button class="link-btn" id="cs-next">${dk.name} ↻</button>`;
            body.innerHTML = `<div class="cs-grid">${dk.items.map(([k, v]) => `<div class="cs-item"><strong>${esc(k)}</strong><small>${esc(v)}</small></div>`).join('')}</div>`;
            acts.querySelector('#cs-next').onclick = () => { idx = (idx + 1) % DECKS.length; localStorage.setItem('thrive_desk_cs_idx', String(idx)); draw(); };
        };
        draw();
    }

    // 13. Live Wake-to-Sleep Rhythm Gauge
    function renderRhythmGaugeWidget(body, acts, getPrefs) {
        const p = getPrefs ? getPrefs() : { wakeHr: 6, sleepHr: 23 };
        const now = new Date();
        const wakeM = (parseInt(p.wakeHr ?? 6, 10)) * 60;
        const sleepM = (parseInt(p.sleepHr ?? 23, 10)) * 60;
        const curM = now.getHours() * 60 + now.getMinutes();
        const leftM = Math.max(0, sleepM - curM);
        const pct = Math.max(0, Math.min(100, Math.round(((curM - wakeM) / Math.max(60, sleepM - wakeM)) * 100)));
        const hrLeft = Math.floor(leftM / 60), minLeft = leftM % 60;
        const nextHrMin = 60 - now.getMinutes();
        acts.innerHTML = `<span class="badge">${pct}% awake</span>`;
        body.innerHTML = `
            <div class="rg-wrap">
                <div class="rg-track"><i style="width:${pct}%"></i><span class="rg-dot" style="left:${pct}%"></span></div>
                <div class="rg-labels mono"><span>${p.wakeHr ?? 6}:00</span><span>${p.sleepHr ?? 23}:00</span></div>
                <div class="rg-stats">
                    <div><strong class="mono">${leftM > 0 ? `${hrLeft}h ${minLeft}m` : 'Rest'}</strong><small>Until Sleep</small></div>
                    <div><strong class="mono">${nextHrMin}m</strong><small>Next Hour</small></div>
                </div>
            </div>`;
    }

    return {
        EXTRA_THEMES, FONT_PACKS, ANALOG_SKINS,
        buildAnalogSVG, updateAnalogHands, formatWordClock, getWeekNumber,
        burstConfetti, playClickSound, startAddonLoop,
        renderTimeblockWidget, renderEisenhowerWidget, renderFlashcardsWidget,
        renderCalcWidget, renderEnergyWidget,
        renderHabitGridWidget, renderScratchpadWidget, renderConverterWidget, renderDailyWinsWidget,
        renderTypingPacerWidget, renderWeekPlanWidget, renderCheatSheetWidget, renderRhythmGaugeWidget
    };
})();
