/* =====================================================================
   THRIVE — CINEMATIC CELEBRATION ENGINE (Shared: /tablet & /utkarsh)
   60 FPS single-canvas confetti cannons + real spherical fireworks
   + tumbling metallic streamers + Web Audio fanfare + confidence popup
   GPU-light (DPR capped at 1.5, zero blur, zero DOM spam)
   ===================================================================== */
(function () {
    'use strict';

    const CSS_ID = 'thrive-celebrate-css';
    const PALETTES = {
        victory: ['#FFD166', '#38BDF8', '#A78BFA', '#34D399', '#FB7185', '#FFFFFF', '#F59E0B'],
        gold:    ['#FFD700', '#FDE047', '#F59E0B', '#FFF7D6', '#FFFFFF', '#F97316'],
        cyber:   ['#38BDF8', '#818CF8', '#22D3EE', '#A855F7', '#E0F2FE', '#FFFFFF'],
        emerald: ['#34D399', '#10B981', '#A7F3D0', '#FDE047', '#38BDF8', '#FFFFFF']
    };

    const COPY = {
        focus: {
            emoji: '🏆',
            kicker: 'DEEP FOCUS COMPLETE',
            titles: [
                'Locked In. Unstoppable.',
                'Pure Discipline. Real Progress.',
                'Championship Focus.',
                'One Block Closer to Mastery.',
                'You Just Outworked Yesterday.'
            ],
            quotes: [
                'Every uninterrupted minute compounds into extraordinary results.',
                'Consistency beats talent when talent takes breaks.',
                'Most people scroll. You showed up and built momentum.',
                'Trust the reps — your future self is already thanking you.',
                'Small daily victories quietly create unstoppable confidence.'
            ]
        },
        segment: {
            emoji: '🎯',
            kicker: 'SEGMENT GOAL CRUSHED',
            titles: [
                'Goal Crushed. Promise Kept.',
                'You Said You’d Do It — You Did.',
                'Target Locked. Momentum Unlocked.',
                'Clean Execution!'
            ],
            quotes: [
                'Keeping promises to yourself is how unbreakable confidence is built.',
                'Finishing what you planned puts you ahead of 99% of people.',
                'Checkmark earned. Carry this fire straight into the next block.'
            ]
        },
        goal: {
            emoji: '🚀',
            kicker: 'GOAL ACHIEVED',
            titles: [
                'Milestone Conquered!',
                'Target Achieved. Level Up!',
                'Huge Win — Own This Moment.',
                'Proof That You Follow Through.'
            ],
            quotes: [
                'You turned an intention into reality. Keep raising the bar.',
                'Let this win sink in — you’re far more capable than you think.',
                'One goal down, a stronger mindset forged forever.'
            ]
        },
        mit: {
            emoji: '👑',
            kicker: '#1 PRIORITY DONE',
            titles: [
                'Most Important Task Crushed!',
                'You Won the Day Already.',
                'Big Rock Moved. Respect.'
            ],
            quotes: [
                'Finishing your #1 priority turns everything else into bonus points.',
                'Real clarity is doing what matters most first — you nailed it.'
            ]
        },
        preview: {
            emoji: '✨',
            kicker: 'VICTORY MODE',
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
            background: radial-gradient(circle at 50% 42%, rgba(255,209,102,0.14), rgba(4,6,12,0.72) 65%);
            display: flex; align-items: center; justify-content: center;
            padding: 16px; opacity: 0; transition: opacity 0.28s ease;
        }
        .tc-overlay.show { opacity: 1; }
        .tc-card {
            position: relative; width: min(440px, 100%);
            background: linear-gradient(160deg, #171B28 0%, #0E111A 100%);
            color: #F8FAFC;
            border: 1.5px solid rgba(255, 209, 102, 0.45);
            border-radius: 28px; padding: 28px 24px 22px;
            text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px;
            box-shadow: 0 28px 80px rgba(0,0,0,0.68), 0 0 0 1px rgba(255,255,255,0.06) inset;
            transform: translateY(22px) scale(0.92);
            transition: transform 0.42s cubic-bezier(0.22, 1.35, 0.36, 1);
            overflow: hidden;
        }
        .tc-overlay.show .tc-card { transform: translateY(0) scale(1); }
        .tc-glow-ring {
            position: absolute; top: -64px; left: 50%; transform: translateX(-50%);
            width: 220px; height: 220px; border-radius: 50%;
            background: radial-gradient(circle, rgba(255,209,102,0.28), rgba(56,189,248,0.10) 45%, transparent 72%);
            pointer-events: none;
        }
        .tc-emblem {
            position: relative; z-index: 1;
            width: 78px; height: 78px; border-radius: 50%;
            display: grid; place-items: center; font-size: 2.45rem;
            background: linear-gradient(145deg, rgba(255,209,102,0.24), rgba(56,189,248,0.16));
            border: 2px solid rgba(255,209,102,0.65);
            box-shadow: 0 10px 30px rgba(255,209,102,0.26);
            animation: tcPop 0.65s cubic-bezier(0.2, 1.6, 0.35, 1) both;
        }
        @keyframes tcPop {
            0%   { transform: scale(0.25) rotate(-18deg); opacity: 0; }
            65%  { transform: scale(1.12) rotate(4deg); opacity: 1; }
            100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        .tc-kicker {
            position: relative; z-index: 1;
            font-family: 'JetBrains Mono', monospace; font-size: 0.66rem; font-weight: 800;
            letter-spacing: 0.16em; text-transform: uppercase;
            padding: 4px 12px; border-radius: 99px;
            background: rgba(255,209,102,0.16); color: #FFD166;
            border: 1px solid rgba(255,209,102,0.38);
        }
        .tc-title {
            position: relative; z-index: 1; margin: 0;
            font-family: 'Outfit', system-ui, sans-serif;
            font-size: clamp(1.45rem, 4.5vw, 1.9rem); font-weight: 800;
            letter-spacing: -0.03em; line-height: 1.12; color: #FFFFFF;
        }
        .tc-sub {
            position: relative; z-index: 1;
            font-size: 0.9rem; font-weight: 600; color: #38BDF8;
            max-width: 340px; line-height: 1.35;
        }
        .tc-stats {
            position: relative; z-index: 1;
            display: grid; grid-template-columns: repeat(auto-fit, minmax(84px, 1fr));
            gap: 8px; width: 100%; margin: 2px 0;
        }
        .tc-stat {
            padding: 10px 6px; border-radius: 14px;
            background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.10);
        }
        .tc-stat b {
            display: block; font-family: 'JetBrains Mono', monospace;
            font-size: 1.05rem; font-weight: 800; color: #FFD166;
        }
        .tc-stat small {
            font-size: 0.62rem; text-transform: uppercase; letter-spacing: 0.08em;
            color: rgba(248,250,252,0.62); font-weight: 700;
        }
        .tc-quote {
            position: relative; z-index: 1; margin: 2px 0 4px;
            font-family: 'Instrument Serif', Georgia, serif; font-style: italic;
            font-size: 1.14rem; line-height: 1.32; color: rgba(248,250,252,0.88);
            max-width: 360px;
        }
        .tc-actions {
            position: relative; z-index: 1;
            display: flex; gap: 8px; width: 100%; margin-top: 4px; flex-wrap: wrap;
        }
        .tc-btn {
            flex: 1 1 140px; padding: 12px 16px; border-radius: 14px;
            font-weight: 800; font-size: 0.86rem; cursor: pointer;
            transition: transform 0.12s, opacity 0.12s;
        }
        .tc-btn:active { transform: scale(0.97); }
        .tc-btn-primary {
            border: none; color: #0A0C10;
            background: linear-gradient(135deg, #FFD166 0%, #F59E0B 100%);
            box-shadow: 0 8px 22px rgba(245,158,11,0.34);
        }
        .tc-btn-ghost {
            border: 1px solid rgba(255,255,255,0.18);
            background: rgba(255,255,255,0.08); color: #F8FAFC;
        }
        @media (max-width: 480px) {
            .tc-card { padding: 24px 18px 18px; border-radius: 24px; }
            .tc-emblem { width: 68px; height: 68px; font-size: 2.1rem; }
            .tc-btn { flex: 1 1 100%; }
        }
        `;
        document.head.appendChild(st);
    }

    function playFanfare() {
        try {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            const ctx = new Ctx();
            if (ctx.state === 'suspended') ctx.resume();
            const now = ctx.currentTime;
            // Warm ascending major-9th celebration arpeggio
            [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((freq, i) => {
                const o = ctx.createOscillator();
                const g = ctx.createGain();
                o.type = i === 4 ? 'triangle' : 'sine';
                o.frequency.value = freq;
                const t0 = now + i * 0.085;
                g.gain.setValueAtTime(0.0001, t0);
                g.gain.exponentialRampToValueAtTime(i === 4 ? 0.14 : 0.09, t0 + 0.025);
                g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.72);
                o.connect(g).connect(ctx.destination);
                o.start(t0);
                o.stop(t0 + 0.76);
            });
            setTimeout(() => { try { ctx.close(); } catch {} }, 1800);
        } catch {}
    }

    /* ===== 60 FPS SINGLE-CANVAS CONFETTI & FIREWORKS ENGINE ===== */
    let _canvas = null, _ctx = null, _raf = 0;
    let _confetti = [], _rockets = [], _sparks = [], _timers = [];
    let _W = 0, _H = 0;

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

    function spawnConfettiBurst(originX, originY, count, palette, spreadDeg = 70, angleDeg = -90, power = 14) {
        const base = (angleDeg * Math.PI) / 180;
        const spread = (spreadDeg * Math.PI) / 180;
        const shapes = ['rect', 'rect', 'ribbon', 'circle', 'diamond'];
        for (let i = 0; i < count; i++) {
            const ang = base + (Math.random() - 0.5) * spread;
            const spd = power * (0.42 + Math.random() * 0.85);
            _confetti.push({
                x: originX, y: originY,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd - Math.random() * 2.5,
                w: 7 + Math.random() * 8,
                h: 4 + Math.random() * 6,
                shape: pick(shapes),
                color: pick(palette),
                rot: Math.random() * Math.PI * 2,
                rotV: (Math.random() - 0.5) * 0.24,
                tilt: Math.random() * Math.PI * 2,
                tiltV: 0.08 + Math.random() * 0.14,
                life: 1,
                decay: 0.0042 + Math.random() * 0.0038
            });
        }
    }

    function launchRocket(xFrac, palette, kind) {
        const sx = _W * xFrac;
        const sy = _H + 12;
        const targetY = _H * (0.14 + Math.random() * 0.26);
        const vx = (Math.random() - 0.5) * 2.4 + (xFrac < 0.35 ? 1.4 : xFrac > 0.65 ? -1.4 : 0);
        const vy = -Math.sqrt(2 * 0.22 * (sy - targetY)) * (0.94 + Math.random() * 0.08);
        _rockets.push({
            x: sx, y: sy, vx, vy,
            color: pick(palette),
            palette,
            kind: kind || pick(['chrysanthemum', 'ring', 'willow']),
            trail: []
        });
    }

    function explodeFirework(r) {
        const count = r.kind === 'ring' ? 38 : r.kind === 'willow' ? 46 : 56;
        const baseColor = r.color;
        for (let i = 0; i < count; i++) {
            const ang = (Math.PI * 2 * i) / count + (r.kind === 'ring' ? 0 : (Math.random() - 0.5) * 0.18);
            const spd = r.kind === 'ring'
                ? 5.2 + Math.random() * 0.6
                : (r.kind === 'willow' ? 2.4 + Math.random() * 3.8 : 2.2 + Math.random() * 5.2);
            const col = r.kind === 'chrysanthemum' ? (i % 3 === 0 ? '#FFFFFF' : pick(r.palette)) : baseColor;
            _sparks.push({
                x: r.x, y: r.y,
                px: r.x, py: r.y,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                color: col,
                size: r.kind === 'willow' ? 2.3 : 2.6,
                grav: r.kind === 'willow' ? 0.095 : 0.065,
                drag: r.kind === 'willow' ? 0.965 : 0.955,
                life: 1,
                decay: r.kind === 'willow' ? 0.011 + Math.random() * 0.008 : 0.014 + Math.random() * 0.012,
                twinkle: Math.random() > 0.55
            });
        }
        // Bright inner flash halo particle
        _sparks.push({ flash: true, x: r.x, y: r.y, radius: 6, maxR: 54, color: baseColor, life: 0.9, decay: 0.08 });
    }

    function step() {
        const ctx = _ctx;
        if (!ctx) return;
        ctx.clearRect(0, 0, _W, _H);

        // Rockets rising with glowing tails
        for (let i = _rockets.length - 1; i >= 0; i--) {
            const r = _rockets[i];
            r.trail.push({ x: r.x, y: r.y });
            if (r.trail.length > 10) r.trail.shift();
            r.x += r.vx;
            r.y += r.vy;
            r.vy += 0.22;

            ctx.beginPath();
            for (let j = 0; j < r.trail.length; j++) {
                const pt = r.trail[j];
                if (j === 0) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
            }
            ctx.strokeStyle = r.color;
            ctx.lineWidth = 2.4;
            ctx.globalAlpha = 0.72;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = '#FFFFFF';
            ctx.globalAlpha = 1;
            ctx.fill();

            if (r.vy >= -0.8) {
                explodeFirework(r);
                _rockets.splice(i, 1);
            }
        }

        // Firework sparks & bursts
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = _sparks.length - 1; i >= 0; i--) {
            const p = _sparks[i];
            p.life -= p.decay;
            if (p.life <= 0) { _sparks.splice(i, 1); continue; }
            if (p.flash) {
                p.radius += (p.maxR - p.radius) * 0.24;
                ctx.globalAlpha = p.life * 0.42;
                const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.radius);
                grad.addColorStop(0, '#FFFFFF');
                grad.addColorStop(0.4, p.color);
                grad.addColorStop(1, 'transparent');
                ctx.fillStyle = grad;
                ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();
                continue;
            }
            p.px = p.x; p.py = p.y;
            p.vx *= p.drag; p.vy *= p.drag; p.vy += p.grav;
            p.x += p.vx; p.y += p.vy;
            const alpha = p.twinkle ? p.life * (0.55 + Math.random() * 0.45) : p.life;
            ctx.globalAlpha = Math.max(0, alpha);
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size * (0.5 + p.life * 0.5);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p.px, p.py);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
        }
        ctx.restore();

        // Tumbling confetti & streamers
        for (let i = _confetti.length - 1; i >= 0; i--) {
            const c = _confetti[i];
            c.life -= c.decay;
            if (c.life <= 0 || c.y > _H + 40) { _confetti.splice(i, 1); continue; }
            c.vx *= 0.985;
            c.vy += 0.21;
            c.x += c.vx + Math.sin(c.tilt) * 0.8;
            c.y += c.vy;
            c.rot += c.rotV;
            c.tilt += c.tiltV;

            const flip = Math.cos(c.tilt);
            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate(c.rot);
            ctx.globalAlpha = Math.min(1, c.life * 1.4);
            ctx.fillStyle = c.color;
            if (c.shape === 'circle') {
                ctx.beginPath(); ctx.arc(0, 0, c.h * 0.55, 0, Math.PI * 2); ctx.fill();
            } else if (c.shape === 'diamond') {
                const s = c.h * 0.8;
                ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s, 0); ctx.lineTo(0, s); ctx.lineTo(-s, 0); ctx.closePath(); ctx.fill();
            } else if (c.shape === 'ribbon') {
                ctx.fillRect(-c.w * 0.7, -c.h * 0.22, c.w * 1.4, Math.max(1.5, c.h * 0.44 * Math.abs(flip)));
            } else {
                ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, Math.max(1.8, c.h * Math.abs(flip)));
            }
            ctx.restore();
        }

        if (_confetti.length || _rockets.length || _sparks.length) {
            _raf = requestAnimationFrame(step);
        } else {
            _raf = 0;
            if (_canvas) { _canvas.remove(); _canvas = null; _ctx = null; }
        }
    }

    function launchShow(paletteName = 'victory') {
        injectCSS();
        ensureCanvas();
        const pal = PALETTES[paletteName] || PALETTES.victory;

        // Wave 0: Instant twin bottom side confetti cannons
        spawnConfettiBurst(0, _H * 0.72, 60, pal, 58, -52, 19);
        spawnConfettiBurst(_W, _H * 0.72, 60, pal, 58, -128, 19);

        // Wave 1: Center starburst rockets
        launchRocket(0.28, pal, 'chrysanthemum');
        launchRocket(0.72, pal, 'chrysanthemum');
        _timers.push(setTimeout(() => launchRocket(0.50, PALETTES.gold, 'ring'), 280));

        // Wave 2: Golden top shower + second fireworks salvo
        _timers.push(setTimeout(() => {
            if (!_canvas) return;
            spawnConfettiBurst(_W * 0.25, _H * 0.85, 36, PALETTES.gold, 55, -75, 16);
            spawnConfettiBurst(_W * 0.75, _H * 0.85, 36, PALETTES.gold, 55, -105, 16);
            launchRocket(0.18, pal, 'willow');
            launchRocket(0.82, pal, 'willow');
        }, 850));

        // Wave 3: Grand finale triplet
        _timers.push(setTimeout(() => {
            if (!_canvas) return;
            launchRocket(0.36, PALETTES.cyber, 'chrysanthemum');
            launchRocket(0.64, PALETTES.emerald, 'ring');
            spawnConfettiBurst(_W * 0.5, _H * 0.02, 55, pal, 160, 90, 9);
        }, 1650));

        if (!_raf) _raf = requestAnimationFrame(step);
    }

    function burstOnly(paletteName = 'victory') {
        launchShow(paletteName);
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
                <div class="tc-glow-ring" aria-hidden="true"></div>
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
            setTimeout(() => { ov.remove(); if (_activeOverlay === ov) _activeOverlay = null; }, 220);
        };
        ov.querySelector('[data-tc="close"]').onclick = close;
        ov.querySelector('[data-tc="replay"]').onclick = () => { playFanfare(); launchShow(pick(['victory', 'gold', 'cyber', 'emerald'])); };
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

    window.ThriveCelebrate = { celebrate, burst: burstOnly, fireworks: launchShow, playFanfare };
})();
