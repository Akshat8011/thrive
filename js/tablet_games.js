/* =====================================================================
   THRIVE DESK — Mind Games Arcade (js/tablet_games.js)
   5 touch-friendly brain games with persistent high scores, XP & streak
   ===================================================================== */

const TabletGames = (() => {
    const STORAGE_KEY = 'thrive_desk_games_stats_v1';

    const CATALOG = [
        { id: 'stroop',   emoji: '⚡', name: 'Stroop Focus',   tag: 'Attention',     desc: 'Tap the ink color — ignore what the word says. Trains executive focus under time pressure.' },
        { id: 'matrix',   emoji: '🧠', name: 'Memory Matrix',  tag: 'Spatial Memory', desc: 'Memorize the glowing tiles and recreate the pattern as the grid grows larger.' },
        { id: 'g2048',    emoji: '🔢', name: '2048 Classic',   tag: 'Strategy',      desc: 'Swipe or tap arrows to merge matching numbers and chase the legendary 2048 tile.' },
        { id: 'schulte',  emoji: '🎯', name: 'Schulte Table',  tag: 'Visual Speed',  desc: 'Tap numbers from 1 to 25 in sequence as fast as possible to widen peripheral vision.' },
        { id: 'math',     emoji: '➗', name: 'Math Sprint',    tag: 'Mental Agility', desc: '60-second rapid arithmetic blitz with adaptive difficulty and streak multipliers.' }
    ];

    let _cleanup = null;
    let _activeGame = null;
    let _stats = loadStats();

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
        if (id === 'schulte') return b ? `${b.toFixed(1)}s` : '—';
        if (id === 'matrix') return b ? `Lvl ${b}` : '—';
        return b ? `${b}` : '—';
    }

    function renderHeaderStats() {
        const s = getSummary();
        const c = document.getElementById('games-today-count');
        const x = document.getElementById('games-total-xp');
        const st = document.getElementById('games-best-streak');
        if (c) c.textContent = s.todayCount;
        if (x) x.textContent = s.xp;
        if (st) st.textContent = s.streak;
    }

    function renderLobby() {
        renderHeaderStats();
        const lobby = document.getElementById('games-lobby');
        if (!lobby) return;
        lobby.innerHTML = '';
        CATALOG.forEach(g => {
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
        document.getElementById('games-stage').classList.remove('hidden');
        document.getElementById('active-game-emoji').textContent = g.emoji;
        document.getElementById('active-game-name').textContent = g.name;
        const body = document.getElementById('active-game-body');
        body.innerHTML = '';

        switch (gameId) {
            case 'stroop':  _cleanup = runStroop(body); break;
            case 'matrix':  _cleanup = runMatrix(body); break;
            case 'g2048':   _cleanup = run2048(body); break;
            case 'schulte': _cleanup = runSchulte(body); break;
            case 'math':    _cleanup = runMath(body); break;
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

    function init() {
        const backBtn = document.getElementById('btn-game-back');
        if (backBtn) backBtn.addEventListener('click', exitGame);
        renderLobby();
    }

    return { init, renderLobby, launch, exitGame, getSummary, CATALOG, formatBest };
})();
