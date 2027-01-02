/* =====================================================================
   THRIVE — 120+ MOTIVATE & PUSH MESSAGE LIBRARY v61 (Shared: /tablet & /utkarsh)
   Warm, supportive friend-to-friend messages (Akshat <-> Utkarsh):
   • 124 preloaded messages across 8 categories (Break, Start, Encourage,
     Check-in, Care, Celebrate, Day/Night, Study Together)
   • Star/unstar ANY message into ★ Favorites (auto-shown as quick-send strip)
   • Save your own custom message straight to ★ Favorites
   • Smooth scrollable browser + instant search + 1-tap send
   GPU-light • Phone & Tablet friendly • Zero color-mix()
   ===================================================================== */
(function () {
    'use strict';

    const CSS_ID = 'thrive-sqm-css';
    const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const CATEGORIES = [
        { id: 'fav',       label: '★ Favs' },
        { id: 'all',       label: 'All' },
        { id: 'break',     label: '☕ Break' },
        { id: 'start',     label: '🔥 Start' },
        { id: 'encourage', label: '💪 Encourage' },
        { id: 'checkin',   label: '🎯 Check-in' },
        { id: 'care',      label: '💧 Care' },
        { id: 'celebrate', label: '🎉 Celebrate' },
        { id: 'day',       label: '🌙 Day/Night' },
        { id: 'together',  label: '🤝 Together' }
    ];

    // 124 curated warm, supportive study-buddy messages
    const MESSAGES = [
        // ☕ Break & Rest (16)
        { id: 'br01', cat: 'break', em: '☕', text: 'My break time! Drinking water & stretching' },
        { id: 'br02', cat: 'break', em: '⏱️', text: 'Taking a quick 5m break — back soon!' },
        { id: 'br03', cat: 'break', em: '🍵', text: 'Going for a 10m tea/chai break!' },
        { id: 'br04', cat: 'break', em: '🍽️', text: 'Lunch/dinner break — see you right after!' },
        { id: 'br05', cat: 'break', em: '🚶', text: 'Short walk to refresh my mind' },
        { id: 'br06', cat: 'break', em: '👀', text: 'Resting my eyes for 5 minutes away from screen' },
        { id: 'br07', cat: 'break', em: '🛋️', text: 'Taking a 15m recharge break — earned it!' },
        { id: 'br08', cat: 'break', em: '⚡', text: 'Break over — hopping right back into focus!' },
        { id: 'br09', cat: 'break', em: '😌', text: 'Taking a breather after a tough topic' },
        { id: 'br10', cat: 'break', em: '🌿', text: 'Stepping outside for fresh air for a bit' },
        { id: 'br11', cat: 'break', em: '☕', text: 'Take a 5m break too, you earned it!' },
        { id: 'br12', cat: 'break', em: '🍎', text: 'Quick snack break — fuel up!' },
        { id: 'br13', cat: 'break', em: '🧘', text: 'Doing a quick stretch & deep breaths' },
        { id: 'br14', cat: 'break', em: '💤', text: 'Taking a 20m power nap, be back sharp!' },
        { id: 'br15', cat: 'break', em: '🚿', text: 'Quick shower/freshen up break, back shortly' },
        { id: 'br16', cat: 'break', em: '🎵', text: 'Listening to one song to reset my brain' },

        // 🔥 Starting & Live Focus (16)
        { id: 'st01', cat: 'start', em: '🔥', text: 'Starting a deep focus session now!' },
        { id: 'st02', cat: 'start', em: '📵', text: 'Phone away — calm focus mode ON' },
        { id: 'st03', cat: 'start', em: '📚', text: 'Opening my notes, let’s have a good session' },
        { id: 'st04', cat: 'start', em: '⏳', text: 'Starting a calm 25m block right now' },
        { id: 'st05', cat: 'start', em: '🎯', text: 'Starting a 45m deep study session' },
        { id: 'st06', cat: 'start', em: '🚀', text: 'Starting a 60m session — see you after!' },
        { id: 'st07', cat: 'start', em: '✍️', text: 'Practicing questions & writing notes now' },
        { id: 'st08', cat: 'start', em: '💻', text: 'Coding & problem solving session started!' },
        { id: 'st09', cat: 'start', em: '📖', text: 'Reading & revising this chapter calmly' },
        { id: 'st10', cat: 'start', em: '🎧', text: 'Lo-fi/rain sounds on, settling into focus' },
        { id: 'st11', cat: 'start', em: '📝', text: 'Starting mock test / timed practice!' },
        { id: 'st12', cat: 'start', em: '🔁', text: 'Revision block started — locking in concepts' },
        { id: 'st13', cat: 'start', em: '🌄', text: 'First focus block of the day starting now!' },
        { id: 'st14', cat: 'start', em: '🧠', text: 'Tackling the hardest topic first right now' },
        { id: 'st15', cat: 'start', em: '✅', text: 'Back at my desk — round 2 starting!' },
        { id: 'st16', cat: 'start', em: '🕯️', text: 'Quiet distraction-free zone active now' },

        // 💪 Encourage & Support (16)
        { id: 'en01', cat: 'encourage', em: '💪', text: 'You’ve got this, one step at a time!' },
        { id: 'en02', cat: 'encourage', em: '🌱', text: 'Slow progress is still real progress' },
        { id: 'en03', cat: 'encourage', em: '✨', text: 'Proud of how consistent you’ve been!' },
        { id: 'en04', cat: 'encourage', em: '🫶', text: 'No pressure — just give this block your best' },
        { id: 'en05', cat: 'encourage', em: '🌟', text: 'One more page makes a huge difference' },
        { id: 'en06', cat: 'encourage', em: '🔥', text: 'Keep going gently — you’re doing great!' },
        { id: 'en07', cat: 'encourage', em: '🧭', text: 'If a topic feels tough, pause and break it down' },
        { id: 'en08', cat: 'encourage', em: '💪', text: 'Just start for 5 minutes — flow will follow' },
        { id: 'en09', cat: 'encourage', em: '🌈', text: 'A small session today still counts a lot!' },
        { id: 'en10', cat: 'encourage', em: '🎯', text: 'Stay steady — clarity comes with patience' },
        { id: 'en11', cat: 'encourage', em: '🙌', text: 'Believe in the work you’ve already put in' },
        { id: 'en12', cat: 'encourage', em: '☕', text: 'Rest if you’re tired, don’t quit — we’ve got time' },
        { id: 'en13', cat: 'encourage', em: '📖', text: 'Understanding > rushing. Take your time!' },
        { id: 'en14', cat: 'encourage', em: '⭐', text: 'Every minute you show up builds your habit' },
        { id: 'en15', cat: 'encourage', em: '🛡️', text: 'Ignore distractions right now — protect your peace' },
        { id: 'en16', cat: 'encourage', em: '💙', text: 'Rooting for you today, always!' },

        // 🎯 Friendly Check-In (15)
        { id: 'ch01', cat: 'checkin', em: '👋', text: 'Hey! How’s your study going right now?' },
        { id: 'ch02', cat: 'checkin', em: '📚', text: 'Which topic/chapter are you working on?' },
        { id: 'ch03', cat: 'checkin', em: '⏱️', text: 'Want to do a quiet 25m sprint together?' },
        { id: 'ch04', cat: 'checkin', em: '🎯', text: 'Want to start a 45m block together?' },
        { id: 'ch05', cat: 'checkin', em: '✅', text: 'Did you finish your goal for this block?' },
        { id: 'ch06', cat: 'checkin', em: '📋', text: 'What’s your main target for today?' },
        { id: 'ch07', cat: 'checkin', em: '🤔', text: 'Stuck on anything? Happy to help talk it out!' },
        { id: 'ch08', cat: 'checkin', em: '☕', text: 'When’s your next break? Let’s sync up' },
        { id: 'ch09', cat: 'checkin', em: '🌤️', text: 'Checking in — hope your focus feels calm today' },
        { id: 'ch10', cat: 'checkin', em: '📍', text: 'Halfway through my day — how’s yours looking?' },
        { id: 'ch11', cat: 'checkin', em: '💬', text: 'Ping me when you finish this session!' },
        { id: 'ch12', cat: 'checkin', em: '🤝', text: 'Want to update our shared goal together?' },
        { id: 'ch13', cat: 'checkin', em: '🔋', text: 'How’s your energy level right now (1–10)?' },
        { id: 'ch14', cat: 'checkin', em: '🔄', text: 'Any revision left for tonight?' },
        { id: 'ch15', cat: 'checkin', em: '🎉', text: 'Quick update: how did your last block feel?' },

        // 💧 Care & Health (15)
        { id: 'ca01', cat: 'care', em: '💧', text: 'Drink a glass of water right now!' },
        { id: 'ca02', cat: 'care', em: '🪑', text: 'Posture check — sit straight & relax shoulders' },
        { id: 'ca03', cat: 'care', em: '👁️', text: '20-20-20 check: look 20ft away for 20s!' },
        { id: 'ca04', cat: 'care', em: '🍽️', text: 'Have you eaten properly today? Fuel matters!' },
        { id: 'ca05', cat: 'care', em: '🌬️', text: 'Take 3 slow deep breaths — unclench your jaw' },
        { id: 'ca06', cat: 'care', em: '🙆', text: 'Stretch your neck, back, and wrists for 1m' },
        { id: 'ca07', cat: 'care', em: '☀️', text: 'Open a window or step into sunlight for 2m' },
        { id: 'ca08', cat: 'care', em: '💡', text: 'Check your room lighting — be kind to your eyes' },
        { id: 'ca09', cat: 'care', em: '📵', text: 'Give your brain a screen-free 5m break' },
        { id: 'ca10', cat: 'care', em: '😌', text: 'Don’t forget: resting is part of learning' },
        { id: 'ca11', cat: 'care', em: '☕', text: 'Go easy on caffeine late tonight!' },
        { id: 'ca12', cat: 'care', em: '🛌', text: 'Good sleep tonight beats extra tired hours' },
        { id: 'ca13', cat: 'care', em: '🧴', text: 'Splash cool water on your face — instant refresh' },
        { id: 'ca14', cat: 'care', em: '🚶', text: 'Stand up and walk around your room for 60s' },
        { id: 'ca15', cat: 'care', em: '🎧', text: 'Lower headphone volume a notch — save your ears' },

        // 🎉 Celebrate & Wins (15)
        { id: 'ce01', cat: 'celebrate', em: '🎉', text: 'Just finished a focus block — feels so good!' },
        { id: 'ce02', cat: 'celebrate', em: '✅', text: 'Hit my segment goal right on time!' },
        { id: 'ce03', cat: 'celebrate', em: '📚', text: 'Finished a chapter! Taking a happy breather' },
        { id: 'ce04', cat: 'celebrate', em: '👏', text: 'Nice work on finishing that session!' },
        { id: 'ce05', cat: 'celebrate', em: '🙌', text: 'Look at us both showing up today!' },
        { id: 'ce06', cat: 'celebrate', em: '🥳', text: 'Done with my daily quota — time to relax!' },
        { id: 'ce07', cat: 'celebrate', em: '🎯', text: 'Cleared my toughest task of the day!' },
        { id: 'ce08', cat: 'celebrate', em: '⭐', text: 'Really happy with my focus this block' },
        { id: 'ce09', cat: 'celebrate', em: '📝', text: 'Updated our shared goal — moving forward!' },
        { id: 'ce10', cat: 'celebrate', em: '🔥', text: 'Keeping our consistency streak alive!' },
        { id: 'ce11', cat: 'celebrate', em: '💡', text: 'Finally understood a concept I was stuck on!' },
        { id: 'ce12', cat: 'celebrate', em: '💯', text: 'Great discipline today — celebrate the small win' },
        { id: 'ce13', cat: 'celebrate', em: '🎊', text: 'Halfway to my daily goal already!' },
        { id: 'ce14', cat: 'celebrate', em: '🏅', text: 'Respect for sticking with it today!' },
        { id: 'ce15', cat: 'celebrate', em: '😄', text: 'That session flew by — feeling awesome!' },

        // 🌙 Morning, Evening & Night (15)
        { id: 'dn01', cat: 'day', em: '☀️', text: 'Good morning! Ready for a calm, steady day?' },
        { id: 'dn02', cat: 'day', em: '🌅', text: 'Fresh day, clean slate — let’s take it easy & focus' },
        { id: 'dn03', cat: 'day', em: '🌤️', text: 'Good afternoon! Reset and crush one nice block' },
        { id: 'dn04', cat: 'day', em: '🌇', text: 'Evening session starting — gentle finish!' },
        { id: 'dn05', cat: 'day', em: '🌙', text: 'Wrapping up my studies for tonight!' },
        { id: 'dn06', cat: 'day', em: '😴', text: 'Goodnight! Great effort today, fresh start tomorrow' },
        { id: 'dn07', cat: 'day', em: '🕯️', text: 'Calm late-night study mode on' },
        { id: 'dn08', cat: 'day', em: '📅', text: 'Planning tomorrow’s top 2 priorities now' },
        { id: 'dn09', cat: 'day', em: '📓', text: 'Doing a quick 10m night recap before sleep' },
        { id: 'dn10', cat: 'day', em: '🍵', text: 'Evening chai & light revision time' },
        { id: 'dn11', cat: 'day', em: '✨', text: 'Thanks for studying with me today!' },
        { id: 'dn12', cat: 'day', em: '🛌', text: 'Logging off to rest well — see you tomorrow!' },
        { id: 'dn13', cat: 'day', em: '🌄', text: 'Early bird focus mode — morning peace hits right' },
        { id: 'dn14', cat: 'day', em: '🎉', text: 'Sunday reset — feeling organized for the week!' },
        { id: 'dn15', cat: 'day', em: '💪', text: 'Strong start to the week, let’s keep it calm!' },

        // 🤝 Study Together & Warm Friendship (16)
        { id: 'to01', cat: 'together', em: '🤝', text: 'Grateful to have a study buddy like you!' },
        { id: 'to02', cat: 'together', em: '🫶', text: 'Really helps knowing we’re both working at it' },
        { id: 'to03', cat: 'together', em: '⏱️', text: 'Starting a quiet session with you right now' },
        { id: 'to04', cat: 'together', em: '🌱', text: 'We grow faster when we support each other' },
        { id: 'to05', cat: 'together', em: '😌', text: 'No rush, no comparison — just steady together' },
        { id: 'to06', cat: 'together', em: '☕', text: 'Virtual chai break together whenever you’re free' },
        { id: 'to07', cat: 'together', em: '🎯', text: 'Let’s both finish 1 solid block right now' },
        { id: 'to08', cat: 'together', em: '🙌', text: 'Teamwork makes long study days way lighter' },
        { id: 'to09', cat: 'together', em: '📅', text: 'Check the shared goal on our Calendar today!' },
        { id: 'to10', cat: 'together', em: '💬', text: 'Call/text after this block if you want to catch up' },
        { id: 'to11', cat: 'together', em: '💙', text: 'Always here if a day feels overwhelming, bro' },
        { id: 'to12', cat: 'together', em: '✨', text: 'We’re building something really good this year' },
        { id: 'to13', cat: 'together', em: '🔁', text: 'Let’s review each other’s progress later tonight' },
        { id: 'to14', cat: 'together', em: '🌟', text: 'Happy to see you online & working!' },
        { id: 'to15', cat: 'together', em: '🤗', text: 'Take care of yourself first — studies will follow' },
        { id: 'to16', cat: 'together', em: '🚀', text: 'One step closer to our goals together!' }
    ];

    const DEFAULT_FAVS = ['br01', 'st01', 'ca01', 'en01'];

    function injectCSS() {
        if (document.getElementById(CSS_ID)) return;
        const st = document.createElement('style');
        st.id = CSS_ID;
        st.textContent = `
        .u-squad-bottom > *, .sq-bottom-grid > * { min-width: 0 !important; max-width: 100% !important; }
        .sqm-wrap { display: flex; flex-direction: column; gap: 8px; width: 100%; min-width: 0; max-width: 100%; overflow: hidden; box-sizing: border-box; }
        .sqm-favs-strip { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; width: 100%; min-width: 0; }
        .sqm-fav-btn {
            display: flex; align-items: center; gap: 6px; padding: 8px 10px;
            border-radius: 11px; background: var(--input-bg, rgba(255,255,255,0.06));
            border: 1px solid var(--border, rgba(255,255,255,0.10));
            color: var(--text, #F4F6FA); font-size: 0.74rem; font-weight: 600;
            text-align: left; cursor: pointer; min-width: 0; width: 100%; transition: border-color 0.14s;
        }
        .sqm-fav-btn span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; min-width: 0; }
        .sqm-fav-btn:hover, .sqm-fav-btn:active { border-color: var(--accent, #38BDF8); color: var(--accent, #38BDF8); }

        .sqm-head-bar { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; min-width: 0; flex-wrap: wrap; }
        .sqm-count { font-family: 'JetBrains Mono', monospace; font-size: 0.64rem; color: var(--text-3, #94a3b8); font-weight: 700; min-width: 0; }
        .sqm-toggle-btn {
            padding: 4px 10px; border-radius: 99px; font-size: 0.68rem; font-weight: 700;
            background: var(--accent-soft, rgba(56,189,248,0.16)); color: var(--accent, #38BDF8);
            border: 1px solid rgba(56,189,248,0.3); cursor: pointer; white-space: nowrap; flex-shrink: 0;
        }
        .sqm-toggle-btn.open { background: var(--accent, #38BDF8); color: #fff; border-color: transparent; }

        .sqm-browser {
            display: flex; flex-direction: column; gap: 7px; padding: 9px;
            border-radius: 13px; background: var(--input-bg, rgba(255,255,255,0.04));
            border: 1px solid var(--border, rgba(255,255,255,0.10));
            width: 100%; min-width: 0; max-width: 100%; overflow: hidden; box-sizing: border-box;
        }
        .sqm-search {
            width: 100%; min-width: 0; box-sizing: border-box; padding: 7px 10px; border-radius: 9px;
            background: rgba(0,0,0,0.2); border: 1px solid var(--border, rgba(255,255,255,0.12));
            color: var(--text, #fff); font-size: 0.78rem; outline: none;
        }
        .sqm-search:focus { border-color: var(--accent, #38BDF8); }
        .sqm-cats {
            display: flex; gap: 4px; width: 100%; min-width: 0; max-width: 100%;
            overflow-x: auto; padding-bottom: 2px;
            scrollbar-width: none; -webkit-overflow-scrolling: touch;
        }
        .sqm-cats::-webkit-scrollbar { display: none; }
        .sqm-cat {
            padding: 4px 9px; border-radius: 99px; font-size: 0.66rem; font-weight: 700;
            background: rgba(255,255,255,0.06); border: 1px solid var(--border, rgba(255,255,255,0.1));
            color: var(--text-2, #cbd5e1); white-space: nowrap; flex-shrink: 0; cursor: pointer;
        }
        .sqm-cat.active { background: var(--accent, #38BDF8); color: #fff; border-color: transparent; }

        .sqm-list {
            display: flex; flex-direction: column; gap: 5px; width: 100%; min-width: 0;
            max-height: 230px; overflow-y: auto; overflow-x: hidden; padding-right: 2px;
            -webkit-overflow-scrolling: touch;
        }
        .sqm-row {
            display: flex; align-items: center; gap: 6px; padding: 6px 8px; width: 100%; min-width: 0; box-sizing: border-box;
            border-radius: 10px; background: rgba(255,255,255,0.05);
            border: 1px solid transparent; transition: border-color 0.12s;
        }
        .sqm-row:hover { border-color: var(--border-strong, rgba(255,255,255,0.2)); }
        .sqm-msg-send {
            flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: 7px;
            text-align: left; color: var(--text, #fff); font-size: 0.76rem; line-height: 1.3;
            background: none; border: none; cursor: pointer; padding: 2px 0;
        }
        .sqm-msg-send em { font-style: normal; font-size: 0.95rem; flex-shrink: 0; }
        .sqm-msg-send span { min-width: 0; word-break: break-word; overflow-wrap: anywhere; }
        .sqm-star {
            width: 28px; height: 28px; flex-shrink: 0; border-radius: 8px;
            display: grid; place-items: center; font-size: 0.88rem; cursor: pointer;
            background: transparent; border: 1px solid var(--border, rgba(255,255,255,0.1));
            color: var(--text-3, #94a3b8);
        }
        .sqm-star.fav { color: #FBBF24; border-color: rgba(251,191,36,0.45); background: rgba(251,191,36,0.12); }
        .sqm-send-ic {
            padding: 4px 8px; border-radius: 7px; font-size: 0.66rem; font-weight: 700;
            background: var(--accent-soft, rgba(56,189,248,0.16)); color: var(--accent, #38BDF8);
            border: none; cursor: pointer; flex-shrink: 0;
        }
        .sqm-send-ic:active { transform: scale(0.94); }
        .sqm-custom-fav {
            padding: 7px 10px; border-radius: 10px; font-size: 0.72rem; font-weight: 700;
            background: rgba(251,191,36,0.14); color: #FBBF24; border: 1px solid rgba(251,191,36,0.35);
            cursor: pointer; white-space: nowrap; flex-shrink: 0;
        }
        .sqm-form { display: flex; gap: 6px; margin: 0; align-items: center; width: 100%; min-width: 0; flex-wrap: nowrap; }
        .sqm-form input {
            flex: 1 1 auto; min-width: 0; width: 0; padding: 8px 10px; border-radius: 10px;
            background: var(--input-bg, rgba(255,255,255,0.06)); border: 1px solid var(--border, rgba(255,255,255,0.12));
            color: var(--text, #fff); font-size: 0.8rem; outline: none;
        }
        .sqm-send-btn {
            padding: 8px 12px; border-radius: 10px; font-size: 0.76rem; font-weight: 700;
            background: var(--accent, #38BDF8); color: #fff; border: none; cursor: pointer; white-space: nowrap; flex-shrink: 0;
        }
        .sqm-empty { text-align: center; padding: 14px; font-size: 0.74rem; color: var(--text-3, #94a3b8); }
        @media (max-width: 560px) {
            .sqm-search, .sqm-form input { font-size: 16px !important; }
            .sqm-favs-strip { grid-template-columns: minmax(0, 1fr); }
            .sqm-list { max-height: 250px; }
            .sqm-custom-fav { padding: 8px 8px; font-size: 0.7rem; }
            .sqm-send-btn { padding: 8px 11px; font-size: 0.74rem; }
        }
        `;
        document.head.appendChild(st);
    }

    function mount(container, { storageKey = 'thrive_sqm_v1', onSend, onToast } = {}) {
        injectCSS();
        if (!container) return null;

        let state = { favIds: [...DEFAULT_FAVS], custom: [] };
        try {
            const raw = JSON.parse(localStorage.getItem(storageKey) || 'null');
            if (raw && typeof raw === 'object') {
                if (Array.isArray(raw.favIds)) state.favIds = raw.favIds;
                if (Array.isArray(raw.custom)) state.custom = raw.custom;
            }
        } catch {}

        let _cat = 'break'; // open straight on popular Break messages (or user clicks ★ Favs / All!)
        let _query = '';
        let _open = false;

        const save = () => { try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {} };
        const allItems = () => [...state.custom, ...MESSAGES];
        const isFav = id => state.favIds.includes(id);

        function toggleFav(id) {
            if (isFav(id)) {
                state.favIds = state.favIds.filter(x => x !== id);
                onToast?.('Removed from Favorites');
            } else {
                state.favIds = [id, ...state.favIds.filter(x => x !== id)];
                onToast?.('★ Added to Favorites!');
            }
            save();
            render();
        }

        function addCustomFav(text, em = '💬') {
            const clean = String(text || '').trim().slice(0, 120);
            if (!clean) return;
            const exist = allItems().find(x => x.text.toLowerCase() === clean.toLowerCase());
            if (exist) {
                if (!isFav(exist.id)) toggleFav(exist.id);
                else onToast?.('Already in Favorites ★');
                return;
            }
            const id = `cu_${Date.now()}`;
            state.custom.unshift({ id, cat: 'custom', em, text: clean });
            state.custom = state.custom.slice(0, 40);
            state.favIds = [id, ...state.favIds];
            save();
            onToast?.('★ Saved to Favorites!');
            render();
        }

        function filtered() {
            const q = _query.trim().toLowerCase();
            return allItems().filter(m => {
                const catOk = _cat === 'all' ? true : (_cat === 'fav' ? isFav(m.id) : m.cat === _cat);
                if (!catOk) return false;
                if (!q) return true;
                return m.text.toLowerCase().includes(q) || m.cat.toLowerCase().includes(q);
            });
        }

        function render() {
            const prevFocus = container.querySelector('.sqm-search') === document.activeElement;
            const prevVal = container.querySelector('.sqm-search')?.value;
            const selStart = prevFocus ? container.querySelector('.sqm-search').selectionStart : 0;

            const favItems = state.favIds.map(id => allItems().find(m => m.id === id)).filter(Boolean);
            const shownFavs = favItems.slice(0, 6);
            const list = filtered();

            const favStripHTML = shownFavs.length
                ? `<div class="sqm-favs-strip">${shownFavs.map(m =>
                    `<button type="button" class="sqm-fav-btn" data-sqmsend="${esc(m.id)}" title="${esc(m.text)}">${esc(m.em)}<span>${esc(m.text)}</span></button>`
                ).join('')}</div>`
                : `<div class="sqm-empty" style="padding:8px">Star any message below (☆) to pin it here for 1-tap send!</div>`;

            const browserHTML = _open ? `
                <div class="sqm-browser">
                    <input type="search" class="sqm-search" value="${esc(_query)}" placeholder="Search ${allItems().length}+ messages (break, water, sleep, focus)…" aria-label="Search messages">
                    <div class="sqm-cats">${CATEGORIES.map(c => {
                        const cnt = c.id === 'fav' ? favItems.length : (c.id === 'all' ? allItems().length : allItems().filter(x => x.cat === c.id).length);
                        return `<button type="button" class="sqm-cat ${_cat === c.id ? 'active' : ''}" data-sqmcat="${c.id}">${esc(c.label)} (${cnt})</button>`;
                    }).join('')}</div>
                    <div class="sqm-list">${list.length ? list.map(m => {
                        const fv = isFav(m.id);
                        return `<div class="sqm-row">
                            <button type="button" class="sqm-msg-send" data-sqmsend="${esc(m.id)}"><em>${esc(m.em)}</em><span>${esc(m.text)}</span></button>
                            <button type="button" class="sqm-star ${fv ? 'fav' : ''}" data-sqmfav="${esc(m.id)}" title="${fv ? 'Remove favorite' : 'Add to favorites'}" aria-label="Favorite">${fv ? '★' : '☆'}</button>
                            <button type="button" class="sqm-send-ic" data-sqmsend="${esc(m.id)}">Send</button>
                        </div>`;
                    }).join('') : `<div class="sqm-empty">No messages match. Try another word or star your own below!</div>`}</div>
                </div>` : '';

            container.innerHTML = `
                <div class="sqm-wrap">
                    <div class="sqm-head-bar">
                        <span class="sqm-count">★ ${favItems.length} Favs · ${allItems().length} Messages</span>
                        <button type="button" class="sqm-toggle-btn ${_open ? 'open' : ''}" data-sqmtog="1">${_open ? 'Hide Library ▴' : `Browse ${allItems().length}+ ▾`}</button>
                    </div>
                    ${favStripHTML}
                    ${browserHTML}
                    <form class="sqm-form" data-sqmform="1">
                        <input type="text" class="sqm-custom-inp" placeholder="Write a message or break note…" maxlength="120" required>
                        <button type="button" class="sqm-custom-fav" data-sqmaddfav="1" title="Save custom message to Favorites">★ Fav</button>
                        <button type="submit" class="sqm-send-btn">Send</button>
                    </form>
                </div>`;

            container.querySelector('[data-sqmtog="1"]').onclick = () => { _open = !_open; render(); };
            container.querySelectorAll('[data-sqmcat]').forEach(b => b.onclick = () => { _cat = b.dataset.sqmcat; render(); });
            container.querySelectorAll('[data-sqmfav]').forEach(b => b.onclick = e => { e.stopPropagation(); toggleFav(b.dataset.sqmfav); });
            container.querySelectorAll('[data-sqmsend]').forEach(b => b.onclick = () => {
                const it = allItems().find(x => x.id === b.dataset.sqmsend);
                if (it && onSend) onSend(it.em || '💬', it.text);
            });
            const sInp = container.querySelector('.sqm-search');
            if (sInp) {
                sInp.oninput = () => { _query = sInp.value; render(); };
                if (prevFocus && prevVal !== undefined) {
                    sInp.focus();
                    try { sInp.setSelectionRange(selStart, selStart); } catch {}
                }
            }
            const cInp = container.querySelector('.sqm-custom-inp');
            container.querySelector('[data-sqmaddfav="1"]').onclick = () => {
                if (cInp.value.trim()) { addCustomFav(cInp.value.trim(), '💬'); }
                else { cInp.focus(); onToast?.('Type a message first to save as ★ Fav'); }
            };
            container.querySelector('[data-sqmform="1"]').onsubmit = e => {
                e.preventDefault();
                const txt = cInp.value.trim();
                if (!txt) return;
                cInp.value = '';
                if (onSend) onSend('💬', txt);
            };
        }

        render();
        return { render, count: () => allItems().length };
    }

    window.SquadMessages = { mount, MESSAGES, CATEGORIES, count: MESSAGES.length };
})();
