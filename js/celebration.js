/* =====================================================================
   THRIVE — SHOWSTOPPER CELEBRATION ENGINE v53 (Shared: /tablet & /utkarsh)
   6 exotic firework shells (Heart, Saturn, Spiral Galaxy, Crackle
   Chrysanthemum, Golden Willow, Starburst) • Wavy foil streamers •
   Emoji cannons • Tap-anywhere sky fireworks • Jackpot count-up stats •
   HYPE combo escalator • Theme switcher • Synthesized boom/crackle/fanfare
   GPU-light (single canvas, DPR <= 1.5, zero blur, 60 FPS on Tab A 10.1)
   ===================================================================== */
(function () {
    'use strict';

    const CSS_ID = 'thrive-celebrate-v53-css';
    const PALETTES = {
        gala:    { label: 'Gold Gala',  colors: ['#FFD700', '#FFF1A8', '#F59E0B', '#FB7185', '#FFFFFF', '#FDE047'] },
        tokyo:   { label: 'Neon Tokyo', colors: ['#22D3EE', '#E879F9', '#818CF8', '#38BDF8', '#F472B6', '#FFFFFF'] },
        emerald: { label: 'Emerald',    colors: ['#34D399', '#10B981', '#FDE047', '#38BDF8', '#A7F3D0', '#FFFFFF'] },
        party:   { label: 'Party Mode', colors: ['#FF5E7E', '#FFD166', '#06D6A0', '#118AB2', '#C77DFF', '#FFFFFF'] }
    };

    const COPY = {
        focus: {
            emoji: '🏆', xp: '+150 XP', kicker: 'DEEP FOCUS COMPLETE',
            titles: [
                'Locked In. Unstoppable.',
                'Pure Discipline. Pure Gold.',
                'Championship Focus Mode!',
                'You Just Outworked Yesterday.',
                'That’s Main-Character Focus.'
            ],
            quotes: [
                'Most people scroll for an hour. You just built your future.',
                'Quiet reps today. Loud results tomorrow.',
                'Momentum is yours — don’t be shocked how far this takes you.',
                'Every uninterrupted minute upgrades who you are becoming.',
                'Confidence isn’t wished for. You literally just earned it.'
            ]
        },
        segment: {
            emoji: '🎯', xp: '+100 XP', kicker: 'SEGMENT GOAL CRUSHED',
            titles: [
                'Bullseye! Goal Crushed.',
                'Promise Made. Promise Kept.',
                'Clean Execution. Zero Excuses.',
                'Target Locked & Destroyed!'
            ],
            quotes: [
                'Every promise you keep to yourself makes you 10× more unstoppable.',
                'Finish the plan, feel the rush, carry that fire forward.',
                'You didn’t just sit there — you actually conquered it.'
            ]
        },
        goal: {
            emoji: '🚀', xp: '+250 XP', kicker: 'GOAL CONQUERED',
            titles: [
                'Milestone Conquered!',
                'Level Up — Huge Win!',
                'Dream → Plan → DONE.',
                'Standing Ovation Earned!'
            ],
            quotes: [
                'Remember this feeling next time something feels hard — you’ve got proof.',
                'That checkmark is real evidence that you follow through.',
                'Take a deep breath and own this victory. You earned every spark.'
            ]
        },
        mit: {
            emoji: '👑', xp: '+200 XP', kicker: '#1 PRIORITY CRUSHED',
            titles: [
                'Day Won. Crown Earned.',
                'Big Rock Moved! Legend.',
                'Top Priority Obliterated!'
            ],
            quotes: [
                'Handling your #1 task first turns the entire day into a victory lap.',
                'Clarity + courage = results. Well played, champion.'
            ]
        },
        preview: {
            emoji: '🎆', xp: '+500 HYPE', kicker: 'VICTORY SHOWCASE',
            titles: [
                'You’re Built for Big Wins.',
                'Confidence Looks Electric.',
                'Cue the Fireworks!'
            ],
            quotes: [
                'Tap anywhere on the sky to launch custom fireworks — celebrate every win big!',
                'Big focus blocks deserve a show this unforgettable.'
            ]
        }
    };

    const HYPE_LABELS = ['', 'NICE!', 'ON FIRE!', 'MEGA SHOW!', 'UNSTOPPABLE!', 'LEGENDARY!'];
    const EMOJIS = ['🔥', '🏆', '⚡', '🎯', '👑', '💎', '✨'];
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    function injectCSS() {
        if (document.getElementById(CSS_ID)) return;
        const st = document.createElement('style');
        st.id = CSS_ID;
        st.textContent = `
        .tc-canvas {
            position: fixed; inset: 0; width: 100vw; height: 100vh;
            pointer-events: none; z-index: 10025; display: block;
        }
        .tc-overlay {
            position: fixed; inset: 0; z-index: 10010;
            background: radial-gradient(circle at 50% 42%, rgba(255,215,0,0.12), rgba(4,6,14,0.78) 70%);
            display: flex; align-items: center; justify-content: center;
            padding: 16px; opacity: 0; transition: opacity 0.25s ease;
            cursor: crosshair;
        }
        .tc-overlay.show { opacity: 1; }
        .tc-hint {
            position: fixed; bottom: max(18px, env(safe-area-inset-bottom)); left: 50%;
            transform: translateX(-50%); z-index: 10030; pointer-events: none;
            font-family: 'JetBrains Mono', monospace; font-size: 0.68rem; font-weight: 700;
            letter-spacing: 0.08em; color: rgba(255,255,255,0.72);
            background: rgba(10,12,20,0.68); padding: 5px 14px; border-radius: 99px;
            border: 1px solid rgba(255,255,255,0.14); white-space: nowrap;
        }
        .tc-card {
            position: relative; width: min(450px, 100%); cursor: default;
            background: linear-gradient(160deg, #161A29 0%, #0C0F18 100%);
            color: #F8FAFC; border-radius: 30px; padding: 26px 22px 20px;
            text-align: center; display: flex; flex-direction: column; align-items: center; gap: 11px;
            border: 1.5px solid rgba(255,215,0,0.52);
            box-shadow: 0 30px 85px rgba(0,0,0,0.72), 0 0 42px rgba(255,209,102,0.18), 0 0 0 1px rgba(255,255,255,0.08) inset;
            transform: translateY(26px) scale(0.88);
            transition: transform 0.44s cubic-bezier(0.2, 1.48, 0.36, 1);
            overflow: hidden;
        }
        .tc-overlay.show .tc-card { transform: translateY(0) scale(1); }
        .tc-card.tc-bump { animation: tcBump 0.22s ease; }
        @keyframes tcBump {
            0%   { transform: scale(1); }
            45%  { transform: scale(1.035) rotate(-0.6deg); }
            100% { transform: scale(1) rotate(0deg); }
        }
        /* Sweeping holographic foil sheen */
        .tc-sheen {
            position: absolute; inset: -40%; pointer-events: none;
            background: linear-gradient(115deg, transparent 38%, rgba(255,255,255,0.10) 48%, rgba(255,215,0,0.14) 52%, transparent 62%);
            transform: translateX(-65%);
            animation: tcSheen 3.4s ease-in-out infinite;
        }
        @keyframes tcSheen {
            0%   { transform: translateX(-65%); }
            55%  { transform: translateX(65%); }
            100% { transform: translateX(65%); }
        }
        .tc-top-row {
            position: relative; z-index: 2; width: 100%;
            display: flex; justify-content: space-between; align-items: center; gap: 8px;
        }
        .tc-xp-pill {
            font-family: 'JetBrains Mono', monospace; font-size: 0.64rem; font-weight: 800;
            padding: 4px 10px; border-radius: 99px; letter-spacing: 0.08em;
            background: linear-gradient(135deg, rgba(16,185,129,0.22), rgba(56,189,248,0.20));
            border: 1px solid rgba(52,211,153,0.45); color: #6EE7B7;
        }
        .tc-mute {
            width: 30px; height: 30px; border-radius: 50%; cursor: pointer;
            background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16);
            color: #fff; font-size: 0.82rem; display: grid; place-items: center;
        }
        .tc-emblem-wrap {
            position: relative; z-index: 2; width: 92px; height: 92px; display: grid; place-items: center;
        }
        .tc-orbit {
            position: absolute; inset: 0; border-radius: 50%;
            border: 2px dashed rgba(255,215,0,0.45);
            animation: tcSpin 9s linear infinite;
        }
        .tc-orbit::before {
            content: '✦'; position: absolute; top: -8px; left: 50%; transform: translateX(-50%);
            color: #FFD700; font-size: 0.9rem;
        }
        @keyframes tcSpin { to { transform: rotate(360deg); } }
        .tc-emblem {
            width: 72px; height: 72px; border-radius: 50%;
            display: grid; place-items: center; font-size: 2.3rem;
            background: linear-gradient(145deg, rgba(255,215,0,0.32), rgba(56,189,248,0.18));
            border: 2px solid rgba(255,215,0,0.78);
            box-shadow: 0 0 32px rgba(255,215,0,0.36);
            animation: tcBounce 0.72s cubic-bezier(0.2, 1.7, 0.32, 1) both;
        }
        @keyframes tcBounce {
            0%   { transform: scale(0.2) rotate(-25deg); opacity: 0; }
            65%  { transform: scale(1.16) rotate(6deg); opacity: 1; }
            100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        .tc-kicker {
            position: relative; z-index: 2;
            font-family: 'JetBrains Mono', monospace; font-size: 0.64rem; font-weight: 800;
            letter-spacing: 0.16em; text-transform: uppercase;
            padding: 4px 12px; border-radius: 99px;
            background: rgba(255,215,0,0.15); color: #FFD166;
            border: 1px solid rgba(255,215,0,0.38);
        }
        .tc-title {
            position: relative; z-index: 2; margin: 0;
            font-family: 'Outfit', system-ui, sans-serif;
            font-size: clamp(1.5rem, 4.8vw, 2rem); font-weight: 800;
            letter-spacing: -0.03em; line-height: 1.08;
            background: linear-gradient(135deg, #FFFFFF 0%, #FFE699 55%, #7DD3FC 100%);
            -webkit-background-clip: text; background-clip: text; color: transparent;
        }
        .tc-sub {
            position: relative; z-index: 2;
            font-size: 0.88rem; font-weight: 600; color: #7DD3FC; max-width: 350px;
        }
        .tc-hype {
            position: relative; z-index: 2; display: inline-flex; align-items: center; gap: 6px;
            padding: 4px 12px; border-radius: 99px; font-family: 'JetBrains Mono', monospace;
            font-size: 0.72rem; font-weight: 800;
            background: linear-gradient(135deg, #FF5E7E, #F59E0B); color: #fff;
            box-shadow: 0 4px 16px rgba(255,94,126,0.38);
        }
        .tc-hype.hidden { display: none; }
        .tc-stats {
            position: relative; z-index: 2;
            display: grid; grid-template-columns: repeat(auto-fit, minmax(76px, 1fr));
            gap: 8px; width: 100%;
        }
        .tc-stat {
            padding: 9px 6px; border-radius: 14px;
            background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
        }
        .tc-stat b {
            display: block; font-family: 'JetBrains Mono', monospace;
            font-size: 1.08rem; font-weight: 800; color: #FFD166;
        }
        .tc-stat small {
            font-size: 0.6rem; text-transform: uppercase; letter-spacing: 0.08em;
            color: rgba(248,250,252,0.62); font-weight: 700;
        }
        .tc-quote {
            position: relative; z-index: 2; margin: 2px 0;
            font-family: 'Instrument Serif', Georgia, serif; font-style: italic;
            font-size: 1.16rem; line-height: 1.3; color: rgba(248,250,252,0.92); max-width: 370px;
        }
        .tc-themes {
            position: relative; z-index: 2; display: flex; gap: 5px; flex-wrap: wrap; justify-content: center;
        }
        .tc-tchip {
            padding: 4px 9px; border-radius: 99px; font-size: 0.66rem; font-weight: 700;
            background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.14);
            color: rgba(255,255,255,0.82); cursor: pointer;
        }
        .tc-tchip.active { background: rgba(255,215,0,0.22); border-color: #FFD166; color: #FFD166; }
        .tc-actions {
            position: relative; z-index: 2; display: flex; gap: 8px; width: 100%; margin-top: 2px; flex-wrap: wrap;
        }
        .tc-btn {
            flex: 1 1 140px; padding: 12px 16px; border-radius: 14px;
            font-weight: 800; font-size: 0.86rem; cursor: pointer; transition: transform 0.12s;
        }
        .tc-btn:active { transform: scale(0.96); }
        .tc-btn-primary {
            border: none; color: #0A0C10;
            background: linear-gradient(135deg, #FFE066 0%, #F59E0B 100%);
            box-shadow: 0 8px 24px rgba(245,158,11,0.38);
        }
        .tc-btn-ghost {
            border: 1px solid rgba(255,255,255,0.22);
            background: rgba(255,255,255,0.09); color: #F8FAFC;
        }
        @media (max-width: 480px) {
            .tc-card { padding: 20px 16px 16px; border-radius: 24px; gap: 9px; }
            .tc-emblem-wrap { width: 78px; height: 78px; }
            .tc-emblem { width: 62px; height: 62px; font-size: 1.95rem; }
            .tc-btn { flex: 1 1 100%; }
            .tc-hint { display: none; }
        }
        `;
        document.head.appendChild(st);
    }

    /* ===== SYNTHESIZED AUDIO: FANFARE + FIREWORK BOOM + CRACKLE ===== */
    let _muted = false;
    function getCtx() {
        try {
            const C = window.AudioContext || window.webkitAudioContext;
            if (!C) return null;
            const ctx = new C();
            if (ctx.state === 'suspended') ctx.resume();
            return ctx;
        } catch { return null; }
    }
    function playFanfare(combo = 1) {
        if (_muted) return;
        const ctx = getCtx(); if (!ctx) return;
        const now = ctx.currentTime;
        const shift = Math.pow(1.06, Math.min(6, combo - 1));
        [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5].forEach((f, i) => {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = i >= 4 ? 'triangle' : 'sine';
            o.frequency.value = f * shift;
            const t = now + i * 0.075;
            g.gain.setValueAtTime(0.0001, t);
            g.gain.exponentialRampToValueAtTime(i >= 4 ? 0.11 : 0.075, t + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, t + 0.78);
            o.connect(g).connect(ctx.destination);
            o.start(t); o.stop(t + 0.82);
        });
        setTimeout(() => { try { ctx.close(); } catch {} }, 1900);
    }
    function playBoom() {
        if (_muted) return;
        const ctx = getCtx(); if (!ctx) return;
        try {
            const now = ctx.currentTime;
            // Soft low thump
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = 'sine';
            o.frequency.setValueAtTime(125, now);
            o.frequency.exponentialRampToValueAtTime(34, now + 0.24);
            g.gain.setValueAtTime(0.11, now);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
            o.connect(g).connect(ctx.destination);
            o.start(now); o.stop(now + 0.28);
            // Shimmer crackle burst
            const len = Math.floor(ctx.sampleRate * 0.22);
            const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
            for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2) * (Math.random() > 0.75 ? 1 : 0.25);
            const src = ctx.createBufferSource(); src.buffer = buf;
            const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800;
            const gn = ctx.createGain(); gn.gain.value = 0.07;
            src.connect(hp).connect(gn).connect(ctx.destination);
            src.start(now);
            setTimeout(() => { try { ctx.close(); } catch {} }, 500);
        } catch {}
    }

    /* ===== 60 FPS SINGLE-CANVAS VFX ENGINE ===== */
    let _canvas = null, _ctx = null, _raf = 0, _W = 0, _H = 0;
    let _confetti = [], _rockets = [], _sparks = [], _rings = [], _emojis = [], _timers = [];
    let _currentCard = null;

    function ensureCanvas() {
        if (!_canvas || !document.body.contains(_canvas)) {
            _canvas = document.createElement('canvas');
            _canvas.className = 'tc-canvas';
            _canvas.setAttribute('aria-hidden', 'true');
            document.body.appendChild(_canvas);
            _ctx = _canvas.getContext('2d');
        }
        const dpr = Math.min(1.5, window.devicePixelRatio || 1);
        _W = window.innerWidth; _H = window.innerHeight;
        _canvas.width = Math.round(_W * dpr);
        _canvas.height = Math.round(_H * dpr);
        _canvas.style.width = _W + 'px';
        _canvas.style.height = _H + 'px';
        _ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function bumpCard() {
        if (!_currentCard) return;
        _currentCard.classList.remove('tc-bump');
        void _currentCard.offsetWidth;
        _currentCard.classList.add('tc-bump');
    }

    function spawnConfetti(ox, oy, count, colors, spreadDeg = 68, angleDeg = -90, power = 16) {
        const base = (angleDeg * Math.PI) / 180, spread = (spreadDeg * Math.PI) / 180;
        const shapes = ['rect', 'ribbon', 'ribbon', 'circle', 'diamond', 'star'];
        for (let i = 0; i < count; i++) {
            const ang = base + (Math.random() - 0.5) * spread;
            const spd = power * (0.4 + Math.random() * 0.9);
            _confetti.push({
                x: ox, y: oy,
                vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - Math.random() * 3,
                w: 8 + Math.random() * 10, h: 4 + Math.random() * 6,
                shape: pick(shapes), color: pick(colors),
                rot: Math.random() * Math.PI * 2, rotV: (Math.random() - 0.5) * 0.25,
                tilt: Math.random() * Math.PI * 2, tiltV: 0.08 + Math.random() * 0.16,
                wave: Math.random() * Math.PI * 2,
                life: 1, decay: 0.0036 + Math.random() * 0.0032
            });
        }
    }

    function spawnEmojiBurst(ox, oy, count = 10) {
        for (let i = 0; i < count; i++) {
            const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.45;
            const spd = 7 + Math.random() * 9;
            _emojis.push({
                x: ox, y: oy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 2,
                em: pick(EMOJIS), size: 18 + Math.random() * 12,
                rot: (Math.random() - 0.5) * 0.4, rotV: (Math.random() - 0.5) * 0.05,
                life: 1, decay: 0.0085 + Math.random() * 0.005
            });
        }
    }

    function launchRocketTo(tx, ty, colors, kind) {
        const sx = tx + (Math.random() - 0.5) * 160;
        const sy = _H + 14;
        const distY = Math.max(120, sy - ty);
        const vy = -Math.sqrt(2 * 0.24 * distY);
        const flight = Math.max(18, Math.abs(vy / 0.24));
        const vx = (tx - sx) / flight;
        _rockets.push({
            x: sx, y: sy, vx, vy, tx, ty,
            color: pick(colors), colors,
            kind: kind || pick(['heart', 'saturn', 'spiral', 'crackle', 'willow', 'star']),
            trail: []
        });
    }

    function addSpark(x, y, vx, vy, color, opts = {}) {
        _sparks.push({
            x, y, px: x, py: y, vx, vy, color,
            size: opts.size || 2.8,
            grav: opts.grav !== undefined ? opts.grav : 0.065,
            drag: opts.drag !== undefined ? opts.drag : 0.955,
            life: 1, decay: opts.decay || (0.013 + Math.random() * 0.01),
            twinkle: opts.twinkle !== false,
            crackle: !!opts.crackle
        });
    }

    function explode(r) {
        playBoom();
        bumpCard();
        const { x, y, colors, kind } = r;
        _rings.push({ x, y, rad: 6, maxR: kind === 'willow' ? 115 : 88, color: r.color, life: 0.9 });
        _sparks.push({ flash: true, x, y, radius: 8, maxR: 72, color: r.color, life: 1, decay: 0.085 });

        if (kind === 'heart') {
            const c = '#FF5E7E';
            for (let i = 0; i < 48; i++) {
                const t = (Math.PI * 2 * i) / 48;
                const hx = 16 * Math.pow(Math.sin(t), 3);
                const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
                addSpark(x, y, hx * 0.34, hy * 0.34, i % 4 === 0 ? '#FFE699' : c, { size: 3.1, grav: 0.032, drag: 0.962, decay: 0.011 });
            }
        } else if (kind === 'saturn') {
            const c1 = pick(colors), c2 = pick(colors);
            for (let i = 0; i < 34; i++) {
                const a = (Math.PI * 2 * i) / 34;
                addSpark(x, y, Math.cos(a) * 3.8, Math.sin(a) * 3.8, c1, { size: 2.7, decay: 0.013 });
            }
            for (let i = 0; i < 38; i++) {
                const a = (Math.PI * 2 * i) / 38;
                const rx = Math.cos(a) * 7.6, ry = Math.sin(a) * 2.4;
                const tilt = -0.35;
                addSpark(x, y, rx * Math.cos(tilt) - ry * Math.sin(tilt), rx * Math.sin(tilt) + ry * Math.cos(tilt), c2, { size: 2.5, grav: 0.025, decay: 0.011 });
            }
        } else if (kind === 'spiral') {
            for (let arm = 0; arm < 3; arm++) {
                for (let i = 0; i < 20; i++) {
                    const a = (arm * Math.PI * 2) / 3 + i * 0.24;
                    const spd = 1.4 + i * 0.33;
                    addSpark(x, y, Math.cos(a) * spd, Math.sin(a) * spd, pick(colors), { size: 2.8, grav: 0.038, decay: 0.012 });
                }
            }
        } else if (kind === 'star') {
            const pts = 5, c1 = pick(colors);
            for (let i = 0; i < 50; i++) {
                const t = i / 50, seg = t * pts * 2;
                const idx = Math.floor(seg), frac = seg - idx;
                const r0 = idx % 2 === 0 ? 7.2 : 3.2, r1 = idx % 2 === 0 ? 3.2 : 7.2;
                const a0 = (idx * Math.PI) / pts - Math.PI / 2, a1 = ((idx + 1) * Math.PI) / pts - Math.PI / 2;
                const vx = Math.cos(a0) * r0 * (1 - frac) + Math.cos(a1) * r1 * frac;
                const vy = Math.sin(a0) * r0 * (1 - frac) + Math.sin(a1) * r1 * frac;
                addSpark(x, y, vx, vy, i % 5 === 0 ? '#FFFFFF' : c1, { size: 3.1, grav: 0.035, drag: 0.96, decay: 0.0115 });
            }
        } else if (kind === 'willow') {
            for (let i = 0; i < 62; i++) {
                const a = Math.random() * Math.PI * 2, spd = 1.8 + Math.random() * 5.2;
                addSpark(x, y, Math.cos(a) * spd, Math.sin(a) * spd, i % 3 === 0 ? '#FFF7D6' : '#FFD166', { size: 2.4, grav: 0.10, drag: 0.968, decay: 0.0085 });
            }
        } else {
            // Crackle Chrysanthemum: tips explode into mini golden sparks!
            for (let i = 0; i < 42; i++) {
                const a = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.12;
                const spd = 3.2 + Math.random() * 3.8;
                addSpark(x, y, Math.cos(a) * spd, Math.sin(a) * spd, pick(colors), { size: 2.9, decay: 0.018, crackle: i % 3 === 0 });
            }
        }
    }

    function drawStar(ctx, r) {
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            const px = Math.cos(a) * r, py = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath(); ctx.fill();
    }

    function step() {
        const ctx = _ctx; if (!ctx) return;
        ctx.clearRect(0, 0, _W, _H);

        // Shockwave rings
        for (let i = _rings.length - 1; i >= 0; i--) {
            const rg = _rings[i];
            rg.life -= 0.045;
            if (rg.life <= 0) { _rings.splice(i, 1); continue; }
            rg.rad += (rg.maxR - rg.rad) * 0.16;
            ctx.beginPath(); ctx.arc(rg.x, rg.y, rg.rad, 0, Math.PI * 2);
            ctx.strokeStyle = rg.color; ctx.lineWidth = 2.2 * rg.life;
            ctx.globalAlpha = rg.life * 0.45; ctx.stroke();
        }

        // Rising rockets
        for (let i = _rockets.length - 1; i >= 0; i--) {
            const r = _rockets[i];
            r.trail.push({ x: r.x, y: r.y });
            if (r.trail.length > 12) r.trail.shift();
            r.x += r.vx; r.y += r.vy; r.vy += 0.24;
            ctx.beginPath();
            for (let j = 0; j < r.trail.length; j++) {
                if (j === 0) ctx.moveTo(r.trail[j].x, r.trail[j].y);
                else ctx.lineTo(r.trail[j].x, r.trail[j].y);
            }
            ctx.strokeStyle = r.color; ctx.lineWidth = 2.6; ctx.globalAlpha = 0.78; ctx.stroke();
            ctx.beginPath(); ctx.arc(r.x, r.y, 3.6, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 1; ctx.fill();
            if (r.vy >= -0.6 || r.y <= r.ty) { explode(r); _rockets.splice(i, 1); }
        }

        // Firework sparks (additive glow!)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = _sparks.length - 1; i >= 0; i--) {
            const p = _sparks[i];
            p.life -= p.decay;
            if (p.life <= 0) {
                if (p.crackle) {
                    for (let k = 0; k < 5; k++) {
                        const a = Math.random() * Math.PI * 2, s = 1.4 + Math.random() * 2.1;
                        addSpark(p.x, p.y, Math.cos(a) * s, Math.sin(a) * s, '#FFF3B0', { size: 1.8, grav: 0.08, decay: 0.045, crackle: false });
                    }
                }
                _sparks.splice(i, 1); continue;
            }
            if (p.flash) {
                p.radius += (p.maxR - p.radius) * 0.26;
                ctx.globalAlpha = p.life * 0.55;
                const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.radius);
                g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.35, p.color); g.addColorStop(1, 'transparent');
                ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();
                continue;
            }
            p.px = p.x; p.py = p.y;
            p.vx *= p.drag; p.vy *= p.drag; p.vy += p.grav;
            p.x += p.vx; p.y += p.vy;
            ctx.globalAlpha = Math.max(0, p.twinkle ? p.life * (0.55 + Math.random() * 0.45) : p.life);
            ctx.strokeStyle = p.color; ctx.lineWidth = p.size * (0.45 + p.life * 0.55); ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
        }
        ctx.restore();

        // Foil confetti & wavy streamers
        for (let i = _confetti.length - 1; i >= 0; i--) {
            const c = _confetti[i];
            c.life -= c.decay;
            if (c.life <= 0 || c.y > _H + 46) { _confetti.splice(i, 1); continue; }
            c.vx *= 0.985; c.vy += 0.21;
            c.wave += 0.1; c.x += c.vx + Math.sin(c.wave) * 1.1; c.y += c.vy;
            c.rot += c.rotV; c.tilt += c.tiltV;
            const flip = Math.cos(c.tilt);
            ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
            ctx.globalAlpha = Math.min(1, c.life * 1.4); ctx.fillStyle = c.color;
            if (c.shape === 'circle') { ctx.beginPath(); ctx.arc(0, 0, c.h * 0.55, 0, Math.PI * 2); ctx.fill(); }
            else if (c.shape === 'diamond') { const s = c.h * 0.85; ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s, 0); ctx.lineTo(0, s); ctx.lineTo(-s, 0); ctx.closePath(); ctx.fill(); }
            else if (c.shape === 'star') { drawStar(ctx, c.h * 0.85); }
            else if (c.shape === 'ribbon') { ctx.fillRect(-c.w * 0.9, -c.h * 0.2, c.w * 1.8, Math.max(1.8, c.h * 0.42 * Math.abs(flip))); }
            else { ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, Math.max(1.8, c.h * Math.abs(flip))); }
            ctx.restore();
        }

        // Flying celebratory emojis
        for (let i = _emojis.length - 1; i >= 0; i--) {
            const e = _emojis[i];
            e.life -= e.decay;
            if (e.life <= 0 || e.y > _H + 50) { _emojis.splice(i, 1); continue; }
            e.vx *= 0.985; e.vy += 0.24; e.x += e.vx; e.y += e.vy; e.rot += e.rotV;
            ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot);
            ctx.globalAlpha = Math.min(1, e.life * 1.5);
            ctx.font = `${e.size}px system-ui, sans-serif`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText(e.em, 0, 0);
            ctx.restore();
        }

        if (_confetti.length || _rockets.length || _sparks.length || _rings.length || _emojis.length) {
            _raf = requestAnimationFrame(step);
        } else {
            _raf = 0;
            if (_canvas) { _canvas.remove(); _canvas = null; _ctx = null; }
        }
    }

    function launchShow(paletteKey = 'gala', intensity = 1) {
        injectCSS();
        ensureCanvas();
        const colors = (PALETTES[paletteKey] || PALETTES.gala).colors;

        // Wave 0: Twin side confetti cannons + emoji burst!
        spawnConfetti(0, _H * 0.72, 55 + intensity * 12, colors, 58, -50, 20);
        spawnConfetti(_W, _H * 0.72, 55 + intensity * 12, colors, 58, -130, 20);
        spawnEmojiBurst(_W * 0.12, _H * 0.76, 6);
        spawnEmojiBurst(_W * 0.88, _H * 0.76, 6);

        // Wave 1: Instant exotic shells (Saturn + Heart + Starburst)
        launchRocketTo(_W * 0.22, _H * 0.24, colors, 'heart');
        launchRocketTo(_W * 0.78, _H * 0.24, colors, 'star');
        _timers.push(setTimeout(() => _canvas && launchRocketTo(_W * 0.50, _H * 0.18, colors, 'saturn'), 260));

        // Wave 2: Spiral Galaxy + Golden Willow cascade
        _timers.push(setTimeout(() => {
            if (!_canvas) return;
            launchRocketTo(_W * 0.16, _H * 0.20, colors, 'willow');
            launchRocketTo(_W * 0.84, _H * 0.20, colors, 'willow');
            launchRocketTo(_W * 0.50, _H * 0.26, colors, 'spiral');
            spawnConfetti(_W * 0.5, _H * 0.02, 50, colors, 155, 90, 9);
        }, 900));

        // Wave 3: Crackle Chrysanthemum grand finale!
        _timers.push(setTimeout(() => {
            if (!_canvas) return;
            launchRocketTo(_W * 0.32, _H * 0.22, PALETTES.gala.colors, 'crackle');
            launchRocketTo(_W * 0.68, _H * 0.22, PALETTES.tokyo.colors, 'crackle');
            spawnConfetti(_W * 0.25, _H * 0.88, 35, PALETTES.gala.colors, 50, -78, 17);
            spawnConfetti(_W * 0.75, _H * 0.88, 35, PALETTES.gala.colors, 50, -102, 17);
        }, 1700));

        if (!_raf) _raf = requestAnimationFrame(step);
    }

    function animateStatValue(el, rawVal) {
        const m = String(rawVal).match(/^(\D*)(\d+)(\D*)$/);
        if (!m) { el.textContent = rawVal; return; }
        const [, pre, numStr, suf] = m;
        const target = parseInt(numStr, 10);
        if (!target || target > 9999) { el.textContent = rawVal; return; }
        const start = performance.now(), dur = 750;
        const tick = now => {
            const p = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = `${pre}${Math.round(target * eased)}${suf}`;
            if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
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
        const xp = opts.xp || cfg.xp;
        const stats = Array.isArray(opts.stats) ? opts.stats.filter(s => s && s.value !== undefined) : [];
        let paletteKey = opts.palette || (kind === 'goal' || kind === 'segment' ? 'emerald' : (kind === 'preview' ? 'party' : 'gala'));
        let hype = 1;

        playFanfare(1);
        launchShow(paletteKey, 1);

        if (_activeOverlay) { _activeOverlay.remove(); _activeOverlay = null; }
        const ov = document.createElement('div');
        ov.className = 'tc-overlay';
        ov.setAttribute('role', 'dialog');
        ov.setAttribute('aria-modal', 'true');
        ov.innerHTML = `
            <div class="tc-card">
                <div class="tc-sheen" aria-hidden="true"></div>
                <div class="tc-top-row">
                    <span class="tc-xp-pill">${esc(xp)}</span>
                    <span class="tc-hype hidden" id="tc-hype-pill">HYPE ×2</span>
                    <button type="button" class="tc-mute" id="tc-mute-btn" title="Toggle Sound">${_muted ? '🔇' : '🔊'}</button>
                </div>
                <div class="tc-emblem-wrap" aria-hidden="true">
                    <div class="tc-orbit"></div>
                    <div class="tc-emblem">${esc(emoji)}</div>
                </div>
                <span class="tc-kicker">${esc(kicker)}</span>
                <h2 class="tc-title">${esc(title)}</h2>
                ${subtitle ? `<div class="tc-sub">${esc(subtitle)}</div>` : ''}
                ${stats.length ? `<div class="tc-stats">${stats.map((s, i) => `<div class="tc-stat"><b data-tci="${i}">${esc(s.value)}</b><small>${esc(s.label)}</small></div>`).join('')}</div>` : ''}
                <p class="tc-quote">“${esc(quote)}”</p>
                <div class="tc-themes" role="group" aria-label="Firework theme">
                    ${Object.entries(PALETTES).map(([k, v]) => `<button type="button" class="tc-tchip ${k === paletteKey ? 'active' : ''}" data-tcp="${k}">${v.label}</button>`).join('')}
                </div>
                <div class="tc-actions">
                    <button type="button" class="tc-btn tc-btn-ghost" data-tc="replay">🎆 Launch Finale</button>
                    <button type="button" class="tc-btn tc-btn-primary" data-tc="close">Keep Going →</button>
                </div>
            </div>
            <div class="tc-hint">✦ Tap anywhere on the sky to launch custom fireworks</div>`;

        const card = ov.querySelector('.tc-card');
        _currentCard = card;
        const hypeEl = ov.querySelector('#tc-hype-pill');
        const bumpHype = () => {
            hype++;
            if (hypeEl) {
                const lbl = HYPE_LABELS[Math.min(HYPE_LABELS.length - 1, hype)] || 'LEGENDARY!';
                hypeEl.textContent = `🔥 ×${hype} ${lbl}`;
                hypeEl.classList.remove('hidden');
            }
        };

        const close = () => {
            ov.classList.remove('show');
            setTimeout(() => { ov.remove(); if (_activeOverlay === ov) _activeOverlay = null; if (_currentCard === card) _currentCard = null; }, 220);
        };

        ov.querySelector('#tc-mute-btn').onclick = e => {
            e.stopPropagation(); _muted = !_muted;
            e.currentTarget.textContent = _muted ? '🔇' : '🔊';
        };
        ov.querySelectorAll('[data-tcp]').forEach(b => b.onclick = e => {
            e.stopPropagation();
            paletteKey = b.dataset.tcp;
            ov.querySelectorAll('[data-tcp]').forEach(x => x.classList.toggle('active', x === b));
            playFanfare(hype);
            launchShow(paletteKey, Math.min(3, hype));
        });
        ov.querySelector('[data-tc="replay"]').onclick = e => {
            e.stopPropagation();
            bumpHype();
            playFanfare(hype);
            launchShow(paletteKey, Math.min(4, hype));
        };
        ov.querySelector('[data-tc="close"]').onclick = e => { e.stopPropagation(); close(); };

        // Interactive tap-anywhere sky fireworks!
        ov.onclick = e => {
            if (card.contains(e.target)) return;
            ensureCanvas();
            bumpHype();
            const cols = (PALETTES[paletteKey] || PALETTES.gala).colors;
            launchRocketTo(e.clientX, Math.min(e.clientY, _H * 0.72), cols);
            spawnEmojiBurst(e.clientX, e.clientY, 4);
            if (!_raf) _raf = requestAnimationFrame(step);
        };

        const onKey = e => {
            if (e.key === 'Escape' || e.key === 'Enter') {
                window.removeEventListener('keydown', onKey);
                close();
            }
        };
        window.addEventListener('keydown', onKey);

        document.body.appendChild(ov);
        _activeOverlay = ov;
        requestAnimationFrame(() => {
            ov.classList.add('show');
            ov.querySelectorAll('[data-tci]').forEach(el => animateStatValue(el, stats[+el.dataset.tci].value));
        });
    }

    window.ThriveCelebrate = { celebrate, burst: k => launchShow(k || 'gala', 1), fireworks: launchShow, playFanfare };
})();
