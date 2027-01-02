/* =====================================================================
   THRIVE — UTKARSH WORKSPACE OS v47 (js/utkarsh.js)
   16 Themes • 6 Combos • 10 Clocks • 22 Widgets • 4 Mind Games
   40+ Quotes • Focus Lab + 6 Sounds • Full Edit Studio • Live Squad
   ===================================================================== */

const ThriveU = (() => {
    const ACTIVE_KEY = 'thrive_u_active_profile_v1';
    const CHEER_SEEN_KEY = 'thrive_u_last_cheer_v1';
    const ACCENTS = ['#38BDF8', '#10B981', '#8B7CFF', '#F59E0B', '#FB7185', '#F97316', '#2DD4BF', '#A3E635', '#EC4899', '#60A5FA'];

    const WIDGETS = [
        { id: 'clock',       title: 'Clock',         sz: 'w' },
        { id: 'squad',       title: 'Shared Quota',  sz: 's' },
        { id: 'timer',       title: 'Quick Timer',   sz: 's' },
        { id: 'goals',       title: 'Goals',         sz: 's' },
        { id: 'tasks',       title: 'Tasks',         sz: 's' },
        { id: 'quote',       title: 'Quote',         sz: 'w' },
        { id: 'notes',       title: 'Notes',         sz: 's' },
        { id: 'habits',      title: 'Hydration',     sz: 's' },
        { id: 'pulse',       title: '7-Day Pulse',   sz: 's' },
        { id: 'calendar',    title: 'Mini Cal',      sz: 's' },
        { id: 'dayprogress', title: 'Day & Year',    sz: 's' },
        { id: 'worldclock',  title: 'World Clocks',  sz: 's' },
        { id: 'appdock',     title: 'Quick Links',   sz: 's' },
        { id: 'countdown',   title: 'Countdowns',    sz: 's' },
        { id: 'stopwatch',   title: 'Stopwatch',     sz: 's' },
        { id: 'soundboard',  title: 'Sound Mixer',   sz: 's' },
        { id: 'calculator',  title: 'Calculator',    sz: 's' },
        { id: 'mood',        title: 'Mood & Energy', sz: 's' },
        { id: 'eisenhower',  title: 'Matrix 2×2',    sz: 's' },
        { id: 'flashcards',  title: 'Flashcards',    sz: 's' },
        { id: 'breath',      title: 'Box Breath',    sz: 's' },
        { id: 'wins',        title: '3 Daily Wins',  sz: 's' }
    ];

    const PRESETS = {
        balanced: [
            { id: 'clock', sz: 'w' }, { id: 'squad', sz: 's' },
            { id: 'timer', sz: 's' }, { id: 'goals', sz: 's' }, { id: 'tasks', sz: 's' },
            { id: 'quote', sz: 'w' }, { id: 'habits', sz: 's' },
            { id: 'pulse', sz: 's' }, { id: 'notes', sz: 's' }, { id: 'calendar', sz: 's' }
        ],
        minimal: [
            { id: 'clock', sz: 'w' }, { id: 'squad', sz: 's' },
            { id: 'timer', sz: 's' }, { id: 'goals', sz: 's' }, { id: 'tasks', sz: 's' }
        ],
        study: [
            { id: 'clock', sz: 'w' }, { id: 'timer', sz: 's' },
            { id: 'squad', sz: 's' }, { id: 'goals', sz: 'w' },
            { id: 'tasks', sz: 's' }, { id: 'flashcards', sz: 's' }, { id: 'notes', sz: 's' }
        ],
        squad: [
            { id: 'squad', sz: 'w' }, { id: 'timer', sz: 's' },
            { id: 'clock', sz: 'w' }, { id: 'pulse', sz: 's' },
            { id: 'goals', sz: 's' }, { id: 'wins', sz: 's' }, { id: 'quote', sz: 's' }
        ],
        pro: [
            { id: 'clock', sz: 'w' }, { id: 'squad', sz: 's' },
            { id: 'timer', sz: 's' }, { id: 'dayprogress', sz: 's' }, { id: 'worldclock', sz: 's' },
            { id: 'goals', sz: 's' }, { id: 'tasks', sz: 's' }, { id: 'soundboard', sz: 's' },
            { id: 'appdock', sz: 's' }, { id: 'countdown', sz: 's' }, { id: 'mood', sz: 's' }
        ]
    };

    const getThemes = () => (typeof UAddons !== 'undefined' ? UAddons.THEMES : [{ id: 'obsidian', name: 'Obsidian', bg: '#0A0C10', c: '#38BDF8', light: false }]);
    const getQuotesBase = () => (typeof UAddons !== 'undefined' ? UAddons.QUOTES : []);

    let _profile = null;
    let _prefs = defaultPrefs();
    let _data = { pomodoro: [], goals: [], todos: [], reminders: [], notes: '', water: 0, waterDate: todayStr(), quoteIdx: 0, customQuotes: [], favQuotes: [], pinnedQuote: null };
    let _activeView = 'desk';
    let _editMode = false;
    let _swapIdx = null;
    let _colorIdx = null;
    let _undo = [];
    let _themeFilter = 'all';
    let _qCat = 'All', _qSearch = '';
    let _goalFilter = 'all';
    let _squadData = null;
    let _squadTimer = null;
    let _saveTimer = null;
    let _calY = new Date().getFullYear(), _calM = new Date().getMonth(), _calSel = todayStr();
    let _sizeStep = 0;

    const _timer = {
        mode: 'focus', focusMin: 25, totalSec: 1500, remaining: 1500,
        running: false, iv: null, hb: 0, drifts: 0, halfRung: false, fiveRung: false,
        segPlan: null, segIdx: 0, afterBreakNextSeg: false
    };
    let _audioCtx = null, _sndNode = null, _sndGain = null, _sndType = 'off', _sndVol = 0.30;
    let _wakeLock = null;
    let _lastEyeMin = -1, _lastWaterMin = -1, _lastChimeHr = -1;

    function defaultPrefs() {
        return {
            theme: 'obsidian', accent: '#38BDF8', font: 'clean',
            backdrop: 'glow', material: 'solid', railPos: 'left',
            clockStyle: 'editorial', analogSkin: 'swiss', clockScale: 100,
            showGreeting: true, showDayBar: true, blinkColon: true,
            textColor: '', titleColor: '', borderColor: '',
            radius: 20, gap: 14, opacity: 100, cols: 'auto', wallDim: 45,
            use24h: false, showSec: true, lowFx: false,
            timerStyle: 'ring', focusAtmo: 'theme', halfBell: false,
            chimeHourly: false, eyeCare: false, waterNudge: false,
            confetti: true, wakeLock: false, autoBreak: false,
            wakeHr: 6, sleepHr: 23,
            widgets: PRESETS.balanced.map(w => ({ ...w })),
            _updatedAt: 0
        };
    }

    const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
    function todayStr() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    }
    function hexAlpha(hex, a) {
        if (!hex || !hex.startsWith('#') || hex.length !== 7) return hex;
        return `rgba(${parseInt(hex.slice(1,3),16)},${parseInt(hex.slice(3,5),16)},${parseInt(hex.slice(5,7),16)},${a})`;
    }
    function fmtMins(m) {
        m = Math.max(0, Math.round(m || 0));
        if (m < 60) return `${m}m`;
        const h = Math.floor(m / 60), r = m % 60;
        return r ? `${h}h ${r}m` : `${h}h`;
    }
    function fmtMMSS(sec) {
        sec = Math.max(0, Math.round(sec));
        return `${String(Math.floor(sec / 60)).padStart(2,'0')}:${String(sec % 60).padStart(2,'0')}`;
    }
    function greeting() {
        const h = new Date().getHours();
        const nm = _profile?.displayName ? `, ${_profile.displayName}` : '';
        if (h < 5) return `Quiet Hours${nm}`;
        if (h < 12) return `Good Morning${nm}`;
        if (h < 17) return `Good Afternoon${nm}`;
        if (h < 22) return `Good Evening${nm}`;
        return `Late Focus${nm}`;
    }
    function toast(msg) {
        const box = document.getElementById('u-toasts'); if (!box) return;
        const el = document.createElement('div'); el.className = 'u-toast'; el.textContent = msg;
        box.appendChild(el);
        setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.25s'; setTimeout(() => el.remove(), 260); }, 2500);
    }

    const storageKey = () => `thrive_u_${(_profile?.userId || 'utkarsh')}_vault_v1`;
    const wallKey = () => `thrive_u_${(_profile?.userId || 'utkarsh')}_wall_v1`;

    function saveLocal() {
        if (!_profile) return;
        _prefs._updatedAt = Date.now();
        const payload = {
            prefs: _prefs,
            pomodoro: _data.pomodoro,
            deletedPomoIds: (_data.deletedPomoIds || []).slice(-300),
            goals: _data.goals,
            todos: _data.todos,
            reminders: _data.reminders,
            kv: {
                thrive_desk_u_notes: _data.notes || '',
                thrive_desk_u_water: String(_data.water || 0),
                thrive_desk_u_waterDate: _data.waterDate || todayStr(),
                thrive_desk_u_quoteIdx: String(_data.quoteIdx || 0),
                thrive_desk_u_cq: JSON.stringify(_data.customQuotes || []),
                thrive_desk_u_fq: JSON.stringify(_data.favQuotes || []),
                thrive_desk_u_pq: JSON.stringify(_data.pinnedQuote || null)
            },
            kvUpdatedAt: Date.now(),
            updatedAt: Date.now()
        };
        try { localStorage.setItem(storageKey(), JSON.stringify(payload)); } catch {}
        if (_saveTimer) clearTimeout(_saveTimer);
        if (arguments[0] === true) pushVault(payload);
        else _saveTimer = setTimeout(() => pushVault(payload), 900);
    }

    function loadLocal() {
        try {
            const raw = JSON.parse(localStorage.getItem(storageKey()) || 'null');
            if (!raw) return;
            if (raw.prefs) _prefs = { ...defaultPrefs(), ...raw.prefs, widgets: Array.isArray(raw.prefs.widgets) ? raw.prefs.widgets : defaultPrefs().widgets };
            if (Array.isArray(raw.pomodoro)) _data.pomodoro = raw.pomodoro;
            if (Array.isArray(raw.deletedPomoIds)) _data.deletedPomoIds = raw.deletedPomoIds.slice(-300);
            if (Array.isArray(raw.goals)) _data.goals = raw.goals;
            if (Array.isArray(raw.todos)) _data.todos = raw.todos;
            if (Array.isArray(raw.reminders)) _data.reminders = raw.reminders;
            if (raw.kv) {
                _data.notes = raw.kv.thrive_desk_u_notes || '';
                if (raw.kv.thrive_desk_u_waterDate === todayStr()) {
                    _data.water = parseInt(raw.kv.thrive_desk_u_water || '0', 10) || 0;
                    _data.waterDate = todayStr();
                }
                _data.quoteIdx = parseInt(raw.kv.thrive_desk_u_quoteIdx || '0', 10) || 0;
                try { _data.customQuotes = JSON.parse(raw.kv.thrive_desk_u_cq || '[]'); } catch {}
                try { _data.favQuotes = JSON.parse(raw.kv.thrive_desk_u_fq || '[]'); } catch {}
                try { _data.pinnedQuote = JSON.parse(raw.kv.thrive_desk_u_pq || 'null'); } catch {}
            }
        } catch {}
        if (_data.waterDate !== todayStr()) { _data.water = 0; _data.waterDate = todayStr(); }
    }

    async function pushVault(payload) {
        if (!_profile || !navigator.onLine) return;
        try {
            const res = await fetch('/api/desk_vault', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: _profile.userId, data: payload }), cache: 'no-store'
            });
            if (res.ok) {
                const j = await res.json();
                const lbl = document.getElementById('us-sync-status');
                if (lbl) lbl.textContent = `Synced (${j.storage === 'cloud' ? 'Cloud' : 'Server DB'}) • ${_data.pomodoro.length} sessions`;
            }
        } catch {}
    }

    async function pullVault() {
        if (!_profile || !navigator.onLine) return;
        try {
            const res = await fetch(`/api/desk_vault/${encodeURIComponent(_profile.userId)}?_=${Date.now()}`, { cache: 'no-store' });
            if (!res.ok) return;
            const j = await res.json();
            const v = j.data; if (!v || typeof v !== 'object') return;
            const merge = (a, b) => {
                const m = {};
                const put = x => {
                    if (!x?.id) return;
                    const prev = m[x.id];
                    if (!prev) { m[x.id] = x; return; }
                    if (x.partial && !prev.partial) return;
                    if (!x.partial && prev.partial) { m[x.id] = x; return; }
                    const xSec = Number(x.duration || 0), pSec = Number(prev.duration || 0);
                    if (xSec > pSec || (xSec === pSec && (x.completedAt || 0) >= (prev.completedAt || 0))) m[x.id] = x;
                };
                (a || []).forEach(put);
                (b || []).forEach(put);
                return Object.values(m);
            };
            if (v.prefs && parseInt(v.prefs._updatedAt || 0, 10) > parseInt(_prefs._updatedAt || 0, 10)) {
                _prefs = { ...defaultPrefs(), ...v.prefs, widgets: Array.isArray(v.prefs.widgets) ? v.prefs.widgets : _prefs.widgets };
            }
            if (Array.isArray(v.deletedPomoIds)) {
                _data.deletedPomoIds = Array.from(new Set([...(_data.deletedPomoIds || []), ...v.deletedPomoIds])).slice(-300);
            }
            const delSet = new Set(_data.deletedPomoIds || []);
            if (Array.isArray(v.pomodoro)) _data.pomodoro = merge(_data.pomodoro, v.pomodoro).filter(x => x && !delSet.has(x.id));
            if (Array.isArray(v.goals)) _data.goals = merge(_data.goals, v.goals);
            if (Array.isArray(v.todos)) _data.todos = merge(_data.todos, v.todos);
            if (Array.isArray(v.reminders)) _data.reminders = merge(_data.reminders, v.reminders);
            const lbl = document.getElementById('us-sync-status');
            if (lbl) lbl.textContent = `Synced (${j.storage === 'cloud' ? 'Cloud' : 'Server DB'}) • ${_data.pomodoro.length} sessions`;
            applyPrefs(); renderAll();
        } catch {}
    }

    function calcStats() {
        const today = todayStr(), byDay = {}, todayLog = [];
        let minsToday = 0, sessionsToday = 0;
        _data.pomodoro.forEach(r => {
            const m = parseInt(r.durationMin || Math.round((r.duration || 0) / 60), 10) || 0;
            if (m <= 0) return;
            if (r.date) byDay[r.date] = (byDay[r.date] || 0) + m;
            if (r.date === today) {
                minsToday += m; sessionsToday++;
                todayLog.push({
                    id: r.id || '',
                    task: r.task || 'Deep Focus', durationMin: m, duration: Number(r.duration || 0),
                    autoSaved: !!(r.autoSaved || r.partial), completedAt: r.completedAt || 0,
                    goalDone: !!r.goalDone, segmentGoal: r.segmentGoal || '',
                    segmentIndex: r.segmentIndex || 0, segmentTotal: r.segmentTotal || 0
                });
            }
        });
        todayLog.sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
        const last7 = Array.from({ length: 7 }, (_, i) => {
            const d = new Date(); d.setDate(d.getDate() - (6 - i));
            const k = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
            return { date: k, label: d.toLocaleDateString('en-US', { weekday: 'narrow' }), mins: byDay[k] || 0 };
        });
        let streak = 0; const cur = new Date();
        if (!byDay[today]) cur.setDate(cur.getDate() - 1);
        for (let i = 0; i < 365; i++) {
            const k = `${cur.getFullYear()}-${String(cur.getMonth()+1).padStart(2,'0')}-${String(cur.getDate()).padStart(2,'0')}`;
            if (byDay[k] > 0) { streak++; cur.setDate(cur.getDate() - 1); } else break;
        }
        return { minsToday, sessionsToday, streak, todayLog: todayLog.slice(0, 12), last7, goalsDone: _data.goals.filter(g => (g.current||0) >= (g.total||1)).length, goalsTotal: _data.goals.length };
    }

    /* ===== SQUAD REAL-TIME SYNC (Fast 2.5s active / 12s bg / 1-RT chat & colors) ===== */
    let _squadWarn = '';
    let _squadInFlight = false;
    let _sqH2hMode = 'bars';
    let _sqLastHbAt = 0;

    function applySquadPayload(d) {
        if (!d || d.status !== 'success') return;
        _squadData = d;
        _squadData._recvAt = Date.now();
        _squadWarn = d.storageWarning || '';
        renderSquadView(); renderSquadMini();
        checkIncomingCheer(_squadData.cheers || []);
        const partnerLive = (_squadData.members || []).some(m => m.userId !== _profile?.userId && m.isLive);
        document.getElementById('u-rail-squad-dot')?.classList.toggle('hidden', !partnerLive);
        const pill = document.getElementById('u-top-squad-txt');
        if (pill) pill.textContent = `${partnerLive ? '● Live · ' : 'Squad '}${fmtMins(_squadData.combinedMinsToday || 0)}/${fmtMins(_squadData.combinedQuotaMin || 480)}`;
    }

    async function setMySquadColor(hex) {
        if (!_profile) return;
        _profile.avatarColor = hex;
        try { localStorage.setItem(ACTIVE_KEY, JSON.stringify(_profile)); } catch {}
        if (_squadData?.members) {
            const me = _squadData.members.find(m => m.userId === _profile.userId);
            if (me) me.avatarColor = hex;
            renderSquadView();
        }
        try {
            const res = await fetch('/api/squad/color', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ roomId: _profile.roomId || 'akshat-utkarsh', userId: _profile.userId, color: hex, todayDate: todayStr() })
            });
            if (res.ok) applySquadPayload(await res.json());
            toast('Color updated!');
        } catch {}
    }

    async function sendHeartbeat(event = null, explicitColor = false, forceReset = false) {
        if (!_profile || !navigator.onLine) return;
        _sqLastHbAt = Date.now();
        const st = calcStats();
        const status = _timer.running ? (_timer.mode === 'focus' ? 'focusing' : 'break') : (_timer.remaining < _timer.totalSec ? 'paused' : 'idle');
        const curSeg = (_timer.segPlan && _timer.mode === 'focus') ? _timer.segPlan.segments[_timer.segIdx] : null;
        const liveTask = curSeg
            ? `Seg ${_timer.segIdx + 1}/${_timer.segPlan.segments.length}${curSeg.goal ? ' · ' + curSeg.goal : ''}`
            : (document.getElementById('u-f-task')?.value.trim() || 'Deep Focus');
        try {
            const res = await fetch('/api/squad/heartbeat', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    roomId: _profile.roomId || 'akshat-utkarsh',
                    userId: _profile.userId, displayName: _profile.displayName,
                    avatarColor: _profile.avatarColor || '#10B981',
                    explicitColor,
                    dailyQuotaMin: _profile.dailyQuotaMin || 240,
                    todayDate: todayStr(),
                    minsToday: st.minsToday, sessionsToday: st.sessionsToday,
                    goalsDone: st.goalsDone, goalsTotal: st.goalsTotal, streak: st.streak,
                    status, liveTask,
                    liveRemainingSec: _timer.remaining, liveTotalSec: _timer.totalSec,
                    todayLog: st.todayLog, last7Days: st.last7, forceReset, event
                }), cache: 'no-store'
            });
            if (res.ok) applySquadPayload(await res.json());
        } catch {}
    }

    async function fetchSquad(heal = false) {
        if (!_profile || _squadInFlight) return;
        _squadInFlight = true;
        try {
            const res = await fetch(`/api/squad/${encodeURIComponent(_profile.roomId || 'akshat-utkarsh')}?today=${encodeURIComponent(todayStr())}${heal ? '&heal=1' : ''}&_=${Date.now()}`, { cache: 'no-store' });
            if (res.ok) applySquadPayload(await res.json());
        } catch {} finally {
            _squadInFlight = false;
        }
    }

    function checkIncomingCheer(cheers) {
        if (!_profile || !cheers.length) return;
        const seen = parseInt(localStorage.getItem(CHEER_SEEN_KEY) || '0', 10);
        const latest = cheers.find(c => c.toId === _profile.userId && c.fromId !== _profile.userId && (c.ts || 0) > seen);
        if (latest) {
            localStorage.setItem(CHEER_SEEN_KEY, String(latest.ts));
            if (seen > 0) {
                document.getElementById('u-cheer-em').textContent = latest.emoji || '🔥';
                document.getElementById('u-cheer-from').textContent = latest.fromName || 'Friend';
                document.getElementById('u-cheer-msg').textContent = latest.message || '';
                const bn = document.getElementById('u-cheer-banner');
                bn?.classList.remove('hidden');
                setTimeout(() => bn?.classList.add('hidden'), 6500);
                playChime();
            }
        } else if (!seen && cheers[0]?.ts) localStorage.setItem(CHEER_SEEN_KEY, String(cheers[0].ts));
    }

    function startSquadLoop() {
        if (_squadTimer) clearTimeout(_squadTimer);
        sendHeartbeat();
        const loop = async () => {
            if (!document.hidden && _profile) {
                if (Date.now() - _sqLastHbAt >= 25000) await sendHeartbeat();
                else await fetchSquad(false);
            }
            const delay = _activeView === 'squad' ? 2500 : 12000;
            _squadTimer = setTimeout(loop, delay);
        };
        _squadTimer = setTimeout(loop, 2500);
    }

    /* ===== APPEARANCE, WALLPAPER & WAKE LOCK ===== */
    function applyPrefs() {
        const root = document.documentElement;
        root.setAttribute('data-u-theme', _prefs.theme || 'obsidian');
        root.setAttribute('data-u-font', _prefs.font || 'clean');
        root.setAttribute('data-u-backdrop', _prefs.backdrop || 'glow');
        root.setAttribute('data-u-material', _prefs.material || 'solid');
        root.setAttribute('data-u-rail', _prefs.railPos || 'left');
        root.setAttribute('data-u-cols', _prefs.cols || 'auto');
        root.style.setProperty('--radius', `${_prefs.radius ?? 20}px`);
        root.style.setProperty('--gap', `${_prefs.gap ?? 14}px`);
        root.style.setProperty('--u-card-op', ((_prefs.opacity ?? 100) / 100).toFixed(2));
        root.style.setProperty('--u-cscale', ((_prefs.clockScale ?? 100) / 100).toFixed(2));
        root.style.setProperty('--u-wall-op', (1 - (_prefs.wallDim ?? 45) / 100).toFixed(2));
        if (_prefs.accent) {
            root.style.setProperty('--accent', _prefs.accent);
            root.style.setProperty('--accent-soft', hexAlpha(_prefs.accent, 0.16));
        }
        if (_prefs.textColor) {
            root.style.setProperty('--text', _prefs.textColor);
            root.style.setProperty('--text-2', hexAlpha(_prefs.textColor, 0.72));
            root.style.setProperty('--text-3', hexAlpha(_prefs.textColor, 0.48));
        } else { root.style.removeProperty('--text'); root.style.removeProperty('--text-2'); root.style.removeProperty('--text-3'); }
        if (_prefs.titleColor) { root.setAttribute('data-u-titles', '1'); root.style.setProperty('--u-title-color', _prefs.titleColor); }
        else { root.removeAttribute('data-u-titles'); root.style.removeProperty('--u-title-color'); }
        if (_prefs.borderColor) { root.setAttribute('data-u-borders', '1'); root.style.setProperty('--u-border-color', _prefs.borderColor); }
        else { root.removeAttribute('data-u-borders'); root.style.removeProperty('--u-border-color'); }
        document.body.classList.toggle('u-lowfx', Boolean(_prefs.lowFx));
        const th = getThemes().find(t => t.id === _prefs.theme);
        if (th) document.getElementById('u-meta-theme')?.setAttribute('content', th.bg);
        const fc = document.getElementById('u-focus-card');
        if (fc) { fc.dataset.utstyle = _prefs.timerStyle || 'ring'; fc.dataset.uatmo = _prefs.focusAtmo || 'theme'; }
        applyWallpaper();
    }

    function applyWallpaper() {
        const el = document.getElementById('u-wallpaper'); if (!el) return;
        const url = localStorage.getItem(wallKey()) || '';
        if (url) { el.style.backgroundImage = `url(${url})`; el.classList.add('has-img'); }
        else { el.style.backgroundImage = ''; el.classList.remove('has-img'); }
    }

    async function setWakeLock(on) {
        _prefs.wakeLock = on;
        try {
            if (on && 'wakeLock' in navigator) _wakeLock = await navigator.wakeLock.request('screen');
            else if (_wakeLock) { await _wakeLock.release(); _wakeLock = null; }
        } catch {}
    }

    function updateProfileUI() {
        if (!_profile) return;
        const init = (_profile.displayName || _profile.userId || 'U').trim()[0].toUpperCase();
        ['u-rail-avatar', 'us-avatar'].forEach(id => {
            const el = document.getElementById(id); if (el) { el.textContent = init; el.style.background = _profile.avatarColor || _prefs.accent; }
        });
        const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        set('u-user-label', _profile.displayName); set('us-disp-name', _profile.displayName);
        set('us-disp-id', `@${_profile.userId}`); set('u-sq-room-lbl', _profile.roomId || 'akshat-utkarsh');
        document.title = `Thrive — ${_profile.displayName}`;
        const ni = document.getElementById('us-name-inp'); if (ni) ni.value = _profile.displayName;
        const qi = document.getElementById('us-quota-inp'); if (qi) qi.value = _profile.dailyQuotaMin || 240;
        const ri = document.getElementById('us-room-inp'); if (ri) ri.value = _profile.roomId || 'akshat-utkarsh';
    }

    /* ===== LIVE CLOCK + ADDON SCHEDULER ===== */
    function dayPct() {
        const d = new Date(), w = (parseInt(_prefs.wakeHr ?? 6, 10)) * 60, s = (parseInt(_prefs.sleepHr ?? 23, 10)) * 60;
        const c = d.getHours() * 60 + d.getMinutes();
        return s > w ? Math.max(0, Math.min(100, Math.round((c - w) / (s - w) * 100))) : Math.round(c / 1440 * 100);
    }
    function tickClock() {
        const d = new Date();
        let h = d.getHours(); const ap = h >= 12 ? 'PM' : 'AM';
        if (!_prefs.use24h) h = h % 12 || 12;
        const hh = String(h).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0'), ss = String(d.getSeconds()).padStart(2, '0');
        const set = (id, v) => { const el = document.getElementById(id); if (el && el.textContent !== v) el.textContent = v; };
        set('u-mini-clock', `${hh}:${mm}${_prefs.use24h ? '' : ' ' + ap}`);
        set('u-sb-time', `${hh}:${mm}`);
        set('u-sb-date', d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }));
        set('uw-clk-h', hh); set('uw-clk-m', mm); set('uw-clk-s', ss); set('uw-clk-ap', _prefs.use24h ? '' : ap);
        set('uw-clk-date', d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }));
        set('uw-clk-greet', greeting());
        const dbar = document.getElementById('uw-daybar-fill'); if (dbar) dbar.style.width = `${dayPct()}%`;
        if (_prefs.clockStyle === 'word' && typeof UAddons !== 'undefined') set('uw-clk-word', UAddons.formatWordClock(d));
        if (_prefs.clockStyle === 'binary') {
            const vals = { h1: +hh[0], h2: +hh[1], m1: +mm[0], m2: +mm[1], s1: +ss[0], s2: +ss[1] };
            document.querySelectorAll('.u-bin-col[data-bc]').forEach(col => {
                const v = vals[col.dataset.bc] || 0;
                col.querySelectorAll('i').forEach(dot => dot.classList.toggle('on', (v & +dot.dataset.b) === +dot.dataset.b));
            });
        }
        const hrEl = document.getElementById('ua-hr'), mnEl = document.getElementById('ua-mn'), scEl = document.getElementById('ua-sc');
        if (hrEl && mnEl && scEl) {
            const s = d.getSeconds(), m = d.getMinutes() + s / 60, hr = (d.getHours() % 12) + m / 60;
            hrEl.setAttribute('transform', `rotate(${(hr * 30).toFixed(1)} 50 50)`);
            mnEl.setAttribute('transform', `rotate(${(m * 6).toFixed(1)} 50 50)`);
            scEl.setAttribute('transform', `rotate(${(s * 6).toFixed(1)} 50 50)`);
        }
        document.querySelectorAll('[data-utz]').forEach(el => {
            try { el.textContent = d.toLocaleTimeString('en-US', { timeZone: el.dataset.utz, hour: '2-digit', minute: '2-digit', hour12: !_prefs.use24h }); } catch {}
        });

        // Addon notifications
        const tm = d.getHours() * 60 + d.getMinutes();
        if (_prefs.chimeHourly && d.getMinutes() === 0 && _lastChimeHr !== d.getHours()) {
            _lastChimeHr = d.getHours(); playChime(); toast(`🔔 ${d.getHours() % 12 || 12}:00 check-in`);
        }
        if (_prefs.eyeCare && tm > 0 && tm % 20 === 0 && d.getSeconds() === 0 && _lastEyeMin !== tm) {
            _lastEyeMin = tm; toast('👀 20-20-20 Eye Care: look 20ft away!');
        }
        if (_prefs.waterNudge && tm > 0 && tm % 60 === 0 && d.getSeconds() === 0 && _lastWaterMin !== tm) {
            _lastWaterMin = tm; toast('💧 Hydration check: sip some water!');
        }
    }

    /* ===== UNDO & BENTO GRID ===== */
    function pushUndo() {
        try { _undo.push(JSON.stringify({ widgets: _prefs.widgets, textColor: _prefs.textColor, titleColor: _prefs.titleColor, borderColor: _prefs.borderColor, cols: _prefs.cols, radius: _prefs.radius, gap: _prefs.gap, opacity: _prefs.opacity })); if (_undo.length > 10) _undo.shift(); } catch {}
        const b = document.getElementById('u-edit-undo'); if (b) b.disabled = !_undo.length;
    }
    function doUndo() {
        const raw = _undo.pop(); if (!raw) return;
        Object.assign(_prefs, JSON.parse(raw));
        _swapIdx = null; saveLocal(); applyPrefs(); renderGrid(); renderWidgetToggles();
        const b = document.getElementById('u-edit-undo'); if (b) b.disabled = !_undo.length;
        toast('Undid last change');
    }

    function renderGrid() {
        const grid = document.getElementById('u-widget-grid'); if (!grid) return;
        grid.classList.toggle('editing', _editMode);
        const cb = document.getElementById('u-edit-cols-btn'); if (cb) cb.textContent = `Cols: ${(_prefs.cols || 'auto').toUpperCase()}`;
        grid.innerHTML = '';

        _prefs.widgets.forEach((w, idx) => {
            const def = WIDGETS.find(x => x.id === w.id); if (!def) return;
            const card = document.createElement('article');
            card.className = 'u-wcard';
            card.dataset.id = w.id; card.dataset.sz = w.sz || def.sz; card.dataset.tint = w.tint || 'default';
            if (w.color) { card.style.background = `linear-gradient(145deg, ${hexAlpha(w.color, 0.28)}, rgba(10,12,18,0.92))`; card.style.borderColor = hexAlpha(w.color, 0.55); }
            if (w.textColor) { card.style.setProperty('--text', w.textColor); card.style.setProperty('--text-2', hexAlpha(w.textColor, 0.72)); card.style.color = w.textColor; }
            const isP = _editMode && _swapIdx === idx, isT = _editMode && _swapIdx !== null && _swapIdx !== idx;
            if (isP) card.classList.add('swap-picked');
            const tStyle = w.titleColor ? ` style="color:${esc(w.titleColor)} !important"` : '';
            card.innerHTML = `
                <div class="u-w-edit">
                    <button type="button" data-a="swap" class="${isP?'picked':(isT?'target':'')}">${isP?'✓ Picked':(isT?'⇄ Swap':'⇄ Reorder')}</button>
                    <button type="button" data-a="sz">${(w.sz||def.sz)==='w'?'2×1':((w.sz||def.sz)==='l'?'2×2':'1×1')}</button>
                    <button type="button" data-a="col" title="Color & Move">◐</button>
                    <button type="button" data-a="del" title="Hide">✕</button>
                </div>
                <div class="u-w-head"><span class="u-w-title"${tStyle}>${def.title}</span><div id="uwa-${w.id}"></div></div>
                <div class="u-w-body" id="uwb-${w.id}"></div>`;
            if (_editMode) {
                card.querySelector('[data-a="swap"]').onclick = () => {
                    if (_swapIdx === null) _swapIdx = idx;
                    else if (_swapIdx === idx) _swapIdx = null;
                    else { pushUndo(); const t = _prefs.widgets[_swapIdx]; _prefs.widgets[_swapIdx] = _prefs.widgets[idx]; _prefs.widgets[idx] = t; _swapIdx = null; saveLocal(); toast('Swapped!'); }
                    updateEditMsg(); renderGrid();
                };
                card.querySelector('[data-a="sz"]').onclick = () => {
                    pushUndo(); const seq = ['s', 'w', 'l'];
                    w.sz = seq[(seq.indexOf(w.sz || def.sz) + 1) % seq.length];
                    saveLocal(); renderGrid();
                };
                card.querySelector('[data-a="col"]').onclick = e => openColorPop(idx, e.currentTarget);
                card.querySelector('[data-a="del"]').onclick = () => { pushUndo(); _swapIdx = null; _prefs.widgets.splice(idx, 1); saveLocal(); renderGrid(); renderWidgetToggles(); toast(`Hidden ${def.title}`); };
            }
            grid.appendChild(card);
        });
        _prefs.widgets.forEach(w => hydrateWidget(w.id));
        tickClock();
    }

    function updateEditMsg() {
        const msg = document.getElementById('u-edit-msg'), cb = document.getElementById('u-cancel-swap');
        if (_swapIdx !== null && _prefs.widgets[_swapIdx]) {
            const nm = WIDGETS.find(x => x.id === _prefs.widgets[_swapIdx].id)?.title || 'card';
            if (msg) msg.innerHTML = `<strong>Swapping “${esc(nm)}”:</strong> Tap <strong>⇄ Swap</strong> on another card`;
            cb?.classList.remove('hidden');
        } else {
            if (msg) msg.innerHTML = `<strong>Edit Mode:</strong> Tap <strong>⇄ Reorder</strong> then <strong>⇄ Swap</strong> on another card`;
            cb?.classList.add('hidden');
        }
    }

    function hydrateWidget(id) {
        const b = document.getElementById(`uwb-${id}`), a = document.getElementById(`uwa-${id}`);
        if (!b) return;
        const st = calcStats(), uid = _profile?.userId || 'utkarsh';
        if (id === 'clock') {
            a.innerHTML = `<button type="button" class="u-link" id="uw-cs-cyc">Mode</button>`;
            a.querySelector('#uw-cs-cyc').onclick = () => {
                const ms = ['editorial','minimal','analog','mono','flip','matrix','stacked','binary','word','dual'];
                _prefs.clockStyle = ms[(ms.indexOf(_prefs.clockStyle) + 1) % ms.length];
                saveLocal(); renderGrid(); toast(`Clock: ${_prefs.clockStyle}`);
            };
            const cs = _prefs.clockStyle || 'editorial';
            const gHtml = _prefs.showGreeting !== false ? `<small id="uw-clk-greet" style="color:var(--accent);font-family:var(--font-serif);font-style:italic;font-size:1.05rem">${esc(greeting())}</small>` : '';
            const secHtml = _prefs.showSec !== false ? `<span class="u-clk-sec" id="uw-clk-s">00</span>` : '';
            const barHtml = _prefs.showDayBar !== false ? `<div class="u-daybar"><i id="uw-daybar-fill" style="width:${dayPct()}%"></i></div>` : '';
            const sep = `<span class="${_prefs.blinkColon !== false ? 'u-clk-blink' : ''}">:</span>`;
            if (cs === 'analog' && typeof UAddons !== 'undefined') {
                b.innerHTML = `<div style="display:flex;align-items:center;gap:16px">${UAddons.buildAnalogSVG(_prefs.analogSkin || 'swiss', 'ua')}<div>${gHtml}<div class="mono" style="font-size:1.15rem;font-weight:700"><span id="uw-clk-h">00</span>${sep}<span id="uw-clk-m">00</span> <small id="uw-clk-ap" style="color:var(--accent)"></small></div><div class="u-clk-date" id="uw-clk-date">—</div>${barHtml}</div></div>`;
            } else if (cs === 'matrix') {
                b.innerHTML = `${gHtml}<div class="u-clk-matrix"><b><span id="uw-clk-h">00</span>${sep}<span id="uw-clk-m">00</span></b>${secHtml}</div><div class="u-clk-date" id="uw-clk-date">—</div>${barHtml}`;
            } else if (cs === 'flip') {
                b.innerHTML = `${gHtml}<div class="u-clk-flip"><span class="u-flip-tile" id="uw-clk-h">00</span><span class="u-flip-tile" id="uw-clk-m">00</span>${_prefs.showSec !== false ? `<span class="u-flip-tile" style="min-width:44px;height:46px;font-size:1.3rem" id="uw-clk-s">00</span>` : ''}</div><div class="u-clk-date" id="uw-clk-date">—</div>`;
            } else if (cs === 'stacked') {
                b.innerHTML = `${gHtml}<div class="u-clk-stacked"><div class="stk-nums"><b id="uw-clk-h">00</b><b class="min" id="uw-clk-m">00</b></div><div>${secHtml}<div class="u-clk-date" id="uw-clk-date">—</div></div></div>`;
            } else if (cs === 'binary') {
                const col = (cid, bits) => `<div class="u-bin-col" data-bc="${cid}">${bits.map(bt => `<i data-b="${bt}"></i>`).join('')}</div>`;
                b.innerHTML = `${gHtml}<div style="display:flex;align-items:center;gap:14px"><div class="u-clk-binary">${col('h1',[2,1])}${col('h2',[8,4,2,1])}<span style="width:4px"></span>${col('m1',[4,2,1])}${col('m2',[8,4,2,1])}${_prefs.showSec !== false ? `<span style="width:4px"></span>${col('s1',[4,2,1])}${col('s2',[8,4,2,1])}` : ''}</div><div class="mono" style="font-size:0.85rem;color:var(--text-2)"><span id="uw-clk-h">00</span>:<span id="uw-clk-m">00</span></div></div>`;
            } else if (cs === 'word' && typeof UAddons !== 'undefined') {
                b.innerHTML = `${gHtml}<div class="u-clk-word" id="uw-clk-word">${esc(UAddons.formatWordClock())}</div><div class="u-clk-date" id="uw-clk-date">—</div>${barHtml}`;
            } else if (cs === 'dual') {
                b.innerHTML = `${gHtml}<div class="u-clk-time"><span id="uw-clk-h">00</span>${sep}<span id="uw-clk-m">00</span>${secHtml}</div><div style="display:flex;gap:8px;flex-wrap:wrap;font-size:0.7rem" class="mono"><span class="u-badge">NYC <span data-utz="America/New_York">--</span></span><span class="u-badge">LON <span data-utz="Europe/London">--</span></span><span class="u-badge">TOK <span data-utz="Asia/Tokyo">--</span></span></div>`;
            } else {
                const cls = cs === 'mono' ? 'mono' : cs === 'minimal' ? 'minimal' : '';
                b.innerHTML = `${gHtml}<div class="u-clk-time ${cls}"><span id="uw-clk-h">00</span>${sep}<span id="uw-clk-m">00</span>${secHtml}<small id="uw-clk-ap" style="font-size:0.26em;color:var(--text-3);font-weight:700"></small></div><div class="u-clk-date" id="uw-clk-date">—</div>${barHtml}`;
            }
        } else if (id === 'squad') {
            a.innerHTML = `<button type="button" class="u-link" data-go="squad">Open →</button>`;
            a.querySelector('[data-go="squad"]').onclick = () => switchView('squad');
            renderSquadMini();
        } else if (id === 'timer') {
            a.innerHTML = `<button type="button" class="u-link" id="uw-tm-go">Full →</button>`;
            a.querySelector('#uw-tm-go').onclick = () => switchView('focus');
            b.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><div><div class="mono" style="font-size:2rem;font-weight:800;line-height:1" id="uw-tm-val">${fmtMMSS(_timer.remaining)}</div><small class="u-muted">${_timer.running?'Focusing live':'Ready'}</small></div><button type="button" class="u-btn u-btn-primary" id="uw-tm-btn">${_timer.running?'Pause':'Start'}</button></div><div class="u-chips">${[15,25,45,60].map(m=>`<button type="button" data-qm="${m}">${m}m</button>`).join('')}</div>`;
            b.querySelector('#uw-tm-btn').onclick = toggleTimer;
            b.querySelectorAll('[data-qm]').forEach(btn => btn.onclick = () => setTimerMode('focus', +btn.dataset.qm));
        } else if (id === 'goals') {
            a.innerHTML = `<button type="button" class="u-link" id="uw-gl-all">All →</button>`;
            a.querySelector('#uw-gl-all').onclick = () => switchView('goals');
            const top = _data.goals.slice(0, 3);
            if (!top.length) { b.innerHTML = `<small class="u-muted">No goals yet.</small><button type="button" class="u-chip-btn" id="uw-gl-add">+ Create Goal</button>`; b.querySelector('#uw-gl-add').onclick = openGoalModal; }
            else {
                b.innerHTML = top.map(g => { const pct = Math.min(100, Math.round(((g.current||0)/Math.max(1,g.total||1))*100)); return `<div class="u-sq-mini-item"><div><span>${esc(g.name)}</span><button type="button" class="u-link" data-gid="${esc(g.id)}">${g.current||0}/${g.total} +1</button></div><div class="u-bar"><i style="width:${pct}%;background:var(--accent)"></i></div></div>`; }).join('');
                b.querySelectorAll('[data-gid]').forEach(btn => btn.onclick = () => bumpGoal(btn.dataset.gid, 1));
            }
        } else if (id === 'tasks') {
            a.innerHTML = `<span class="u-badge mono">${_data.todos.filter(t=>!t.done).length} left</span>`;
            b.innerHTML = `<form class="u-inline-form" id="uw-td-f"><input type="text" placeholder="Add task…" maxlength="60" required><button type="submit" class="u-chip-btn u-primary">+</button></form><div style="overflow-y:auto;max-height:92px">${_data.todos.slice(0,5).map(t=>`<div class="u-todo-row ${t.done?'done':''}" data-tid="${esc(t.id)}"><button type="button" class="u-chk">${t.done?'✓':''}</button><span>${esc(t.text)}</span></div>`).join('')||'<small class="u-muted">Clear slate!</small>'}</div>`;
            b.querySelector('#uw-td-f').onsubmit = e => { e.preventDefault(); const inp = e.target.querySelector('input'); _data.todos.unshift({ id:'td_'+Date.now(), text:inp.value.trim(), done:false }); inp.value=''; saveLocal(); hydrateWidget('tasks'); };
            b.querySelectorAll('[data-tid]').forEach(row => row.onclick = () => { const t = _data.todos.find(x=>x.id===row.dataset.tid); if(t){t.done=!t.done; saveLocal(); hydrateWidget('tasks');} });
        } else if (id === 'quote') {
            const list = allQuotes();
            const q = _data.pinnedQuote || list[_data.quoteIdx % Math.max(1, list.length)] || { text: 'Stay focused.', author: 'Thrive' };
            a.innerHTML = `<button type="button" class="u-link" id="uw-q-next">Next ↻</button>`;
            a.querySelector('#uw-q-next').onclick = () => { _data.pinnedQuote = null; _data.quoteIdx++; saveLocal(); hydrateWidget('quote'); };
            b.innerHTML = `<p style="font-family:var(--font-serif);font-style:italic;font-size:1.25rem;line-height:1.3">“${esc(q.text)}”</p><small style="color:var(--accent);font-weight:600">— ${esc(q.author)}</small>`;
        } else if (id === 'notes') {
            b.innerHTML = `<textarea class="u-notes-ta" placeholder="Quick scratchpad (autosaves)…">${esc(_data.notes || '')}</textarea>`;
            b.querySelector('textarea').oninput = e => { _data.notes = e.target.value; saveLocal(); };
        } else if (id === 'habits') {
            a.innerHTML = `<span class="u-badge mono">${_data.water}/8</span>`;
            b.innerHTML = `<div class="u-water-dots">${Array.from({length:8},(_,i)=>`<button type="button" class="u-wdrop ${i<_data.water?'on':''}" data-wd="${i+1}">💧</button>`).join('')}</div><small class="u-muted">Tap glasses to log water</small>`;
            b.querySelectorAll('[data-wd]').forEach(btn => btn.onclick = () => { const n = +btn.dataset.wd; _data.water = _data.water===n?n-1:n; _data.waterDate=todayStr(); saveLocal(); hydrateWidget('habits'); });
        } else if (id === 'pulse') {
            const max = Math.max(30, ...st.last7.map(x=>x.mins));
            a.innerHTML = `<span class="u-badge mono">${fmtMins(st.last7.reduce((s,x)=>s+x.mins,0))} 7d</span>`;
            b.innerHTML = `<div class="u-spark">${st.last7.map((x,i)=>`<div class="${i===6?'today':''}" title="${x.mins}m"><i style="height:${x.mins>0?Math.max(12,Math.round(x.mins/max*100)):6}%"></i><span>${x.label}</span></div>`).join('')}</div>`;
        } else if (id === 'calendar') {
            a.innerHTML = `<button type="button" class="u-link" id="uw-cal-open">Open →</button>`;
            a.querySelector('#uw-cal-open').onclick = () => switchView('calendar');
            const now = new Date();
            b.innerHTML = `<div style="display:flex;align-items:baseline;gap:10px"><strong style="font-family:var(--font-display);font-size:2.4rem;line-height:1">${now.getDate()}</strong><div><div style="font-weight:700">${now.toLocaleDateString('en-IN',{month:'long'})}</div><small class="u-muted">${now.toLocaleDateString('en-IN',{weekday:'long'})}</small></div></div><small class="u-muted">${_data.reminders.filter(r=>!r.done).length} active reminders</small>`;
        } else if (typeof UAddons !== 'undefined') {
            if (id === 'dayprogress') UAddons.renderDayProgress(b, a, _prefs);
            else if (id === 'worldclock') UAddons.renderWorldClock(b);
            else if (id === 'appdock') UAddons.renderAppDock(b, a, uid, openModal, closeModal, toast);
            else if (id === 'countdown') UAddons.renderCountdowns(b, a, uid, openModal, closeModal);
            else if (id === 'stopwatch') UAddons.renderStopwatch(b);
            else if (id === 'soundboard') UAddons.renderSoundMixer(b, a, _sndType, setAmbient);
            else if (id === 'calculator') UAddons.renderCalc(b);
            else if (id === 'mood') UAddons.renderMood(b, a, uid);
            else if (id === 'eisenhower') UAddons.renderEisenhower(b, a, uid);
            else if (id === 'flashcards') UAddons.renderFlashcards(b, a, uid, openModal, closeModal);
            else if (id === 'breath') UAddons.renderBreath(b, a);
            else if (id === 'wins') UAddons.renderWins(b, a, uid);
        }
    }

    function renderSquadMini() {
        const b = document.getElementById('uwb-squad'); if (!b) return;
        const ms = _squadData?.members || [];
        if (!ms.length) { b.innerHTML = `<small class="u-muted">Connecting to shared quota…</small>`; return; }
        b.innerHTML = `<div class="u-sq-mini-row">${ms.slice(0,3).map(m => {
            const pct = Math.min(100, Math.round(((m.minsToday||0)/Math.max(1,m.dailyQuotaMin||240))*100));
            return `<div class="u-sq-mini-item"><div><span>${m.isLive?'🟢 ':''}<strong>${esc(m.displayName)}</strong></span><span class="mono">${fmtMins(m.minsToday)} / ${fmtMins(m.dailyQuotaMin)}</span></div><div class="u-bar"><i style="width:${pct}%;background:${esc(m.avatarColor||'#38BDF8')}"></i></div></div>`;
        }).join('')}</div>`;
    }

    function renderSquadView() {
        const data = _squadData; if (!data) return;
        const members = data.members || [], q = Math.max(1, data.combinedQuotaMin || 480), tot = data.combinedMinsToday || 0;
        const pct = Math.min(100, Math.round((tot / q) * 100));
        document.getElementById('u-sq-combined').textContent = `${fmtMins(tot)} / ${fmtMins(q)} (${pct}%)`;
        const leadEl = document.getElementById('u-sq-lead');
        if (leadEl) {
            leadEl.textContent = (tot > 0
                ? `Studying together: ${fmtMins(tot)} today (${members.map(m => `${m.displayName} ${fmtMins(m.minsToday)}`).join(' · ')})`
                : 'Ready to study together today!') + (_squadWarn ? ` • ⚠ ${_squadWarn}` : '');
            leadEl.style.color = _squadWarn ? 'var(--warn)' : '';
        }
        const m0 = members[0], m1 = members[1];
        const rA = document.getElementById('u-race-a'), rB = document.getElementById('u-race-b');
        if (rA && m0) { rA.style.width = `${Math.min(100, Math.round((m0.minsToday||0)/q*100))}%`; rA.style.background = m0.avatarColor || '#A855F7'; }
        if (rB && m1) { rB.style.width = `${Math.min(100, Math.round((m1.minsToday||0)/q*100))}%`; rB.style.background = m1.avatarColor || '#10B981'; }
        document.getElementById('u-sq-legend').innerHTML = members.map(m => `<span><b style="color:${esc(m.avatarColor||'#10B981')}">●</b> ${esc(m.displayName)}: ${fmtMins(m.minsToday)} / ${fmtMins(m.dailyQuotaMin)}</span>`).join('')
            + `<span class="sqe-online-sum">${data.onlineCount || 0}/${members.length} Online${data.liveCount ? ` · ${data.liveCount} Live` : ''}</span>`;
        if (typeof SquadUI !== 'undefined') {
            const myCol = (members.find(m => m.userId === _profile?.userId)?.avatarColor) || _profile?.avatarColor || '#10B981';
            SquadUI.renderColorPicker(document.getElementById('u-sq-my-color'), myCol, 'My Color:', setMySquadColor);
        }
        const other = members.find(m => m.userId !== _profile?.userId) || members[0];
        const uPruneBtn = document.getElementById('u-sq-prune');
        if (uPruneBtn) {
            const ex = Number(data.extraMembersCount || 0);
            uPruneBtn.textContent = ex > 0 ? `🧹 Remove Others (${ex})` : '🔒 Only Us (2)';
            uPruneBtn.classList.toggle('u-btn-primary', ex > 0);
        }
        document.getElementById('u-sq-cheer-target').textContent = other ? `to ${other.displayName}` : '';
        const driftSec = Math.max(0, Math.floor((Date.now() - (data._recvAt || Date.now())) / 1000));
        document.getElementById('u-sq-members').innerHTML = members.map(m => {
            const mp = Math.min(100, Math.round(((m.minsToday||0)/Math.max(1,m.dailyQuotaMin||240))*100));
            const circ = 188.5, off = (circ*(1-mp/100)).toFixed(2);
            const liveM = m.isLive ? { ...m, liveRemainingSec: Math.max(0, (m.liveRemainingSec || 0) - driftSec) } : m;
            const p = typeof SquadUI !== 'undefined' ? SquadUI.presenceInfo(liveM) : { cls: m.isLive ? 'live' : 'offline', pill: m.isLive ? '● LIVE' : '○ OFFLINE', text: m.isLive ? 'Focusing' : 'Idle' };
            const pace = typeof SquadPower !== 'undefined' ? SquadPower.paceText(m) : '';
            const logs = (m.todayLog||[]).slice(0,4).map(l=>`<div class="u-log-row"><span>${typeof FocusSegments!=='undefined'?FocusSegments.renderLogTaskHTML(l):esc(l.task)}</span><b class="mono">${l.durationMin}m</b></div>`).join('') || '<small class="u-muted">No sessions logged today yet.</small>';
            return `<div class="u-member-card ${m.isLive?'is-live':''}" style="border-top:3px solid ${esc(m.avatarColor||'#10B981')}"><div class="u-member-top"><span class="u-avatar lg" style="background:${esc(m.avatarColor||'#10B981')}">${esc((m.displayName||'U')[0].toUpperCase())}</span><div class="u-member-info"><h3>${esc(m.displayName)} ${m.userId===_profile?.userId?'<span class="u-badge">You</span>':''} ${m.permanent?'<span class="u-badge">Permanent</span>':''} <span class="sqe-presence-pill ${p.cls}">${p.pill}</span></h3><div class="u-member-status ${m.isLive?'live':''}">${esc(p.text)}</div></div><div class="u-member-ring"><svg viewBox="0 0 70 70" width="70" height="70"><g transform="rotate(-90 35 35)"><circle cx="35" cy="35" r="30" fill="none" stroke="var(--input-bg)" stroke-width="6"/><circle cx="35" cy="35" r="30" fill="none" stroke="${esc(m.avatarColor||'#10B981')}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${off}"/></g></svg><span>${mp}%</span></div></div><div class="u-member-stats"><div><b>${fmtMins(m.minsToday)}</b><small>Logged</small></div><div><b>${fmtMins(m.dailyQuotaMin)}</b><small>Quota</small></div><div><b>${m.sessionsToday||0}</b><small>Sessions</small></div><div><b>${m.streak||0}d</b><small>Streak</small></div></div>${pace?`<small class="u-muted mono">${esc(pace)}</small>`:''}<div class="u-log-list">${logs}</div></div>`;
        }).join('');
        if (typeof SquadPower !== 'undefined' && _profile) {
            const room = _profile.roomId || 'akshat-utkarsh';
            SquadPower.renderPowerRow(document.getElementById('u-sq-power-row'), data, {
                myId: _profile.userId,
                onSharedGoal: async (action, cfg) => {
                    try {
                        const r = await fetch('/api/squad/shared_goal', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ roomId:room, userId:_profile.userId, byName:_profile.displayName, todayDate:todayStr(), action, ...cfg }) });
                        if (r.ok) applySquadPayload(await r.json());
                        renderCalendar();
                        toast(action === 'add' ? '🤝 Shared goal added to both calendars!' : action === 'delete' ? 'Shared goal removed' : 'Shared goal updated!');
                    } catch {}
                },
                onSprint: async (action, minutes) => {
                    try {
                        const task = (document.getElementById('u-f-task')?.value || '').trim() || 'Study Together';
                        const r = await fetch('/api/squad/sprint', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ roomId:room, userId:_profile.userId, displayName:_profile.displayName, action, minutes, task, todayDate:todayStr() }) });
                        if (r.ok) applySquadPayload(await r.json());
                        if (action === 'start' || action === 'join') {
                            switchView('focus');
                            setTimerMode('focus', minutes);
                            startTimer();
                            toast(`🤝 ${minutes}m session started together!`);
                        } else toast('Session ended');
                    } catch {}
                }
            });
            SquadPower.renderPacts(document.getElementById('u-sq-pacts-box'), data, {
                myId: _profile.userId,
                onPact: async (action, id, title) => {
                    try { const r = await fetch('/api/squad/pact', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ roomId:room, userId:_profile.userId, action, id, title, todayDate:todayStr() }) }); if (r.ok) applySquadPayload(await r.json()); } catch {}
                }
            });
        }
        if (typeof SquadUI !== 'undefined') {
            SquadUI.renderH2H(document.getElementById('u-sq-chart'), m0, m1, _sqH2hMode);
            SquadUI.renderFeed(document.getElementById('u-sq-feed'), data.feed, data.serverNowMs, _profile?.userId);
        }
    }

    /* ===== QUOTES LIBRARY ===== */
    function allQuotes() { return [...(_data.customQuotes || []), ...getQuotesBase()]; }
    function renderQuotes() {
        const box = document.getElementById('u-q-grid'); if (!box) return;
        const q = _qSearch.trim().toLowerCase();
        const list = allQuotes().filter(it => {
            const catOk = _qCat === 'All' || (_qCat === 'Fav' ? (_data.favQuotes||[]).includes(it.text) : it.cat === _qCat);
            const sOk = !q || it.text.toLowerCase().includes(q) || (it.author||'').toLowerCase().includes(q);
            return catOk && sOk;
        });
        box.innerHTML = list.map((it, i) => {
            const fav = (_data.favQuotes||[]).includes(it.text);
            return `<div class="u-q-card"><p>“${esc(it.text)}”</p><div class="u-q-foot"><span style="color:var(--accent);font-weight:700">— ${esc(it.author)}</span><div style="display:flex;gap:4px">
                <button type="button" class="u-chip-btn" data-qfav="${i}">${fav?'★':'☆'}</button>
                <button type="button" class="u-chip-btn" data-qpin="${i}">Pin</button>
                <button type="button" class="u-chip-btn" data-qcp="${i}">Copy</button>
            </div></div></div>`;
        }).join('') || '<small class="u-muted">No quotes match.</small>';
        box.querySelectorAll('[data-qfav]').forEach(b => b.onclick = () => {
            const t = list[+b.dataset.qfav].text;
            _data.favQuotes = (_data.favQuotes||[]).includes(t) ? _data.favQuotes.filter(x=>x!==t) : [...(_data.favQuotes||[]), t];
            saveLocal(); renderQuotes();
        });
        box.querySelectorAll('[data-qpin]').forEach(b => b.onclick = () => {
            _data.pinnedQuote = list[+b.dataset.qpin]; saveLocal(); hydrateWidget('quote'); toast('Pinned to Desk!');
        });
        box.querySelectorAll('[data-qcp]').forEach(b => b.onclick = () => {
            const it = list[+b.dataset.qcp]; navigator.clipboard?.writeText(`"${it.text}" — ${it.author}`).then(() => toast('Copied!'));
        });
    }

    /* ===== AUDIO & FOCUS TIMER ===== */
    function playChime() {
        try {
            if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (_audioCtx.state === 'suspended') _audioCtx.resume();
            const now = _audioCtx.currentTime;
            [523.25, 659.25, 783.99].forEach((f, i) => {
                const o = _audioCtx.createOscillator(), g = _audioCtx.createGain();
                o.type = 'sine'; o.frequency.value = f;
                g.gain.setValueAtTime(0.001, now + i * 0.14);
                g.gain.exponentialRampToValueAtTime(0.14, now + i * 0.14 + 0.04);
                g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.58);
                o.connect(g).connect(_audioCtx.destination); o.start(now + i * 0.14); o.stop(now + i * 0.14 + 0.6);
            });
        } catch {}
    }
    function setAmbient(type) {
        _sndType = type;
        document.querySelectorAll('.u-sound-strip button').forEach(b => b.classList.toggle('active', b.dataset.snd === type));
        if (_sndNode) { try { _sndNode.stop(); } catch {} _sndNode = null; }
        if (type === 'off') return;
        try {
            if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            if (_audioCtx.state === 'suspended') _audioCtx.resume();
            const len = _audioCtx.sampleRate * 2, buf = _audioCtx.createBuffer(1, len, _audioCtx.sampleRate), d = buf.getChannelData(0);
            let last = 0;
            for (let i = 0; i < len; i++) {
                const w = Math.random() * 2 - 1;
                if (type === 'brown' || type === 'ocean') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
                else if (type === 'pink') { last = (last + 0.06 * w) / 1.06; d[i] = last * 1.8; }
                else if (type === 'fire') { d[i] = (w * 0.18) * (Math.random() > 0.992 ? 3.2 : 1); }
                else { last = (last + 0.08 * w) / 1.08; d[i] = type === 'rain' ? w * 0.35 : last * 1.4; }
            }
            const src = _audioCtx.createBufferSource(); src.buffer = buf; src.loop = true;
            const flt = _audioCtx.createBiquadFilter(); flt.type = 'lowpass';
            flt.frequency.value = type === 'rain' ? 1400 : type === 'fire' ? 680 : 480;
            const g = _audioCtx.createGain(); g.gain.value = _sndVol;
            src.connect(flt).connect(g).connect(_audioCtx.destination); src.start();
            _sndNode = src; _sndGain = g;
        } catch {}
    }

    /* ===== FOCUS AUTO-LOGGER (Zero Lost Seconds on Close / Update / Reset / Switch) ===== */
    const _uTracker = (typeof FocusAutoLog !== 'undefined') ? FocusAutoLog.createTracker('thrive_active_focus_ut_v1') : null;
    let _uLastAutoUpsertMs = 0;
    function upsertUPomo(entry) {
        if (!entry || !entry.id) return;
        if (!Array.isArray(_data.pomodoro)) _data.pomodoro = [];
        const idx = _data.pomodoro.findIndex(x => x && x.id === entry.id);
        if (idx >= 0) _data.pomodoro[idx] = entry;
        else _data.pomodoro.unshift(entry);
        _data.pomodoro.sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
    }
    function commitUActiveFocus(reason) {
        if (!_uTracker || _timer.mode !== 'focus') return null;
        const entry = _uTracker.snapshotEntry(true);
        _uTracker.markCommitted();
        if (!entry) return null;
        upsertUPomo(entry);
        saveLocal(true);
        renderFocusStats(); hydrateWidget('pulse');
        const durTxt = FocusAutoLog.fmtDur(entry);
        toast(`📝 Auto-saved ${durTxt} before ${reason}`);
        sendHeartbeat({ emoji: '📝', text: `auto-logged ${durTxt} • ${entry.task}` });
        return entry;
    }
    if (typeof FocusAutoLog !== 'undefined') {
        FocusAutoLog.registerReloadFlusher(async () => {
            if (_timer.mode === 'focus' && _uTracker && _profile) {
                const task = document.getElementById('u-f-task')?.value.trim() || 'Deep Focus';
                const snap = _uTracker.freezeForHide(task);
                if (snap) {
                    upsertUPomo(snap);
                    saveLocal(true);
                }
            }
        });
    }

    function setTimerMode(mode, mins) {
        const prevMode = _timer.mode;
        const nextTotal = (mins || (mode==='long'?15:mode==='short'?5:_timer.focusMin)) * 60;
        const isSwitching = (mode !== prevMode) || (mins != null && nextTotal !== _timer.totalSec) || (_timer.remaining < _timer.totalSec && _timer.remaining > 0);
        pauseTimer(false);
        if (prevMode === 'focus' && isSwitching) {
            commitUActiveFocus(mode === 'focus' ? 'starting new timer' : 'switching mode');
        }
        _timer.mode = mode;
        if (mode === 'focus') _timer.focusMin = mins || _timer.focusMin;
        _timer.totalSec = nextTotal;
        _timer.remaining = _timer.totalSec; _timer.halfRung = false; _timer.fiveRung = false;
        document.querySelectorAll('#u-fmodes button').forEach(b => b.classList.toggle('active', b.dataset.fm === mode));
        document.querySelectorAll('#u-fpresets button[data-m]').forEach(b => b.classList.toggle('active', mode==='focus' && +b.dataset.m===_timer.focusMin));
        updateTimerUI();
    }
    function toggleTimer() { if (_timer.running) pauseTimer(true); else startTimer(); }
    function startTimer() {
        if (_timer.running) return;
        _timer.running = true; _timer.hb = 0;
        const taskLbl = document.getElementById('u-f-task')?.value.trim() || 'Deep Focus';
        if (_timer.mode === 'focus' && _uTracker) {
            _uTracker.startOrResume({ totalSec: _timer.totalSec, task: taskLbl, mode: 'focus', remainingSec: _timer.remaining });
        }
        _timer.iv = setInterval(() => {
            const taskNow = document.getElementById('u-f-task')?.value.trim() || 'Deep Focus';
            if (_timer.mode === 'focus' && _uTracker) {
                const tk = _uTracker.tick(_timer.totalSec, taskNow);
                if (tk) _timer.remaining = tk.remainingSec;
                else _timer.remaining--;
                if (tk && tk.elapsedSec >= _uTracker.MIN_LOG_SEC && (Date.now() - _uLastAutoUpsertMs) >= 30000) {
                    _uLastAutoUpsertMs = Date.now();
                    const snap = _uTracker.snapshotEntry(true);
                    if (snap) { upsertUPomo(snap); saveLocal(false); }
                }
            } else {
                _timer.remaining--;
            }
            _timer.hb++;
            if (_timer.mode === 'focus' && _prefs.halfBell) {
                const half = Math.floor(_timer.totalSec / 2);
                if (_timer.totalSec >= 120 && _timer.remaining === half && !_timer.halfRung) { _timer.halfRung = true; playChime(); toast('Halfway there!'); }
                if (_timer.totalSec >= 600 && _timer.remaining === 300 && !_timer.fiveRung) { _timer.fiveRung = true; playChime(); toast('5 minutes left!'); }
            }
            if (_timer.remaining <= 0) { completeTimer(); return; }
            if (_timer.hb >= 20) { _timer.hb = 0; sendHeartbeat(); }
            updateTimerUI();
        }, 1000);
        updateTimerUI();
        sendHeartbeat({ emoji: '▶️', text: `started ${_timer.mode==='focus'?Math.round(_timer.totalSec/60)+'m '+taskLbl:'break'}` });
    }
    function pauseTimer(notify = true) {
        _timer.running = false;
        if (_timer.iv) { clearInterval(_timer.iv); _timer.iv = null; }
        if (_timer.mode === 'focus' && _uTracker) {
            const taskNow = document.getElementById('u-f-task')?.value.trim() || 'Deep Focus';
            _uTracker.pause(taskNow);
            const snap = _uTracker.snapshotEntry(true);
            if (snap) { upsertUPomo(snap); saveLocal(false); renderFocusStats(); hydrateWidget('pulse'); }
        }
        updateTimerUI();
        if (notify) sendHeartbeat();
    }
    function openSegBuilder() {
        if (typeof FocusSegments === 'undefined') return;
        FocusSegments.openBuilder({
            totalMin: _timer.focusMin || 60,
            currentPlan: _timer.segPlan,
            templatesKey: `thrive_u_seg_tpls_${_profile?.userId || 'utkarsh'}`,
            onApply: plan => {
                _timer.segPlan = plan; _timer.segIdx = 0; _timer.afterBreakNextSeg = false;
                setTimerMode('focus', plan.segments[0].min);
                updateTimerUI();
                toast(`Segments ready: ${plan.segments.length} blocks`);
            },
            onClear: () => {
                _timer.segPlan = null; _timer.segIdx = 0; _timer.afterBreakNextSeg = false;
                setTimerMode('focus', _timer.focusMin || 25);
                updateTimerUI();
                toast('Switched to single timer');
            }
        });
    }
    async function completeTimer() {
        pauseTimer(false); playChime();
        if (_timer.mode === 'focus' && _timer.segPlan && _timer.segPlan.segments.length && typeof FocusSegments !== 'undefined') {
            const plan = _timer.segPlan, idx = _timer.segIdx, seg = plan.segments[idx];
            const isLast = idx >= plan.segments.length - 1;
            const elapsedMin = Math.max(1, Math.round((_timer.totalSec - Math.max(0, _timer.remaining)) / 60) || seg.min);
            const fallbackTask = document.getElementById('u-f-task')?.value.trim() || 'Deep Focus';
            FocusSegments.openCheckpoint({
                seg, idx, total: plan.segments.length, isLast,
                nextSeg: !isLast ? plan.segments[idx + 1] : null,
                offerBreak: plan.offerBreak !== false,
                onExtend5: () => { _timer.remaining += 300; _timer.totalSec += 300; _uTracker?.extend(300); startTimer(); toast('+5m added to segment'); },
                onBreak: async brkMin => {
                    const sid = _uTracker?.getSessionId() || ('up_' + Date.now());
                    const elSec = Math.max(60, _timer.totalSec - Math.max(0, _timer.remaining));
                    const entry = { id: sid, date: todayStr(), durationMin: elapsedMin, duration: elSec, task: fallbackTask, completedAt: Date.now(), partial: false, segmentIndex: idx + 1, segmentTotal: plan.segments.length };
                    _uTracker?.markCommitted();
                    upsertUPomo(entry); saveLocal(true);
                    plan.results[idx] = { ...entry, goalDone: false };
                    renderFocusStats(); hydrateWidget('pulse');
                    await sendHeartbeat({ emoji: '☕', text: `logged ${elapsedMin}m (Seg ${idx+1}/${plan.segments.length})` });
                    await fetchSquad();
                    _timer.segIdx = idx + 1; _timer.afterBreakNextSeg = true;
                    setTimerMode('short', brkMin); startTimer();
                },
                onAnswer: async (goalDone, carry) => {
                    const sid = _uTracker?.getSessionId() || ('up_' + Date.now());
                    const elSec = Math.max(60, _timer.totalSec - Math.max(0, _timer.remaining));
                    const entry = {
                        id: sid, date: todayStr(), durationMin: elapsedMin, duration: elSec,
                        task: fallbackTask, completedAt: Date.now(), partial: false,
                        goalDone: !!(goalDone && seg.goal),
                        segmentGoal: seg.goal || '',
                        segmentIndex: idx + 1, segmentTotal: plan.segments.length
                    };
                    _uTracker?.markCommitted();
                    upsertUPomo(entry); saveLocal(true);
                    plan.results[idx] = entry;
                    if (goalDone && _prefs.confetti) {
                        const stNow = calcStats();
                        if (typeof ThriveCelebrate !== 'undefined') ThriveCelebrate.celebrate({
                            kind: 'segment',
                            subtitle: seg.goal ? `“${seg.goal}”` : `Segment ${idx + 1} Complete`,
                            stats: [
                                { value: `+${elapsedMin}m`, label: 'Segment' },
                                { value: fmtMins(stNow.minsToday), label: 'Today' },
                                { value: `${stNow.streak}d`, label: 'Streak' }
                            ]
                        });
                        else if (typeof UAddons !== 'undefined') UAddons.burstConfetti();
                    }
                    toast(goalDone && seg.goal ? `✓ Goal hit: ${seg.goal} (+${elapsedMin}m)` : `Logged +${elapsedMin}m`);
                    renderFocusStats(); hydrateWidget('pulse');
                    await sendHeartbeat({
                        emoji: goalDone && seg.goal ? '🎯' : '✅',
                        text: goalDone && seg.goal ? `hit goal: ${seg.goal} (${elapsedMin}m)` : `logged ${elapsedMin}m • ${fallbackTask}`
                    });
                    await fetchSquad();
                    if (isLast) {
                        const results = [...plan.results], totM = results.reduce((s, r) => s + (r?.durationMin || 0), 0);
                        _timer.segPlan = null; _timer.segIdx = 0; _timer.afterBreakNextSeg = false;
                        FocusSegments.openSummary({ results, totalMin: totM });
                        setTimerMode('short', 5);
                        if (_prefs.autoBreak) startTimer();
                    } else {
                        if (carry && seg.goal && plan.segments[idx + 1] && !plan.segments[idx + 1].goal) {
                            plan.segments[idx + 1].goal = seg.goal;
                        }
                        _timer.segIdx = idx + 1;
                        setTimerMode('focus', plan.segments[idx + 1].min);
                        if (plan.autoNext !== false) startTimer();
                    }
                    updateTimerUI();
                }
            });
            return;
        }
        if (_timer.mode === 'focus') {
            const elSec = Math.max(60, _timer.totalSec - Math.max(0, _timer.remaining));
            const elapsedMin = Math.max(1, Math.round(elSec / 60));
            const task = document.getElementById('u-f-task')?.value.trim() || 'Deep Focus';
            const sid = _uTracker?.getSessionId() || ('up_' + Date.now());
            _uTracker?.markCommitted();
            upsertUPomo({ id: sid, date: todayStr(), durationMin: elapsedMin, duration: elSec, task, completedAt: Date.now(), partial: false });
            saveLocal(true);
            if (_prefs.confetti) {
                const stNow = calcStats(), qMin = Math.max(1, _profile?.dailyQuotaMin || 240);
                if (typeof ThriveCelebrate !== 'undefined') ThriveCelebrate.celebrate({
                    kind: 'focus',
                    subtitle: task,
                    stats: [
                        { value: `+${elapsedMin}m`, label: 'Logged' },
                        { value: fmtMins(stNow.minsToday), label: 'Today' },
                        { value: `${Math.min(100, Math.round((stNow.minsToday / qMin) * 100))}%`, label: 'Quota' },
                        { value: `${stNow.streak}d`, label: 'Streak' }
                    ]
                });
                else if (typeof UAddons !== 'undefined') UAddons.burstConfetti();
            }
            toast(`Logged +${elapsedMin}m focus${_timer.drifts?` • ${_timer.drifts} drift(s)`:''}!`);
            _timer.drifts = 0; document.getElementById('u-f-drift-c').textContent = '0';
            setTimerMode('short', 5);
            if (_prefs.autoBreak) startTimer();
            renderFocusStats(); hydrateWidget('pulse');
            await sendHeartbeat({ emoji: '✅', text: `logged ${elapsedMin}m • ${task}` });
            await fetchSquad();
            return;
        } else {
            if (_timer.afterBreakNextSeg && _timer.segPlan && _timer.segPlan.segments[_timer.segIdx]) {
                _timer.afterBreakNextSeg = false;
                toast('Breather done — next segment!');
                setTimerMode('focus', _timer.segPlan.segments[_timer.segIdx].min);
            } else {
                toast('Break done — ready!'); setTimerMode('focus', _timer.focusMin);
            }
        }
        renderFocusStats(); hydrateWidget('pulse'); fetchSquad();
    }
    function updateTimerUI() {
        const ts = fmtMMSS(_timer.remaining), [mm, ss] = ts.split(':');
        const pct = _timer.totalSec ? Math.min(1, Math.max(0, (_timer.totalSec - _timer.remaining) / _timer.totalSec)) : 0;
        const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        set('u-fdigits', ts); set('uw-tm-val', ts); set('u-fst-m', mm); set('u-fst-s', ss);
        set('u-fphase', _timer.running ? (_timer.mode==='focus'?'DEEP FOCUS':'BREAK') : (_timer.remaining<_timer.totalSec?'PAUSED':'READY'));
        set('u-feta', `Finishes ${new Date(Date.now() + _timer.remaining*1000).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',hour12:!_prefs.use24h})}`);
        set('u-f-toggle', _timer.running ? '⏸ Pause' : (_timer.remaining<_timer.totalSec?'▶ Resume':'▶ Start Focus'));
        const ub = document.getElementById('uw-tm-btn'); if (ub) ub.textContent = _timer.running ? 'Pause' : 'Start';
        const rp = document.getElementById('u-rail-timer'); if (rp) { rp.textContent = ts; rp.classList.toggle('hidden', !_timer.running); }
        const sbp = document.getElementById('u-sb-timer'); if (sbp) { sbp.textContent = `⏱ ${ts}`; sbp.classList.toggle('hidden', !_timer.running); }
        document.getElementById('u-arc-fill')?.setAttribute('stroke-dashoffset', (779.11 * (1 - pct)).toFixed(2));
        const lf = document.getElementById('u-flin-fill'); if (lf) lf.style.width = `${Math.round(pct * 100)}%`;
        document.getElementById('u-fstack')?.classList.toggle('hidden', _prefs.timerStyle !== 'stacked');
        const sb = document.getElementById('u-f-seg-btn');
        if (sb) {
            const hasSeg = !!(_timer.segPlan && _timer.segPlan.segments.length);
            sb.classList.toggle('active', hasSeg);
            sb.textContent = hasSeg ? `▤ Segs (${_timer.segIdx+1}/${_timer.segPlan.segments.length})` : '▤ Segments';
        }
        if (typeof FocusSegments !== 'undefined') {
            FocusSegments.renderStrip(
                document.getElementById('u-f-seg-strip'),
                _timer.mode === 'focus' ? _timer.segPlan : null,
                _timer.segIdx, pct,
                { onEdit: openSegBuilder, onClear: () => { _timer.segPlan=null; _timer.segIdx=0; updateTimerUI(); toast('Cleared segments'); } }
            );
        }
        const ff = document.getElementById('u-fflip');
        if (ff) {
            const isFlip = _prefs.timerStyle === 'flip';
            ff.classList.toggle('hidden', !isFlip);
            if (isFlip) ff.innerHTML = `<span class="u-flip-tile" style="min-width:96px;height:102px;font-size:3.6rem">${mm}</span><span style="font-size:2.4rem;color:var(--text-3)">:</span><span class="u-flip-tile" style="min-width:96px;height:102px;font-size:3.6rem">${ss}</span>`;
        }
    }
    function renderFocusStats() {
        const st = calcStats(), quota = _profile?.dailyQuotaMin || 240, pct = Math.min(100, Math.round((st.minsToday / quota) * 100));
        const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        set('u-f-mins', fmtMins(st.minsToday)); set('u-f-sess', st.sessionsToday); set('u-f-streak', st.streak);
        set('u-f-pct', `${pct}%`); set('u-f-qtxt', `${fmtMins(st.minsToday)} / ${fmtMins(quota)}`);
        const qb = document.getElementById('u-f-qbar'); if (qb) qb.style.width = `${pct}%`;
        const sp = document.getElementById('u-f-spark');
        if (sp) {
            const mx = Math.max(30, ...st.last7.map(x=>x.mins));
            sp.innerHTML = st.last7.map((x,i)=>`<div class="${i===6?'today':''}" title="${x.mins}m"><i style="height:${x.mins?Math.max(12,Math.round(x.mins/mx*100)):6}%"></i><span>${x.label}</span></div>`).join('');
        }
        const log = document.getElementById('u-f-log');
        if (log) {
            log.innerHTML = st.todayLog.map((l, i) => {
                const durTxt = typeof FocusAutoLog !== 'undefined' ? FocusAutoLog.fmtDur(l) : `${l.durationMin}m`;
                const autoTag = l.autoSaved ? ' <span class="u-badge" style="font-size:0.56rem;padding:1px 5px">auto</span>' : '';
                return `<div class="u-log-row"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${typeof FocusSegments!=='undefined'?FocusSegments.renderLogTaskHTML(l):esc(l.task)}${autoTag}</span><b class="mono">${durTxt}</b><button type="button" class="u-log-del" data-updel="${i}" title="Delete session" aria-label="Delete ${esc(l.task)}">✕</button></div>`;
            }).join('') || '<small class="u-muted">Finish a focus block to log it here.</small>';
            log.querySelectorAll('[data-updel]').forEach(btn => btn.onclick = async () => {
                const target = st.todayLog[parseInt(btn.dataset.updel, 10)];
                if (!target) return;
                const tid = target.id;
                if (tid) {
                    _data.deletedPomoIds = Array.from(new Set([...(_data.deletedPomoIds || []), tid])).slice(-300);
                    _data.pomodoro = _data.pomodoro.filter(x => x && x.id !== tid);
                } else {
                    const idx = _data.pomodoro.findIndex(x => x && x.completedAt === target.completedAt && x.task === target.task);
                    if (idx >= 0) _data.pomodoro.splice(idx, 1);
                }
                saveLocal(true);
                renderFocusStats(); hydrateWidget('pulse');
                await sendHeartbeat(null, false, true);
                const durTxt = typeof FocusAutoLog !== 'undefined' ? FocusAutoLog.fmtDur(target) : `${target.durationMin}m`;
                toast(`🗑 Deleted ${durTxt} session`);
            });
        }
    }

    /* ===== GOALS & CALENDAR ===== */
    function renderGoals() {
        const list = document.getElementById('u-goals-list'); if (!list) return;
        const items = _data.goals.filter(g => _goalFilter === 'all' || g.tier === _goalFilter);
        if (!items.length) { list.innerHTML = `<div class="u-card" style="grid-column:1/-1;text-align:center;padding:34px"><p class="u-muted">No goals yet. Click <strong>+ New Goal</strong> to add one!</p></div>`; return; }
        list.innerHTML = items.map(g => {
            const pct = Math.min(100, Math.round(((g.current||0)/Math.max(1,g.total||1))*100));
            return `<div class="u-goal-card"><div class="u-goal-top"><div><span class="u-badge">${esc((g.tier||'daily').toUpperCase())}</span><h4>${esc(g.name)}</h4></div><div class="u-goal-acts"><button type="button" class="u-chip-btn" data-gplus="${esc(g.id)}">+1</button><button type="button" class="u-chip-btn" data-gdel="${esc(g.id)}">✕</button></div></div><div class="u-bar"><i style="width:${pct}%;background:${pct>=100?'var(--good)':'var(--accent)'}"></i></div><small class="mono u-muted">${g.current||0} / ${g.total} ${esc(g.unit||'')} · ${pct}%</small></div>`;
        }).join('');
        list.querySelectorAll('[data-gplus]').forEach(b => b.onclick = () => bumpGoal(b.dataset.gplus, 1));
        list.querySelectorAll('[data-gdel]').forEach(b => b.onclick = () => { _data.goals = _data.goals.filter(g=>g.id!==b.dataset.gdel); saveLocal(); renderGoals(); hydrateWidget('goals'); sendHeartbeat(); });
    }
    function bumpGoal(id, delta) {
        const g = _data.goals.find(x => x.id === id); if (!g) return;
        const was = (g.current||0) >= (g.total||1); g.current = Math.min(g.total||1, (g.current||0) + delta);
        saveLocal(); renderGoals(); hydrateWidget('goals');
        const now = g.current >= (g.total||1);
        if (!was && now && _prefs.confetti) {
            if (typeof ThriveCelebrate !== 'undefined') ThriveCelebrate.celebrate({
                kind: 'goal',
                subtitle: g.name,
                stats: [{ value: `${g.current}/${g.total}`, label: g.unit || 'Done' }, { value: '100%', label: 'Complete' }]
            });
            else if (typeof UAddons !== 'undefined') UAddons.burstConfetti();
        }
        sendHeartbeat(!was && now ? { emoji: '🎯', text: `completed goal: ${g.name}!` } : null);
        toast(!was && now ? `Goal complete: ${g.name}!` : `${g.name}: ${g.current}/${g.total}`);
    }
    function openGoalModal() {
        openModal('New Goal', `<form id="ug-form" class="u-auth-form"><label class="u-field"><span>Goal Name</span><input type="text" id="ug-n" placeholder="e.g. Solve 5 DSA Problems" required maxlength="48"></label><div class="u-field-row"><label class="u-field"><span>Target</span><input type="number" id="ug-t" value="5" min="1" max="999" required></label><label class="u-field"><span>Unit</span><input type="text" id="ug-u" value="done" maxlength="12"></label></div><label class="u-field"><span>Timeframe</span><select id="ug-tier" style="padding:8px 10px;border-radius:11px;background:var(--input-bg);border:1px solid var(--border)"><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="long">Long-Term</option></select></label><button type="submit" class="u-btn u-btn-primary u-btn-full">Add Goal</button></form>`, b => {
            b.querySelector('#ug-form').onsubmit = e => {
                e.preventDefault();
                _data.goals.unshift({ id:'g_'+Date.now(), name:b.querySelector('#ug-n').value.trim(), current:0, total:+b.querySelector('#ug-t').value||1, unit:b.querySelector('#ug-u').value.trim(), tier:b.querySelector('#ug-tier').value });
                saveLocal(); closeModal(); renderGoals(); hydrateWidget('goals'); sendHeartbeat(); toast('Goal added!');
            };
        });
    }
    function renderCalendar() {
        const grid = document.getElementById('u-cal-grid'); if (!grid) return;
        const first = new Date(_calY, _calM, 1);
        document.getElementById('u-cal-month').textContent = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        const startDay = first.getDay(), days = new Date(_calY, _calM + 1, 0).getDate(), today = todayStr();
        const sharedGoals = (_squadData?.sharedGoals || []).filter(g => g && g.targetDate);
        const evSet = new Set([..._data.reminders.map(r => r.date), ...sharedGoals.map(g => g.targetDate)]);
        let html = '<div class="u-cal-day empty"></div>'.repeat(startDay);
        for (let d = 1; d <= days; d++) {
            const ds = `${_calY}-${String(_calM+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
            html += `<button type="button" class="u-cal-day ${ds===today?'today':''} ${ds===_calSel?'sel':''} ${evSet.has(ds)?'has-ev':''}" data-cd="${ds}">${d}</button>`;
        }
        grid.innerHTML = html;
        grid.querySelectorAll('[data-cd]').forEach(btn => btn.onclick = () => { _calSel = btn.dataset.cd; renderCalendar(); });
        document.getElementById('u-cal-sel-lbl').textContent = _calSel === today ? 'Today’s Schedule' : _calSel;
        const dayShared = sharedGoals.filter(g => g.targetDate === _calSel);
        const list = _data.reminders.filter(r => r.date === _calSel);
        const shHtml = dayShared.map(g => `<div class="u-log-row" style="gap:8px;border-left:3px solid var(--accent)"><span>🤝 <strong>${esc(g.title)}</strong> <small class="mono">${g.current||0}/${g.total||1} ${esc(g.unit||'')}</small></span><button type="button" class="u-chip-btn" data-usg="${esc(g.id)}">+1</button></div>`).join('');
        const rmHtml = list.map(r=>`<div class="u-log-row" style="gap:8px"><label style="display:flex;align-items:center;gap:8px;flex:1;cursor:pointer"><input type="checkbox" data-rc="${esc(r.id)}" ${r.done?'checked':''}><span style="${r.done?'text-decoration:line-through;opacity:0.5':''}">${esc(r.title)} ${r.time?`<small class="mono">${esc(r.time)}</small>`:''}</span></label><button type="button" class="u-link" data-rd="${esc(r.id)}">✕</button></div>`).join('');
        document.getElementById('u-cal-list').innerHTML = (shHtml + rmHtml) || '<small class="u-muted">Nothing scheduled for this day.</small>';
        document.querySelectorAll('[data-usg]').forEach(bt => bt.onclick = async () => {
            if (!_profile) return;
            try {
                const r = await fetch('/api/squad/shared_goal', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ roomId:_profile.roomId||'akshat-utkarsh', userId:_profile.userId, byName:_profile.displayName, action:'update', id:bt.dataset.usg, delta:1, todayDate:todayStr() }) });
                if (r.ok) applySquadPayload(await r.json());
                renderCalendar(); toast('Shared goal updated!');
            } catch {}
        });
        document.querySelectorAll('[data-rc]').forEach(ch => ch.onchange = () => { const r = _data.reminders.find(x=>x.id===ch.dataset.rc); if(r){r.done=ch.checked; saveLocal(); hydrateWidget('calendar');} });
        document.querySelectorAll('[data-rd]').forEach(bt => bt.onclick = () => { _data.reminders = _data.reminders.filter(x=>x.id!==bt.dataset.rd); saveLocal(); renderCalendar(); hydrateWidget('calendar'); });
    }

    /* ===== MODALS, POPOVER & STUDIO ===== */
    function openModal(title, html, onReady) {
        document.getElementById('u-modal-title').textContent = title;
        const body = document.getElementById('u-modal-body'); body.innerHTML = html;
        document.getElementById('u-modal-bg').classList.remove('hidden');
        if (onReady) onReady(body);
    }
    const closeModal = () => document.getElementById('u-modal-bg').classList.add('hidden');

    function openColorPop(idx, anchor) {
        _colorIdx = idx; const w = _prefs.widgets[idx]; if (!w) return;
        const pop = document.getElementById('u-wcolor-pop');
        document.getElementById('uwcp-title').textContent = `${WIDGETS.find(x=>x.id===w.id)?.title||'Card'} Color`;
        document.getElementById('uwcp-bg').value = w.color || _prefs.accent;
        document.getElementById('uwcp-tx').value = w.textColor || '#FFFFFF';
        document.getElementById('uwcp-tt').value = w.titleColor || _prefs.accent;
        pop.classList.remove('hidden');
        if (window.innerWidth <= 640) {
            pop.style.left = ''; pop.style.top = '';
        } else {
            const r = anchor.getBoundingClientRect();
            pop.style.left = `${Math.max(10, Math.min(window.innerWidth - 268, r.left - 80))}px`;
            pop.style.top = `${Math.max(10, Math.min(window.innerHeight - 280, r.bottom + 8))}px`;
        }
    }

    function renderStudioControls() {
        if (typeof UAddons !== 'undefined') {
            document.getElementById('u-combos').innerHTML = UAddons.COMBOS.map(c => `<button type="button" data-cb="${c.id}">${c.name}</button>`).join('');
            document.querySelectorAll('#u-combos button').forEach(b => b.onclick = () => {
                const cb = UAddons.COMBOS.find(x => x.id === b.dataset.cb); if (!cb) return;
                Object.assign(_prefs, { theme: cb.theme, accent: cb.accent, backdrop: cb.backdrop, material: cb.material, font: cb.font, clockStyle: cb.clockStyle, analogSkin: cb.analogSkin || _prefs.analogSkin });
                saveLocal(); applyPrefs(); renderStudioControls(); renderGrid(); toast(`Combo: ${cb.name}`);
            });
        }
        const ths = getThemes().filter(t => _themeFilter === 'all' || (_themeFilter === 'light' ? t.light : !t.light));
        document.getElementById('u-themes').innerHTML = ths.map(t => `<button type="button" class="u-theme-btn ${_prefs.theme===t.id?'active':''}" data-th="${t.id}"><i style="background:${t.bg};box-shadow:inset 0 0 0 3px ${t.c}"></i>${t.name}</button>`).join('');
        document.querySelectorAll('#u-themes button').forEach(b => b.onclick = () => { _prefs.theme = b.dataset.th; saveLocal(); applyPrefs(); renderStudioControls(); });
        document.getElementById('u-accents').innerHTML = ACCENTS.map(c => `<button type="button" class="${_prefs.accent===c?'active':''}" style="background:${c}" data-ac="${c}" aria-label="Accent ${c}"></button>`).join('') + `<input type="color" id="us-acc-custom" value="${_prefs.accent}" style="width:26px;height:26px;border-radius:50%;border:1px solid var(--border-strong);background:transparent;padding:0">`;
        document.querySelectorAll('#u-accents button').forEach(b => b.onclick = () => { _prefs.accent = b.dataset.ac; saveLocal(); applyPrefs(); renderStudioControls(); });
        document.getElementById('us-acc-custom').onchange = e => { _prefs.accent = e.target.value; saveLocal(); applyPrefs(); renderStudioControls(); };
        const sync = (sel, attr, key) => document.querySelectorAll(`${sel} button`).forEach(b => b.classList.toggle('active', b.dataset[attr] === _prefs[key]));
        sync('#u-backdrops','bd','backdrop'); sync('#u-materials','mt','material'); sync('#u-rail-pos','rp','railPos');
        sync('#u-fonts','fn','font'); sync('#u-clock-styles','cs','clockStyle'); sync('#u-analog-skins','as','analogSkin');
        const sv = (id, l, v, s) => { const e = document.getElementById(id), lb = document.getElementById(l); if (e) e.value = v; if (lb) lb.textContent = `${v}${s}`; };
        sv('us-radius','us-rad-v',_prefs.radius??20,'px'); sv('us-gap','us-gap-v',_prefs.gap??14,'px');
        sv('us-alpha','us-alpha-v',_prefs.opacity??100,'%'); sv('us-wdim','us-wdim-v',_prefs.wallDim??45,'%');
        sv('us-cscale','us-cscale-v',_prefs.clockScale??100,'%');
        const chk = (id, v) => { const e = document.getElementById(id); if (e) e.checked = Boolean(v); };
        chk('us-24h', _prefs.use24h); chk('us-sec', _prefs.showSec!==false); chk('us-greet', _prefs.showGreeting!==false);
        chk('us-daybar', _prefs.showDayBar!==false); chk('us-blink', _prefs.blinkColon!==false); chk('us-lowfx', _prefs.lowFx);
        chk('ua-chime', _prefs.chimeHourly); chk('ua-eye', _prefs.eyeCare); chk('ua-water', _prefs.waterNudge);
        chk('ua-confetti', _prefs.confetti!==false); chk('ua-wake', _prefs.wakeLock); chk('ua-autobreak', _prefs.autoBreak);
        chk('u-f-halfbell', _prefs.halfBell);
        const wh = document.getElementById('us-wakehr'); if (wh) wh.value = _prefs.wakeHr ?? 6;
        const sh = document.getElementById('us-sleephr'); if (sh) sh.value = _prefs.sleepHr ?? 23;
        renderWidgetToggles();
    }
    function renderWidgetToggles() {
        const box = document.getElementById('u-widget-toggles'); if (!box) return;
        box.innerHTML = WIDGETS.map(d => {
            const on = _prefs.widgets.some(w => w.id === d.id);
            return `<label class="u-toggle-item"><span>${d.title}</span><input type="checkbox" data-wtg="${d.id}" ${on?'checked':''}></label>`;
        }).join('');
        box.querySelectorAll('[data-wtg]').forEach(ch => ch.onchange = () => {
            if (ch.checked && !_prefs.widgets.some(w => w.id === ch.dataset.wtg)) {
                const def = WIDGETS.find(x => x.id === ch.dataset.wtg);
                _prefs.widgets.push({ id: def.id, sz: def.sz });
            } else if (!ch.checked) _prefs.widgets = _prefs.widgets.filter(w => w.id !== ch.dataset.wtg);
            saveLocal(); renderGrid();
        });
    }

    function switchView(v) {
        _activeView = v;
        document.querySelectorAll('.u-nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === v));
        document.querySelectorAll('.u-view').forEach(s => s.classList.toggle('active', s.id === `u-view-${v}`));
        const titles = { desk:'Desk', focus:'Deep Focus', goals:'Goals', squad:'Shared Daily Quota', games:'Mind Games', quotes:'Quotes Library', calendar:'Calendar' };
        document.getElementById('u-topbar-title').textContent = titles[v] || 'Desk';
        if (v === 'squad') fetchSquad();
        if (v === 'goals') renderGoals();
        if (v === 'calendar') renderCalendar();
        if (v === 'games' && typeof UAddons !== 'undefined') UAddons.renderGamesLobby(document.getElementById('u-games-box'), _profile?.userId || 'utkarsh');
        if (v === 'quotes') renderQuotes();
        if (v === 'focus') { renderFocusStats(); updateTimerUI(); }
    }
    function renderAll() { updateProfileUI(); renderGrid(); renderFocusStats(); renderGoals(); renderCalendar(); renderQuotes(); updateTimerUI(); renderStudioControls(); }

    /* ===== AUTH ===== */
    async function loadExistingUsers() {
        try {
            const j = await (await fetch('/api/users/list', { cache: 'no-store' })).json();
            const box = document.getElementById('u-existing-users');
            if (box) {
                box.innerHTML = (j.users||[]).map(u => `<button type="button" class="u-pill-ghost" data-pick="${esc(u.userId)}">${esc(u.displayName)} (@${esc(u.userId)})</button>`).join('');
                box.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { document.getElementById('ul-id').value = b.dataset.pick; });
            }
        } catch {}
    }
    function showAuth(show) { document.getElementById('u-auth-overlay').classList.toggle('hidden', !show); if (show) loadExistingUsers(); }
    async function activateProfile(prof) {
        _profile = prof; localStorage.setItem(ACTIVE_KEY, JSON.stringify(prof));
        loadLocal();
        // Recover any interrupted focus session from before close / crash / update!
        const recovered = _uTracker ? _uTracker.recover() : null;
        if (recovered) {
            upsertUPomo(recovered);
            saveLocal(true);
            setTimeout(() => {
                toast(`📝 Auto-saved ${FocusAutoLog.fmtDur(recovered)} from your previous focus session`);
                sendHeartbeat({ emoji: '📝', text: `recovered ${FocusAutoLog.fmtDur(recovered)} • ${recovered.task}` });
            }, 600);
        }
        applyPrefs(); updateProfileUI(); renderAll(); showAuth(false);
        if (_prefs.wakeLock) setWakeLock(true);
        await pullVault(); await sendHeartbeat(); startSquadLoop();
    }

    function wireEvents() {
        document.querySelectorAll('.u-auth-tab').forEach(t => t.onclick = () => {
            document.querySelectorAll('.u-auth-tab').forEach(x => x.classList.toggle('active', x === t));
            document.getElementById('u-form-create').classList.toggle('hidden', t.dataset.atab !== 'create');
            document.getElementById('u-form-signin').classList.toggle('hidden', t.dataset.atab !== 'signin');
        });
        let pickCol = '#38BDF8';
        document.querySelectorAll('#ua-colors button').forEach(b => b.onclick = () => { pickCol = b.dataset.c; document.querySelectorAll('#ua-colors button').forEach(x => x.classList.toggle('active', x === b)); });
        document.getElementById('u-quick-utkarsh').onclick = () => { document.getElementById('ua-id').value = 'utkarsh'; document.getElementById('ua-name').value = 'Utkarsh'; };
        document.getElementById('u-form-create').onsubmit = async e => {
            e.preventDefault(); const err = document.getElementById('ua-err'); err.textContent = '';
            const payload = { userId: document.getElementById('ua-id').value.trim().toLowerCase(), displayName: document.getElementById('ua-name').value.trim(), dailyQuotaMin: +document.getElementById('ua-quota').value || 240, pin: document.getElementById('ua-pin').value.trim(), roomId: document.getElementById('ua-room').value.trim() || 'akshat-utkarsh', avatarColor: pickCol };
            try {
                const res = await fetch('/api/users/register', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload) });
                const j = await res.json();
                if (!res.ok) { err.textContent = j.message || 'Could not create ID'; return; }
                _prefs.accent = pickCol; saveLocal(); await activateProfile(j.profile); toast(`Welcome, ${j.profile.displayName}!`);
            } catch { await activateProfile({ ...payload, hasPin: false }); toast('Offline mode — profile created locally'); }
        };
        document.getElementById('u-form-signin').onsubmit = async e => {
            e.preventDefault(); const err = document.getElementById('ul-err'); err.textContent = '';
            try {
                const res = await fetch('/api/users/login', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ userId: document.getElementById('ul-id').value.trim().toLowerCase(), pin: document.getElementById('ul-pin').value.trim() }) });
                const j = await res.json();
                if (!res.ok) { err.textContent = j.message || 'Sign in failed'; return; }
                await activateProfile(j.profile); toast(`Welcome back, ${j.profile.displayName}!`);
            } catch { err.textContent = 'Server unreachable right now.'; }
        };

        document.querySelectorAll('.u-nav-btn').forEach(b => b.onclick = () => switchView(b.dataset.view));
        document.getElementById('u-top-squad-pill').onclick = () => switchView('squad');
        document.getElementById('u-brand-btn').onclick = () => showAuth(true);
        document.getElementById('u-user-chip').onclick = () => openStudio('account');

        const openStudio = (tab = 'look') => {
            document.getElementById('u-backdrop').classList.remove('hidden');
            document.getElementById('u-studio').classList.remove('hidden');
            document.querySelectorAll('.u-drawer-tabs button').forEach(x => x.classList.toggle('active', x.dataset.stab === tab));
            document.querySelectorAll('.u-stab').forEach(x => x.classList.toggle('active', x.dataset.stab === tab));
            renderStudioControls();
        };
        const closeStudio = () => { document.getElementById('u-backdrop').classList.add('hidden'); document.getElementById('u-studio').classList.add('hidden'); };
        document.getElementById('u-btn-studio').onclick = () => openStudio('look');
        document.getElementById('u-top-studio').onclick = () => openStudio('look');
        document.getElementById('u-studio-close').onclick = closeStudio;
        document.getElementById('u-backdrop').onclick = closeStudio;
        document.querySelectorAll('.u-drawer-tabs button').forEach(t => t.onclick = () => openStudio(t.dataset.stab));

        // Edit Mode
        const setEdit = on => {
            _editMode = on; _swapIdx = null;
            if (on && _activeView !== 'desk') switchView('desk');
            document.getElementById('u-edit-bar').classList.toggle('hidden', !on);
            document.getElementById('u-btn-edit').classList.toggle('u-primary', on);
            document.getElementById('u-wcolor-pop').classList.add('hidden');
            updateEditMsg(); renderGrid();
        };
        document.getElementById('u-btn-edit').onclick = () => setEdit(!_editMode);
        document.getElementById('u-edit-done').onclick = () => { setEdit(false); toast('Layout saved'); };
        document.getElementById('u-cancel-swap').onclick = () => { _swapIdx = null; updateEditMsg(); renderGrid(); };
        document.getElementById('u-edit-undo').onclick = doUndo;
        document.getElementById('u-edit-addw').onclick = () => openStudio('widgets');
        document.getElementById('u-edit-more-btn').onclick = () => document.getElementById('u-edit-more').classList.toggle('hidden');
        document.getElementById('u-edit-size-all').onclick = () => {
            pushUndo(); _sizeStep = (_sizeStep + 1) % 3;
            const target = _sizeStep === 1 ? 's' : _sizeStep === 2 ? 'w' : null;
            _prefs.widgets.forEach(w => { w.sz = target || (WIDGETS.find(d=>d.id===w.id)?.sz || 's'); });
            saveLocal(); renderGrid();
        };
        document.getElementById('u-edit-cols-btn').onclick = () => {
            pushUndo(); const c = ['auto','2','3','4']; _prefs.cols = c[(c.indexOf(_prefs.cols||'auto')+1)%c.length];
            saveLocal(); applyPrefs(); renderGrid();
        };
        document.getElementById('u-edit-clear-colors').onclick = () => {
            pushUndo(); _prefs.textColor=''; _prefs.titleColor=''; _prefs.borderColor='';
            _prefs.widgets.forEach(w => { w.tint='default'; delete w.color; delete w.textColor; delete w.titleColor; });
            saveLocal(); applyPrefs(); renderGrid(); toast('Colors reset');
        };
        document.querySelectorAll('[data-uat]').forEach(b => b.onclick = () => { pushUndo(); _prefs.widgets.forEach(w => { w.tint=b.dataset.uat; delete w.color; }); saveLocal(); renderGrid(); });
        document.getElementById('u-all-color').onchange = e => { pushUndo(); _prefs.widgets.forEach(w => { w.color=e.target.value; w.tint='default'; }); saveLocal(); renderGrid(); };
        document.querySelectorAll('[data-utc]').forEach(b => b.onclick = () => { pushUndo(); _prefs.textColor=b.dataset.utc; saveLocal(); applyPrefs(); });
        document.getElementById('u-text-color').onchange = e => { pushUndo(); _prefs.textColor=e.target.value; saveLocal(); applyPrefs(); };
        document.getElementById('ue-title-col').onchange = e => { pushUndo(); _prefs.titleColor=e.target.value; saveLocal(); applyPrefs(); };
        document.getElementById('ue-border-col').onchange = e => { pushUndo(); _prefs.borderColor=e.target.value; saveLocal(); applyPrefs(); };
        document.getElementById('ue-rad').oninput = e => { _prefs.radius=+e.target.value; applyPrefs(); saveLocal(); };
        document.getElementById('ue-gap').oninput = e => { _prefs.gap=+e.target.value; applyPrefs(); saveLocal(); };
        document.getElementById('ue-alpha').oninput = e => { _prefs.opacity=+e.target.value; applyPrefs(); saveLocal(); };
        const HARM = {
            gold:  { tint:'oled', textColor:'#FDE68A', titleColor:'#F59E0B', borderColor:'#F59E0B' },
            ice:   { tint:'sky', textColor:'#E0F2FE', titleColor:'#38BDF8', borderColor:'#38BDF8' },
            leaf:  { tint:'emerald', textColor:'#ECFDF5', titleColor:'#34D399', borderColor:'#10B981' },
            rose:  { tint:'rose', textColor:'#FFF1F2', titleColor:'#FB7185', borderColor:'#FB7185' },
            paper: { tint:'clear', textColor:'#1E293B', titleColor:'#334155', borderColor:'#64748B' }
        };
        document.querySelectorAll('[data-uhm]').forEach(b => b.onclick = () => {
            const h = HARM[b.dataset.uhm]; if (!h) return; pushUndo();
            _prefs.widgets.forEach(w => { w.tint = h.tint; delete w.color; delete w.textColor; delete w.titleColor; });
            Object.assign(_prefs, { textColor: h.textColor, titleColor: h.titleColor, borderColor: h.borderColor });
            saveLocal(); applyPrefs(); renderGrid(); toast(`Harmony: ${b.textContent}`);
        });

        // Per-widget popover
        document.getElementById('uwcp-close').onclick = () => document.getElementById('u-wcolor-pop').classList.add('hidden');
        document.querySelectorAll('#uwcp-tints button').forEach(b => b.onclick = () => { if (_colorIdx===null) return; pushUndo(); _prefs.widgets[_colorIdx].tint=b.dataset.wt; delete _prefs.widgets[_colorIdx].color; saveLocal(); renderGrid(); });
        document.getElementById('uwcp-bg').onchange = e => { if (_colorIdx===null) return; pushUndo(); _prefs.widgets[_colorIdx].color=e.target.value; _prefs.widgets[_colorIdx].tint='default'; saveLocal(); renderGrid(); };
        document.getElementById('uwcp-tx').onchange = e => { if (_colorIdx===null) return; pushUndo(); _prefs.widgets[_colorIdx].textColor=e.target.value; saveLocal(); renderGrid(); };
        document.getElementById('uwcp-tt').onchange = e => { if (_colorIdx===null) return; pushUndo(); _prefs.widgets[_colorIdx].titleColor=e.target.value; saveLocal(); renderGrid(); };
        document.getElementById('uwcp-top').onclick = () => { if (!_colorIdx) return; pushUndo(); const [x]=_prefs.widgets.splice(_colorIdx,1); _prefs.widgets.unshift(x); saveLocal(); renderGrid(); document.getElementById('u-wcolor-pop').classList.add('hidden'); };
        document.getElementById('uwcp-end').onclick = () => { if (_colorIdx===null) return; pushUndo(); const [x]=_prefs.widgets.splice(_colorIdx,1); _prefs.widgets.push(x); saveLocal(); renderGrid(); document.getElementById('u-wcolor-pop').classList.add('hidden'); };
        document.getElementById('uwcp-all').onclick = () => { if (_colorIdx===null) return; pushUndo(); const s=_prefs.widgets[_colorIdx]; _prefs.widgets.forEach(w=>{w.tint=s.tint||'default'; if(s.color)w.color=s.color;else delete w.color; if(s.textColor)w.textColor=s.textColor;else delete w.textColor; if(s.titleColor)w.titleColor=s.titleColor;else delete w.titleColor;}); saveLocal(); renderGrid(); document.getElementById('u-wcolor-pop').classList.add('hidden'); };
        document.getElementById('uwcp-reset').onclick = () => { if (_colorIdx===null) return; pushUndo(); const w=_prefs.widgets[_colorIdx]; w.tint='default'; delete w.color; delete w.textColor; delete w.titleColor; saveLocal(); renderGrid(); document.getElementById('u-wcolor-pop').classList.add('hidden'); };

        // Studio bindings
        const bindGroup = (sel, attr, key, cb) => document.querySelectorAll(`${sel} button`).forEach(b => b.onclick = () => { _prefs[key] = b.dataset[attr]; saveLocal(); applyPrefs(); renderStudioControls(); if (cb) cb(); });
        bindGroup('#u-backdrops','bd','backdrop'); bindGroup('#u-materials','mt','material'); bindGroup('#u-rail-pos','rp','railPos');
        bindGroup('#u-fonts','fn','font'); bindGroup('#u-clock-styles','cs','clockStyle',renderGrid); bindGroup('#u-analog-skins','as','analogSkin',renderGrid);
        document.querySelectorAll('#u-theme-filter button').forEach(b => b.onclick = () => { _themeFilter = b.dataset.tf; document.querySelectorAll('#u-theme-filter button').forEach(x => x.classList.toggle('active', x===b)); renderStudioControls(); });
        document.getElementById('us-surprise').onclick = () => {
            const ts = getThemes(), t = ts[Math.floor(Math.random()*ts.length)];
            const bds = ['none','glow','dots','grid','blueprint','horizon'];
            Object.assign(_prefs, { theme: t.id, accent: t.c, backdrop: bds[Math.floor(Math.random()*bds.length)] });
            saveLocal(); applyPrefs(); renderStudioControls(); toast(`Surprise: ${t.name}`);
        };
        document.getElementById('us-text-col').onchange = e => { _prefs.textColor=e.target.value; saveLocal(); applyPrefs(); };
        document.getElementById('us-title-col').onchange = e => { _prefs.titleColor=e.target.value; saveLocal(); applyPrefs(); };
        document.getElementById('us-border-col').onchange = e => { _prefs.borderColor=e.target.value; saveLocal(); applyPrefs(); };
        document.getElementById('us-reset-cols').onclick = () => { _prefs.textColor=''; _prefs.titleColor=''; _prefs.borderColor=''; saveLocal(); applyPrefs(); };
        const bindRange = (id, lbl, key, sfx) => { document.getElementById(id).oninput = e => { _prefs[key]=+e.target.value; document.getElementById(lbl).textContent=`${_prefs[key]}${sfx}`; applyPrefs(); saveLocal(); }; };
        bindRange('us-radius','us-rad-v','radius','px'); bindRange('us-gap','us-gap-v','gap','px');
        bindRange('us-alpha','us-alpha-v','opacity','%'); bindRange('us-wdim','us-wdim-v','wallDim','%'); bindRange('us-cscale','us-cscale-v','clockScale','%');
        const bindChk = (id, key, cb) => { document.getElementById(id).onchange = e => { _prefs[key]=e.target.checked; saveLocal(); applyPrefs(); if(cb) cb(e.target.checked); }; };
        bindChk('us-24h','use24h',tickClock); bindChk('us-sec','showSec',renderGrid); bindChk('us-greet','showGreeting',renderGrid);
        bindChk('us-daybar','showDayBar',renderGrid); bindChk('us-blink','blinkColon',renderGrid); bindChk('us-lowfx','lowFx');
        bindChk('ua-chime','chimeHourly'); bindChk('ua-eye','eyeCare'); bindChk('ua-water','waterNudge');
        bindChk('ua-confetti','confetti'); bindChk('ua-wake','wakeLock',setWakeLock); bindChk('ua-autobreak','autoBreak');
        bindChk('u-f-halfbell','halfBell');
        document.getElementById('us-wakehr').onchange = e => { _prefs.wakeHr = +e.target.value; saveLocal(); hydrateWidget('dayprogress'); };
        document.getElementById('us-sleephr').onchange = e => { _prefs.sleepHr = +e.target.value; saveLocal(); hydrateWidget('dayprogress'); };
        document.getElementById('us-test-conf').onclick = () => {
            if (typeof ThriveCelebrate !== 'undefined') {
                const stNow = calcStats();
                ThriveCelebrate.celebrate({
                    kind: 'preview',
                    subtitle: 'Fireworks & confetti ready for your next big win!',
                    stats: [
                        { value: fmtMins(stNow.minsToday), label: 'Today' },
                        { value: `${stNow.sessionsToday}`, label: 'Sessions' },
                        { value: `${stNow.streak}d`, label: 'Streak' }
                    ]
                });
            } else UAddons?.burstConfetti();
        };
        document.getElementById('us-test-bell').onclick = playChime;
        document.querySelectorAll('#u-layout-presets button').forEach(b => b.onclick = () => { const p=PRESETS[b.dataset.lp]; if(!p)return; _prefs.widgets=p.map(x=>({...x})); saveLocal(); renderGrid(); renderWidgetToggles(); toast(`Preset: ${b.textContent}`); });

        // Wallpaper upload (downscaled JPEG so localStorage stays tiny)
        document.getElementById('us-wall-btn').onclick = () => document.getElementById('us-wall-file').click();
        document.getElementById('us-wall-file').onchange = e => {
            const f = e.target.files?.[0]; if (!f) return;
            const r = new FileReader();
            r.onload = () => {
                const img = new Image();
                img.onload = () => {
                    const c = document.createElement('canvas'), maxW = 1280, sc = Math.min(1, maxW / img.width);
                    c.width = img.width * sc; c.height = img.height * sc;
                    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                    try { localStorage.setItem(wallKey(), c.toDataURL('image/jpeg', 0.72)); applyWallpaper(); toast('Wallpaper applied!'); }
                    catch { toast('Image too large for local storage'); }
                };
                img.src = r.result;
            };
            r.readAsDataURL(f);
        };
        document.getElementById('us-wall-clr').onclick = () => { localStorage.removeItem(wallKey()); applyWallpaper(); toast('Wallpaper cleared'); };

        // Account & backup
        document.getElementById('us-save-prof').onclick = async () => {
            const payload = { userId:_profile.userId, displayName:document.getElementById('us-name-inp').value.trim()||_profile.displayName, dailyQuotaMin:+document.getElementById('us-quota-inp').value||240, roomId:document.getElementById('us-room-inp').value.trim()||'akshat-utkarsh', avatarColor:_profile.avatarColor||_prefs.accent };
            try { const res = await fetch('/api/users/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}); if(res.ok) _profile=(await res.json()).profile; else Object.assign(_profile,payload); } catch { Object.assign(_profile,payload); }
            localStorage.setItem(ACTIVE_KEY, JSON.stringify(_profile)); updateProfileUI(); renderFocusStats(); sendHeartbeat(); fetchSquad(); toast('Profile saved & synced!');
        };
        document.getElementById('us-switch-btn').onclick = () => { closeStudio(); showAuth(true); };
        document.getElementById('us-export-btn').onclick = () => { const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify({profile:_profile,prefs:_prefs,data:_data},null,2)],{type:'application/json'})); a.download=`thrive-${_profile.userId}-backup.json`; a.click(); };
        document.getElementById('us-import-btn').onclick = () => document.getElementById('us-import-file').click();
        document.getElementById('us-import-file').onchange = async e => { const f=e.target.files?.[0]; if(!f)return; try{const j=JSON.parse(await f.text()); if(j.prefs)_prefs={...defaultPrefs(),...j.prefs}; if(j.data)_data={..._data,...j.data}; saveLocal(); applyPrefs(); renderAll(); toast('Backup restored!');}catch{toast('Invalid backup file');} };
        ['u-btn-install','u-top-install','us-install-btn','us-update-btn'].forEach(id => document.getElementById(id)?.addEventListener('click', () => window.ThriveInstall?.openModal?.()));

        // Focus controls + Zen + Addons
        document.querySelectorAll('#u-fmodes button').forEach(b => b.onclick = () => setTimerMode(b.dataset.fm, b.dataset.fm==='long'?15:b.dataset.fm==='short'?5:_timer.focusMin));
        document.querySelectorAll('#u-ftstyles button').forEach(b => b.onclick = () => { _prefs.timerStyle=b.dataset.ts; saveLocal(); applyPrefs(); document.querySelectorAll('#u-ftstyles button').forEach(x=>x.classList.toggle('active',x===b)); updateTimerUI(); });
        document.getElementById('u-fatmo-sel').onchange = e => { _prefs.focusAtmo=e.target.value; saveLocal(); applyPrefs(); };
        const toggleZen = () => {
            const on = document.getElementById('u-focus-wrap').classList.toggle('zen');
            const zb = document.getElementById('u-f-zen');
            if (zb) { zb.classList.toggle('active', on); zb.textContent = on ? '✕' : '⛶'; zb.title = on ? 'Exit Zen (Esc / Z)' : 'Zen Fullscreen (Z)'; }
        };
        document.getElementById('u-f-zen').onclick = toggleZen;
        document.getElementById('u-f-drift').onclick = () => { _timer.drifts++; document.getElementById('u-f-drift-c').textContent=String(_timer.drifts); toast(`Drift #${_timer.drifts} — refocus gently`); };
        document.getElementById('u-f-note-btn').onclick = () => document.getElementById('u-f-notepop').classList.toggle('hidden');
        document.getElementById('u-f-breathe').onclick = () => openModal('4-4-4-4 Box Breath', `<div style="display:flex;flex-direction:column;align-items:center;gap:14px;padding:12px 0"><div class="u-br-orb expand" id="ubm-o">4</div><div id="ubm-l">Inhale slowly…</div><button class="u-btn u-btn-primary" id="ubm-c" type="button">Back to Focus</button></div>`, b => {
            const ps=[['Inhale…',true],['Hold…',true],['Exhale…',false],['Rest…',false]]; let st=0, s=4;
            const iv=setInterval(()=>{ const o=document.getElementById('ubm-o'); if(!o){clearInterval(iv);return;} s--; if(s<=0){st=(st+1)%4;s=4;b.querySelector('#ubm-l').textContent=ps[st][0];o.classList.toggle('expand',ps[st][1]);} o.textContent=String(s); },1000);
            b.querySelector('#ubm-c').onclick=()=>{clearInterval(iv);closeModal();};
        });
        document.querySelectorAll('#u-fpresets button[data-m]').forEach(b => b.onclick = () => { _timer.segPlan = null; _timer.segIdx = 0; setTimerMode('focus', +b.dataset.m); });
        document.getElementById('u-fcustom-btn').onclick = () => { const n = +prompt('Custom focus minutes (5–180):', String(_timer.focusMin)); if (n >= 5 && n <= 180) { _timer.segPlan = null; _timer.segIdx = 0; setTimerMode('focus', n); } };
        document.getElementById('u-f-seg-btn')?.addEventListener('click', openSegBuilder);
        document.querySelectorAll('#u-f-labels button').forEach(b => b.onclick = () => { document.getElementById('u-f-task').value = b.textContent; });
        document.getElementById('u-f-toggle').onclick = toggleTimer;
        document.getElementById('u-f-reset').onclick = () => {
            if (_timer.running) { _timer.running = false; if (_timer.iv) { clearInterval(_timer.iv); _timer.iv = null; } }
            if (_timer.mode === 'focus') commitUActiveFocus('reset');
            _timer.remaining=_timer.totalSec; _timer.drifts=0; document.getElementById('u-f-drift-c').textContent='0'; updateTimerUI(); sendHeartbeat();
        };
        document.getElementById('u-f-ext').onclick = () => { _timer.remaining+=300; _timer.totalSec+=300; _uTracker?.extend(300); updateTimerUI(); toast('+5m added'); };
        document.getElementById('u-f-done').onclick = completeTimer;
        document.querySelectorAll('.u-sound-strip button').forEach(b => b.onclick = () => setAmbient(b.dataset.snd));
        document.getElementById('u-snd-vol').oninput = e => { _sndVol = (+e.target.value)/100; if (_sndGain && _audioCtx) _sndGain.gain.setTargetAtTime(_sndVol, _audioCtx.currentTime, 0.05); };
        document.getElementById('u-log-past').onclick = () => openModal('Log Past Session', `<form id="ulp-f" class="u-auth-form"><label class="u-field"><span>Minutes</span><input type="number" id="ulp-m" value="30" min="1" max="300" required></label><label class="u-field"><span>Label</span><input type="text" id="ulp-t" value="Deep Focus" maxlength="48"></label><button type="submit" class="u-btn u-btn-primary u-btn-full">Save</button></form>`, b => {
            b.querySelector('#ulp-f').onsubmit = async ev => { ev.preventDefault(); const m=+b.querySelector('#ulp-m').value||1, t=b.querySelector('#ulp-t').value.trim()||'Deep Focus'; _data.pomodoro.unshift({id:'up_'+Date.now(),date:todayStr(),durationMin:m,task:t,completedAt:Date.now()}); saveLocal(true); closeModal(); renderFocusStats(); hydrateWidget('pulse'); toast(`Logged +${m}m`); await sendHeartbeat({emoji:'📝',text:`logged ${m}m • ${t}`}); await fetchSquad(); };
        });

        // Goals & Quotes
        document.getElementById('u-add-goal-btn').onclick = openGoalModal;
        document.querySelectorAll('#u-goal-filters button').forEach(b => b.onclick = () => { _goalFilter=b.dataset.gt; document.querySelectorAll('#u-goal-filters button').forEach(x=>x.classList.toggle('active',x===b)); renderGoals(); });
        document.getElementById('u-q-search').oninput = e => { _qSearch = e.target.value; renderQuotes(); };
        document.querySelectorAll('#u-q-cats button').forEach(b => b.onclick = () => { _qCat = b.dataset.qc; document.querySelectorAll('#u-q-cats button').forEach(x=>x.classList.toggle('active',x===b)); renderQuotes(); });
        document.getElementById('u-q-add-btn').onclick = () => openModal('Add Your Quote', `<form id="uqa-f" class="u-auth-form"><label class="u-field"><span>Quote</span><textarea id="uqa-t" class="u-notes-ta" rows="3" required maxlength="180"></textarea></label><label class="u-field"><span>Author</span><input id="uqa-a" placeholder="Me" maxlength="32"></label><button type="submit" class="u-btn u-btn-primary u-btn-full">Save Quote</button></form>`, b => {
            b.querySelector('#uqa-f').onsubmit = ev => { ev.preventDefault(); _data.customQuotes.unshift({ text:b.querySelector('#uqa-t').value.trim(), author:b.querySelector('#uqa-a').value.trim()||'Me', cat:'Focus' }); saveLocal(); closeModal(); renderQuotes(); toast('Quote added!'); };
        });

        // Squad cheers + Invite link
        const sendCheer = async (emoji, message) => {
            if (!message || !_profile) return;
            const other = (_squadData?.members||[]).find(m => m.userId !== _profile?.userId);
            const toId = other?.userId || (_profile?.userId==='akshat'?'utkarsh':'akshat');
            // Optimistic instant message bubble!
            if (_squadData) {
                _squadData.feed = [{ id: 'opt_' + Date.now(), userId: _profile.userId, name: _profile.displayName, color: _profile.avatarColor || '#10B981', emoji, text: message, kind: 'chat', toName: other?.displayName || toId, ts: Date.now() }, ...(_squadData.feed || [])].slice(0, 30);
                renderSquadView();
            }
            try {
                const res = await fetch('/api/squad/cheer',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({roomId:_profile.roomId||'akshat-utkarsh',fromId:_profile.userId,fromName:_profile.displayName,toId,emoji,message,todayDate:todayStr()})});
                if (res.ok) applySquadPayload(await res.json());
                toast(`Sent ${emoji} to ${other?.displayName||toId}!`);
            } catch { toast('Offline — cheer not sent'); }
        };
        document.querySelectorAll('#u-sq-h2h-toggle button').forEach(b => b.onclick = () => {
            _sqH2hMode = b.dataset.hm;
            document.querySelectorAll('#u-sq-h2h-toggle button').forEach(x => x.classList.toggle('active', x === b));
            renderSquadView();
        });
        document.querySelectorAll('.u-cheer-quick button').forEach(b => b.onclick = () => sendCheer(b.dataset.em, b.dataset.msg));
        document.getElementById('u-cheer-form').onsubmit = e => { e.preventDefault(); const i=document.getElementById('u-cheer-inp'); sendCheer('🔥', i.value.trim()); i.value=''; };
        document.getElementById('u-sq-refresh').onclick = async () => { await sendHeartbeat(); await fetchSquad(true); toast(_squadWarn ? 'Synced (⚠ check cloud DB)' : 'Squad synced'); };
        const PROFILES = {
            exam:  { theme:'oled',   accent:'#38BDF8', backdrop:'none',      material:'outline', font:'clean',   clockStyle:'mono',     timerStyle:'minimal', focusAtmo:'oled' },
            code:  { theme:'tokyo',  accent:'#7AA2F7', backdrop:'grid',      material:'solid',   font:'mono',    clockStyle:'matrix',   timerStyle:'matrix',  focusAtmo:'ink' },
            calm:  { theme:'sage',   accent:'#2E6F5E', backdrop:'horizon',   material:'elevated',font:'serif',   clockStyle:'editorial',timerStyle:'ring',    focusAtmo:'warm' },
            night: { theme:'amber',  accent:'#F59E0B', backdrop:'glow',      material:'solid',   font:'display', clockStyle:'flip',     timerStyle:'stacked', focusAtmo:'oled' }
        };
        document.querySelectorAll('#u-studio-profiles button').forEach(b => b.onclick = () => {
            const p = PROFILES[b.dataset.prof]; if (!p) return;
            Object.assign(_prefs, p);
            saveLocal(); applyPrefs(); renderStudioControls(); renderGrid();
            toast(`Profile: ${b.textContent.trim()}`);
        });
        document.getElementById('u-sq-prune')?.addEventListener('click', async () => {
            try {
                const r = await fetch('/api/squad/prune_members', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ roomId:_profile?.roomId||'akshat-utkarsh', todayDate:todayStr() }) });
                if (r.ok) {
                    const j = await r.json();
                    applySquadPayload(j);
                    const n = Number(j.removedCount || 0) + Number(j.removedDirectoryCount || 0);
                    toast(n > 0 ? `Removed ${n} extra user${n===1?'':'s'} — only Akshat & Utkarsh remain!` : '🔒 Squad locked — only Akshat & Utkarsh');
                }
            } catch { toast('Could not clean Squad right now'); }
        });
        document.getElementById('u-cheer-close').onclick = () => document.getElementById('u-cheer-banner').classList.add('hidden');

        // Calendar, StandBy, Keyboard shortcuts
        document.getElementById('u-cal-prev').onclick = () => { _calM--; if(_calM<0){_calM=11;_calY--;} renderCalendar(); };
        document.getElementById('u-cal-next').onclick = () => { _calM++; if(_calM>11){_calM=0;_calY++;} renderCalendar(); };
        document.getElementById('u-cal-today').onclick = () => { const n=new Date(); _calY=n.getFullYear(); _calM=n.getMonth(); _calSel=todayStr(); renderCalendar(); };
        document.getElementById('u-cal-form').onsubmit = e => { e.preventDefault(); const i=document.getElementById('u-cal-inp'), t=document.getElementById('u-cal-time').value; _data.reminders.push({id:'rm_'+Date.now(),title:i.value.trim(),date:_calSel,time:t,done:false}); i.value=''; saveLocal(); renderCalendar(); hydrateWidget('calendar'); };
        document.getElementById('u-btn-standby').onclick = () => document.getElementById('u-standby').classList.remove('hidden');
        document.getElementById('u-sb-close').onclick = () => document.getElementById('u-standby').classList.add('hidden');
        document.getElementById('u-modal-close').onclick = closeModal;
        document.getElementById('u-modal-bg').onclick = e => { if (e.target.id === 'u-modal-bg') closeModal(); };
        const _uFreezeExit = () => {
            if (_timer.mode === 'focus' && _uTracker && _profile) {
                const task = document.getElementById('u-f-task')?.value.trim() || 'Deep Focus';
                const snap = _uTracker.freezeForHide(task);
                if (snap) { upsertUPomo(snap); saveLocal(true); }
            }
        };
        window.addEventListener('pagehide', _uFreezeExit);
        window.addEventListener('beforeunload', _uFreezeExit);
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) _uFreezeExit();
            else if (_profile) fetchSquad();
        });
        window.addEventListener('keydown', e => {
            if (_activeView !== 'focus') return;
            const tg = (e.target?.tagName || '').toLowerCase();
            if (tg==='input'||tg==='textarea'||tg==='select'||e.ctrlKey||e.metaKey) return;
            const k = e.key.toLowerCase();
            if (k===' ') { e.preventDefault(); toggleTimer(); }
            else if (k==='r') { if (_timer.running) { _timer.running=false; if (_timer.iv) { clearInterval(_timer.iv); _timer.iv=null; } } if (_timer.mode==='focus') commitUActiveFocus('reset'); _timer.remaining=_timer.totalSec; updateTimerUI(); sendHeartbeat(); }
            else if (k==='e') { _timer.remaining+=300; _timer.totalSec+=300; _uTracker?.extend(300); updateTimerUI(); }
            else if (k==='z') { toggleZen(); }
            else if (k==='escape' && document.getElementById('u-focus-wrap').classList.contains('zen')) { toggleZen(); }
        });
    }

    async function init() {
        wireEvents(); setInterval(tickClock, 1000); tickClock();
        const saved = (() => { try { return JSON.parse(localStorage.getItem(ACTIVE_KEY) || 'null'); } catch { return null; } })();
        if (saved?.userId) await activateProfile(saved);
        else {
            const m = location.pathname.match(/^\/u\/([a-zA-Z0-9_-]+)/);
            if (m) { document.getElementById('ua-id').value = m[1]; document.getElementById('ua-name').value = m[1].charAt(0).toUpperCase() + m[1].slice(1); }
            showAuth(true);
        }
    }
    document.addEventListener('DOMContentLoaded', init);
    return { switchView, fetchSquad };
})();
window.ThriveU = ThriveU;
