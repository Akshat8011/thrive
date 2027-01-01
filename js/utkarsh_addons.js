/* =====================================================================
   THRIVE — UTKARSH ADDONS PACK (js/utkarsh_addons.js)
   16 Themes • 6 Mood Combos • 40+ Curated Quotes • 4 Mind Games
   4 Analog Dial Skins • Word Clock • 12 Extra Widgets • Confetti
   ===================================================================== */

const UAddons = (() => {
    const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
    const load = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fb; } catch { return fb; } };
    const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
    const todayKey = () => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    };

    const THEMES = [
        { id: 'obsidian',  name: 'Obsidian',       bg: '#0A0C10', c: '#38BDF8', light: false },
        { id: 'oled',      name: 'OLED Pure',      bg: '#000000', c: '#FFFFFF', light: false },
        { id: 'nordic',    name: 'Nordic Slate',   bg: '#111720', c: '#88C0D0', light: false },
        { id: 'espresso',  name: 'Espresso',       bg: '#120E0B', c: '#F0A352', light: false },
        { id: 'cobalt',    name: 'Cobalt Lab',     bg: '#071226', c: '#60A5FA', light: false },
        { id: 'rose',      name: 'Rosé Dark',      bg: '#16111B', c: '#FB7185', light: false },
        { id: 'catppuccin',name: 'Catppuccin',     bg: '#1E1E2E', c: '#CBA6F7', light: false },
        { id: 'tokyo',     name: 'Tokyo Night',    bg: '#1A1B26', c: '#7AA2F7', light: false },
        { id: 'forest',    name: 'Forest Pine',    bg: '#0A130F', c: '#34D399', light: false },
        { id: 'copper',    name: 'Copper Noir',    bg: '#0E0B0A', c: '#D98A4E', light: false },
        { id: 'linear',    name: 'Linear Slate',   bg: '#08090A', c: '#5E6AD2', light: false },
        { id: 'amber',     name: 'Midnight Amber', bg: '#100D08', c: '#F59E0B', light: false },
        { id: 'paper',     name: 'Paper Light',    bg: '#F5F4F0', c: '#2563EB', light: true },
        { id: 'matcha',    name: 'Matcha Light',   bg: '#EFF3EC', c: '#3F7D58', light: true },
        { id: 'sage',      name: 'Sage Paper',     bg: '#EEF2EF', c: '#2E6F5E', light: true },
        { id: 'cream',     name: 'Kyoto Cream',    bg: '#F7F3EB', c: '#C8553D', light: true }
    ];

    const COMBOS = [
        { id: 'minimal', name: 'Minimal Dark', theme: 'linear',   accent: '#5E6AD2', backdrop: 'dots',      material: 'solid',    font: 'clean',   clockStyle: 'minimal' },
        { id: 'braun',   name: 'Braun Warm',   theme: 'copper',   accent: '#F97316', backdrop: 'glow',      material: 'elevated', font: 'display', clockStyle: 'analog', analogSkin: 'braun' },
        { id: 'kyoto',   name: 'Kyoto Paper',  theme: 'cream',    accent: '#C8553D', backdrop: 'grid',      material: 'solid',    font: 'serif',   clockStyle: 'word' },
        { id: 'oled',    name: 'OLED Focus',   theme: 'oled',     accent: '#38BDF8', backdrop: 'none',      material: 'outline',  font: 'mono',    clockStyle: 'matrix' },
        { id: 'nordic',  name: 'Nordic Calm',  theme: 'nordic',   accent: '#88C0D0', backdrop: 'horizon',   material: 'glass',    font: 'clean',   clockStyle: 'stacked' },
        { id: 'cyber',   name: 'Cyber Lab',    theme: 'tokyo',    accent: '#34D399', backdrop: 'blueprint', material: 'outline',  font: 'mono',    clockStyle: 'binary' }
    ];

    const QUOTES = [
        { text: 'Discipline is choosing what you want most over what you want now.', author: 'Abraham Lincoln', cat: 'Discipline' },
        { text: 'Small daily improvements are the key to staggering long-term results.', author: 'Robin Sharma', cat: 'Growth' },
        { text: 'Focus is saying no to a hundred good ideas.', author: 'Steve Jobs', cat: 'Focus' },
        { text: 'You do not rise to the level of your goals; you fall to the level of your systems.', author: 'James Clear', cat: 'Discipline' },
        { text: 'Three focused hours beat ten distracted ones.', author: 'Cal Newport', cat: 'Focus' },
        { text: 'Start before you feel ready. Momentum builds courage.', author: 'Unknown', cat: 'Growth' },
        { text: 'Consistency turns average days into extraordinary years.', author: 'Unknown', cat: 'Discipline' },
        { text: 'Do the hardest thing first while your mind is sharpest.', author: 'Unknown', cat: 'Study' },
        { text: 'We suffer more often in imagination than in reality.', author: 'Seneca', cat: 'Stoic' },
        { text: 'Waste no more time arguing what a good person should be. Be one.', author: 'Marcus Aurelius', cat: 'Stoic' },
        { text: 'He who has a why to live can bear almost any how.', author: 'Friedrich Nietzsche', cat: 'Growth' },
        { text: 'The impediment to action advances action. What stands in the way becomes the way.', author: 'Marcus Aurelius', cat: 'Stoic' },
        { text: 'Quality is not an act, it is a habit.', author: 'Aristotle', cat: 'Discipline' },
        { text: 'What gets measured gets managed.', author: 'Peter Drucker', cat: 'Focus' },
        { text: 'Clarity about what matters provides clarity about what does not.', author: 'Cal Newport', cat: 'Focus' },
        { text: 'A year from now you may wish you had started today.', author: 'Karen Lamb', cat: 'Growth' },
        { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain', cat: 'Study' },
        { text: 'Make each day your masterpiece.', author: 'John Wooden', cat: 'Discipline' },
        { text: 'Turn off notifications; turn on your mind.', author: 'Unknown', cat: 'Focus' },
        { text: 'First we make our habits, then our habits make us.', author: 'John Dryden', cat: 'Discipline' },
        { text: 'How we spend our days is, of course, how we spend our lives.', author: 'Annie Dillard', cat: 'Focus' },
        { text: 'Energy flows where the quiet mind commits.', author: 'Unknown', cat: 'Focus' },
        { text: 'Never miss twice.', author: 'James Clear', cat: 'Discipline' },
        { text: 'Learn as if you will live forever, live like you will die tomorrow.', author: 'Mahatma Gandhi', cat: 'Study' },
        { text: 'Difficulties strengthen the mind, as labor does the body.', author: 'Seneca', cat: 'Stoic' },
        { text: 'Simplicity is about subtracting the obvious and adding the meaningful.', author: 'John Maeda', cat: 'Focus' },
        { text: 'One single-minded morning can erase a whole week of hesitation.', author: 'Unknown', cat: 'Study' },
        { text: 'Don’t watch the clock; do what it does. Keep going.', author: 'Sam Levenson', cat: 'Discipline' },
        { text: 'The expert in anything was once a beginner.', author: 'Helen Hayes', cat: 'Growth' },
        { text: 'Genius is one percent inspiration and ninety-nine percent perspiration.', author: 'Thomas Edison', cat: 'Study' },
        { text: 'It does not matter how slowly you go as long as you do not stop.', author: 'Confucius', cat: 'Growth' },
        { text: 'Protect your first two hours of the day like solid gold.', author: 'Unknown', cat: 'Focus' },
        { text: 'Self-control is strength. Calmness is mastery.', author: 'James Allen', cat: 'Stoic' },
        { text: 'If it is not right, do not do it; if it is not true, do not say it.', author: 'Marcus Aurelius', cat: 'Stoic' },
        { text: 'Action cures fear; preparation cures doubt.', author: 'Unknown', cat: 'Study' },
        { text: 'Your attention is the rarest currency you will ever spend.', author: 'Unknown', cat: 'Focus' },
        { text: 'Build quietly, ship consistently, stay humble.', author: 'Unknown', cat: 'Growth' },
        { text: 'Master the basics and the breakthroughs take care of themselves.', author: 'Unknown', cat: 'Study' },
        { text: 'No man is free who is not master of himself.', author: 'Epictetus', cat: 'Stoic' },
        { text: 'Success is the sum of small efforts, repeated day in and day out.', author: 'Robert Collier', cat: 'Discipline' }
    ];

    /* ===== WORD CLOCK ===== */
    function formatWordClock(d = new Date()) {
        const ONES = ['Twelve','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'];
        const h = d.getHours() % 12 || 12;
        const m = d.getMinutes();
        const curH = ONES[h], nextH = ONES[(h % 12) + 1];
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

    /* ===== 4 REAL ANALOG DIAL SKINS ===== */
    function buildAnalogSVG(skin = 'swiss', idPrefix = 'ua') {
        const secCol = skin === 'braun' ? '#F59E0B' : skin === 'cyber' ? '#10B981' : skin === 'roman' ? '#EAB308' : '#EF4444';
        const face = skin === 'cyber' ? '#071110' : 'var(--surface-2)';
        const ring = skin === 'cyber' ? 'rgba(52,211,153,0.45)' : 'var(--border-strong)';
        let ticks = '';
        for (let i = 0; i < 60; i++) {
            const major = i % 5 === 0;
            const ang = (i * 6 - 90) * Math.PI / 180;
            const r1 = major ? 37 : 41, r2 = 44;
            ticks += `<line x1="${(50 + r1*Math.cos(ang)).toFixed(2)}" y1="${(50 + r1*Math.sin(ang)).toFixed(2)}" x2="${(50 + r2*Math.cos(ang)).toFixed(2)}" y2="${(50 + r2*Math.sin(ang)).toFixed(2)}" stroke="${major ? 'var(--text)' : 'var(--text-3)'}" stroke-width="${major ? (skin==='braun'?1.8:1.4) : 0.6}" stroke-linecap="round"/>`;
        }
        let nums = '';
        if (skin === 'roman') {
            [['XII',50,20],['III',80,52],['VI',50,84],['IX',20,52]].forEach(([t,x,y]) => {
                nums += `<text x="${x}" y="${y}" text-anchor="middle" fill="var(--text)" font-size="8" font-family="Georgia,serif">${t}</text>`;
            });
        } else if (skin === 'braun' || skin === 'swiss') {
            [['12',50,21],['3',79,53],['6',50,83],['9',21,53]].forEach(([t,x,y]) => {
                nums += `<text x="${x}" y="${y}" text-anchor="middle" fill="var(--text-2)" font-size="7.5" font-weight="700" font-family="Inter,sans-serif">${t}</text>`;
            });
        } else if (skin === 'cyber') {
            nums = `<circle cx="50" cy="50" r="26" fill="none" stroke="rgba(52,211,153,0.22)" stroke-dasharray="2 3"/>`;
        }
        return `<svg viewBox="0 0 100 100" width="104" height="104" class="u-analog-svg">
            <circle cx="50" cy="50" r="47" fill="${face}" stroke="${ring}" stroke-width="2"/>
            ${ticks}${nums}
            <g id="${idPrefix}-hr"><line x1="50" y1="53" x2="50" y2="27" stroke="var(--text)" stroke-width="${skin==='braun'?3.4:3}" stroke-linecap="round"/></g>
            <g id="${idPrefix}-mn"><line x1="50" y1="55" x2="50" y2="17" stroke="var(--text)" stroke-width="${skin==='braun'?2.4:2}" stroke-linecap="round"/></g>
            <g id="${idPrefix}-sc"><line x1="50" y1="58" x2="50" y2="12" stroke="${secCol}" stroke-width="1.25" stroke-linecap="round"/></g>
            <circle cx="50" cy="50" r="3" fill="${secCol}"/>
        </svg>`;
    }

    function burstConfetti() {
        if (typeof window.ThriveCelebrate !== 'undefined') { window.ThriveCelebrate.burst('victory'); return; }
        const wrap = document.createElement('div');
        wrap.className = 'u-confetti';
        const cols = ['#38BDF8', '#10B981', '#8B7CFF', '#F59E0B', '#FB7185', '#FBBF24'];
        for (let i = 0; i < 26; i++) {
            const p = document.createElement('i');
            p.style.left = `${20 + Math.random() * 60}%`;
            p.style.background = cols[i % cols.length];
            p.style.setProperty('--dx', `${(Math.random() - 0.5) * 240}px`);
            p.style.animationDelay = `${Math.random() * 0.16}s`;
            wrap.appendChild(p);
        }
        document.body.appendChild(wrap);
        setTimeout(() => wrap.remove(), 1400);
    }

    /* ===== 12 EXTRA DESK WIDGETS ===== */
    function renderDayProgress(b, a, prefs) {
        const now = new Date();
        const wakeM = (parseInt(prefs.wakeHr ?? 6, 10)) * 60;
        const sleepM = (parseInt(prefs.sleepHr ?? 23, 10)) * 60;
        const curM = now.getHours() * 60 + now.getMinutes();
        const dayP = sleepM > wakeM ? Math.max(0, Math.min(100, Math.round((curM - wakeM) / (sleepM - wakeM) * 100))) : Math.round(curM / 1440 * 100);
        const hrsL = sleepM > curM ? ((sleepM - curM) / 60).toFixed(1) : '0';
        const dow = (now.getDay() + 6) % 7;
        const wkP = Math.round(((dow + now.getHours() / 24) / 7) * 100);
        const sY = new Date(now.getFullYear(), 0, 1), eY = new Date(now.getFullYear() + 1, 0, 1);
        const yrP = Math.round(((now - sY) / (eY - sY)) * 100);
        const daysL = Math.max(0, Math.ceil((eY - now) / 86400000));
        a.innerHTML = `<span class="u-badge mono">${daysL}d left</span>`;
        b.innerHTML = `<div class="u-sq-mini-row">
            <div class="u-sq-mini-item"><div><span>Day (${hrsL}h left)</span><b class="mono">${dayP}%</b></div><div class="u-bar"><i style="width:${dayP}%;background:var(--accent)"></i></div></div>
            <div class="u-sq-mini-item"><div><span>Week</span><b class="mono">${wkP}%</b></div><div class="u-bar"><i style="width:${wkP}%;background:var(--good)"></i></div></div>
            <div class="u-sq-mini-item"><div><span>${now.getFullYear()}</span><b class="mono">${yrP}%</b></div><div class="u-bar"><i style="width:${yrP}%;background:var(--warn)"></i></div></div>
        </div>`;
    }

    function renderWorldClock(b) {
        const zones = [['NYC', 'America/New_York'], ['LON', 'Europe/London'], ['DXB', 'Asia/Dubai'], ['TOK', 'Asia/Tokyo']];
        const now = new Date();
        b.innerHTML = `<div class="u-wc-grid">${zones.map(([lbl, tz]) => {
            let t = '--:--';
            try { t = now.toLocaleTimeString('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: true }); } catch {}
            return `<div class="u-wc-chip"><span>${lbl}</span><b class="mono" data-utz="${tz}">${t}</b></div>`;
        }).join('')}</div>`;
    }

    function renderAppDock(b, a, uid, openModal, closeModal, toast) {
        const key = `thrive_u_${uid}_dock_v1`;
        let links = load(key, [
            { em: '🤖', n: 'ChatGPT', u: 'https://chatgpt.com' },
            { em: '📺', n: 'YouTube', u: 'https://youtube.com' },
            { em: '💻', n: 'GitHub',  u: 'https://github.com' },
            { em: '📄', n: 'Docs',    u: 'https://docs.google.com' }
        ]);
        a.innerHTML = `<button type="button" class="u-link" id="uw-dk-add">+ Add</button>`;
        a.querySelector('#uw-dk-add').onclick = () => {
            openModal('Add Shortcut', `<form id="udk-f" class="u-auth-form">
                <div class="u-field-row">
                    <label class="u-field"><span>Emoji</span><input id="udk-e" value="🔗" maxlength="4"></label>
                    <label class="u-field"><span>Name</span><input id="udk-n" placeholder="LeetCode" required maxlength="14"></label>
                </div>
                <label class="u-field"><span>URL</span><input id="udk-u" type="url" placeholder="https://…" required></label>
                <button class="u-btn u-btn-primary u-btn-full" type="submit">Save Shortcut</button>
            </form>`, body => {
                body.querySelector('#udk-f').onsubmit = e => {
                    e.preventDefault();
                    links.push({ em: body.querySelector('#udk-e').value || '🔗', n: body.querySelector('#udk-n').value.trim(), u: body.querySelector('#udk-u').value.trim() });
                    save(key, links); closeModal(); renderAppDock(b, a, uid, openModal, closeModal, toast); toast('Shortcut added!');
                };
            });
        };
        b.innerHTML = `<div class="u-dock-grid">${links.map(l => `<a class="u-dock-tile" href="${esc(l.u)}" target="_blank" rel="noopener"><span>${esc(l.em)}</span><small>${esc(l.n)}</small></a>`).join('')}</div>`;
    }

    function renderCountdowns(b, a, uid, openModal, closeModal) {
        const key = `thrive_u_${uid}_cd_v1`;
        let items = load(key, [
            { id: 'ny', name: 'New Year', date: `${new Date().getFullYear() + 1}-01-01` }
        ]);
        a.innerHTML = `<button type="button" class="u-link" id="uw-cd-add">+ Add</button>`;
        a.querySelector('#uw-cd-add').onclick = () => {
            openModal('New Countdown', `<form id="ucd-f" class="u-auth-form">
                <label class="u-field"><span>Event</span><input id="ucd-n" placeholder="Exam / Launch" required maxlength="24"></label>
                <label class="u-field"><span>Target Date</span><input id="ucd-d" type="date" required></label>
                <button class="u-btn u-btn-primary u-btn-full" type="submit">Add</button>
            </form>`, body => {
                body.querySelector('#ucd-f').onsubmit = e => {
                    e.preventDefault();
                    items.push({ id: 'cd_' + Date.now(), name: body.querySelector('#ucd-n').value.trim(), date: body.querySelector('#ucd-d').value });
                    save(key, items); closeModal(); renderCountdowns(b, a, uid, openModal, closeModal);
                };
            });
        };
        const now = new Date(); now.setHours(0, 0, 0, 0);
        b.innerHTML = `<div class="u-log-list">${items.map(it => {
            const t = new Date(it.date + 'T00:00:00');
            const days = Math.max(0, Math.ceil((t - now) / 86400000));
            return `<div class="u-log-row"><span>${esc(it.name)}</span><div style="display:flex;gap:8px;align-items:center"><b class="mono" style="color:var(--accent)">${days}d</b><button type="button" class="u-link" data-cdd="${esc(it.id)}">✕</button></div></div>`;
        }).join('')}</div>`;
        b.querySelectorAll('[data-cdd]').forEach(btn => btn.onclick = () => {
            items = items.filter(x => x.id !== btn.dataset.cdd); save(key, items); renderCountdowns(b, a, uid, openModal, closeModal);
        });
    }

    let _swIv = null, _swMs = 0, _swRun = false;
    function renderStopwatch(b) {
        const fmt = ms => {
            const s = Math.floor(ms / 1000), m = Math.floor(s / 60), d = Math.floor((ms % 1000) / 100);
            return `${String(m).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}.${d}`;
        };
        b.innerHTML = `<div style="display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:center;flex:1">
            <div class="mono" id="u-sw-val" style="font-size:2rem;font-weight:800">${fmt(_swMs)}</div>
            <div style="display:flex;gap:6px">
                <button type="button" class="u-btn u-btn-primary" id="u-sw-tg">${_swRun ? 'Pause' : 'Start'}</button>
                <button type="button" class="u-chip-btn" id="u-sw-rs">Reset</button>
            </div>
        </div>`;
        b.querySelector('#u-sw-tg').onclick = () => {
            if (_swRun) { _swRun = false; clearInterval(_swIv); }
            else {
                _swRun = true;
                const t0 = Date.now() - _swMs;
                _swIv = setInterval(() => {
                    _swMs = Date.now() - t0;
                    const el = document.getElementById('u-sw-val');
                    if (el) el.textContent = fmt(_swMs);
                }, 100);
            }
            renderStopwatch(b);
        };
        b.querySelector('#u-sw-rs').onclick = () => { _swRun = false; clearInterval(_swIv); _swMs = 0; renderStopwatch(b); };
    }

    function renderSoundMixer(b, a, activeSnd, setAmbient) {
        const list = [['rain','🌧 Rain'],['brown','🟤 Brown'],['pink','🌸 Pink'],['ocean','🌊 Ocean'],['soft','🍃 Soft'],['fire','🔥 Fire']];
        a.innerHTML = `<span class="u-badge">${activeSnd === 'off' ? 'Off' : activeSnd}</span>`;
        b.innerHTML = `<div class="u-snd-grid">${list.map(([id, lbl]) => `<button type="button" class="u-snd-tile ${activeSnd===id?'active':''}" data-msnd="${id}">${lbl}</button>`).join('')}</div>`;
        b.querySelectorAll('[data-msnd]').forEach(btn => btn.onclick = () => {
            const next = activeSnd === btn.dataset.msnd ? 'off' : btn.dataset.msnd;
            setAmbient(next);
            renderSoundMixer(b, a, next, setAmbient);
        });
    }

    function renderCalc(b) {
        let expr = '';
        b.innerHTML = `<div class="u-calc-disp mono" id="uc-d">0</div>
            <div class="u-calc-grid">${['C','(',')','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','⌫','='].map(k => `<button type="button" class="${['÷','×','−','+','='].includes(k)?'op':''}" data-ck="${k}">${k}</button>`).join('')}</div>`;
        b.querySelectorAll('[data-ck]').forEach(btn => btn.onclick = () => {
            const k = btn.dataset.ck;
            if (k === 'C') expr = '';
            else if (k === '⌫') expr = expr.slice(0, -1);
            else if (k === '=') {
                try {
                    const safe = expr.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
                    if (!/^[0-9+\-*/().\s]+$/.test(safe)) throw 0;
                    const res = Function(`"use strict";return(${safe})`)();
                    expr = Number.isFinite(res) ? String(Math.round(res*1e5)/1e5) : 'Err';
                } catch { expr = 'Err'; }
            } else { if (expr === 'Err') expr = ''; expr += k; }
            b.querySelector('#uc-d').textContent = expr || '0';
        });
    }

    function renderMood(b, a, uid) {
        const key = `thrive_u_${uid}_mood_v1`;
        const log = load(key, {});
        const tk = todayKey(), cur = log[tk] || 0;
        const moods = [['😴',1],['😐',2],['🙂',3],['⚡',4],['🔥',5]];
        a.innerHTML = `<span class="u-badge">${cur ? `${cur}/5` : 'Check in'}</span>`;
        const last7 = Array.from({length:7}, (_,i) => {
            const d = new Date(); d.setDate(d.getDate() - (6-i));
            const k = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
            return { l: d.toLocaleDateString('en-US',{weekday:'narrow'}), v: log[k] || 0 };
        });
        b.innerHTML = `<div class="u-mood-row">${moods.map(([e,v]) => `<button type="button" class="${cur===v?'active':''}" data-mv="${v}">${e}</button>`).join('')}</div>
            <div class="u-spark">${last7.map((x,i) => `<div class="${i===6?'today':''}"><i style="height:${Math.max(12,x.v*20)}%"></i><span>${x.l}</span></div>`).join('')}</div>`;
        b.querySelectorAll('[data-mv]').forEach(btn => btn.onclick = () => {
            log[tk] = parseInt(btn.dataset.mv, 10); save(key, log); renderMood(b, a, uid);
        });
    }

    function renderEisenhower(b, a, uid) {
        const key = `thrive_u_${uid}_ei_v1`;
        const d = load(key, { q1:'', q2:'', q3:'', q4:'' });
        a.innerHTML = `<button type="button" class="u-link" id="uw-ei-clr">Clear</button>`;
        a.querySelector('#uw-ei-clr').onclick = () => { save(key, {q1:'',q2:'',q3:'',q4:''}); renderEisenhower(b, a, uid); };
        const qs = [['q1','Do Now','#FB7185'],['q2','Schedule','#38BDF8'],['q3','Quick','#F59E0B'],['q4','Later','#64748B']];
        b.innerHTML = `<div class="u-ei-grid">${qs.map(([k,l,c]) => `<div class="u-ei-cell" style="border-top:2px solid ${c}"><small>${l}</small><textarea data-ek="${k}" placeholder="Add…">${esc(d[k]||'')}</textarea></div>`).join('')}</div>`;
        b.querySelectorAll('textarea').forEach(ta => ta.oninput = () => { d[ta.dataset.ek] = ta.value; save(key, d); });
    }

    function renderFlashcards(b, a, uid, openModal, closeModal) {
        const key = `thrive_u_${uid}_fc_v1`;
        let deck = load(key, { idx: 0, flip: false, cards: [
            { q: 'Pareto 80/20 Rule?', a: '80% of results come from 20% of key effort.' },
            { q: 'Binary Search Time?', a: 'O(log n) on a sorted array.' },
            { q: 'Parkinson’s Law?', a: 'Work expands to fill the time available.' }
        ]});
        a.innerHTML = `<button type="button" class="u-link" id="uw-fc-add">+ Card</button>`;
        a.querySelector('#uw-fc-add').onclick = () => {
            openModal('New Flashcard', `<form id="ufc-f" class="u-auth-form">
                <label class="u-field"><span>Front (Question)</span><input id="ufc-q" required maxlength="100"></label>
                <label class="u-field"><span>Back (Answer)</span><textarea id="ufc-a" rows="3" class="u-notes-ta" required></textarea></label>
                <button class="u-btn u-btn-primary u-btn-full" type="submit">Add Card</button>
            </form>`, body => {
                body.querySelector('#ufc-f').onsubmit = e => {
                    e.preventDefault();
                    deck.cards.push({ q: body.querySelector('#ufc-q').value.trim(), a: body.querySelector('#ufc-a').value.trim() });
                    deck.idx = deck.cards.length - 1; deck.flip = false;
                    save(key, deck); closeModal(); renderFlashcards(b, a, uid, openModal, closeModal);
                };
            });
        };
        const cur = deck.cards[deck.idx % Math.max(1, deck.cards.length)] || { q:'Add a card!', a:'Tap + Card' };
        b.innerHTML = `<button type="button" class="u-fc-card ${deck.flip?'flipped':''}" id="ufc-tap">
            <small>${deck.flip?'ANSWER':'TAP TO FLIP'} • ${(deck.idx%deck.cards.length)+1}/${deck.cards.length}</small>
            <div>${esc(deck.flip ? cur.a : cur.q)}</div>
        </button><div style="display:flex;justify-content:space-between;gap:6px">
            <button type="button" class="u-chip-btn" id="ufc-p">←</button>
            <button type="button" class="u-chip-btn" id="ufc-d">✕</button>
            <button type="button" class="u-chip-btn" id="ufc-n">→</button>
        </div>`;
        b.querySelector('#ufc-tap').onclick = () => { deck.flip = !deck.flip; save(key, deck); renderFlashcards(b, a, uid, openModal, closeModal); };
        b.querySelector('#ufc-n').onclick = () => { deck.idx = (deck.idx + 1) % deck.cards.length; deck.flip = false; save(key, deck); renderFlashcards(b, a, uid, openModal, closeModal); };
        b.querySelector('#ufc-p').onclick = () => { deck.idx = (deck.idx - 1 + deck.cards.length) % deck.cards.length; deck.flip = false; save(key, deck); renderFlashcards(b, a, uid, openModal, closeModal); };
        b.querySelector('#ufc-d').onclick = () => { if (deck.cards.length <= 1) return; deck.cards.splice(deck.idx, 1); deck.idx = 0; deck.flip = false; save(key, deck); renderFlashcards(b, a, uid, openModal, closeModal); };
    }

    let _brIv = null;
    function renderBreath(b, a) {
        let on = false, step = 0, sec = 4;
        const phases = [['Inhale', true], ['Hold', true], ['Exhale', false], ['Rest', false]];
        const draw = () => {
            a.innerHTML = `<span class="u-badge">${on ? phases[step][0] : '4-4-4-4'}</span>`;
            b.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;flex:1">
                <div class="u-br-orb ${on && phases[step][1] ? 'expand' : ''}" id="ubr-orb">${on ? sec : 'Go'}</div>
                <button type="button" class="u-chip-btn" id="ubr-tg">${on ? 'Stop' : 'Start 1m Reset'}</button>
            </div>`;
            b.querySelector('#ubr-tg').onclick = () => {
                if (on) { on = false; clearInterval(_brIv); draw(); return; }
                on = true; step = 0; sec = 4; draw();
                _brIv = setInterval(() => {
                    if (!document.getElementById('ubr-orb')) { clearInterval(_brIv); return; }
                    sec--;
                    if (sec <= 0) { step = (step + 1) % 4; sec = 4; }
                    draw();
                }, 1000);
            };
        };
        draw();
    }

    function renderWins(b, a, uid) {
        const key = `thrive_u_${uid}_wins_${todayKey()}`;
        const w = load(key, ['', '', '']);
        a.innerHTML = `<span class="u-badge">${w.filter(x => x.trim()).length}/3</span>`;
        b.innerHTML = `<div style="display:flex;flex-direction:column;gap:5px">${w.map((v, i) => `<input class="u-win-inp" data-wi="${i}" value="${esc(v)}" placeholder="Win #${i+1} today…" maxlength="50">`).join('')}</div>`;
        b.querySelectorAll('.u-win-inp').forEach(inp => inp.oninput = () => {
            w[parseInt(inp.dataset.wi, 10)] = inp.value; save(key, w);
            a.innerHTML = `<span class="u-badge">${w.filter(x => x.trim()).length}/3</span>`;
        });
    }

    /* ===== 4 BUILT-IN MIND GAMES ===== */
    function renderGamesLobby(box, uid) {
        const bestKey = `thrive_u_${uid}_gbest_v1`;
        const best = load(bestKey, { rx: 0, math: 0, mem: 0, type: 0 });
        box.innerHTML = `<div class="u-games-grid">
            <div class="u-game-card"><h3>⚡ Reaction Speed</h3><p class="u-muted">Wait for green and tap instantly.</p><span class="u-badge mono">Best: ${best.rx ? best.rx + 'ms' : '—'}</span><button type="button" class="u-btn u-btn-primary" data-gp="rx">Play</button></div>
            <div class="u-game-card"><h3>🧮 Math Blitz (45s)</h3><p class="u-muted">Rapid arithmetic sprint + combo streak.</p><span class="u-badge mono">Best: ${best.math || '—'}</span><button type="button" class="u-btn u-btn-primary" data-gp="math">Play</button></div>
            <div class="u-game-card"><h3>🧩 Memory Grid</h3><p class="u-muted">Recall expanding flash sequences.</p><span class="u-badge mono">Best: Lvl ${best.mem || '—'}</span><button type="button" class="u-btn u-btn-primary" data-gp="mem">Play</button></div>
            <div class="u-game-card"><h3>⌨️ Typing Sprint (30s)</h3><p class="u-muted">Sharp WPM focus warmup.</p><span class="u-badge mono">Best: ${best.type ? best.type + ' WPM' : '—'}</span><button type="button" class="u-btn u-btn-primary" data-gp="type">Play</button></div>
        </div>`;
        const saveBest = (k, val, lower = false) => {
            if (!best[k] || (lower ? val < best[k] : val > best[k])) { best[k] = val; save(bestKey, best); }
        };
        box.querySelectorAll('[data-gp]').forEach(btn => btn.onclick = () => {
            const g = btn.dataset.gp;
            if (g === 'rx') startReaction(box, saveBest, () => renderGamesLobby(box, uid));
            else if (g === 'math') startMath(box, saveBest, () => renderGamesLobby(box, uid));
            else if (g === 'mem') startMemory(box, saveBest, () => renderGamesLobby(box, uid));
            else startTyping(box, saveBest, () => renderGamesLobby(box, uid));
        });
    }

    function startReaction(box, saveBest, back) {
        let state = 'wait', t0 = 0, to = null;
        box.innerHTML = `<div class="u-gstage"><button type="button" class="u-chip-btn" id="ug-bk">← Games</button><div class="u-rx-pad wait" id="urx">Wait for GREEN…</div></div>`;
        box.querySelector('#ug-bk').onclick = () => { clearTimeout(to); back(); };
        const pad = box.querySelector('#urx');
        to = setTimeout(() => { state = 'go'; t0 = performance.now(); pad.className = 'u-rx-pad go'; pad.textContent = 'TAP NOW!'; }, 1400 + Math.random() * 2200);
        pad.onclick = () => {
            if (state === 'wait') { clearTimeout(to); pad.className = 'u-rx-pad'; pad.textContent = 'Too soon! Tap to retry'; state = 'done'; }
            else if (state === 'go') {
                const ms = Math.round(performance.now() - t0); saveBest('rx', ms, true);
                pad.className = 'u-rx-pad'; pad.textContent = `${ms} ms! Tap to play again`; state = 'done';
            } else startReaction(box, saveBest, back);
        };
    }

    function startMath(box, saveBest, back) {
        let score = 0, left = 45, ans = 0;
        const gen = () => {
            const a = 4 + Math.floor(Math.random() * 18), b = 2 + Math.floor(Math.random() * 14);
            const op = ['+','-','×'][Math.floor(Math.random() * 3)];
            ans = op === '+' ? a + b : op === '-' ? a - b : a * b;
            box.querySelector('#um-q').textContent = `${a} ${op} ${b} = ?`;
            const inp = box.querySelector('#um-i'); inp.value = ''; inp.focus();
        };
        box.innerHTML = `<div class="u-gstage"><div style="display:flex;justify-content:space-between;width:100%"><button type="button" class="u-chip-btn" id="ug-bk">← Games</button><span class="u-badge mono" id="um-st">45s • Score 0</span></div>
            <div class="mono" id="um-q" style="font-size:2.6rem;font-weight:800"></div>
            <form id="um-f" class="u-inline-form" style="max-width:260px"><input type="number" id="um-i" placeholder="Answer" required><button class="u-btn u-btn-primary" type="submit">Go</button></form></div>`;
        const iv = setInterval(() => {
            left--; const st = document.getElementById('um-st');
            if (!st) { clearInterval(iv); return; }
            st.textContent = `${left}s • Score ${score}`;
            if (left <= 0) { clearInterval(iv); saveBest('math', score); box.querySelector('#um-q').textContent = `Time! Score: ${score}`; box.querySelector('#um-f').innerHTML = `<button type="button" class="u-btn u-btn-primary" id="um-re">Play Again</button>`; box.querySelector('#um-re').onclick = () => startMath(box, saveBest, back); }
        }, 1000);
        box.querySelector('#ug-bk').onclick = () => { clearInterval(iv); back(); };
        box.querySelector('#um-f').onsubmit = e => { e.preventDefault(); if (parseInt(box.querySelector('#um-i').value, 10) === ans) score++; gen(); };
        gen();
    }

    function startMemory(box, saveBest, back) {
        let level = 1, seq = [], idx = 0, locked = true;
        box.innerHTML = `<div class="u-gstage"><div style="display:flex;justify-content:space-between;width:100%"><button type="button" class="u-chip-btn" id="ug-bk">← Games</button><span class="u-badge mono" id="ugm-l">Level 1</span></div>
            <div class="u-mem-grid">${Array.from({length:9},(_,i)=>`<button type="button" data-mi="${i}"></button>`).join('')}</div>
            <small class="u-muted" id="ugm-msg">Watch the pattern…</small></div>`;
        box.querySelector('#ug-bk').onclick = back;
        const tiles = box.querySelectorAll('[data-mi]');
        const flash = (i, ms = 380) => new Promise(res => { tiles[i]?.classList.add('lit'); setTimeout(() => { tiles[i]?.classList.remove('lit'); setTimeout(res, 150); }, ms); });
        const play = async () => {
            locked = true; idx = 0;
            box.querySelector('#ugm-l').textContent = `Level ${level}`;
            box.querySelector('#ugm-msg').textContent = 'Watch the pattern…';
            seq.push(Math.floor(Math.random() * 9));
            await new Promise(r => setTimeout(r, 420));
            for (const s of seq) await flash(s);
            locked = false; box.querySelector('#ugm-msg').textContent = 'Repeat it!';
        };
        tiles.forEach(t => t.onclick = async () => {
            if (locked) return;
            const i = parseInt(t.dataset.mi, 10);
            flash(i, 160);
            if (i === seq[idx]) {
                idx++;
                if (idx === seq.length) { saveBest('mem', level); level++; play(); }
            } else {
                locked = true; box.querySelector('#ugm-msg').textContent = `Missed at Level ${level}! Tap ← Games or retry.`;
                setTimeout(() => { level = 1; seq = []; play(); }, 1100);
            }
        });
        play();
    }

    function startTyping(box, saveBest, back) {
        const samples = [
            'Deep work is the superpower of our economy. Focus deeply on one meaningful problem.',
            'Small daily habits compound quietly into remarkable mastery over a full year.',
            'Clarity precedes mastery. Protect your morning hours and finish your hardest task first.'
        ];
        const target = samples[Math.floor(Math.random() * samples.length)];
        let started = false, left = 30, iv = null;
        box.innerHTML = `<div class="u-gstage"><div style="display:flex;justify-content:space-between;width:100%"><button type="button" class="u-chip-btn" id="ug-bk">← Games</button><span class="u-badge mono" id="utp-st">30s</span></div>
            <p class="u-tp-txt">${esc(target)}</p>
            <textarea id="utp-i" class="u-notes-ta" rows="3" placeholder="Start typing to begin the 30s timer…"></textarea>
            <div class="mono" id="utp-res" style="color:var(--accent);font-weight:700"></div></div>`;
        box.querySelector('#ug-bk').onclick = () => { clearInterval(iv); back(); };
        const inp = box.querySelector('#utp-i'); inp.focus();
        inp.oninput = () => {
            if (started) return;
            started = true;
            iv = setInterval(() => {
                left--;
                const st = document.getElementById('utp-st'); if (!st) { clearInterval(iv); return; }
                st.textContent = `${left}s`;
                if (left <= 0) {
                    clearInterval(iv); inp.disabled = true;
                    const words = inp.value.trim().split(/\s+/).filter(Boolean).length;
                    const wpm = words * 2; saveBest('type', wpm);
                    box.querySelector('#utp-res').textContent = `Done! ${wpm} WPM`;
                }
            }, 1000);
        };
    }

    return {
        THEMES, COMBOS, QUOTES, formatWordClock, buildAnalogSVG, burstConfetti,
        renderDayProgress, renderWorldClock, renderAppDock, renderCountdowns,
        renderStopwatch, renderSoundMixer, renderCalc, renderMood,
        renderEisenhower, renderFlashcards, renderBreath, renderWins,
        renderGamesLobby
    };
})();
window.UAddons = UAddons;
