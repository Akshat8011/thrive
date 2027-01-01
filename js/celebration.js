/* =====================================================================
   THRIVE — SMOOTH CELEBRATION ENGINE v54 (Shared: /tablet & /utkarsh)
   Rock-solid 60 FPS even on rapid taps & Samsung Galaxy Tab A 10.1:
   • Single reused AudioContext (never freezes on rapid clicks)
   • Strict hard particle caps + cancelled timers on replay/close
   • Zero emoji fillText(), zero per-frame radial gradients, zero blur
   • Exotic firework shells (Heart, Saturn, Star, Willow, Chrysanthemum)
   • Clean, classic minimal Victory Card (v52 aesthetic)
   ===================================================================== */
(function () {
    'use strict';

    const CSS_ID = 'thrive-celebrate-v54-css';
    const MAX_CONFETTI = 140;
    const MAX_SPARKS = 220;
    const MAX_ROCKETS = 5;
    const MAX_RINGS = 8;

    const PALETTES = {
        victory: ['#FFD166', '#38BDF8', '#A78BFA', '#34D399', '#FB7185', '#FFFFFF'],
        gold:    ['#FFD700', '#FDE047', '#F59E0B', '#FFF7D6', '#FFFFFF'],
        emerald: ['#34D399', '#10B981', '#FDE047', '#38BDF8', '#FFFFFF']
    };

    const COPY = {
        focus: {
            emoji: '🏆', kicker: 'DEEP FOCUS COMPLETE',
            titles: [
                'Locked In. Unstoppable.',
                'Pure Discipline. Real Progress.',
                'One Block Closer to Mastery.',
                'That’s Championship Focus.'
            ],
            quotes: [
                'Every uninterrupted minute compounds into extraordinary results.',
                'Consistency beats talent when talent takes breaks.',
                'Most people scroll. You showed up and built momentum.',
                'Small daily victories quietly create unstoppable confidence.'
            ]
        },
        segment: {
            emoji: '🎯', kicker: 'SEGMENT GOAL CRUSHED',
            titles: [
                'Goal Crushed. Promise Kept.',
                'You Said You’d Do It — You Did.',
                'Momentum Unlocked.'
            ],
            quotes: [
                'Keeping promises to yourself is how unbreakable confidence is built.',
                'Checkmark earned. Carry this fire straight into the next block.'
            ]
        },
        goal: {
            emoji: '🚀', kicker: 'GOAL ACHIEVED',
            titles: [
                'Milestone Conquered!',
                'Target Achieved. Level Up!',
                'Huge Win — Own This Moment.'
            ],
            quotes: [
                'You turned an intention into reality. Keep raising the bar.',
                'Let this win sink in — you’re far more capable than you think.'
            ]
        },
        mit: {
            emoji: '👑', kicker: '#1 PRIORITY DONE',
            titles: [
                'Most Important Task Crushed!',
                'You Won the Day Already.'
            ],
            quotes: [
                'Finishing your #1 priority turns everything else into bonus points.'
            ]
        },
        preview: {
            emoji: '✨', kicker: 'VICTORY MODE',
            titles: [
                'You’re Built for Big Wins.',
                'Confidence Looks Good on You.',
                'Locked, Loaded & Ready.'
            ],
            quotes: [
                'Every focus block and goal you complete deserves a real celebration.',
                'Celebrate progress often — momentum loves positive energy.'
            ]
        }
    };

    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    function injectCSS() {
        if (document.getElementById(CSS_ID)) return;
        const st = document.createElement('style');
        st.id = CSS_ID;
        st.textContent = `
        .tc-canvas {
            position: fixed; inset: 0; width: 100vw; height: 100vh;
            pointer-events: none; z-index: 10020; display: block;
        }
        .tc-overlay {
            position: fixed; inset: 0; z-index: 10010;
            background: rgba(4, 6, 12, 0.72);
            display: flex; align-items: center; justify-content: center;
            padding: 16px; opacity: 0; transition: opacity 0.24s ease;
        }
        .tc-overlay.show { opacity: 1; }
        .tc-card {
            position: relative; width: min(420px, 100%);
            background: #121622;
            color: #F8FAFC;
            border: 1px solid rgba(255, 209, 102, 0.42);
            border-radius: 26px; padding: 28px 24px 22px;
            text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px;
            box-shadow: 0 24px 64px rgba(0, 0, 0, 0.62);
            transform: translateY(18px) scale(0.95);
            transition: transform 0.34s cubic-bezier(0.22, 1.28, 0.36, 1);
        }
        .tc-overlay.show .tc-card { transform: translateY(0) scale(1); }
        .tc-emblem {
            width: 72px; height: 72px; border-radius: 50%;
            display: grid; place-items: center; font-size: 2.3rem;
            background: rgba(255, 209, 102, 0.16);
            border: 1.5px solid rgba(255, 209, 102, 0.58);
            box-shadow: 0 8px 24px rgba(255, 209, 102, 0.18);
        }
        .tc-kicker {
            font-family: 'JetBrains Mono', monospace; font-size: 0.65rem; font-weight: 800;
            letter-spacing: 0.15em; text-transform: uppercase;
            padding: 4px 12px; border-radius: 99px;
            background: rgba(255, 209, 102, 0.14); color: #FFD166;
            border: 1px solid rgba(255, 209, 102, 0.32);
        }
        .tc-title {
            margin: 0; font-family: 'Outfit', system-ui, sans-serif;
            font-size: clamp(1.42rem, 4.4vw, 1.82rem); font-weight: 800;
            letter-spacing: -0.025em; line-height: 1.14; color: #FFFFFF;
        }
        .tc-sub { font-size: 0.88rem; font-weight: 600; color: #38BDF8; max-width: 330px; line-height: 1.35; }
        .tc-stats {
            display: grid; grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
            gap: 8px; width: 100%; margin: 2px 0;
        }
        .tc-stat {
            padding: 9px 6px; border-radius: 13px;
            background: rgba(255, 255, 255, 0.055); border: 1px solid rgba(255, 255, 255, 0.09);
        }
        .tc-stat b {
            display: block; font-family: 'JetBrains Mono', monospace;
            font-size: 1.04rem; font-weight: 800; color: #FFD166;
        }
        .tc-stat small {
            font-size: 0.61rem; text-transform: uppercase; letter-spacing: 0.08em;
            color: rgba(248, 250, 252, 0.6); font-weight: 700;
        }
        .tc-quote {
            margin: 2px 0 4px; font-family: 'Instrument Serif', Georgia, serif; font-style: italic;
            font-size: 1.12rem; line-height: 1.32; color: rgba(248, 250, 252, 0.86); max-width: 350px;
        }
        .tc-actions { display: flex; gap: 8px; width: 100%; margin-top: 4px; flex-wrap: wrap; }
        .tc-btn {
            flex: 1 1 136px; padding: 11px 15px; border-radius: 13px;
            font-weight: 800; font-size: 0.85rem; cursor: pointer;
            transition: transform 0.1s;
        }
        .tc-btn:active { transform: scale(0.97); }
        .tc-btn-primary {
            border: none; color: #0A0C10;
            background: linear-gradient(135deg, #FFD166 0%, #F59E0B 100%);
        }
        .tc-btn-ghost {
            border: 1px solid rgba(255, 255, 255, 0.18);
            background: rgba(255, 255, 255, 0.07); color: #F8FAFC;
        }
        @media (max-width: 480px) {
            .tc-card { padding: 22px 18px 18px; border-radius: 22px; }
            .tc-emblem { width: 64px; height: 64px; font-size: 2rem; }
            .tc-btn { flex: 1 1 100%; }
        }
        `;
        document.head.appendChild(st);
    }

    /* ===== SINGLE REUSED AUDIOCONTEXT (NEVER FREEZES) ===== */
    let _audioCtx = null;
    function getAudioCtx() {
        try {
            if (!_audioCtx) {
                const Ctx = window.AudioContext || window.webkitAudioContext;
                if (!Ctx) return null;
                _audioCtx = new Ctx();
            }
            if (_audioCtx.state === 'suspended') _audioCtx.resume().catch(() => {});
            return _audioCtx;
        } catch { return null; }
    }
    let _lastSoundAt = 0;
    function playFanfare() {
        const nowMs = Date.now();
        if (nowMs - _lastSoundAt < 250) return;
        _lastSoundAt = nowMs;
        const ctx = getAudioCtx(); if (!ctx) return;
        const now = ctx.currentTime;
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            try {
                const o = ctx.createOscillator(), g = ctx.createGain();
                o.type = i === 3 ? 'triangle' : 'sine';
                o.frequency.value = f;
                const t = now + i * 0.08;
                g.gain.setValueAtTime(0.0001, t);
                g.gain.exponentialRampToValueAtTime(i === 3 ? 0.11 : 0.075, t + 0.02);
                g.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);
                o.connect(g).connect(ctx.destination);
                o.start(t); o.stop(t + 0.65);
            } catch {}
        });
    }
    let _lastPopAt = 0;
    function playPop() {
        const nowMs = Date.now();
        if (nowMs - _lastPopAt < 180) return;
        _lastPopAt = nowMs;
        const ctx = getAudioCtx(); if (!ctx) return;
        try {
            const now = ctx.currentTime;
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = 'sine';
            o.frequency.setValueAtTime(140, now);
            o.frequency.exponentialRampToValueAtTime(42, now + 0.18);
            g.gain.setValueAtTime(0.07, now);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
            o.connect(g).connect(ctx.destination);
            o.start(now); o.stop(now + 0.21);
        } catch {}
    }

    /* ===== LIGHTWEIGHT 60 FPS SINGLE-CANVAS ENGINE ===== */
    let _canvas = null, _ctx = null, _raf = 0, _W = 0, _H = 0;
    let _confetti = [], _rockets = [], _sparks = [], _rings = [], _timers = [];
    let _lastShowAt = 0;

    function clearTimers() {
        for (let i = 0; i < _timers.length; i++) clearTimeout(_timers[i]);
        _timers = [];
    }

    function ensureCanvas() {
        if (!_canvas || !document.body.contains(_canvas)) {
            _canvas = document.createElement('canvas');
            _canvas.className = 'tc-canvas';
            _canvas.setAttribute('aria-hidden', 'true');
            document.body.appendChild(_canvas);
            _ctx = _canvas.getContext('2d');
        }
        const dpr = Math.min(1.25, window.devicePixelRatio || 1);
        const w = window.innerWidth, h = window.innerHeight;
        if (w !== _W || h !== _H) {
            _W = w; _H = h;
            _canvas.width = Math.round(w * dpr);
            _canvas.height = Math.round(h * dpr);
            _canvas.style.width = w + 'px';
            _canvas.style.height = h + 'px';
            _ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
    }

    function spawnConfetti(ox, oy, count, colors, spreadDeg, angleDeg, power) {
        const room = MAX_CONFETTI - _confetti.length;
        if (room <= 0) return;
        const n = Math.min(count, room);
        const base = (angleDeg * Math.PI) / 180, spread = (spreadDeg * Math.PI) / 180;
        for (let i = 0; i < n; i++) {
            const ang = base + (Math.random() - 0.5) * spread;
            const spd = power * (0.45 + Math.random() * 0.78);
            const r = Math.random();
            _confetti.push({
                x: ox, y: oy,
                vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 2,
                w: 7 + Math.random() * 7, h: 4 + Math.random() * 4,
                ribbon: r > 0.65, round: r < 0.16,
                color: pick(colors),
                rot: Math.random() * Math.PI * 2, rotV: (Math.random() - 0.5) * 0.22,
                tilt: Math.random() * Math.PI * 2, tiltV: 0.09 + Math.random() * 0.12,
                life: 1, decay: 0.0055 + Math.random() * 0.0035
            });
        }
    }

    function launchRocket(xFrac, yFrac, colors, kind) {
        if (_rockets.length >= MAX_ROCKETS) return;
        const tx = _W * xFrac, ty = _H * yFrac;
        const sx = tx + (Math.random() - 0.5) * 110, sy = _H + 10;
        const vy = -Math.sqrt(2 * 0.26 * Math.max(120, sy - ty));
        const flight = Math.max(16, Math.abs(vy / 0.26));
        _rockets.push({
            x: sx, y: sy, vx: (tx - sx) / flight, vy, ty,
            color: pick(colors), colors,
            kind: kind || pick(['chrysanthemum', 'heart', 'saturn', 'star', 'willow'])
        });
    }

    function addSpark(x, y, vx, vy, color, grav, drag, decay, size) {
        if (_sparks.length >= MAX_SPARKS) return;
        _sparks.push({ x, y, px: x, py: y, vx, vy, color, grav, drag, life: 1, decay, size });
    }

    function explode(r) {
        playPop();
        if (_rings.length < MAX_RINGS) {
            _rings.push({ x: r.x, y: r.y, rad: 8, maxR: 78, color: r.color, life: 0.75 });
        }
        const { x, y, colors, kind } = r;
        if (kind === 'heart') {
            for (let i = 0; i < 32; i++) {
                const t = (Math.PI * 2 * i) / 32;
                const hx = 16 * Math.pow(Math.sin(t), 3);
                const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
                addSpark(x, y, hx * 0.30, hy * 0.30, i % 4 === 0 ? '#FFE699' : '#FF5E7E', 0.035, 0.96, 0.015, 3);
            }
        } else if (kind === 'saturn') {
            const c1 = pick(colors), c2 = pick(colors);
            for (let i = 0; i < 20; i++) {
                const a = (Math.PI * 2 * i) / 20;
                addSpark(x, y, Math.cos(a) * 3.5, Math.sin(a) * 3.5, c1, 0.04, 0.955, 0.016, 2.6);
            }
            for (let i = 0; i < 24; i++) {
                const a = (Math.PI * 2 * i) / 24;
                const rx = Math.cos(a) * 6.8, ry = Math.sin(a) * 2.1;
                addSpark(x, y, rx * 0.94 + ry * 0.34, -rx * 0.34 + ry * 0.94, c2, 0.025, 0.96, 0.015, 2.5);
            }
        } else if (kind === 'star') {
            const pts = 5, c1 = pick(colors);
            for (let i = 0; i < 35; i++) {
                const seg = (i / 35) * pts * 2, idx = Math.floor(seg), f = seg - idx;
                const r0 = idx % 2 === 0 ? 6.5 : 2.9, r1 = idx % 2 === 0 ? 2.9 : 6.5;
                const a0 = (idx * Math.PI) / pts - Math.PI / 2, a1 = ((idx + 1) * Math.PI) / pts - Math.PI / 2;
                addSpark(x, y, Math.cos(a0) * r0 * (1 - f) + Math.cos(a1) * r1 * f, Math.sin(a0) * r0 * (1 - f) + Math.sin(a1) * r1 * f, i % 5 === 0 ? '#FFFFFF' : c1, 0.035, 0.96, 0.015, 2.9);
            }
        } else if (kind === 'willow') {
            for (let i = 0; i < 36; i++) {
                const a = Math.random() * Math.PI * 2, s = 1.8 + Math.random() * 4.4;
                addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, i % 3 === 0 ? '#FFF7D6' : '#FFD166', 0.095, 0.965, 0.012, 2.3);
            }
        } else {
            for (let i = 0; i < 36; i++) {
                const a = (Math.PI * 2 * i) / 36 + (Math.random() - 0.5) * 0.14;
                const s = 2.6 + Math.random() * 3.8;
                addSpark(x, y, Math.cos(a) * s, Math.sin(a) * s, i % 4 === 0 ? '#FFFFFF' : pick(colors), 0.06, 0.955, 0.016, 2.6);
            }
        }
    }

    function step() {
        const ctx = _ctx; if (!ctx) return;
        ctx.clearRect(0, 0, _W, _H);

        // Shockwave rings
        ctx.lineWidth = 2;
        for (let i = _rings.length - 1; i >= 0; i--) {
            const rg = _rings[i];
            rg.life -= 0.048;
            if (rg.life <= 0) { _rings.splice(i, 1); continue; }
            rg.rad += (rg.maxR - rg.rad) * 0.16;
            ctx.globalAlpha = rg.life * 0.42;
            ctx.strokeStyle = rg.color;
            ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.rad, 0, Math.PI * 2); ctx.stroke();
        }

        // Rising rockets (simple fast line tail)
        for (let i = _rockets.length - 1; i >= 0; i--) {
            const r = _rockets[i];
            const px = r.x, py = r.y;
            r.x += r.vx; r.y += r.vy; r.vy += 0.26;
            ctx.globalAlpha = 0.85;
            ctx.strokeStyle = r.color; ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.moveTo(px, py + 12); ctx.lineTo(r.x, r.y); ctx.stroke();
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath(); ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2); ctx.fill();
            if (r.vy >= -0.6 || r.y <= r.ty) { explode(r); _rockets.splice(i, 1); }
        }

        // Crisp spark lines (no expensive composite mode or radial gradients!)
        ctx.lineCap = 'round';
        for (let i = _sparks.length - 1; i >= 0; i--) {
            const p = _sparks[i];
            p.life -= p.decay;
            if (p.life <= 0) { _sparks.splice(i, 1); continue; }
            p.px = p.x; p.py = p.y;
            p.vx *= p.drag; p.vy *= p.drag; p.vy += p.grav;
            p.x += p.vx; p.y += p.vy;
            ctx.globalAlpha = p.life;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size;
            ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
        }

        // Smooth tumbling confetti & ribbons
        for (let i = _confetti.length - 1; i >= 0; i--) {
            const c = _confetti[i];
            c.life -= c.decay;
            if (c.life <= 0 || c.y > _H + 40) { _confetti.splice(i, 1); continue; }
            c.vx *= 0.985; c.vy += 0.22;
            c.x += c.vx + Math.sin(c.tilt) * 0.7; c.y += c.vy;
            c.rot += c.rotV; c.tilt += c.tiltV;
            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate(c.rot);
            ctx.globalAlpha = Math.min(1, c.life * 1.4);
            ctx.fillStyle = c.color;
            if (c.round) {
                ctx.beginPath(); ctx.arc(0, 0, c.h * 0.55, 0, Math.PI * 2); ctx.fill();
            } else if (c.ribbon) {
                ctx.fillRect(-c.w * 0.85, -c.h * 0.2, c.w * 1.7, Math.max(1.8, c.h * 0.45 * Math.abs(Math.cos(c.tilt))));
            } else {
                ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, Math.max(1.8, c.h * Math.abs(Math.cos(c.tilt))));
            }
            ctx.restore();
        }
        ctx.globalAlpha = 1;

        if (_confetti.length || _rockets.length || _sparks.length || _rings.length) {
            _raf = requestAnimationFrame(step);
        } else {
            _raf = 0;
            if (_canvas) { _canvas.remove(); _canvas = null; _ctx = null; _W = 0; _H = 0; }
        }
    }

    function launchShow(paletteName = 'victory') {
        const now = Date.now();
        if (now - _lastShowAt < 260) return; // prevent rapid-click pileup
        _lastShowAt = now;
        clearTimers();
        injectCSS();
        ensureCanvas();
        const colors = PALETTES[paletteName] || PALETTES.victory;

        // Wave 0: Twin side confetti cannons + instant Saturn & Heart rockets
        spawnConfetti(0, _H * 0.72, 36, colors, 54, -50, 18);
        spawnConfetti(_W, _H * 0.72, 36, colors, 54, -130, 18);
        launchRocket(0.24, 0.24, colors, 'heart');
        launchRocket(0.76, 0.24, colors, 'star');

        // Wave 1: Center Saturn shell
        _timers.push(setTimeout(() => { if (_canvas) launchRocket(0.50, 0.19, colors, 'saturn'); }, 350));

        // Wave 2: Golden Willow duet + light confetti drift
        _timers.push(setTimeout(() => {
            if (!_canvas) return;
            launchRocket(0.20, 0.22, PALETTES.gold, 'willow');
            launchRocket(0.80, 0.22, colors, 'chrysanthemum');
            spawnConfetti(_W * 0.5, _H * 0.03, 30, colors, 145, 90, 8);
        }, 1050));

        if (!_raf) _raf = requestAnimationFrame(step);
    }

    let _activeOverlay = null;
    function celebrate(opts = {}) {
        injectCSS();
        const kind = opts.kind || 'focus';
        const cfg = COPY[kind] || COPY.focus;
        const title = opts.title || pick(cfg.titles);
        const subtitle = opts.subtitle || '';
        const quote = opts.quote || pick(cfg.quotes);
        const emoji = opts.emoji || cfg.emoji;
        const kicker = opts.kicker || cfg.kicker;
        const stats = Array.isArray(opts.stats) ? opts.stats.filter(s => s && s.value !== undefined) : [];
        const palette = opts.palette || (kind === 'goal' || kind === 'segment' ? 'emerald' : (kind === 'mit' ? 'gold' : 'victory'));

        if (opts.sound !== false) playFanfare();
        launchShow(palette);

        if (_activeOverlay) { _activeOverlay.remove(); _activeOverlay = null; }
        const ov = document.createElement('div');
        ov.className = 'tc-overlay';
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.innerHTML = `
            <div class="tc-card">
                <div class="tc-emblem" aria-hidden="true">${esc(emoji)}</div>
                <span class="tc-kicker">${esc(kicker)}</span>
                <h2 class="tc-title">${esc(title)}</h2>
                ${subtitle ? `<div class="tc-sub">${esc(subtitle)}</div>` : ''}
                ${stats.length ? `<div class="tc-stats">${stats.map(s => `<div class="tc-stat"><b>${esc(s.value)}</b><small>${esc(s.label)}</small></div>`).join('')}</div>` : ''}
                <p class="tc-quote">“${esc(quote)}”</p>
                <div class="tc-actions">
                    <button type="button" class="tc-btn tc-btn-ghost" data-tc="replay">🎆 More Fireworks</button>
                    <button type="button" class="tc-btn tc-btn-primary" data-tc="close">Keep Going →</button>
                </div>
            </div>`;
        const close = () => {
            ov.classList.remove('show');
            setTimeout(() => { ov.remove(); if (_activeOverlay === ov) _activeOverlay = null; }, 200);
        };
        ov.querySelector('[data-tc="close"]').onclick = close;
        ov.querySelector('[data-tc="replay"]').onclick = () => {
            playFanfare();
            launchShow(pick(['victory', 'gold', 'emerald']));
        };
        ov.onclick = e => { if (e.target === ov) close(); };
        const onKey = e => {
            if (e.key === 'Escape' || e.key === 'Enter') {
                window.removeEventListener('keydown', onKey);
                close();
            }
        };
        window.addEventListener('keydown', onKey);
        document.body.appendChild(ov);
        _activeOverlay = ov;
        requestAnimationFrame(() => ov.classList.add('show'));
    }

    window.ThriveCelebrate = { celebrate, burst: launchShow, fireworks: launchShow, playFanfare };
})();
