/* =====================================================================
   THRIVE DESK — Mind Games Arcade (js/tablet_games.js)
   5 touch-friendly brain games with persistent high scores, XP & streak
   ===================================================================== */

const TabletGames = (() => {
    const STORAGE_KEY = 'thrive_desk_games_stats_v1';

    const CATALOG = [
        { id: 'stroop',   emoji: '⚡', name: 'Stroop Focus',   tag: 'Focus',    cat: 'focus',    desc: 'Tap the ink color — ignore what the word says. Trains executive focus under time pressure.' },
        { id: 'matrix',   emoji: '🧠', name: 'Memory Matrix',  tag: 'Memory',   cat: 'memory',   desc: 'Memorize the glowing tiles and recreate the pattern as the grid grows larger.' },
        { id: 'chimp',    emoji: '🐒', name: 'Chimp Test',     tag: 'Memory',   cat: 'memory',   desc: 'Numbers flash briefly, then hide. Tap them from 1 upward to test peak working memory.' },
        { id: 'pairs',    emoji: '🃏', name: 'Pair Match',     tag: 'Memory',   cat: 'memory',   desc: 'Flip and match all 8 icon pairs in the fewest moves and fastest time.' },
        { id: 'sequence', emoji: '🎵', name: 'Simon Sequence', tag: 'Memory',   cat: 'memory',   desc: 'Watch & hear the glowing pad pattern, then repeat it as each round gets longer.' },
        { id: 'g2048',    emoji: '🔢', name: '2048 Classic',   tag: 'Logic',    cat: 'logic',    desc: 'Swipe or tap arrows to merge matching numbers and chase the legendary 2048 tile.' },
        { id: 'pattern',  emoji: '🧩', name: 'Number Logic',   tag: 'Logic',    cat: 'logic',    desc: 'Crack arithmetic, geometric, square & Fibonacci sequences in a 60-second IQ sprint.' },
        { id: 'sudoku',   emoji: '📐', name: 'Mini Sudoku',    tag: 'Logic',    cat: 'logic',    desc: 'Crisp 6×6 Sudoku ideal for a focused 3-minute desk reset with conflict highlight.' },
        { id: 'schulte',  emoji: '🎯', name: 'Schulte Table',  tag: 'Speed',    cat: 'speed',    desc: 'Tap numbers from 1 to 25 in order as fast as possible to widen peripheral vision.' },
        { id: 'reaction', emoji: '🟢', name: 'Reaction Test',  tag: 'Speed',    cat: 'speed',    desc: 'Tap the instant the screen turns green. 5 rounds measured to the millisecond.' },
        { id: 'math',     emoji: '➗', name: 'Math Sprint',    tag: 'Speed',    cat: 'speed',    desc: '60-second rapid arithmetic blitz with adaptive difficulty and streak multipliers.' },
        { id: 'scramble', emoji: '🔤', name: 'Word Scramble',  tag: 'Language', cat: 'language', desc: 'Unscramble sharp productivity, science, and everyday words before the clock hits zero.' },
        { id: 'chain',    emoji: '⛓️', name: 'Mental Chain',   tag: 'Memory',   cat: 'memory',   desc: 'Hold a running total in your head across chained +, −, × steps then pick the answer.' },
        { id: 'oddone',   emoji: '🔍', name: 'Odd One Out',    tag: 'Focus',    cat: 'focus',    desc: 'Spot the slightly different shade tile in an expanding grid before time runs out.' },
        { id: 'direction',emoji: '🧭', name: 'Direction Dash', tag: 'Focus',    cat: 'focus',    desc: 'Tap the direction of the CENTER arrow while ignoring distracting flankers.' },
        { id: 'vowel',    emoji: '📝', name: 'Missing Vowel',  tag: 'Language', cat: 'language', desc: 'Complete the word by picking the missing vowels in a rapid-fire recall sprint.' },
        { id: 'timerfeel',emoji: '⏱️', name: 'Internal Clock', tag: 'Speed',    cat: 'speed',    desc: 'Stop the hidden timer as close to the target seconds as possible.' },
        { id: 'colormatch',emoji:'🎨', name: 'Quick Match',    tag: 'Speed',    cat: 'speed',    desc: 'Decide FAST if the two symbol cards match or differ — pure processing speed.' }
    ];

    const RANKS = [
        { min: 0,    name: 'Starter' },
        { min: 100,  name: 'Thinker' },
        { min: 300,  name: 'Tactician' },
        { min: 650,  name: 'Architect' },
        { min: 1200, name: 'Mastermind' },
        { min: 2000, name: 'Grandmaster' }
    ];

    let _cleanup = null;
    let _activeGame = null;
    let _activeCat = 'all';
    let _stats = loadStats();
    let _toneCtx = null;

    function playTone(freq = 440, dur = 0.14) {
        try {
            if (!_toneCtx) _toneCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (_toneCtx.state === 'suspended') _toneCtx.resume();
            const o = _toneCtx.createOscillator(), g = _toneCtx.createGain();
            o.type = 'sine'; o.frequency.value = freq;
            g.gain.setValueAtTime(0.08, _toneCtx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, _toneCtx.currentTime + dur);
            o.connect(g).connect(_toneCtx.destination); o.start(); o.stop(_toneCtx.currentTime + dur + 0.02);
        } catch {}
    }

    function getRank(xp) {
        let cur = RANKS[0], next = RANKS[1];
        for (let i = 0; i < RANKS.length; i++) {
            if (xp >= RANKS[i].min) { cur = RANKS[i]; next = RANKS[i + 1] || null; }
        }
        const pct = next ? Math.min(100, Math.round(((xp - cur.min) / (next.min - cur.min)) * 100)) : 100;
        return { name: cur.name, pct, nextMin: next ? next.min : null };
    }

    function todayKey() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function loadStats() {
        try {
            const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
            return {
                xp: raw.xp || 0,
                streak: raw.streak || 0,
                lastPlayDate: raw.lastPlayDate || null,
                daily: raw.daily || {},
                best: raw.best || { stroop: 0, matrix: 0, g2048: 0, schulte: null, math: 0 }
            };
        } catch {
            return { xp: 0, streak: 0, lastPlayDate: null, daily: {}, best: { stroop: 0, matrix: 0, g2048: 0, schulte: null, math: 0 } };
        }
    }

    function saveStats() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(_stats)); } catch {}
    }

    function recordPlay(gameId, xpGain, score, lowerIsBetter = false) {
        const today = todayKey();
        _stats.xp += xpGain;
        _stats.daily[today] = (_stats.daily[today] || 0) + 1;

        if (_stats.lastPlayDate !== today) {
            const y = new Date(); y.setDate(y.getDate() - 1);
            const yKey = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
            _stats.streak = _stats.lastPlayDate === yKey ? _stats.streak + 1 : 1;
            _stats.lastPlayDate = today;
        }

        const prev = _stats.best[gameId];
        let isBest = false;
        if (lowerIsBetter) {
            if (prev === null || prev === undefined || score < prev) { _stats.best[gameId] = score; isBest = true; }
        } else {
            if (score > (prev || 0)) { _stats.best[gameId] = score; isBest = true; }
        }

        saveStats();
        renderHeaderStats();
        if (window.ThriveDesk && window.ThriveDesk.refreshGameWidget) window.ThriveDesk.refreshGameWidget();
        return isBest;
    }

    function getSummary() {
        const today = todayKey();
        return {
            todayCount: _stats.daily[today] || 0,
            xp: _stats.xp || 0,
            streak: _stats.streak || 0,
            best: _stats.best
        };
    }

    function formatBest(id) {
        const b = _stats.best[id];
        if (!b && b !== 0) return '—';
        if (id === 'schulte') return `${Number(b).toFixed(1)}s`;
        if (id === 'reaction') return `${Math.round(b)}ms`;
        if (id === 'timerfeel') return `±${Math.round(b)}ms`;
        if (id === 'pairs' || id === 'sudoku') return `${b} moves`;
        if (id === 'matrix' || id === 'sequence' || id === 'chimp' || id === 'oddone') return `Lvl ${b}`;
        return `${b}`;
    }

    function renderHeaderStats() {
        const s = getSummary();
        const r = getRank(s.xp);
        const c = document.getElementById('games-today-count');
        const x = document.getElementById('games-total-xp');
        const st = document.getElementById('games-best-streak');
        const rk = document.getElementById('games-rank-label');
        if (c) c.textContent = s.todayCount;
        if (x) x.textContent = s.xp;
        if (st) st.textContent = s.streak;
        if (rk) rk.textContent = `${r.name} • ${r.pct}%`;
    }

    function renderLobby() {
        renderHeaderStats();
        const lobby = document.getElementById('games-lobby');
        if (!lobby) return;

        // Category filter bar above lobby (created once)
        let filterBar = document.getElementById('games-filter-bar');
        if (!filterBar) {
            filterBar = document.createElement('div');
            filterBar.id = 'games-filter-bar';
            filterBar.className = 'games-filter-bar';
            lobby.parentNode.insertBefore(filterBar, lobby);
        }
        const cats = [['all',`All (${CATALOG.length})`],['memory','Memory'],['logic','Logic'],['speed','Speed'],['focus','Focus'],['language','Language']];
        filterBar.innerHTML = cats.map(([id, lbl]) => `<button class="qcat-btn ${_activeCat === id ? 'active' : ''}" data-gc="${id}">${lbl}</button>`).join('') +
            `<button class="chip-btn primary-chip" id="btn-random-game" style="margin-left:auto">🎲 Random Game</button>`;
        filterBar.querySelectorAll('[data-gc]').forEach(b => b.onclick = () => { _activeCat = b.dataset.gc; renderLobby(); });
        filterBar.querySelector('#btn-random-game').onclick = () => {
            const pick = CATALOG[Math.floor(Math.random() * CATALOG.length)];
            launch(pick.id);
        };
        filterBar.classList.remove('hidden');

        lobby.innerHTML = '';
        const list = _activeCat === 'all' ? CATALOG : CATALOG.filter(g => g.cat === _activeCat);
        list.forEach(g => {
            const card = document.createElement('div');
            card.className = 'game-card';
            card.innerHTML = `
                <div class="game-card-top">
                    <span class="game-card-em">${g.emoji}</span>
                    <span class="badge">${g.tag}</span>
                </div>
                <h3>${g.name}</h3>
                <p>${g.desc}</p>
                <div class="game-card-foot">
                    <span>Best: <strong class="mono">${formatBest(g.id)}</strong></span>
                    <span>Play →</span>
                </div>
            `;
            card.addEventListener('click', () => launch(g.id));
            lobby.appendChild(card);
        });
    }

    function setStageStats(chips) {
        const el = document.getElementById('active-game-stats');
        if (!el) return;
        el.innerHTML = chips.map(c => `<span class="gstat-chip">${c}</span>`).join('');
    }

    function exitGame() {
        if (_cleanup) { _cleanup(); _cleanup = null; }
        _activeGame = null;
        document.getElementById('games-stage').classList.add('hidden');
        document.getElementById('games-lobby').classList.remove('hidden');
        renderLobby();
    }

    function launch(gameId) {
        const g = CATALOG.find(x => x.id === gameId);
        if (!g) return;
        if (_cleanup) { _cleanup(); _cleanup = null; }
        _activeGame = gameId;

        document.getElementById('games-lobby').classList.add('hidden');
        document.getElementById('games-filter-bar')?.classList.add('hidden');
        document.getElementById('games-stage').classList.remove('hidden');
        document.getElementById('active-game-emoji').textContent = g.emoji;
        document.getElementById('active-game-name').textContent = g.name;
        const body = document.getElementById('active-game-body');
        body.innerHTML = '';

        switch (gameId) {
            case 'stroop':   _cleanup = runStroop(body); break;
            case 'matrix':   _cleanup = runMatrix(body); break;
            case 'g2048':    _cleanup = run2048(body); break;
            case 'schulte':  _cleanup = runSchulte(body); break;
            case 'math':     _cleanup = runMath(body); break;
            case 'reaction': _cleanup = runReaction(body); break;
            case 'sequence': _cleanup = runSequence(body); break;
            case 'pattern':  _cleanup = runPattern(body); break;
            case 'pairs':    _cleanup = runPairs(body); break;
            case 'scramble': _cleanup = runScramble(body); break;
            case 'chimp':      _cleanup = runChimp(body); break;
            case 'sudoku':     _cleanup = runSudoku(body); break;
            case 'chain':      _cleanup = runChain(body); break;
            case 'oddone':     _cleanup = runOddOne(body); break;
            case 'direction':  _cleanup = runDirection(body); break;
            case 'vowel':      _cleanup = runVowel(body); break;
            case 'timerfeel':  _cleanup = runTimerFeel(body); break;
            case 'colormatch': _cleanup = runQuickMatch(body); break;
        }
    }

    /* ================= 1. STROOP FOCUS ================= */
    function runStroop(body) {
        const COLORS = [
            { name: 'RED',    hex: '#EF4444' },
            { name: 'BLUE',   hex: '#3B82F6' },
            { name: 'GREEN',  hex: '#10B981' },
            { name: 'AMBER',  hex: '#F59E0B' },
            { name: 'PURPLE', hex: '#A855F7' },
            { name: 'PINK',   hex: '#EC4899' }
        ];
        let score = 0, streak = 0, timeLeft = 45, correctColor = null, timer = null, hits = 0, total = 0;

        function start() {
            score = 0; streak = 0; timeLeft = 45; hits = 0; total = 0;
            body.innerHTML = `
                <div style="font-size:0.86rem;color:var(--text-2)">Tap the <strong>INK COLOR</strong>, ignore the word!</div>
                <div id="st-word" class="stroop-word">READY</div>
                <div id="st-choices" class="stroop-choices"></div>
                <div id="st-feedback" style="min-height:22px;font-weight:700;font-size:0.9rem;"></div>
            `;
            next();
            timer = setInterval(() => {
                timeLeft--;
                updateHud();
                if (timeLeft <= 0) finish();
            }, 1000);
            updateHud();
        }

        function updateHud() {
            setStageStats([`⏱ ${timeLeft}s`, `Score ${score}`, `🔥 x${streak}`]);
        }

        function next() {
            const word = COLORS[Math.floor(Math.random() * COLORS.length)];
            let ink = COLORS[Math.floor(Math.random() * COLORS.length)];
            if (Math.random() < 0.78) {
                while (ink.name === word.name) ink = COLORS[Math.floor(Math.random() * COLORS.length)];
            }
            correctColor = ink;

            const wordEl = document.getElementById('st-word');
            wordEl.textContent = word.name;
            wordEl.style.color = ink.hex;

            const opts = [ink];
            while (opts.length < 4) {
                const c = COLORS[Math.floor(Math.random() * COLORS.length)];
                if (!opts.some(o => o.name === c.name)) opts.push(c);
            }
            opts.sort(() => Math.random() - 0.5);

            const wrap = document.getElementById('st-choices');
            wrap.innerHTML = '';
            opts.forEach(o => {
                const btn = document.createElement('button');
                btn.className = 'stroop-btn';
                btn.textContent = o.name;
                btn.addEventListener('click', () => pick(o));
                wrap.appendChild(btn);
            });
        }

        function pick(opt) {
            if (timeLeft <= 0) return;
            total++;
            const fb = document.getElementById('st-feedback');
            if (opt.name === correctColor.name) {
                hits++; streak++;
                score += 10 + Math.min(streak * 2, 20);
                fb.textContent = streak >= 3 ? `✓ Nice! +${10 + Math.min(streak * 2, 20)} (x${streak})` : '✓ Correct!';
                fb.style.color = 'var(--good)';
            } else {
                streak = 0;
                score = Math.max(0, score - 5);
                fb.textContent = `✕ Ink was ${correctColor.name}`;
                fb.style.color = 'var(--bad)';
            }
            updateHud();
            next();
        }

        function finish() {
            clearInterval(timer); timer = null;
            const acc = total ? Math.round((hits / total) * 100) : 0;
            const isBest = recordPlay('stroop', Math.max(15, Math.round(score / 4)), score);
            body.innerHTML = `
                <div style="font-size:3rem">${isBest ? '🏆' : '⚡'}</div>
                <h3>${isBest ? 'New High Score!' : 'Round Complete'}</h3>
                <div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">${score} pts</div>
                <p style="color:var(--text-2)">Accuracy: <strong>${acc}%</strong> (${hits}/${total}) • Best: <strong>${formatBest('stroop')}</strong></p>
                <button class="btn-solid" id="st-retry">Play Again</button>
            `;
            document.getElementById('st-retry').addEventListener('click', start);
        }

        start();
        return () => { if (timer) clearInterval(timer); };
    }

    /* ================= 2. MEMORY MATRIX ================= */
    function runMatrix(body) {
        let level = 1, lives = 3, gridN = 3, targets = new Set(), picked = new Set(), locked = true, timeoutIds = [];

        function clearTimers() { timeoutIds.forEach(clearTimeout); timeoutIds = []; }

        function start() {
            level = 1; lives = 3;
            nextRound();
        }

        function updateHud() {
            setStageStats([`Lvl ${level}`, `❤️ ${'●'.repeat(lives)}${'○'.repeat(3 - lives)}`, `Best Lvl ${_stats.best.matrix || 0}`]);
        }

        function nextRound() {
            clearTimers();
            gridN = level <= 2 ? 3 : level <= 5 ? 4 : level <= 8 ? 5 : 6;
            const count = Math.min(2 + level, Math.floor(gridN * gridN * 0.55));
            targets = new Set();
            picked = new Set();
            while (targets.size < count) targets.add(Math.floor(Math.random() * gridN * gridN));
            locked = true;
            updateHud();

            body.innerHTML = `
                <div id="mx-msg" style="font-weight:600;color:var(--accent)">Memorize ${count} glowing tiles…</div>
                <div id="mx-grid" class="matrix-grid" style="grid-template-columns:repeat(${gridN}, 1fr)"></div>
            `;
            const grid = document.getElementById('mx-grid');
            const size = gridN >= 6 ? 48 : gridN === 5 ? 56 : 68;
            for (let i = 0; i < gridN * gridN; i++) {
                const cell = document.createElement('button');
                cell.className = 'matrix-cell' + (targets.has(i) ? ' lit' : '');
                cell.style.width = `${size}px`;
                cell.style.height = `${size}px`;
                cell.dataset.idx = i;
                cell.addEventListener('click', () => handleTap(i, cell));
                grid.appendChild(cell);
            }

            const revealMs = Math.max(850, 1800 - level * 70);
            timeoutIds.push(setTimeout(() => {
                grid.querySelectorAll('.matrix-cell').forEach(c => c.classList.remove('lit'));
                const msg = document.getElementById('mx-msg');
                if (msg) { msg.textContent = `Tap all ${targets.size} tiles!`; msg.style.color = 'var(--text-2)'; }
                locked = false;
            }, revealMs));
        }

        function handleTap(idx, cell) {
            if (locked || picked.has(idx)) return;
            picked.add(idx);
            if (targets.has(idx)) {
                cell.classList.add('ok');
                const hits = [...picked].filter(p => targets.has(p)).length;
                if (hits === targets.size) {
                    locked = true;
                    document.getElementById('mx-msg').textContent = '✓ Spot on! Next level…';
                    level++;
                    timeoutIds.push(setTimeout(nextRound, 650));
                }
            } else {
                cell.classList.add('bad');
                lives--;
                locked = true;
                updateHud();
                // Reveal missed tiles
                document.querySelectorAll('#mx-grid .matrix-cell').forEach((c, i) => {
                    if (targets.has(i) && !picked.has(i)) c.classList.add('lit');
                });
                if (lives <= 0) {
                    timeoutIds.push(setTimeout(gameOver, 750));
                } else {
                    document.getElementById('mx-msg').textContent = 'Missed one — try again!';
                    timeoutIds.push(setTimeout(nextRound, 950));
                }
            }
        }

        function gameOver() {
            const reached = Math.max(1, level - 1);
            const isBest = recordPlay('matrix', reached * 10, reached);
            body.innerHTML = `
                <div style="font-size:3rem">${isBest ? '🏆' : '🧠'}</div>
                <h3>${isBest ? 'New Memory Record!' : 'Game Over'}</h3>
                <div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">Level ${reached}</div>
                <p style="color:var(--text-2)">Personal Best: <strong>Level ${_stats.best.matrix}</strong></p>
                <button class="btn-solid" id="mx-retry">Play Again</button>
            `;
            document.getElementById('mx-retry').addEventListener('click', start);
        }

        start();
        return clearTimers;
    }

    /* ================= 3. 2048 CLASSIC ================= */
    function run2048(body) {
        const TILE_COLORS = {
            2:    ['#334155', '#F8FAFC'],
            4:    ['#475569', '#F8FAFC'],
            8:    ['#EA580C', '#FFFFFF'],
            16:   ['#F97316', '#FFFFFF'],
            32:   ['#EF4444', '#FFFFFF'],
            64:   ['#DC2626', '#FFFFFF'],
            128:  ['#EAB308', '#0F172A'],
            256:  ['#FACC15', '#0F172A'],
            512:  ['#10B981', '#FFFFFF'],
            1024: ['#06B6D4', '#FFFFFF'],
            2048: ['#8B5CF6', '#FFFFFF']
        };

        let board = [], score = 0, prevBoard = null, prevScore = 0, touchStart = null, savedOnce = false;

        function emptyBoard() { return Array.from({ length: 4 }, () => [0, 0, 0, 0]); }
        function clone(b) { return b.map(r => r.slice()); }

        function addTile() {
            const empties = [];
            for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (board[r][c] === 0) empties.push([r, c]);
            if (!empties.length) return;
            const [r, c] = empties[Math.floor(Math.random() * empties.length)];
            board[r][c] = Math.random() < 0.9 ? 2 : 4;
        }

        function slideRow(row) {
            const arr = row.filter(v => v !== 0);
            let gain = 0;
            for (let i = 0; i < arr.length - 1; i++) {
                if (arr[i] === arr[i + 1]) {
                    arr[i] *= 2;
                    gain += arr[i];
                    arr.splice(i + 1, 1);
                }
            }
            while (arr.length < 4) arr.push(0);
            return { row: arr, gain };
        }

        function move(dir) {
            const snap = clone(board);
            const snapScore = score;
            let moved = false;

            const rotateCW = m => m[0].map((_, c) => m.map(r => r[c]).reverse());
            const rotCount = dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3;
            let work = clone(board);
            for (let i = 0; i < rotCount; i++) work = rotateCW(work);

            for (let r = 0; r < 4; r++) {
                const res = slideRow(work[r]);
                if (res.row.join(',') !== work[r].join(',')) moved = true;
                work[r] = res.row;
                score += res.gain;
            }

            for (let i = 0; i < (4 - rotCount) % 4; i++) work = rotateCW(work);
            if (!moved) return;

            prevBoard = snap; prevScore = snapScore;
            board = work;
            addTile();
            if (score > (_stats.best.g2048 || 0)) { _stats.best.g2048 = score; saveStats(); }
            draw();
            if (isGameOver()) {
                if (!savedOnce) {
                    savedOnce = true;
                    recordPlay('g2048', Math.max(15, Math.round(score / 40)), score);
                }
                const status = document.getElementById('g2-status');
                if (status) status.textContent = 'No moves left — tap Restart!';
            }
        }

        function isGameOver() {
            for (let r = 0; r < 4; r++) {
                for (let c = 0; c < 4; c++) {
                    if (board[r][c] === 0) return false;
                    if (c < 3 && board[r][c] === board[r][c + 1]) return false;
                    if (r < 3 && board[r][c] === board[r + 1][c]) return false;
                }
            }
            return true;
        }

        function draw() {
            setStageStats([`Score ${score}`, `Best ${_stats.best.g2048 || 0}`]);
            const grid = document.getElementById('g2-board');
            if (!grid) return;
            grid.innerHTML = '';
            for (let r = 0; r < 4; r++) {
                for (let c = 0; c < 4; c++) {
                    const v = board[r][c];
                    const el = document.createElement('div');
                    el.className = 'g2048-cell';
                    if (v) {
                        const pair = TILE_COLORS[v] || ['#1E293B', '#F8FAFC'];
                        el.style.background = pair[0];
                        el.style.color = pair[1];
                        el.style.fontSize = v >= 1024 ? '1.1rem' : v >= 128 ? '1.3rem' : '1.5rem';
                        el.textContent = v;
                    }
                    grid.appendChild(el);
                }
            }
        }

        function restart() {
            board = emptyBoard(); score = 0; prevBoard = null; savedOnce = false;
            addTile(); addTile();
            const status = document.getElementById('g2-status');
            if (status) status.textContent = 'Swipe board or use arrows';
            draw();
        }

        body.innerHTML = `
            <div id="g2-status" style="font-size:0.84rem;color:var(--text-2)">Swipe board or use arrows</div>
            <div id="g2-board" class="g2048-board"></div>
            <div class="g2048-dpad">
                <button class="chip-btn" id="g2-undo">↩ Undo</button>
                <button class="chip-btn" id="g2-left">←</button>
                <button class="chip-btn" id="g2-up">↑</button>
                <button class="chip-btn" id="g2-down">↓</button>
                <button class="chip-btn" id="g2-right">→</button>
                <button class="chip-btn primary-chip" id="g2-restart">↻ New</button>
            </div>
        `;

        const boardEl = document.getElementById('g2-board');
        boardEl.addEventListener('touchstart', e => {
            touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        }, { passive: true });
        boardEl.addEventListener('touchend', e => {
            if (!touchStart) return;
            const dx = e.changedTouches[0].clientX - touchStart.x;
            const dy = e.changedTouches[0].clientY - touchStart.y;
            if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
            if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
            else move(dy > 0 ? 'down' : 'up');
            touchStart = null;
        }, { passive: true });

        document.getElementById('g2-left').onclick = () => move('left');
        document.getElementById('g2-right').onclick = () => move('right');
        document.getElementById('g2-up').onclick = () => move('up');
        document.getElementById('g2-down').onclick = () => move('down');
        document.getElementById('g2-undo').onclick = () => { if (prevBoard) { board = prevBoard; score = prevScore; prevBoard = null; draw(); } };
        document.getElementById('g2-restart').onclick = restart;

        const keyHandler = e => {
            const map = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
            if (map[e.key]) { e.preventDefault(); move(map[e.key]); }
        };
        window.addEventListener('keydown', keyHandler);
        restart();
        return () => window.removeEventListener('keydown', keyHandler);
    }

    /* ================= 4. SCHULTE TABLE ================= */
    function runSchulte(body) {
        let gridSize = 5, expected = 1, startTs = 0, rafTimer = null;

        function start(n = 5) {
            if (rafTimer) { clearInterval(rafTimer); rafTimer = null; }
            gridSize = n; expected = 1; startTs = 0;
            const total = n * n;
            const nums = Array.from({ length: total }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
            body.innerHTML = `
                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:center">
                    <span id="sc-msg" style="font-size:0.88rem;color:var(--text-2)">Tap <strong style="color:var(--accent)">1</strong> to start the timer</span>
                    <button class="chip-btn ${n === 4 ? 'active' : ''}" id="sc-4">4×4</button>
                    <button class="chip-btn ${n === 5 ? 'active' : ''}" id="sc-5">5×5</button>
                    <button class="chip-btn" id="sc-rst">↻</button>
                </div>
                <div id="sc-grid" class="schulte-grid" style="grid-template-columns:repeat(${n},1fr)"></div>
            `;
            document.getElementById('sc-4').onclick = () => start(4);
            document.getElementById('sc-5').onclick = () => start(5);
            document.getElementById('sc-rst').onclick = () => start(n);

            const grid = document.getElementById('sc-grid');
            nums.forEach(num => {
                const btn = document.createElement('button');
                btn.className = 'schulte-cell';
                btn.textContent = num;
                btn.addEventListener('click', () => {
                    if (num === expected) {
                        if (expected === 1) {
                            startTs = performance.now();
                            rafTimer = setInterval(updateHud, 100);
                        }
                        btn.classList.add('hit');
                        expected++;
                        if (expected > total) {
                            clearInterval(rafTimer); rafTimer = null;
                            const elapsed = (performance.now() - startTs) / 1000;
                            const isBest = n === 5 ? recordPlay('schulte', 30, elapsed, true) : (recordPlay('schulte_4', 20, elapsed, true), false);
                            body.innerHTML = `
                                <div style="font-size:3rem">${isBest ? '🏆' : '🎯'}</div>
                                <h3>${n}×${n} Cleared!</h3>
                                <div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">${elapsed.toFixed(2)}s</div>
                                ${n === 5 ? `<p style="color:var(--text-2)">Best 5×5: <strong>${formatBest('schulte')}</strong></p>` : ''}
                                <button class="btn-solid" id="sc-again">Run Again</button>
                            `;
                            document.getElementById('sc-again').onclick = () => start(n);
                        } else {
                            document.getElementById('sc-msg').innerHTML = `Next: <strong style="color:var(--accent)">${expected}</strong> / ${total}`;
                            updateHud();
                        }
                    } else {
                        btn.classList.add('wrong');
                        setTimeout(() => btn.classList.remove('wrong'), 220);
                    }
                });
                grid.appendChild(btn);
            });
            updateHud();
        }

        function updateHud() {
            const elapsed = startTs ? ((performance.now() - startTs) / 1000).toFixed(1) : '0.0';
            setStageStats([`Next ${Math.min(expected, gridSize * gridSize)}`, `⏱ ${elapsed}s`, `Best ${formatBest('schulte')}`]);
        }

        start(5);
        return () => { if (rafTimer) clearInterval(rafTimer); };
    }

    /* ================= 5. MATH SPRINT ================= */
    function runMath(body) {
        let score = 0, streak = 0, timeLeft = 60, answer = 0, timer = null, locked = false;

        function start() {
            score = 0; streak = 0; timeLeft = 60; locked = false;
            body.innerHTML = `
                <div style="font-size:0.86rem;color:var(--text-2)">Solve as many as you can in 60 seconds!</div>
                <div id="ms-eq" class="math-prompt">0 + 0</div>
                <div id="ms-opts" class="math-choices"></div>
            `;
            next();
            timer = setInterval(() => {
                timeLeft--;
                updateHud();
                if (timeLeft <= 0) finish();
            }, 1000);
            updateHud();
        }

        function updateHud() {
            setStageStats([`⏱ ${timeLeft}s`, `Score ${score}`, `🔥 x${streak}`]);
        }

        function next() {
            locked = false;
            const tier = Math.min(3, Math.floor(score / 80));
            const ops = tier === 0 ? ['+', '-'] : ['+', '-', '×', '÷'];
            const op = ops[Math.floor(Math.random() * ops.length)];
            let a, b, text;
            if (op === '+') {
                a = 5 + Math.floor(Math.random() * (20 + tier * 20));
                b = 3 + Math.floor(Math.random() * (18 + tier * 15));
                answer = a + b; text = `${a} + ${b}`;
            } else if (op === '-') {
                a = 15 + Math.floor(Math.random() * (30 + tier * 20));
                b = 3 + Math.floor(Math.random() * Math.min(a - 1, 25));
                answer = a - b; text = `${a} − ${b}`;
            } else if (op === '×') {
                a = 3 + Math.floor(Math.random() * (8 + tier * 3));
                b = 2 + Math.floor(Math.random() * 11);
                answer = a * b; text = `${a} × ${b}`;
            } else {
                b = 2 + Math.floor(Math.random() * 10);
                answer = 2 + Math.floor(Math.random() * (10 + tier * 4));
                a = b * answer; text = `${a} ÷ ${b}`;
            }

            document.getElementById('ms-eq').textContent = text;
            const choices = new Set([answer]);
            while (choices.size < 4) {
                const delta = (Math.floor(Math.random() * 9) + 1) * (Math.random() < 0.5 ? 1 : -1);
                if (answer + delta >= 0) choices.add(answer + delta);
            }
            const wrap = document.getElementById('ms-opts');
            wrap.innerHTML = '';
            [...choices].sort(() => Math.random() - 0.5).forEach(val => {
                const btn = document.createElement('button');
                btn.className = 'math-btn';
                btn.textContent = val;
                btn.addEventListener('click', () => {
                    if (locked || timeLeft <= 0) return;
                    locked = true;
                    if (val === answer) {
                        btn.classList.add('ok');
                        streak++;
                        score += 10 + Math.min(streak * 2, 16);
                    } else {
                        btn.classList.add('bad');
                        streak = 0;
                    }
                    updateHud();
                    setTimeout(() => { if (timeLeft > 0) next(); }, 180);
                });
                wrap.appendChild(btn);
            });
        }

        function finish() {
            clearInterval(timer); timer = null;
            const isBest = recordPlay('math', Math.max(15, Math.round(score / 4)), score);
            body.innerHTML = `
                <div style="font-size:3rem">${isBest ? '🏆' : '➗'}</div>
                <h3>${isBest ? 'New Math Record!' : 'Time Up!'}</h3>
                <div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">${score} pts</div>
                <p style="color:var(--text-2)">Personal Best: <strong>${formatBest('math')}</strong></p>
                <button class="btn-solid" id="ms-retry">Sprint Again</button>
            `;
            document.getElementById('ms-retry').addEventListener('click', start);
        }

        start();
        return () => { if (timer) clearInterval(timer); };
    }

    /* ================= 6. REACTION REFLEX ================= */
    function runReaction(body) {
        let round = 0, times = [], state = 'idle', startTs = 0, waitId = null;

        function setHud() {
            const avg = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;
            setStageStats([`Round ${Math.min(round + 1, 5)}/5`, avg ? `Avg ${avg}ms` : 'Avg —', `Best ${formatBest('reaction')}`]);
        }

        function renderPad(cls, label, sub) {
            body.innerHTML = `<button class="rx-pad ${cls}" id="rx-pad"><strong>${label}</strong><span>${sub}</span></button>`;
            body.querySelector('#rx-pad').onclick = onTap;
            setHud();
        }

        function startRound() {
            state = 'waiting';
            renderPad('wait', 'Wait for green…', 'Don’t tap yet!');
            waitId = setTimeout(() => {
                state = 'go';
                startTs = performance.now();
                playTone(680, 0.08);
                renderPad('go', 'TAP NOW!', 'Fast!');
            }, 1300 + Math.random() * 2400);
        }

        function onTap() {
            if (state === 'idle' || state === 'result') { startRound(); return; }
            if (state === 'waiting') {
                clearTimeout(waitId);
                state = 'result';
                renderPad('early', 'Too soon!', 'Tap to retry this round');
                return;
            }
            if (state === 'go') {
                const ms = Math.round(performance.now() - startTs);
                times.push(ms); round++;
                if (round >= 5) {
                    const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
                    const isBest = recordPlay('reaction', 25, avg, true);
                    const rating = avg < 210 ? 'Pro Reflex ⚡' : avg < 270 ? 'Sharp Mind 🎯' : avg < 340 ? 'Solid Focus 👍' : 'Keep Warming Up';
                    body.innerHTML = `
                        <div style="font-size:3rem">${isBest ? '🏆' : '🟢'}</div>
                        <h3>${isBest ? 'New Speed Record!' : rating}</h3>
                        <div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">${avg} ms</div>
                        <p style="color:var(--text-2)">Rounds: ${times.map(t => t + 'ms').join(' · ')}</p>
                        <button class="btn-solid" id="rx-again">Run Again</button>`;
                    body.querySelector('#rx-again').onclick = () => { round = 0; times = []; startRound(); };
                } else {
                    state = 'result';
                    renderPad('result', `${ms} ms`, 'Tap for next round');
                }
            }
        }

        renderPad('idle', 'Tap to Start', '5 rounds measured in milliseconds');
        return () => { if (waitId) clearTimeout(waitId); };
    }

    /* ================= 7. SIMON SEQUENCE ================= */
    function runSequence(body) {
        const PADS = [
            { col: '#8B7CFF', freq: 329.6 },
            { col: '#2DD4A0', freq: 440.0 },
            { col: '#F59E0B', freq: 523.3 },
            { col: '#FB7185', freq: 659.3 }
        ];
        let seq = [], userIdx = 0, locked = true, timers = [];
        const clearAll = () => { timers.forEach(clearTimeout); timers = []; };

        function updateHud() { setStageStats([`Round ${seq.length}`, `Best ${formatBest('sequence')}`]); }

        function flash(idx, dur = 360) {
            const btn = body.querySelector(`[data-sp="${idx}"]`);
            if (!btn) return;
            btn.classList.add('lit'); playTone(PADS[idx].freq, dur / 1000);
            timers.push(setTimeout(() => btn.classList.remove('lit'), dur));
        }

        function playSeq() {
            locked = true; userIdx = 0;
            const msg = document.getElementById('sq-msg');
            if (msg) msg.textContent = `Watch sequence (${seq.length})…`;
            seq.forEach((pad, i) => {
                timers.push(setTimeout(() => flash(pad, 340), 450 + i * 540));
            });
            timers.push(setTimeout(() => {
                locked = false;
                if (msg) msg.textContent = 'Your turn — repeat the pattern!';
            }, 520 + seq.length * 540));
        }

        function nextRound() {
            seq.push(Math.floor(Math.random() * 4));
            updateHud();
            playSeq();
        }

        function start() {
            clearAll(); seq = [];
            body.innerHTML = `
                <div id="sq-msg" style="font-size:0.88rem;color:var(--text-2)">Watch & listen, then repeat!</div>
                <div class="simon-grid">${PADS.map((p, i) => `<button class="simon-pad" data-sp="${i}" style="--scol:${p.col}"></button>`).join('')}</div>`;
            body.querySelectorAll('.simon-pad').forEach(btn => {
                btn.onclick = () => {
                    if (locked) return;
                    const idx = parseInt(btn.dataset.sp, 10);
                    flash(idx, 220);
                    if (idx === seq[userIdx]) {
                        userIdx++;
                        if (userIdx >= seq.length) {
                            locked = true;
                            timers.push(setTimeout(nextRound, 650));
                        }
                    } else {
                        locked = true; playTone(160, 0.35);
                        const reached = Math.max(1, seq.length - 1);
                        const isBest = recordPlay('sequence', reached * 10, reached);
                        body.innerHTML = `
                            <div style="font-size:3rem">${isBest ? '🏆' : '🎵'}</div>
                            <h3>${isBest ? 'New Sequence Record!' : 'Pattern Broken'}</h3>
                            <div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">Level ${reached}</div>
                            <button class="btn-solid" id="sq-retry">Play Again</button>`;
                        body.querySelector('#sq-retry').onclick = start;
                    }
                };
            });
            nextRound();
        }

        start();
        return clearAll;
    }

    /* ================= 8. NUMBER LOGIC (PATTERN IQ) ================= */
    function runPattern(body) {
        let score = 0, streak = 0, timeLeft = 60, answer = 0, timer = null, locked = false;
        function makeSeq() {
            const kind = Math.floor(Math.random() * 5);
            let arr = [], ans = 0, hint = '';
            if (kind === 0) {
                const a = 2 + Math.floor(Math.random() * 12), d = 2 + Math.floor(Math.random() * 9);
                arr = [a, a + d, a + 2*d, a + 3*d]; ans = a + 4*d; hint = `+${d}`;
            } else if (kind === 1) {
                const a = 1 + Math.floor(Math.random() * 5), r = 2 + Math.floor(Math.random() * 2);
                arr = [a, a*r, a*r*r, a*r*r*r]; ans = a*Math.pow(r, 4); hint = `×${r}`;
            } else if (kind === 2) {
                const n = 2 + Math.floor(Math.random() * 6);
                arr = [n*n, (n+1)*(n+1), (n+2)*(n+2), (n+3)*(n+3)]; ans = (n+4)*(n+4); hint = 'n²';
            } else if (kind === 3) {
                const a = 1 + Math.floor(Math.random() * 5), b = 2 + Math.floor(Math.random() * 6);
                arr = [a, b, a + b, a + 2*b]; ans = 2*a + 3*b; hint = 'Fibonacci';
            } else {
                const a = 2 + Math.floor(Math.random() * 8);
                arr = [a, a+2, a+5, a+9]; ans = a + 14; hint = '+2, +3, +4, +5';
            }
            return { arr, ans, hint };
        }
        function updateHud() { setStageStats([`⏱ ${timeLeft}s`, `Score ${score}`, `🔥 x${streak}`]); }
        function next() {
            locked = false;
            const q = makeSeq(); answer = q.ans;
            document.getElementById('pt-seq').textContent = `${q.arr.join(', ')}, ?`;
            document.getElementById('pt-fb').textContent = '';
            const opts = new Set([answer]);
            while (opts.size < 4) {
                const delta = (Math.floor(Math.random() * 8) + 1) * (Math.random() < 0.5 ? 1 : -1);
                if (answer + delta > 0) opts.add(answer + delta);
            }
            const wrap = document.getElementById('pt-opts'); wrap.innerHTML = '';
            [...opts].sort(() => Math.random() - 0.5).forEach(v => {
                const b = document.createElement('button'); b.className = 'math-btn'; b.textContent = v;
                b.onclick = () => {
                    if (locked || timeLeft <= 0) return; locked = true;
                    const fb = document.getElementById('pt-fb');
                    if (v === answer) { b.classList.add('ok'); streak++; score += 15 + Math.min(streak * 3, 15); fb.textContent = `✓ Pattern: ${q.hint}`; fb.style.color = 'var(--good)'; }
                    else { b.classList.add('bad'); streak = 0; fb.textContent = `✕ Was ${answer} (${q.hint})`; fb.style.color = 'var(--bad)'; }
                    updateHud();
                    setTimeout(() => { if (timeLeft > 0) next(); }, 520);
                };
                wrap.appendChild(b);
            });
        }
        function start() {
            score = 0; streak = 0; timeLeft = 60;
            body.innerHTML = `<div style="font-size:0.86rem;color:var(--text-2)">Find the missing number in the sequence</div><div id="pt-seq" class="math-prompt">2, 4, 6, 8, ?</div><div id="pt-opts" class="math-choices"></div><div id="pt-fb" style="min-height:20px;font-weight:700;font-size:0.84rem"></div>`;
            next();
            timer = setInterval(() => { timeLeft--; updateHud(); if (timeLeft <= 0) finish(); }, 1000);
            updateHud();
        }
        function finish() {
            clearInterval(timer); timer = null;
            const isBest = recordPlay('pattern', Math.max(20, Math.round(score / 4)), score);
            body.innerHTML = `<div style="font-size:3rem">${isBest ? '🏆' : '🧩'}</div><h3>${isBest ? 'New Logic Record!' : 'Round Complete'}</h3><div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">${score} pts</div><button class="btn-solid" id="pt-again">Play Again</button>`;
            body.querySelector('#pt-again').onclick = start;
        }
        start();
        return () => { if (timer) clearInterval(timer); };
    }

    /* ================= 9. PAIR MATCH ================= */
    function runPairs(body) {
        const ICONS = ['🚀','⚡','🎧','🌙','🔥','🧠','🎯','💎'];
        let deck = [], flipped = [], matched = 0, moves = 0, locked = false;
        function updateHud() { setStageStats([`Moves ${moves}`, `Matched ${matched}/8`, `Best ${formatBest('pairs')}`]); }
        function start() {
            deck = [...ICONS, ...ICONS].sort(() => Math.random() - 0.5);
            flipped = []; matched = 0; moves = 0; locked = false;
            body.innerHTML = `<div class="pairs-grid">${deck.map((_, i) => `<button class="pair-card" data-i="${i}"><span>?</span></button>`).join('')}</div><button class="chip-btn" id="pr-rst">↻ Shuffle</button>`;
            body.querySelector('#pr-rst').onclick = start;
            body.querySelectorAll('.pair-card').forEach(btn => {
                btn.onclick = () => {
                    const i = parseInt(btn.dataset.i, 10);
                    if (locked || btn.classList.contains('open') || btn.classList.contains('matched')) return;
                    btn.classList.add('open'); btn.querySelector('span').textContent = deck[i];
                    flipped.push({ i, btn });
                    if (flipped.length === 2) {
                        moves++; locked = true;
                        const [a, b] = flipped;
                        if (deck[a.i] === deck[b.i]) {
                            a.btn.classList.add('matched'); b.btn.classList.add('matched');
                            matched++; flipped = []; locked = false; playTone(620, 0.09);
                            if (matched === 8) {
                                const isBest = recordPlay('pairs', 30, moves, true);
                                setTimeout(() => {
                                    body.innerHTML = `<div style="font-size:3rem">${isBest ? '🏆' : '🃏'}</div><h3>${isBest ? 'Fewest Moves Record!' : 'All Pairs Matched!'}</h3><div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">${moves} moves</div><button class="btn-solid" id="pr-again">Play Again</button>`;
                                    body.querySelector('#pr-again').onclick = start;
                                }, 320);
                            }
                        } else {
                            setTimeout(() => {
                                a.btn.classList.remove('open'); a.btn.querySelector('span').textContent = '?';
                                b.btn.classList.remove('open'); b.btn.querySelector('span').textContent = '?';
                                flipped = []; locked = false;
                            }, 580);
                        }
                        updateHud();
                    }
                };
            });
            updateHud();
        }
        start();
        return () => {};
    }

    /* ================= 10. WORD SCRAMBLE ================= */
    function runScramble(body) {
        const WORDS = [
            ['FOCUS','Keep attention fixed'],['HABIT','Repeated daily action'],['ENERGY','Power to get things done'],
            ['CLARITY','Clear state of mind'],['PLANET','Orbits a star'],['MEMORY','Storage of knowledge'],
            ['SYSTEM','Connected working whole'],['WISDOM','Applied deep insight'],['CREATE','Bring something new to life'],
            ['THRIVE','Grow and succeed well'],['RHYTHM','Consistent steady flow'],['LOGIC','Sound reasoned thinking'],
            ['VISION','Clear picture of the future'],['SPRINT','Short focused burst'],['CALM','Peaceful steady mind'],
            ['GROWTH','Progress over time'],['VECTOR','Magnitude and direction'],['QUANTUM','Smallest discrete unit']
        ];
        let score = 0, streak = 0, timeLeft = 60, cur = null, timer = null;
        function scramble(w) {
            let s = w; let tries = 0;
            while (s === w && tries++ < 12) s = w.split('').sort(() => Math.random() - 0.5).join('');
            return s;
        }
        function updateHud() { setStageStats([`⏱ ${timeLeft}s`, `Score ${score}`, `🔥 x${streak}`]); }
        function next() {
            cur = WORDS[Math.floor(Math.random() * WORDS.length)];
            document.getElementById('ws-word').textContent = scramble(cur[0]);
            document.getElementById('ws-hint').textContent = `Hint: ${cur[1]}`;
            const inp = document.getElementById('ws-inp'); if (inp) { inp.value = ''; inp.focus(); }
        }
        function start() {
            score = 0; streak = 0; timeLeft = 60;
            body.innerHTML = `
                <div id="ws-word" class="math-prompt" style="letter-spacing:0.18em;color:var(--accent)">FOCUS</div>
                <div id="ws-hint" style="font-size:0.84rem;color:var(--text-2)"></div>
                <form class="inline-form" id="ws-form" style="width:min(360px,90%)" autocomplete="off">
                    <input type="text" id="ws-inp" placeholder="Type the word…" style="text-transform:uppercase;text-align:center;font-weight:700;font-size:1rem">
                    <button type="submit" class="btn-solid btn-sm">Check</button>
                    <button type="button" class="chip-btn" id="ws-skip">Skip</button>
                </form>
                <div id="ws-fb" style="min-height:20px;font-weight:700;font-size:0.86rem"></div>`;
            body.querySelector('#ws-skip').onclick = () => { streak = 0; next(); updateHud(); };
            body.querySelector('#ws-form').onsubmit = e => {
                e.preventDefault();
                const val = body.querySelector('#ws-inp').value.trim().toUpperCase();
                const fb = body.querySelector('#ws-fb');
                if (val === cur[0]) {
                    streak++; score += 20 + Math.min(streak * 5, 20);
                    fb.textContent = `✓ ${cur[0]}! +${20 + Math.min(streak * 5, 20)}`; fb.style.color = 'var(--good)';
                    playTone(640, 0.08); updateHud(); next();
                } else {
                    streak = 0; fb.textContent = '✕ Try again or tap Skip'; fb.style.color = 'var(--bad)';
                }
            };
            next();
            timer = setInterval(() => { timeLeft--; updateHud(); if (timeLeft <= 0) finish(); }, 1000);
            updateHud();
        }
        function finish() {
            clearInterval(timer); timer = null;
            const isBest = recordPlay('scramble', Math.max(20, Math.round(score / 4)), score);
            body.innerHTML = `<div style="font-size:3rem">${isBest ? '🏆' : '🔤'}</div><h3>${isBest ? 'New Word Record!' : 'Time Up!'}</h3><div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">${score} pts</div><button class="btn-solid" id="ws-again">Play Again</button>`;
            body.querySelector('#ws-again').onclick = start;
        }
        start();
        return () => { if (timer) clearInterval(timer); };
    }

    /* ================= 11. CHIMP TEST ================= */
    function runChimp(body) {
        let count = 4, expected = 1, hidden = false, map = {};
        function updateHud() { setStageStats([`Numbers ${count}`, `Next ${expected}`, `Best ${formatBest('chimp')}`]); }
        function startRound() {
            expected = 1; hidden = false; map = {};
            const totalCells = 24;
            const slots = Array.from({ length: totalCells }, (_, i) => i).sort(() => Math.random() - 0.5).slice(0, count);
            slots.forEach((slot, idx) => { map[slot] = idx + 1; });
            body.innerHTML = `<div id="ch-msg" style="font-size:0.86rem;color:var(--text-2)">Tap <strong>1</strong> — then numbers hide!</div><div class="chimp-grid">${Array.from({ length: totalCells }, (_, i) => map[i] ? `<button class="chimp-cell" data-s="${i}">${map[i]}</button>` : `<div class="chimp-empty"></div>`).join('')}</div>`;
            body.querySelectorAll('.chimp-cell').forEach(btn => {
                btn.onclick = () => {
                    const num = map[parseInt(btn.dataset.s, 10)];
                    if (num === expected) {
                        if (!hidden && expected === 1) {
                            hidden = true;
                            body.querySelectorAll('.chimp-cell').forEach(c => { if (c !== btn) { c.classList.add('masked'); c.textContent = ''; } });
                            document.getElementById('ch-msg').textContent = 'Recall the order!';
                        }
                        btn.classList.add('cleared'); expected++;
                        if (expected > count) {
                            playTone(680, 0.1);
                            count = Math.min(12, count + 1);
                            setTimeout(startRound, 450);
                        }
                        updateHud();
                    } else {
                        const reached = Math.max(3, count - 1);
                        const isBest = recordPlay('chimp', reached * 8, reached);
                        body.innerHTML = `<div style="font-size:3rem">${isBest ? '🏆' : '🐒'}</div><h3>${isBest ? 'New Memory Peak!' : 'Missed Order!'}</h3><div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">Level ${reached}</div><button class="btn-solid" id="ch-again">Try Again</button>`;
                        body.querySelector('#ch-again').onclick = () => { count = 4; startRound(); };
                    }
                };
            });
            updateHud();
        }
        startRound();
        return () => {};
    }

    /* ================= 12. MINI SUDOKU (6x6) ================= */
    function runSudoku(body) {
        const PUZZLES = [
            { q: '003010500400020105004060000002100000', a: '243516561432324651652143136254415362' },
            { q: '100050050100004006002000300060040001', a: '123456456123214536532614341265645342' },
            { q: '030001005400100060006000400010020004', a: '234561615432123645546213461352352164' }
        ];
        // Clean guaranteed-valid 6x6 Latin/2x3 Sudoku base generator (always 100% solvable!)
        const BASE = [
            [1,2,3,4,5,6],[4,5,6,1,2,3],
            [2,3,4,5,6,1],[5,6,1,2,3,4],
            [3,4,5,6,1,2],[6,1,2,3,4,5]
        ];
        let sol = [], board = [], fixed = [], sel = null, moves = 0;

        function makePuzzle() {
            const map = [1,2,3,4,5,6].sort(() => Math.random() - 0.5);
            sol = BASE.map(r => r.map(v => map[v - 1]));
            // Swap row pairs within 2x3 bands
            [[0,1],[2,3],[4,5]].forEach(([a,b]) => { if (Math.random() < 0.5) [sol[a], sol[b]] = [sol[b], sol[a]]; });
            board = sol.map(r => r.slice());
            fixed = Array.from({ length: 6 }, () => Array(6).fill(true));
            const blanks = Array.from({ length: 36 }, (_, i) => i).sort(() => Math.random() - 0.5).slice(0, 14);
            blanks.forEach(idx => { const r = Math.floor(idx / 6), c = idx % 6; board[r][c] = 0; fixed[r][c] = false; });
            moves = 0; sel = null;
        }
        function updateHud() { setStageStats([`Moves ${moves}`, `Best ${formatBest('sudoku')}`]); }
        function draw() {
            const grid = document.getElementById('sd-grid'); if (!grid) return;
            grid.innerHTML = '';
            for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) {
                const v = board[r][c];
                const btn = document.createElement('button');
                btn.className = 'sd-cell' + (fixed[r][c] ? ' fixed' : '') + (sel && sel[0]===r && sel[1]===c ? ' sel' : '') + (v && !fixed[r][c] && v !== sol[r][c] ? ' bad' : '');
                if (c === 2) btn.style.borderRight = '2.5px solid var(--accent)';
                if (r === 1 || r === 3) btn.style.borderBottom = '2.5px solid var(--accent)';
                btn.textContent = v || '';
                btn.onclick = () => { if (!fixed[r][c]) { sel = [r, c]; draw(); } };
                grid.appendChild(btn);
            }
            updateHud();
        }
        function place(n) {
            if (!sel) return;
            const [r, c] = sel; if (fixed[r][c]) return;
            board[r][c] = n; moves++; draw();
            if (board.every((row, ri) => row.every((v, ci) => v === sol[ri][ci]))) {
                const isBest = recordPlay('sudoku', 45, moves, true);
                setTimeout(() => {
                    body.innerHTML = `<div style="font-size:3rem">${isBest ? '🏆' : '📐'}</div><h3>${isBest ? 'New Sudoku Record!' : 'Solved!'}</h3><div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">${moves} moves</div><button class="btn-solid" id="sd-again">New Puzzle</button>`;
                    body.querySelector('#sd-again').onclick = start;
                }, 260);
            }
        }
        function start() {
            makePuzzle();
            body.innerHTML = `<div style="font-size:0.8rem;color:var(--text-2)">Fill rows, columns & 2×3 boxes with 1–6</div><div id="sd-grid" class="sd-grid"></div><div class="sd-pad">${[1,2,3,4,5,6,0].map(n => `<button class="chip-btn" data-n="${n}">${n || 'Clear'}</button>`).join('')}<button class="chip-btn primary-chip" id="sd-new">↻ New</button></div>`;
            body.querySelectorAll('[data-n]').forEach(b => b.onclick = () => place(parseInt(b.dataset.n, 10)));
            body.querySelector('#sd-new').onclick = start;
            draw();
        }
        start();
        return () => {};
    }

    /* ================= 13. MENTAL CHAIN ================= */
    function runChain(body) {
        let score = 0, streak = 0, timerIds = [];
        const clr = () => { timerIds.forEach(clearTimeout); timerIds = []; };
        const hud = () => setStageStats([`Score ${score}`, `🔥 x${streak}`, `Best ${formatBest('chain')}`]);

        function startRound() {
            clr(); hud();
            let val = 5 + Math.floor(Math.random() * 12);
            const steps = [{ txt: `Start: ${val}`, v: val }];
            const len = Math.min(6, 3 + Math.floor(score / 40));
            for (let i = 0; i < len; i++) {
                const op = Math.random() < 0.45 ? '+' : (Math.random() < 0.75 ? '−' : '×');
                const n = op === '×' ? (2 + Math.floor(Math.random() * 2)) : (2 + Math.floor(Math.random() * 9));
                if (op === '+') val += n;
                else if (op === '−') val -= n;
                else val *= n;
                steps.push({ txt: `${op} ${n}`, v: val });
            }
            body.innerHTML = `<div style="font-size:0.84rem;color:var(--text-2)">Keep the running total in your head!</div><div id="ch-val" class="math-prompt">${steps[0].txt}</div><div id="ch-opts" class="math-choices"></div>`;
            steps.forEach((s, i) => {
                if (i === 0) return;
                timerIds.push(setTimeout(() => {
                    const el = document.getElementById('ch-val');
                    if (el) el.textContent = s.txt;
                    playTone(420 + i * 35, 0.06);
                }, i * 1150));
            });
            timerIds.push(setTimeout(() => {
                const el = document.getElementById('ch-val'); if (el) el.textContent = '= ?';
                const opts = new Set([val]);
                while (opts.size < 4) { const d = (1 + Math.floor(Math.random() * 6)) * (Math.random() < 0.5 ? 1 : -1); opts.add(val + d); }
                const wrap = document.getElementById('ch-opts'); if (!wrap) return;
                [...opts].sort(() => Math.random() - 0.5).forEach(num => {
                    const b = document.createElement('button'); b.className = 'math-btn'; b.textContent = num;
                    b.onclick = () => {
                        if (num === val) {
                            b.classList.add('ok'); streak++; score += 15 + streak * 5;
                            playTone(660, 0.08);
                            timerIds.push(setTimeout(startRound, 520));
                        } else {
                            b.classList.add('bad');
                            const isBest = recordPlay('chain', Math.max(15, Math.round(score / 3)), score);
                            timerIds.push(setTimeout(() => {
                                body.innerHTML = `<div style="font-size:3rem">${isBest?'🏆':'⛓️'}</div><h3>${isBest?'New Chain Record!':`Answer was ${val}`}</h3><div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">${score} pts</div><button class="btn-solid" id="ch-ag">Play Again</button>`;
                                body.querySelector('#ch-ag').onclick = () => { score = 0; streak = 0; startRound(); };
                            }, 500));
                        }
                        hud();
                    };
                    wrap.appendChild(b);
                });
            }, steps.length * 1150));
        }
        startRound();
        return clr;
    }

    /* ================= 14. ODD ONE OUT ================= */
    function runOddOne(body) {
        let lvl = 1, timeLeft = 45, timer = null;
        const hud = () => setStageStats([`Lvl ${lvl}`, `⏱ ${timeLeft}s`, `Best ${formatBest('oddone')}`]);
        function draw() {
            const n = Math.min(6, 2 + Math.floor((lvl + 1) / 2));
            const total = n * n, oddIdx = Math.floor(Math.random() * total);
            const hue = Math.floor(Math.random() * 360);
            const diff = Math.max(5, 28 - lvl * 1.6);
            const baseCol = `hsl(${hue}, 65%, 50%)`;
            const oddCol = `hsl(${hue}, 65%, ${Math.min(82, 50 + diff)}%)`;
            body.innerHTML = `<div style="font-size:0.84rem;color:var(--text-2)">Tap the tile with a slightly different shade</div><div class="odd-grid" style="grid-template-columns:repeat(${n},1fr)">${Array.from({length:total},(_,i)=>`<button class="odd-cell" style="background:${i===oddIdx?oddCol:baseCol}" data-o="${i===oddIdx?1:0}"></button>`).join('')}</div>`;
            body.querySelectorAll('.odd-cell').forEach(btn => {
                btn.onclick = () => {
                    if (btn.dataset.o === '1') { lvl++; playTone(560 + Math.min(lvl * 20, 240), 0.06); hud(); draw(); }
                    else { timeLeft = Math.max(0, timeLeft - 3); btn.style.opacity = '0.35'; hud(); }
                };
            });
            hud();
        }
        function finish() {
            clearInterval(timer); timer = null;
            const isBest = recordPlay('oddone', Math.max(15, lvl * 6), lvl);
            body.innerHTML = `<div style="font-size:3rem">${isBest?'🏆':'🔍'}</div><h3>${isBest?'Eagle Eyes Record!':'Time Up!'}</h3><div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">Level ${lvl}</div><button class="btn-solid" id="oo-ag">Play Again</button>`;
            body.querySelector('#oo-ag').onclick = () => { lvl = 1; timeLeft = 45; start(); };
        }
        function start() {
            draw();
            timer = setInterval(() => { timeLeft--; hud(); if (timeLeft <= 0) finish(); }, 1000);
        }
        start();
        return () => { if (timer) clearInterval(timer); };
    }

    /* ================= 15. DIRECTION DASH (FLANKER) ================= */
    function runDirection(body) {
        const DIRS = [['left','←'],['up','↑'],['down','↓'],['right','→']];
        let score = 0, streak = 0, timeLeft = 45, answer = '', timer = null;
        const hud = () => setStageStats([`⏱ ${timeLeft}s`, `Score ${score}`, `🔥 x${streak}`]);
        function next() {
            const center = DIRS[Math.floor(Math.random() * 4)];
            const flank = Math.random() < 0.72 ? DIRS.filter(d => d[0] !== center[0])[Math.floor(Math.random() * 3)] : center;
            answer = center[0];
            document.getElementById('dd-row').innerHTML = `${flank[1]} ${flank[1]} <span style="color:var(--accent)">${center[1]}</span> ${flank[1]} ${flank[1]}`;
        }
        function start() {
            score = 0; streak = 0; timeLeft = 45;
            body.innerHTML = `<div style="font-size:0.84rem;color:var(--text-2)">Tap the direction of the <strong>CENTER</strong> arrow only!</div><div id="dd-row" class="math-prompt" style="letter-spacing:0.15em">← ← → ← ←</div><div class="g2048-dpad">${DIRS.map(([k,sym])=>`<button class="math-btn" style="min-width:68px" data-d="${k}">${sym}</button>`).join('')}</div>`;
            body.querySelectorAll('[data-d]').forEach(b => {
                b.onclick = () => {
                    if (timeLeft <= 0) return;
                    if (b.dataset.d === answer) { streak++; score += 10 + Math.min(streak * 2, 16); playTone(600, 0.05); }
                    else { streak = 0; score = Math.max(0, score - 5); }
                    hud(); next();
                };
            });
            next(); hud();
            timer = setInterval(() => { timeLeft--; hud(); if (timeLeft <= 0) finish(); }, 1000);
        }
        function finish() {
            clearInterval(timer); timer = null;
            const isBest = recordPlay('direction', Math.max(15, Math.round(score / 4)), score);
            body.innerHTML = `<div style="font-size:3rem">${isBest?'🏆':'🧭'}</div><h3>${isBest?'Sharpest Focus!':'Round Complete'}</h3><div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">${score} pts</div><button class="btn-solid" id="dd-ag">Play Again</button>`;
            body.querySelector('#dd-ag').onclick = start;
        }
        start();
        return () => { if (timer) clearInterval(timer); };
    }

    /* ================= 16. MISSING VOWEL ================= */
    function runVowel(body) {
        const WORDS = ['FOCUS','STUDY','BRAIN','CLOCK','GOALS','HABIT','LOGIC','QUIET','SOUND','SPARK','SMART','CRAFT','FLOWS','THINK','LIGHT','WATER','BUILD','LEARN','FRESH','NOTES'];
        const VOWELS = ['A','E','I','O','U'];
        let score = 0, streak = 0, timeLeft = 45, missing = '', timer = null;
        const hud = () => setStageStats([`⏱ ${timeLeft}s`, `Score ${score}`, `🔥 x${streak}`]);
        function next() {
            const w = WORDS[Math.floor(Math.random() * WORDS.length)];
            const vIdxs = [...w].map((ch, i) => VOWELS.includes(ch) ? i : -1).filter(i => i >= 0);
            const pick = vIdxs[Math.floor(Math.random() * vIdxs.length)];
            missing = w[pick];
            const masked = w.slice(0, pick) + '_' + w.slice(pick + 1);
            document.getElementById('vw-word').textContent = masked.split('').join(' ');
        }
        function start() {
            score = 0; streak = 0; timeLeft = 45;
            body.innerHTML = `<div style="font-size:0.84rem;color:var(--text-2)">Tap the missing vowel!</div><div id="vw-word" class="math-prompt" style="color:var(--accent)">F _ C U S</div><div class="g2048-dpad">${VOWELS.map(v=>`<button class="math-btn" style="min-width:56px" data-v="${v}">${v}</button>`).join('')}</div>`;
            body.querySelectorAll('[data-v]').forEach(b => {
                b.onclick = () => {
                    if (timeLeft <= 0) return;
                    if (b.dataset.v === missing) { streak++; score += 12 + Math.min(streak * 2, 12); playTone(640, 0.05); }
                    else { streak = 0; }
                    hud(); next();
                };
            });
            next(); hud();
            timer = setInterval(() => { timeLeft--; hud(); if (timeLeft <= 0) finish(); }, 1000);
        }
        function finish() {
            clearInterval(timer); timer = null;
            const isBest = recordPlay('vowel', Math.max(15, Math.round(score / 4)), score);
            body.innerHTML = `<div style="font-size:3rem">${isBest?'🏆':'📝'}</div><h3>${isBest?'New Recall Record!':'Time Up!'}</h3><div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">${score} pts</div><button class="btn-solid" id="vw-ag">Play Again</button>`;
            body.querySelector('#vw-ag').onclick = start;
        }
        start();
        return () => { if (timer) clearInterval(timer); };
    }

    /* ================= 17. INTERNAL CLOCK ================= */
    function runTimerFeel(body) {
        let targetSec = 5, running = false, startTs = 0;
        const hud = (err = null) => setStageStats([`Target ${targetSec}.00s`, err !== null ? `Off ±${err}ms` : 'Ready', `Best ${formatBest('timerfeel')}`]);
        function draw() {
            targetSec = [5, 7, 10][Math.floor(Math.random() * 3)];
            running = false;
            body.innerHTML = `<div style="font-size:0.88rem;color:var(--text-2)">Tap Start, count silently, then tap Stop at <strong>exactly ${targetSec}.00 seconds</strong>!</div><button class="rx-pad" id="tf-pad"><strong>${targetSec}.00s</strong><span>Tap to Start</span></button>`;
            const pad = body.querySelector('#tf-pad');
            pad.onclick = () => {
                if (!running) {
                    running = true; startTs = performance.now();
                    pad.className = 'rx-pad go';
                    pad.innerHTML = `<strong>Counting…</strong><span>Tap when ${targetSec}s feels right!</span>`;
                } else {
                    running = false;
                    const actual = performance.now() - startTs;
                    const errMs = Math.round(Math.abs(actual - targetSec * 1000));
                    const isBest = recordPlay('timerfeel', errMs < 250 ? 35 : 20, errMs, true);
                    body.innerHTML = `<div style="font-size:3rem">${isBest?'🏆':'⏱️'}</div><h3>${errMs < 150 ? 'Inhuman Accuracy!' : errMs < 400 ? 'Super Sharp!' : 'Nice Try!'}</h3><div class="mono" style="font-size:2.3rem;font-weight:700;color:var(--accent)">${(actual/1000).toFixed(2)}s</div><p style="color:var(--text-2)">Target: ${targetSec}.00s • Error: <strong>±${errMs}ms</strong></p><button class="btn-solid" id="tf-ag">Run Again</button>`;
                    body.querySelector('#tf-ag').onclick = draw;
                    hud(errMs);
                }
            };
            hud();
        }
        draw();
        return () => {};
    }

    /* ================= 18. QUICK MATCH (PROCESSING SPEED) ================= */
    function runQuickMatch(body) {
        const SYMS = ['◆','●','▲','★','■','⬟'];
        const COLS = ['#8B7CFF','#2DD4A0','#F59E0B','#FB7185','#38BDF8'];
        let score = 0, streak = 0, timeLeft = 45, isSame = false, timer = null;
        const hud = () => setStageStats([`⏱ ${timeLeft}s`, `Score ${score}`, `🔥 x${streak}`]);
        function next() {
            const s1 = SYMS[Math.floor(Math.random() * SYMS.length)], c1 = COLS[Math.floor(Math.random() * COLS.length)];
            isSame = Math.random() < 0.5;
            const s2 = isSame ? s1 : SYMS.filter(x => x !== s1)[Math.floor(Math.random() * (SYMS.length - 1))];
            const c2 = isSame ? c1 : COLS[Math.floor(Math.random() * COLS.length)];
            document.getElementById('qm-a').innerHTML = `<span style="color:${c1}">${s1}</span>`;
            document.getElementById('qm-b').innerHTML = `<span style="color:${c2}">${s2}</span>`;
        }
        function start() {
            score = 0; streak = 0; timeLeft = 45;
            body.innerHTML = `<div style="font-size:0.84rem;color:var(--text-2)">Are both symbol & color identical?</div><div style="display:flex;gap:22px;align-items:center"><div id="qm-a" class="pair-card open" style="width:110px;height:110px;font-size:3rem"></div><div id="qm-b" class="pair-card open" style="width:110px;height:110px;font-size:3rem"></div></div><div class="stroop-choices"><button class="math-btn" id="qm-no">✕ Different</button><button class="math-btn" id="qm-yes" style="background:var(--accent-soft);border-color:var(--accent)">✓ Match</button></div>`;
            const judge = pick => {
                if (timeLeft <= 0) return;
                if (pick === isSame) { streak++; score += 10 + Math.min(streak * 2, 14); playTone(620, 0.04); }
                else { streak = 0; score = Math.max(0, score - 5); }
                hud(); next();
            };
            body.querySelector('#qm-no').onclick = () => judge(false);
            body.querySelector('#qm-yes').onclick = () => judge(true);
            next(); hud();
            timer = setInterval(() => { timeLeft--; hud(); if (timeLeft <= 0) finish(); }, 1000);
        }
        function finish() {
            clearInterval(timer); timer = null;
            const isBest = recordPlay('colormatch', Math.max(15, Math.round(score / 4)), score);
            body.innerHTML = `<div style="font-size:3rem">${isBest?'🏆':'🎨'}</div><h3>${isBest?'Speed Record!':'Round Complete'}</h3><div class="mono" style="font-size:2.4rem;font-weight:700;color:var(--accent)">${score} pts</div><button class="btn-solid" id="qm-ag">Play Again</button>`;
            body.querySelector('#qm-ag').onclick = start;
        }
        start();
        return () => { if (timer) clearInterval(timer); };
    }

    function init() {
        const backBtn = document.getElementById('btn-game-back');
        if (backBtn) backBtn.addEventListener('click', exitGame);
        renderLobby();
    }

    return { init, renderLobby, launch, exitGame, getSummary, CATALOG, formatBest };
})();
