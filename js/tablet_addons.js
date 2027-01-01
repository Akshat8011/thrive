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
    function saveJSON(k, v) {
        try { localStorage.setItem(k, JSON.stringify(v)); localStorage.setItem('thrive_desk_kv_ts', String(Date.now())); } catch {}
        try { window.ThriveDesk?.scheduleVaultSync?.(); } catch {}
    }
    function esc(s) { return String(s ?? '').replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m])); }
    function todayKey() {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    }

    /* ===== EXTRA THEMES (combined with base 8 = 26 themes!) ===== */
    const EXTRA_THEMES = [
        { id: 'catppuccin',   name: 'Catppuccin',     bg: '#1E1E2E', accent: '#CBA6F7', accent2: '#F38BA8', light: false },
        { id: 'dracula',      name: 'Dracula',        bg: '#282A36', accent: '#BD93F9', accent2: '#FF79C6', light: false },
        { id: 'nord',         name: 'Nord Frost',     bg: '#242933', accent: '#88C0D0', accent2: '#81A1C1', light: false },
        { id: 'solarized',    name: 'Solarized Dark', bg: '#002B36', accent: '#2AA198', accent2: '#B58900', light: false },
        { id: 'gruvbox',      name: 'Gruvbox Warm',   bg: '#1D2021', accent: '#FE8019', accent2: '#FABD2F', light: false },
        { id: 'matcha',       name: 'Matcha Light',   bg: '#EEF3EA', accent: '#4D7C5D', accent2: '#B45309', light: true  },
        { id: 'abyss',        name: 'Ocean Abyss',    bg: '#040E1A', accent: '#38BDF8', accent2: '#2DD4BF', light: false },
        { id: 'sunset',       name: 'Sunset Gold',    bg: '#140A12', accent: '#FB923C', accent2: '#F43F5E', light: false },
        { id: 'linear',       name: 'Linear Slate',   bg: '#08090A', accent: '#5E6AD2', accent2: '#94A3B8', light: false },
        { id: 'moss',         name: 'Forest Moss',    bg: '#0B110D', accent: '#84CC16', accent2: '#EAB308', light: false },
        { id: 'cream',        name: 'Tokyo Cream',    bg: '#F7F4EE', accent: '#4F46E5', accent2: '#EA580C', light: true  },
        { id: 'graphite',     name: 'Graphite Pro',   bg: '#141517', accent: '#2DD4BF', accent2: '#60A5FA', light: false },
        { id: 'rosepine',     name: 'Rosé Pine',      bg: '#191724', accent: '#EBBCBA', accent2: '#C4A7E7', light: false },
        { id: 'tokyostorm',   name: 'Tokyo Storm',    bg: '#1A1B26', accent: '#7AA2F7', accent2: '#BB9AF7', light: false },
        { id: 'sagepaper',    name: 'Sage Paper',     bg: '#EFF3EE', accent: '#2E6F5E', accent2: '#C27D38', light: true  },
        { id: 'coppernoir',   name: 'Copper Noir',    bg: '#0D0B0A', accent: '#D98A4E', accent2: '#F2C18D', light: false },
        { id: 'cobaltlab',    name: 'Cobalt Lab',     bg: '#0A1628', accent: '#4DA3FF', accent2: '#34D399', light: false },
        { id: 'lavendermist', name: 'Lavender Mist',  bg: '#F3F1F8', accent: '#6D4AFF', accent2: '#EC4899', light: true  }
    ];

    const LOOK_COMBOS = [
        { id: 'studio-dark', label: 'Studio Dark',  theme: 'linear',     cardStyle: 'glass',    backdrop: 'grid',       fontPack: 'editorial', clockStyle: 'editorial', analogSkin: 'swiss',   borderW: 'hair', shadowD: 'soft' },
        { id: 'kyoto-calm',  label: 'Kyoto Calm',   theme: 'kyoto',      cardStyle: 'matte',    backdrop: 'papergrain', fontPack: 'serifcalm', clockStyle: 'analog',    analogSkin: 'roman',   borderW: 'hair', shadowD: 'soft' },
        { id: 'night-coder', label: 'Night Coder',  theme: 'tokyostorm', cardStyle: 'edge',     backdrop: 'blueprint',  fontPack: 'mono',      clockStyle: 'digital',   analogSkin: 'chrono',  borderW: 'norm', shadowD: 'none' },
        { id: 'braun-warm',  label: 'Braun Warm',   theme: 'coppernoir', cardStyle: 'elevated', backdrop: 'softglow',   fontPack: 'modern',    clockStyle: 'analog',    analogSkin: 'braun',   borderW: 'norm', shadowD: 'deep' },
        { id: 'sage-eink',   label: 'Sage E-Ink',   theme: 'sagepaper',  cardStyle: 'matte',    backdrop: 'papergrain', fontPack: 'classic',   clockStyle: 'word',      analogSkin: 'bauhaus', borderW: 'hair', shadowD: 'none' },
        { id: 'oled-zero',   label: 'OLED Zero',    theme: 'oled',       cardStyle: 'ghost',    backdrop: 'void',       fontPack: 'display',   clockStyle: 'flip',      analogSkin: 'nothing', borderW: 'hair', shadowD: 'none' }
    ];

    const FONT_PACKS = [
        { id: 'editorial', label: 'Editorial',   display: "'Outfit', sans-serif",              body: "'Inter', sans-serif",              serif: "'Instrument Serif', Georgia, serif" },
        { id: 'modern',    label: 'Modern',      display: "'Inter', sans-serif",               body: "'Inter', sans-serif",              serif: "'Inter', sans-serif" },
        { id: 'mono',      label: 'Mono Tech',   display: "'JetBrains Mono', monospace",       body: "'JetBrains Mono', monospace",      serif: "'JetBrains Mono', monospace" },
        { id: 'classic',   label: 'Classic',     display: "Georgia, serif",                    body: "system-ui, sans-serif",            serif: "Georgia, serif" },
        { id: 'rounded',   label: 'Soft Round',  display: "'Outfit', system-ui, sans-serif",   body: "'Outfit', sans-serif",             serif: "'Instrument Serif', Georgia, serif" },
        { id: 'display',   label: 'Bold Display',display: "'Outfit', sans-serif",              body: "'Inter', sans-serif",              serif: "'Outfit', sans-serif" },
        { id: 'serifcalm', label: 'Serif Calm',  display: "'Instrument Serif', Georgia, serif",body: "'Inter', sans-serif",              serif: "'Instrument Serif', Georgia, serif" }
    ];

    const ANALOG_SKINS = [
        { id: 'swiss',   label: 'Swiss' },
        { id: 'braun',   label: 'Braun' },
        { id: 'roman',   label: 'Roman' },
        { id: 'chrono',  label: 'Chrono' },
        { id: 'nothing', label: 'Dot' },
        { id: 'diver',   label: 'Diver' },
        { id: 'bauhaus', label: 'Bauhaus' },
        { id: 'pilot',   label: 'Pilot' },
        { id: 'nomos',   label: 'Nomos' },
        { id: 'cyber',   label: 'Cyber' }
    ];

    /* ===== 120 CURATED QUOTES (combined with base 30 = 150 total!) ===== */
    const EXTRA_QUOTES = [
        // Focus (15)
        { text: 'Where attention goes, energy flows and results follow.', author: 'Tony Robbins', cat: 'Focus' },
        { text: 'The successful warrior is the average person, with laser-like focus.', author: 'Bruce Lee', cat: 'Focus' },
        { text: 'Concentration is the secret of strength in every craft.', author: 'Ralph Waldo Emerson', cat: 'Focus' },
        { text: 'Multitasking is merely the opportunity to screw up more than one thing at a time.', author: 'Steve Uzzell', cat: 'Focus' },
        { text: 'What you choose to ignore defines what you are able to build.', author: 'Naval Ravikant', cat: 'Focus' },
        { text: 'Protect your first two hours of the day like they are solid gold.', author: 'Unknown', cat: 'Focus' },
        { text: 'Lack of direction, not lack of time, is the problem. We all have twenty-four hour days.', author: 'Zig Ziglar', cat: 'Focus' },
        { text: 'Energy flows where the quiet mind commits.', author: 'Unknown', cat: 'Focus' },
        { text: 'To do two things at once is to do neither.', author: 'Publilius Syrus', cat: 'Focus' },
        { text: 'Beware the barrenness of a busy life.', author: 'Socrates', cat: 'Focus' },
        { text: 'Saying no to the trivial gives your best work room to breathe.', author: 'Greg McKeown', cat: 'Focus' },
        { text: 'Turn off notifications; turn on your mind.', author: 'Unknown', cat: 'Focus' },
        { text: 'The art of being wise is the art of knowing what to overlook.', author: 'William James', cat: 'Focus' },
        { text: 'One single-minded morning can erase a whole week of hesitation.', author: 'Unknown', cat: 'Focus' },
        { text: 'Your attention is the rarest currency you will ever spend.', author: 'Unknown', cat: 'Focus' },

        // Deep Work (15)
        { text: 'Clarity about what matters provides clarity about what does not.', author: 'Cal Newport', cat: 'Deep Work' },
        { text: 'Three hours of deep work outproduces a full day of shallow busywork.', author: 'Cal Newport', cat: 'Deep Work' },
        { text: 'Boredom is the doorway to concentration; stop reaching for the screen.', author: 'Unknown', cat: 'Deep Work' },
        { text: 'To produce at your peak level you need to work for extended periods with full concentration.', author: 'Cal Newport', cat: 'Deep Work' },
        { text: 'Solitude is the school of genius.', author: 'Edward Gibbon', cat: 'Deep Work' },
        { text: 'Shut the door, silence the phone, solve the hard problem first.', author: 'Unknown', cat: 'Deep Work' },
        { text: 'Great work grows quietly inside uninterrupted blocks of time.', author: 'Paul Graham', cat: 'Deep Work' },
        { text: 'Schedule your focus block before the world schedules your distractions.', author: 'Unknown', cat: 'Deep Work' },
        { text: 'Mastery demands depth, not speed through a hundred open tabs.', author: 'Unknown', cat: 'Deep Work' },
        { text: 'Leave a session slightly energized, eager to pick up the exact next line tomorrow.', author: 'Ernest Hemingway', cat: 'Deep Work' },
        { text: 'The hardest part of deep work is always the first seven minutes.', author: 'Unknown', cat: 'Deep Work' },
        { text: 'When you sit down to think, actually think — do not merely react.', author: 'Naval Ravikant', cat: 'Deep Work' },
        { text: 'Uninterrupted attention compounds faster than almost any skill.', author: 'Unknown', cat: 'Deep Work' },
        { text: 'Write down the distraction on paper and stay inside the flow.', author: 'Unknown', cat: 'Deep Work' },
        { text: 'A single quiet desk can change the entire trajectory of a year.', author: 'Unknown', cat: 'Deep Work' },

        // Stoic (15)
        { text: 'We suffer more often in imagination than in reality.', author: 'Seneca', cat: 'Stoic' },
        { text: 'Waste no more time arguing about what a good person should be. Be one.', author: 'Marcus Aurelius', cat: 'Stoic' },
        { text: 'First say to yourself what you would be; and then do what you have to do.', author: 'Epictetus', cat: 'Stoic' },
        { text: 'If it is not right, do not do it; if it is not true, do not say it.', author: 'Marcus Aurelius', cat: 'Stoic' },
        { text: 'Begin at once to live, and count each separate day as a separate life.', author: 'Seneca', cat: 'Stoic' },
        { text: 'Wealth consists not in having great possessions, but in having few wants.', author: 'Epictetus', cat: 'Stoic' },
        { text: 'The soul becomes dyed with the color of its thoughts.', author: 'Marcus Aurelius', cat: 'Stoic' },
        { text: 'Difficulties strengthen the mind, as labor does the body.', author: 'Seneca', cat: 'Stoic' },
        { text: 'Control your perceptions, direct your actions, accept what lies beyond you.', author: 'Marcus Aurelius', cat: 'Stoic' },
        { text: 'No great thing is created suddenly.', author: 'Epictetus', cat: 'Stoic' },
        { text: 'How much more grievous are the consequences of anger than the causes of it.', author: 'Marcus Aurelius', cat: 'Stoic' },
        { text: 'He who fears death will never do anything worth of a living person.', author: 'Seneca', cat: 'Stoic' },
        { text: 'It is not events that disturb us, but our judgments about them.', author: 'Epictetus', cat: 'Stoic' },
        { text: 'Make the best use of what is in your power, and take the rest as it happens.', author: 'Epictetus', cat: 'Stoic' },
        { text: 'Quiet steadiness outlasts loud panic every single time.', author: 'Unknown', cat: 'Stoic' },

        // Discipline (15)
        { text: 'Motivation gets you started; discipline keeps you building when it rains.', author: 'Unknown', cat: 'Discipline' },
        { text: 'You do not rise to the level of your goals. You fall to the level of your systems.', author: 'James Clear', cat: 'Discipline' },
        { text: 'Every action you take is a vote for the type of person you wish to become.', author: 'James Clear', cat: 'Discipline' },
        { text: 'Amateurs sit and wait for inspiration; the rest of us just get up and go to work.', author: 'Stephen King', cat: 'Discipline' },
        { text: 'Hard choices, easy life. Easy choices, hard life.', author: 'Jerzy Gregorek', cat: 'Discipline' },
        { text: 'Win the morning, win the day.', author: 'Tim Ferriss', cat: 'Discipline' },
        { text: 'Show up on the days you least feel like showing up — those are the compound days.', author: 'Unknown', cat: 'Discipline' },
        { text: 'Suffer the pain of discipline or suffer the pain of regret.', author: 'Jim Rohn', cat: 'Discipline' },
        { text: 'Consistency beats intensity when measured in years.', author: 'Naval Ravikant', cat: 'Discipline' },
        { text: 'Never miss twice.', author: 'James Clear', cat: 'Discipline' },
        { text: 'Order in your desk creates order in your decisions.', author: 'Unknown', cat: 'Discipline' },
        { text: 'A year from now you may wish you had started today.', author: 'Karen Lamb', cat: 'Discipline' },
        { text: 'Small promises kept to yourself build unshakeable self-respect.', author: 'Unknown', cat: 'Discipline' },
        { text: 'The standard you walk past is the standard you accept.', author: 'David Morrison', cat: 'Discipline' },
        { text: 'Respect your calendar as deeply as you respect your ambitions.', author: 'Unknown', cat: 'Discipline' },

        // Engineering & Craft (15)
        { text: 'Simplicity is prerequisite for reliability.', author: 'Edsger W. Dijkstra', cat: 'Engineering' },
        { text: 'Make it work, make it right, make it fast.', author: 'Kent Beck', cat: 'Engineering' },
        { text: 'First, solve the problem. Then, write the code.', author: 'John Johnson', cat: 'Engineering' },
        { text: 'Premature optimization is the root of all evil.', author: 'Donald Knuth', cat: 'Engineering' },
        { text: 'Any fool can write code that a computer can understand. Good programmers write code humans understand.', author: 'Martin Fowler', cat: 'Engineering' },
        { text: 'Science is about knowing; engineering is about doing.', author: 'Henry Petroski', cat: 'Engineering' },
        { text: 'Details are not the details. They make the design.', author: 'Charles Eames', cat: 'Engineering' },
        { text: 'Good design is as little design as possible.', author: 'Dieter Rams', cat: 'Engineering' },
        { text: 'Measure twice, cut once; verify in reality, never assume.', author: 'Unknown', cat: 'Engineering' },
        { text: 'Perfection is achieved not when there is nothing more to add, but nothing left to take away.', author: 'Antoine de Saint-Exupéry', cat: 'Engineering' },
        { text: 'Understand the fundamentals first; tools change, physics does not.', author: 'Unknown', cat: 'Engineering' },
        { text: 'A complex system that works is invariably found to have evolved from a simple system that worked.', author: 'John Gall', cat: 'Engineering' },
        { text: 'Debug with patience: the machine is only obeying the exact instructions it received.', author: 'Unknown', cat: 'Engineering' },
        { text: 'Ship small, learn fast, tighten the craft every week.', author: 'Unknown', cat: 'Engineering' },
        { text: 'Build things so clean you would be proud to open the hood for anyone.', author: 'Unknown', cat: 'Engineering' },

        // Study & Mastery (15)
        { text: 'If you cannot explain it simply, you do not understand it well enough.', author: 'Richard Feynman', cat: 'Study' },
        { text: 'The first principle is that you must not fool yourself — and you are the easiest person to fool.', author: 'Richard Feynman', cat: 'Study' },
        { text: 'Live as if you were to die tomorrow. Learn as if you were to live forever.', author: 'Mahatma Gandhi', cat: 'Study' },
        { text: 'Practice does not make perfect. Only deliberate practice makes permanent.', author: 'Vince Lombardi', cat: 'Study' },
        { text: 'Test yourself early; struggling to recall teaches ten times more than rereading.', author: 'Unknown', cat: 'Study' },
        { text: 'An investment in knowledge pays the best interest.', author: 'Benjamin Franklin', cat: 'Study' },
        { text: 'Study to understand the derivation, not just to memorize the box.', author: 'Unknown', cat: 'Study' },
        { text: 'Mistakes during practice are free lessons paid for before the exam.', author: 'Unknown', cat: 'Study' },
        { text: 'Master the basics with obsessive patience — every tough problem hides simple parts.', author: 'Unknown', cat: 'Study' },
        { text: 'Read a hundred pages slowly rather than a thousand pages blindly.', author: 'Unknown', cat: 'Study' },
        { text: 'Sleep is the save button for everything you studied today.', author: 'Unknown', cat: 'Study' },
        { text: 'Questions open doors that passive highlighting keeps locked.', author: 'Unknown', cat: 'Study' },
        { text: 'Confusion is the honest beginning of real comprehension.', author: 'Unknown', cat: 'Study' },
        { text: 'Genius is one percent inspiration and ninety-nine percent perspiration.', author: 'Thomas Edison', cat: 'Study' },
        { text: 'Repetition spaced over days turns fragile notes into rock-solid intuition.', author: 'Unknown', cat: 'Study' },

        // Resilience (15)
        { text: 'Out of difficulties grow miracles.', author: 'Jean de La Bruyère', cat: 'Resilience' },
        { text: 'He who conquers himself is the mightiest warrior.', author: 'Confucius', cat: 'Resilience' },
        { text: 'It does not matter how slowly you go as long as you do not stop.', author: 'Confucius', cat: 'Resilience' },
        { text: 'Smooth seas do not make skillful sailors.', author: 'African Proverb', cat: 'Resilience' },
        { text: 'Energy and persistence conquer all things.', author: 'Benjamin Franklin', cat: 'Resilience' },
        { text: 'Rock bottom became the solid foundation on which I rebuilt my life.', author: 'J.K. Rowling', cat: 'Resilience' },
        { text: 'When you feel like quitting, rest — then remember why you began.', author: 'Unknown', cat: 'Resilience' },
        { text: 'Courage does not always roar; sometimes it is the quiet voice saying I will try again tomorrow.', author: 'Mary Anne Radmacher', cat: 'Resilience' },
        { text: 'Tough chapters forge the calmest minds.', author: 'Unknown', cat: 'Resilience' },
        { text: 'Bad days still count when you keep the streak alive with ten honest minutes.', author: 'Unknown', cat: 'Resilience' },
        { text: 'Stand firm through uncertainty; clarity arrives while moving forward.', author: 'Unknown', cat: 'Resilience' },
        { text: 'Do not judge the harvest by the seed you buried today.', author: 'Robert Louis Stevenson', cat: 'Resilience' },
        { text: 'Strength grows in the moments you think you cannot go on, yet keep going.', author: 'Unknown', cat: 'Resilience' },
        { text: 'Every setback carries exact data for a smarter second attempt.', author: 'Unknown', cat: 'Resilience' },
        { text: 'Endurance turns impossible distances into ordinary milestones.', author: 'Unknown', cat: 'Resilience' },

        // Wisdom & Creativity (15)
        { text: 'Knowing others is intelligence; knowing yourself is true wisdom.', author: 'Lao Tzu', cat: 'Wisdom' },
        { text: 'Be present above all else.', author: 'Naval Ravikant', cat: 'Wisdom' },
        { text: 'Plans are nothing; planning is everything.', author: 'Dwight D. Eisenhower', cat: 'Wisdom' },
        { text: 'A day well spent brings happy sleep.', author: 'Leonardo da Vinci', cat: 'Wisdom' },
        { text: 'Take care of the minutes and the hours will take care of themselves.', author: 'Lord Chesterfield', cat: 'Wisdom' },
        { text: 'The way to get started is to quit talking and begin doing.', author: 'Walt Disney', cat: 'Wisdom' },
        { text: 'Creativity is just connecting things.', author: 'Steve Jobs', cat: 'Creativity' },
        { text: 'Constraints are not limits; they are the architecture of originality.', author: 'Unknown', cat: 'Creativity' },
        { text: 'Have no fear of perfection — you will never reach it.', author: 'Salvador Dalí', cat: 'Creativity' },
        { text: 'Stay hungry, stay foolish.', author: 'Steve Jobs', cat: 'Creativity' },
        { text: 'Write drunk on curiosity; edit sober with discipline.', author: 'Unknown', cat: 'Creativity' },
        { text: 'Done is better than perfect sitting in a drafts folder.', author: 'Sheryl Sandberg', cat: 'Creativity' },
        { text: 'Make something people genuinely love to use every single morning.', author: 'Unknown', cat: 'Creativity' },
        { text: 'Curiosity turns ordinary rooms into laboratories.', author: 'Unknown', cat: 'Creativity' },
        { text: 'Imagination is more important than knowledge.', author: 'Albert Einstein', cat: 'Creativity' }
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
                } else if (skin === 'diver' && isHr) {
                    ticks += i === 0
                        ? `<polygon points="100,10 92,26 108,26" fill="var(--accent)"/>`
                        : `<rect x="96.5" y="12" width="7" height="${i % 15 === 0 ? 15 : 10}" rx="2" fill="var(--text)" transform="rotate(${i * 6} 100 100)"/>`;
                } else if (skin === 'bauhaus' && isHr) {
                    const bCol = i === 0 ? '#E11D48' : i === 15 ? '#F59E0B' : i === 30 ? '#3B82F6' : i === 45 ? '#10B981' : 'var(--text-2)';
                    ticks += `<circle cx="100" cy="16" r="${i % 15 === 0 ? 4.5 : 2.2}" fill="${bCol}" transform="rotate(${i * 6} 100 100)"/>`;
                } else if (skin === 'pilot' && i === 0) {
                    ticks += `<polygon points="100,11 93,24 107,24" fill="var(--text)"/><circle cx="90" cy="14" r="1.4" fill="var(--text)"/><circle cx="110" cy="14" r="1.4" fill="var(--text)"/>`;
                } else if (skin === 'nomos' && isHr) {
                    ticks += `<line x1="100" y1="12" x2="100" y2="${i % 15 === 0 ? 25 : 20}" stroke="var(--text)" stroke-width="1.35" stroke-linecap="round" transform="rotate(${i * 6} 100 100)"/>`;
                } else if (skin === 'cyber') {
                    ticks += `<line x1="100" y1="11" x2="100" y2="${isHr ? 22 : 16}" stroke="${isHr ? 'var(--accent)' : 'var(--text-3)'}" stroke-width="${isHr ? 2.4 : 1}" transform="rotate(${i * 6} 100 100)"/>`;
                } else {
                    ticks += `<line x1="100" y1="${y1}" x2="100" y2="${y2}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" transform="rotate(${i * 6} 100 100)"/>`;
                }
            }
        }

        let numerals = '';
        if (showNums && skin !== 'nothing' && skin !== 'diver' && skin !== 'cyber') {
            const set = skin === 'roman' || skin === 'bauhaus' ? [12, 3, 6, 9] : skin === 'swiss' ? [12, 3, 6, 9] : skin === 'nomos' ? [12, 2, 4, 6, 8, 10] : skin === 'pilot' ? [1,2,3,4,5,6,7,8,9,10,11] : [12,1,2,3,4,5,6,7,8,9,10,11];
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

        const subdial = (skin === 'chrono' || skin === 'nomos')
            ? `<circle cx="100" cy="134" r="20" fill="none" stroke="var(--border-strong)" stroke-width="1.2"/>
               <text x="100" y="138" text-anchor="middle" font-family="var(--font-mono)" font-size="8.5" font-weight="700" fill="var(--text-2)" id="${idPrefix}-subsec">00</text>`
            : skin === 'cyber'
            ? `<line x1="28" y1="100" x2="172" y2="100" stroke="var(--accent)" stroke-width="0.6" stroke-dasharray="3 5" opacity="0.45"/>
               <line x1="100" y1="28" x2="100" y2="172" stroke="var(--accent)" stroke-width="0.6" stroke-dasharray="3 5" opacity="0.45"/>
               <circle cx="100" cy="100" r="46" fill="none" stroke="var(--accent)" stroke-width="0.7" opacity="0.35"/>`
            : '';

        const dateWin = showDate
            ? `<g transform="translate(116, 91)">
                 <rect x="0" y="0" width="22" height="18" rx="4" fill="var(--input-bg)" stroke="var(--border-strong)" stroke-width="1"/>
                 <text x="11" y="12.5" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" font-weight="700" fill="var(--text)" id="${idPrefix}-date">${dayNum}</text>
               </g>`
            : '';

        const secCol = skin === 'swiss' ? '#E11D48' : skin === 'braun' ? '#F59E0B' : skin === 'nomos' ? '#2563EB' : skin === 'pilot' ? '#F97316' : 'var(--accent)';
        const faceFill = skin === 'nothing' ? 'rgba(0,0,0,0.4)' : skin === 'cyber' ? '#070C14' : 'var(--bg-elev-solid)';
        const bezelStroke = (skin === 'roman' || skin === 'cyber') ? 'var(--accent)' : 'var(--border-strong)';

        const hs = opts.analogHands || 'auto';
        const handKind = hs !== 'auto' ? hs : (skin === 'swiss' ? 'classic' : skin === 'pilot' ? 'sword' : skin === 'nomos' ? 'needle' : skin === 'braun' ? 'bold' : 'classic');
        const hrHand = handKind === 'sword'
            ? `<polygon points="100,44 105,64 102.5,108 97.5,108 95,64" fill="var(--text)"/>`
            : handKind === 'needle'
            ? `<line x1="100" y1="108" x2="100" y2="50" stroke="var(--text)" stroke-width="2.4" stroke-linecap="round"/>`
            : handKind === 'bold'
            ? `<line x1="100" y1="108" x2="100" y2="52" stroke="var(--text)" stroke-width="7.2" stroke-linecap="round"/>`
            : `<path d="M96.8,108 L97.5,52 L100,47 L102.5,52 L103.2,108 Z" fill="var(--text)"/>`;
        const minHand = handKind === 'sword'
            ? `<polygon points="100,24 104,50 102,110 98,110 96,50" fill="var(--text)"/>`
            : handKind === 'needle'
            ? `<line x1="100" y1="112" x2="100" y2="25" stroke="var(--text)" stroke-width="1.9" stroke-linecap="round"/>`
            : handKind === 'bold'
            ? `<line x1="100" y1="112" x2="100" y2="28" stroke="var(--text)" stroke-width="4.8" stroke-linecap="round"/>`
            : `<path d="M97.6,112 L98.2,30 L100,25 L101.8,30 L102.4,112 Z" fill="var(--text)"/>`;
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
        if (typeof window.ThriveCelebrate !== 'undefined') { window.ThriveCelebrate.burst('victory'); return; }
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

    // 14. Quick Capture / Parking Lot Inbox (park distractions during deep work!)
    const CAPTURE_KEY = 'thrive_desk_capture_v1';
    function renderCaptureWidget(body, acts, promoteTodo, toast) {
        const items = loadJSON(CAPTURE_KEY, []);
        acts.innerHTML = `<span class="badge">${items.length}</span>`;
        body.innerHTML = `
            <form class="inline-form compact-form" id="cap-form" autocomplete="off">
                <input type="text" id="cap-inp" placeholder="Park a thought…" maxlength="90">
                <button type="submit" class="btn-solid btn-xs">＋</button>
            </form>
            <div class="list-scroll cap-list">
                ${items.length ? items.map((x, i) => `
                    <div class="cap-row">
                        <span class="cap-txt">${esc(x)}</span>
                        <button class="cap-act" data-prom="${i}" title="Move to Today's Tasks">→</button>
                        <button class="row-del" data-del="${i}" title="Dismiss">×</button>
                    </div>`).join('') : '<div class="flog-empty">Park ideas here so your focus stays unbroken.</div>'}
            </div>`;
        body.querySelector('#cap-form').onsubmit = e => {
            e.preventDefault();
            const val = body.querySelector('#cap-inp').value.trim();
            if (!val) return;
            items.unshift(val);
            saveJSON(CAPTURE_KEY, items.slice(0, 30));
            renderCaptureWidget(body, acts, promoteTodo, toast);
            if (toast) toast('Parked in inbox');
        };
        body.querySelectorAll('[data-prom]').forEach(b => b.onclick = async () => {
            const i = parseInt(b.dataset.prom, 10);
            const txt = items[i];
            items.splice(i, 1); saveJSON(CAPTURE_KEY, items);
            if (promoteTodo && txt) await promoteTodo(txt);
            renderCaptureWidget(body, acts, promoteTodo, toast);
        });
        body.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
            items.splice(parseInt(b.dataset.del, 10), 1); saveJSON(CAPTURE_KEY, items);
            renderCaptureWidget(body, acts, promoteTodo, toast);
        });
    }

    // 15. Exam / Sprint Daily Pacer
    const PACER_KEY = 'thrive_desk_pacer_v1';
    function renderPacingWidget(body, acts, openModal, closeModal) {
        const def = { title: 'Syllabus Sprint', total: 40, done: 12, unit: 'hrs', deadline: (() => { const d = new Date(Date.now() + 14 * 86400000); return d.toISOString().slice(0, 10); })() };
        const st = { ...def, ...loadJSON(PACER_KEY, {}) };
        const now = new Date(); now.setHours(0,0,0,0);
        const end = new Date(st.deadline + 'T00:00:00');
        const daysLeft = Math.max(1, Math.ceil((end - now) / 86400000));
        const rem = Math.max(0, st.total - st.done);
        const pace = (rem / daysLeft).toFixed(1);
        const pct = Math.min(100, Math.round((st.done / Math.max(1, st.total)) * 100));
        acts.innerHTML = `<button class="link-btn" id="pc-edit">Edit</button>`;
        acts.querySelector('#pc-edit').onclick = () => openModal('Configure Sprint Pacer', `
            <form class="stack-form" id="pc-form">
                <input type="text" id="pc-title" value="${esc(st.title)}" placeholder="Goal name" required maxlength="30">
                <div class="form-row">
                    <label style="font-size:0.72rem">Done<input type="number" id="pc-done" value="${st.done}" min="0" step="0.5"></label>
                    <label style="font-size:0.72rem">Total<input type="number" id="pc-tot" value="${st.total}" min="1" step="0.5"></label>
                    <label style="font-size:0.72rem">Unit<input type="text" id="pc-unit" value="${esc(st.unit)}" maxlength="6"></label>
                </div>
                <label style="font-size:0.72rem">Deadline<input type="date" id="pc-date" value="${esc(st.deadline)}"></label>
                <button type="submit" class="btn-solid">Save Pacer</button>
            </form>`, b => {
            b.querySelector('#pc-form').onsubmit = e => {
                e.preventDefault();
                saveJSON(PACER_KEY, {
                    title: b.querySelector('#pc-title').value.trim() || 'Sprint',
                    done: parseFloat(b.querySelector('#pc-done').value) || 0,
                    total: Math.max(1, parseFloat(b.querySelector('#pc-tot').value) || 1),
                    unit: b.querySelector('#pc-unit').value.trim() || 'u',
                    deadline: b.querySelector('#pc-date').value || def.deadline
                });
                closeModal(); renderPacingWidget(body, acts, openModal, closeModal);
            };
        });
        body.innerHTML = `
            <div class="pacer-wrap">
                <div class="pacer-head"><strong>${esc(st.title)}</strong><span class="mono">${pct}%</span></div>
                <div class="prog-track"><i style="width:${pct}%"></i></div>
                <div class="pacer-stats">
                    <div><strong class="mono">${pace} ${esc(st.unit)}</strong><small>Needed / day</small></div>
                    <div><strong class="mono">${daysLeft}d</strong><small>Remaining</small></div>
                </div>
                <div class="pacer-btns">
                    <button class="chip-btn" id="pc-minus">-1</button>
                    <span class="mono" style="font-size:0.74rem;color:var(--text-2)">${st.done} / ${st.total} ${esc(st.unit)}</span>
                    <button class="chip-btn primary-chip" id="pc-plus">+1</button>
                </div>
            </div>`;
        body.querySelector('#pc-plus').onclick = () => { st.done = Math.min(st.total, +(st.done + 1).toFixed(1)); saveJSON(PACER_KEY, st); renderPacingWidget(body, acts, openModal, closeModal); };
        body.querySelector('#pc-minus').onclick = () => { st.done = Math.max(0, +(st.done - 1).toFixed(1)); saveJSON(PACER_KEY, st); renderPacingWidget(body, acts, openModal, closeModal); };
    }

    // 16. Smart Time-of-Day Rituals (Morning / Afternoon / Evening auto-switch!)
    const ROUTINE_KEY = 'thrive_desk_routines_v1';
    function renderRoutinesWidget(body, acts) {
        const today = todayKey();
        const hr = new Date().getHours();
        const autoPhase = hr < 12 ? 'morning' : hr < 18 ? 'afternoon' : 'evening';
        const saved = loadJSON(ROUTINE_KEY, null);
        const data = saved && saved.date === today ? saved : {
            date: today,
            morning: [{ t: 'Hydrate & sunlight', d: false }, { t: 'Review #1 MIT', d: false }, { t: 'Zero-tab first block', d: false }],
            afternoon: [{ t: 'Deep work sprint', d: false }, { t: 'Walk / eye break', d: false }, { t: 'Inbox zero sweep', d: false }],
            evening: [{ t: 'Log 3 daily wins', d: false }, { t: 'Plan tomorrow MIT', d: false }, { t: 'Screen-dim wind down', d: false }]
        };
        let active = body.dataset.phase || autoPhase;
        const list = data[active] || data.morning;
        const doneCnt = list.filter(x => x.d).length;
        acts.innerHTML = `<div class="rt-tabs">${[['morning','AM'],['afternoon','PM'],['evening','Eve']].map(([k,lbl]) => `<button class="rt-tab ${active===k?'active':''}" data-p="${k}">${lbl}</button>`).join('')}</div>`;
        acts.querySelectorAll('.rt-tab').forEach(b => b.onclick = () => { body.dataset.phase = b.dataset.p; renderRoutinesWidget(body, acts); });
        body.innerHTML = `<div class="rt-list">${list.map((it, i) => `
            <button type="button" class="rt-item ${it.d?'done':''}" data-i="${i}">
                <span class="rt-chk">${it.d ? '✓' : ''}</span>
                <span>${esc(it.t)}</span>
            </button>`).join('')}</div>
            <div class="rt-foot mono">${active.toUpperCase()} • ${doneCnt}/${list.length}</div>`;
        body.querySelectorAll('.rt-item').forEach(b => b.onclick = () => {
            const i = parseInt(b.dataset.i, 10);
            list[i].d = !list[i].d;
            saveJSON(ROUTINE_KEY, data);
            renderRoutinesWidget(body, acts);
        });
    }

    // 17. Unified Daily Scorecard (0–100 executive ring!)
    function renderMetricsWidget(body, acts, getScoreData) {
        const d = getScoreData ? getScoreData() : { focusPct: 0, taskPct: 0, waterPct: 0, gamesDone: 0 };
        const gPts = Math.min(100, (d.gamesDone || 0) * 34);
        const score = Math.round(d.focusPct * 0.45 + d.taskPct * 0.25 + d.waterPct * 0.20 + gPts * 0.10);
        const circ = 201.06;
        const offset = (circ * (1 - Math.min(100, score) / 100)).toFixed(2);
        const tier = score >= 85 ? 'Peak' : score >= 60 ? 'Strong' : score >= 35 ? 'Building' : 'Warmup';
        acts.innerHTML = `<span class="badge">${tier}</span>`;
        body.innerHTML = `
            <div class="metrics-wrap">
                <div class="metrics-ring">
                    <svg viewBox="0 0 80 80" width="76" height="76">
                        <g transform="rotate(-90 40 40)">
                            <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="7"/>
                            <circle cx="40" cy="40" r="32" fill="none" stroke="${score >= 70 ? '#10B981' : '#8B7CFF'}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"/>
                        </g>
                    </svg>
                    <span class="mono">${score}</span>
                </div>
                <div class="metrics-bars">
                    <div><span>Focus</span><b>${d.focusPct}%</b></div>
                    <div><span>Tasks</span><b>${d.taskPct}%</b></div>
                    <div><span>Water</span><b>${d.waterPct}%</b></div>
                    <div><span>Games</span><b>${d.gamesDone}</b></div>
                </div>
            </div>`;
    }

    // 18. Focus Pulse (7-day logged focus bar chart from IndexedDB)
    function renderFocusPulseWidget(body, acts, getLogs) {
        const draw = (rows = []) => {
            const byDay = {};
            rows.forEach(r => {
                const k = r.date || '';
                const m = parseInt(r.durationMin || Math.round((r.duration || 0) / 60), 10) || 0;
                if (k) byDay[k] = (byDay[k] || 0) + m;
            });
            const days = Array.from({ length: 7 }, (_, i) => {
                const d = new Date(); d.setDate(d.getDate() - (6 - i));
                const k = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
                return { lbl: d.toLocaleDateString('en-IN', { weekday: 'narrow' }), min: byDay[k] || 0, today: i === 6 };
            });
            const maxM = Math.max(30, ...days.map(x => x.min));
            const tot = days.reduce((a, b) => a + b.min, 0);
            const avg = Math.round(tot / 7);
            const todayM = days[6].min;
            acts.innerHTML = `<span class="badge mono">${todayM}m today</span>`;
            body.innerHTML = `
                <div class="fpulse-wrap">
                    <div class="fpulse-bars">${days.map(x => {
                        const h = x.min > 0 ? Math.max(12, Math.round((x.min / maxM) * 100)) : 6;
                        return `<div class="fpulse-col ${x.today ? 'is-today' : ''}" title="${x.min}m"><i style="height:${h}%"></i><span>${x.lbl}</span></div>`;
                    }).join('')}</div>
                    <div class="fpulse-foot mono"><span>7d: <b>${tot}m</b></span><span>Avg: <b>${avg}m/d</b></span></div>
                </div>`;
        };
        draw([]);
        if (getLogs) Promise.resolve(getLogs()).then(rows => draw(Array.isArray(rows) ? rows : [])).catch(() => {});
    }

    // 19. Daily Affirmation / Mantra (tap to cycle + custom edit)
    const AFFIRM_KEY = 'thrive_desk_affirm_v1';
    const AFFIRMS = [
        'One calm block at a time.',
        'Consistency beats intensity every single week.',
        'Deep focus is my unfair advantage.',
        'Start small; let momentum finish the job.',
        'Distractions can wait. My future cannot.',
        'Clarity grows inside quiet attention.',
        'I build the habits of the person I admire.',
        'Every finished hour compounds into mastery.',
        'Breathe steady, solve the problem in front of me.',
        'Slow is smooth, and smooth is fast.',
        'Protect the morning; win the day.',
        'Today I show up focused, kind, and relentless.'
    ];
    function renderAffirmationWidget(body, acts, openModal, closeModal, toast) {
        const state = loadJSON(AFFIRM_KEY, { idx: 0, custom: '' });
        const list = state.custom ? [state.custom, ...AFFIRMS] : AFFIRMS;
        const txt = list[state.idx % list.length];
        acts.innerHTML = `<button class="w-icon-btn" id="w-af-edit" title="Edit custom mantra">✎</button>`;
        acts.querySelector('#w-af-edit').onclick = e => {
            e.stopPropagation();
            openModal('Custom Daily Mantra', `
                <form class="stack-form" id="af-form" autocomplete="off">
                    <textarea id="af-inp" rows="3" maxlength="140" placeholder="Write your personal anchor mantra…">${esc(state.custom || '')}</textarea>
                    <button type="submit" class="btn-solid">Save Mantra</button>
                </form>`, b => {
                b.querySelector('#af-form').onsubmit = ev => {
                    ev.preventDefault();
                    state.custom = b.querySelector('#af-inp').value.trim(); state.idx = 0;
                    saveJSON(AFFIRM_KEY, state); closeModal();
                    renderAffirmationWidget(body, acts, openModal, closeModal, toast);
                    toast('Mantra saved');
                };
            });
        };
        body.innerHTML = `<button type="button" class="affirm-card" id="w-af-next" title="Tap for next mantra">
            <span class="affirm-txt">${esc(txt)}</span>
            <small class="affirm-hint">Tap to cycle</small>
        </button>`;
        body.querySelector('#w-af-next').onclick = () => {
            state.idx = (state.idx + 1) % list.length;
            saveJSON(AFFIRM_KEY, state);
            renderAffirmationWidget(body, acts, openModal, closeModal, toast);
        };
    }

    // 20. Study Speed Links (compact 4-pill 1x1 bookmark launcher)
    const SLINKS_KEY = 'thrive_desk_studylinks_v1';
    function renderStudyLinksWidget(body, acts, openModal, closeModal, toast) {
        let links = loadJSON(SLINKS_KEY, [
            { name: 'Docs', url: 'https://docs.google.com' },
            { name: 'GitHub', url: 'https://github.com' },
            { name: 'Drive', url: 'https://drive.google.com' },
            { name: 'Scholar', url: 'https://scholar.google.com' }
        ]);
        acts.innerHTML = `<button class="w-icon-btn" id="w-sl-edit" title="Edit speed links">✎</button>`;
        acts.querySelector('#w-sl-edit').onclick = () => {
            openModal('Edit Speed Links', `
                <form class="stack-form" id="sl-form" autocomplete="off">
                    ${links.map((l, i) => `<div class="form-row"><input type="text" data-sn="${i}" value="${esc(l.name)}" maxlength="12" placeholder="Label"><input type="url" data-su="${i}" value="${esc(l.url)}" placeholder="https://…"></div>`).join('')}
                    <button type="submit" class="btn-solid">Save Links</button>
                </form>`, b => {
                b.querySelector('#sl-form').onsubmit = ev => {
                    ev.preventDefault();
                    links = links.map((_, i) => ({
                        name: (b.querySelector(`[data-sn="${i}"]`).value || 'Link').trim(),
                        url: (b.querySelector(`[data-su="${i}"]`).value || 'https://google.com').trim()
                    }));
                    saveJSON(SLINKS_KEY, links); closeModal();
                    renderStudyLinksWidget(body, acts, openModal, closeModal, toast);
                    toast('Speed links saved');
                };
            });
        };
        body.innerHTML = `<div class="slink-grid">${links.map(l => `<a class="slink-pill" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.name)}</a>`).join('')}</div>`;
    }

    // 21. Quick Decide (Coin Flip / Dice 1-6 / Yes-No micro-tool)
    function renderQuickDecideWidget(body, acts) {
        let mode = 'coin', res = 'Ready';
        const draw = () => {
            acts.innerHTML = `<span class="badge mono">${mode.toUpperCase()}</span>`;
            body.innerHTML = `
                <div class="qdec-wrap">
                    <div class="qdec-tabs">
                        <button type="button" data-m="coin" class="${mode==='coin'?'active':''}">Coin</button>
                        <button type="button" data-m="dice" class="${mode==='dice'?'active':''}">Dice</button>
                        <button type="button" data-m="yn" class="${mode==='yn'?'active':''}">Yes/No</button>
                    </div>
                    <button type="button" class="qdec-res mono" id="qdec-go">${esc(res)}</button>
                </div>`;
            body.querySelectorAll('.qdec-tabs button').forEach(b => b.onclick = () => { mode = b.dataset.m; res = 'Tap'; draw(); });
            body.querySelector('#qdec-go').onclick = () => {
                if (mode === 'coin') res = Math.random() < 0.5 ? 'HEADS' : 'TAILS';
                else if (mode === 'dice') res = `ROLL ${Math.floor(Math.random() * 6) + 1}`;
                else res = ['YES', 'NO', 'LATER'][Math.floor(Math.random() * 3)];
                draw();
            };
        };
        draw();
    }

    // 22. Day & Year Arc Timeline (Wake->Sleep, Week, Month, Year + remaining)
    function renderYearArcWidget(body, acts, getPrefs) {
        const p = getPrefs ? getPrefs() : { wakeHr: 6, sleepHr: 23 };
        const now = new Date();
        const wakeM = (parseInt(p.wakeHr ?? 6, 10)) * 60, sleepM = (parseInt(p.sleepHr ?? 23, 10)) * 60;
        const curM = now.getHours() * 60 + now.getMinutes();
        const dayPct = sleepM > wakeM ? Math.max(0, Math.min(100, Math.round(((curM - wakeM) / (sleepM - wakeM)) * 100))) : Math.round((curM / 1440) * 100);
        const hrsLeft = sleepM > curM ? ((sleepM - curM) / 60).toFixed(1) : '0';
        const dow = (now.getDay() + 6) % 7;
        const wkPct = Math.round(((dow + now.getHours() / 24) / 7) * 100);
        const sY = new Date(now.getFullYear(), 0, 1), eY = new Date(now.getFullYear() + 1, 0, 1);
        const yrPct = Math.round(((now - sY) / (eY - sY)) * 100);
        const daysLeft = Math.max(0, Math.ceil((eY - now) / 86400000));
        acts.innerHTML = `<span class="badge mono">${daysLeft}d left</span>`;
        body.innerHTML = `
            <div class="yarc-wrap">
                <div class="yarc-row"><div><span>Day (${hrsLeft}h left)</span><b class="mono">${dayPct}%</b></div><i><u style="width:${dayPct}%"></u></i></div>
                <div class="yarc-row"><div><span>Week</span><b class="mono">${wkPct}%</b></div><i><u style="width:${wkPct}%"></u></i></div>
                <div class="yarc-row"><div><span>${now.getFullYear()}</span><b class="mono">${yrPct}%</b></div><i><u style="width:${yrPct}%"></u></i></div>
            </div>`;
    }

    return {
        EXTRA_THEMES, LOOK_COMBOS, FONT_PACKS, ANALOG_SKINS, EXTRA_QUOTES,
        buildAnalogSVG, updateAnalogHands, formatWordClock, getWeekNumber,
        burstConfetti, playClickSound, startAddonLoop,
        renderTimeblockWidget, renderEisenhowerWidget, renderFlashcardsWidget,
        renderCalcWidget, renderEnergyWidget,
        renderHabitGridWidget, renderScratchpadWidget, renderConverterWidget, renderDailyWinsWidget,
        renderTypingPacerWidget, renderWeekPlanWidget, renderCheatSheetWidget, renderRhythmGaugeWidget,
        renderCaptureWidget, renderPacingWidget, renderRoutinesWidget, renderMetricsWidget,
        renderFocusPulseWidget, renderAffirmationWidget, renderStudyLinksWidget,
        renderQuickDecideWidget, renderYearArcWidget
    };
})();
