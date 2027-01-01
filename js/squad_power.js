/* =====================================================================
   THRIVE — STUDY TOGETHER MODULE v57 (Shared: /tablet & /utkarsh)
   Supportive, non-competitive duo workspace:
   • 🤝 Shared Team Goal + Live Countdown (reflected in BOTH Calendars!)
   • 🤝 Joint Live Focus Sprint (1-tap invite & Join Sprint → auto-start)
   • 🤝 Shared Duo Pacts (dual independent checkmarks)
   • Gentle daily pace helper (zero leaderboards, crowns, or battle hype)
   GPU-light • Phone & Tablet friendly • Zero color-mix()
   ===================================================================== */
(function () {
    'use strict';

    const CSS_ID = 'thrive-sqt-css';
    const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const fmtM = m => {
        m = Math.max(0, Math.round(m || 0));
        if (m < 60) return `${m}m`;
        const h = Math.floor(m / 60), r = m % 60;
        return r ? `${h}h ${r}m` : `${h}h`;
    };
    const daysLeft = ds => {
        if (!ds) return 0;
        const t = new Date(); t.setHours(0, 0, 0, 0);
        const g = new Date(ds + 'T00:00:00'); g.setHours(0, 0, 0, 0);
        return Math.ceil((g - t) / 86400000);
    };

    function injectCSS() {
        if (document.getElementById(CSS_ID)) return;
        const st = document.createElement('style');
        st.id = CSS_ID;
        st.textContent = `
        .sqp-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; margin-bottom: 14px; }
        .sqp-card {
            background: var(--surface, #12151D); border: 1px solid var(--border, rgba(255,255,255,0.09));
            border-radius: var(--radius, 20px); padding: 14px 16px; display: flex; flex-direction: column; gap: 10px;
        }
        .sqp-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        .sqp-head h4, .sqp-head h3 { margin: 0; font-family: var(--font-display, 'Outfit', sans-serif); font-size: 0.92rem; font-weight: 800; }
        .sqp-badge {
            font-family: 'JetBrains Mono', monospace; font-size: 0.64rem; font-weight: 800;
            padding: 3px 9px; border-radius: 99px; background: var(--accent-soft, rgba(56,189,248,0.16)); color: var(--accent, #38BDF8);
            white-space: nowrap;
        }
        .sqp-badge.win { background: rgba(16,185,129,0.2); color: #34D399; }
        .sqp-bar { height: 9px; border-radius: 99px; background: var(--input-bg, rgba(255,255,255,0.06)); overflow: hidden; }
        .sqp-bar i { display: block; height: 100%; border-radius: 99px; background: var(--accent, #38BDF8); transition: width 0.35s ease; }
        .sqp-bar.win i { background: #10B981; }
        .sqp-chips { display: flex; flex-wrap: wrap; gap: 5px; }
        .sqp-chip {
            padding: 5px 10px; border-radius: 99px; font-size: 0.72rem; font-weight: 700;
            background: var(--input-bg, rgba(255,255,255,0.06)); border: 1px solid var(--border, rgba(255,255,255,0.12));
            color: var(--text, #F4F6FA); cursor: pointer;
        }
        .sqp-chip:hover { border-color: var(--accent, #38BDF8); color: var(--accent, #38BDF8); }
        .sqp-chip.primary { background: var(--accent, #38BDF8); color: #fff; border-color: transparent; }
        .sqp-sprint-box {
            padding: 10px 12px; border-radius: 13px;
            background: var(--accent-soft, rgba(56,189,248,0.14)); border: 1px solid var(--accent, #38BDF8);
            display: flex; flex-direction: column; gap: 8px;
        }
        /* Shared Goal + Countdown Card */
        .sqp-sg-item {
            padding: 11px 12px; border-radius: 14px;
            background: var(--input-bg, rgba(255,255,255,0.05)); border: 1px solid var(--border, rgba(255,255,255,0.10));
            display: flex; flex-direction: column; gap: 7px;
        }
        .sqp-sg-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        .sqp-sg-title { font-weight: 800; font-size: 0.88rem; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .sqp-sg-cd {
            font-family: 'JetBrains Mono', monospace; font-size: 0.68rem; font-weight: 800;
            padding: 3px 9px; border-radius: 99px; background: rgba(56,189,248,0.16); color: #38BDF8; white-space: nowrap; flex-shrink: 0;
        }
        .sqp-sg-cd.soon { background: rgba(245,158,11,0.2); color: #FBBF24; }
        .sqp-sg-cd.done { background: rgba(16,185,129,0.2); color: #34D399; }
        .sqp-sg-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; font-size: 0.72rem; color: var(--text-3, #94a3b8); }
        .sqp-sg-acts { display: flex; gap: 4px; align-items: center; }
        .sqp-sg-form { display: flex; flex-direction: column; gap: 6px; padding-top: 6px; border-top: 1px solid var(--border, rgba(255,255,255,0.08)); }
        .sqp-sg-row { display: flex; gap: 6px; flex-wrap: wrap; }
        .sqp-sg-form input {
            padding: 7px 10px; border-radius: 10px;
            background: var(--input-bg, rgba(255,255,255,0.06)); border: 1px solid var(--border, rgba(255,255,255,0.12));
            color: var(--text, #fff); font-size: 0.8rem; outline: none; min-width: 0;
        }
        .sqp-pact-row {
            display: flex; align-items: center; gap: 8px; padding: 7px 10px;
            border-radius: 11px; background: var(--input-bg, rgba(255,255,255,0.05)); font-size: 0.79rem;
        }
        .sqp-pact-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .sqp-pact-chk {
            min-width: 34px; height: 26px; padding: 0 7px; border-radius: 8px;
            font-family: 'JetBrains Mono', monospace; font-size: 0.66rem; font-weight: 800;
            background: rgba(255,255,255,0.06); border: 1px solid var(--border, rgba(255,255,255,0.14));
            color: var(--text-3, #94a3b8); cursor: pointer;
        }
        .sqp-pact-chk.done { color: #fff; border-color: transparent; }
        .sqp-pact-form { display: flex; gap: 6px; }
        .sqp-pact-form input {
            flex: 1; min-width: 0; padding: 7px 10px; border-radius: 10px;
            background: var(--input-bg, rgba(255,255,255,0.06)); border: 1px solid var(--border, rgba(255,255,255,0.12));
            color: var(--text, #fff); font-size: 0.8rem; outline: none;
        }
        @media (max-width: 560px) {
            .sqp-sg-form input { font-size: 16px !important; }
            .sqp-sg-row input[type="date"] { flex: 1 1 100%; }
            .sqp-sg-row input[type="number"] { flex: 1 1 70px; }
            .sqp-sg-row input[data-sg="unit"] { flex: 1 1 80px; }
        }
        `;
        document.head.appendChild(st);
    }

    function paceText(m) {
        const rem = Math.max(0, (m?.dailyQuotaMin || 240) - (m?.minsToday || 0));
        if (rem === 0) return 'Daily goal complete ✓';
        const now = new Date();
        const minsLeftToday = Math.max(30, (23 * 60 + 59) - (now.getHours() * 60 + now.getMinutes()));
        const perHr = Math.ceil(rem / Math.max(0.5, minsLeftToday / 60));
        return `${fmtM(rem)} left · ~${perHr}m/hr pace`;
    }

    let _formOpen = false;
    function renderPowerRow(container, data, ctx, force) {
        injectCSS();
        if (!container || !data) return;
        // Preserve in-progress typing in the Shared Goal form across 2.5s live polls
        if (!force && _formOpen && container.querySelector('[data-sg-form="1"]')) return;
        const goals = (data.sharedGoals || []).slice().sort((a, b) => (a.targetDate || '').localeCompare(b.targetDate || ''));
        const sp = data.sprint;
        const spActive = sp && sp.expiresAtMs > Date.now();
        const joined = spActive ? (sp.joined || []).length : 0;
        const defaultDate = (() => {
            const d = new Date(); d.setDate(d.getDate() + 14);
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        })();

        const goalsHTML = goals.length ? goals.map(g => {
            const pct = Math.min(100, Math.round(((g.current || 0) / Math.max(1, g.total || 1)) * 100));
            const du = daysLeft(g.targetDate);
            const done = (g.current || 0) >= (g.total || 1);
            const cdTxt = done ? '✓ Done!' : du > 0 ? `⏳ ${du}d left` : du === 0 ? 'Today!' : 'Passed';
            const cdCls = done ? 'done' : (du >= 0 && du <= 3 ? 'soon' : '');
            return `<div class="sqp-sg-item">
                <div class="sqp-sg-top">
                    <span class="sqp-sg-title">${esc(g.emoji || '🤝')} ${esc(g.title)}</span>
                    <span class="sqp-sg-cd ${cdCls}">${cdTxt}</span>
                </div>
                <div class="sqp-bar ${done ? 'win' : ''}"><i style="width:${pct}%"></i></div>
                <div class="sqp-sg-foot">
                    <span><strong class="mono">${g.current || 0}/${g.total} ${esc(g.unit || '')}</strong> · ${esc(g.targetDate || '')}${g.updatedBy ? ` · by ${esc(g.updatedBy)}` : ''}</span>
                    <div class="sqp-sg-acts">
                        <button type="button" class="sqp-chip" data-sg-dec="${esc(g.id)}" style="padding:3px 8px">−1</button>
                        <button type="button" class="sqp-chip primary" data-sg-inc="${esc(g.id)}" style="padding:3px 9px">+1</button>
                        <button type="button" class="sqp-chip" data-sg-del="${esc(g.id)}" style="padding:3px 7px">✕</button>
                    </div>
                </div>
            </div>`;
        }).join('') : `<div style="font-size:0.78rem;color:var(--text-3)">Set a shared goal with a target date — both of you can update progress and it shows on both Calendars with a live countdown!</div>`;

        container.innerHTML = `
        <div class="sqp-grid">
            <div class="sqp-card">
                <div class="sqp-head">
                    <h4>🤝 Shared Goal &amp; Countdown</h4>
                    <button type="button" class="sqp-chip primary" data-sg-togform="1">${_formOpen ? 'Close' : '+ New Goal'}</button>
                </div>
                ${_formOpen ? `
                <form class="sqp-sg-form" data-sg-form="1">
                    <input type="text" data-sg="title" maxlength="60" placeholder="Shared goal (e.g. Finish Syllabus)…" required>
                    <div class="sqp-sg-row">
                        <input type="date" data-sg="date" value="${defaultDate}" required aria-label="Target Date">
                        <input type="number" data-sg="total" min="1" max="9999" value="10" style="width:74px" aria-label="Target count" required>
                        <input type="text" data-sg="unit" maxlength="14" value="chapters" style="width:92px" placeholder="unit" aria-label="Unit">
                        <button type="submit" class="sqp-chip primary">Save</button>
                    </div>
                </form>` : ''}
                <div style="display:flex;flex-direction:column;gap:8px">${goalsHTML}</div>
            </div>

            <div class="sqp-card">
                <div class="sqp-head">
                    <h4>⏱ Study Together Sprint</h4>
                    <span class="sqp-badge">${spActive ? `${sp.minutes}m LIVE` : 'Ready'}</span>
                </div>
                ${spActive ? `
                    <div class="sqp-sprint-box">
                        <div style="font-size:0.82rem;font-weight:700">${esc(sp.hostName)} started a <strong>${sp.minutes}m</strong> session together: ${esc(sp.task || 'Deep Focus')}</div>
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
                            <span style="font-size:0.7rem;opacity:.8">${joined} studying together</span>
                            <div style="display:flex;gap:6px">
                                <button type="button" class="sqp-chip primary" data-sp="join">Join ${sp.minutes}m →</button>
                                <button type="button" class="sqp-chip" data-sp="clear">End</button>
                            </div>
                        </div>
                    </div>
                ` : `
                    <div style="font-size:0.76rem;color:var(--text-3)">Start a calm synced session — your friend gets a 1-tap Join button to study alongside you!</div>
                    <div class="sqp-chips">
                        <button type="button" class="sqp-chip primary" data-sp-start="25">25m Together</button>
                        <button type="button" class="sqp-chip" data-sp-start="45">45m Together</button>
                        <button type="button" class="sqp-chip" data-sp-start="60">60m Deep</button>
                    </div>
                `}
            </div>
        </div>`;

        container.querySelector('[data-sg-togform="1"]').onclick = () => {
            _formOpen = !_formOpen;
            renderPowerRow(container, data, ctx, true);
        };
        container.querySelector('[data-sg-form="1"]')?.addEventListener('submit', e => {
            e.preventDefault();
            const f = e.target;
            const title = f.querySelector('[data-sg="title"]').value.trim();
            const targetDate = f.querySelector('[data-sg="date"]').value;
            const total = Math.max(1, parseInt(f.querySelector('[data-sg="total"]').value, 10) || 1);
            const unit = f.querySelector('[data-sg="unit"]').value.trim() || 'done';
            if (!title || !targetDate) return;
            _formOpen = false;
            ctx.onSharedGoal('add', { title, targetDate, total, unit });
        });
        container.querySelectorAll('[data-sg-inc]').forEach(b => b.onclick = () => ctx.onSharedGoal('update', { id: b.dataset.sgInc, delta: 1 }));
        container.querySelectorAll('[data-sg-dec]').forEach(b => b.onclick = () => ctx.onSharedGoal('update', { id: b.dataset.sgDec, delta: -1 }));
        container.querySelectorAll('[data-sg-del]').forEach(b => b.onclick = () => ctx.onSharedGoal('delete', { id: b.dataset.sgDel }));

        container.querySelectorAll('[data-sp-start]').forEach(b => b.onclick = () => ctx.onSprint('start', +b.dataset.spStart));
        container.querySelector('[data-sp="join"]')?.addEventListener('click', () => ctx.onSprint('join', sp?.minutes || 25));
        container.querySelector('[data-sp="clear"]')?.addEventListener('click', () => ctx.onSprint('clear', 0));
    }

    function renderPacts(container, data, ctx) {
        injectCSS();
        if (!container || !data) return;
        // Preserve in-progress typing in the Shared Study Habit input across 2.5s live polls
        const curInp = container.querySelector('[data-pform="1"] input');
        if (curInp && (document.activeElement === curInp || curInp.value.trim())) return;
        const members = data.members || [];
        const pacts = data.pacts || [];
        const rows = pacts.map(p => {
            const btns = members.slice(0, 2).map(m => {
                const isDone = !!(p.done && p.done[m.userId]);
                const col = m.avatarColor || (m.userId.startsWith('akshat') ? '#A855F7' : '#10B981');
                const mine = m.userId === ctx.myId;
                return `<button type="button" class="sqp-pact-chk ${isDone ? 'done' : ''}" data-ptog="${esc(p.id)}" ${mine ? '' : 'disabled title="Only they can check off theirs"'} style="${isDone ? `background:${esc(col)}` : ''}">${esc((m.displayName || 'U')[0].toUpperCase())} ${isDone ? '✓' : '○'}</button>`;
            }).join('');
            return `<div class="sqp-pact-row">
                <span class="sqp-pact-title">${esc(p.title)}</span>
                ${btns}
                <button type="button" class="sqp-chip" data-pdel="${esc(p.id)}" style="padding:3px 7px">✕</button>
            </div>`;
        }).join('') || '<small style="color:var(--text-3);font-size:0.75rem">Add a shared study habit (e.g. No phone during focus, Review notes daily).</small>';

        container.innerHTML = `
            <div class="sqp-card" style="margin-bottom:14px">
                <div class="sqp-head">
                    <h4>🤝 Shared Study Habits</h4>
                    <span class="sqp-badge">${pacts.length} active</span>
                </div>
                <form class="sqp-pact-form" data-pform="1">
                    <input type="text" maxlength="64" placeholder="Add shared habit (e.g. No phone while studying)…" required>
                    <button type="submit" class="sqp-chip primary">Add</button>
                </form>
                <div style="display:flex;flex-direction:column;gap:6px">${rows}</div>
            </div>`;
        container.querySelector('[data-pform="1"]').onsubmit = e => {
            e.preventDefault();
            const inp = e.target.querySelector('input');
            const v = inp.value.trim();
            if (!v) return;
            inp.value = '';
            inp.blur();
            ctx.onPact('add', null, v);
        };
        container.querySelectorAll('[data-ptog]').forEach(b => b.onclick = () => ctx.onPact('toggle', b.dataset.ptog));
        container.querySelectorAll('[data-pdel]').forEach(b => b.onclick = () => ctx.onPact('delete', b.dataset.pdel));
    }

    window.SquadPower = { injectCSS, paceText, renderPowerRow, renderPacts };
})();
