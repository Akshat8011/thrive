/* =====================================================================
   THRIVE DESK STUDIO — Flagship Tablet OS Engine (js/tablet.js)
   Samsung Galaxy Tab A 10.1 (2019) • 16:10 Landscape • Offline-First
   8 Themes • 4 Card Materials • Wallpaper • Weather • Command Palette
   ===================================================================== */

const ThriveDesk = (() => {
    const PREF_KEY = 'thrive_desk_studio_prefs_v2';
    const WALL_KEY = 'thrive_desk_wallpaper_v1';
    const NOTES_KEY = 'thrive_desk_notes_v1';
    const HABITS_KEY = 'thrive_desk_habits_v1';
    const QUOTES_KEY = 'thrive_desk_quotes_v1';
    const PRESETS_KEY = 'thrive_desk_custom_presets_v1';
    const DOCK_KEY = 'thrive_desk_dock_v1';
    const WEATHER_KEY = 'thrive_desk_weather_v1';
    const VAULT_LS_KEY = 'thrive_desk_vault_mirror_v1';
    const VAULT_IDB_KEY = 'desk_studio_vault_v1';
    const WALL_IDB_KEY = 'desk_wallpaper_blob_v1';
    const SYNC_ID_KEY = 'thrive_desk_sync_id_v1';

    /* ===== CATALOGS ===== */
    const BASE_THEMES = [
        { id: 'aurora',   name: 'Aurora Dark',   bg: '#070911', accent: '#8B7CFF', accent2: '#FF8C66' },
        { id: 'oled',     name: 'OLED Midnight', bg: '#000000', accent: '#60A5FA', accent2: '#A78BFA' },
        { id: 'espresso', name: 'Warm Espresso', bg: '#0F0B08', accent: '#F0A352', accent2: '#E86F52' },
        { id: 'kyoto',    name: 'Kyoto Paper',   bg: '#F4F0E8', accent: '#C8553D', accent2: '#3A6EA5' },
        { id: 'nordic',   name: 'Nordic Pine',   bg: '#081210', accent: '#34D399', accent2: '#60A5FA' },
        { id: 'tokyo',    name: 'Tokyo Neon',    bg: '#0B0714', accent: '#F472B6', accent2: '#38BDF8' },
        { id: 'sand',     name: 'Desert Sand',   bg: '#ECE3D4', accent: '#B45309', accent2: '#0F766E' },
        { id: 'nothing',  name: 'Nothing Mono',  bg: '#0B0B0C', accent: '#FF2D2D', accent2: '#FFFFFF' }
    ];
    const THEMES = [...BASE_THEMES, ...(typeof TabletAddons !== 'undefined' ? TabletAddons.EXTRA_THEMES : [])];

    const ACCENTS = [
        { c: '#8B7CFF', c2: '#FF8C66' },
        { c: '#60A5FA', c2: '#22D3EE' },
        { c: '#34D399', c2: '#38BDF8' },
        { c: '#F59E0B', c2: '#FB7185' },
        { c: '#F472B6', c2: '#FBBF24' },
        { c: '#FF2D2D', c2: '#FF8C66' },
        { c: '#C8553D', c2: '#3A6EA5' },
        { c: '#2DD4BF', c2: '#6366F1' },
        { c: '#A3E635', c2: '#10B981' },
        { c: '#E879F9', c2: '#38BDF8' },
        { c: '#F97316', c2: '#EAB308' },
        { c: '#38BDF8', c2: '#818CF8' },
        { c: '#FB7185', c2: '#F43F5E' },
        { c: '#94A3B8', c2: '#F8FAFC' },
        { c: '#EBBCBA', c2: '#C4A7E7' },
        { c: '#7AA2F7', c2: '#34D399' },
        { c: '#D98A4E', c2: '#F2C18D' },
        { c: '#6D4AFF', c2: '#EC4899' }
    ];

    const STANDBY_STYLES = [
        { id: 'gradient',  label: 'Glow' },
        { id: 'analog',    label: 'Analog' },
        { id: 'rednight',  label: 'Red Night' },
        { id: 'minimal',   label: 'Minimal' },
        { id: 'editorial', label: 'Editorial' },
        { id: 'flip',      label: 'Flip' }
    ];

    const WIDGET_DEFS = [
        { id: 'clock',      title: 'Hero Clock',     emoji: '🕒', desc: 'Editorial, Flip, Analog or Mono clock with day progress', defaultSize: 'w' },
        { id: 'weather',    title: 'Weather',        emoji: '🌤️', desc: 'Live temperature & forecast for your city (cached offline)', defaultSize: 's' },
        { id: 'pomodoro',   title: 'Focus Timer',    emoji: '⏱️', desc: 'Quick Pomodoro ring with presets & start/pause',            defaultSize: 's' },
        { id: 'quote',      title: 'Editorial Quote',emoji: '✨', desc: 'Serif quote card with auto-rotate & pinned mantra',         defaultSize: 'w' },
        { id: 'todos',      title: 'Today’s Tasks',  emoji: '📋', desc: 'Quick checklist synced live with Thrive',                   defaultSize: 's' },
        { id: 'goals',      title: 'Goals Ring',     emoji: '🎯', desc: 'Daily goal completion ring & one-tap +1 logging',           defaultSize: 's' },
        { id: 'dock',       title: 'App Dock',       emoji: '🚀', desc: 'Customizable quick-launch links to your favorite sites',    defaultSize: 'w' },
        { id: 'soundboard', title: 'Soundscapes',    emoji: '🎧', desc: 'Layer offline rain, brown noise, ocean & fireplace',        defaultSize: 's' },
        { id: 'calendar',   title: 'Mini Calendar',  emoji: '📅', desc: 'Current month grid with event & holiday dots',              defaultSize: 's' },
        { id: 'progress',   title: 'Life Progress',  emoji: '📊', desc: 'Today, Week, Month & Year visual progress bars',            defaultSize: 's' },
        { id: 'agenda',     title: 'Reminders',      emoji: '🔔', desc: 'Upcoming reminders with inline check-off',                  defaultSize: 's' },
        { id: 'notes',      title: 'Sticky Notes',   emoji: '📝', desc: '3 color-coded instant autosaving scratchpads',              defaultSize: 's' },
        { id: 'milestones', title: 'Countdowns',     emoji: '⏳', desc: 'Days left to exams, launches & personal milestones',        defaultSize: 'w' },
        { id: 'games',      title: 'Mind Games',     emoji: '🧠', desc: 'Quick 1-tap launch into 5 brain-training games',            defaultSize: 's' },
        { id: 'habits',     title: 'Hydration',      emoji: '💧', desc: '8-glass water tracker & daily micro-habits',                defaultSize: 's' },
        { id: 'breath',     title: 'Box Breathing',  emoji: '🌬️', desc: '1-minute guided breathing orb for calm reset',              defaultSize: 's' },
        { id: 'finance',    title: 'Finance Pulse',  emoji: '💸', desc: 'Today & month spend with quick ₹ expense entry',            defaultSize: 's' },
        { id: 'stopwatch',  title: 'Timer & World',  emoji: '🌐', desc: 'Study stopwatch plus dual-timezone world clocks',           defaultSize: 's' },
        { id: 'timeblock',  title: 'Time Blocks',    emoji: '🧱', desc: 'Morning / Afternoon / Evening daily focus schedule',        defaultSize: 's' },
        { id: 'eisenhower', title: 'Priority Matrix',emoji: '🎛️', desc: '4-quadrant Do Now / Schedule / Quick / Later matrix',       defaultSize: 's' },
        { id: 'flashcards', title: 'Flashcards',     emoji: '🗂️', desc: 'Flip-to-reveal spaced revision deck with custom cards',     defaultSize: 's' },
        { id: 'calculator', title: 'Calculator',     emoji: '🧮', desc: 'Clean tactile desk calculator with expressions',            defaultSize: 's' },
        { id: 'energy',     title: 'Mood & Energy',  emoji: '⚡', desc: 'Daily energy check-in with 7-day visual sparkline',         defaultSize: 's' },
        { id: 'habitsgrid', title: 'Habit Streaks',  emoji: '🔥', desc: '7-day visual dot matrix for 4 custom daily habits',         defaultSize: 'w' },
        { id: 'scratchpad', title: 'Brain Dump',     emoji: '🗒️', desc: 'Focused scratchpad with live word count, copy & clear',     defaultSize: 'w' },
        { id: 'quickconvert',title:'Unit Converter', emoji: '📏', desc: 'Instant km/mi, °C/°F, kg/lb, m/ft, min/hr & ₹/$ converter', defaultSize: 's' },
        { id: 'dailywin',   title: '3 Daily Wins',   emoji: '🏆', desc: 'End-of-day gratitude & momentum anchor',                    defaultSize: 's' },
        { id: 'pacer',      title: 'Typing Sprint',  emoji: '⌨️', desc: '30-second WPM focus warmup with personal best',             defaultSize: 'w' },
        { id: 'weekplan',   title: 'Week Board',     emoji: '🗓️', desc: '7-day mini focus board highlighting today',                 defaultSize: 's' },
        { id: 'cheatsheet', title: 'Cheat Sheets',   emoji: '📌', desc: 'Quick reference cards (Shortcuts, EE Formulas, Rules)',     defaultSize: 's' },
        { id: 'rhythmgauge',title: 'Day Rhythm',     emoji: '🌅', desc: 'Wake-to-sleep timeline gauge with hours left today',        defaultSize: 's' },
        { id: 'capture',    title: 'Quick Inbox',    emoji: '📥', desc: 'Park distracting thoughts mid-focus & promote to tasks',    defaultSize: 's' },
        { id: 'pacing',     title: 'Sprint Pacer',   emoji: '📈', desc: 'Deadline pace calculator (units/day left)',                 defaultSize: 's' },
        { id: 'routines',   title: 'Rituals',        emoji: '🌓', desc: 'Smart AM / PM / Evening checklist synced to clock hour',    defaultSize: 's' },
        { id: 'metrics',     title: 'Daily Score',    emoji: '🏅', desc: 'Unified 0–100 productivity gauge across focus, tasks & water', defaultSize: 's' },
        { id: 'focuspulse',  title: 'Focus Pulse',    emoji: '📊', desc: '7-day logged deep-focus bar chart with avg & today total',    defaultSize: 's' },
        { id: 'affirmation', title: 'Affirmation',    emoji: '💬', desc: 'Tap-to-cycle calm focus mantra card with custom edit',        defaultSize: 's' },
        { id: 'studylinks',  title: 'Speed Links',    emoji: '⚡', desc: 'Compact 4-pill study bookmark launcher (1×1)',                defaultSize: 's' },
        { id: 'quickdecide', title: 'Quick Decide',   emoji: '🎲', desc: '1-tap Coin Flip, Dice (1–6) & Yes/No break decider',          defaultSize: 's' },
        { id: 'yeararc',     title: 'Timeline Arc',   emoji: '⏳', desc: 'Day, Week & Year progress bars with hours & days remaining',  defaultSize: 's' },
        { id: 'squad',       title: 'Squad Quota',    emoji: '🤝', desc: 'Live shared daily quota comparing Akshat & Utkarsh in real time', defaultSize: 's' }
    ];

    const SIZE_CYCLE = ['s', 'w', 'l', 't', 'f'];
    const SIZE_LABEL = { s: '1×1', w: '2×1', l: '2×2', t: '1×2', f: '4×1' };
    const TINT_CYCLE = ['default', 'accent', 'clear', 'oled', 'indigo', 'emerald', 'amber', 'rose', 'sky', 'violet'];

    const BUILTIN_PRESETS = [
        {
            id: 'signature', name: 'Signature', desc: 'Refined hero layout with breathing room',
            clockStyle: 'editorial',
            widgets: [
                { id: 'clock', size: 'w', tint: 'clear' }, { id: 'weather', size: 's' }, { id: 'pomodoro', size: 's', tint: 'accent' },
                { id: 'quote', size: 'w' }, { id: 'todos', size: 's' }, { id: 'goals', size: 's' },
                { id: 'dock', size: 'w' }, { id: 'soundboard', size: 's' }, { id: 'calendar', size: 's' }
            ]
        },
        {
            id: 'study', name: 'Deep Study', desc: 'Distraction-free focus & notes cockpit',
            clockStyle: 'editorial',
            widgets: [
                { id: 'clock', size: 'w', tint: 'clear' }, { id: 'pomodoro', size: 'w', tint: 'accent' },
                { id: 'goals', size: 's' }, { id: 'todos', size: 's' }, { id: 'soundboard', size: 's' }, { id: 'notes', size: 's' },
                { id: 'milestones', size: 'w' }, { id: 'progress', size: 's' }, { id: 'stopwatch', size: 's' }
            ]
        },
        {
            id: 'aesthetic', name: 'Minimalist', desc: 'Pure desk elegance — clock, weather & quote',
            clockStyle: 'editorial',
            widgets: [
                { id: 'clock', size: 'l', tint: 'clear' }, { id: 'weather', size: 's' }, { id: 'calendar', size: 's' },
                { id: 'quote', size: 'w' },
                { id: 'dock', size: 'w' }, { id: 'soundboard', size: 'w' }
            ]
        },
        {
            id: 'command', name: 'Full Command', desc: 'Everything at a glance on 10.1"',
            clockStyle: 'editorial',
            widgets: [
                { id: 'clock', size: 'w' }, { id: 'pomodoro', size: 's' }, { id: 'weather', size: 's' },
                { id: 'todos', size: 's' }, { id: 'goals', size: 's' }, { id: 'calendar', size: 's' }, { id: 'soundboard', size: 's' },
                { id: 'agenda', size: 's' }, { id: 'notes', size: 's' }, { id: 'milestones', size: 'w' },
                { id: 'games', size: 's' }, { id: 'habits', size: 's' }, { id: 'progress', size: 's' }, { id: 'finance', size: 's' }
            ]
        },
        {
            id: 'swiss', name: 'Swiss Analog', desc: 'Real analog centerpiece & crisp productivity',
            clockStyle: 'analog',
            widgets: [
                { id: 'clock', size: 'l', tint: 'clear' }, { id: 'weather', size: 's' }, { id: 'pomodoro', size: 's', tint: 'accent' },
                { id: 'timeblock', size: 's' }, { id: 'energy', size: 's' },
                { id: 'eisenhower', size: 'w' }, { id: 'flashcards', size: 's' }, { id: 'calculator', size: 's' }
            ]
        },
        {
            id: 'writer', name: 'Night Writer', desc: 'Calm notes, quote, soundscapes & breath',
            clockStyle: 'word',
            theme: 'espresso',
            widgets: [
                { id: 'clock', size: 'w', tint: 'clear' }, { id: 'quote', size: 'w' },
                { id: 'notes', size: 'l' }, { id: 'soundboard', size: 'w' }, { id: 'breath', size: 's' }, { id: 'habits', size: 's' }
            ]
        },
        {
            id: 'brainlab', name: 'Brain Lab', desc: 'Mind games, flashcards, focus & streaks',
            clockStyle: 'editorial',
            theme: 'linear',
            widgets: [
                { id: 'clock', size: 'w', tint: 'clear' }, { id: 'pomodoro', size: 's', tint: 'accent' }, { id: 'quickconvert', size: 's' },
                { id: 'games', size: 's' }, { id: 'flashcards', size: 's' }, { id: 'habitsgrid', size: 'w' },
                { id: 'scratchpad', size: 'w' }, { id: 'dailywin', size: 's' }, { id: 'energy', size: 's' }
            ]
        },
        {
            id: 'ceo', name: 'CEO Desk', desc: 'High-output command & execution layout',
            clockStyle: 'editorial',
            theme: 'moss',
            widgets: [
                { id: 'clock', size: 'w', tint: 'clear' }, { id: 'weather', size: 's' }, { id: 'finance', size: 's' },
                { id: 'habitsgrid', size: 'w' }, { id: 'eisenhower', size: 'w' },
                { id: 'dock', size: 'w' }, { id: 'dailywin', size: 's' }, { id: 'timeblock', size: 's' }
            ]
        },
        {
            id: 'exam', name: 'Exam Sprint', desc: 'GATE/exam prep: Pomodoro, cards, week & formulas',
            clockStyle: 'editorial',
            theme: 'graphite',
            widgets: [
                { id: 'clock', size: 'w', tint: 'clear' }, { id: 'pomodoro', size: 's', tint: 'accent' }, { id: 'rhythmgauge', size: 's' },
                { id: 'flashcards', size: 's' }, { id: 'cheatsheet', size: 's' }, { id: 'weekplan', size: 's' }, { id: 'calculator', size: 's' },
                { id: 'milestones', size: 'w' }, { id: 'soundboard', size: 's' }, { id: 'habitsgrid', size: 's' }
            ]
        },
        {
            id: 'athlete', name: 'Peak Energy', desc: 'Balanced health, rhythm, wins & clarity',
            clockStyle: 'editorial',
            theme: 'cream',
            widgets: [
                { id: 'clock', size: 'w', tint: 'clear' }, { id: 'rhythmgauge', size: 's' }, { id: 'weather', size: 's' },
                { id: 'habits', size: 's' }, { id: 'breath', size: 's' }, { id: 'energy', size: 's' }, { id: 'dailywin', size: 's' },
                { id: 'pacer', size: 'w' }, { id: 'quote', size: 'w' }
            ]
        },
        {
            id: 'executive', name: 'Executive Flow', desc: 'Scorecard, inbox capture, daily rituals & deep focus',
            clockStyle: 'editorial',
            theme: 'cobaltlab',
            widgets: [
                { id: 'clock', size: 'w', tint: 'clear' }, { id: 'metrics', size: 's', tint: 'accent' }, { id: 'pomodoro', size: 's' },
                { id: 'capture', size: 's' }, { id: 'routines', size: 's' }, { id: 'todos', size: 's' }, { id: 'pacing', size: 's' },
                { id: 'quote', size: 'w' }, { id: 'soundboard', size: 's' }, { id: 'calendar', size: 's' }
            ]
        },
        {
            id: 'scholar', name: 'Night Scholar', desc: 'Rosé Pine analog calm with pacer, inbox & study stack',
            clockStyle: 'analog',
            theme: 'rosepine',
            widgets: [
                { id: 'clock', size: 'l', tint: 'clear' }, { id: 'pomodoro', size: 's', tint: 'accent' }, { id: 'pacing', size: 's' },
                { id: 'capture', size: 's' }, { id: 'flashcards', size: 's' },
                { id: 'quote', size: 'w' }, { id: 'soundboard', size: 's' }, { id: 'rhythmgauge', size: 's' }
            ]
        }
    ];

    const DEFAULT_DOCK = [
        { emoji: '🤖', name: 'ChatGPT', url: 'https://chat.openai.com' },
        { emoji: '▶️', name: 'YouTube', url: 'https://youtube.com' },
        { emoji: '📝', name: 'Notion',  url: 'https://notion.so' },
        { emoji: '📧', name: 'Gmail',   url: 'https://mail.google.com' },
        { emoji: '🎵', name: 'Spotify', url: 'https://open.spotify.com' },
        { emoji: '📅', name: 'Calendar',url: 'https://calendar.google.com' }
    ];

    const FRUITS = [
        { id: 'apple',      name: 'Apple',      emoji: '🍎', stageTime: 15, stages: 5, color: '#EF4444' },
        { id: 'cherry',     name: 'Cherry',     emoji: '🍒', stageTime: 15, stages: 6, color: '#DC2626' },
        { id: 'orange',     name: 'Orange',     emoji: '🍊', stageTime: 20, stages: 6, color: '#F97316' },
        { id: 'strawberry', name: 'Strawberry', emoji: '🍓', stageTime: 20, stages: 7, color: '#F43F5E' },
        { id: 'watermelon', name: 'Watermelon', emoji: '🍉', stageTime: 25, stages: 8, color: '#10B981' },
        { id: 'peach',      name: 'Peach',      emoji: '🍑', stageTime: 30, stages: 7, color: '#FB923C' },
        { id: 'mango',      name: 'Mango',      emoji: '🥭', stageTime: 40, stages: 9, color: '#EAB308' }
    ];
    const STAGE_NAMES = ['Seed', 'Sprout', 'Seedling', 'Young Plant', 'Leafy Bush', 'Strong Tree', 'Blooming', 'Fruiting', 'Ripe Harvest!'];

    const BASE_QUOTES = [
        { text: 'Focus is a matter of deciding what things you are not going to do.', author: 'John Carmack', cat: 'Focus' },
        { text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', author: 'Will Durant', cat: 'Discipline' },
        { text: 'You have power over your mind — not outside events. Realize this, and you will find strength.', author: 'Marcus Aurelius', cat: 'Stoic' },
        { text: 'Simplicity is about subtracting the obvious and adding the meaningful.', author: 'John Maeda', cat: 'Wisdom' },
        { text: 'How we spend our days is, of course, how we spend our lives.', author: 'Annie Dillard', cat: 'Wisdom' },
        { text: 'It is not that we have a short time to live, but that we waste a lot of it.', author: 'Seneca', cat: 'Stoic' },
        { text: 'Small daily improvements over time lead to stunning results.', author: 'Robin Sharma', cat: 'Growth' },
        { text: 'Do what you can, with what you have, where you are.', author: 'Theodore Roosevelt', cat: 'Discipline' },
        { text: 'Deep work is rare, high value, and deeply satisfying.', author: 'Cal Newport', cat: 'Focus' },
        { text: 'The obstacle is the way.', author: 'Marcus Aurelius', cat: 'Stoic' },
        { text: 'A calm mind brings inner strength and self-confidence.', author: 'Dalai Lama', cat: 'Wisdom' },
        { text: 'First we make our habits, then our habits make us.', author: 'John Dryden', cat: 'Growth' },
        { text: 'Starve your distractions, feed your focus.', author: 'Daniel Goleman', cat: 'Focus' },
        { text: 'Luck is what happens when preparation meets opportunity.', author: 'Seneca', cat: 'Stoic' },
        { text: 'Don’t watch the clock; do what it does. Keep going.', author: 'Sam Levenson', cat: 'Discipline' },
        { text: 'It always seems impossible until it’s done.', author: 'Nelson Mandela', cat: 'Growth' },
        { text: 'The best time to plant a tree was 20 years ago. The second best time is now.', author: 'Chinese Proverb', cat: 'Wisdom' },
        { text: 'Silence is a source of great strength.', author: 'Lao Tzu', cat: 'Wisdom' },
        { text: 'Discipline is choosing between what you want now and what you want most.', author: 'Abraham Lincoln', cat: 'Discipline' },
        { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain', cat: 'Focus' },
        { text: 'Fall seven times, stand up eight.', author: 'Japanese Proverb', cat: 'Growth' },
        { text: 'No man is free who is not master of himself.', author: 'Epictetus', cat: 'Stoic' },
        { text: 'Clarity precedes mastery.', author: 'Robin Sharma', cat: 'Focus' },
        { text: 'One hour of intense study beats five hours of distracted scrolling.', author: 'Unknown', cat: 'Focus' },
        { text: 'Make each day your masterpiece.', author: 'John Wooden', cat: 'Discipline' },
        { text: 'Progress, not perfection.', author: 'Unknown', cat: 'Growth' },
        { text: 'He who has a why to live can bear almost any how.', author: 'Friedrich Nietzsche', cat: 'Stoic' },
        { text: 'What you do today can improve all your tomorrows.', author: 'Ralph Marston', cat: 'Growth' },
        { text: 'Action cures fear; momentum cures doubt.', author: 'Unknown', cat: 'Discipline' },
        { text: 'Your future self is watching you right now through memories.', author: 'Aubrey de Grey', cat: 'Wisdom' }
    ];

    const SOUNDS = [
        { id: 'rain',     name: 'Rain',        emoji: '🌧️' },
        { id: 'brown',    name: 'Brown Noise', emoji: '🟤' },
        { id: 'pink',     name: 'Pink Noise',  emoji: '🌸' },
        { id: 'ocean',    name: 'Ocean Waves', emoji: '🌊' },
        { id: 'wind',     name: 'Soft Wind',   emoji: '🍃' },
        { id: 'fire',     name: 'Fireplace',   emoji: '🔥' },
        { id: 'crickets', name: 'Night Calm',  emoji: '🌙' },
        { id: 'zen',      name: 'Zen Drone',   emoji: '🧘' },
        { id: 'white',    name: 'White Noise', emoji: '⚪' },
        { id: 'lofi',     name: 'Warm Pad',    emoji: '🎹' }
    ];

    const SOUND_MIX_PRESETS = [
        { name: '🌧️ Storm Study', mix: { rain: 0.7, brown: 0.4 } },
        { name: '🔥 Cozy Library', mix: { fire: 0.6, rain: 0.35, brown: 0.25 } },
        { name: '🌊 Deep Zen',     mix: { ocean: 0.6, zen: 0.35 } },
        { name: '🌙 Late Night',   mix: { crickets: 0.5, wind: 0.35 } }
    ];

    /* ===== STATE ===== */
    let _prefs = loadPrefs();
    let _customPresets = loadJSON(PRESETS_KEY, []);
    let _dockLinks = loadJSON(DOCK_KEY, DEFAULT_DOCK);
    let _notes = loadJSON(NOTES_KEY, { active: 0, tabs: [
        { color: '#F59E0B', text: '' },
        { color: '#38BDF8', text: '' },
        { color: '#2DD4A0', text: '' }
    ]});
    let _habits = loadHabits();
    let _quoteState = loadJSON(QUOTES_KEY, { custom: [], favs: [], pinned: null });
    let _weather = loadJSON(WEATHER_KEY, null);

    let _activeView = 'desk';
    let _editMode = false;
    let _swapIdx = null;
    let _editHistory = [];
    let _colorPopIdx = null;
    let _standbyOpen = false;
    let _standbyDim = false;
    let _wakeLock = null;
    let _focusZen = false;

    const _now = new Date();
    let _calYear = _now.getFullYear();
    let _calMonth = _now.getMonth();
    let _calSelected = todayLocal();
    let _plannerGoalTier = 'all';
    let _qCat = 'All';
    let _qIndex = 0;
    let _qAutoTimer = null;
    let _qSearch = '';
    let _themeFilter = 'all';
    let _scoreCache = { focusPct: 0, taskPct: 0, waterPct: 0, gamesDone: 0 };

    let _pomo = {
        mode: 'focus', focusMin: 25, totalSec: 25 * 60, remaining: 25 * 60,
        running: false, interval: null, session: 1, sessionsToday: 0,
        minsToday: 0, streak: 0, fruitId: 'apple', fruitProgressMin: 0, collection: {},
        todayLog: [], segPlan: null, segIdx: 0, afterBreakNextSeg: false
    };

    let _breathRunning = false, _breathTimer = null;
    let _swRunning = false, _swElapsedMs = 0, _swStartTs = 0, _swTimer = null;

    // Web Audio Ambient Engine
    let _audioCtx = null, _masterGain = null, _masterVol = 0.65, _muted = false;
    let _activeChannels = {};

    /* ===== HELPERS & TRIPLE-VAULT PERSISTENCE ===== */
    let _vaultTimer = null;
    let _vaultReady = false;
    function getSyncId() {
        const raw = (localStorage.getItem(SYNC_ID_KEY) || 'default').trim();
        return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'default';
    }
    function setVaultStatus(title, sub) {
        const l = document.getElementById('vault-status-lbl');
        const s = document.getElementById('vault-status-sub');
        if (l && title) l.textContent = title;
        if (s && sub) s.textContent = sub;
    }
    function normPomoMin(x) {
        if (!x) return 0;
        if (typeof x.durationMin === 'number' && x.durationMin > 0) return x.durationMin;
        const d = Number(x.duration || 0);
        if (!d) return 0;
        return d > 180 ? Math.round(d / 60) : d;
    }
    function pomoKey(x) {
        if (!x || typeof x !== 'object') return '';
        return String(x.id || `${x.date}_${normPomoMin(x)}_${Math.round((x.completedAt || 0) / 5000)}`);
    }
    const DEL_POMO_KEY = 'thrive_desk_deleted_pomo_v1';
    function getDeletedPomoIds() {
        const arr = loadJSON(DEL_POMO_KEY, []);
        return Array.isArray(arr) ? arr.slice(-300) : [];
    }
    function saveDeletedPomoIds(ids) {
        const clean = Array.from(new Set((ids || []).map(x => String(x || '').trim()).filter(Boolean))).slice(-300);
        try { localStorage.setItem(DEL_POMO_KEY, JSON.stringify(clean)); } catch {}
        return clean;
    }
    function mergePomoLists(a, b) {
        const delSet = new Set(getDeletedPomoIds());
        const map = new Map();
        const add = x => {
            if (!x || typeof x !== 'object') return;
            const k = pomoKey(x);
            if (!k || delSet.has(k)) return;
            const prev = map.get(k);
            if (!prev) {
                map.set(k, { ...x, durationMin: normPomoMin(x) });
            } else {
                const xFinal = !x.partial && prev.partial;
                const xLonger = (Number(x.duration || 0) > Number(prev.duration || 0)) || (normPomoMin(x) > normPomoMin(prev));
                const xNewer = (x.completedAt || 0) >= (prev.completedAt || 0) && !prev.partial === !x.partial;
                if (xFinal || (x.partial === prev.partial && xLonger) || (!prev.partial && !x.partial && xNewer) || (prev.partial && x.partial && xNewer)) {
                    map.set(k, { ...x, durationMin: normPomoMin(x) });
                }
            }
        };
        (a || []).forEach(add);
        (b || []).forEach(add);
        return Array.from(map.values());
    }
    function mergePresetLists(a, b) {
        const map = new Map();
        (a || []).forEach(p => { if (p && (p.id || p.name)) map.set(String(p.id || p.name), p); });
        (b || []).forEach(p => { if (p && (p.id || p.name)) map.set(String(p.id || p.name), p); });
        return Array.from(map.values());
    }
    function collectKV() {
        const kv = {};
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (!k || !k.startsWith('thrive_desk_')) continue;
            if (k === WALL_KEY || k === WEATHER_KEY || k === VAULT_LS_KEY || k === SYNC_ID_KEY) continue;
            kv[k] = localStorage.getItem(k);
        }
        return kv;
    }
    function loadJSON(key, fallback) {
        try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; }
    }
    function saveJSON(key, val) {
        const raw = JSON.stringify(val);
        try {
            localStorage.setItem(key, raw);
        } catch (err) {
            // If localStorage is full (e.g. legacy wallpaper blob), evict wallpaper & retry once!
            try {
                if (localStorage.getItem(WALL_KEY)) {
                    const wp = localStorage.getItem(WALL_KEY);
                    dbPut('appState', { key: WALL_IDB_KEY, value: wp }).catch(() => {});
                    localStorage.removeItem(WALL_KEY);
                    localStorage.setItem(key, raw);
                } else {
                    toast('Storage nearly full — open Studio → Full Desk Backup');
                }
            } catch {
                toast('Could not save locally — please export backup');
            }
        }
        if (_vaultReady && key.startsWith('thrive_desk_') && key !== VAULT_LS_KEY && key !== WEATHER_KEY && key !== WALL_KEY) {
            if (key !== PREF_KEY) {
                try { localStorage.setItem('thrive_desk_kv_ts', String(Date.now())); } catch {}
            }
            scheduleVaultSync();
        }
    }
    async function buildVaultPayload() {
        let idbPomo = [];
        try { idbPomo = await dbGetAll('pomodoro'); } catch {}
        const lsMirror = loadJSON(VAULT_LS_KEY, null);
        const mergedPomo = mergePomoLists(mergePomoLists(lsMirror?.pomodoro, idbPomo), _pomo.todayLog);
        let gardenProgress = null, gardenCollection = null;
        try { gardenProgress = await dbGet('focusGarden', 'today_progress'); } catch {}
        try { gardenCollection = (await dbGet('focusGarden', 'collection'))?.fruits || _pomo.collection || {}; } catch { gardenCollection = _pomo.collection || {}; }
        return {
            prefs: _prefs,
            customPresets: _customPresets,
            pomodoro: mergedPomo,
            deletedPomoIds: getDeletedPomoIds(),
            kv: collectKV(),
            kvUpdatedAt: parseInt(localStorage.getItem('thrive_desk_kv_ts') || String(Date.now()), 10),
            gardenProgress: gardenProgress || { id: 'today_progress', date: todayLocal(), fruitId: _pomo.fruitId, minutes: _pomo.fruitProgressMin },
            gardenCollection,
            updatedAt: Date.now()
        };
    }
    async function persistLocalVault(payload) {
        try {
            // Keep localStorage mirror ultra-compact (no duplicate wallpaper)
            const compact = {
                prefs: payload.prefs,
                customPresets: payload.customPresets,
                pomodoro: payload.pomodoro,
                deletedPomoIds: payload.deletedPomoIds || getDeletedPomoIds(),
                gardenProgress: payload.gardenProgress,
                gardenCollection: payload.gardenCollection,
                updatedAt: payload.updatedAt
            };
            localStorage.setItem(VAULT_LS_KEY, JSON.stringify(compact));
        } catch {}
        try {
            await dbPut('appState', { key: VAULT_IDB_KEY, value: payload });
        } catch {}
    }
    async function pushServerVault(payload, keepalive = false) {
        try {
            const res = await fetch('/api/desk_vault', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: getSyncId(), data: payload }),
                keepalive,
                cache: 'no-store'
            });
            if (res.ok) {
                const j = await res.json();
                const where = j.storage === 'cloud' ? 'Cloud + Local + DB' : 'Server DB + Local + DB';
                setVaultStatus(`✓ Vault Protected`, `Synced (${where}) • ${(j.data?.pomodoro || []).length} focus sessions protected.`);
                return j.data || null;
            }
        } catch {}
        return null;
    }
    async function flushVault(keepalive = false) {
        if (!_vaultReady) return;
        const payload = await buildVaultPayload();
        await persistLocalVault(payload);
        if (navigator.onLine) await pushServerVault(payload, keepalive);
    }
    function scheduleVaultSync() {
        if (!_vaultReady) return;
        if (_vaultTimer) clearTimeout(_vaultTimer);
        _vaultTimer = setTimeout(() => { flushVault(false); }, 1800);
    }
    async function applyRecoveredVault(v, allowUiRefresh = true) {
        if (!v || typeof v !== 'object') return false;
        let changed = false;

        // 1. Recover newest prefs (never clobber newer local customizations!)
        if (v.prefs && typeof v.prefs === 'object') {
            const remoteTs = parseInt(v.prefs._updatedAt || 0, 10);
            const localTs = parseInt(_prefs._updatedAt || 0, 10);
            const localEmpty = !localStorage.getItem(PREF_KEY);
            if (localEmpty || remoteTs > localTs) {
                _prefs = { ..._prefs, ...v.prefs };
                try { localStorage.setItem(PREF_KEY, JSON.stringify(_prefs)); } catch {}
                changed = true;
            }
        }

        // 2. Non-destructive UNION merge for custom presets
        if (Array.isArray(v.customPresets) && v.customPresets.length) {
            const merged = mergePresetLists(_customPresets, v.customPresets);
            if (merged.length !== _customPresets.length) {
                _customPresets = merged;
                try { localStorage.setItem(PRESETS_KEY, JSON.stringify(_customPresets)); } catch {}
                changed = true;
            }
        }

        // 3. Restore kv keys (notes, quotes, habits, addon widgets) if missing or newer
        if (v.kv && typeof v.kv === 'object') {
            const localKvTs = parseInt(localStorage.getItem('thrive_desk_kv_ts') || '0', 10);
            const remoteKvTs = parseInt(v.kvUpdatedAt || 0, 10);
            Object.entries(v.kv).forEach(([k, val]) => {
                if (!k.startsWith('thrive_desk_') || val === null || val === undefined) return;
                if (k === WALL_KEY || k === WEATHER_KEY || k === VAULT_LS_KEY || k === SYNC_ID_KEY) return;
                if (!localStorage.getItem(k) || remoteKvTs > localKvTs) {
                    try { localStorage.setItem(k, val); changed = true; } catch {}
                }
            });
            if (remoteKvTs > localKvTs) {
                try { localStorage.setItem('thrive_desk_kv_ts', String(remoteKvTs)); } catch {}
            }
            _quoteState = loadJSON(QUOTES_KEY, _quoteState);
            _habits = loadHabits();
            _dockLinks = loadJSON(DOCK_KEY, _dockLinks);
        }

        // 4. Merge deleted tombstones + non-destructive UNION merge for remaining Pomodoro sessions
        if (Array.isArray(v.deletedPomoIds) && v.deletedPomoIds.length) {
            saveDeletedPomoIds([...getDeletedPomoIds(), ...v.deletedPomoIds]);
        }
        const delSet = new Set(getDeletedPomoIds());
        let idbPomo = [];
        try { idbPomo = await dbGetAll('pomodoro'); } catch {}
        for (const p of idbPomo) {
            const pk = pomoKey(p);
            if (pk && delSet.has(pk)) { try { await dbRemove('pomodoro', p.id || pk); } catch {} }
        }
        const mergedPomo = mergePomoLists(idbPomo, v.pomodoro);
        if (mergedPomo.length > idbPomo.filter(p => !delSet.has(pomoKey(p))).length) {
            try { await ThriveDB.putBatch('pomodoro', mergedPomo); } catch {
                for (const p of mergedPomo) { try { await dbPut('pomodoro', p); } catch {} }
            }
            changed = true;
        }

        // 5. Merge Focus Garden collection (max per fruit) & progress
        if (v.gardenCollection && typeof v.gardenCollection === 'object') {
            const mergedCol = { ...(_pomo.collection || {}) };
            let colChanged = false;
            Object.entries(v.gardenCollection).forEach(([fid, cnt]) => {
                const n = Math.max(mergedCol[fid] || 0, parseInt(cnt || 0, 10));
                if (n !== (mergedCol[fid] || 0)) { mergedCol[fid] = n; colChanged = true; }
            });
            if (colChanged) {
                _pomo.collection = mergedCol;
                try { await dbPut('focusGarden', { id: 'collection', fruits: mergedCol }); } catch {}
                changed = true;
            }
        }
        if (v.gardenProgress && v.gardenProgress.date === todayLocal()) {
            if ((v.gardenProgress.minutes || 0) > (_pomo.fruitProgressMin || 0)) {
                _pomo.fruitProgressMin = v.gardenProgress.minutes;
                _pomo.fruitId = v.gardenProgress.fruitId || _pomo.fruitId;
                try { await dbPut('focusGarden', v.gardenProgress); } catch {}
                changed = true;
            }
        }

        if (changed && allowUiRefresh) {
            applyPreferences();
            renderStudioThemes();
            renderStudioAccents();
            renderPresetChips();
            renderStudioPresets();
            renderWidgetGrid();
            updateQuoteDisplays();
        }
        return changed;
    }
    async function reconcileVaultOnBoot() {
        // Ask Android Chrome / Samsung Internet never to evict our storage!
        try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch {}
        // Local recovery FIRST (offline-instant!)
        const lsMirror = loadJSON(VAULT_LS_KEY, null);
        let idbMirror = null;
        try { idbMirror = (await dbGet('appState', VAULT_IDB_KEY))?.value || null; } catch {}
        if (lsMirror) await applyRecoveredVault(lsMirror, true);
        if (idbMirror) await applyRecoveredVault(idbMirror, true);

        _vaultReady = true;
        await loadPomodoroStats();
        const localPayload = await buildVaultPayload();
        await persistLocalVault(localPayload);
        setVaultStatus('✓ Vault Protected', `Local + IndexedDB mirror ready • ${localPayload.pomodoro.length} sessions protected.`);

        // Background server vault pull + merge (never blocks paint!)
        if (navigator.onLine) {
            try {
                const res = await fetch(`/api/desk_vault/${encodeURIComponent(getSyncId())}?_=${Date.now()}`, { cache: 'no-store' });
                if (res.ok) {
                    const j = await res.json();
                    if (j && j.data && Object.keys(j.data).length) {
                        const updated = await applyRecoveredVault(j.data, true);
                        if (updated) await loadPomodoroStats();
                    }
                    const latest = await buildVaultPayload();
                    await persistLocalVault(latest);
                    await pushServerVault(latest, false);
                }
            } catch {}
        }
    }
    function todayLocal() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    function esc(str) {
        return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    }
    function hexAlpha(hex, alpha) {
        const h = hex.replace('#', '');
        return `rgba(${parseInt(h.slice(0,2),16)}, ${parseInt(h.slice(2,4),16)}, ${parseInt(h.slice(4,6),16)}, ${alpha})`;
    }

    function loadPrefs() {
        const def = {
            theme: 'aurora', accent: null, accent2: null,
            backdrop: 'mesh', fontPack: 'editorial',
            cardStyle: 'glass', cardAlpha: 72, blurPx: 16,
            radius: 22, density: 'balanced',
            wallDim: 48, wallBlur: 0, wallGray: 0,
            uiSat: 100, uiCon: 100, uiBri: 100, uiSepia: 0, uiHue: 0,
            railPos: 'left', railStyle: 'pill', headerStyle: 'full',
            hideScroll: false, noLift: false, customCss: '',
            clockStyle: 'editorial', analogSkin: 'swiss', analogHands: 'auto', secStyle: 'badge',
            clockTint: '', clockWeight: 'normal', clockSep: ':', clockFrame: 'none',
            clockScale: 100, leadZero: true, smoothSweep: false, blinkColon: true,
            analogNums: true, analogTicks: true, analogDate: true,
            showGreeting: true, showDayBar: true, showWeekNum: false, showAmpm: true,
            showDualTz: false, showClockSun: false, alarmTime: '', alarmEnabled: false,
            standbyStyle: 'gradient',
            use24h: false, showSeconds: true, lowFx: false,
            wakeLock: true, drift: true, fontScale: 1,
            dimmer: 0, warm: 0, owner: '', city: 'New Delhi',
            topProgressBar: true, hourlyChime: false, eyeCare: false, waterNudge: false,
            eyeInt: 20, waterInt: 60, nightHour: 21, nightTheme: 'espresso',
            autoNight: false, uiSound: false, confetti: true,
            autoBreak: false, autoFocus: false, muteBreak: false, dynamicIsland: true,
            tabTitleTimer: true, customMantra: '',
            gridGap: 15, borderW: 'norm', shadowD: 'soft', whead: 'full', motion: 'snappy', haptics: true,
            dateFmt: 'full', clockAlign: 'left', lockedQuoteCat: '',
            showMit: false, mitText: '', mitDone: false, strictFocus: false,
            dailyQuotaMin: 240, shortBreakMin: 5, longBreakMin: 15, longEvery: 4,
            wakeHr: 6, sleepHr: 23, focusSound: 'off', chimeTone: 'chime',
            focusDialStyle: 'ring', focusFont: 'mono', focusAtmo: 'theme', focusFrame: 'open',
            focusAccent: '', focusScale: 100,
            focusShowEta: true, focusShowRounds: true, focusShowClock: true, focusShowIntent: true,
            focusShowPresets: true, focusShowQuote: true, focusCountUp: false, focusDrain: false,
            focusShowPct: false, focusHalfChime: false, focusShowTools: true, focusShowBbar: true,
            presetColor: '', gridCols: 'auto',
            globalTextColor: '', globalTitleColor: '', globalBorderColor: '', cardPad: 'normal',
            presetId: 'signature',
            widgets: BUILTIN_PRESETS[0].widgets.map(w => ({ ...w }))
        };
        // Also restore if user ever had legacy v1 prefs under older keys
        const legacyV1 = (() => {
            try {
                return JSON.parse(localStorage.getItem('thrive_desk_prefs_v1') || localStorage.getItem('thrive_desk_studio_prefs_v1') || 'null');
            } catch { return null; }
        })();
        try {
            const raw = localStorage.getItem(PREF_KEY);
            const saved = raw ? JSON.parse(raw) : (legacyV1 || {});
            return { ...def, ...saved, widgets: Array.isArray(saved.widgets) ? saved.widgets : def.widgets };
        } catch { return def; }
    }
    function savePrefs() {
        _prefs._updatedAt = Date.now();
        saveJSON(PREF_KEY, _prefs);
    }

    function loadHabits() {
        const today = todayLocal();
        const saved = loadJSON(HABITS_KEY, null);
        if (saved && saved.date === today) return saved;
        return { date: today, water: 0, stretch: false, read: false, walk: false };
    }
    function saveHabits() { saveJSON(HABITS_KEY, _habits); }

    function toast(msg) {
        const wrap = document.getElementById('desk-toasts');
        if (!wrap) return;
        const el = document.createElement('div');
        el.className = 'desk-toast';
        el.textContent = msg;
        wrap.appendChild(el);
        setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity 0.25s'; setTimeout(() => el.remove(), 260); }, 2300);
    }

    async function dbGetAll(store) { try { return typeof ThriveDB !== 'undefined' ? await ThriveDB.getAll(store) : []; } catch { return []; } }
    async function dbPut(store, item) { try { return typeof ThriveDB !== 'undefined' ? await ThriveDB.put(store, item) : item; } catch { return item; } }
    async function dbGet(store, key) { try { return typeof ThriveDB !== 'undefined' ? await ThriveDB.get(store, key) : null; } catch { return null; } }
    async function dbRemove(store, key) { try { if (typeof ThriveDB !== 'undefined') await ThriveDB.remove(store, key); } catch {} }

    function daysUntil(dateStr) {
        const t = new Date(); t.setHours(0, 0, 0, 0);
        const target = new Date(dateStr + 'T00:00:00'); target.setHours(0, 0, 0, 0);
        return Math.ceil((target - t) / 86400000);
    }

    function getGreeting() {
        if (_prefs.customMantra && _prefs.customMantra.trim()) return _prefs.customMantra.trim();
        const h = new Date().getHours();
        const base = h < 5 ? 'Quiet Hours' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 21 ? 'Good evening' : 'Late night focus';
        return _prefs.owner ? `${base}, ${_prefs.owner}` : base;
    }

    /* ===== APPEARANCE & WALLPAPER ===== */
    /* ===== REAL 3D MECHANICAL SPLIT-FLAP HELPERS ===== */
    function buildSplitFlapUnit(id, val, extraClass = '', ampmHtml = '') {
        const v = String(val);
        return `
            <div class="sf-card ${extraClass}" id="${id}" data-val="${esc(v)}" data-seq="0" aria-label="${esc(v)}">
                <div class="sf-half sf-top"><span>${esc(v)}</span></div>
                <div class="sf-half sf-bottom"><span>${esc(v)}</span></div>
                <div class="sf-half sf-flip-top"><span>${esc(v)}</span></div>
                <div class="sf-half sf-flip-bottom"><span>${esc(v)}</span></div>
                <div class="sf-hinge" aria-hidden="true"></div>
                ${ampmHtml}
            </div>`;
    }
    function flipSplitFlap(id, nextVal, forceInstant = false) {
        const el = document.getElementById(id);
        if (!el) return;
        const next = String(nextVal);
        const cur = el.dataset.val;
        const topS = el.querySelector('.sf-top span');
        const botS = el.querySelector('.sf-bottom span');
        const fTopS = el.querySelector('.sf-flip-top span');
        const fBotS = el.querySelector('.sf-flip-bottom span');
        if (!topS || !botS || !fTopS || !fBotS) return;
        if (cur === next) return;
        if (forceInstant || !cur) {
            el.dataset.val = next;
            topS.textContent = next;
            botS.textContent = next;
            fTopS.textContent = next;
            fBotS.textContent = next;
            el.classList.remove('flipping');
            return;
        }
        const prev = cur;
        const seq = String((parseInt(el.dataset.seq || '0', 10) + 1) % 10000);
        el.dataset.seq = seq;
        el.dataset.val = next;
        // Prepare 4 faces: static top shows NEW, static bottom shows OLD,
        // flipping top drops OLD down to -90deg, flipping bottom drops NEW from +90deg to 0deg
        topS.textContent = next;
        botS.textContent = prev;
        fTopS.textContent = prev;
        fBotS.textContent = next;
        el.classList.remove('flipping');
        void el.offsetWidth; // trigger fresh GPU animation restart
        el.classList.add('flipping');
        setTimeout(() => {
            if (el.dataset.seq !== seq) return;
            botS.textContent = next;
            fTopS.textContent = next;
            el.classList.remove('flipping');
        }, 620);
    }

    function applyPreferences() {
        const root = document.documentElement;
        root.setAttribute('data-desk-theme', _prefs.theme);
        root.setAttribute('data-card-style', _prefs.cardStyle || 'glass');
        root.setAttribute('data-backdrop', _prefs.backdrop || 'mesh');
        root.setAttribute('data-density', _prefs.density || 'balanced');
        root.setAttribute('data-rail-pos', _prefs.railPos || 'left');
        root.setAttribute('data-rail-style', _prefs.railStyle || 'pill');
        root.setAttribute('data-header-style', _prefs.headerStyle || 'full');

        if (_prefs.accent) {
            root.style.setProperty('--accent', _prefs.accent);
            root.style.setProperty('--accent-soft', hexAlpha(_prefs.accent, 0.17));
        } else {
            root.style.removeProperty('--accent');
            root.style.removeProperty('--accent-soft');
        }
        if (_prefs.accent2) root.style.setProperty('--accent-2', _prefs.accent2);
        else root.style.removeProperty('--accent-2');

        if (typeof TabletAddons !== 'undefined') {
            const fp = TabletAddons.FONT_PACKS.find(f => f.id === _prefs.fontPack) || TabletAddons.FONT_PACKS[0];
            root.style.setProperty('--font-display', fp.display);
            root.style.setProperty('--font-body', fp.body);
            root.style.setProperty('--font-serif', fp.serif);
        }

        root.style.setProperty('--font-scale', _prefs.fontScale || 1);
        root.style.setProperty('--card-alpha', ((_prefs.cardAlpha ?? 72) / 100).toFixed(2));
        root.style.setProperty('--blur-px', `${_prefs.blurPx ?? 16}px`);
        root.style.setProperty('--card-radius', `${_prefs.radius ?? 22}px`);
        root.style.setProperty('--grid-gap', `${_prefs.gridGap ?? 15}px`);
        root.setAttribute('data-border-w', _prefs.borderW || 'norm');
        root.setAttribute('data-shadow-d', _prefs.shadowD || 'soft');
        root.setAttribute('data-whead', _prefs.whead || 'full');
        root.setAttribute('data-motion', _prefs.motion || 'snappy');
        root.setAttribute('data-grid-cols', _prefs.gridCols || 'auto');
        if (_prefs.presetColor) root.style.setProperty('--preset-color', _prefs.presetColor);
        else root.style.removeProperty('--preset-color');
        root.setAttribute('data-card-pad', _prefs.cardPad || 'normal');
        if (_prefs.globalTextColor) {
            root.style.setProperty('--text', _prefs.globalTextColor);
            root.style.setProperty('--text-2', hexAlpha(_prefs.globalTextColor, 0.72));
            root.style.setProperty('--text-3', hexAlpha(_prefs.globalTextColor, 0.52));
        } else {
            root.style.removeProperty('--text');
            root.style.removeProperty('--text-2');
            root.style.removeProperty('--text-3');
        }
        if (_prefs.globalTitleColor) {
            root.setAttribute('data-custom-titles', '1');
            root.style.setProperty('--w-title-color', _prefs.globalTitleColor === 'accent' ? 'var(--accent)' : _prefs.globalTitleColor);
        } else {
            root.removeAttribute('data-custom-titles');
            root.style.removeProperty('--w-title-color');
        }
        if (_prefs.globalBorderColor) {
            root.setAttribute('data-custom-borders', '1');
            root.style.setProperty('--w-border-color', _prefs.globalBorderColor === 'accent' ? 'var(--accent)' : _prefs.globalBorderColor);
        } else {
            root.removeAttribute('data-custom-borders');
            root.style.removeProperty('--w-border-color');
        }
        root.setAttribute('data-clock-align', _prefs.clockAlign || 'left');
        root.setAttribute('data-clock-weight', _prefs.clockWeight || 'normal');
        root.setAttribute('data-clock-frame', _prefs.clockFrame || 'none');
        if (_prefs.clockTint) {
            root.setAttribute('data-clock-tinted', '1');
            root.style.setProperty('--clock-tint', _prefs.clockTint === 'accent' ? 'var(--accent)' : _prefs.clockTint);
        } else {
            root.removeAttribute('data-clock-tinted');
            root.style.removeProperty('--clock-tint');
        }
        root.style.setProperty('--clock-scale', ((_prefs.clockScale ?? 100) / 100).toFixed(2));
        root.style.setProperty('--wall-dim', ((_prefs.wallDim ?? 48) / 100).toFixed(2));
        // Apply full-screen shell filter ONLY when a user changes a grading slider from neutral
        const shell = document.getElementById('desk-shell');
        if (shell) {
            const sat = _prefs.uiSat ?? 100, con = _prefs.uiCon ?? 100, bri = _prefs.uiBri ?? 100,
                  sep = _prefs.uiSepia ?? 0, hue = _prefs.uiHue ?? 0;
            const isNeutral = sat === 100 && con === 100 && bri === 100 && sep === 0 && hue === 0;
            shell.style.filter = isNeutral ? '' : `saturate(${sat}%) contrast(${con}%) brightness(${bri}%) sepia(${sep}%) hue-rotate(${hue}deg)`;
        }
        // Apply wallpaper blur/gray inline only when non-zero
        const wpEl = document.getElementById('desk-wallpaper');
        if (wpEl) {
            const wb = _prefs.wallBlur ?? 0, wg = _prefs.wallGray ?? 0;
            wpEl.style.filter = (wb === 0 && wg === 0) ? '' : `blur(${wb}px) grayscale(${wg}%)`;
        }
        root.style.setProperty('--dim-opacity', (_prefs.dimmer || 0) / 100);
        root.style.setProperty('--warm-opacity', (_prefs.warm || 0) / 100);

        document.body.classList.toggle('low-fx', Boolean(_prefs.lowFx));
        document.body.classList.toggle('hide-scrollbars', Boolean(_prefs.hideScroll));
        document.body.classList.toggle('no-hover-lift', Boolean(_prefs.noLift));

        const cssEl = document.getElementById('studio-custom-style');
        if (cssEl) cssEl.textContent = _prefs.customCss || '';

        const bar = document.getElementById('top-micro-bar');
        if (bar) bar.classList.toggle('hidden', !_prefs.topProgressBar);

        const mit = document.getElementById('mit-banner');
        const mitInp = document.getElementById('mit-input');
        const mitBtn = document.getElementById('mit-done-btn');
        if (mit) mit.classList.toggle('hidden', !_prefs.showMit);
        if (mitInp) {
            if (document.activeElement !== mitInp) mitInp.value = _prefs.mitText || '';
            mitInp.classList.toggle('done', Boolean(_prefs.mitDone));
        }
        if (mitBtn) {
            mitBtn.textContent = _prefs.mitDone ? '✓' : '○';
            mitBtn.classList.toggle('done', Boolean(_prefs.mitDone));
        }

        const tObj = THEMES.find(t => t.id === _prefs.theme);
        const meta = document.getElementById('meta-theme-color');
        if (meta && tObj) meta.setAttribute('content', tObj.bg);

        const sb = document.getElementById('standby-overlay');
        if (sb) {
            sb.setAttribute('data-sb-style', _prefs.standbyStyle || 'gradient');
            const isAn = _prefs.standbyStyle === 'analog';
            const isFlip = _prefs.standbyStyle === 'flip';
            const sbAn = document.getElementById('sb-analog-box');
            const sbFlip = document.getElementById('sb-flip-box');
            const sbClk = document.getElementById('sb-clock');
            const sbSec = document.getElementById('sb-seconds');
            if (sbAn) {
                sbAn.classList.toggle('hidden', !isAn);
                if (isAn && typeof TabletAddons !== 'undefined') {
                    sbAn.innerHTML = TabletAddons.buildAnalogSVG(_prefs.analogSkin || 'swiss', _prefs, 'standby-analog-svg', 'sba');
                    TabletAddons.updateAnalogHands('sba', new Date(), _prefs.smoothSweep);
                }
            }
            if (sbFlip) {
                sbFlip.classList.toggle('hidden', !isFlip);
                if (isFlip) {
                    const fp = formatClockParts(new Date());
                    const showSec = _prefs.showSeconds !== false;
                    const ampmBadge = (!_prefs.use24h && _prefs.showAmpm !== false)
                        ? `<span class="sf-ampm" id="sbf-ampm">${fp.ampm}</span>`
                        : `<span class="sf-ampm hidden" id="sbf-ampm"></span>`;
                    sbFlip.innerHTML = `
                        ${buildSplitFlapUnit('sbf-hh', fp.hh, 'sf-lg', ampmBadge)}
                        <span class="sf-sep sf-sep-lg">:</span>
                        ${buildSplitFlapUnit('sbf-mm', fp.mm, 'sf-lg')}
                        ${showSec ? buildSplitFlapUnit('sbf-ss', fp.ss, 'sf-lg-sec') : ''}`;
                }
            }
            if (sbClk) sbClk.classList.toggle('hidden', isAn || isFlip);
            if (sbSec) sbSec.classList.toggle('hidden', isAn || isFlip);
        }
        const sbl = document.getElementById('sb-style-cycle');
        if (sbl) {
            const st = STANDBY_STYLES.find(s => s.id === _prefs.standbyStyle) || STANDBY_STYLES[0];
            sbl.textContent = `✦ Style: ${st.label}`;
        }
        applyWallpaper();
        updateDynamicIsland();
    }

    async function applyWallpaper() {
        const el = document.getElementById('desk-wallpaper');
        if (!el) return;
        let data = null;
        try { data = (await dbGet('appState', WALL_IDB_KEY))?.value || null; } catch {}
        // One-time silent migration from localStorage -> IndexedDB to prevent 5MB QuotaExceededError!
        const legacy = localStorage.getItem(WALL_KEY);
        if (legacy) {
            data = data || legacy;
            try { await dbPut('appState', { key: WALL_IDB_KEY, value: legacy }); localStorage.removeItem(WALL_KEY); } catch {}
        }
        if (data) {
            el.style.backgroundImage = `url("${data}")`;
            document.body.classList.add('has-wallpaper');
        } else {
            el.style.backgroundImage = '';
            document.body.classList.remove('has-wallpaper');
        }
    }

    function handleWallpaperUpload(file) {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
            const img = new Image();
            img.onload = async () => {
                // Resize for Tab A 10.1 memory & save directly in IndexedDB (keeps localStorage tiny & safe!)
                const maxW = 1440;
                const scale = Math.min(1, maxW / img.width);
                const c = document.createElement('canvas');
                c.width = Math.round(img.width * scale);
                c.height = Math.round(img.height * scale);
                c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                try {
                    const jpg = c.toDataURL('image/jpeg', 0.82);
                    await dbPut('appState', { key: WALL_IDB_KEY, value: jpg });
                    try { localStorage.removeItem(WALL_KEY); } catch {}
                    applyWallpaper();
                    toast('Wallpaper saved safely in DB 🖼️');
                } catch {
                    toast('Image too large — try a smaller photo');
                }
            };
            img.src = ev.target.result;
        };
        reader.readAsDataURL(file);
    }

    /* ===== LIVE WEATHER (Open-Meteo — Free, No Key Needed!) ===== */
    function weatherCodeMeta(code) {
        if (code === 0) return ['☀️', 'Clear Sky'];
        if (code <= 2) return ['🌤️', 'Partly Cloudy'];
        if (code === 3) return ['☁️', 'Overcast'];
        if (code <= 48) return ['🌫️', 'Misty'];
        if (code <= 57) return ['🌦️', 'Drizzle'];
        if (code <= 67) return ['🌧️', 'Rain'];
        if (code <= 77) return ['❄️', 'Snow'];
        if (code <= 82) return ['🌧️', 'Showers'];
        if (code >= 95) return ['⛈️', 'Thunderstorm'];
        return ['🌤️', 'Fair'];
    }

    async function fetchWeather(cityName, force = false) {
        const city = (cityName || _prefs.city || 'New Delhi').trim();
        if (!force && _weather && _weather.city?.toLowerCase() === city.toLowerCase() && (Date.now() - (_weather.ts || 0)) < 25 * 60 * 1000) {
            return _weather;
        }
        try {
            const gRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
            const gJson = await gRes.json();
            const loc = gJson.results?.[0];
            if (!loc) return _weather;
            const wRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto&forecast_days=1`);
            const wJson = await wRes.json();
            const cur = wJson.current || {};
            const day = wJson.daily || {};
            _weather = {
                city: loc.name,
                temp: Math.round(cur.temperature_2m ?? 0),
                feels: Math.round(cur.apparent_temperature ?? cur.temperature_2m ?? 0),
                humidity: Math.round(cur.relative_humidity_2m ?? 0),
                wind: Math.round(cur.wind_speed_10m ?? 0),
                code: cur.weather_code ?? 0,
                high: Math.round(day.temperature_2m_max?.[0] ?? cur.temperature_2m ?? 0),
                low: Math.round(day.temperature_2m_min?.[0] ?? cur.temperature_2m ?? 0),
                sunrise: day.sunrise?.[0] || '',
                sunset: day.sunset?.[0] || '',
                ts: Date.now()
            };
            saveJSON(WEATHER_KEY, _weather);
            if (_prefs.widgets.some(w => w.id === 'weather')) hydrateWidget('weather');
            updateStandbyWeather();
            return _weather;
        } catch {
            return _weather;
        }
    }

    function updateStandbyWeather() {
        const el = document.getElementById('sb-weather');
        if (!el) return;
        if (_weather) {
            const [ico] = weatherCodeMeta(_weather.code);
            el.textContent = `${ico} ${_weather.temp}°`;
            el.classList.remove('hidden');
        } else {
            el.classList.add('hidden');
        }
    }

    /* ===== AUDIO ENGINE ===== */
    function ensureAudio() {
        if (!_audioCtx) {
            _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            _masterGain = _audioCtx.createGain();
            _masterGain.gain.value = _muted ? 0 : _masterVol;
            _masterGain.connect(_audioCtx.destination);
        }
        if (_audioCtx.state === 'suspended') _audioCtx.resume();
    }

    function noiseBuffer(type = 'white', sec = 4) {
        const sr = _audioCtx.sampleRate, len = sr * sec;
        const buf = _audioCtx.createBuffer(2, len, sr);
        for (let ch = 0; ch < 2; ch++) {
            const data = buf.getChannelData(ch); let last = 0;
            for (let i = 0; i < len; i++) {
                const w = Math.random() * 2 - 1;
                if (type === 'brown') { last = (last + 0.02 * w) / 1.02; data[i] = last * 3.4; }
                else if (type === 'pink') { last = last * 0.96 + w * 0.04; data[i] = last * 2.2 + w * 0.35; }
                else data[i] = w * 0.55;
            }
        }
        return buf;
    }

    function startSoundChannel(id, vol = 0.55) {
        ensureAudio();
        if (_activeChannels[id]) { setSoundVolume(id, vol); return; }
        const g = _audioCtx.createGain(); g.gain.value = 0; g.connect(_masterGain);
        const nodes = [];
        const makeNoise = (type, filterType, freq, q = 0.8) => {
            const src = _audioCtx.createBufferSource(); src.buffer = noiseBuffer(type, 4); src.loop = true;
            const flt = _audioCtx.createBiquadFilter(); flt.type = filterType; flt.frequency.value = freq; flt.Q.value = q;
            src.connect(flt).connect(g); src.start(); nodes.push(src);
            return { src, flt };
        };
        if (id === 'rain') { makeNoise('pink', 'lowpass', 900); makeNoise('white', 'bandpass', 2800, 2.2); }
        else if (id === 'brown') makeNoise('brown', 'lowpass', 420);
        else if (id === 'pink') makeNoise('pink', 'lowpass', 1400);
        else if (id === 'ocean') {
            const { flt } = makeNoise('brown', 'lowpass', 380);
            const lfo = _audioCtx.createOscillator(), lg = _audioCtx.createGain();
            lfo.frequency.value = 0.09; lg.gain.value = 260; lfo.connect(lg).connect(flt.frequency); lfo.start(); nodes.push(lfo);
        } else if (id === 'wind') {
            const { flt } = makeNoise('pink', 'bandpass', 500, 1.8);
            const lfo = _audioCtx.createOscillator(), lg = _audioCtx.createGain();
            lfo.frequency.value = 0.14; lg.gain.value = 240; lfo.connect(lg).connect(flt.frequency); lfo.start(); nodes.push(lfo);
        } else if (id === 'fire') {
            makeNoise('brown', 'lowpass', 260);
            const { flt } = makeNoise('white', 'highpass', 2600);
            const lfo = _audioCtx.createOscillator(), lg = _audioCtx.createGain();
            lfo.type = 'sawtooth'; lfo.frequency.value = 4.2; lg.gain.value = 600; lfo.connect(lg).connect(flt.frequency); lfo.start(); nodes.push(lfo);
        } else if (id === 'crickets') {
            const o = _audioCtx.createOscillator(), og = _audioCtx.createGain();
            const lfo = _audioCtx.createOscillator(), lg = _audioCtx.createGain();
            o.frequency.value = 3900; og.gain.value = 0.03; lfo.frequency.value = 3.2; lg.gain.value = 0.028;
            lfo.connect(lg).connect(og.gain); o.connect(og).connect(g); o.start(); lfo.start(); nodes.push(o, lfo);
            makeNoise('brown', 'lowpass', 190);
        } else if (id === 'zen') {
            [110, 165, 220].forEach((f, idx) => {
                const o = _audioCtx.createOscillator(), og = _audioCtx.createGain();
                o.type = idx === 0 ? 'sine' : 'triangle'; o.frequency.value = f; og.gain.value = idx === 0 ? 0.14 : 0.05;
                o.connect(og).connect(g); o.start(); nodes.push(o);
            });
        } else if (id === 'white') {
            makeNoise('white', 'lowpass', 3200);
        } else if (id === 'lofi') {
            // Soft warm ambient maj7 chord pad
            [174.61, 220.0, 261.63, 329.63].forEach((f, idx) => {
                const o = _audioCtx.createOscillator(), og = _audioCtx.createGain();
                const flt = _audioCtx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = 520;
                o.type = 'triangle'; o.frequency.value = f; og.gain.value = idx === 0 ? 0.09 : 0.045;
                o.connect(flt).connect(og).connect(g); o.start(); nodes.push(o);
            });
        }
        g.gain.linearRampToValueAtTime(vol, _audioCtx.currentTime + 0.6);
        _activeChannels[id] = { gain: g, nodes, vol };
        syncSoundUI();
    }

    function stopSoundChannel(id) {
        const ch = _activeChannels[id]; if (!ch) return;
        try {
            ch.gain.gain.linearRampToValueAtTime(0, _audioCtx.currentTime + 0.25);
            setTimeout(() => { ch.nodes.forEach(n => { try { n.stop(); n.disconnect(); } catch {} }); try { ch.gain.disconnect(); } catch {} }, 280);
        } catch {}
        delete _activeChannels[id];
        syncSoundUI();
    }
    function toggleSoundChannel(id) { if (_activeChannels[id]) stopSoundChannel(id); else startSoundChannel(id, 0.55); }
    function setSoundVolume(id, vol) { const ch = _activeChannels[id]; if (!ch) return; ch.vol = vol; ch.gain.gain.setTargetAtTime(vol, _audioCtx.currentTime, 0.08); }
    function stopAllSounds() { Object.keys(_activeChannels).forEach(stopSoundChannel); }

    function playChime() {
        const tone = _prefs.chimeTone || 'chime';
        if (tone === 'silent') return;
        try {
            ensureAudio(); const now = _audioCtx.currentTime;
            const notes = tone === 'bell' ? [587.33] : tone === 'pulse' ? [440, 440] : [523.25, 659.25, 783.99];
            notes.forEach((f, i) => {
                const o = _audioCtx.createOscillator(), g = _audioCtx.createGain();
                o.type = tone === 'bell' ? 'triangle' : 'sine';
                o.frequency.value = f;
                const t0 = now + i * (tone === 'pulse' ? 0.24 : 0.16);
                g.gain.setValueAtTime(0.001, t0);
                g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.04);
                g.gain.exponentialRampToValueAtTime(0.001, t0 + (tone === 'bell' ? 1.2 : 0.65));
                o.connect(g).connect(_audioCtx.destination); o.start(t0); o.stop(t0 + (tone === 'bell' ? 1.25 : 0.7));
            });
        } catch {}
    }

    function syncSoundUI() {
        const activeCount = Object.keys(_activeChannels).length;
        const dot = document.getElementById('sound-active-dot');
        if (dot) dot.classList.toggle('hidden', activeCount === 0);
        const fcnt = document.getElementById('focus-sound-count');
        if (fcnt) {
            fcnt.textContent = `${activeCount} on`;
            fcnt.classList.toggle('hidden', activeCount === 0);
        }
        document.querySelectorAll('[data-sound-id]').forEach(b => b.classList.toggle('playing', Boolean(_activeChannels[b.dataset.soundId])));
        renderSoundDrawerChannels();
        updateDynamicIsland();
    }

    function updateDynamicIsland() {
        const island = document.getElementById('dynamic-island');
        if (!island) return;
        if (_prefs.dynamicIsland === false) { island.classList.add('hidden'); return; }
        const hasPomo = _pomo.running;
        const sndKeys = Object.keys(_activeChannels);
        const hasSnd = sndKeys.length > 0;
        island.classList.toggle('hidden', !hasPomo && !hasSnd);
        document.getElementById('di-pomo').classList.toggle('hidden', !hasPomo);
        document.getElementById('di-pomo-time').textContent = fmtMMSS(_pomo.remaining);
        document.getElementById('di-sound').classList.toggle('hidden', !hasSnd);
        document.getElementById('di-sep').classList.toggle('hidden', !(hasPomo && hasSnd));
        if (hasSnd) {
            const first = SOUNDS.find(s => s.id === sndKeys[0]);
            document.getElementById('di-sound-lbl').textContent = sndKeys.length > 1 ? `${first?.name.split(' ')[0]} +${sndKeys.length - 1}` : (first?.name || 'Sound');
        }
    }

    function renderSoundDrawerChannels() {
        const box = document.getElementById('sound-channels'); if (!box) return;
        box.innerHTML = '';
        SOUNDS.forEach(s => {
            const ch = _activeChannels[s.id];
            const volPct = ch ? Math.round(ch.vol * 100) : 55;
            const row = document.createElement('div');
            row.className = 'channel-row' + (ch ? ' playing' : '');
            row.innerHTML = `
                <div class="channel-top"><span>${s.emoji} ${s.name}</span><button class="chip-btn ${ch ? 'active' : ''}" data-act="toggle">${ch ? 'On' : 'Play'}</button></div>
                <div class="slider-row"><input type="range" min="5" max="100" value="${volPct}" ${ch ? '' : 'disabled'}><span class="mono" style="font-size:0.74rem;width:36px;text-align:right">${volPct}%</span></div>`;
            row.querySelector('[data-act="toggle"]').onclick = () => toggleSoundChannel(s.id);
            row.querySelector('input').oninput = e => { row.querySelector('.mono').textContent = `${e.target.value}%`; setSoundVolume(s.id, parseInt(e.target.value, 10) / 100); };
            box.appendChild(row);
        });
    }

    /* ===== WAKE LOCK & BATTERY ===== */
    async function applyWakeLock(enable) {
        _prefs.wakeLock = enable; savePrefs();
        document.getElementById('btn-wakelock')?.classList.toggle('active', enable);
        const chk = document.getElementById('opt-wakelock'); if (chk) chk.checked = enable;
        if (enable && 'wakeLock' in navigator) {
            try { if (!_wakeLock) { _wakeLock = await navigator.wakeLock.request('screen'); _wakeLock.addEventListener('release', () => { _wakeLock = null; }); } } catch {}
        } else if (!enable && _wakeLock) { try { await _wakeLock.release(); _wakeLock = null; } catch {} }
    }

    function initBattery() {
        if (!('getBattery' in navigator)) return;
        navigator.getBattery().then(b => {
            const upd = () => {
                const pct = Math.round(b.level * 100), ico = b.charging ? '⚡' : pct < 20 ? '🪫' : '🔋';
                const chip = document.getElementById('battery-chip');
                if (chip) { chip.classList.remove('hidden'); document.getElementById('battery-icon').textContent = ico; document.getElementById('battery-level').textContent = `${pct}%`; }
                const sb = document.getElementById('sb-battery'); if (sb) { sb.classList.remove('hidden'); sb.textContent = `${ico} ${pct}%`; }
            };
            upd(); b.addEventListener('levelchange', upd); b.addEventListener('chargingchange', upd);
        }).catch(() => {});
    }

    /* ===== QUOTES (150+ Curated Library + Search, Shuffle & Category Lock) ===== */
    function allQuotes() {
        const extra = (typeof TabletAddons !== 'undefined' && Array.isArray(TabletAddons.EXTRA_QUOTES)) ? TabletAddons.EXTRA_QUOTES : [];
        return [..._quoteState.custom, ...BASE_QUOTES, ...extra];
    }
    function filteredQuotes() {
        let list = allQuotes();
        if (_qCat === 'Favorites') list = list.filter(q => _quoteState.favs.includes(q.text));
        else if (_qCat !== 'All') list = list.filter(q => q.cat === _qCat);
        const term = (_qSearch || '').trim().toLowerCase();
        if (term) list = list.filter(q => (q.text || '').toLowerCase().includes(term) || (q.author || '').toLowerCase().includes(term) || (q.cat || '').toLowerCase().includes(term));
        return list;
    }
    function getCurrentDeskQuote() {
        if (_quoteState.pinned) return _quoteState.pinned;
        let list = allQuotes();
        if (_prefs.lockedQuoteCat) {
            const sub = list.filter(q => q.cat === _prefs.lockedQuoteCat);
            if (sub.length) list = sub;
        }
        const doy = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
        return list[(doy + _qIndex) % list.length] || BASE_QUOTES[0];
    }
    function renderQuotesView() {
        const cats = ['All', 'Favorites', 'Focus', 'Deep Work', 'Stoic', 'Discipline', 'Engineering', 'Study', 'Resilience', 'Wisdom', 'Creativity', 'Personal'];
        const cw = document.getElementById('quote-cats');
        if (cw) { cw.innerHTML = ''; cats.forEach(c => { const b = document.createElement('button'); b.className = 'qcat-btn' + (_qCat === c ? ' active' : ''); b.textContent = c; b.onclick = () => { _qCat = c; _qIndex = 0; renderQuotesView(); }; cw.appendChild(b); }); }
        const badge = document.getElementById('q-total-badge');
        const list = filteredQuotes();
        if (badge) badge.textContent = `${list.length} / ${allQuotes().length}`;
        const q = list.length ? list[_qIndex % list.length] : { text: 'No matching quotes found — clear your search or add your own.', author: 'Thrive Desk', cat: 'Search' };
        document.getElementById('qhero-text').textContent = q.text;
        document.getElementById('qhero-author').textContent = `— ${q.author || 'Unknown'}`;
        document.getElementById('qhero-cat').textContent = q.cat || 'Wisdom';
        const fav = document.getElementById('q-fav'), isFav = _quoteState.favs.includes(q.text);
        fav.textContent = isFav ? '♥ Saved' : '♡ Favorite'; fav.classList.toggle('active', isFav);
        const lockBtn = document.getElementById('q-lock-cat');
        if (lockBtn) {
            const lockedHere = _prefs.lockedQuoteCat && _prefs.lockedQuoteCat === _qCat;
            lockBtn.classList.toggle('active', Boolean(_prefs.lockedQuoteCat));
            lockBtn.textContent = _prefs.lockedQuoteCat ? (lockedHere ? `🔓 Unlock (${_prefs.lockedQuoteCat})` : `🔒 ${_prefs.lockedQuoteCat}`) : '🔒 Lock Desk';
        }

        const sw = document.getElementById('q-saved-list'), favItems = allQuotes().filter(x => _quoteState.favs.includes(x.text));
        document.getElementById('q-saved-count').textContent = favItems.length;
        sw.innerHTML = favItems.length ? '' : '<p style="font-size:0.8rem;color:var(--text-3)">Tap Favorite or add your own quote above.</p>';
        favItems.forEach(item => {
            const d = document.createElement('div'); d.className = 'sq-item';
            d.innerHTML = `<div>${esc(item.text)}</div><cite>— ${esc(item.author || 'Unknown')}</cite>`;
            d.onclick = () => { _quoteState.pinned = item; saveJSON(QUOTES_KEY, _quoteState); updateQuoteDisplays(); toast('Pinned to Desk 📌'); };
            sw.appendChild(d);
        });
    }
    function updateQuoteDisplays() {
        const q = getCurrentDeskQuote();
        const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        set('w-quote-text', `“${q.text}”`); set('w-quote-author', `— ${q.author || 'Unknown'}`);
        set('focus-strip-quote', `“${q.text}”`); set('focus-strip-author', `— ${q.author || 'Unknown'}`);
        set('sb-quote', `“${q.text}” — ${q.author || 'Unknown'}`);
    }
    function restartQuoteAuto() {
        if (_qAutoTimer) { clearInterval(_qAutoTimer); _qAutoTimer = null; }
        const sec = parseInt(document.getElementById('quote-interval')?.value || '30', 10);
        if (sec > 0) _qAutoTimer = setInterval(() => { _qIndex++; if (_activeView === 'quotes') renderQuotesView(); updateQuoteDisplays(); }, sec * 1000);
    }

    /* ===== POMODORO & GARDEN ===== */
    /* ===== FOCUS AUTO-LOGGER (Zero Lost Seconds on Close / Update / Reset / Switch) ===== */
    const _akTracker = (typeof FocusAutoLog !== 'undefined') ? FocusAutoLog.createTracker('thrive_active_focus_ak_v1') : null;
    let _akLastAutoUpsertMs = 0;
    function syncPomoMirrorFast(entry) {
        try {
            const cur = loadJSON(VAULT_LS_KEY, null) || {};
            const list = mergePomoLists(cur.pomodoro || [], [entry]);
            cur.pomodoro = list;
            cur.updatedAt = Date.now();
            localStorage.setItem(VAULT_LS_KEY, JSON.stringify(cur));
        } catch {}
    }
    function upsertPomoMemory(entry) {
        if (!entry || !entry.id) return;
        const today = todayLocal();
        if (entry.date === today) {
            const idx = (_pomo.todayLog || []).findIndex(x => x.id === entry.id);
            if (idx >= 0) _pomo.todayLog[idx] = entry;
            else _pomo.todayLog = [entry, ...(_pomo.todayLog || [])];
            _pomo.todayLog.sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
            _pomo.sessionsToday = _pomo.todayLog.length;
            _pomo.minsToday = _pomo.todayLog.reduce((s, x) => s + normPomoMin(x), 0);
        }
        syncPomoMirrorFast(entry);
    }
    async function commitPomoEntry(entry, { showToast, toastMsg, syncSquad, emoji } = {}) {
        if (!entry) return null;
        upsertPomoMemory(entry);
        try { await dbPut('pomodoro', entry); } catch {}
        flushVault(false).catch(() => {});
        if (syncSquad) {
            const durTxt = typeof FocusAutoLog !== 'undefined' ? FocusAutoLog.fmtDur(entry) : `${entry.durationMin}m`;
            sendSquadHeartbeat({ emoji: emoji || '📝', text: `auto-logged ${durTxt} • ${entry.task}` });
        }
        if (showToast) {
            const durTxt = typeof FocusAutoLog !== 'undefined' ? FocusAutoLog.fmtDur(entry) : `${entry.durationMin}m`;
            toast(toastMsg || `📝 Auto-saved ${durTxt} to Today’s Log`);
        }
        updatePomoUI();
        return entry;
    }
    function commitActiveFocusBeforeChange(reason) {
        if (!_akTracker || _pomo.mode !== 'focus') return null;
        const entry = _akTracker.snapshotEntry(true);
        _akTracker.markCommitted();
        if (!entry) return null;
        const durTxt = FocusAutoLog.fmtDur(entry);
        commitPomoEntry(entry, {
            showToast: true,
            toastMsg: `📝 Auto-saved ${durTxt} before ${reason}`,
            syncSquad: true
        });
        return entry;
    }
    function formatPomoLogDur(item) {
        if (typeof FocusAutoLog !== 'undefined') return FocusAutoLog.fmtDur(item);
        return `${item.durationMin || Math.max(1, Math.round((item.duration || 0) / 60))}m`;
    }
    if (typeof FocusAutoLog !== 'undefined') {
        FocusAutoLog.registerReloadFlusher(async () => {
            if (_pomo.mode === 'focus' && _akTracker) {
                const task = document.getElementById('focus-task-input')?.value?.trim() || 'Deep Focus';
                const entry = _akTracker.freezeForHide(task);
                if (entry) {
                    upsertPomoMemory(entry);
                    try { await dbPut('pomodoro', entry); } catch {}
                }
            }
            await flushVault(false);
        });
    }

    async function loadPomodoroStats() {
        let idbAll = [];
        try { idbAll = await dbGetAll('pomodoro'); } catch {}
        const lsMirror = loadJSON(VAULT_LS_KEY, null);
        let all = mergePomoLists(idbAll, lsMirror?.pomodoro);
        // Recover any interrupted focus session from before close / crash / update!
        const recovered = _akTracker ? _akTracker.recover() : null;
        if (recovered) {
            all = mergePomoLists(all, [recovered]);
            try { await dbPut('pomodoro', recovered); } catch {}
            syncPomoMirrorFast(recovered);
            setTimeout(() => {
                toast(`📝 Auto-saved ${FocusAutoLog.fmtDur(recovered)} from your previous focus session`);
                sendSquadHeartbeat({ emoji: '📝', text: `recovered ${FocusAutoLog.fmtDur(recovered)} • ${recovered.task}` });
            }, 600);
        }
        // Self-heal IndexedDB if any session existed in local mirror!
        if (all.length > idbAll.length) {
            try { await ThriveDB.putBatch('pomodoro', all); } catch {}
        }
        const today = todayLocal();
        const todays = all.filter(s => s.date === today).sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
        _pomo.todayLog = todays;
        _pomo.sessionsToday = todays.length;
        _pomo.minsToday = todays.reduce((s, x) => s + normPomoMin(x), 0);
        const dates = new Set(all.map(s => s.date));
        let st = 0; const d = new Date();
        for (let i = 0; i < 365; i++) {
            const k = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
            if (dates.has(k)) { st++; d.setDate(d.getDate() - 1); } else if (i === 0) d.setDate(d.getDate() - 1); else break;
        }
        _pomo.streak = st;
        const g = await dbGet('focusGarden', 'today_progress');
        if (g && g.date === today) { _pomo.fruitId = g.fruitId || 'apple'; _pomo.fruitProgressMin = g.minutes || 0; }
        const col = await dbGet('focusGarden', 'collection'); _pomo.collection = col?.fruits || {};
        updatePomoUI(); renderGarden();
    }
    function fmtMMSS(sec) { const s = Math.max(0, Math.floor(sec)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
    function setPomoMode(mode, minutes = null) {
        if (_pomo.running) pausePomo();
        const prevMode = _pomo.mode;
        const m = minutes ?? (mode === 'focus' ? _pomo.focusMin : mode === 'short' ? (_prefs.shortBreakMin || 5) : (_prefs.longBreakMin || 15));
        const isSwitching = (mode !== prevMode) || (minutes != null && m * 60 !== _pomo.totalSec) || (_pomo.remaining < _pomo.totalSec && _pomo.remaining > 0);
        // Auto-save any elapsed focus time (>= 10s) before starting a different timer or switching modes!
        if (prevMode === 'focus' && isSwitching) {
            commitActiveFocusBeforeChange(mode === 'focus' ? 'starting new timer' : 'switching mode');
        }
        _pomo.mode = mode;
        if (mode === 'focus' && minutes) _pomo.focusMin = minutes;
        _pomo.totalSec = m * 60; _pomo.remaining = _pomo.totalSec;
        _pomo._halfRung = false; _pomo._fiveRung = false;
        document.querySelectorAll('.fmode-tab').forEach(b => {
            const on = b.dataset.fmode === mode;
            b.classList.toggle('active', on);
            b.setAttribute('aria-selected', String(on));
        });
        document.querySelectorAll('.fpreset').forEach(b => b.classList.toggle('active', mode === 'focus' && parseInt(b.dataset.min, 10) === m));
        document.querySelectorAll('.mp-btn').forEach(b => b.classList.toggle('active', mode === 'focus' && parseInt(b.dataset.min, 10) === m));
        updatePomoUI();
    }
    function togglePomo() { if (_pomo.running) pausePomo(); else startPomo(); }
    function startPomo() {
        if (_pomo.running) return;
        _pomo.running = true;
        const taskLbl = document.getElementById('focus-task-input')?.value?.trim() || 'Deep Focus';
        if (_pomo.mode === 'focus' && _akTracker) {
            _akTracker.startOrResume({ totalSec: _pomo.totalSec, task: taskLbl, mode: 'focus', remainingSec: _pomo.remaining });
        }
        if (_pomo.mode === 'focus' && _prefs.focusSound && _prefs.focusSound !== 'off') {
            startSoundChannel(_prefs.focusSound, 0.55);
        }
        _pomo.interval = setInterval(() => {
            const taskNow = document.getElementById('focus-task-input')?.value?.trim() || 'Deep Focus';
            if (_pomo.mode === 'focus' && _akTracker) {
                const tk = _akTracker.tick(_pomo.totalSec, taskNow);
                if (tk) _pomo.remaining = tk.remainingSec;
                else _pomo.remaining--;
                // Live auto-upsert every 30s so even sudden battery death saves nearly every second!
                if (tk && tk.elapsedSec >= _akTracker.MIN_LOG_SEC && (Date.now() - _akLastAutoUpsertMs) >= 30000) {
                    _akLastAutoUpsertMs = Date.now();
                    const snap = _akTracker.snapshotEntry(true);
                    if (snap) {
                        upsertPomoMemory(snap);
                        dbPut('pomodoro', snap).catch(() => {});
                    }
                }
            } else {
                _pomo.remaining--;
            }
            if (_pomo.mode === 'focus' && _prefs.focusHalfChime) {
                const half = Math.floor(_pomo.totalSec / 2);
                if (_pomo.totalSec >= 120 && _pomo.remaining === half && !_pomo._halfRung) {
                    _pomo._halfRung = true; playChime(); toast('Halfway through — steady focus');
                }
                if (_pomo.totalSec >= 600 && _pomo.remaining === 300 && !_pomo._fiveRung) {
                    _pomo._fiveRung = true; playChime(); toast('5 minutes remaining');
                }
            }
            if (_pomo.remaining % 20 === 0 && _pomo.remaining > 0) sendSquadHeartbeat();
            if (_pomo.remaining <= 0) completePomo(); else updatePomoUI();
        }, 1000);
        updatePomoUI();
        sendSquadHeartbeat({ emoji: '▶️', text: `started ${_pomo.mode === 'focus' ? Math.round(_pomo.totalSec/60) + 'm ' + taskLbl : 'break'}` });
    }
    function pausePomo() {
        _pomo.running = false;
        if (_pomo.interval) { clearInterval(_pomo.interval); _pomo.interval = null; }
        if (_pomo.mode === 'focus' && _akTracker) {
            const taskNow = document.getElementById('focus-task-input')?.value?.trim() || 'Deep Focus';
            _akTracker.pause(taskNow);
            const snap = _akTracker.snapshotEntry(true);
            if (snap) {
                upsertPomoMemory(snap);
                dbPut('pomodoro', snap).catch(() => {});
            }
        }
        updatePomoUI(); sendSquadHeartbeat();
    }
    function resetPomo() {
        if (_pomo.running) {
            _pomo.running = false;
            if (_pomo.interval) { clearInterval(_pomo.interval); _pomo.interval = null; }
        }
        if (_pomo.mode === 'focus') {
            commitActiveFocusBeforeChange('reset');
        }
        _pomo.remaining = _pomo.totalSec;
        _pomo._halfRung = false; _pomo._fiveRung = false; _pomo._distractions = 0;
        const dc = document.getElementById('focus-distract-count'); if (dc) dc.textContent = '0';
        updatePomoUI();
        sendSquadHeartbeat();
    }
    function openTabletSegBuilder() {
        if (typeof FocusSegments === 'undefined') return;
        FocusSegments.openBuilder({
            totalMin: _pomo.focusMin || 60,
            currentPlan: _pomo.segPlan,
            templatesKey: 'thrive_ak_seg_tpls_v1',
            onApply: plan => {
                _pomo.segPlan = plan; _pomo.segIdx = 0; _pomo.afterBreakNextSeg = false;
                setPomoMode('focus', plan.segments[0].min);
                updatePomoUI();
                toast(`Segments ready: ${plan.segments.length} blocks`);
            },
            onClear: () => {
                _pomo.segPlan = null; _pomo.segIdx = 0; _pomo.afterBreakNextSeg = false;
                setPomoMode('focus', _pomo.focusMin || 25);
                updatePomoUI();
                toast('Switched to single timer');
            }
        });
    }
    async function completePomo() {
        pausePomo(); playChime();
        if (_pomo.mode === 'focus' && _pomo.segPlan && _pomo.segPlan.segments.length && typeof FocusSegments !== 'undefined') {
            const plan = _pomo.segPlan, idx = _pomo.segIdx, seg = plan.segments[idx];
            const isLast = idx >= plan.segments.length - 1;
            const elapsedMin = Math.max(1, Math.round((_pomo.totalSec - Math.max(0, _pomo.remaining)) / 60) || seg.min);
            const fallbackTask = document.getElementById('focus-task-input')?.value?.trim() || 'Deep Focus';
            FocusSegments.openCheckpoint({
                seg, idx, total: plan.segments.length, isLast,
                nextSeg: !isLast ? plan.segments[idx + 1] : null,
                offerBreak: plan.offerBreak !== false,
                onExtend5: () => { _pomo.remaining += 300; _pomo.totalSec += 300; startPomo(); toast('+5m added to segment'); },
                onBreak: async brkMin => {
                    const sid = _akTracker?.getSessionId() || ('pd_' + Date.now());
                    const elSec = Math.max(60, _pomo.totalSec - Math.max(0, _pomo.remaining));
                    const entry = { id: sid, date: todayLocal(), durationMin: elapsedMin, duration: elSec, task: fallbackTask, completedAt: Date.now(), partial: false, segmentIndex: idx + 1, segmentTotal: plan.segments.length };
                    _akTracker?.markCommitted();
                    upsertPomoMemory(entry);
                    await dbPut('pomodoro', entry);
                    _pomo.fruitProgressMin += elapsedMin;
                    plan.results[idx] = { ...entry, goalDone: false };
                    flushVault(false).catch(() => {});
                    await sendSquadHeartbeat({ emoji: '☕', text: `logged ${elapsedMin}m (Seg ${idx+1}/${plan.segments.length})` });
                    fetchSquadData();
                    _pomo.segIdx = idx + 1; _pomo.afterBreakNextSeg = true;
                    setPomoMode('short', brkMin); startPomo(); renderGarden();
                },
                onAnswer: async (goalDone, carry) => {
                    const sid = _akTracker?.getSessionId() || ('pd_' + Date.now());
                    const elSec = Math.max(60, _pomo.totalSec - Math.max(0, _pomo.remaining));
                    const entry = {
                        id: sid, date: todayLocal(), durationMin: elapsedMin, duration: elSec,
                        task: fallbackTask, completedAt: Date.now(), partial: false,
                        goalDone: !!(goalDone && seg.goal),
                        segmentGoal: seg.goal || '',
                        segmentIndex: idx + 1, segmentTotal: plan.segments.length
                    };
                    _akTracker?.markCommitted();
                    upsertPomoMemory(entry);
                    await dbPut('pomodoro', entry);
                    _pomo.fruitProgressMin += elapsedMin;
                    plan.results[idx] = entry;
                    flushVault(false).catch(() => {});
                    if (goalDone && _prefs.confetti) {
                        if (typeof ThriveCelebrate !== 'undefined') ThriveCelebrate.celebrate({
                            kind: 'segment',
                            subtitle: seg.goal ? `“${seg.goal}”` : `Segment ${idx + 1} Complete`,
                            stats: [
                                { value: `+${elapsedMin}m`, label: 'Segment' },
                                { value: fmtSqMins(_pomo.minsToday), label: 'Today' },
                                { value: `${_pomo.streak}d`, label: 'Streak' }
                            ]
                        });
                        else if (typeof TabletAddons !== 'undefined') TabletAddons.burstConfetti();
                    }
                    toast(goalDone && seg.goal ? `✓ Goal hit: ${seg.goal} (+${elapsedMin}m)` : `✅ Saved +${elapsedMin}m focus`);
                    await sendSquadHeartbeat({
                        emoji: goalDone && seg.goal ? '🎯' : '✅',
                        text: goalDone && seg.goal ? `hit goal: ${seg.goal} (${elapsedMin}m)` : `logged ${elapsedMin}m • ${fallbackTask}`
                    });
                    fetchSquadData();
                    if (isLast) {
                        const results = [...plan.results], totM = results.reduce((s, r) => s + (r?.durationMin || 0), 0);
                        _pomo.segPlan = null; _pomo.segIdx = 0; _pomo.afterBreakNextSeg = false;
                        FocusSegments.openSummary({ results, totalMin: totM });
                        setPomoMode('short', _prefs.shortBreakMin || 5);
                        if (_prefs.autoBreak) startPomo();
                    } else {
                        if (carry && seg.goal && plan.segments[idx + 1] && !plan.segments[idx + 1].goal) {
                            plan.segments[idx + 1].goal = seg.goal;
                        }
                        _pomo.segIdx = idx + 1;
                        setPomoMode('focus', plan.segments[idx + 1].min);
                        if (plan.autoNext !== false) startPomo();
                    }
                    updatePomoUI(); renderGarden();
                }
            });
            return;
        }
        if (_pomo.mode === 'focus') {
            const elSec = Math.max(60, _pomo.totalSec - Math.max(0, _pomo.remaining));
            const elapsedMin = Math.max(1, Math.round(elSec / 60));
            const task = document.getElementById('focus-task-input')?.value?.trim() || 'Deep Focus';
            const sid = _akTracker?.getSessionId() || ('pd_' + Date.now());
            const entry = { id: sid, date: todayLocal(), durationMin: elapsedMin, duration: elSec, task, completedAt: Date.now(), partial: false };
            _akTracker?.markCommitted();
            upsertPomoMemory(entry);
            await dbPut('pomodoro', entry);
            _pomo.fruitProgressMin += elapsedMin;
            // Immediately mirror focus session to Triple-Vault & Shared Squad Quota!
            flushVault(false).catch(() => {});
            sendSquadHeartbeat({ emoji: '✅', text: `logged ${elapsedMin}m • ${task}` });
            const fruit = FRUITS.find(f => f.id === _pomo.fruitId) || FRUITS[0];
            if (_pomo.fruitProgressMin >= fruit.stageTime) {
                _pomo.collection[fruit.id] = (_pomo.collection[fruit.id] || 0) + 1;
                await dbPut('focusGarden', { id: 'collection', fruits: _pomo.collection });
                _pomo.fruitProgressMin %= fruit.stageTime;
                toast(`🎉 Harvested ${fruit.emoji} ${fruit.name}!`);
            } else {
                const dTxt = _pomo._distractions ? ` • ${_pomo._distractions} drift${_pomo._distractions > 1 ? 's' : ''}` : '';
                toast(`✅ Saved +${elapsedMin}m focus${dTxt}`);
            }
            _pomo._halfRung = false; _pomo._fiveRung = false; _pomo._distractions = 0;
            const dc2 = document.getElementById('focus-distract-count'); if (dc2) dc2.textContent = '0';
            await dbPut('focusGarden', { id: 'today_progress', date: todayLocal(), fruitId: fruit.id, minutes: _pomo.fruitProgressMin });
            const every = Math.max(2, parseInt(_prefs.longEvery || 4, 10));
            const isLong = _pomo.session >= every;
            _pomo.session = isLong ? 1 : _pomo.session + 1;
            if (_prefs.confetti) {
                const _qMin = Math.max(1, parseInt(_prefs.dailyQuotaMin || 240, 10));
                if (typeof ThriveCelebrate !== 'undefined') ThriveCelebrate.celebrate({
                    kind: 'focus',
                    subtitle: task,
                    stats: [
                        { value: `+${elapsedMin}m`, label: 'Logged' },
                        { value: fmtSqMins(_pomo.minsToday), label: 'Today' },
                        { value: `${Math.min(100, Math.round((_pomo.minsToday / _qMin) * 100))}%`, label: 'Quota' },
                        { value: `${_pomo.streak}d`, label: 'Streak' }
                    ]
                });
                else if (typeof TabletAddons !== 'undefined') TabletAddons.burstConfetti();
            }
            if (_prefs.muteBreak) stopAllSounds();
            setPomoMode(isLong ? 'long' : 'short', isLong ? (_prefs.longBreakMin || 15) : (_prefs.shortBreakMin || 5));
            if (_prefs.autoBreak) startPomo();
        } else {
            if (_pomo.afterBreakNextSeg && _pomo.segPlan && _pomo.segPlan.segments[_pomo.segIdx]) {
                _pomo.afterBreakNextSeg = false;
                toast('☕ Breather done — next segment!');
                setPomoMode('focus', _pomo.segPlan.segments[_pomo.segIdx].min);
                if (_pomo.segPlan.autoNext !== false) startPomo();
            } else {
                toast('☕ Break done — ready!');
                setPomoMode('focus', _pomo.focusMin);
                if (_prefs.autoFocus) startPomo();
            }
        }
        renderGarden();
    }
    function buildFocusTicks(force = false) {
        const g = document.getElementById('focus-dial-ticks');
        if (!g || (g.childElementCount && !force)) return;
        g.innerHTML = '';
        const ns = 'http://www.w3.org/2000/svg';
        const frag = document.createDocumentFragment();
        const isSeg = (_prefs.focusDialStyle || 'ring') === 'segment';
        for (let i = 0; i < 60; i++) {
            const major = i % 5 === 0;
            const ang = (i * 6) * Math.PI / 180;
            const rOuter = isSeg ? 151 : 154;
            const rInner = isSeg ? 133 : (major ? 148 : 151);
            const line = document.createElementNS(ns, 'line');
            line.setAttribute('x1', (160 + rInner * Math.cos(ang)).toFixed(2));
            line.setAttribute('y1', (160 + rInner * Math.sin(ang)).toFixed(2));
            line.setAttribute('x2', (160 + rOuter * Math.cos(ang)).toFixed(2));
            line.setAttribute('y2', (160 + rOuter * Math.sin(ang)).toFixed(2));
            if (major && !isSeg) line.setAttribute('class', 'major');
            frag.appendChild(line);
        }
        g.appendChild(frag);
        const rot = document.getElementById('focus-dial-rot');
        const inner = rot?.querySelector('.focus-inner-ring');
        if (rot && inner) {
            if (isSeg) rot.insertBefore(g, inner);
            else rot.insertBefore(g, rot.firstChild);
        }
    }
    function fmtETA(secLeft) {
        const end = new Date(Date.now() + Math.max(0, secLeft) * 1000);
        const h = end.getHours(), m = String(end.getMinutes()).padStart(2, '0');
        if (_prefs.use24h) return `${String(h).padStart(2, '0')}:${m}`;
        const h12 = h % 12 || 12;
        return `${h12}:${m} ${h >= 12 ? 'PM' : 'AM'}`;
    }
    function updatePomoUI() {
        const elapsedSec = Math.max(0, _pomo.totalSec - _pomo.remaining);
        const displaySec = _prefs.focusCountUp ? elapsedSec : _pomo.remaining;
        const ts = fmtMMSS(displaySec);
        const [mmPart, ssPart] = ts.split(':');
        const pct = _pomo.totalSec ? Math.min(1, Math.max(0, elapsedSec / _pomo.totalSec)) : 0;
        const arcPct = _prefs.focusDrain ? (1 - pct) : pct;
        const isPaused = !_pomo.running && _pomo.remaining < _pomo.totalSec;
        const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
        set('focus-big-time', ts);
        const linFill = document.getElementById('focus-linear-fill');
        if (linFill) linFill.style.width = `${Math.round(arcPct * 100)}%`;

        const pctInt = Math.round(arcPct * 100);
        const truePctInt = Math.round(pct * 100);
        set('fstk-mm', mmPart); set('fstk-ss', ssPart);
        set('fmx-digits', ts); set('fmx-pct', `${truePctInt}%`);
        const fmxBar = document.getElementById('fmx-bar-fill'); if (fmxBar) fmxBar.style.width = `${pctInt}%`;
        set('fliq-time', ts); set('fliq-pct', `${truePctInt}%`);
        const fliq = document.getElementById('fliq-fill'); if (fliq) fliq.style.height = `${pctInt}%`;
        set('fhrz-digits', ts);
        const hMark = document.getElementById('fhrz-mark'); if (hMark) hMark.style.left = `${(pct * 100).toFixed(1)}%`;
        const hFill = document.getElementById('fhrz-fill'); if (hFill) hFill.style.width = `${pctInt}%`;
        const bFill = document.getElementById('focus-bottom-fill'); if (bFill) bFill.style.width = `${pctInt}%`;
        const pctPill = document.getElementById('focus-pct-pill');
        if (pctPill) { pctPill.textContent = `${truePctInt}%`; pctPill.classList.toggle('hidden', !_prefs.focusShowPct); }
        document.getElementById('focus-addons-bar')?.classList.toggle('hidden', _prefs.focusShowTools === false);
        document.getElementById('focus-bottom-bar')?.classList.toggle('hidden', _prefs.focusShowBbar === false);
        // Chrono analog sweep hands (minute tracks session %, second tracks sec)
        const secAngle = ((60 - (_pomo.remaining % 60)) % 60) * 6;
        document.getElementById('fch-min')?.setAttribute('transform', `rotate(${(arcPct * 360).toFixed(2)} 160 160)`);
        document.getElementById('fch-sec')?.setAttribute('transform', `rotate(${secAngle.toFixed(1)} 160 160)`);

        const stage = document.getElementById('focus-stage');
        const dialStyle = _prefs.focusDialStyle || 'ring';
        if (stage) {
            stage.dataset.pomoMode = _pomo.mode;
            stage.dataset.dialStyle = dialStyle;
            stage.dataset.focusFont = _prefs.focusFont || 'mono';
            stage.dataset.focusAtmo = _prefs.focusAtmo || 'theme';
            stage.dataset.focusFrame = _prefs.focusFrame || 'open';
            stage.style.setProperty('--focus-scale', ((_prefs.focusScale ?? 100) / 100).toFixed(2));
            if (_prefs.focusAccent && _pomo.mode === 'focus') {
                stage.style.setProperty('--focus-accent', _prefs.focusAccent);
                stage.style.setProperty('--focus-accent-soft', hexAlpha(_prefs.focusAccent, 0.16));
            } else {
                stage.style.removeProperty('--focus-accent');
                stage.style.removeProperty('--focus-accent-soft');
            }
        }
        // Smart visibility toggles
        document.getElementById('focus-eta')?.classList.toggle('hidden', _prefs.focusShowEta === false);
        document.getElementById('focus-rounds-row')?.classList.toggle('hidden', _prefs.focusShowRounds === false);
        document.getElementById('focus-live-clock')?.classList.toggle('hidden', _prefs.focusShowClock === false);
        document.querySelector('.focus-intention-bar')?.classList.toggle('hidden', _prefs.focusShowIntent === false);
        document.getElementById('focus-intent-chips')?.classList.toggle('hidden', _prefs.focusShowIntent === false);
        document.getElementById('focus-presets')?.classList.toggle('hidden', _prefs.focusShowPresets === false);
        document.querySelector('.focus-quote-strip')?.classList.toggle('hidden', _prefs.focusShowQuote === false);

        // Real 3D Flip Countdown mode inside Deep Focus
        const fFlip = document.getElementById('focus-flip-timer');
        if (fFlip) {
            const isFlip = dialStyle === 'flip';
            fFlip.classList.toggle('hidden', !isFlip);
            if (isFlip) {
                if (!document.getElementById('ff-mm')) {
                    fFlip.innerHTML = `${buildSplitFlapUnit('ff-mm', mmPart, 'sf-focus')}<span class="sf-sep">:</span>${buildSplitFlapUnit('ff-ss', ssPart, 'sf-focus')}`;
                } else {
                    flipSplitFlap('ff-mm', mmPart, false);
                    flipSplitFlap('ff-ss', ssPart, false);
                }
            }
        }

        const arcFill = document.getElementById('focus-arc-fill');
        if (arcFill) {
            arcFill.setAttribute('stroke-dashoffset', (892.21 * (1 - arcPct)).toFixed(2));
            const themeAccent = stage ? getComputedStyle(stage).getPropertyValue('--accent').trim() : '';
            const fallbackStroke = (_pomo.mode === 'short' || _pomo.mode === 'long') ? '#10B981' : (_prefs.focusAccent || _prefs.accent || themeAccent || '#8B7CFF');
            arcFill.setAttribute('stroke', fallbackStroke);
        }
        document.getElementById('focus-arc-knob')?.setAttribute('transform', `rotate(${(arcPct * 360).toFixed(2)} 160 160)`);
        const btip = document.getElementById('focus-break-tip');
        if (btip) btip.classList.toggle('hidden', _pomo.mode === 'focus');
        const fl = document.querySelector('.focus-left');
        if (fl) {
            fl.classList.toggle('running', _pomo.running);
            fl.classList.toggle('paused', isPaused);
        }
        const phaseTxt = _pomo.running
            ? (_pomo.mode === 'focus' ? 'DEEP FOCUS' : _pomo.mode === 'long' ? 'LONG BREAK' : 'SHORT BREAK')
            : (isPaused ? 'PAUSED' : (_pomo.mode === 'focus' ? 'READY' : 'BREAK READY'));
        set('focus-phase-label', phaseTxt);
        set('focus-eta', _pomo.running
            ? `Ends at ${fmtETA(_pomo.remaining)}`
            : (isPaused ? `${Math.round(pct * 100)}% complete` : `Finishes ~${fmtETA(_pomo.remaining)}`));

        const tLabel = document.getElementById('focus-toggle-label');
        const tIcon = document.getElementById('focus-toggle-icon');
        if (tLabel) {
            tLabel.textContent = _pomo.running ? 'Pause' : (isPaused ? 'Resume' : (_pomo.mode === 'focus' ? 'Start Focus' : 'Start Break'));
        } else {
            set('focus-toggle', _pomo.running ? 'Pause' : (isPaused ? 'Resume' : 'Start Focus'));
        }
        if (tIcon) {
            tIcon.innerHTML = _pomo.running
                ? '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>'
                : '<polygon points="6,4 20,12 6,20"/>';
        }
        const every = Math.max(2, parseInt(_prefs.longEvery || 4, 10));
        const dots = document.getElementById('focus-round-dots');
        if (dots) {
            dots.innerHTML = Array.from({ length: every }, (_, idx) => {
                const n = idx + 1;
                const cls = n < _pomo.session ? 'done' : (n === _pomo.session ? 'current' : '');
                return `<i class="${cls}"></i>`;
            }).join('');
        }
        set('focus-round-text', `Round ${Math.min(_pomo.session, every)} of ${every}`);
        set('fstat-sessions', _pomo.sessionsToday);
        const fMinsStr = _pomo.minsToday >= 60 ? `${Math.floor(_pomo.minsToday/60)}h ${_pomo.minsToday%60}m` : `${_pomo.minsToday}m`;
        set('fstat-mins', fMinsStr);
        set('fstat-streak', _pomo.streak);
        const quota = Math.max(30, parseInt(_prefs.dailyQuotaMin || 240, 10));
        const qPct = Math.min(100, Math.round((_pomo.minsToday / quota) * 100));
        set('fstat-quota-text', `${fMinsStr} / ${(quota / 60).toFixed(1)}h · ${qPct}%`);
        const qFill = document.getElementById('fstat-quota-fill');
        if (qFill) {
            qFill.style.width = `${qPct}%`;
            qFill.classList.toggle('is-complete', qPct >= 100);
        }
        renderFocusLog();
        const segBtn = document.getElementById('btn-focus-segments');
        if (segBtn) {
            const hasSeg = !!(_pomo.segPlan && _pomo.segPlan.segments.length);
            segBtn.classList.toggle('active', hasSeg);
            segBtn.textContent = hasSeg ? `▤ Segs (${_pomo.segIdx + 1}/${_pomo.segPlan.segments.length})` : '▤ Segments';
        }
        if (typeof FocusSegments !== 'undefined') {
            FocusSegments.renderStrip(
                document.getElementById('focus-seg-strip'),
                _pomo.mode === 'focus' ? _pomo.segPlan : null,
                _pomo.segIdx, pct,
                { onEdit: openTabletSegBuilder, onClear: () => { _pomo.segPlan = null; _pomo.segIdx = 0; updatePomoUI(); toast('Cleared segments'); } }
            );
        }
        const rpill = document.getElementById('rail-pomo-pill'); if (rpill) { rpill.textContent = ts; rpill.classList.toggle('hidden', !_pomo.running); }
        const sbp = document.getElementById('sb-pomo-pill'); if (sbp) { sbp.textContent = `${_pomo.mode === 'focus' ? '⏱ Focus' : '☕ Break'} • ${ts}`; sbp.classList.toggle('hidden', !_pomo.running && _pomo.remaining === _pomo.totalSec); }
        set('mini-pomo-time', ts);
        document.getElementById('mini-pomo-arc')?.setAttribute('stroke-dashoffset', (263.89 * (1 - pct)).toFixed(2));
        const miniArc = document.getElementById('mini-pomo-arc');
        if (miniArc) miniArc.setAttribute('stroke', (_pomo.mode === 'short' || _pomo.mode === 'long') ? '#10B981' : (_prefs.accent || getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#8B7CFF'));
        set('mini-pomo-toggle', _pomo.running ? '⏸ Pause' : '▶ Start');
        if (_prefs.tabTitleTimer !== false) {
            document.title = _pomo.running ? `${ts} • Thrive Desk` : 'Thrive Desk — Studio Command OS';
        }
        updateDynamicIsland();
    }
    async function deletePomoSession(item) {
        if (!item) return;
        const pk = pomoKey(item);
        const delIds = saveDeletedPomoIds([...getDeletedPomoIds(), pk]);
        try { await dbRemove('pomodoro', item.id || pk); } catch {}
        // Immediately drop from memory + localStorage mirror so it never bounces back
        _pomo.todayLog = (_pomo.todayLog || []).filter(x => pomoKey(x) !== pk);
        _pomo.sessionsToday = _pomo.todayLog.length;
        _pomo.minsToday = _pomo.todayLog.reduce((s, x) => s + normPomoMin(x), 0);
        try {
            const cur = loadJSON(VAULT_LS_KEY, null) || {};
            cur.pomodoro = (cur.pomodoro || []).filter(x => pomoKey(x) !== pk);
            cur.deletedPomoIds = delIds;
            cur.updatedAt = Date.now();
            localStorage.setItem(VAULT_LS_KEY, JSON.stringify(cur));
        } catch {}
        await loadPomodoroStats();
        await flushVault(false);
        await sendSquadHeartbeat(null, false, true);
        const durLabel = formatPomoLogDur(item);
        toast(`🗑 Deleted ${durLabel} session`);
    }
    function renderFocusLog() {
        const box = document.getElementById('focus-session-log');
        const badge = document.getElementById('focus-log-badge');
        const list = _pomo.todayLog || [];
        if (badge) badge.textContent = String(list.length);
        if (!box) return;
        if (!list.length) {
            box.innerHTML = '<div class="flog-empty">Complete a session to build today’s log.</div>';
            return;
        }
        const shown = list.slice(0, 20);
        box.innerHTML = shown.map((item, i) => {
            const durLabel = formatPomoLogDur(item);
            const autoTag = (item.autoSaved || item.partial) ? ' <span class="badge" style="font-size:0.56rem;padding:1px 5px;vertical-align:middle">auto</span>' : '';
            const t = item.completedAt ? new Date(item.completedAt) : null;
            const tStr = t ? t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: !_prefs.use24h }) : '';
            const task = item.task || 'Deep Focus';
            return `<div class="flog-item"><button type="button" class="flog-row" data-log-task="${esc(task)}" title="Tap to reuse label"><span class="flog-task">${typeof FocusSegments !== 'undefined' ? FocusSegments.renderLogTaskHTML(item) : esc(task)}${autoTag}</span><span class="flog-meta">${durLabel}${tStr ? ' · ' + tStr : ''}</span></button><button type="button" class="flog-del" data-del-idx="${i}" title="Delete session" aria-label="Delete ${esc(task)}">✕</button></div>`;
        }).join('');
        box.querySelectorAll('.flog-row').forEach(btn => {
            btn.onclick = () => {
                const inp = document.getElementById('focus-task-input');
                if (inp) { inp.value = btn.dataset.logTask; toast(`Label: ${btn.dataset.logTask}`); }
            };
        });
        box.querySelectorAll('.flog-del').forEach(btn => {
            btn.onclick = e => {
                e.stopPropagation();
                const it = shown[parseInt(btn.dataset.delIdx, 10)];
                if (it) deletePomoSession(it);
            };
        });
    }
    function renderGarden() {
        const sel = document.getElementById('garden-fruit-select');
        if (sel && !sel.options.length) {
            FRUITS.forEach(f => { const o = document.createElement('option'); o.value = f.id; o.textContent = `${f.emoji} ${f.name} (${f.stageTime}m)`; sel.appendChild(o); });
            sel.onchange = async () => { _pomo.fruitId = sel.value; await dbPut('focusGarden', { id: 'today_progress', date: todayLocal(), fruitId: _pomo.fruitId, minutes: _pomo.fruitProgressMin }); renderGarden(); };
        }
        const fruit = FRUITS.find(f => f.id === _pomo.fruitId) || FRUITS[0]; if (sel) sel.value = fruit.id;
        const pct = Math.min(1, _pomo.fruitProgressMin / fruit.stageTime), stageIdx = Math.min(STAGE_NAMES.length - 1, Math.floor(pct * (STAGE_NAMES.length - 1)));
        const svgBox = document.getElementById('desk-garden-svg');
        if (svgBox) {
            const stemH = 18 + pct * 78, topY = 104 - stemH;
            svgBox.innerHTML = `<svg viewBox="0 0 120 140" width="100%" height="100%">
                <path d="M30,104 L38,132 Q60,137 82,132 L90,104 Z" fill="#C98D5E"/>
                <rect x="26" y="98" width="68" height="9" rx="4" fill="#DEA778"/>
                <ellipse cx="60" cy="100" rx="28" ry="5" fill="#4E342E"/>
                <rect x="57" y="${topY}" width="6" height="${stemH}" rx="3" fill="#22C55E"/>
                ${pct > 0.15 ? `<ellipse cx="44" cy="${topY + stemH * 0.48}" rx="14" ry="6" fill="#4ADE80" transform="rotate(-24 44 ${topY + stemH * 0.48})"/>` : ''}
                ${pct > 0.35 ? `<ellipse cx="76" cy="${topY + stemH * 0.36}" rx="15" ry="6.5" fill="#22C55E" transform="rotate(24 76 ${topY + stemH * 0.36})"/>` : ''}
                ${pct > 0.55 ? `<circle cx="60" cy="${topY + 4}" r="18" fill="#16A34A" opacity="0.9"/>` : ''}
                ${pct >= 0.7 ? `<circle cx="51" cy="${topY + 4}" r="6" fill="${fruit.color}"/><circle cx="69" cy="${topY + 8}" r="5.5" fill="${fruit.color}"/>` : ''}
            </svg>`;
        }
        document.getElementById('desk-garden-stage').textContent = `${fruit.emoji} ${STAGE_NAMES[stageIdx]}`;
        document.getElementById('desk-garden-bar').style.width = `${Math.round(pct * 100)}%`;
        document.getElementById('desk-garden-sub').textContent = `${_pomo.fruitProgressMin} / ${fruit.stageTime} focus min to harvest`;
        const basket = document.getElementById('desk-garden-basket');
        const entries = Object.entries(_pomo.collection || {}).filter(([, n]) => n > 0);
        basket.innerHTML = entries.map(([id, n]) => { const f = FRUITS.find(x => x.id === id); return f ? `<span class="basket-chip">${f.emoji} ×${n}</span>` : ''; }).join('') || '<span style="color:var(--text-3);font-size:0.72rem">Finish a session to harvest!</span>';
    }

    /* ===== LIVE CLOCK (FIXED TABULAR SECONDS + REAL ANALOG + WORD) ===== */
    let _sweepRaf = null;
    function startSweepLoop() {
        if (_sweepRaf) { cancelAnimationFrame(_sweepRaf); _sweepRaf = null; }
        if (!_prefs.smoothSweep) return;
        const loop = () => {
            const d = new Date();
            if (typeof TabletAddons !== 'undefined') {
                if (_prefs.clockStyle === 'analog') TabletAddons.updateAnalogHands('ra', d, true);
                if (_standbyOpen && _prefs.standbyStyle === 'analog') TabletAddons.updateAnalogHands('sba', d, true);
            }
            if (_prefs.smoothSweep) _sweepRaf = requestAnimationFrame(loop);
        };
        _sweepRaf = requestAnimationFrame(loop);
    }

    function formatClockParts(d) {
        let h = d.getHours(); const ampm = h >= 12 ? 'PM' : 'AM';
        if (!_prefs.use24h) h = h % 12 || 12;
        const hh = _prefs.leadZero !== false ? String(h).padStart(2, '0') : String(h);
        return { hh, mm: String(d.getMinutes()).padStart(2, '0'), ss: String(d.getSeconds()).padStart(2, '0'), ampm: _prefs.use24h ? '' : ampm };
    }
    function dayProgressPct(d = new Date()) {
        const startM = (parseInt(_prefs.wakeHr ?? 6, 10)) * 60;
        const endM = (parseInt(_prefs.sleepHr ?? 23, 10)) * 60;
        if (endM <= startM) return Math.round(((d.getHours() * 60 + d.getMinutes()) / 1440) * 100);
        const curM = d.getHours() * 60 + d.getMinutes();
        return Math.max(0, Math.min(100, Math.round(((curM - startM) / (endM - startM)) * 100)));
    }
    function getClockSep() {
        const s = _prefs.clockSep;
        if (s === ' ') return ' ';
        return s || ':';
    }
    function formatSunTime(iso, fallback) {
        if (!iso) return fallback;
        try {
            const d = new Date(iso);
            if (isNaN(d)) return fallback;
            return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: !_prefs.use24h });
        } catch { return fallback; }
    }
    function formatTzTime(tz, d = new Date()) {
        try { return d.toLocaleTimeString('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: !_prefs.use24h }); }
        catch { return '--:--'; }
    }
    function buildClockAddonsHtml() {
        const now = new Date();
        const chips = [];
        if (_prefs.showDualTz) {
            chips.push(`<div class="w-clock-tz-strip">
                <span class="w-tz-chip"><b>NYC</b> <span data-tz="America/New_York">${formatTzTime('America/New_York', now)}</span></span>
                <span class="w-tz-chip"><b>LON</b> <span data-tz="Europe/London">${formatTzTime('Europe/London', now)}</span></span>
                <span class="w-tz-chip"><b>TOK</b> <span data-tz="Asia/Tokyo">${formatTzTime('Asia/Tokyo', now)}</span></span>
            </div>`);
        }
        if (_prefs.showClockSun) {
            const rise = formatSunTime(_weather?.sunrise, _prefs.use24h ? '06:42' : '6:42 AM');
            const set = formatSunTime(_weather?.sunset, _prefs.use24h ? '17:45' : '5:45 PM');
            chips.push(`<span class="w-clock-sun-pill">☀ ${rise}<span class="sun-sep">·</span>☾ ${set}</span>`);
        }
        if (_prefs.alarmEnabled && _prefs.alarmTime) {
            chips.push(`<span class="alarm-pill">⏰ ${esc(_prefs.alarmTime)}</span>`);
        }
        return chips.length ? `<div class="w-clock-addons-row">${chips.join('')}</div>` : '';
    }
    function buildBinaryCols(p, showSec) {
        const col = (id, bits) => `<div class="bin-col" data-bcol="${id}">${bits.map(b => `<i class="bin-dot" data-bit="${b}"></i>`).join('')}</div>`;
        const pair = (lbl, c1, b1, c2, b2) => `<div class="bin-pair"><div class="bin-pair-cols">${col(c1, b1)}${col(c2, b2)}</div><span class="bin-lbl">${lbl}</span></div>`;
        return `<div class="bin-grid">
            ${pair('H', 'h1', [2,1], 'h2', [8,4,2,1])}
            ${pair('M', 'm1', [4,2,1], 'm2', [8,4,2,1])}
            ${showSec ? pair('S', 's1', [4,2,1], 's2', [8,4,2,1]) : ''}
        </div>`;
    }
    function updateBinaryLEDs(p) {
        const hh = String(p.hh).padStart(2, '0');
        const mm = String(p.mm).padStart(2, '0');
        const ss = String(p.ss).padStart(2, '0');
        const vals = {
            h1: parseInt(hh[0], 10) || 0, h2: parseInt(hh[1], 10) || 0,
            m1: parseInt(mm[0], 10) || 0, m2: parseInt(mm[1], 10) || 0,
            s1: parseInt(ss[0], 10) || 0, s2: parseInt(ss[1], 10) || 0
        };
        document.querySelectorAll('.bin-col[data-bcol]').forEach(col => {
            const v = vals[col.dataset.bcol] ?? 0;
            col.querySelectorAll('.bin-dot').forEach(dot => {
                const bit = parseInt(dot.dataset.bit, 10);
                dot.classList.toggle('on', (v & bit) === bit);
            });
        });
    }
    let _lastAlarmKey = '';
    function updateAlarmState(d = new Date()) {
        const lbl = document.getElementById('alarm-status-lbl');
        const clr = document.getElementById('btn-clear-alarm');
        const card = lbl?.closest('.alarm-card');
        const inp = document.getElementById('opt-alarm-time');
        if (inp && _prefs.alarmTime && !inp.matches(':focus') && inp.value !== _prefs.alarmTime) {
            inp.value = _prefs.alarmTime;
        }
        if (!_prefs.alarmEnabled || !_prefs.alarmTime) {
            if (lbl) lbl.textContent = 'No alarm set';
            if (clr) clr.classList.add('hidden');
            if (card) card.classList.remove('armed');
            return;
        }
        const [ah, am] = _prefs.alarmTime.split(':').map(n => parseInt(n, 10));
        if (isNaN(ah) || isNaN(am)) return;
        const target = new Date(d);
        target.setHours(ah, am, 0, 0);
        if (target <= d) target.setDate(target.getDate() + 1);
        const diffMin = Math.max(1, Math.round((target - d) / 60000));
        const hrs = Math.floor(diffMin / 60), mins = diffMin % 60;
        const cd = hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
        if (lbl) lbl.textContent = `Alarm ${_prefs.alarmTime} • in ${cd}`;
        if (clr) clr.classList.remove('hidden');
        if (card) card.classList.add('armed');

        const hhmm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        const key = `${d.toDateString()}_${hhmm}`;
        if (hhmm === _prefs.alarmTime && d.getSeconds() < 5 && _lastAlarmKey !== key) {
            _lastAlarmKey = key;
            playChime(); setTimeout(playChime, 850);
            toast(`⏰ Alarm — ${_prefs.alarmTime}`);
            openModal('⏰ Desk Alarm', `
                <div style="text-align:center;padding:8px 0">
                    <div class="mono" style="font-size:2.4rem;font-weight:800;color:var(--accent)">${esc(_prefs.alarmTime)}</div>
                    <p style="color:var(--text-2);font-size:0.86rem;margin:8px 0 18px">Time to switch gears!</p>
                    <div style="display:flex;gap:10px;justify-content:center">
                        <button type="button" class="chip-btn" id="alm-snooze">Snooze 5m</button>
                        <button type="button" class="btn-solid" id="alm-dismiss" style="width:auto;padding:10px 22px">Dismiss</button>
                    </div>
                </div>`, b => {
                b.querySelector('#alm-snooze').onclick = () => {
                    const sn = new Date(Date.now() + 5 * 60000);
                    _prefs.alarmTime = `${String(sn.getHours()).padStart(2,'0')}:${String(sn.getMinutes()).padStart(2,'0')}`;
                    _prefs.alarmEnabled = true; savePrefs(); closeModal(); hydrateWidget('clock'); updateAlarmState(new Date());
                    toast(`Snoozed to ${_prefs.alarmTime}`);
                };
                b.querySelector('#alm-dismiss').onclick = () => {
                    _prefs.alarmEnabled = false; savePrefs(); closeModal(); hydrateWidget('clock'); updateAlarmState(new Date());
                };
            });
        }
    }

    let _lastTickMinute = -1;
    function tickClock(force = false) {
        if (document.hidden && !force) return;
        const d = new Date(), p = formatClockParts(d);
        const curMinKey = d.getFullYear() * 1e6 + d.getMonth() * 1e4 + d.getDate() * 100 + d.getHours() * 60 + d.getMinutes();
        const minChanged = force || curMinKey !== _lastTickMinute;
        const set = (id, v) => { const el = document.getElementById(id); if (el && el.textContent !== v) el.textContent = v; };
        if (_activeView === 'focus' || force) {
            set('focus-live-clock', `${p.hh}:${p.mm}:${p.ss}${p.ampm ? ' ' + p.ampm : ''}`);
        }

        if (minChanged) {
            _lastTickMinute = curMinKey;
            set('topbar-mini-clock', `${p.hh}:${p.mm}${p.ampm && _prefs.showAmpm !== false ? ' ' + p.ampm : ''}`);
            const grEl = document.getElementById('w-clock-greeting');
            if (grEl) { const gt = getGreeting(); if (grEl.textContent !== gt) grEl.textContent = gt; grEl.classList.toggle('hidden', _prefs.showGreeting === false); }
            const wk = (_prefs.showWeekNum && typeof TabletAddons !== 'undefined') ? ` • W${TabletAddons.getWeekNumber(d)}` : '';
            const fmtD = _prefs.dateFmt === 'iso'
                ? `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
                : _prefs.dateFmt === 'short'
                ? d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
                : d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
            set('w-clock-date', fmtD + wk);
            const dp = dayProgressPct(d);
            const dpBar = document.getElementById('w-day-prog-fill'); if (dpBar) dpBar.style.width = `${dp}%`;
            set('w-day-prog-lbl', `${dp}% of day`);
            document.querySelectorAll('[data-tz]').forEach(el => {
                try { el.textContent = d.toLocaleTimeString('en-US', { timeZone: el.dataset.tz, hour: '2-digit', minute: '2-digit', hour12: !_prefs.use24h }); } catch {}
            });
            updateAlarmState(d);
        }

        const style = _prefs.clockStyle;
        if (style === 'flip') {
            flipSplitFlap('flip-hh', p.hh, force && !document.getElementById('flip-hh')?.dataset.val);
            flipSplitFlap('flip-mm', p.mm, force && !document.getElementById('flip-mm')?.dataset.val);
            const fap = document.getElementById('flip-ampm');
            if (fap) {
                fap.textContent = p.ampm;
                fap.classList.toggle('hidden', !p.ampm || _prefs.showAmpm === false);
            }
            if (_prefs.showSeconds !== false) flipSplitFlap('flip-ss', p.ss, false);
        } else if (style === 'analog') {
            if (typeof TabletAddons !== 'undefined' && !_prefs.smoothSweep) TabletAddons.updateAnalogHands('ra', d, false);
            if (minChanged || _prefs.showSeconds !== false) {
                set('ra-dig-readout', `${p.hh}:${p.mm}${_prefs.showSeconds ? ':' + p.ss : ''}${p.ampm && _prefs.showAmpm !== false ? ' ' + p.ampm : ''}`);
            }
        } else if (style === 'word') {
            if (minChanged && typeof TabletAddons !== 'undefined') set('w-word-text', TabletAddons.formatWordClock(d));
            if (minChanged || _prefs.showSeconds !== false) set('w-word-exact', `${p.hh}:${p.mm}${_prefs.showSeconds ? ':' + p.ss : ''}${p.ampm ? ' ' + p.ampm : ''}`);
        } else if (style === 'stacked') {
            if (minChanged) {
                set('stk-h', p.hh); set('stk-m', p.mm);
                const ap = document.getElementById('stk-ampm');
                if (ap) { ap.textContent = p.ampm; ap.classList.toggle('hidden', !p.ampm || _prefs.showAmpm === false); }
            }
            if (_prefs.showSeconds !== false && _prefs.secStyle !== 'off') set('stk-s', p.ss);
        } else if (style === 'matrix') {
            if (minChanged) {
                set('mx-h', p.hh); set('mx-m', p.mm);
                const ap = document.getElementById('mx-ampm');
                if (ap) { ap.textContent = p.ampm; ap.classList.toggle('hidden', !p.ampm || _prefs.showAmpm === false); }
            }
            if (_prefs.showSeconds !== false && _prefs.secStyle !== 'off') set('mx-s', p.ss);
        } else if (style === 'binary') {
            updateBinaryLEDs(p);
            set('bin-dec', `${p.hh}:${p.mm}${_prefs.showSeconds !== false && _prefs.secStyle !== 'off' ? ':' + p.ss : ''}${p.ampm && _prefs.showAmpm !== false ? ' ' + p.ampm : ''}`);
        } else {
            if (minChanged) {
                set('w-dig-h', p.hh);
                set('w-dig-m', p.mm);
                const ap = document.getElementById('w-dig-ampm');
                if (ap) { ap.textContent = p.ampm; ap.classList.toggle('hidden', !p.ampm || _prefs.showAmpm === false); }
            }
            if (_prefs.showSeconds !== false && _prefs.secStyle !== 'off') {
                set('w-dig-sec', p.ss);
                set('w-dig-sec-inline', `:${p.ss}`);
                set('w-dig-sec-ring-txt', p.ss);
                const ringFg = document.getElementById('w-sec-ring-fg');
                if (ringFg) ringFg.setAttribute('stroke-dashoffset', (113.1 * (1 - d.getSeconds() / 60)).toFixed(2));
            }
        }

        if (_standbyOpen) {
            if (_prefs.standbyStyle === 'analog' && typeof TabletAddons !== 'undefined') {
                if (!_prefs.smoothSweep) TabletAddons.updateAnalogHands('sba', d, false);
            } else if (_prefs.standbyStyle === 'flip') {
                flipSplitFlap('sbf-hh', p.hh, false);
                flipSplitFlap('sbf-mm', p.mm, false);
                const sbap = document.getElementById('sbf-ampm');
                if (sbap) {
                    sbap.textContent = p.ampm;
                    sbap.classList.toggle('hidden', !p.ampm || _prefs.showAmpm === false);
                }
                if (_prefs.showSeconds !== false) flipSplitFlap('sbf-ss', p.ss, false);
            } else {
                if (minChanged) set('sb-clock', `${p.hh}:${p.mm}`);
                set('sb-seconds', p.ss);
            }
            if (minChanged) {
                set('sb-date', d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }));
                if (_prefs.drift) {
                    document.getElementById('standby-inner').style.transform = `translate(${Math.round((Math.random()-0.5)*14)}px, ${Math.round((Math.random()-0.5)*10)}px)`;
                }
            }
        }
    }

    /* ===== BENTO WIDGET GRID ===== */
    function renderWidgetGrid() {
        const grid = document.getElementById('widget-grid'), empty = document.getElementById('widget-empty-state');
        if (!grid) return;
        grid.classList.toggle('editing', _editMode);
        if (!_prefs.widgets.length) { grid.innerHTML = ''; empty.classList.remove('hidden'); return; }
        empty.classList.add('hidden');
        const frag = document.createDocumentFragment();

        _prefs.widgets.forEach((w, idx) => {
            const def = WIDGET_DEFS.find(d => d.id === w.id); if (!def) return;
            const size = w.size || def.defaultSize;
            const tint = w.tint || 'default';
            const card = document.createElement('article');
            card.className = 'widget-card';
            card.dataset.id = w.id; card.dataset.size = size; card.dataset.tint = tint; card.dataset.idx = idx;
            if (w.color) {
                card.style.background = `linear-gradient(145deg, ${hexAlpha(w.color, 0.32)}, rgba(10,12,20,0.88))`;
                card.style.borderColor = hexAlpha(w.color, 0.55);
            }
            if (w.textColor) {
                card.style.setProperty('--text', w.textColor);
                card.style.setProperty('--text-2', hexAlpha(w.textColor, 0.74));
                card.style.setProperty('--text-3', hexAlpha(w.textColor, 0.52));
                card.style.color = w.textColor;
            }

            const isSelected = _editMode && _swapIdx === idx;
            const isTarget = _editMode && _swapIdx !== null && _swapIdx !== idx;
            if (isSelected) card.classList.add('swap-selected');
            else if (isTarget) card.classList.add('swap-target');
            const reorderLabel = isSelected ? '✓ Picked' : (isTarget ? '⇄ Swap' : '⇄ Reorder');
            const reorderCls = isSelected ? 'w-reorder-btn is-selected' : (isTarget ? 'w-reorder-btn is-target' : 'w-reorder-btn');

            const tStyle = w.titleColor ? ` style="color:${esc(w.titleColor)} !important"` : '';
            card.innerHTML = `
                <div class="w-edit-bar">
                    <button type="button" class="${reorderCls}" title="${isSelected ? 'Cancel swap' : (isTarget ? 'Swap places with selected widget' : 'Select widget to reorder')}" data-act="reorder">${reorderLabel}</button>
                    <button type="button" title="Cycle size" data-act="resize">⤢ ${SIZE_LABEL[size] || '1×1'}</button>
                    <button type="button" class="${(tint !== 'default' || w.color || w.textColor || w.titleColor) ? 'has-tint' : ''}" title="Widget color, text & position" data-act="tint">◐</button>
                    <button type="button" title="Hide" data-act="hide">✕</button>
                </div>
                <div class="w-head">
                    <span class="w-title"${tStyle}>${def.emoji} ${def.title}</span>
                    <div class="w-actions" id="wa-${w.id}"></div>
                </div>
                <div class="w-body" id="wb-${w.id}"></div>
            `;

            card.querySelector('[data-act="resize"]').onclick = e => {
                e.stopPropagation();
                pushEditUndo();
                w.size = SIZE_CYCLE[(SIZE_CYCLE.indexOf(size) + 1) % SIZE_CYCLE.length];
                _prefs.presetId = 'custom'; savePrefs(); renderWidgetGrid(); renderPresetChips();
            };
            card.querySelector('[data-act="tint"]').onclick = e => {
                e.stopPropagation();
                openWidgetColorPop(idx, e.currentTarget);
            };
            card.querySelector('[data-act="hide"]').onclick = e => {
                e.stopPropagation();
                pushEditUndo();
                _swapIdx = null; closeWidgetColorPop();
                _prefs.widgets = _prefs.widgets.filter(x => x.id !== w.id);
                _prefs.presetId = 'custom'; savePrefs(); updateEditBanner(); renderWidgetGrid(); renderStudioWidgetToggles(); renderPresetChips();
                toast(`Hidden “${def.title}” — tap Undo to restore`);
            };

            if (_editMode) {
                card.querySelector('[data-act="reorder"]').onclick = e => {
                    e.stopPropagation();
                    if (_swapIdx === null) {
                        _swapIdx = idx;
                        updateEditBanner();
                        renderWidgetGrid();
                        toast(`Selected “${def.title}” — tap Swap on another widget`);
                    } else if (_swapIdx === idx) {
                        _swapIdx = null;
                        updateEditBanner();
                        renderWidgetGrid();
                        toast('Swap cancelled');
                    } else {
                        const fromW = _prefs.widgets[_swapIdx];
                        const toW = _prefs.widgets[idx];
                        if (!fromW || !toW) { _swapIdx = null; updateEditBanner(); renderWidgetGrid(); return; }
                        pushEditUndo();
                        const fromTitle = WIDGET_DEFS.find(d => d.id === fromW.id)?.title || fromW.id;
                        const toTitle = def.title;
                        _prefs.widgets[_swapIdx] = toW;
                        _prefs.widgets[idx] = fromW;
                        _swapIdx = null;
                        _prefs.presetId = 'custom';
                        savePrefs();
                        updateEditBanner();
                        renderWidgetGrid();
                        toast(`Swapped “${fromTitle}” ⇄ “${toTitle}”`);
                    }
                };
            }

            frag.appendChild(card);
        });
        grid.replaceChildren(frag);
        _prefs.widgets.forEach(w => hydrateWidget(w.id));
        tickClock(true);
    }

    function hydrateWidget(id) {
        const body = document.getElementById(`wb-${id}`), acts = document.getElementById(`wa-${id}`);
        if (!body) return;
        const map = {
            clock: renderClockWidget, weather: renderWeatherWidget, pomodoro: renderPomoWidget,
            quote: renderQuoteWidget, todos: renderTodosWidget, goals: renderGoalsWidget,
            dock: renderDockWidget, soundboard: renderSoundWidget, calendar: renderMiniCalWidget,
            progress: renderProgressWidget, agenda: renderAgendaWidget, notes: renderNotesWidget,
            milestones: renderMilestonesWidget, games: renderGamesWidget, habits: renderHabitsWidget,
            breath: renderBreathWidget, finance: renderFinanceWidget, stopwatch: renderStopwatchWidget,
            timeblock: (b, a) => TabletAddons?.renderTimeblockWidget(b, a),
            eisenhower: (b, a) => TabletAddons?.renderEisenhowerWidget(b, a),
            flashcards: (b, a) => TabletAddons?.renderFlashcardsWidget(b, a, openModal, closeModal, toast),
            calculator: (b) => TabletAddons?.renderCalcWidget(b),
            energy: (b, a) => TabletAddons?.renderEnergyWidget(b, a),
            habitsgrid: (b, a) => TabletAddons?.renderHabitGridWidget(b, a),
            scratchpad: (b, a) => TabletAddons?.renderScratchpadWidget(b, a, toast),
            quickconvert: (b) => TabletAddons?.renderConverterWidget(b),
            dailywin: (b, a) => TabletAddons?.renderDailyWinsWidget(b, a),
            pacer: (b, a) => TabletAddons?.renderTypingPacerWidget(b, a),
            weekplan: (b, a) => TabletAddons?.renderWeekPlanWidget(b, a),
            cheatsheet: (b, a) => TabletAddons?.renderCheatSheetWidget(b, a),
            rhythmgauge: (b, a) => TabletAddons?.renderRhythmGaugeWidget(b, a, () => _prefs),
            capture: (b, a) => TabletAddons?.renderCaptureWidget(b, a, async txt => {
                await dbPut('todos', { id: 'td_' + Date.now(), text: txt, title: txt, done: false, createdAt: Date.now() });
                hydrateWidget('todos'); toast('Moved to Tasks');
            }, toast),
            pacing: (b, a) => TabletAddons?.renderPacingWidget(b, a, openModal, closeModal),
            routines: (b, a) => TabletAddons?.renderRoutinesWidget(b, a),
            metrics: (b, a) => {
                const quota = Math.max(30, parseInt(_prefs.dailyQuotaMin || 240, 10));
                _scoreCache.focusPct = Math.min(100, Math.round((_pomo.minsToday / quota) * 100));
                _scoreCache.waterPct = Math.min(100, Math.round(((_habits.water || 0) / 8) * 100));
                _scoreCache.gamesDone = parseInt(document.getElementById('games-today-count')?.textContent || '0', 10) || 0;
                TabletAddons?.renderMetricsWidget(b, a, () => _scoreCache);
                dbGetAll('todos').then(all => {
                    const tot = all.length, done = all.filter(t => t.done).length;
                    const tPct = tot ? Math.round((done / tot) * 100) : 0;
                    if (tPct !== _scoreCache.taskPct) {
                        _scoreCache.taskPct = tPct;
                        TabletAddons?.renderMetricsWidget(b, a, () => _scoreCache);
                    }
                }).catch(() => {});
            },
            focuspulse: (b, a) => TabletAddons?.renderFocusPulseWidget(b, a, () => dbGetAll('pomodoro')),
            affirmation: (b, a) => TabletAddons?.renderAffirmationWidget(b, a, openModal, closeModal, toast),
            studylinks: (b, a) => TabletAddons?.renderStudyLinksWidget(b, a, openModal, closeModal, toast),
            quickdecide: (b, a) => TabletAddons?.renderQuickDecideWidget(b, a),
            yeararc: (b, a) => TabletAddons?.renderYearArcWidget(b, a, () => _prefs),
            squad: (b, a) => {
                a.innerHTML = `<button class="link-btn" id="w-sq-open">Open →</button>`;
                a.querySelector('#w-sq-open').onclick = () => switchView('squad');
                renderSquadMiniWidget(b);
                if (!_squadData) fetchSquadData();
            }
        };
        map[id]?.(body, acts);
    }

    function renderClockWidget(body, acts) {
        acts.innerHTML = `
            <button class="w-icon-btn" title="Cycle Clock Mode" id="w-clk-mode">◷</button>
            <button class="w-icon-btn" title="StandBy" id="w-clk-sb">☾</button>`;
        acts.querySelector('#w-clk-sb').onclick = openStandBy;
        acts.querySelector('#w-clk-mode').onclick = () => {
            const modes = ['editorial', 'analog', 'flip', 'digital', 'word', 'stacked', 'matrix', 'binary'];
            _prefs.clockStyle = modes[(modes.indexOf(_prefs.clockStyle) + 1) % modes.length];
            savePrefs(); hydrateWidget('clock'); tickClock(true); startSweepLoop();
            document.querySelectorAll('#studio-clock-style button').forEach(b => b.classList.toggle('active', b.dataset.clock === _prefs.clockStyle));
            toast(`Clock: ${_prefs.clockStyle}`);
        };

        const style = _prefs.clockStyle;
        const sepChar = esc(getClockSep());
        const showSec = _prefs.showSeconds !== false && _prefs.secStyle !== 'off';
        const showDayBar = _prefs.showDayBar !== false;
        const addonsHtml = buildClockAddonsHtml();
        const subrowHtml = `
            <div class="w-clock-subrow">
                <span id="w-clock-date">—</span>
                ${showDayBar ? `<div class="w-day-mini-bar"><i id="w-day-prog-fill" style="width:${dayProgressPct()}%"></i></div><span class="mono" id="w-day-prog-lbl" style="font-size:0.7rem;color:var(--text-3)">${dayProgressPct()}%</span>` : ''}
            </div>`;

        // REAL CENTERPIECE ANALOG CLOCK MODE
        if (style === 'analog' && typeof TabletAddons !== 'undefined') {
            body.innerHTML = `
                <div class="real-analog-layout">
                    ${TabletAddons.buildAnalogSVG(_prefs.analogSkin || 'swiss', _prefs, 'real-analog-svg', 'ra')}
                    <div class="real-analog-meta">
                        <div class="w-greeting" id="w-clock-greeting">${esc(getGreeting())}</div>
                        <div class="real-analog-digital" id="ra-dig-readout">--:--</div>
                        <span id="w-clock-date" style="font-size:0.8rem;color:var(--text-2)">—</span>
                        ${showDayBar ? `<div class="w-day-mini-bar" style="max-width:none"><i id="w-day-prog-fill" style="width:${dayProgressPct()}%"></i></div><span class="mono" id="w-day-prog-lbl" style="font-size:0.68rem;color:var(--text-3)">${dayProgressPct()}% of day</span>` : ''}
                        ${addonsHtml}
                    </div>
                </div>`;
            TabletAddons.updateAnalogHands('ra', new Date(), _prefs.smoothSweep);
            return;
        }

        // WORD CLOCK MODE
        if (style === 'word' && typeof TabletAddons !== 'undefined') {
            body.innerHTML = `
                <div class="w-clock-wrap">
                    <div class="w-clock-main">
                        <div class="w-greeting" id="w-clock-greeting">${esc(getGreeting())}</div>
                        <div class="w-clock-face-box"><div class="w-word-clock" id="w-word-text">${esc(TabletAddons.formatWordClock())}</div></div>
                        <div class="w-clock-subrow"><span class="mono" id="w-word-exact">--:--</span><span>•</span><span id="w-clock-date">—</span></div>
                    </div>${addonsHtml}
                </div>`;
            return;
        }

        // REAL 3D MECHANICAL SPLIT-FLAP CLOCK MODE
        if (style === 'flip') {
            const fp = formatClockParts(new Date());
            const ampmBadge = (!_prefs.use24h && _prefs.showAmpm !== false)
                ? `<span class="sf-ampm" id="flip-ampm">${fp.ampm}</span>`
                : `<span class="sf-ampm hidden" id="flip-ampm"></span>`;
            body.innerHTML = `
                <div class="w-clock-wrap">
                    <div class="w-clock-main">
                        <div class="w-greeting" id="w-clock-greeting">${esc(getGreeting())}</div>
                        <div class="w-clock-face-box"><div class="flip-group">
                            ${buildSplitFlapUnit('flip-hh', fp.hh, 'sf-md', ampmBadge)}
                            <span class="sf-sep ${_prefs.blinkColon ? 'blink' : ''}">${sepChar}</span>
                            ${buildSplitFlapUnit('flip-mm', fp.mm, 'sf-md')}
                            ${showSec ? buildSplitFlapUnit('flip-ss', fp.ss, 'sf-sm') : ''}
                        </div></div>
                        ${subrowHtml}
                    </div>${addonsHtml}
                </div>`;
            return;
        }

        // MODE 6: ARCHITECTURAL STACKED POSTER CLOCK
        if (style === 'stacked') {
            const p0 = formatClockParts(new Date());
            body.innerHTML = `
                <div class="w-clock-wrap">
                    <div class="w-clock-main">
                        <div class="w-greeting" id="w-clock-greeting">${esc(getGreeting())}</div>
                        <div class="w-clock-face-box">
                            <div class="w-clock-stacked">
                                <div class="stk-stack">
                                    <span class="stk-hr" id="stk-h">${p0.hh}</span>
                                    <div class="stk-min-row">
                                        <span class="stk-sep ${_prefs.blinkColon ? 'blink' : ''}">${sepChar}</span>
                                        <span class="stk-min" id="stk-m">${p0.mm}</span>
                                    </div>
                                </div>
                                ${(showSec || p0.ampm) ? `<div class="stk-side">
                                    ${showSec ? `<span class="stk-sec" id="stk-s">${p0.ss}</span>` : ''}
                                    <span class="w-ampm-pill ${(!p0.ampm || _prefs.showAmpm === false) ? 'hidden' : ''}" id="stk-ampm" style="padding:0">${p0.ampm}</span>
                                </div>` : ''}
                            </div>
                        </div>
                        ${subrowHtml}
                    </div>${addonsHtml}
                </div>`;
            return;
        }

        // MODE 7: DOT MATRIX LED SCOREBOARD CLOCK
        if (style === 'matrix') {
            const p0 = formatClockParts(new Date());
            body.innerHTML = `
                <div class="w-clock-wrap">
                    <div class="w-clock-main">
                        <div class="w-greeting" id="w-clock-greeting">${esc(getGreeting())}</div>
                        <div class="w-clock-face-box">
                            <div class="w-clock-matrix">
                                <div class="mx-digits">
                                    <span id="mx-h">${p0.hh}</span><span class="w-colon ${_prefs.blinkColon ? 'blink' : ''}">${sepChar}</span><span id="mx-m">${p0.mm}</span>${showSec ? `<span class="mx-sec" id="mx-s">${p0.ss}</span>` : ''}
                                </div>
                                <div class="mx-meta">
                                    <span class="mx-tag">LED</span>
                                    <span class="mx-ampm ${(!p0.ampm || _prefs.showAmpm === false) ? 'hidden' : ''}" id="mx-ampm">${p0.ampm}</span>
                                </div>
                            </div>
                        </div>
                        ${subrowHtml}
                    </div>${addonsHtml}
                </div>`;
            return;
        }

        // MODE 8: BINARY BCD LED WATCH CLOCK
        if (style === 'binary') {
            const p0 = formatClockParts(new Date());
            body.innerHTML = `
                <div class="w-clock-wrap">
                    <div class="w-clock-main">
                        <div class="w-greeting" id="w-clock-greeting">${esc(getGreeting())}</div>
                        <div class="w-clock-face-box">
                            <div class="w-clock-binary">
                                ${buildBinaryCols(p0, showSec)}
                                <div class="bin-readout">
                                    <span class="bin-dec" id="bin-dec">${p0.hh}:${p0.mm}${showSec ? ':' + p0.ss : ''}${p0.ampm && _prefs.showAmpm !== false ? ' ' + p0.ampm : ''}</span>
                                    <span class="bin-sub">BCD Binary</span>
                                </div>
                            </div>
                        </div>
                        ${subrowHtml}
                    </div>${addonsHtml}
                </div>`;
            updateBinaryLEDs(p0);
            return;
        }

        // EDITORIAL / MONO DIGITAL (FIXED CRISP TABULAR SECONDS!)
        const pNow = formatClockParts(new Date());
        const secStyle = _prefs.secStyle || 'badge';
        const cls = style === 'editorial' ? 'w-time-editorial' : 'w-time-digital';
        const apCls = (!pNow.ampm || _prefs.showAmpm === false) ? 'w-ampm-pill hidden' : 'w-ampm-pill';
        let inlineSecHtml = '';
        let sideStackHtml = '';
        if (showSec && secStyle === 'inline') {
            inlineSecHtml = `<span class="w-sec-inline" id="w-dig-sec-inline">:${pNow.ss}</span>`;
            sideStackHtml = `<div class="w-time-side-stack"><span class="${apCls}" id="w-dig-ampm">${pNow.ampm}</span></div>`;
        } else if (showSec && secStyle === 'ring') {
            sideStackHtml = `
                <div class="w-time-side-stack" style="align-items:center">
                    <div class="w-sec-ring">
                        <svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="18" class="bg"/><circle cx="21" cy="21" r="18" class="fg" id="w-sec-ring-fg" stroke-dasharray="113.1" stroke-dashoffset="0"/></svg>
                        <span id="w-dig-sec-ring-txt">${pNow.ss}</span>
                    </div>
                    <span class="${apCls}" id="w-dig-ampm" style="padding:0">${pNow.ampm}</span>
                </div>`;
        } else {
            sideStackHtml = `
                <div class="w-time-side-stack">
                    ${showSec ? `<span class="w-sec-badge" id="w-dig-sec">${pNow.ss}</span>` : ''}
                    <span class="${apCls}" id="w-dig-ampm">${pNow.ampm}</span>
                </div>`;
        }

        body.innerHTML = `
            <div class="w-clock-wrap">
                <div class="w-clock-main">
                    <div class="w-greeting" id="w-clock-greeting">${esc(getGreeting())}</div>
                    <div class="w-clock-face-box w-clock-time-row">
                        <div class="${cls}">
                            <span id="w-dig-h">${pNow.hh}</span><span class="w-colon ${_prefs.blinkColon ? 'blink' : ''}">${sepChar}</span><span id="w-dig-m">${pNow.mm}</span>${inlineSecHtml}
                        </div>
                        ${sideStackHtml}
                    </div>
                    ${subrowHtml}
                </div>${addonsHtml}
            </div>`;
    }

    function renderWeatherWidget(body, acts) {
        acts.innerHTML = `<button class="w-icon-btn" title="Refresh" id="w-wx-ref">↻</button>`;
        acts.querySelector('#w-wx-ref').onclick = () => { fetchWeather(_prefs.city, true); toast('Updating weather…'); };
        if (!_weather) {
            body.innerHTML = `<div class="weather-wrap" style="justify-content:center;color:var(--text-3);font-size:0.82rem">Fetching ${esc(_prefs.city)}…<br><small>Change city in Studio → Surface</small></div>`;
            fetchWeather(_prefs.city);
            return;
        }
        const [ico, label] = weatherCodeMeta(_weather.code);
        body.innerHTML = `
            <div class="weather-wrap">
                <div class="weather-top">
                    <div>
                        <div class="weather-temp">${_weather.temp}°</div>
                        <div class="weather-desc">${label}</div>
                    </div>
                    <span class="weather-ico">${ico}</span>
                </div>
                <div class="weather-meta">
                    <span class="weather-pill">${esc(_weather.city)}</span>
                    <span class="weather-pill">H:${_weather.high}° L:${_weather.low}°</span>
                    <span class="weather-pill">💧${_weather.humidity}%</span>
                </div>
            </div>`;
    }

    function renderDockWidget(body, acts) {
        acts.innerHTML = `<button class="w-icon-btn" title="Add Shortcut" id="w-dock-add">＋</button>`;
        acts.querySelector('#w-dock-add').onclick = () => {
            openModal('Add App Shortcut', `
                <form class="stack-form" id="dock-form" autocomplete="off">
                    <div class="form-row">
                        <input type="text" id="dk-em" value="🔗" maxlength="4" style="max-width:64px;text-align:center">
                        <input type="text" id="dk-name" placeholder="Name (e.g. GitHub)" required maxlength="20">
                    </div>
                    <input type="url" id="dk-url" placeholder="https://…" required>
                    <button type="submit" class="btn-solid">Add to Dock</button>
                </form>`, b => {
                b.querySelector('#dock-form').onsubmit = e => {
                    e.preventDefault();
                    _dockLinks.push({ emoji: b.querySelector('#dk-em').value.trim() || '🔗', name: b.querySelector('#dk-name').value.trim(), url: b.querySelector('#dk-url').value.trim() });
                    saveJSON(DOCK_KEY, _dockLinks); closeModal(); hydrateWidget('dock');
                };
            });
        };
        body.innerHTML = `<div class="dock-grid">${_dockLinks.map((l, i) => `
            <a class="dock-tile" href="${esc(l.url)}" target="_blank" rel="noopener" data-didx="${i}">
                <span class="dock-em">${esc(l.emoji)}</span>
                <span class="dock-name">${esc(l.name)}</span>
            </a>`).join('')}</div>`;
        if (_editMode) {
            body.querySelectorAll('.dock-tile').forEach(a => {
                a.onclick = e => {
                    e.preventDefault();
                    const i = parseInt(a.dataset.didx, 10);
                    _dockLinks.splice(i, 1); saveJSON(DOCK_KEY, _dockLinks); hydrateWidget('dock'); toast('Shortcut removed');
                };
            });
        }
    }

    function renderProgressWidget(body) {
        const now = new Date();
        const dayP = Math.round(((now.getHours() * 60 + now.getMinutes()) / 1440) * 100);
        const dow = (now.getDay() + 6) % 7;
        const weekP = Math.round(((dow + now.getHours() / 24) / 7) * 100);
        const dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        const monthP = Math.round(((now.getDate() - 1 + now.getHours() / 24) / dim) * 100);
        const startY = new Date(now.getFullYear(), 0, 1);
        const endY = new Date(now.getFullYear() + 1, 0, 1);
        const yearP = Math.round(((now - startY) / (endY - startY)) * 100);
        const items = [['Today', dayP], ['This Week', weekP], ['This Month', monthP], [`${now.getFullYear()}`, yearP]];
        body.innerHTML = `<div class="prog-list">${items.map(([lbl, pct]) => `
            <div class="prog-row"><div class="prog-top"><span>${lbl}</span><span>${pct}%</span></div><div class="prog-track"><i style="width:${pct}%"></i></div></div>`).join('')}</div>`;
    }

    function renderPomoWidget(body, acts) {
        const quota = Math.max(30, parseInt(_prefs.dailyQuotaMin || 240, 10));
        const qPct = Math.min(100, Math.round((_pomo.minsToday / quota) * 100));
        acts.innerHTML = `<span class="quota-chip" title="Daily Focus Quota">${qPct}% quota</span><button class="w-icon-btn" id="w-pomo-open">⤢</button>`;
        acts.querySelector('#w-pomo-open').onclick = () => switchView('focus');
        body.innerHTML = `<div class="w-pomo-wrap"><div class="mini-pomo-ring"><svg viewBox="0 0 100 100" width="84" height="84"><g transform="rotate(-90 50 50)"><circle cx="50" cy="50" r="42" class="ring-bg"/><circle cx="50" cy="50" r="42" id="mini-pomo-arc" class="ring-fg" stroke="#8B7CFF" stroke-dasharray="263.89" stroke-dashoffset="263.89"/></g></svg><span class="mini-pomo-time" id="mini-pomo-time">${fmtMMSS(_pomo.remaining)}</span></div><div class="mini-pomo-side"><div class="mini-pomo-presets">${[15,25,45,60].map(m => `<button class="mp-btn ${_pomo.focusMin===m?'active':''}" data-min="${m}">${m}m</button>`).join('')}</div><div class="mini-pomo-btns"><button class="btn-solid" id="mini-pomo-toggle">${_pomo.running?'⏸ Pause':'▶ Start'}</button><button class="w-icon-btn" style="height:34px;width:34px;flex-shrink:0" id="mini-pomo-rst">↻</button></div></div></div>`;
        body.querySelectorAll('.mp-btn').forEach(b => b.onclick = () => setPomoMode('focus', parseInt(b.dataset.min, 10)));
        body.querySelector('#mini-pomo-toggle').onclick = togglePomo;
        body.querySelector('#mini-pomo-rst').onclick = resetPomo;
        updatePomoUI();
    }

    function renderQuoteWidget(body, acts) {
        acts.innerHTML = `<button class="w-icon-btn" id="w-q-next">↻</button>`;
        acts.querySelector('#w-q-next').onclick = () => { _quoteState.pinned = null; _qIndex++; updateQuoteDisplays(); };
        const q = getCurrentDeskQuote();
        body.innerHTML = `<div class="w-quote-body"><p class="w-quote-text" id="w-quote-text">“${esc(q.text)}”</p><div class="w-quote-foot"><span class="w-quote-author" id="w-quote-author">— ${esc(q.author||'Unknown')}</span><button class="link-btn" id="w-q-all">Quotes →</button></div></div>`;
        body.querySelector('#w-q-all').onclick = () => switchView('quotes');
    }

    async function renderTodosWidget(body, acts) {
        acts.innerHTML = `<button class="w-icon-btn" id="w-td-open">⤢</button>`;
        acts.querySelector('#w-td-open').onclick = () => switchView('planner');
        const todos = (await dbGetAll('todos')).sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0));
        body.innerHTML = `<form class="inline-form" id="w-td-form" autocomplete="off"><input type="text" placeholder="Quick task…" maxlength="80" required><button type="submit" class="btn-solid btn-sm">＋</button></form><div class="list-scroll" id="w-td-list"></div>`;
        const list = body.querySelector('#w-td-list');
        if (!todos.length) list.innerHTML = `<span style="font-size:0.78rem;color:var(--text-3)">Clear slate! Add a task above.</span>`;
        todos.slice(0, 8).forEach(t => {
            const row = document.createElement('div'); row.className = 'todo-row' + (t.done ? ' done' : '');
            row.innerHTML = `<button class="todo-check">${t.done ? '✓' : ''}</button><span class="todo-txt">${esc(t.text || t.title || '')}</span><button class="row-del">✕</button>`;
            row.querySelector('.todo-check').onclick = async () => { t.done = !t.done; await dbPut('todos', t); hydrateWidget('todos'); if (_activeView === 'planner') renderPlannerView(); };
            row.querySelector('.row-del').onclick = async () => { await dbRemove('todos', t.id); hydrateWidget('todos'); if (_activeView === 'planner') renderPlannerView(); };
            list.appendChild(row);
        });
        body.querySelector('#w-td-form').onsubmit = async e => {
            e.preventDefault(); const inp = e.target.querySelector('input'); if (!inp.value.trim()) return;
            await dbPut('todos', { id: 'td_' + Date.now(), text: inp.value.trim(), done: false, date: todayLocal(), createdAt: Date.now() });
            inp.value = ''; hydrateWidget('todos'); if (_activeView === 'planner') renderPlannerView();
        };
    }

    async function renderMiniCalWidget(body, acts) {
        const now = new Date(), y = now.getFullYear(), m = now.getMonth(), todayD = now.getDate();
        acts.innerHTML = `<button class="link-btn" id="w-cal-open">${now.toLocaleDateString('en-IN', { month: 'short' })} →</button>`;
        acts.querySelector('#w-cal-open').onclick = () => switchView('calendar');
        const rems = await dbGetAll('reminders'), remSet = new Set(rems.map(r => r.date));
        const holSet = new Set((typeof Utils !== 'undefined' ? Utils.PUBLIC_HOLIDAYS_2026 : []).map(h => h.date));
        const first = new Date(y, m, 1).getDay(), dim = new Date(y, m + 1, 0).getDate();
        let html = ['S','M','T','W','T','F','S'].map(x => `<div class="mcal-hd">${x}</div>`).join('');
        for (let i = 0; i < first; i++) html += `<div class="mcal-day other"></div>`;
        for (let d = 1; d <= dim; d++) {
            const ds = `${y}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
            html += `<div class="mcal-day${d===todayD?' today':''}${remSet.has(ds)||holSet.has(ds)?' has-dot':''}" data-ds="${ds}">${d}</div>`;
        }
        body.innerHTML = `<div class="mini-cal-grid">${html}</div>`;
        body.querySelectorAll('[data-ds]').forEach(c => { c.onclick = () => { _calSelected = c.dataset.ds; switchView('calendar'); }; });
    }

    async function renderGoalsWidget(body, acts) {
        acts.innerHTML = `<button class="w-icon-btn" id="w-g-open">⤢</button>`;
        acts.querySelector('#w-g-open').onclick = () => switchView('planner');
        const goals = (await dbGetAll('goals')).filter(g => !g.completed);
        const listData = goals.filter(g => g.tier === 'daily').length ? goals.filter(g => g.tier === 'daily') : goals.slice(0, 4);
        const avg = listData.length ? Math.round(listData.reduce((s, g) => s + Math.min(1, (g.current || 0) / Math.max(1, g.total || 1)), 0) / listData.length * 100) : 0;
        body.innerHTML = `<div class="w-goals-top"><div class="w-goal-ring"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" class="ring-bg"/><circle cx="30" cy="30" r="24" class="ring-fg" stroke-dasharray="150.8" stroke-dashoffset="${(150.8*(1-avg/100)).toFixed(1)}"/></svg><span>${avg}%</span></div><div style="font-size:0.76rem;color:var(--text-2)"><strong style="color:var(--text);display:block">Daily Focus</strong>${listData.length} tracked</div></div><div class="w-goal-list" id="w-g-list"></div>`;
        const list = body.querySelector('#w-g-list');
        if (!listData.length) list.innerHTML = `<span style="font-size:0.76rem;color:var(--text-3)">Add goals in Planner!</span>`;
        listData.slice(0, 4).forEach(g => {
            const p = Math.min(100, Math.round(((g.current || 0) / Math.max(1, g.total || 1)) * 100));
            const row = document.createElement('div'); row.className = 'w-goal-item';
            row.innerHTML = `<div class="w-goal-info"><div class="w-goal-name">${esc(g.name)} (${g.current||0}/${g.total||1})</div><div class="w-goal-bar"><i style="width:${p}%"></i></div></div><button class="w-icon-btn">+1</button>`;
            row.querySelector('button').onclick = async () => { g.current = Math.min(g.total||1,(g.current||0)+1); if(g.current>=(g.total||1)){g.completed=true;toast(`🎉 Done: ${g.name}`);} await dbPut('goals',g); hydrateWidget('goals'); if(_activeView==='planner') renderPlannerView(); };
            list.appendChild(row);
        });
    }

    async function renderAgendaWidget(body, acts) {
        acts.innerHTML = `<button class="w-icon-btn" id="w-rem-open">⤢</button>`;
        acts.querySelector('#w-rem-open').onclick = () => switchView('calendar');
        const rems = (await dbGetAll('reminders')).filter(r => !r.done).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
        const next = rems[0], sbNext = document.getElementById('sb-next-rem');
        if (sbNext) { if (next) { sbNext.classList.remove('hidden'); sbNext.textContent = `🔔 ${next.title} (${next.date}${next.time?' • '+next.time:''})`; } else sbNext.classList.add('hidden'); }
        body.innerHTML = `<div class="list-scroll" id="w-rem-list"></div>`;
        const list = body.querySelector('#w-rem-list');
        if (!rems.length) { list.innerHTML = `<span style="font-size:0.78rem;color:var(--text-3)">No upcoming reminders.</span>`; return; }
        rems.slice(0, 6).forEach(r => {
            const row = document.createElement('div'); row.className = 'agenda-row';
            row.innerHTML = `<button class="todo-check"></button><div class="todo-txt"><strong style="display:block;font-size:0.8rem">${esc(r.title)}</strong><small style="color:var(--text-3);font-size:0.68rem">${esc(r.date||'')}${r.time?' • '+esc(r.time):''}</small></div>`;
            row.querySelector('.todo-check').onclick = async () => { r.done = true; await dbPut('reminders', r); hydrateWidget('agenda'); toast('Done ✓'); };
            list.appendChild(row);
        });
    }

    function renderSoundWidget(body, acts) {
        acts.innerHTML = `<button class="link-btn" id="w-snd-mix">Mixer</button>`;
        acts.querySelector('#w-snd-mix').onclick = () => openDrawer('sound-drawer');
        body.innerHTML = `<div class="sound-pills-grid">${SOUNDS.slice(0, 6).map(s => `<button class="snd-tile ${_activeChannels[s.id]?'playing':''}" data-sound-id="${s.id}"><span class="snd-em">${s.emoji}</span><span>${s.name.split(' ')[0]}</span></button>`).join('')}</div>`;
        body.querySelectorAll('[data-sound-id]').forEach(b => b.onclick = () => toggleSoundChannel(b.dataset.soundId));
    }

    function renderNotesWidget(body, acts) {
        acts.innerHTML = _notes.tabs.map((t, i) => `<button class="note-tab ${i===_notes.active?'active':''}" style="background:${t.color}" data-nt="${i}"></button>`).join('');
        acts.querySelectorAll('[data-nt]').forEach(b => b.onclick = () => { _notes.active = parseInt(b.dataset.nt, 10); saveJSON(NOTES_KEY, _notes); hydrateWidget('notes'); });
        body.innerHTML = `<textarea class="sticky-textarea" placeholder="Quick thoughts, formulas, scratchpad…">${esc(_notes.tabs[_notes.active]?.text || '')}</textarea>`;
        body.querySelector('textarea').oninput = e => { _notes.tabs[_notes.active].text = e.target.value; saveJSON(NOTES_KEY, _notes); };
    }

    async function renderMilestonesWidget(body, acts) {
        acts.innerHTML = `<button class="w-icon-btn" id="w-ms-add">＋</button>`;
        acts.querySelector('#w-ms-add').onclick = openAddMilestoneModal;
        const ms = (await dbGetAll('milestones')).sort((a, b) => (a.targetDate || '').localeCompare(b.targetDate || ''));
        body.innerHTML = `<div class="ms-grid"></div>`;
        const grid = body.querySelector('.ms-grid');
        if (!ms.length) { grid.innerHTML = `<span style="font-size:0.78rem;color:var(--text-3)">Tap ＋ to add a countdown.</span>`; return; }
        ms.forEach(m => {
            const d = daysUntil(m.targetDate);
            const t = document.createElement('div'); t.className = 'ms-tile';
            t.innerHTML = `<span class="ms-days">${d>=0?d:'✓'}</span><span class="ms-name">${esc(m.emoji||'🎯')} ${esc(m.name)}</span><span class="ms-date">${d>0?`${d} days left`:d===0?'Today!':'Passed'}</span>`;
            grid.appendChild(t);
        });
    }

    function renderGamesWidget(body, acts) {
        acts.innerHTML = `<button class="link-btn" id="w-gm-all">All →</button>`;
        acts.querySelector('#w-gm-all').onclick = () => switchView('games');
        const list = typeof TabletGames !== 'undefined' ? TabletGames.CATALOG.slice(0, 4) : [];
        body.innerHTML = `<div class="game-spot-grid">${list.map(g => `<button class="gspot-btn" data-gid="${g.id}"><span class="gspot-em">${g.emoji}</span><span class="gspot-meta"><strong>${g.name.split(' ')[0]}</strong><small>${TabletGames.formatBest(g.id)}</small></span></button>`).join('')}</div>`;
        body.querySelectorAll('[data-gid]').forEach(b => b.onclick = () => { switchView('games'); TabletGames.launch(b.dataset.gid); });
    }

    function renderHabitsWidget(body, acts) {
        _habits = loadHabits();
        acts.innerHTML = `<span class="badge">${_habits.water}/8 💧</span>`;
        body.innerHTML = `<div class="habit-grid"><div class="water-row">${Array.from({length:8},(_,i)=>`<button class="water-cup ${i<_habits.water?'filled':''}" data-cup="${i+1}">💧</button>`).join('')}</div><div class="micro-habits"><button class="mhabit-btn ${_habits.stretch?'done':''}" data-mh="stretch">🧘 Stretch</button><button class="mhabit-btn ${_habits.read?'done':''}" data-mh="read">📖 Read</button><button class="mhabit-btn ${_habits.walk?'done':''}" data-mh="walk">🚶 Walk</button></div></div>`;
        body.querySelectorAll('[data-cup]').forEach(b => b.onclick = () => { const n = parseInt(b.dataset.cup,10); _habits.water = _habits.water===n?n-1:n; saveHabits(); hydrateWidget('habits'); });
        body.querySelectorAll('[data-mh]').forEach(b => b.onclick = () => { _habits[b.dataset.mh] = !_habits[b.dataset.mh]; saveHabits(); hydrateWidget('habits'); });
    }

    function renderBreathWidget(body, acts) {
        acts.innerHTML = `<button class="link-btn" id="w-br-tog">${_breathRunning?'Stop':'Start'}</button>`;
        body.innerHTML = `<div class="breath-wrap"><div class="breath-orb" id="w-br-orb">4s</div><div class="breath-info"><span class="breath-phase" id="w-br-phase">${_breathRunning?'Inhale…':'Ready'}</span><small style="color:var(--text-3);font-size:0.7rem">Box 4-4-4-4 reset</small></div></div>`;
        acts.querySelector('#w-br-tog').onclick = () => {
            if (_breathRunning) { _breathRunning = false; clearInterval(_breathTimer); _breathTimer = null; hydrateWidget('breath'); return; }
            _breathRunning = true; acts.querySelector('#w-br-tog').textContent = 'Stop';
            const ph = [['Inhale slowly…',true],['Hold gently…',true],['Exhale fully…',false],['Pause & rest…',false]]; let i = 0;
            const run = () => { const o = document.getElementById('w-br-orb'), p = document.getElementById('w-br-phase'); if (!o||!p) { clearInterval(_breathTimer); _breathRunning = false; return; } p.textContent = ph[i][0]; o.classList.toggle('expand', ph[i][1]); i = (i+1)%4; };
            run(); _breathTimer = setInterval(run, 4000);
        };
    }

    async function renderFinanceWidget(body, acts) {
        acts.innerHTML = `<button class="w-icon-btn" id="w-fin-open">⤢</button>`;
        acts.querySelector('#w-fin-open').onclick = () => switchView('planner');
        const exps = await dbGetAll('expenses'), today = todayLocal(), ym = today.slice(0, 7);
        const tSum = exps.filter(e => e.date === today).reduce((s, e) => s + (+e.amount || 0), 0);
        const mSum = exps.filter(e => (e.date || '').startsWith(ym) || e.month === ym).reduce((s, e) => s + (+e.amount || 0), 0);
        body.innerHTML = `<div class="fin-stats-row"><div class="fin-stat"><span>₹${tSum}</span><small>Today</small></div><div class="fin-stat" style="grid-column:span 2"><span>₹${mSum}</span><small>This Month</small></div></div><form class="inline-form" id="w-fin-form" autocomplete="off"><input type="number" placeholder="₹" style="max-width:72px" min="1" required><input type="text" placeholder="Item…" maxlength="30" required><button type="submit" class="btn-solid btn-sm">＋</button></form>`;
        body.querySelector('#w-fin-form').onsubmit = async e => {
            e.preventDefault(); const [a, d] = e.target.querySelectorAll('input'); const amt = parseFloat(a.value); if (!amt || !d.value.trim()) return;
            await dbPut('expenses', { id: 'ex_' + Date.now(), amount: amt, description: d.value.trim(), category: 'other', date: today, month: ym, createdAt: Date.now() });
            toast(`Logged ₹${amt}`); hydrateWidget('finance'); if (_activeView === 'planner') renderPlannerView();
        };
    }

    function renderStopwatchWidget(body) {
        const fmt = ms => { const s = Math.floor(ms/1000); return `${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor((s%3600)/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`; };
        body.innerHTML = `<div class="sw-display" id="w-sw-val">${fmt(_swElapsedMs)}</div><div class="sw-btns"><button class="chip-btn primary-chip" id="w-sw-go">${_swRunning?'Pause':'Start'}</button><button class="chip-btn" id="w-sw-rst">Reset</button></div><div style="display:flex;flex-direction:column;gap:4px"><div class="world-row"><span>London</span><span class="mono" data-tz="Europe/London">--:--</span></div><div class="world-row"><span>New York</span><span class="mono" data-tz="America/New_York">--:--</span></div></div>`;
        body.querySelector('#w-sw-go').onclick = () => {
            if (_swRunning) { _swRunning = false; _swElapsedMs += performance.now() - _swStartTs; clearInterval(_swTimer); _swTimer = null; }
            else { _swRunning = true; _swStartTs = performance.now(); _swTimer = setInterval(() => { const el = document.getElementById('w-sw-val'); if (el) el.textContent = fmt(_swElapsedMs + (performance.now() - _swStartTs)); }, 250); }
            hydrateWidget('stopwatch');
        };
        body.querySelector('#w-sw-rst').onclick = () => { _swRunning = false; _swElapsedMs = 0; clearInterval(_swTimer); _swTimer = null; hydrateWidget('stopwatch'); };
        tickClock();
    }

    /* ===== CALENDAR & PLANNER (Connected w/ Reminders, Tasks, Goals & Countdowns) ===== */
    let _calItemType = 'reminder';
    function syncCalTypeUI() {
        document.querySelectorAll('#tcal-type-pills button').forEach(b => b.classList.toggle('active', b.dataset.ctype === _calItemType));
        const ti = document.getElementById('tcal-event-title');
        const tm = document.getElementById('tcal-event-time');
        const gt = document.getElementById('tcal-goal-target');
        const gu = document.getElementById('tcal-goal-unit');
        const sb = document.getElementById('tcal-submit-btn');
        if (ti) ti.placeholder = _calItemType === 'countdown' ? 'Countdown name (e.g. Exam)…' : _calItemType === 'goal' ? 'Goal title…' : _calItemType === 'todo' ? 'Task for this day…' : 'Add reminder or event…';
        tm?.classList.toggle('hidden', _calItemType !== 'reminder');
        gt?.classList.toggle('hidden', _calItemType !== 'goal');
        gu?.classList.toggle('hidden', _calItemType !== 'goal');
        if (sb) sb.textContent = _calItemType === 'countdown' ? 'Add ⏳' : _calItemType === 'goal' ? 'Add 🎯' : _calItemType === 'todo' ? 'Add 📋' : 'Add';
    }
    async function renderCalendarView() {
        document.getElementById('tcal-month-label').textContent = new Date(_calYear, _calMonth).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
        const grid = document.getElementById('tcal-grid');
        grid.innerHTML = '';
        const frag = document.createDocumentFragment();
        const [rems, todos, logs, goals, milestones] = await Promise.all([
            dbGetAll('reminders'), dbGetAll('todos'), dbGetAll('goalLogs'), dbGetAll('goals'), dbGetAll('milestones')
        ]);
        const holMap = new Map((typeof Utils !== 'undefined' ? Utils.PUBLIC_HOLIDAYS_2026 : []).map(h => [h.date, h]));
        const remSet = new Set(rems.map(r => r.date));
        const todoSet = new Set(todos.map(t => t.date));
        const sharedGoals = (_squadData?.sharedGoals || []).filter(g => g && g.targetDate);
        const goalSet = new Set([...logs.map(l => l.date), ...goals.filter(g => g.targetDate).map(g => g.targetDate), ...sharedGoals.map(g => g.targetDate)]);
        const msMap = new Map();
        milestones.forEach(m => { if (m.targetDate) msMap.set(m.targetDate, (msMap.get(m.targetDate) || []).concat(m)); });
        sharedGoals.forEach(g => { msMap.set(g.targetDate, (msMap.get(g.targetDate) || []).concat({ name: g.title, emoji: g.emoji || '🤝', targetDate: g.targetDate, _isShared: true })); });

        const first = new Date(_calYear, _calMonth, 1).getDay();
        const dim = new Date(_calYear, _calMonth + 1, 0).getDate();
        const prevDim = new Date(_calYear, _calMonth, 0).getDate();
        const today = todayLocal();

        const makePadCell = (dayNum, year, month) => {
            const dObj = new Date(year, month, dayNum);
            const ds = `${dObj.getFullYear()}-${String(dObj.getMonth() + 1).padStart(2, '0')}-${String(dObj.getDate()).padStart(2, '0')}`;
            const cell = document.createElement('div');
            cell.className = 'tcal-cell other' + (ds === _calSelected ? ' selected' : '');
            cell.innerHTML = `<span class="tcal-num">${dayNum}</span>`;
            cell.onclick = () => { _calYear = dObj.getFullYear(); _calMonth = dObj.getMonth(); _calSelected = ds; renderCalendarView(); };
            return cell;
        };

        // Use DocumentFragment + appendChild (NEVER grid.innerHTML += which destroys onclick handlers!)
        for (let i = first - 1; i >= 0; i--) frag.appendChild(makePadCell(prevDim - i, _calYear, _calMonth - 1));
        for (let d = 1; d <= dim; d++) {
            const ds = `${_calYear}-${String(_calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const hol = holMap.get(ds);
            const dayMs = msMap.get(ds) || [];
            const cell = document.createElement('div');
            cell.className = 'tcal-cell' + (ds === today ? ' today' : '') + (ds === _calSelected ? ' selected' : '');
            const tagLbl = dayMs.length
                ? `<span class="tcal-ms-label" title="${esc(dayMs[0].name)}">${esc(dayMs[0].emoji || '⏳')} ${esc(dayMs[0].name)}</span>`
                : (hol ? `<span class="tcal-hol-label" title="${esc(hol.name)}">${esc(hol.name)}</span>` : '');
            cell.innerHTML = `<span class="tcal-num">${d}</span><div class="tcal-bottom">${tagLbl}<div class="tcal-tags">${remSet.has(ds) ? '<i class="dot dot-reminder"></i>' : ''}${todoSet.has(ds) ? '<i class="dot dot-todo"></i>' : ''}${goalSet.has(ds) ? '<i class="dot dot-goal"></i>' : ''}${dayMs.length ? '<i class="dot dot-countdown"></i>' : ''}${hol ? '<i class="dot dot-holiday"></i>' : ''}</div></div>`;
            cell.onclick = () => { _calSelected = ds; renderCalendarView(); };
            frag.appendChild(cell);
        }
        const pad = ((first + dim) % 7 === 0) ? 0 : 7 - ((first + dim) % 7);
        for (let i = 1; i <= pad; i++) frag.appendChild(makePadCell(i, _calYear, _calMonth + 1));
        grid.appendChild(frag);

        const dt = new Date(_calSelected + 'T00:00:00');
        document.getElementById('tcal-selected-date').textContent = dt.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
        document.getElementById('tcal-day-badge').classList.toggle('hidden', _calSelected !== today);
        const dateInp = document.getElementById('tcal-event-date');
        if (dateInp) dateInp.value = _calSelected;
        syncCalTypeUI();

        const list = document.getElementById('tcal-agenda-list');
        list.innerHTML = '';
        const hol = holMap.get(_calSelected);
        if (hol) {
            const c = document.createElement('div'); c.className = 'agenda-card hol';
            c.innerHTML = `<div><strong>🎉 ${esc(hol.name)}</strong><small>${esc(hol.type)}</small></div>`;
            list.appendChild(c);
        }
        // Shared Squad Goals on selected date (live-synced between Akshat & Utkarsh!)
        sharedGoals.filter(g => g.targetDate === _calSelected).forEach(g => {
            const du = daysUntil(g.targetDate);
            const done = (g.current || 0) >= (g.total || 1);
            const c = document.createElement('div'); c.className = 'agenda-card goal' + (done ? ' done' : '');
            c.innerHTML = `<div><strong>${esc(g.emoji || '🤝')} ${esc(g.title)} <span class="badge">Shared</span></strong><small>${g.current || 0}/${g.total || 1} ${esc(g.unit || '')} · ${done ? 'Done!' : du > 0 ? du + 'd left' : du === 0 ? 'Today!' : 'Passed'}${g.updatedBy ? ' · by ' + esc(g.updatedBy) : ''}</small></div><div class="agenda-card-acts"><button type="button" class="w-icon-btn" data-sginc="1" title="+1 shared goal">+1</button></div>`;
            c.querySelector('[data-sginc]').onclick = async () => {
                try {
                    const r = await fetch('/api/squad/shared_goal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ roomId: SQUAD_ROOM, userId: 'akshat', byName: _prefs.owner || 'Akshat', action: 'update', id: g.id, delta: 1, todayDate: todayLocal() }) });
                    if (r.ok) applySquadPayload(await r.json());
                    renderCalendarView();
                    toast(`Updated shared goal: ${g.title}`);
                } catch {}
            };
            list.appendChild(c);
        });
        // Countdowns / Milestones on selected date
        milestones.filter(m => m.targetDate === _calSelected).forEach(m => {
            const du = daysUntil(m.targetDate);
            const c = document.createElement('div'); c.className = 'agenda-card ms';
            c.innerHTML = `<div><strong>${esc(m.emoji || '⏳')} ${esc(m.name)}</strong><small>Countdown · ${du > 0 ? du + 'd left' : du === 0 ? 'Today!' : 'Passed'}</small></div><div class="agenda-card-acts"><button type="button" class="row-del" title="Delete countdown">✕</button></div>`;
            c.querySelector('.row-del').onclick = async () => { await dbRemove('milestones', m.id); renderCalendarView(); hydrateWidget('milestones'); if (_activeView === 'planner') renderPlannerView(); };
            list.appendChild(c);
        });
        // Goal deadlines on selected date
        goals.filter(g => g.targetDate === _calSelected).forEach(g => {
            const c = document.createElement('div'); c.className = 'agenda-card goal' + (g.completed ? ' done' : '');
            c.innerHTML = `<div><strong>🎯 ${esc(g.name)}</strong><small>Goal deadline · ${g.current || 0}/${g.total || 1} ${esc(g.unit || '')}</small></div><div class="agenda-card-acts"><button type="button" class="w-icon-btn" data-ginc="1" title="+1 progress">+1</button><button type="button" class="row-del" title="Delete goal">✕</button></div>`;
            c.querySelector('[data-ginc]').onclick = async () => {
                g.current = Math.min(g.total || 1, (g.current || 0) + 1);
                if (g.current >= (g.total || 1)) g.completed = true;
                await dbPut('goals', g);
                await dbPut('goalLogs', { id: 'gl_' + Date.now(), goalId: g.id, goalName: g.name, amount: 1, date: todayLocal() });
                renderCalendarView(); hydrateWidget('goals'); if (_activeView === 'planner') renderPlannerView();
                toast(g.completed ? `🎉 Goal completed: ${g.name}!` : `+1 ${g.name}`);
            };
            c.querySelector('.row-del').onclick = async () => { await dbRemove('goals', g.id); renderCalendarView(); hydrateWidget('goals'); if (_activeView === 'planner') renderPlannerView(); };
            list.appendChild(c);
        });
        // Reminders
        rems.filter(r => r.date === _calSelected).forEach(r => {
            const c = document.createElement('div'); c.className = 'agenda-card rem' + (r.done ? ' done' : '');
            c.innerHTML = `<div><strong>${r.done ? '✅' : '🔔'} ${esc(r.title)}</strong><small>${esc(r.time || 'All day')}</small></div><div class="agenda-card-acts"><button type="button" class="w-icon-btn" data-rdone="1" title="Toggle done">${r.done ? '↺' : '✓'}</button><button type="button" class="row-del" title="Delete reminder">✕</button></div>`;
            c.querySelector('[data-rdone]').onclick = async () => { r.done = !r.done; await dbPut('reminders', r); renderCalendarView(); hydrateWidget('agenda'); };
            c.querySelector('.row-del').onclick = async () => { await dbRemove('reminders', r.id); renderCalendarView(); hydrateWidget('agenda'); hydrateWidget('calendar'); };
            list.appendChild(c);
        });
        // Tasks
        todos.filter(t => t.date === _calSelected).forEach(t => {
            const c = document.createElement('div'); c.className = 'agenda-card' + (t.done ? ' done' : '');
            c.innerHTML = `<div><strong>${t.done ? '✅' : '📋'} ${esc(t.text || t.title)}</strong><small>Task</small></div><div class="agenda-card-acts"><button type="button" class="w-icon-btn" data-tdone="1" title="Toggle done">${t.done ? '↺' : '✓'}</button><button type="button" class="row-del" title="Delete task">✕</button></div>`;
            c.querySelector('[data-tdone]').onclick = async () => { t.done = !t.done; await dbPut('todos', t); renderCalendarView(); hydrateWidget('todos'); };
            c.querySelector('.row-del').onclick = async () => { await dbRemove('todos', t.id); renderCalendarView(); hydrateWidget('todos'); };
            list.appendChild(c);
        });
        // Goal progress logs
        logs.filter(l => l.date === _calSelected).forEach(l => {
            const c = document.createElement('div'); c.className = 'agenda-card goal';
            c.innerHTML = `<div><strong>🎯 +${l.amount} ${esc(l.goalName || '')}</strong><small>Goal progress</small></div>`;
            list.appendChild(c);
        });
        if (!list.children.length) list.innerHTML = `<p style="font-size:0.82rem;color:var(--text-3);padding:10px 0">Nothing scheduled — pick a type &amp; add one above!</p>`;

        // Upcoming Countdowns quick-jump strip (connected directly with Countdowns!)
        const upBox = document.getElementById('tcal-upcoming-ms');
        if (upBox) {
            const upcoming = milestones.filter(m => m.targetDate).sort((a, b) => a.targetDate.localeCompare(b.targetDate));
            upBox.innerHTML = '';
            if (!upcoming.length) {
                upBox.innerHTML = `<span style="font-size:0.72rem;color:var(--text-3)">No countdowns yet — switch to ⏳ Countdown above!</span>`;
            } else {
                upcoming.slice(0, 6).forEach(m => {
                    const du = daysUntil(m.targetDate);
                    const ch = document.createElement('button');
                    ch.type = 'button'; ch.className = 'cal-ms-chip';
                    ch.innerHTML = `${esc(m.emoji || '⏳')} ${esc(m.name)} <b>${du > 0 ? du + 'd' : du === 0 ? 'Today' : 'Done'}</b>`;
                    ch.onclick = () => {
                        const dt2 = new Date(m.targetDate + 'T00:00:00');
                        _calYear = dt2.getFullYear(); _calMonth = dt2.getMonth(); _calSelected = m.targetDate;
                        renderCalendarView();
                    };
                    upBox.appendChild(ch);
                });
            }
        }
    }

    async function renderPlannerView() {
        const todos = (await dbGetAll('todos')).sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0));
        document.getElementById('planner-todo-count').textContent = todos.filter(t => !t.done).length;
        const tWrap = document.getElementById('planner-todo-list'); tWrap.innerHTML = '';
        todos.forEach(t => {
            const row = document.createElement('div'); row.className = 'todo-row' + (t.done?' done':'');
            row.innerHTML = `<button class="todo-check">${t.done?'✓':''}</button><span class="todo-txt">${esc(t.text||t.title)}</span><button class="row-del">✕</button>`;
            row.querySelector('.todo-check').onclick = async () => { t.done = !t.done; await dbPut('todos', t); renderPlannerView(); hydrateWidget('todos'); };
            row.querySelector('.row-del').onclick = async () => { await dbRemove('todos', t.id); renderPlannerView(); hydrateWidget('todos'); };
            tWrap.appendChild(row);
        });
        const cl = (await dbGetAll('checklist')).filter(c => c.listType === 'leaving' || !c.listType);
        const clWrap = document.getElementById('planner-cl-list'); clWrap.innerHTML = '';
        cl.forEach(item => { const b = document.createElement('button'); b.className = 'cl-chip' + (item.checked?' checked':''); b.textContent = item.text; b.onclick = async () => { item.checked = !item.checked; await dbPut('checklist', item); renderPlannerView(); }; clWrap.appendChild(b); });
        const goals = (await dbGetAll('goals')).filter(g => _plannerGoalTier === 'all' || g.tier === _plannerGoalTier);
        const gWrap = document.getElementById('planner-goals-list'); gWrap.innerHTML = '';
        goals.forEach(g => {
            const p = Math.min(100, Math.round(((g.current||0)/Math.max(1,g.total||1))*100));
            const c = document.createElement('div'); c.className = 'pgoal-card';
            c.innerHTML = `<div class="pgoal-top"><span>${esc(g.name)}</span><span class="badge">${g.tier||'goal'}</span></div><div class="w-goal-bar"><i style="width:${p}%"></i></div><div class="pgoal-meta"><span class="mono">${g.current||0} / ${g.total||1} ${esc(g.unit||'')} (${p}%)</span><div class="pgoal-btns"><button class="w-icon-btn" data-d="-1">−</button><button class="w-icon-btn" data-d="1">+1</button><button class="row-del" data-d="del">✕</button></div></div>`;
            c.querySelector('[data-d="-1"]').onclick = async () => { g.current = Math.max(0,(g.current||0)-1); g.completed=false; await dbPut('goals',g); renderPlannerView(); hydrateWidget('goals'); };
            c.querySelector('[data-d="1"]').onclick = async () => { g.current = Math.min(g.total||1,(g.current||0)+1); if(g.current>=g.total)g.completed=true; await dbPut('goals',g); renderPlannerView(); hydrateWidget('goals'); };
            c.querySelector('[data-d="del"]').onclick = async () => { await dbRemove('goals',g.id); renderPlannerView(); hydrateWidget('goals'); };
            gWrap.appendChild(c);
        });
        const exps = (await dbGetAll('expenses')).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)), ym = todayLocal().slice(0,7);
        document.getElementById('planner-fin-month').textContent = `₹${exps.filter(e=>(e.date||'').startsWith(ym)||e.month===ym).reduce((s,e)=>s+(+e.amount||0),0)} / mo`;
        document.getElementById('planner-recent-exp').innerHTML = exps.slice(0,5).map(e=>`<div class="mini-exp-row"><span>${esc(e.description)}</span><strong class="mono">₹${e.amount}</strong></div>`).join('') || `<span style="font-size:0.76rem;color:var(--text-3)">No expenses yet.</span>`;
        const ms = (await dbGetAll('milestones')).sort((a,b)=>(a.targetDate||'').localeCompare(b.targetDate||''));
        const mWrap = document.getElementById('planner-ms-list'); mWrap.innerHTML = '';
        ms.forEach(m => {
            const d = daysUntil(m.targetDate), row = document.createElement('div'); row.className = 'agenda-row';
            row.innerHTML = `<span style="font-size:1.1rem">${esc(m.emoji||'🎯')}</span><div class="todo-txt"><strong>${esc(m.name)}</strong><small style="display:block;color:var(--text-3);font-size:0.7rem">${esc(m.targetDate)}</small></div><span class="badge">${d>=0?d+'d':'Done'}</span><button class="row-del">✕</button>`;
            row.querySelector('.row-del').onclick = async () => { await dbRemove('milestones', m.id); renderPlannerView(); hydrateWidget('milestones'); };
            mWrap.appendChild(row);
        });
    }

    /* ===== MODALS & COMMAND PALETTE ===== */
    function openModal(title, html, onReady) {
        document.getElementById('tmodal-title').textContent = title;
        const body = document.getElementById('tmodal-body'); body.innerHTML = html;
        document.getElementById('tmodal-backdrop').classList.remove('hidden');
        if (onReady) onReady(body);
    }
    function closeModal() { document.getElementById('tmodal-backdrop').classList.add('hidden'); }
    function openAddMilestoneModal() {
        openModal('Add Countdown / Milestone', `<form class="stack-form" id="ms-m-f" autocomplete="off"><input type="text" id="ms-m-name" placeholder="Name" required maxlength="40"><div class="form-row"><input type="date" id="ms-m-date" value="${esc(_calSelected || todayLocal())}" required><input type="text" id="ms-m-emoji" value="🎯" maxlength="4" style="max-width:68px;text-align:center"></div><button type="submit" class="btn-solid">Save</button></form>`, b => {
            b.querySelector('#ms-m-f').onsubmit = async e => { e.preventDefault(); await dbPut('milestones', { id: 'ms_'+Date.now(), name: b.querySelector('#ms-m-name').value.trim(), targetDate: b.querySelector('#ms-m-date').value, emoji: b.querySelector('#ms-m-emoji').value.trim()||'🎯' }); closeModal(); hydrateWidget('milestones'); hydrateWidget('calendar'); if(_activeView==='planner') renderPlannerView(); if(_activeView==='calendar') renderCalendarView(); toast('Countdown added ⏳'); };
        });
    }
    function openAddGoalModal() {
        openModal('Add Goal', `<form class="stack-form" id="g-m-f" autocomplete="off"><input type="text" id="gm-name" placeholder="Goal title" required maxlength="50"><div class="form-row"><input type="number" id="gm-total" min="1" value="10" required><input type="text" id="gm-unit" value="tasks" maxlength="16"></div><div class="form-row"><select id="gm-tier"><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select><input type="date" id="gm-date" value="${esc(_calSelected || todayLocal())}" title="Optional target date on Calendar"></div><button type="submit" class="btn-solid">Create</button></form>`, b => {
            b.querySelector('#g-m-f').onsubmit = async e => { e.preventDefault(); await dbPut('goals', { id:'gl_'+Date.now(), name:b.querySelector('#gm-name').value.trim(), current:0, total:parseInt(b.querySelector('#gm-total').value,10)||1, unit:b.querySelector('#gm-unit').value.trim(), tier:b.querySelector('#gm-tier').value, targetDate: b.querySelector('#gm-date').value || '', completed:false, createdAt:Date.now() }); closeModal(); hydrateWidget('goals'); hydrateWidget('calendar'); if(_activeView==='planner') renderPlannerView(); if(_activeView==='calendar') renderCalendarView(); toast('Goal created 🎯'); };
        });
    }

    function openCommandPalette() {
        const bg = document.getElementById('cmd-backdrop'), inp = document.getElementById('cmd-input');
        bg.classList.remove('hidden'); inp.value = ''; renderCommands(''); setTimeout(() => inp.focus(), 40);
    }
    function closeCommandPalette() { document.getElementById('cmd-backdrop').classList.add('hidden'); }
    function getCommands() {
        return [
            { label: '⏱ Start 25m Focus Session', group: 'Action', run: () => { switchView('focus'); setPomoMode('focus', 25); startPomo(); } },
            { label: '☾ Open StandBy Nightstand', group: 'Action', run: openStandBy },
            { label: '✎ Toggle Layout Edit Mode', group: 'Action', run: () => setEditMode(!_editMode) },
            { label: '✦ Open Desk Studio (Themes & Widgets)', group: 'Action', run: () => openDrawer('studio-drawer') },
            { label: '⬇ Download / Install Thrive Desk App', group: 'App', run: () => window.ThriveInstall?.openModal() },
            { label: '🔄 Check for Thrive Updates', group: 'App', run: () => window.ThriveInstall?.openModal() },
            { label: '🌧 Toggle Rain Ambience', group: 'Sound', run: () => toggleSoundChannel('rain') },
            { label: '🟤 Toggle Brown Noise', group: 'Sound', run: () => toggleSoundChannel('brown') },
            { label: '🔇 Stop All Ambient Sounds', group: 'Sound', run: stopAllSounds },
            { label: '🧠 Open Mind Games Arcade (18 Games)', group: 'View', run: () => switchView('games') },
            { label: '🎲 Launch Random Brain Game', group: 'Game', run: () => { switchView('games'); const c = TabletGames.CATALOG; TabletGames.launch(c[Math.floor(Math.random()*c.length)].id); } },
            { label: '📅 Open Calendar', group: 'View', run: () => switchView('calendar') },
            { label: '📋 Open Daily Planner', group: 'View', run: () => switchView('planner') },
            { label: '✨ Open Quotes Studio', group: 'View', run: () => switchView('quotes') },
            ...THEMES.map(t => ({ label: `🎨 Theme: ${t.name}`, group: 'Theme', run: () => { _prefs.theme = t.id; _prefs.accent = null; _prefs.accent2 = null; savePrefs(); applyPreferences(); renderStudioThemes(); renderStudioAccents(); toast(`Theme: ${t.name}`); } })),
            ...BUILTIN_PRESETS.map(p => ({ label: `🧩 Preset: ${p.name}`, group: 'Preset', run: () => applyPreset(p) }))
        ];
    }
    function renderCommands(query) {
        const q = query.trim().toLowerCase(), list = document.getElementById('cmd-list');
        const hits = getCommands().filter(c => !q || c.label.toLowerCase().includes(q) || c.group.toLowerCase().includes(q));
        list.innerHTML = '';
        hits.slice(0, 14).forEach(c => {
            const b = document.createElement('button'); b.className = 'cmd-item';
            b.innerHTML = `<span>${c.label}</span><small>${c.group}</small>`;
            b.onclick = () => { closeCommandPalette(); c.run(); };
            list.appendChild(b);
        });
    }

    /* ===== STUDIO DRAWER ===== */
    function openDrawer(id, tab = null) {
        document.getElementById('studio-drawer').classList.add('hidden');
        document.getElementById('sound-drawer').classList.add('hidden');
        document.getElementById(id).classList.remove('hidden');
        document.getElementById('drawer-backdrop').classList.remove('hidden');
        if (id === 'studio-drawer') {
            renderStudioWidgetToggles(); renderStudioPresets();
            if (tab) {
                document.querySelectorAll('.dtab').forEach(x => x.classList.toggle('active', x.dataset.stab === tab));
                document.querySelectorAll('.stab-panel').forEach(p => p.classList.toggle('active', p.dataset.stab === tab));
            }
        }
        if (id === 'sound-drawer') renderSoundDrawerChannels();
    }
    function closeDrawers() {
        document.getElementById('studio-drawer').classList.add('hidden');
        document.getElementById('sound-drawer').classList.add('hidden');
        document.getElementById('drawer-backdrop').classList.add('hidden');
    }

    function renderPresetChips() {
        const wrap = document.getElementById('preset-chips'); if (!wrap) return; wrap.innerHTML = '';
        [...BUILTIN_PRESETS, ..._customPresets].forEach(p => {
            const b = document.createElement('button');
            b.className = 'preset-chip' + (_prefs.presetId === p.id ? ' active' : '');
            b.textContent = p.name; b.onclick = () => applyPreset(p); wrap.appendChild(b);
        });
    }
    function applyPreset(p) {
        _prefs.presetId = p.id;
        _prefs.widgets = p.widgets.map(w => ({ ...w }));
        if (p.clockStyle) _prefs.clockStyle = p.clockStyle;
        if (p.theme) { _prefs.theme = p.theme; _prefs.accent = null; _prefs.accent2 = null; }
        savePrefs(); applyPreferences(); renderPresetChips(); renderWidgetGrid(); renderStudioWidgetToggles(); renderStudioThemes();
        document.querySelectorAll('#studio-clock-style button').forEach(b => b.classList.toggle('active', b.dataset.clock === _prefs.clockStyle));
        startSweepLoop(); toast(`Preset: ${p.name}`);
    }
    function renderStudioWidgetToggles(filter = '') {
        const wrap = document.getElementById('studio-widget-toggles'); if (!wrap) return; wrap.innerHTML = '';
        const hint = document.getElementById('studio-widgets-hint');
        if (hint) hint.innerHTML = `${WIDGET_DEFS.length} live desk widgets — toggle any on/off instantly, or tap <strong>Edit</strong> to drag, resize, and tint cards.`;
        const q = (filter || '').trim().toLowerCase();
        WIDGET_DEFS.filter(def => !q || def.title.toLowerCase().includes(q) || def.desc.toLowerCase().includes(q)).forEach(def => {
            const on = _prefs.widgets.some(w => w.id === def.id);
            const row = document.createElement('div'); row.className = 'studio-item';
            row.innerHTML = `<div><strong>${def.emoji} ${def.title}</strong><small>${def.desc}</small></div><label class="switch"><input type="checkbox" ${on?'checked':''}><span></span></label>`;
            row.querySelector('input').onchange = e => {
                if (e.target.checked) { if (!_prefs.widgets.some(w => w.id === def.id)) _prefs.widgets.push({ id: def.id, size: def.defaultSize }); }
                else _prefs.widgets = _prefs.widgets.filter(w => w.id !== def.id);
                _prefs.presetId = 'custom'; savePrefs(); renderWidgetGrid(); renderPresetChips();
            };
            wrap.appendChild(row);
        });
    }
    function renderLookCombos() {
        const wrap = document.getElementById('studio-look-combos');
        if (!wrap || typeof TabletAddons === 'undefined' || !TabletAddons.LOOK_COMBOS) return;
        wrap.innerHTML = '';
        TabletAddons.LOOK_COMBOS.forEach(c => {
            const t = THEMES.find(x => x.id === c.theme) || THEMES[0];
            const b = document.createElement('button'); b.className = 'combo-btn';
            b.innerHTML = `<div class="combo-dots"><i style="background:${t.bg}"></i><i style="background:${t.accent}"></i><i style="background:${t.accent2}"></i></div><span>${c.label}</span>`;
            b.onclick = () => {
                _prefs.theme = c.theme; _prefs.accent = null; _prefs.accent2 = null;
                _prefs.cardStyle = c.cardStyle; _prefs.backdrop = c.backdrop;
                _prefs.fontPack = c.fontPack; _prefs.clockStyle = c.clockStyle;
                _prefs.analogSkin = c.analogSkin; _prefs.borderW = c.borderW; _prefs.shadowD = c.shadowD;
                savePrefs(); applyPreferences(); renderStudioThemes(); renderStudioAccents();
                hydrateWidget('clock'); tickClock(true); startSweepLoop();
                toast(`Look: ${c.label}`);
            };
            wrap.appendChild(b);
        });
    }
    function isLightTheme(t) {
        return Boolean(t.light) || ['kyoto','sand','matcha','cream','sagepaper','lavendermist'].includes(t.id);
    }
    function renderStudioThemes() {
        const g = document.getElementById('studio-theme-grid'); if (!g) return; g.innerHTML = '';
        const list = THEMES.filter(t => _themeFilter === 'all' ? true : _themeFilter === 'light' ? isLightTheme(t) : !isLightTheme(t));
        const hd = document.getElementById('studio-theme-heading');
        if (hd) hd.textContent = `${THEMES.length} Curated Themes (${list.length} shown)`;
        list.forEach(t => {
            const b = document.createElement('button'); b.className = 'theme-card' + (_prefs.theme === t.id ? ' active' : '');
            b.innerHTML = `<span class="theme-swatch" style="background:linear-gradient(135deg,${t.bg} 42%,${t.accent} 100%)"></span><span>${t.name}</span>`;
            b.onclick = () => { _prefs.theme = t.id; _prefs.accent = null; _prefs.accent2 = null; savePrefs(); applyPreferences(); renderStudioThemes(); renderStudioAccents(); };
            g.appendChild(b);
        });
    }
    function renderStudioAccents() {
        const r = document.getElementById('studio-accent-row'); if (!r) return; r.innerHTML = '';
        ACCENTS.forEach(a => {
            const d = document.createElement('button'); d.className = 'accent-dot' + (_prefs.accent === a.c ? ' active' : '');
            d.style.background = `linear-gradient(135deg,${a.c},${a.c2})`;
            d.onclick = () => { _prefs.accent = a.c; _prefs.accent2 = a.c2; savePrefs(); applyPreferences(); renderStudioAccents(); };
            r.appendChild(d);
        });
    }
    function renderStudioPresets() {
        const list = document.getElementById('studio-presets-list'); if (!list) return; list.innerHTML = '';
        [...BUILTIN_PRESETS, ..._customPresets].forEach(p => {
            const isC = _customPresets.some(c => c.id === p.id);
            const row = document.createElement('div'); row.className = 'studio-item';
            row.innerHTML = `<div><strong>${esc(p.name)}</strong><small>${esc(p.desc || `${p.widgets.length} widgets`)}</small></div><div style="display:flex;gap:5px"><button class="chip-btn ${_prefs.presetId===p.id?'active':''}" data-a="use">Use</button>${isC?'<button class="row-del" data-a="del">✕</button>':''}</div>`;
            row.querySelector('[data-a="use"]').onclick = () => applyPreset(p);
            const del = row.querySelector('[data-a="del"]'); if (del) del.onclick = () => { _customPresets = _customPresets.filter(c => c.id !== p.id); saveJSON(PRESETS_KEY, _customPresets); renderStudioPresets(); renderPresetChips(); };
            list.appendChild(row);
        });
    }

    function pushEditUndo() {
        try {
            _editHistory.push(JSON.stringify({
                widgets: _prefs.widgets,
                presetColor: _prefs.presetColor || '',
                gridCols: _prefs.gridCols || 'auto',
                globalTextColor: _prefs.globalTextColor || '',
                globalTitleColor: _prefs.globalTitleColor || '',
                globalBorderColor: _prefs.globalBorderColor || '',
                cardPad: _prefs.cardPad || 'normal',
                cardAlpha: _prefs.cardAlpha ?? 72,
                radius: _prefs.radius ?? 22,
                gridGap: _prefs.gridGap ?? 15,
                borderW: _prefs.borderW || 'norm',
                whead: _prefs.whead || 'full',
                shadowD: _prefs.shadowD || 'soft'
            }));
            if (_editHistory.length > 10) _editHistory.shift();
        } catch {}
        syncUndoBtn();
    }
    function syncUndoBtn() {
        const b = document.getElementById('btn-edit-undo');
        if (b) b.disabled = !_editHistory.length;
    }
    function undoEdit() {
        const raw = _editHistory.pop();
        if (!raw) return;
        try {
            const snap = JSON.parse(raw);
            Object.assign(_prefs, {
                widgets: snap.widgets || _prefs.widgets,
                presetColor: snap.presetColor || '',
                gridCols: snap.gridCols || 'auto',
                globalTextColor: snap.globalTextColor || '',
                globalTitleColor: snap.globalTitleColor || '',
                globalBorderColor: snap.globalBorderColor || '',
                cardPad: snap.cardPad || 'normal',
                cardAlpha: snap.cardAlpha ?? 72,
                radius: snap.radius ?? 22,
                gridGap: snap.gridGap ?? 15,
                borderW: snap.borderW || 'norm',
                whead: snap.whead || 'full',
                shadowD: snap.shadowD || 'soft'
            });
            _swapIdx = null; closeWidgetColorPop();
            savePrefs(); applyPreferences(); syncEditToolkit(); updateEditBanner(); renderWidgetGrid(); renderStudioWidgetToggles();
            toast('Undid last change');
        } catch {}
        syncUndoBtn();
    }
    function closeWidgetColorPop() {
        _colorPopIdx = null;
        document.getElementById('w-color-pop')?.classList.add('hidden');
    }
    function openWidgetColorPop(idx, anchorEl) {
        const pop = document.getElementById('w-color-pop');
        const w = _prefs.widgets[idx];
        if (!pop || !w) return;
        const def = WIDGET_DEFS.find(d => d.id === w.id);
        _colorPopIdx = idx;
        document.getElementById('wcp-title').textContent = `${def?.emoji || '◐'} ${def?.title || 'Widget'} Color`;
        const curTint = w.tint || 'default';
        pop.querySelectorAll('#wcp-tints button').forEach(b => b.classList.toggle('active', !w.color && b.dataset.wt === curTint));
        const hexInp = document.getElementById('wcp-hex');
        if (hexInp) hexInp.value = w.color || _prefs.accent || '#8B7CFF';
        const txInp = document.getElementById('wcp-text-hex');
        if (txInp) txInp.value = w.textColor || _prefs.globalTextColor || '#FFFFFF';
        const ttInp = document.getElementById('wcp-title-hex');
        if (ttInp) ttInp.value = w.titleColor || _prefs.globalTitleColor || '#8B7CFF';
        pop.classList.remove('hidden');
        if (anchorEl) {
            const r = anchorEl.getBoundingClientRect();
            const left = Math.max(12, Math.min(window.innerWidth - 280, r.left - 80));
            const top = Math.max(12, Math.min(window.innerHeight - 330, r.bottom + 8));
            pop.style.left = `${left}px`; pop.style.top = `${top}px`;
        }
    }
    function syncEditToolkit() {
        document.querySelectorAll('#edit-preset-colors button').forEach(b => b.classList.toggle('active', (b.dataset.pc || '') === (_prefs.presetColor || '')));
        document.querySelectorAll('#edit-text-colors button').forEach(b => b.classList.toggle('active', (b.dataset.tc || '') === (_prefs.globalTextColor || '')));
        document.querySelectorAll('#edit-title-colors button').forEach(b => b.classList.toggle('active', (b.dataset.hc || '') === (_prefs.globalTitleColor || '')));
        document.querySelectorAll('#edit-border-colors button').forEach(b => b.classList.toggle('active', (b.dataset.bc || '') === (_prefs.globalBorderColor || '')));
        document.querySelectorAll('#edit-grid-cols button').forEach(b => b.classList.toggle('active', (b.dataset.gc || 'auto') === (_prefs.gridCols || 'auto')));
        document.querySelectorAll('#edit-card-pad button').forEach(b => b.classList.toggle('active', b.dataset.cp === (_prefs.cardPad || 'normal')));
        document.querySelectorAll('#edit-border-w button').forEach(b => b.classList.toggle('active', b.dataset.ebw === (_prefs.borderW || 'norm')));
        document.querySelectorAll('#edit-whead button').forEach(b => b.classList.toggle('active', b.dataset.ewh === (_prefs.whead || 'full')));
        document.querySelectorAll('#edit-shadow-d button').forEach(b => b.classList.toggle('active', b.dataset.esd === (_prefs.shadowD || 'soft')));
        const setSl = (id, lbl, val, sfx) => { const el = document.getElementById(id), l = document.getElementById(lbl); if (el) el.value = val; if (l) l.textContent = `${val}${sfx}`; };
        setSl('edit-card-alpha', 'edit-alpha-val', _prefs.cardAlpha ?? 72, '%');
        setSl('edit-card-radius', 'edit-rad-val', _prefs.radius ?? 22, 'px');
        setSl('edit-grid-gap', 'edit-gap-val', _prefs.gridGap ?? 15, 'px');
        const pcInp = document.getElementById('edit-preset-color'); if (pcInp) pcInp.value = (_prefs.presetColor && _prefs.presetColor.startsWith('#')) ? _prefs.presetColor : (_prefs.accent || '#8B7CFF');
        const tcInp = document.getElementById('edit-text-color'); if (tcInp) tcInp.value = (_prefs.globalTextColor && _prefs.globalTextColor.startsWith('#')) ? _prefs.globalTextColor : '#FFFFFF';
        const hcInp = document.getElementById('edit-title-color'); if (hcInp) hcInp.value = (_prefs.globalTitleColor && _prefs.globalTitleColor.startsWith('#')) ? _prefs.globalTitleColor : (_prefs.accent || '#8B7CFF');
        const bcInp = document.getElementById('edit-border-color'); if (bcInp) bcInp.value = (_prefs.globalBorderColor && _prefs.globalBorderColor.startsWith('#')) ? _prefs.globalBorderColor : (_prefs.accent || '#8B7CFF');
        syncUndoBtn();
    }
    function updateEditBanner() {
        const txt = document.getElementById('edit-banner-text');
        const cancelBtn = document.getElementById('btn-cancel-swap');
        if (_swapIdx !== null && _prefs.widgets[_swapIdx]) {
            const name = WIDGET_DEFS.find(d => d.id === _prefs.widgets[_swapIdx].id)?.title || 'widget';
            if (txt) txt.innerHTML = `<strong>Swapping “${esc(name)}”:</strong> Tap <strong>⇄ Swap</strong> on another widget to swap places`;
            if (cancelBtn) cancelBtn.classList.remove('hidden');
        } else {
            if (txt) txt.innerHTML = `<strong>Customize Layout:</strong> Tap <strong>⇄ Reorder</strong> on a widget, then tap <strong>⇄ Swap</strong> on another to swap places`;
            if (cancelBtn) cancelBtn.classList.add('hidden');
        }
    }
    function setEditMode(val) {
        _editMode = val;
        _swapIdx = null;
        document.getElementById('edit-banner').classList.toggle('hidden', !val);
        document.getElementById('btn-edit-layout').classList.toggle('active', val);
        document.getElementById('edit-layout-label').textContent = val ? 'Editing' : 'Edit';
        updateEditBanner();
        if (!val) closeWidgetColorPop();
        if (val) syncEditToolkit();
        if (val && _activeView !== 'desk') switchView('desk');
        renderWidgetGrid();
    }

    function switchView(view) {
        if (_prefs.strictFocus && _pomo.running && _pomo.mode === 'focus' && _activeView === 'focus' && view !== 'focus') {
            toast('🛡️ Strict Focus is ON — pause timer first to leave!');
            return;
        }
        _activeView = view;
        document.querySelectorAll('.rail-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
        document.querySelectorAll('.desk-view').forEach(v => v.classList.toggle('active', v.id === `view-${view}`));
        const titles = { desk: 'Desk Studio', focus: 'Deep Focus', calendar: 'Calendar & Agenda', games: 'Mind Games', quotes: 'Quotes Studio', planner: 'Daily Planner', squad: 'Shared Daily Quota' };
        document.getElementById('topbar-title').textContent = titles[view] || 'Thrive Desk';
        document.getElementById('preset-chips').classList.toggle('hidden', view !== 'desk');
        document.getElementById('btn-edit-layout').classList.toggle('hidden', view !== 'desk');
        if (view === 'desk') renderWidgetGrid();
        if (view === 'focus') { renderGarden(); updatePomoUI(); tickClock(true); }
        document.body.classList.toggle('in-focus-view', view === 'focus');
        if (view === 'calendar') renderCalendarView();
        if (view === 'games' && typeof TabletGames !== 'undefined') TabletGames.renderLobby();
        if (view === 'quotes') renderQuotesView();
        if (view === 'planner') renderPlannerView();
        if (view === 'squad') { (async () => { await sendSquadHeartbeat(); await fetchSquadData(); })(); }
    }

    /* ===== SHARED DAILY QUOTA (SQUAD: AKSHAT <-> UTKARSH) ===== */
    function fmtSqMins(m) {
        m = Math.max(0, Math.round(m || 0));
        if (m < 60) return `${m}m`;
        const h = Math.floor(m / 60), r = m % 60;
        return r ? `${h}h ${r}m` : `${h}h`;
    }
    async function buildAkLast7() {
        let rows = [];
        try { rows = await dbGetAll('pomodoro'); } catch {}
        const byDay = {};
        rows.forEach(r => {
            const m = parseInt(r.durationMin || Math.round((r.duration || 0) / 60), 10) || 0;
            if (r.date && m > 0) byDay[r.date] = (byDay[r.date] || 0) + m;
        });
        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date(); d.setDate(d.getDate() - (6 - i));
            const k = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
            return { date: k, label: d.toLocaleDateString('en-US', { weekday: 'narrow' }), mins: byDay[k] || 0 };
        });
    }
    const SQUAD_ROOM = 'akshat-utkarsh';
    const SQUAD_CHEER_SEEN = 'thrive_ak_last_cheer_v1';
    let _squadData = null;
    let _squadPoll = null;
    let _squadInFlight = false;
    let _sqH2hMode = 'bars';
    let _sqLastHbAt = 0;
    const SQ_MY_COLOR_KEY = 'thrive_ak_squad_color_v1';
    const getAkSquadColor = () => localStorage.getItem(SQ_MY_COLOR_KEY) || '#A855F7';
    function applySquadPayload(d) {
        if (!d || d.status !== 'success') return;
        _squadData = d;
        _squadData._recvAt = Date.now();
        renderSquadView();
        const wb = document.getElementById('wb-squad');
        if (wb) renderSquadMiniWidget(wb);
        const partnerLive = (_squadData.members || []).some(m => m.userId !== 'akshat' && m.isLive);
        document.getElementById('rail-squad-dot')?.classList.toggle('hidden', !partnerLive);
        const cheers = _squadData.cheers || [];
        const seen = parseInt(localStorage.getItem(SQUAD_CHEER_SEEN) || '0', 10);
        const latest = cheers.find(c => c.toId === 'akshat' && c.fromId !== 'akshat' && (c.ts || 0) > seen);
        if (latest) {
            localStorage.setItem(SQUAD_CHEER_SEEN, String(latest.ts));
            if (seen > 0) {
                document.getElementById('ak-cheer-em').textContent = latest.emoji || '🔥';
                document.getElementById('ak-cheer-from').textContent = latest.fromName || 'Utkarsh';
                document.getElementById('ak-cheer-msg').textContent = latest.message || '';
                const bn = document.getElementById('ak-cheer-banner');
                bn?.classList.remove('hidden');
                setTimeout(() => bn?.classList.add('hidden'), 6500);
                playChime();
            }
        } else if (!seen && cheers[0]?.ts) {
            localStorage.setItem(SQUAD_CHEER_SEEN, String(cheers[0].ts));
        }
    }
    async function setAkSquadColor(hex) {
        try { localStorage.setItem(SQ_MY_COLOR_KEY, hex); } catch {}
        if (_squadData?.members) {
            const me = _squadData.members.find(m => m.userId === 'akshat');
            if (me) me.avatarColor = hex;
            renderSquadView();
        }
        try {
            const res = await fetch('/api/squad/color', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ roomId: SQUAD_ROOM, userId: 'akshat', color: hex, todayDate: todayLocal() })
            });
            if (res.ok) applySquadPayload(await res.json());
            toast('Color updated!');
        } catch {}
    }
    async function sendSquadHeartbeat(event = null, explicitColor = false, forceReset = false) {
        if (!navigator.onLine) return;
        _sqLastHbAt = Date.now();
        const last7 = await buildAkLast7();
        const status = _pomo.running ? (_pomo.mode === 'focus' ? 'focusing' : 'break') : (_pomo.remaining < _pomo.totalSec ? 'paused' : 'idle');
        const todayLog = (_pomo.todayLog || []).slice(0, 10).map(l => ({
            task: l.task || 'Deep Focus',
            durationMin: parseInt(l.durationMin || Math.round((l.duration || 0) / 60), 10) || 0,
            completedAt: l.completedAt || 0,
            goalDone: !!l.goalDone,
            segmentGoal: l.segmentGoal || '',
            segmentIndex: l.segmentIndex || 0,
            segmentTotal: l.segmentTotal || 0
        }));
        const curSeg = (_pomo.segPlan && _pomo.mode === 'focus') ? _pomo.segPlan.segments[_pomo.segIdx] : null;
        const liveTask = curSeg
            ? `Seg ${_pomo.segIdx + 1}/${_pomo.segPlan.segments.length}${curSeg.goal ? ' · ' + curSeg.goal : ''}`
            : ((document.getElementById('focus-task-input')?.value || '').trim() || 'Deep Focus');
        try {
            const res = await fetch('/api/squad/heartbeat', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    roomId: SQUAD_ROOM,
                    userId: 'akshat',
                    displayName: _prefs.owner || 'Akshat',
                    avatarColor: getAkSquadColor(),
                    explicitColor,
                    dailyQuotaMin: parseInt(_prefs.dailyQuotaMin || 240, 10),
                    todayDate: todayLocal(),
                    minsToday: _pomo.minsToday || 0,
                    sessionsToday: _pomo.sessionsToday || 0,
                    streak: _pomo.streak || 0,
                    status,
                    liveTask,
                    liveRemainingSec: _pomo.remaining || 0,
                    liveTotalSec: _pomo.totalSec || 0,
                    todayLog,
                    last7Days: last7,
                    forceReset,
                    event
                }), cache: 'no-store'
            });
            if (res.ok) applySquadPayload(await res.json());
        } catch {}
    }
    async function fetchSquadData(heal = false) {
        if (_squadInFlight) return;
        _squadInFlight = true;
        try {
            const res = await fetch(`/api/squad/${SQUAD_ROOM}?today=${encodeURIComponent(todayLocal())}${heal ? '&heal=1' : ''}&_=${Date.now()}`, { cache: 'no-store' });
            if (res.ok) applySquadPayload(await res.json());
        } catch {} finally {
            _squadInFlight = false;
        }
    }
    function renderSquadMiniWidget(body) {
        const members = _squadData?.members || [];
        if (!members.length) { body.innerHTML = `<small style="color:var(--text-3)">Syncing Akshat &amp; Utkarsh…</small>`; return; }
        body.innerHTML = `<div class="sq-widget-list">${members.slice(0, 3).map(m => {
            const pct = Math.min(100, Math.round(((m.minsToday || 0) / Math.max(1, m.dailyQuotaMin || 240)) * 100));
            return `<div class="sq-w-row">
                <div><span>${m.isLive ? '🟢 ' : ''}<strong>${esc(m.displayName)}</strong></span><span class="mono">${fmtSqMins(m.minsToday)} / ${fmtSqMins(m.dailyQuotaMin)}</span></div>
                <div class="sq-w-bar"><i style="width:${pct}%;background:${esc(m.avatarColor || '#38BDF8')}"></i></div>
            </div>`;
        }).join('')}</div>`;
    }
    function renderSquadView() {
        const d = _squadData; if (!d) return;
        const members = d.members || [];
        const q = Math.max(1, d.combinedQuotaMin || 480);
        const tot = d.combinedMinsToday || 0;
        const pct = Math.min(100, Math.round((tot / q) * 100));
        const combEl = document.getElementById('sq-combined');
        if (combEl) combEl.textContent = `${fmtSqMins(tot)} / ${fmtSqMins(q)} (${pct}%)`;
        const leadEl = document.getElementById('sq-lead');
        if (leadEl) {
            const warn = d.storageWarning ? ` • ⚠ ${d.storageWarning}` : '';
            leadEl.textContent = (tot > 0
                ? `Studying together: ${fmtSqMins(tot)} logged today (${members.map(m => `${m.displayName} ${fmtSqMins(m.minsToday)}`).join(' · ')})`
                : 'Ready to start a calm study session together!') + warn;
            leadEl.style.color = d.storageWarning ? '#F59E0B' : '';
        }
        const m0 = members[0], m1 = members[1];
        const rA = document.getElementById('sq-race-a'), rB = document.getElementById('sq-race-b');
        if (rA && m0) { rA.style.width = `${Math.min(100, Math.round((m0.minsToday||0)/q*100))}%`; rA.style.background = m0.avatarColor || '#A855F7'; }
        if (rB && m1) { rB.style.width = `${Math.min(100, Math.round((m1.minsToday||0)/q*100))}%`; rB.style.background = m1.avatarColor || '#10B981'; }
        const leg = document.getElementById('sq-legend');
        if (leg) leg.innerHTML = members.map(m => `<span><b style="color:${esc(m.avatarColor||'#10B981')}">●</b> ${esc(m.displayName)}: ${fmtSqMins(m.minsToday)} / ${fmtSqMins(m.dailyQuotaMin)}</span>`).join('')
            + `<span class="sqe-online-sum">${d.onlineCount || 0}/${members.length} Online${d.liveCount ? ` · ${d.liveCount} Live` : ''}</span>`;
        if (typeof SquadUI !== 'undefined') {
            SquadUI.renderColorPicker(document.getElementById('sq-my-color'), (members.find(m => m.userId === 'akshat')?.avatarColor) || getAkSquadColor(), 'My Color:', setAkSquadColor);
        }
        const other = members.find(m => m.userId !== 'akshat') || members[0];
        const pruneBtn = document.getElementById('btn-sq-prune');
        if (pruneBtn) {
            const ex = Number(d.extraMembersCount || 0);
            pruneBtn.textContent = ex > 0 ? `🧹 Remove Others (${ex})` : '🔒 Only Us (2)';
            pruneBtn.classList.toggle('primary-chip', ex > 0);
        }
        const tgt = document.getElementById('sq-cheer-target'); if (tgt && other) tgt.textContent = `to ${other.displayName}`;
        const mWrap = document.getElementById('sq-members');
        const driftSec = Math.max(0, Math.floor((Date.now() - (d._recvAt || Date.now())) / 1000));
        if (mWrap) mWrap.innerHTML = members.map(m => {
            const mp = Math.min(100, Math.round(((m.minsToday||0)/Math.max(1, m.dailyQuotaMin||240))*100));
            const circ = 188.5, off = (circ*(1 - mp/100)).toFixed(2);
            const liveM = m.isLive ? { ...m, liveRemainingSec: Math.max(0, (m.liveRemainingSec || 0) - driftSec) } : m;
            const p = typeof SquadUI !== 'undefined' ? SquadUI.presenceInfo(liveM) : { cls: m.isLive ? 'live' : 'offline', pill: m.isLive ? '● LIVE' : '○ OFFLINE', text: m.isLive ? 'Focusing' : 'Idle' };
            const pace = typeof SquadPower !== 'undefined' ? SquadPower.paceText(m) : '';
            const logs = (m.todayLog || []).slice(0, 4).map(l => `<div class="sq-m-log-row"><span>${typeof FocusSegments !== 'undefined' ? FocusSegments.renderLogTaskHTML(l) : esc(l.task)}</span><b class="mono">${l.durationMin}m</b></div>`).join('') || '<small style="color:var(--text-3)">No sessions logged today yet.</small>';
            return `<div class="desk-card sq-member-card ${m.isLive?'is-live':''}" style="border-top:3px solid ${esc(m.avatarColor||'#10B981')}">
                <div class="sq-m-top">
                    <span class="sq-m-avatar" style="background:${esc(m.avatarColor||'#10B981')}">${esc((m.displayName||'U')[0].toUpperCase())}</span>
                    <div class="sq-m-info">
                        <h3>${esc(m.displayName)} ${m.userId==='akshat'?'<span class="badge">You</span>':''} ${m.permanent?'<span class="badge" title="Permanent Squad member">Permanent</span>':''} <span class="sqe-presence-pill ${p.cls}">${p.pill}</span></h3>
                        <div class="sq-m-status ${m.isLive?'live':''}">${esc(p.text)}</div>
                    </div>
                    <div class="sq-m-ring">
                        <svg viewBox="0 0 70 70" width="68" height="68"><g transform="rotate(-90 35 35)">
                            <circle cx="35" cy="35" r="30" fill="none" stroke="var(--input-bg)" stroke-width="6"/>
                            <circle cx="35" cy="35" r="30" fill="none" stroke="${esc(m.avatarColor||'#10B981')}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${off}"/>
                        </g></svg>
                        <span>${mp}%</span>
                    </div>
                </div>
                <div class="sq-m-stats">
                    <div><b>${fmtSqMins(m.minsToday)}</b><small>Logged</small></div>
                    <div><b>${fmtSqMins(m.dailyQuotaMin)}</b><small>Quota</small></div>
                    <div><b>${m.sessionsToday||0}</b><small>Sessions</small></div>
                    <div><b>${m.streak||0}d</b><small>Streak</small></div>
                </div>
                ${pace ? `<small style="font-family:var(--font-mono);font-size:0.68rem;color:var(--text-3)">${esc(pace)}</small>` : ''}
                <div class="sq-m-logs">${logs}</div>
            </div>`;
        }).join('');
        if (typeof SquadPower !== 'undefined') {
            SquadPower.renderPowerRow(document.getElementById('sq-power-row'), d, {
                myId: 'akshat',
                onSharedGoal: async (action, cfg) => {
                    try {
                        const r = await fetch('/api/squad/shared_goal', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ roomId:SQUAD_ROOM, userId:'akshat', byName:_prefs.owner||'Akshat', todayDate:todayLocal(), action, ...cfg }) });
                        if (r.ok) applySquadPayload(await r.json());
                        if (_activeView === 'calendar') renderCalendarView();
                        hydrateWidget('calendar');
                        toast(action === 'add' ? '🤝 Shared goal added to both calendars!' : action === 'delete' ? 'Shared goal removed' : 'Shared goal updated!');
                    } catch {}
                },
                onSprint: async (action, minutes) => {
                    try {
                        const task = (document.getElementById('focus-task-input')?.value || '').trim() || 'Study Together';
                        const r = await fetch('/api/squad/sprint', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ roomId:SQUAD_ROOM, userId:'akshat', displayName:_prefs.owner||'Akshat', action, minutes, task, todayDate:todayLocal() }) });
                        if (r.ok) applySquadPayload(await r.json());
                        if (action === 'start' || action === 'join') {
                            switchView('focus');
                            setPomoMode('focus', minutes);
                            startPomo();
                            toast(`🤝 ${minutes}m session started together!`);
                        } else toast('Session ended');
                    } catch {}
                }
            });
            SquadPower.renderPacts(document.getElementById('sq-pacts-box'), d, {
                myId: 'akshat',
                onPact: async (action, id, title) => {
                    try { const r = await fetch('/api/squad/pact', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ roomId:SQUAD_ROOM, userId:'akshat', action, id, title, todayDate:todayLocal() }) }); if (r.ok) applySquadPayload(await r.json()); } catch {}
                }
            });
        }
        const chart = document.getElementById('sq-h2h-chart');
        if (chart && typeof SquadUI !== 'undefined') SquadUI.renderH2H(chart, m0, m1, _sqH2hMode);
        const feed = document.getElementById('sq-feed');
        if (feed && typeof SquadUI !== 'undefined') SquadUI.renderFeed(feed, d.feed, d.serverNowMs, 'akshat');
    }
    function startSquadPolling() {
        if (_squadPoll) clearTimeout(_squadPoll);
        sendSquadHeartbeat();
        const loop = async () => {
            if (!document.hidden) {
                if (Date.now() - _sqLastHbAt >= 25000) await sendSquadHeartbeat();
                else await fetchSquadData(false);
            }
            const delay = _activeView === 'squad' ? 2500 : 12000;
            _squadPoll = setTimeout(loop, delay);
        };
        _squadPoll = setTimeout(loop, 2500);
    }

    function openStandBy() {
        _standbyOpen = true;
        document.getElementById('standby-overlay').classList.remove('hidden');
        document.body.classList.add('standby-open');
        applyPreferences();
        updateQuoteDisplays();
        updateStandbyWeather();
        tickClock(true);
    }
    function closeStandBy() {
        _standbyOpen = false;
        document.body.classList.remove('standby-open');
        document.getElementById('standby-overlay').classList.add('hidden');
    }

    /* ===== EVENTS ===== */
    function wireEvents() {
        document.querySelectorAll('.rail-btn').forEach(b => b.addEventListener('click', () => switchView(b.dataset.view)));
        document.getElementById('btn-rail-brand').onclick = openCommandPalette;
        document.getElementById('btn-cmd-open').onclick = openCommandPalette;
        document.getElementById('cmd-close').onclick = closeCommandPalette;
        document.getElementById('cmd-backdrop').onclick = e => { if (e.target.id === 'cmd-backdrop') closeCommandPalette(); };
        document.getElementById('cmd-input').oninput = e => renderCommands(e.target.value);
        window.addEventListener('keydown', e => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCommandPalette(); }
            if (e.key === 'Escape') { closeCommandPalette(); closeModal(); closeDrawers(); }
        });

        document.getElementById('di-pomo').onclick = () => switchView('focus');
        document.getElementById('di-sound').onclick = () => openDrawer('sound-drawer');

        document.getElementById('topbar-mini-clock').onclick = openStandBy;
        document.getElementById('btn-standby').onclick = openStandBy;
        document.getElementById('focus-to-standby').onclick = openStandBy;
        document.getElementById('sb-exit').onclick = closeStandBy;
        document.getElementById('sb-dim-toggle').onclick = () => { _standbyDim = !_standbyDim; document.getElementById('standby-overlay').classList.toggle('dimmed', _standbyDim); };
        document.getElementById('sb-style-cycle').onclick = () => {
            const idx = STANDBY_STYLES.findIndex(s => s.id === _prefs.standbyStyle);
            _prefs.standbyStyle = STANDBY_STYLES[(idx + 1) % STANDBY_STYLES.length].id;
            savePrefs(); applyPreferences(); tickClock(true);
        };

        document.getElementById('btn-fullscreen').onclick = () => {
            if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
            else document.exitFullscreen?.().catch(() => {});
        };
        document.getElementById('btn-wakelock').onclick = () => { applyWakeLock(!_prefs.wakeLock); toast(_prefs.wakeLock ? 'Screen stays awake ☀️' : 'Normal sleep restored'); };
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                tickClock(true);
                if (_prefs.wakeLock) applyWakeLock(true);
                if (_prefs.smoothSweep) startSweepLoop();
            } else if (_sweepRaf) {
                cancelAnimationFrame(_sweepRaf);
                _sweepRaf = null;
            }
        });

        document.getElementById('btn-edit-layout').onclick = () => setEditMode(!_editMode);
        document.getElementById('btn-done-edit').onclick = () => { setEditMode(false); toast('Layout saved ✓'); };
        document.getElementById('btn-cancel-swap')?.addEventListener('click', () => {
            _swapIdx = null; updateEditBanner(); renderWidgetGrid(); toast('Swap cancelled');
        });
        document.getElementById('btn-edit-undo')?.addEventListener('click', undoEdit);
        document.getElementById('btn-edit-save-preset')?.addEventListener('click', () => {
            openModal('Save Layout & Colors Preset', `
                <form class="stack-form" id="ep-form" autocomplete="off">
                    <input type="text" id="ep-name" placeholder="Preset name (e.g. Emerald Focus)" required maxlength="24">
                    <button type="submit" class="btn-solid">Save Preset</button>
                </form>`, b => {
                b.querySelector('#ep-form').onsubmit = ev => {
                    ev.preventDefault();
                    const nm = b.querySelector('#ep-name').value.trim();
                    if (!nm) return;
                    const np = {
                        id: 'cp_' + Date.now(), name: nm, desc: 'Saved from Edit Mode',
                        theme: _prefs.theme, clockStyle: _prefs.clockStyle,
                        widgets: _prefs.widgets.map(w => ({ ...w }))
                    };
                    _customPresets.push(np); _prefs.presetId = np.id;
                    saveJSON(PRESETS_KEY, _customPresets); savePrefs();
                    renderStudioPresets(); renderPresetChips(); closeModal();
                    toast(`Saved preset “${nm}”`);
                };
            });
        });
        document.querySelectorAll('#edit-all-tints button').forEach(b => b.onclick = () => {
            pushEditUndo();
            const t = b.dataset.at || 'default';
            _prefs.widgets.forEach(w => { w.tint = t; delete w.color; });
            _prefs.presetId = 'custom'; savePrefs(); renderWidgetGrid();
            toast(`All widgets → ${t}`);
        });
        document.getElementById('edit-all-color')?.addEventListener('change', e => {
            pushEditUndo();
            const col = e.target.value;
            _prefs.widgets.forEach(w => { w.color = col; w.tint = 'default'; });
            _prefs.presetId = 'custom'; savePrefs(); renderWidgetGrid();
            toast(`Painted all widgets ${col}`);
        });
        document.querySelectorAll('#edit-preset-colors button').forEach(b => b.onclick = () => {
            _prefs.presetColor = b.dataset.pc || '';
            savePrefs(); applyPreferences(); syncEditToolkit();
            toast(_prefs.presetColor ? `Presets color set` : 'Presets color → Auto');
        });
        document.getElementById('edit-preset-color')?.addEventListener('change', e => {
            _prefs.presetColor = e.target.value;
            savePrefs(); applyPreferences(); syncEditToolkit();
        });
        document.querySelectorAll('#edit-grid-cols button').forEach(b => b.onclick = () => {
            pushEditUndo();
            _prefs.gridCols = b.dataset.gc || 'auto';
            savePrefs(); applyPreferences(); syncEditToolkit();
            toast(`Columns: ${_prefs.gridCols}`);
        });
        let _sizeAllStep = 0;
        document.getElementById('btn-edit-size-all')?.addEventListener('click', () => {
            pushEditUndo();
            _sizeAllStep = (_sizeAllStep + 1) % 3;
            const target = _sizeAllStep === 1 ? 's' : _sizeAllStep === 2 ? 'w' : null;
            _prefs.widgets.forEach(w => {
                const def = WIDGET_DEFS.find(d => d.id === w.id);
                w.size = target || (def?.defaultSize || 's');
            });
            _prefs.presetId = 'custom'; savePrefs(); renderWidgetGrid();
            toast(target === 's' ? 'All widgets → 1×1' : target === 'w' ? 'All widgets → 2×1' : 'All widgets → Auto sizes');
        });
        document.getElementById('btn-edit-clear-colors')?.addEventListener('click', () => {
            pushEditUndo();
            _prefs.presetColor = '';
            _prefs.globalTextColor = '';
            _prefs.globalTitleColor = '';
            _prefs.globalBorderColor = '';
            _prefs.widgets.forEach(w => { w.tint = 'default'; delete w.color; delete w.textColor; delete w.titleColor; });
            savePrefs(); applyPreferences(); syncEditToolkit(); renderWidgetGrid();
            toast('All widget, text & preset colors cleared');
        });
        // Overall Text, Titles, Borders & Advanced Drawer
        document.getElementById('btn-edit-adv')?.addEventListener('click', () => {
            const pAdv = document.getElementById('edit-adv-panel');
            const btn = document.getElementById('btn-edit-adv');
            if (!pAdv) return;
            const hidden = pAdv.classList.toggle('hidden');
            btn?.classList.toggle('active', !hidden);
            btn?.setAttribute('aria-expanded', String(!hidden));
            if (!hidden) syncEditToolkit();
        });
        const bindColorRow = (sel, attr, inpId, key, label) => {
            document.querySelectorAll(`${sel} button`).forEach(b => b.onclick = () => {
                pushEditUndo();
                _prefs[key] = b.dataset[attr] || '';
                savePrefs(); applyPreferences(); syncEditToolkit();
                toast(`${label}: ${_prefs[key] ? _prefs[key] : 'Auto'}`);
            });
            document.getElementById(inpId)?.addEventListener('change', e => {
                pushEditUndo();
                _prefs[key] = e.target.value;
                savePrefs(); applyPreferences(); syncEditToolkit();
            });
        };
        bindColorRow('#edit-text-colors', 'tc', 'edit-text-color', 'globalTextColor', 'Text color');
        bindColorRow('#edit-title-colors', 'hc', 'edit-title-color', 'globalTitleColor', 'Titles color');
        bindColorRow('#edit-border-colors', 'bc', 'edit-border-color', 'globalBorderColor', 'Borders color');
        const HARMONIES = {
            midnightgold: { tint: 'oled',    presetColor: '#F59E0B', globalTextColor: '#FDE68A', globalTitleColor: '#F59E0B', globalBorderColor: '#F59E0B' },
            cyberice:     { tint: 'sky',     presetColor: '#38BDF8', globalTextColor: '#E0F2FE', globalTitleColor: '#38BDF8', globalBorderColor: '#38BDF8' },
            botanical:    { tint: 'emerald', presetColor: '#10B981', globalTextColor: '#ECFDF5', globalTitleColor: '#34D399', globalBorderColor: '#10B981' },
            sakura:       { tint: 'rose',    presetColor: '#FB7185', globalTextColor: '#FFF1F2', globalTitleColor: '#FB7185', globalBorderColor: '#FB7185' },
            paperink:     { tint: 'clear',   presetColor: '#334155', globalTextColor: '#1E293B', globalTitleColor: '#334155', globalBorderColor: '#64748B' }
        };
        document.querySelectorAll('#edit-harmonies button').forEach(b => b.onclick = () => {
            const h = HARMONIES[b.dataset.hm]; if (!h) return;
            pushEditUndo();
            _prefs.widgets.forEach(w => { w.tint = h.tint; delete w.color; delete w.textColor; delete w.titleColor; });
            Object.assign(_prefs, {
                presetColor: h.presetColor,
                globalTextColor: h.globalTextColor,
                globalTitleColor: h.globalTitleColor,
                globalBorderColor: h.globalBorderColor
            });
            savePrefs(); applyPreferences(); syncEditToolkit(); renderWidgetGrid();
            toast(`Harmony: ${b.textContent}`);
        });
        const bindEditSl = (id, lblId, key, sfx) => {
            const el = document.getElementById(id), lbl = document.getElementById(lblId);
            if (!el) return;
            el.oninput = () => {
                _prefs[key] = parseInt(el.value, 10);
                if (lbl) lbl.textContent = `${_prefs[key]}${sfx}`;
                applyPreferences(); savePrefs();
            };
        };
        bindEditSl('edit-card-alpha', 'edit-alpha-val', 'cardAlpha', '%');
        bindEditSl('edit-card-radius', 'edit-rad-val', 'radius', 'px');
        bindEditSl('edit-grid-gap', 'edit-gap-val', 'gridGap', 'px');
        const bindEditSeg = (sel, attr, key) => {
            document.querySelectorAll(`${sel} button`).forEach(b => b.onclick = () => {
                pushEditUndo();
                _prefs[key] = b.dataset[attr];
                savePrefs(); applyPreferences(); syncEditToolkit();
            });
        };
        bindEditSeg('#edit-card-pad', 'cp', 'cardPad');
        bindEditSeg('#edit-border-w', 'ebw', 'borderW');
        bindEditSeg('#edit-whead', 'ewh', 'whead');
        bindEditSeg('#edit-shadow-d', 'esd', 'shadowD');
        document.getElementById('btn-edit-copy-style')?.addEventListener('click', () => {
            const snap = {
                theme: _prefs.theme, presetColor: _prefs.presetColor, gridCols: _prefs.gridCols,
                globalTextColor: _prefs.globalTextColor, globalTitleColor: _prefs.globalTitleColor,
                globalBorderColor: _prefs.globalBorderColor, cardPad: _prefs.cardPad,
                cardAlpha: _prefs.cardAlpha, radius: _prefs.radius, gridGap: _prefs.gridGap,
                borderW: _prefs.borderW, whead: _prefs.whead, shadowD: _prefs.shadowD,
                widgets: _prefs.widgets.map(w => ({ id: w.id, size: w.size, tint: w.tint, color: w.color, textColor: w.textColor, titleColor: w.titleColor }))
            };
            const txt = JSON.stringify(snap, null, 2);
            if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast('Style JSON copied!')).catch(() => toast('Copy blocked by browser'));
            else toast('Clipboard unavailable');
        });
        // Per-Widget Color Popover bindings
        document.getElementById('wcp-close')?.addEventListener('click', closeWidgetColorPop);
        document.querySelectorAll('#wcp-tints button').forEach(b => b.onclick = () => {
            if (_colorPopIdx === null || !_prefs.widgets[_colorPopIdx]) return;
            pushEditUndo();
            const w = _prefs.widgets[_colorPopIdx];
            w.tint = b.dataset.wt || 'default'; delete w.color;
            _prefs.presetId = 'custom'; savePrefs(); renderWidgetGrid();
            document.querySelectorAll('#wcp-tints button').forEach(x => x.classList.toggle('active', x === b));
            toast(`Tint: ${w.tint}`);
        });
        document.getElementById('wcp-hex')?.addEventListener('change', e => {
            if (_colorPopIdx === null || !_prefs.widgets[_colorPopIdx]) return;
            pushEditUndo();
            const w = _prefs.widgets[_colorPopIdx];
            w.color = e.target.value; w.tint = 'default';
            _prefs.presetId = 'custom'; savePrefs(); renderWidgetGrid();
            document.querySelectorAll('#wcp-tints button').forEach(x => x.classList.remove('active'));
        });
        document.getElementById('wcp-clear-hex')?.addEventListener('click', () => {
            if (_colorPopIdx === null || !_prefs.widgets[_colorPopIdx]) return;
            pushEditUndo();
            delete _prefs.widgets[_colorPopIdx].color;
            savePrefs(); renderWidgetGrid(); closeWidgetColorPop();
        });
        document.getElementById('wcp-text-hex')?.addEventListener('change', e => {
            if (_colorPopIdx === null || !_prefs.widgets[_colorPopIdx]) return;
            pushEditUndo();
            _prefs.widgets[_colorPopIdx].textColor = e.target.value;
            savePrefs(); renderWidgetGrid();
        });
        document.getElementById('wcp-clear-text')?.addEventListener('click', () => {
            if (_colorPopIdx === null || !_prefs.widgets[_colorPopIdx]) return;
            pushEditUndo();
            delete _prefs.widgets[_colorPopIdx].textColor;
            savePrefs(); renderWidgetGrid();
        });
        document.getElementById('wcp-title-hex')?.addEventListener('change', e => {
            if (_colorPopIdx === null || !_prefs.widgets[_colorPopIdx]) return;
            pushEditUndo();
            _prefs.widgets[_colorPopIdx].titleColor = e.target.value;
            savePrefs(); renderWidgetGrid();
        });
        document.getElementById('wcp-clear-title')?.addEventListener('click', () => {
            if (_colorPopIdx === null || !_prefs.widgets[_colorPopIdx]) return;
            pushEditUndo();
            delete _prefs.widgets[_colorPopIdx].titleColor;
            savePrefs(); renderWidgetGrid();
        });
        document.getElementById('wcp-move-first')?.addEventListener('click', () => {
            if (_colorPopIdx === null || !_prefs.widgets[_colorPopIdx] || _colorPopIdx === 0) return;
            pushEditUndo();
            const moved = _prefs.widgets.splice(_colorPopIdx, 1)[0];
            _prefs.widgets.unshift(moved);
            _prefs.presetId = 'custom'; savePrefs(); renderWidgetGrid(); closeWidgetColorPop();
            toast('Moved widget to top');
        });
        document.getElementById('wcp-move-last')?.addEventListener('click', () => {
            if (_colorPopIdx === null || !_prefs.widgets[_colorPopIdx] || _colorPopIdx === _prefs.widgets.length - 1) return;
            pushEditUndo();
            const moved = _prefs.widgets.splice(_colorPopIdx, 1)[0];
            _prefs.widgets.push(moved);
            _prefs.presetId = 'custom'; savePrefs(); renderWidgetGrid(); closeWidgetColorPop();
            toast('Moved widget to end');
        });
        document.getElementById('wcp-apply-all')?.addEventListener('click', () => {
            if (_colorPopIdx === null || !_prefs.widgets[_colorPopIdx]) return;
            pushEditUndo();
            const src = _prefs.widgets[_colorPopIdx];
            _prefs.widgets.forEach(w => {
                w.tint = src.tint || 'default';
                if (src.color) w.color = src.color; else delete w.color;
                if (src.textColor) w.textColor = src.textColor; else delete w.textColor;
                if (src.titleColor) w.titleColor = src.titleColor; else delete w.titleColor;
            });
            savePrefs(); renderWidgetGrid(); closeWidgetColorPop();
            toast('Applied colors to all widgets');
        });
        document.getElementById('wcp-reset-one')?.addEventListener('click', () => {
            if (_colorPopIdx === null || !_prefs.widgets[_colorPopIdx]) return;
            pushEditUndo();
            const w = _prefs.widgets[_colorPopIdx];
            w.tint = 'default'; delete w.color; delete w.textColor; delete w.titleColor;
            savePrefs(); renderWidgetGrid(); closeWidgetColorPop();
        });
        document.getElementById('btn-reset-layout').onclick = () => { pushEditUndo(); _swapIdx = null; closeWidgetColorPop(); updateEditBanner(); applyPreset(BUILTIN_PRESETS[0]); };
        document.getElementById('btn-edit-add-w').onclick = () => openDrawer('studio-drawer', 'widgets');

        document.getElementById('btn-open-studio').onclick = () => openDrawer('studio-drawer');
        document.getElementById('btn-customize').onclick = () => openDrawer('studio-drawer');
        document.getElementById('btn-empty-open-studio').onclick = () => openDrawer('studio-drawer', 'widgets');
        document.getElementById('btn-close-studio').onclick = closeDrawers;
        document.getElementById('btn-sound-drawer').onclick = () => openDrawer('sound-drawer');
        document.getElementById('btn-focus-more-sounds').onclick = () => openDrawer('sound-drawer');
        document.getElementById('btn-close-sound').onclick = closeDrawers;
        document.getElementById('drawer-backdrop').onclick = closeDrawers;

        document.querySelectorAll('.dtab').forEach(t => {
            t.onclick = () => {
                document.querySelectorAll('.dtab').forEach(x => x.classList.toggle('active', x === t));
                document.querySelectorAll('.stab-panel').forEach(p => p.classList.toggle('active', p.dataset.stab === t.dataset.stab));
            };
        });

        // Segmented Look & Surface controls
        const bindSeg = (selector, attr, key, cb) => {
            const sync = () => document.querySelectorAll(`${selector} button`).forEach(b => b.classList.toggle('active', String(b.dataset[attr]) === String(_prefs[key])));
            sync();
            document.querySelectorAll(`${selector} button`).forEach(b => {
                b.onclick = () => { _prefs[key] = attr === 'scale' ? parseFloat(b.dataset[attr]) : b.dataset[attr]; savePrefs(); applyPreferences(); sync(); if (cb) cb(); };
            });
        };
        bindSeg('#studio-clock-style', 'clock', 'clockStyle', () => { hydrateWidget('clock'); tickClock(true); startSweepLoop(); });
        bindSeg('#studio-analog-skin', 'as', 'analogSkin', () => { hydrateWidget('clock'); applyPreferences(); tickClock(true); });
        bindSeg('#studio-analog-hands', 'ah', 'analogHands', () => { hydrateWidget('clock'); applyPreferences(); tickClock(true); });
        bindSeg('#studio-clock-weight', 'cw', 'clockWeight');
        bindSeg('#studio-clock-sep', 'sep', 'clockSep', () => { hydrateWidget('clock'); tickClock(true); });
        bindSeg('#studio-clock-frame', 'cf', 'clockFrame');
        bindSeg('#studio-sec-style', 'ss', 'secStyle', () => { hydrateWidget('clock'); tickClock(true); });
        const tintWrap = document.getElementById('studio-clock-tint');
        if (tintWrap) {
            const syncTint = () => tintWrap.querySelectorAll('button').forEach(b => b.classList.toggle('active', (b.dataset.ct || '') === (_prefs.clockTint || '')));
            syncTint();
            tintWrap.querySelectorAll('button').forEach(b => {
                b.onclick = () => { _prefs.clockTint = b.dataset.ct || ''; savePrefs(); applyPreferences(); syncTint(); };
            });
        }
        bindSeg('#studio-standby-style', 'sb', 'standbyStyle', () => applyPreferences());
        bindSeg('#studio-font-pack', 'fp', 'fontPack');
        bindSeg('#studio-backdrop-grid', 'bg', 'backdrop');
        bindSeg('#studio-card-style', 'cs', 'cardStyle');
        bindSeg('#studio-density', 'dn', 'density');
        bindSeg('#studio-font-scale', 'scale', 'fontScale');
        bindSeg('#studio-rail-pos', 'rp', 'railPos');
        bindSeg('#studio-rail-style', 'rs', 'railStyle');
        bindSeg('#studio-header-style', 'hs', 'headerStyle');
        bindSeg('#studio-border-w', 'bw', 'borderW');
        bindSeg('#studio-shadow-d', 'sd', 'shadowD');
        bindSeg('#studio-whead', 'wh', 'whead');
        bindSeg('#studio-motion', 'mo', 'motion');
        bindSeg('#studio-date-fmt', 'df', 'dateFmt', () => tickClock(true));
        bindSeg('#studio-clock-align', 'ca', 'clockAlign');
        document.querySelectorAll('#studio-theme-filter button').forEach(b => {
            b.onclick = () => {
                _themeFilter = b.dataset.tf;
                document.querySelectorAll('#studio-theme-filter button').forEach(x => x.classList.toggle('active', x === b));
                renderStudioThemes();
            };
        });
        document.getElementById('btn-surprise-look')?.addEventListener('click', () => {
            const t = THEMES[Math.floor(Math.random() * THEMES.length)];
            const bgs = ['mesh','dots','grid','horizon','starfield','topo','softglow','papergrain','blueprint','prism'];
            const mats = ['glass','matte','edge','elevated','frost','outlined'];
            _prefs.theme = t.id; _prefs.accent = null; _prefs.accent2 = null;
            _prefs.backdrop = bgs[Math.floor(Math.random() * bgs.length)];
            _prefs.cardStyle = mats[Math.floor(Math.random() * mats.length)];
            savePrefs(); applyPreferences(); renderStudioThemes(); renderStudioAccents();
            toast(`Surprise: ${t.name}`);
        });
        document.getElementById('btn-reset-looks')?.addEventListener('click', () => {
            Object.assign(_prefs, {
                theme: 'aurora', accent: null, accent2: null, backdrop: 'mesh', fontPack: 'editorial',
                cardStyle: 'glass', cardAlpha: 72, blurPx: 16, radius: 22, gridGap: 15,
                borderW: 'norm', shadowD: 'soft', whead: 'full', motion: 'snappy',
                uiSat: 100, uiCon: 100, uiBri: 100, uiSepia: 0, uiHue: 0, dimmer: 0, warm: 0
            });
            savePrefs(); applyPreferences(); renderStudioThemes(); renderStudioAccents();
            toast('Visual styling reset');
        });
        document.getElementById('studio-widget-search')?.addEventListener('input', e => renderStudioWidgetToggles(e.target.value));

        // Sliders
        const bindSlider = (id, lblId, key, suffix = '%') => {
            const el = document.getElementById(id), lbl = document.getElementById(lblId);
            if (!el || !lbl) return;
            el.value = _prefs[key] ?? 0; lbl.textContent = `${el.value}${suffix}`;
            el.oninput = () => { _prefs[key] = parseInt(el.value, 10); lbl.textContent = `${el.value}${suffix}`; applyPreferences(); savePrefs(); };
        };
        bindSlider('opt-card-alpha', 'opt-card-alpha-val', 'cardAlpha', '%');
        bindSlider('opt-blur-px', 'opt-blur-px-val', 'blurPx', 'px');
        bindSlider('opt-radius', 'opt-radius-val', 'radius', 'px');
        bindSlider('opt-grid-gap', 'opt-grid-gap-val', 'gridGap', 'px');
        bindSlider('opt-clock-scale', 'opt-clock-scale-val', 'clockScale', '%');
        bindSlider('opt-wall-dim', 'opt-wall-dim-val', 'wallDim', '%');
        bindSlider('opt-wall-blur', 'opt-wall-blur-val', 'wallBlur', 'px');
        bindSlider('opt-wall-gray', 'opt-wall-gray-val', 'wallGray', '%');
        bindSlider('opt-ui-sat', 'opt-ui-sat-val', 'uiSat', '%');
        bindSlider('opt-ui-con', 'opt-ui-con-val', 'uiCon', '%');
        bindSlider('opt-ui-bri', 'opt-ui-bri-val', 'uiBri', '%');
        bindSlider('opt-ui-sepia', 'opt-ui-sepia-val', 'uiSepia', '%');
        bindSlider('opt-ui-hue', 'opt-ui-hue-val', 'uiHue', '°');
        bindSlider('opt-dimmer', 'opt-dimmer-val', 'dimmer', '%');
        bindSlider('opt-warm', 'opt-warm-val', 'warm', '%');

        // Wallpaper upload/clear
        document.getElementById('opt-wallpaper-file').onchange = e => handleWallpaperUpload(e.target.files?.[0]);
        document.getElementById('btn-clear-wallpaper').onclick = async () => {
            try { localStorage.removeItem(WALL_KEY); } catch {}
            try { await dbRemove('appState', WALL_IDB_KEY); } catch {}
            applyWallpaper(); toast('Wallpaper cleared');
        };

        // Display & Addon switches
        const bindChk = (id, key, cb) => {
            const el = document.getElementById(id); if (!el) return;
            el.checked = Boolean(_prefs[key]);
            el.onchange = () => { _prefs[key] = el.checked; savePrefs(); applyPreferences(); if (cb) cb(el.checked); };
        };
        bindChk('opt-24h', 'use24h', tickClock);
        bindChk('opt-leadzero', 'leadZero', tickClock);
        bindChk('opt-seconds', 'showSeconds', () => { hydrateWidget('clock'); tickClock(); });
        bindChk('opt-smooth-sweep', 'smoothSweep', () => startSweepLoop());
        bindChk('opt-blink-colon', 'blinkColon', () => hydrateWidget('clock'));
        bindChk('opt-an-nums', 'analogNums', () => { hydrateWidget('clock'); applyPreferences(); });
        bindChk('opt-an-ticks', 'analogTicks', () => { hydrateWidget('clock'); applyPreferences(); });
        bindChk('opt-an-date', 'analogDate', () => { hydrateWidget('clock'); applyPreferences(); });
        bindChk('opt-show-greeting', 'showGreeting', tickClock);
        bindChk('opt-show-daybar', 'showDayBar', () => { hydrateWidget('clock'); tickClock(); });
        bindChk('opt-show-weeknum', 'showWeekNum', tickClock);
        bindChk('opt-show-ampm', 'showAmpm', tickClock);
        bindChk('opt-dual-tz', 'showDualTz', () => { hydrateWidget('clock'); tickClock(true); });
        bindChk('opt-clock-sun', 'showClockSun', () => { hydrateWidget('clock'); tickClock(true); });
        document.getElementById('btn-set-alarm')?.addEventListener('click', () => {
            const val = document.getElementById('opt-alarm-time')?.value;
            if (!val) return toast('Pick an alarm time');
            _prefs.alarmTime = val; _prefs.alarmEnabled = true; _lastAlarmKey = '';
            savePrefs(); hydrateWidget('clock'); tickClock(true); updateAlarmState(new Date());
            toast(`Alarm set for ${val} ⏰`);
        });
        document.getElementById('btn-clear-alarm')?.addEventListener('click', () => {
            _prefs.alarmEnabled = false; savePrefs(); hydrateWidget('clock'); tickClock(true); updateAlarmState(new Date());
            toast('Alarm turned off');
        });
        bindChk('opt-lowfx', 'lowFx', () => toast(_prefs.lowFx ? 'Low-FX Performance ON ⚡' : 'Rich Glass ON ✦'));
        bindChk('opt-hide-scroll', 'hideScroll');
        bindChk('opt-no-lift', 'noLift');
        bindChk('opt-show-mit', 'showMit');
        bindChk('opt-strict-focus', 'strictFocus');
        bindChk('opt-top-bar', 'topProgressBar');
        bindChk('opt-hourly-chime', 'hourlyChime');
        bindChk('opt-eye-care', 'eyeCare');
        bindChk('opt-water-nudge', 'waterNudge');
        bindChk('opt-auto-night', 'autoNight');
        bindChk('opt-ui-sound', 'uiSound');
        bindChk('opt-confetti', 'confetti');
        bindChk('opt-auto-break', 'autoBreak');
        bindChk('opt-auto-focus', 'autoFocus');
        bindChk('opt-haptics', 'haptics');
        bindChk('opt-mute-break', 'muteBreak');
        bindChk('opt-wakelock', 'wakeLock', applyWakeLock);
        bindChk('opt-drift', 'drift');
        bindChk('opt-di', 'dynamicIsland', updateDynamicIsland);
        bindChk('opt-tab-title', 'tabTitleTimer', updatePomoUI);
        const mantra = document.getElementById('opt-mantra');
        if (mantra) {
            mantra.value = _prefs.customMantra || '';
            mantra.oninput = () => { _prefs.customMantra = mantra.value; savePrefs(); tickClock(true); };
        }
        // Triple-Vault Sync ID & Sync Now
        const syncInp = document.getElementById('opt-sync-id');
        if (syncInp) syncInp.value = getSyncId();
        document.getElementById('btn-save-sync-id')?.addEventListener('click', async () => {
            const clean = (syncInp?.value || 'default').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || 'default';
            localStorage.setItem(SYNC_ID_KEY, clean);
            if (syncInp) syncInp.value = clean;
            toast(`Sync ID set: ${clean}`);
            await reconcileVaultOnBoot();
        });
        document.getElementById('btn-sync-now')?.addEventListener('click', async () => {
            setVaultStatus('↻ Syncing Vault…', 'Merging sessions, presets & customizations…');
            await flushVault(false);
            await reconcileVaultOnBoot();
            toast('Triple-Vault synced ✓');
        });
        document.getElementById('btn-log-manual-pomo')?.addEventListener('click', () => {
            openModal('Log Completed Focus Session', `
                <form class="stack-form" id="mpomo-form">
                    <div style="display:flex;gap:6px;flex-wrap:wrap">
                        ${[15,25,30,45,60,90].map(m => `<button type="button" class="chip-btn mp-q" data-m="${m}">${m}m</button>`).join('')}
                    </div>
                    <input type="number" id="mpomo-min" min="1" max="360" value="45" required placeholder="Minutes">
                    <input type="text" id="mpomo-task" value="Deep Focus" maxlength="60" placeholder="Session label">
                    <button type="submit" class="btn-solid">Save to Today’s Log</button>
                </form>`, b => {
                b.querySelectorAll('.mp-q').forEach(q => q.onclick = () => { b.querySelector('#mpomo-min').value = q.dataset.m; });
                b.querySelector('#mpomo-form').onsubmit = async e => {
                    e.preventDefault();
                    const mins = Math.max(1, parseInt(b.querySelector('#mpomo-min').value, 10) || 25);
                    const task = b.querySelector('#mpomo-task').value.trim() || 'Deep Focus';
                    const entry = { id: 'pd_m_' + Date.now(), date: todayLocal(), durationMin: mins, duration: mins * 60, task, completedAt: Date.now() };
                    await dbPut('pomodoro', entry);
                    _pomo.todayLog = [entry, ...(_pomo.todayLog || [])];
                    _pomo.sessionsToday++; _pomo.minsToday += mins; _pomo.fruitProgressMin += mins;
                    await flushVault(false);
                    updatePomoUI(); renderGarden();
                    if (_prefs.widgets.some(w => w.id === 'pomodoro')) hydrateWidget('pomodoro');
                    closeModal();
                    toast(`Logged +${mins}m focus ✓`);
                };
            });
        });

        document.getElementById('btn-full-backup')?.addEventListener('click', async () => {
            const payload = await buildVaultPayload();
            const stores = {};
            for (const st of ['todos','reminders','milestones','goals','expenses']) {
                try { stores[st] = await dbGetAll(st); } catch { stores[st] = []; }
            }
            const blob = new Blob([JSON.stringify({ app: 'thrive_desk', version: 2, ts: new Date().toISOString(), vault: payload, storage: payload.kv, stores }, null, 2)], { type: 'application/json' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `thrive_desk_full_${todayLocal()}.json`; a.click();
            toast('Full Desk backup saved 💾');
        });
        document.getElementById('btn-full-restore')?.addEventListener('click', () => document.getElementById('opt-full-restore-file')?.click());
        document.getElementById('opt-full-restore-file')?.addEventListener('change', e => {
            const file = e.target.files?.[0]; if (!file) return;
            const r = new FileReader();
            r.onload = async ev => {
                try {
                    const parsed = JSON.parse(ev.target.result);
                    const v = parsed.vault || { kv: parsed.storage || {} };
                    await applyRecoveredVault(v, true);
                    if (parsed.stores && typeof parsed.stores === 'object') {
                        for (const [st, rows] of Object.entries(parsed.stores)) {
                            if (Array.isArray(rows) && rows.length) {
                                try { await ThriveDB.putBatch(st, rows); } catch {}
                            }
                        }
                    }
                    await loadPomodoroStats();
                    await flushVault(false);
                    renderWidgetGrid();
                    toast('Full Desk restored safely ✓');
                } catch { toast('Invalid backup JSON'); }
            };
            r.readAsText(file);
        });

        // MIT Banner live input & done button
        const mitInp = document.getElementById('mit-input');
        const mitBtn = document.getElementById('mit-done-btn');
        if (mitInp) mitInp.oninput = () => { _prefs.mitText = mitInp.value; savePrefs(); };
        if (mitBtn) mitBtn.onclick = () => {
            _prefs.mitDone = !_prefs.mitDone; savePrefs(); applyPreferences();
            if (_prefs.mitDone && _prefs.confetti) {
                if (typeof ThriveCelebrate !== 'undefined') ThriveCelebrate.celebrate({ kind: 'mit', subtitle: _prefs.mitText || 'Top priority complete!' });
                else if (typeof TabletAddons !== 'undefined') TabletAddons.burstConfetti();
            }
            toast(_prefs.mitDone ? '🏆 #1 MIT completed!' : 'MIT reopened');
        };

        // Focus Protocols (sets Focus, Short Break, Long Break in one tap!)
        document.querySelectorAll('#studio-protocol-grid button').forEach(b => {
            b.onclick = () => {
                const [f, s, l] = b.dataset.proto.split(',').map(n => parseInt(n, 10));
                _pomo.focusMin = f; _prefs.shortBreakMin = s; _prefs.longBreakMin = l;
                document.getElementById('opt-short-min').value = s;
                document.getElementById('opt-long-min').value = l;
                savePrefs(); setPomoMode('focus', f);
                document.querySelectorAll('#studio-protocol-grid button').forEach(x => x.classList.toggle('active', x === b));
                toast(`Protocol set: ${f}m / ${s}m / ${l}m`);
            };
        });

        // Daily Deep-Work Quota slider
        const dqEl = document.getElementById('opt-daily-quota');
        const dqLbl = document.getElementById('opt-daily-quota-val');
        if (dqEl && dqLbl) {
            dqEl.value = _prefs.dailyQuotaMin || 240;
            dqLbl.textContent = `${(_prefs.dailyQuotaMin / 60).toFixed(1)}h`;
            dqEl.oninput = () => {
                _prefs.dailyQuotaMin = parseInt(dqEl.value, 10);
                dqLbl.textContent = `${(_prefs.dailyQuotaMin / 60).toFixed(1)}h`;
                savePrefs();
                if (_prefs.widgets.some(w => w.id === 'pomodoro')) hydrateWidget('pomodoro');
            };
        }

        // Numeric & Select Productivity Controls
        const bindVal = (id, key, isNum = false, cb = null) => {
            const el = document.getElementById(id); if (!el) return;
            el.value = _prefs[key];
            el.onchange = () => { _prefs[key] = isNum ? parseInt(el.value, 10) : el.value; savePrefs(); applyPreferences(); if (cb) cb(); };
        };
        bindVal('opt-short-min', 'shortBreakMin', true);
        bindVal('opt-long-min', 'longBreakMin', true);
        bindVal('opt-long-every', 'longEvery', true);
        bindVal('opt-wake-hr', 'wakeHr', true, tickClock);
        bindVal('opt-sleep-hr', 'sleepHr', true, tickClock);
        bindVal('opt-focus-sound', 'focusSound');
        bindVal('opt-chime-tone', 'chimeTone');
        bindVal('opt-eye-int', 'eyeInt', true);
        bindVal('opt-water-int', 'waterInt', true);
        bindVal('opt-night-hr', 'nightHour', true);
        bindVal('opt-night-theme', 'nightTheme');

        // Morning Brief Modal
        document.getElementById('btn-morning-brief').onclick = async () => {
            const todos = (await dbGetAll('todos')).filter(t => !t.done);
            const rems = (await dbGetAll('reminders')).filter(r => !r.done && r.date === todayLocal());
            const ms = (await dbGetAll('milestones')).sort((a,b) => (a.targetDate||'').localeCompare(b.targetDate||''));
            const nextMs = ms.find(m => daysUntil(m.targetDate) >= 0);
            const qPct = Math.min(100, Math.round((_pomo.minsToday / Math.max(30, _prefs.dailyQuotaMin || 240)) * 100));
            const wxStr = _weather ? `${weatherCodeMeta(_weather.code)[0]} ${_weather.temp}°` : '—';
            const q = getCurrentDeskQuote();
            closeDrawers();
            openModal('📋 Daily Brief', `
                <div class="brief-grid">
                    <div class="brief-stat"><strong>${todos.length}</strong><small>Tasks Left</small></div>
                    <div class="brief-stat"><strong>${rems.length}</strong><small>Due Today</small></div>
                    <div class="brief-stat"><strong>${qPct}%</strong><small>Focus Quota</small></div>
                    <div class="brief-stat"><strong>${wxStr}</strong><small>${esc(_weather?.city || _prefs.city)}</small></div>
                </div>
                ${nextMs ? `<div class="studio-item" style="margin-bottom:10px"><div><strong>${esc(nextMs.emoji||'🎯')} ${esc(nextMs.name)}</strong><small>${esc(nextMs.targetDate)}</small></div><span class="badge">${daysUntil(nextMs.targetDate)}d left</span></div>` : ''}
                ${_prefs.mitText ? `<div class="studio-item" style="margin-bottom:10px"><div><strong>#1 MIT</strong><small>${esc(_prefs.mitText)}</small></div></div>` : ''}
                <p style="font-family:var(--font-serif);font-style:italic;font-size:1.15rem;color:var(--text-2);text-align:center;padding:6px 0">“${esc(q.text)}”</p>
            `);
        };

        // Morning Reset (resets transient daily checks safely)
        document.getElementById('btn-morning-reset').onclick = async () => {
            _prefs.mitDone = false; _prefs.mitText = ''; savePrefs();
            _habits = { date: todayLocal(), water: 0, stretch: false, read: false, walk: false }; saveHabits();
            for (const c of await dbGetAll('checklist')) { c.checked = false; await dbPut('checklist', c); }
            applyPreferences(); renderWidgetGrid();
            toast('Fresh morning slate ready 🌅');
        };

        // Import Style JSON
        document.getElementById('btn-import-look').onclick = () => document.getElementById('opt-import-look-file').click();
        document.getElementById('opt-import-look-file').onchange = e => {
            const file = e.target.files?.[0]; if (!file) return;
            const r = new FileReader();
            r.onload = ev => {
                try {
                    const imported = JSON.parse(ev.target.result);
                    if (typeof imported !== 'object' || !imported) throw new Error();
                    _prefs = { ..._prefs, ...imported };
                    savePrefs(); applyPreferences(); renderWidgetGrid(); renderStudioThemes(); renderPresetChips();
                    toast('Style imported 🎨');
                } catch { toast('Invalid style JSON'); }
            };
            r.readAsText(file);
        };

        // Custom CSS power-user box
        const cssBox = document.getElementById('opt-custom-css');
        if (cssBox) cssBox.value = _prefs.customCss || '';
        document.getElementById('btn-apply-css').onclick = () => {
            _prefs.customCss = cssBox.value; savePrefs(); applyPreferences(); toast('Custom CSS applied ✦');
        };

        // Addon quick tests
        document.getElementById('btn-test-confetti').onclick = () => {
            if (typeof ThriveCelebrate !== 'undefined') ThriveCelebrate.celebrate({
                kind: 'preview',
                subtitle: 'Fireworks & confetti ready for your next big win!',
                stats: [
                    { value: fmtSqMins(_pomo.minsToday || 0), label: 'Today' },
                    { value: `${_pomo.sessionsToday || 0}`, label: 'Sessions' },
                    { value: `${_pomo.streak || 0}d`, label: 'Streak' }
                ]
            });
            else TabletAddons?.burstConfetti();
        };
        document.getElementById('btn-test-chime').onclick = playChime;

        document.getElementById('btn-evening-review')?.addEventListener('click', async () => {
            const todos = await dbGetAll('todos');
            const doneTodos = todos.filter(t => t.done).length;
            const quota = Math.max(30, _prefs.dailyQuotaMin || 240);
            const qPct = Math.min(100, Math.round((_pomo.minsToday / quota) * 100));
            const gamesToday = document.getElementById('games-today-count')?.textContent || '0';
            closeDrawers();
            openModal('🌙 Evening Review', `
                <div class="brief-grid">
                    <div class="brief-stat"><strong>${_pomo.minsToday}m</strong><small>Focused (${qPct}%)</small></div>
                    <div class="brief-stat"><strong>${doneTodos}/${todos.length}</strong><small>Tasks Done</small></div>
                    <div class="brief-stat"><strong>${_habits.water || 0}/8</strong><small>Water Glasses</small></div>
                    <div class="brief-stat"><strong>${gamesToday}</strong><small>Brain Games</small></div>
                </div>
                <p style="font-size:0.84rem;color:var(--text-2);text-align:center;line-height:1.45">
                    ${qPct >= 100 ? 'Outstanding work — you hit your daily focus quota!' : 'Every honest minute compounds. Park tomorrow’s #1 MIT and rest well.'}
                </p>
            `);
        });
        // UI click sound + optional subtle tablet haptic feedback
        document.addEventListener('click', e => {
            if (!e.target.closest('button')) return;
            if (_prefs.uiSound) TabletAddons?.playClickSound();
            if (_prefs.haptics && navigator.vibrate) try { navigator.vibrate(6); } catch {}
        }, { passive: true });

        // Live Studio Search (filters visible rows and auto-switches to matching tab!)
        const sSearch = document.getElementById('studio-search');
        if (sSearch) {
            sSearch.oninput = e => {
                const q = e.target.value.trim().toLowerCase();
                const items = document.querySelectorAll('.stab-panel .setting-row, .stab-panel .studio-item, .stab-panel .theme-card');
                let activeHits = 0;
                const activePanel = document.querySelector('.stab-panel.active');
                items.forEach(el => {
                    const hit = !q || el.textContent.toLowerCase().includes(q);
                    el.style.display = hit ? '' : 'none';
                    if (hit && activePanel?.contains(el)) activeHits++;
                });
                if (q && activeHits === 0) {
                    const targetPanel = [...document.querySelectorAll('.stab-panel')].find(p =>
                        p.textContent.toLowerCase().includes(q)
                    );
                    if (targetPanel) {
                        const tab = targetPanel.dataset.stab;
                        document.querySelectorAll('.dtab').forEach(x => x.classList.toggle('active', x.dataset.stab === tab));
                        document.querySelectorAll('.stab-panel').forEach(p => p.classList.toggle('active', p === targetPanel));
                    }
                }
            };
        }

        const owner = document.getElementById('opt-owner'); owner.value = _prefs.owner || '';
        owner.oninput = () => { _prefs.owner = owner.value.trim(); savePrefs(); tickClock(); };

        const city = document.getElementById('opt-city'); city.value = _prefs.city || '';
        document.getElementById('btn-save-city').onclick = () => {
            if (!city.value.trim()) return;
            _prefs.city = city.value.trim(); savePrefs(); fetchWeather(_prefs.city, true); toast(`Weather city: ${_prefs.city}`);
        };

        document.getElementById('btn-export-backup').onclick = () => typeof ThriveDB !== 'undefined' && ThriveDB.syncToCloud();
        document.getElementById('btn-import-backup').onclick = () => typeof ThriveDB !== 'undefined' && ThriveDB.pullFromCloud();
        document.getElementById('btn-export-look').onclick = () => {
            const blob = new Blob([JSON.stringify(_prefs, null, 2)], { type: 'application/json' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'thrive_desk_style.json'; a.click();
            toast('Style exported 🎨');
        };
        document.getElementById('btn-open-classic').onclick = () => { window.location.href = 'index.html'; };

        // Custom preset save
        document.getElementById('save-preset-form').onsubmit = e => {
            e.preventDefault(); const inp = document.getElementById('new-preset-name'), name = inp.value.trim(); if (!name) return;
            const np = { id: 'cp_' + Date.now(), name, desc: `${_prefs.widgets.length} widgets • ${_prefs.theme}`, widgets: _prefs.widgets.map(w => ({ ...w })) };
            _customPresets.push(np); _prefs.presetId = np.id; saveJSON(PRESETS_KEY, _customPresets); savePrefs();
            inp.value = ''; renderStudioPresets(); renderPresetChips(); toast(`Saved "${name}"`);
        };

        // Sound mixer
        document.getElementById('master-vol-slider').oninput = e => {
            _masterVol = parseInt(e.target.value, 10) / 100; document.getElementById('master-vol-label').textContent = `${e.target.value}%`;
            if (_masterGain && !_muted) _masterGain.gain.setTargetAtTime(_masterVol, _audioCtx.currentTime, 0.05);
        };
        document.getElementById('btn-sound-mute').onclick = e => {
            _muted = !_muted; e.target.textContent = _muted ? '🔇 Muted' : '🔊 Mute';
            if (_masterGain) _masterGain.gain.setTargetAtTime(_muted ? 0 : _masterVol, _audioCtx.currentTime, 0.05);
        };
        document.getElementById('btn-sound-stopall').onclick = stopAllSounds;
        let _sleepTimer = null;
        document.querySelectorAll('#sound-sleep-bar button').forEach(b => {
            b.onclick = () => {
                document.querySelectorAll('#sound-sleep-bar button').forEach(x => x.classList.toggle('active', x === b));
                if (_sleepTimer) { clearTimeout(_sleepTimer); _sleepTimer = null; }
                const mins = parseInt(b.dataset.slp, 10);
                if (mins > 0) {
                    _sleepTimer = setTimeout(() => { stopAllSounds(); toast('🌙 Sleep timer stopped audio'); }, mins * 60000);
                    toast(`Sleep timer: ${mins}m`);
                } else {
                    toast('Sleep timer off');
                }
            };
        });
        const mpWrap = document.getElementById('sound-mix-presets');
        SOUND_MIX_PRESETS.forEach(p => {
            const b = document.createElement('button'); b.className = 'chip-btn'; b.textContent = p.name;
            b.onclick = () => { stopAllSounds(); setTimeout(() => Object.entries(p.mix).forEach(([id, v]) => startSoundChannel(id, v)), 60); toast(`Playing ${p.name}`); };
            mpWrap.appendChild(b);
        });
        const fq = document.getElementById('focus-quick-sounds');
        SOUNDS.slice(0, 6).forEach(s => {
            const b = document.createElement('button'); b.className = 'qs-pill'; b.dataset.soundId = s.id; b.textContent = `${s.emoji} ${s.name.split(' ')[0]}`;
            b.onclick = () => toggleSoundChannel(s.id); fq.appendChild(b);
        });

        // Focus view
        document.querySelectorAll('.fmode-tab').forEach(b => b.onclick = () => {
            if (b.dataset.fmode === 'custom') {
                openModal('Custom Focus', `<form class="stack-form" id="cp-f"><input type="number" id="cp-min" min="1" max="180" value="${_pomo.focusMin}" required><button type="submit" class="btn-solid">Set Minutes</button></form>`, body => {
                    body.querySelector('#cp-f').onsubmit = e => { e.preventDefault(); setPomoMode('focus', parseInt(body.querySelector('#cp-min').value, 10) || 25); closeModal(); };
                }); return;
            }
            setPomoMode(b.dataset.fmode);
        });
        document.querySelectorAll('.fpreset').forEach(b => b.onclick = () => { _pomo.segPlan = null; _pomo.segIdx = 0; setPomoMode('focus', parseInt(b.dataset.min, 10)); });
        document.getElementById('btn-focus-segments')?.addEventListener('click', openTabletSegBuilder);
        document.getElementById('focus-toggle').onclick = togglePomo;
        document.getElementById('focus-reset').onclick = resetPomo;
        document.getElementById('focus-skip').onclick = completePomo;
        document.getElementById('focus-extend')?.addEventListener('click', () => {
            _pomo.remaining += 300;
            _pomo.totalSec += 300;
            _akTracker?.extend(300);
            updatePomoUI();
            toast('Extended +5 minutes');
        });
        // In-Window Focus Clock & UX Customizer Panel
        const fPanel = document.getElementById('focus-cust-panel');
        const fCustBtn = document.getElementById('focus-cust-btn');
        const syncFocusCust = () => {
            const ds = _prefs.focusDialStyle || 'ring';
            const ff = _prefs.focusFont || 'mono';
            const fa = _prefs.focusAtmo || 'theme';
            const ffr = _prefs.focusFrame || 'open';
            const facc = _prefs.focusAccent || '';
            document.querySelectorAll('#fcust-dial-style button').forEach(b => b.classList.toggle('active', b.dataset.fdial === ds));
            document.querySelectorAll('#fcust-font button').forEach(b => b.classList.toggle('active', b.dataset.ffont === ff));
            document.querySelectorAll('#fcust-atmo button').forEach(b => b.classList.toggle('active', b.dataset.fatmo === fa));
            document.querySelectorAll('#fcust-frame button').forEach(b => b.classList.toggle('active', b.dataset.fframe === ffr));
            document.querySelectorAll('#fcust-accent button').forEach(b => b.classList.toggle('active', (b.dataset.facc || '') === facc));
            const sc = document.getElementById('fcust-scale');
            const scl = document.getElementById('fcust-scale-val');
            if (sc) sc.value = _prefs.focusScale ?? 100;
            if (scl) scl.textContent = `${_prefs.focusScale ?? 100}%`;
            const setChk = (id, v) => { const el = document.getElementById(id); if (el) el.checked = v; };
            setChk('fcust-show-eta', _prefs.focusShowEta !== false);
            setChk('fcust-show-rounds', _prefs.focusShowRounds !== false);
            setChk('fcust-show-clock', _prefs.focusShowClock !== false);
            setChk('fcust-show-intent', _prefs.focusShowIntent !== false);
            setChk('fcust-show-presets', _prefs.focusShowPresets !== false);
            setChk('fcust-show-quote', _prefs.focusShowQuote !== false);
            setChk('fcust-count-up', Boolean(_prefs.focusCountUp));
            setChk('fcust-drain', Boolean(_prefs.focusDrain));
            setChk('fcust-show-pct', Boolean(_prefs.focusShowPct));
            setChk('fcust-half-chime', Boolean(_prefs.focusHalfChime));
            setChk('fcust-show-tools', _prefs.focusShowTools !== false);
            setChk('fcust-show-bbar', _prefs.focusShowBbar !== false);
        };
        syncFocusCust();
        const toggleCustPanel = () => {
            if (!fPanel) return;
            const open = fPanel.classList.toggle('hidden');
            fCustBtn?.classList.toggle('active', !open);
            fCustBtn?.setAttribute('aria-expanded', String(!open));
        };
        fCustBtn?.addEventListener('click', toggleCustPanel);
        document.querySelectorAll('#fcust-dial-style button').forEach(b => b.onclick = () => {
            _prefs.focusDialStyle = b.dataset.fdial;
            savePrefs(); syncFocusCust(); buildFocusTicks(true); updatePomoUI();
            toast(`Dial: ${b.textContent}`);
        });
        document.querySelectorAll('#fcust-font button').forEach(b => b.onclick = () => {
            _prefs.focusFont = b.dataset.ffont; savePrefs(); syncFocusCust(); updatePomoUI();
        });
        document.querySelectorAll('#fcust-atmo button').forEach(b => b.onclick = () => {
            _prefs.focusAtmo = b.dataset.fatmo; savePrefs(); syncFocusCust(); updatePomoUI();
        });
        document.querySelectorAll('#fcust-frame button').forEach(b => b.onclick = () => {
            _prefs.focusFrame = b.dataset.fframe; savePrefs(); syncFocusCust(); updatePomoUI();
        });
        document.querySelectorAll('#fcust-accent button').forEach(b => b.onclick = () => {
            _prefs.focusAccent = b.dataset.facc || ''; savePrefs(); syncFocusCust(); updatePomoUI();
        });
        const FOCUS_PRESETS = {
            braun:    { focusDialStyle: 'chrono',  focusFont: 'sans',    focusAtmo: 'warm',   focusFrame: 'bezel', focusAccent: '#F97316', focusScale: 100 },
            nothing:  { focusDialStyle: 'matrix',  focusFont: 'mono',    focusAtmo: 'oled',   focusFrame: 'open',  focusAccent: '#FB7185', focusScale: 100 },
            monolith: { focusDialStyle: 'stacked', focusFont: 'display', focusAtmo: 'ink',    focusFrame: 'open',  focusAccent: '#38BDF8', focusScale: 100 },
            zenink:   { focusDialStyle: 'horizon', focusFont: 'serif',   focusAtmo: 'cloud',  focusFrame: 'open',  focusAccent: '#10B981', focusScale: 100 },
            fliqlo:   { focusDialStyle: 'flip',    focusFont: 'mono',    focusAtmo: 'oled',   focusFrame: 'open',  focusAccent: '',        focusScale: 100 }
        };
        document.querySelectorAll('#fcust-presets button').forEach(b => b.onclick = () => {
            const p = FOCUS_PRESETS[b.dataset.fpre];
            if (!p) return;
            Object.assign(_prefs, p);
            savePrefs(); syncFocusCust(); buildFocusTicks(true); updatePomoUI();
            toast(`Focus Look: ${b.textContent}`);
        });
        document.getElementById('fcust-scale')?.addEventListener('input', e => {
            _prefs.focusScale = parseInt(e.target.value, 10) || 100;
            const scl = document.getElementById('fcust-scale-val');
            if (scl) scl.textContent = `${_prefs.focusScale}%`;
            savePrefs(); updatePomoUI();
        });
        [
            ['fcust-show-eta', 'focusShowEta'], ['fcust-show-rounds', 'focusShowRounds'],
            ['fcust-show-clock', 'focusShowClock'], ['fcust-show-intent', 'focusShowIntent'],
            ['fcust-show-presets', 'focusShowPresets'], ['fcust-show-quote', 'focusShowQuote'],
            ['fcust-count-up', 'focusCountUp'], ['fcust-drain', 'focusDrain'],
            ['fcust-show-pct', 'focusShowPct'], ['fcust-half-chime', 'focusHalfChime'],
            ['fcust-show-tools', 'focusShowTools'], ['fcust-show-bbar', 'focusShowBbar']
        ].forEach(([id, key]) => {
            document.getElementById(id)?.addEventListener('change', e => {
                _prefs[key] = e.target.checked; savePrefs(); updatePomoUI();
            });
        });
        document.getElementById('focus-cust-reset')?.addEventListener('click', () => {
            Object.assign(_prefs, {
                focusDialStyle: 'ring', focusFont: 'mono', focusAtmo: 'theme', focusFrame: 'open', focusAccent: '', focusScale: 100,
                focusShowEta: true, focusShowRounds: true, focusShowClock: true, focusShowIntent: true,
                focusShowPresets: true, focusShowQuote: true, focusCountUp: false, focusDrain: false,
                focusShowPct: false, focusHalfChime: false, focusShowTools: true, focusShowBbar: true
            });
            savePrefs(); syncFocusCust(); buildFocusTicks(true); updatePomoUI();
            toast('Focus look reset');
        });
        // Deep Focus Addons: Distraction Counter, Parking-Lot Scratchpad, 4-4-4-4 Breathe Modal
        document.getElementById('focus-distract-btn')?.addEventListener('click', () => {
            _pomo._distractions = (_pomo._distractions || 0) + 1;
            const dc = document.getElementById('focus-distract-count');
            if (dc) dc.textContent = String(_pomo._distractions);
            toast(`Drift logged (${_pomo._distractions}) — gently return to task`);
        });
        const scrPop = document.getElementById('focus-scratch-pop');
        const scrBtn = document.getElementById('focus-note-btn');
        const scrTa = document.getElementById('focus-scratch-ta');
        if (scrTa) {
            try { scrTa.value = localStorage.getItem('thrive_focus_scratch_v1') || ''; } catch {}
            scrTa.oninput = () => { try { localStorage.setItem('thrive_focus_scratch_v1', scrTa.value); } catch {} };
        }
        scrBtn?.addEventListener('click', () => {
            if (!scrPop) return;
            const hidden = scrPop.classList.toggle('hidden');
            scrBtn.classList.toggle('active', !hidden);
            if (!hidden) scrTa?.focus();
        });
        document.getElementById('focus-scratch-clear')?.addEventListener('click', () => {
            if (scrTa) scrTa.value = '';
            try { localStorage.removeItem('thrive_focus_scratch_v1'); } catch {}
            toast('Parking lot cleared');
        });
        document.getElementById('focus-breathe-btn')?.addEventListener('click', () => {
            let bTimer = null;
            openModal('4-4-4-4 Box Breathe Reset', `
                <div class="fbreath-modal">
                    <div class="fbreath-orb" id="fb-orb">4</div>
                    <div class="fbreath-lbl" id="fb-lbl">Inhale slowly…</div>
                    <button type="button" class="chip-btn primary-chip" id="fb-done">Back to Focus</button>
                </div>`, b => {
                const orb = b.querySelector('#fb-orb'), lbl = b.querySelector('#fb-lbl');
                const phases = [['Inhale slowly…', true], ['Hold gently…', true], ['Exhale fully…', false], ['Rest empty…', false]];
                let step = 0, sec = 4;
                orb.classList.add('expand');
                bTimer = setInterval(() => {
                    if (!document.getElementById('fb-orb')) { clearInterval(bTimer); return; }
                    sec--;
                    if (sec <= 0) {
                        step = (step + 1) % 4; sec = 4;
                        lbl.textContent = phases[step][0];
                        orb.classList.toggle('expand', phases[step][1]);
                    }
                    orb.textContent = String(sec);
                }, 1000);
                b.querySelector('#fb-done').onclick = () => { clearInterval(bTimer); closeModal(); };
            });
        });
        // Keyboard shortcuts inside Deep Focus view
        window.addEventListener('keydown', e => {
            if (_activeView !== 'focus') return;
            const tag = (e.target?.tagName || '').toLowerCase();
            if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.metaKey || e.ctrlKey || e.altKey) return;
            const k = e.key.toLowerCase();
            if (k === ' ') { e.preventDefault(); togglePomo(); }
            else if (k === 'r') { resetPomo(); toast('Timer reset'); }
            else if (k === 'z') { document.getElementById('focus-zen-toggle')?.click(); }
            else if (k === 'e') { document.getElementById('focus-extend')?.click(); }
            else if (k === 'c') { toggleCustPanel(); }
        });
        const fVol = document.getElementById('focus-sound-vol');
        const fVolLbl = document.getElementById('focus-sound-vol-lbl');
        if (fVol) {
            fVol.value = Math.round(_masterVol * 100);
            if (fVolLbl) fVolLbl.textContent = `${fVol.value}%`;
            fVol.oninput = () => {
                _masterVol = Math.max(0, Math.min(1, parseInt(fVol.value, 10) / 100));
                if (fVolLbl) fVolLbl.textContent = `${fVol.value}%`;
                if (_masterGain && _audioCtx && !_muted) _masterGain.gain.setTargetAtTime(_masterVol, _audioCtx.currentTime, 0.05);
            };
        }
        const taskInp = document.getElementById('focus-task-input');
        const syncIntentChips = () => {
            const cur = (taskInp?.value || '').trim().toLowerCase();
            document.querySelectorAll('.fintent-chip').forEach(c => c.classList.toggle('active', c.dataset.intent.toLowerCase() === cur));
        };
        document.querySelectorAll('.fintent-chip').forEach(c => {
            c.onclick = () => {
                if (taskInp) taskInp.value = c.dataset.intent;
                syncIntentChips();
            };
        });
        taskInp?.addEventListener('input', syncIntentChips);
        document.getElementById('focus-zen-toggle').onclick = () => {
            _focusZen = !_focusZen;
            document.getElementById('focus-stage').classList.toggle('zen', _focusZen);
            const zbtn = document.getElementById('focus-zen-toggle');
            if (zbtn) { zbtn.classList.toggle('active', _focusZen); zbtn.setAttribute('aria-pressed', String(_focusZen)); }
            toast(_focusZen ? 'Zen Focus ON' : 'Zen Focus OFF');
        };

        // Calendar (connected with Reminders, Tasks, Goals & Countdowns)
        document.getElementById('tcal-prev').onclick = () => { _calMonth--; if (_calMonth < 0) { _calMonth = 11; _calYear--; } renderCalendarView(); };
        document.getElementById('tcal-next').onclick = () => { _calMonth++; if (_calMonth > 11) { _calMonth = 0; _calYear++; } renderCalendarView(); };
        document.getElementById('tcal-today').onclick = () => { const n = new Date(); _calYear = n.getFullYear(); _calMonth = n.getMonth(); _calSelected = todayLocal(); renderCalendarView(); };
        document.getElementById('tcal-open-planner')?.addEventListener('click', () => switchView('planner'));
        document.querySelectorAll('#tcal-type-pills button').forEach(b => {
            b.onclick = () => { _calItemType = b.dataset.ctype || 'reminder'; syncCalTypeUI(); };
        });
        document.getElementById('tcal-event-date')?.addEventListener('change', e => {
            const v = e.target.value;
            if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
                const dt = new Date(v + 'T00:00:00');
                _calYear = dt.getFullYear(); _calMonth = dt.getMonth(); _calSelected = v;
                renderCalendarView();
            }
        });
        document.getElementById('tcal-quick-form').onsubmit = async e => {
            e.preventDefault();
            const title = document.getElementById('tcal-event-title').value.trim();
            const date = document.getElementById('tcal-event-date')?.value || _calSelected;
            const time = document.getElementById('tcal-event-time').value;
            if (!title) return;
            const dt = new Date(date + 'T00:00:00');
            _calYear = dt.getFullYear(); _calMonth = dt.getMonth(); _calSelected = date;
            if (_calItemType === 'countdown') {
                await dbPut('milestones', { id: 'ms_' + Date.now(), name: title, targetDate: date, emoji: '⏳' });
                hydrateWidget('milestones');
                if (_activeView === 'planner') renderPlannerView();
                toast('Countdown scheduled ⏳');
            } else if (_calItemType === 'goal') {
                const total = Math.max(1, parseInt(document.getElementById('tcal-goal-target')?.value, 10) || 1);
                const unit = (document.getElementById('tcal-goal-unit')?.value || 'done').trim();
                await dbPut('goals', { id: 'gl_' + Date.now(), name: title, current: 0, total, unit, tier: 'daily', targetDate: date, completed: false, createdAt: Date.now() });
                hydrateWidget('goals');
                if (_activeView === 'planner') renderPlannerView();
                toast('Goal deadline scheduled 🎯');
            } else if (_calItemType === 'todo') {
                await dbPut('todos', { id: 'td_' + Date.now(), text: title, title, date, done: false, createdAt: Date.now() });
                hydrateWidget('todos');
                if (_activeView === 'planner') renderPlannerView();
                toast('Task scheduled 📋');
            } else {
                await dbPut('reminders', { id: 'rm_' + Date.now(), title, date, time, datetime: `${date}T${time || '09:00'}`, done: false });
                hydrateWidget('agenda');
                toast('Reminder added 🔔');
            }
            document.getElementById('tcal-event-title').value = '';
            hydrateWidget('calendar');
            renderCalendarView();
        };

        // Quotes
        document.getElementById('q-next').onclick = () => { _qIndex++; renderQuotesView(); updateQuoteDisplays(); };
        document.getElementById('q-prev').onclick = () => { _qIndex = Math.max(0, _qIndex - 1); renderQuotesView(); };
        document.getElementById('q-search')?.addEventListener('input', e => { _qSearch = e.target.value; _qIndex = 0; renderQuotesView(); });
        document.getElementById('q-shuffle')?.addEventListener('click', () => {
            const list = filteredQuotes();
            if (list.length > 1) _qIndex = Math.floor(Math.random() * list.length);
            renderQuotesView(); updateQuoteDisplays();
        });
        document.getElementById('q-lock-cat')?.addEventListener('click', () => {
            if (_prefs.lockedQuoteCat && (_qCat === 'All' || _qCat === 'Favorites' || _prefs.lockedQuoteCat === _qCat)) {
                _prefs.lockedQuoteCat = '';
                toast('Desk quotes unlocked');
            } else if (_qCat !== 'All' && _qCat !== 'Favorites') {
                _prefs.lockedQuoteCat = _qCat;
                toast(`Desk quotes locked to ${_qCat}`);
            } else {
                toast('Pick a category first to lock');
            }
            savePrefs(); renderQuotesView(); updateQuoteDisplays();
        });
        document.getElementById('quote-interval').onchange = restartQuoteAuto;
        document.getElementById('q-fav').onclick = () => {
            const q = filteredQuotes()[_qIndex % filteredQuotes().length]; if (!q) return;
            if (_quoteState.favs.includes(q.text)) _quoteState.favs = _quoteState.favs.filter(x => x !== q.text); else _quoteState.favs.push(q.text);
            saveJSON(QUOTES_KEY, _quoteState); renderQuotesView();
        };
        document.getElementById('q-copy').onclick = () => { const q = filteredQuotes()[_qIndex % filteredQuotes().length]; if (q && navigator.clipboard) navigator.clipboard.writeText(`"${q.text}" — ${q.author}`).then(() => toast('Copied ⧉')); };
        document.getElementById('q-pin').onclick = () => { const q = filteredQuotes()[_qIndex % filteredQuotes().length]; if (!q) return; _quoteState.pinned = q; saveJSON(QUOTES_KEY, _quoteState); updateQuoteDisplays(); toast('Pinned to Desk 📌'); };
        document.getElementById('custom-quote-form').onsubmit = e => {
            e.preventDefault(); const text = document.getElementById('cq-text').value.trim(), author = document.getElementById('cq-author').value.trim() || _prefs.owner || 'Me', cat = document.getElementById('cq-cat').value;
            if (!text) return; _quoteState.custom.unshift({ text, author, cat }); if (!_quoteState.favs.includes(text)) _quoteState.favs.push(text);
            saveJSON(QUOTES_KEY, _quoteState); e.target.reset(); _qCat = 'All'; _qIndex = 0; renderQuotesView(); updateQuoteDisplays(); toast('Quote saved ✨');
        };

        // Planner
        document.getElementById('planner-todo-form').onsubmit = async e => {
            e.preventDefault(); const inp = document.getElementById('planner-todo-input'); if (!inp.value.trim()) return;
            await dbPut('todos', { id: 'td_'+Date.now(), text: inp.value.trim(), done: false, date: todayLocal(), createdAt: Date.now() });
            inp.value = ''; renderPlannerView(); hydrateWidget('todos');
        };
        document.getElementById('planner-cl-form').onsubmit = async e => {
            e.preventDefault(); const inp = document.getElementById('planner-cl-input'); if (!inp.value.trim()) return;
            await dbPut('checklist', { id: 'cl_'+Date.now(), listType: 'leaving', text: inp.value.trim(), checked: false });
            inp.value = ''; renderPlannerView();
        };
        document.getElementById('planner-reset-cl').onclick = async () => { for (const c of await dbGetAll('checklist')) { c.checked = false; await dbPut('checklist', c); } renderPlannerView(); toast('Reset'); };
        document.getElementById('planner-add-goal-btn').onclick = openAddGoalModal;
        document.getElementById('planner-add-ms-btn').onclick = openAddMilestoneModal;
        document.querySelectorAll('#planner-goal-tiers .tf-btn').forEach(b => b.onclick = () => { _plannerGoalTier = b.dataset.tier; document.querySelectorAll('#planner-goal-tiers .tf-btn').forEach(x => x.classList.toggle('active', x===b)); renderPlannerView(); });
        document.getElementById('planner-exp-form').onsubmit = async e => {
            e.preventDefault(); const amt = parseFloat(document.getElementById('planner-exp-amt').value), cat = document.getElementById('planner-exp-cat').value, desc = document.getElementById('planner-exp-desc').value.trim();
            if (!amt || !desc) return; const today = todayLocal();
            await dbPut('expenses', { id:'ex_'+Date.now(), amount:amt, category:cat, description:desc, date:today, month:today.slice(0,7), createdAt:Date.now() });
            e.target.reset(); renderPlannerView(); hydrateWidget('finance'); toast(`Logged ₹${amt}`);
        };
        const sendAkCheer = async (emoji, message) => {
            if (!message) return;
            const other = (_squadData?.members || []).find(m => m.userId !== 'akshat');
            const toId = other?.userId || 'utkarsh';
            // Optimistic instant message bubble!
            if (_squadData) {
                _squadData.feed = [{ id: 'opt_' + Date.now(), userId: 'akshat', name: _prefs.owner || 'Akshat', color: getAkSquadColor(), emoji, text: message, kind: 'chat', toName: other?.displayName || 'Utkarsh', ts: Date.now() }, ...(_squadData.feed || [])].slice(0, 30);
                renderSquadView();
            }
            try {
                const res = await fetch('/api/squad/cheer', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ roomId: SQUAD_ROOM, fromId: 'akshat', fromName: _prefs.owner || 'Akshat', toId, emoji, message, todayDate: todayLocal() })
                });
                if (res.ok) applySquadPayload(await res.json());
                toast(`Sent ${emoji} to ${other?.displayName || 'Utkarsh'}!`);
            } catch { toast('Offline — cheer not sent'); }
        };
        document.querySelectorAll('#sq-h2h-toggle button').forEach(b => b.onclick = () => {
            _sqH2hMode = b.dataset.hm;
            document.querySelectorAll('#sq-h2h-toggle button').forEach(x => x.classList.toggle('active', x === b));
            renderSquadView();
        });
        document.querySelectorAll('.sq-cheer-quick button').forEach(b => b.onclick = () => sendAkCheer(b.dataset.em, b.dataset.msg));
        document.getElementById('sq-cheer-form')?.addEventListener('submit', e => {
            e.preventDefault(); const inp = document.getElementById('sq-cheer-inp');
            sendAkCheer('🔥', inp.value.trim()); inp.value = '';
        });
        document.getElementById('btn-sq-refresh')?.addEventListener('click', async () => { await sendSquadHeartbeat(); await fetchSquadData(true); toast('Squad synced'); });
        document.getElementById('btn-sq-prune')?.addEventListener('click', async () => {
            try {
                const r = await fetch('/api/squad/prune_members', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({ roomId:SQUAD_ROOM, todayDate:todayLocal() }) });
                if (r.ok) {
                    const j = await r.json();
                    applySquadPayload(j);
                    const n = Number(j.removedCount || 0) + Number(j.removedDirectoryCount || 0);
                    toast(n > 0 ? `Removed ${n} extra user${n===1?'':'s'} — only Akshat & Utkarsh remain!` : '🔒 Squad locked — only Akshat & Utkarsh');
                }
            } catch { toast('Could not clean Squad right now'); }
        });
        document.getElementById('ak-cheer-close')?.addEventListener('click', () => document.getElementById('ak-cheer-banner')?.classList.add('hidden'));
        document.getElementById('tmodal-close').onclick = closeModal;
        document.getElementById('tmodal-backdrop').onclick = e => { if (e.target.id === 'tmodal-backdrop') closeModal(); };
    }

    async function seedIfEmpty() {
        try {
            if (typeof ThriveDB === 'undefined') return; await ThriveDB.open();
            if (await ThriveDB.get('appState', 'seeded_v2')) return;
            await ThriveDB.putBatch('milestones', [{ id:'newyear', name:'New Year 2027', targetDate:'2027-01-01', emoji:'🎆' }, { id:'gate2027', name:'GATE 2027', targetDate:'2027-02-01', emoji:'🎯' }]);
            await ThriveDB.putBatch('goals', [{ id:'daily_study', name:'Deep Study', current:0, total:4, unit:'hrs', tier:'daily', completed:false, createdAt:Date.now() }, { id:'daily_exercise', name:'Move & Stretch', current:0, total:30, unit:'min', tier:'daily', completed:false, createdAt:Date.now() }]);
            await ThriveDB.putBatch('checklist', [{ id:'cl_phone', listType:'leaving', text:'📱 Phone', checked:false }, { id:'cl_wallet', listType:'leaving', text:'💳 Wallet', checked:false }, { id:'cl_keys', listType:'leaving', text:'🔑 Keys', checked:false }, { id:'cl_bottle', listType:'leaving', text:'🍶 Bottle', checked:false }]);
            await ThriveDB.put('appState', { key: 'seeded_v2', value: true });
        } catch {}
    }

    async function init() {
        // Strip transient update cache-buster param (?u=...) cleanly without reload
        try {
            const sp = new URLSearchParams(location.search);
            if (sp.has('u')) {
                sp.delete('u');
                const qs = sp.toString();
                history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
            }
        } catch {}
        // Auto-enable Low-FX smoothly ONLY on truly brand-new low-RAM tablets (no saved prefs or mirror!)
        if (!localStorage.getItem(PREF_KEY) && !localStorage.getItem(VAULT_LS_KEY) && navigator.deviceMemory && navigator.deviceMemory <= 3) {
            _prefs.lowFx = true;
            _prefs.blurPx = 0;
        }
        applyPreferences();
        renderStudioThemes();
        renderLookCombos();
        renderStudioAccents();
        renderPresetChips();
        wireEvents();
        buildFocusTicks(true);
        renderWidgetGrid();
        updateQuoteDisplays();
        tickClock(true);
        setInterval(tickClock, 1000);
        startSweepLoop();
        if (typeof TabletGames !== 'undefined') TabletGames.init();
        // Hydrate DB-backed stats + Triple-Vault recovery without blocking first paint!
        (async () => {
            await seedIfEmpty();
            await reconcileVaultOnBoot();
            _prefs.widgets.forEach(w => {
                if (['todos','goals','calendar','agenda','milestones','finance','metrics','squad'].includes(w.id)) hydrateWidget(w.id);
            });
            startSquadPolling();
        })();
        // Flush active focus checkpoint & Triple-Vault safely whenever leaving/hiding/updating the tab
        const _freezeFocusOnExit = () => {
            if (_pomo.mode === 'focus' && _akTracker) {
                const task = document.getElementById('focus-task-input')?.value?.trim() || 'Deep Focus';
                const snap = _akTracker.freezeForHide(task);
                if (snap) {
                    upsertPomoMemory(snap);
                    dbPut('pomodoro', snap).catch(() => {});
                }
            }
            flushVault(true);
        };
        window.addEventListener('pagehide', _freezeFocusOnExit);
        window.addEventListener('beforeunload', _freezeFocusOnExit);
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') _freezeFocusOnExit();
            else fetchSquadData();
        });
        const defer = fn => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 900 }) : setTimeout(fn, 180));
        defer(() => {
            restartQuoteAuto();
            initBattery();
            fetchWeather(_prefs.city);
            if (_prefs.wakeLock) applyWakeLock(true);
            if (typeof TabletAddons !== 'undefined') {
                TabletAddons.startAddonLoop(() => _prefs, toast, playChime, tid => {
                    _prefs.theme = tid; _prefs.accent = null; _prefs.accent2 = null;
                    savePrefs(); applyPreferences(); renderStudioThemes();
                });
            }
        });
        const h = (location.hash || '').replace('#', '');
        if (h === 'standby') openStandBy();
        else if (['desk','focus','calendar','games','quotes','planner','squad'].includes(h)) switchView(h);
        const updNet = () => { const dot = document.getElementById('live-status-dot'); if (dot) dot.style.background = navigator.onLine ? 'var(--good)' : 'var(--warn)'; };
        window.addEventListener('online', updNet); window.addEventListener('offline', updNet); updNet();
    }

    return { init, switchView, openStandBy, flushVault, scheduleVaultSync, refreshGameWidget: () => { if (_prefs.widgets.some(w => w.id === 'games')) hydrateWidget('games'); } };
})();

window.ThriveDesk = ThriveDesk;
document.addEventListener('DOMContentLoaded', ThriveDesk.init);
