/* =====================================================================
   THRIVE — SQUAD POWER-UPS v56 (Shared: /tablet & /utkarsh)
   • ⚔️ Daily Battle Boss Fight (8h Combined / 10h Beast / First to 4h / Custom)
   • 🤝 Joint Live Focus Sprint (1-tap invite & Join Sprint → auto-start timer)
   • 🤝 Shared Duo Pacts (dual checkmarks for Akshat & Utkarsh)
   • ⚡ Quick Nudge Emojis + 📋 WhatsApp/Discord Daily Report copy
   • 👑 Weekly MVP Crown & Live Quota Pace helper
   GPU-light • Phone & Tablet friendly • Zero color-mix()
   ===================================================================== */
(function () {
    'use strict';

    const CSS_ID = 'thrive-sqp-css';
    const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const fmtM = m => {
        m = Math.max(0, Math.round(m || 0));
        if (m < 60) return `${m}m`;
        const h = Math.floor(m / 60), r = m % 60;
        return r ? `${h}h ${r}m` : `${h}h`;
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
        .sqp-head h4, .sqp-head h3 { margin: 0; font-family: var(--font-display, 'Outfit', sans-serif); font-size: 0.9rem; font-weight: 800; }
        .sqp-badge {
            font-family: 'JetBrains Mono', monospace; font-size: 0.64rem; font-weight: 800;
            padding: 3px 9px; border-radius: 99px; background: var(--accent-soft, rgba(56,189,248,0.16)); color: var(--accent, #38BDF8);
        }
        .sqp-badge.win { background: rgba(16,185,129,0.2); color: #34D399; }
        .sqp-bar { height: 9px; border-radius: 99px; background: var(--input-bg, rgba(255,255,255,0.06)); overflow: hidden; }
        .sqp-bar i { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #F59E0B, #FFD166); transition: width 0.35s ease; }
        .sqp-bar.win i { background: linear-gradient(90deg, #10B981, #34D399); }
        .sqp-chips { display: flex; flex-wrap: wrap; gap: 5px; }
        .sqp-chip {
            padding: 5px 10px; border-radius: 99px; font-size: 0.7rem; font-weight: 700;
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
        .sqp-nudges { display: flex; gap: 5px; flex-wrap: wrap; margin-bottom: 6px; }
        .sqp-nudges button {
            padding: 5px 10px; border-radius: 99px; font-size: 0.9rem;
            background: var(--input-bg, rgba(255,255,255,0.06)); border: 1px solid var(--border, rgba(255,255,255,0.12));
            cursor: pointer;
        }
        .sqp-nudges button:hover { border-color: var(--accent, #38BDF8); transform: scale(1.06); }
        .sqp-ping { font-family: 'JetBrains Mono', monospace; font-size: 0.64rem; color: #34D399; font-weight: 700; }
        .sqp-ping.slow { color: #FBBF24; }
        `;
        document.head.appendChild(st);
    }

    function weeklyMvpId(members) {
        let bestId = '', bestTot = 0;
        (members || []).forEach(m => {
            const tot = (m.last7Days || []).reduce((s, x) => s + (x?.mins || 0), 0);
            if (tot > bestTot) { bestTot = tot; bestId = m.userId; }
        });
        return bestTot > 0 ? bestId : '';
    }

    function paceText(m) {
        const rem = Math.max(0, (m?.dailyQuotaMin || 240) - (m?.minsToday || 0));
        if (rem === 0) return 'Quota hit today! 🏆';
        const now = new Date();
        const minsLeftToday = Math.max(30, (23 * 60 + 59) - (now.getHours() * 60 + now.getMinutes()));
        const hrsLeft = minsLeftToday / 60;
        const perHr = Math.ceil(rem / Math.max(0.5, hrsLeft));
        return `${fmtM(rem)} left · ~${perHr}m/hr pace`;
    }

    function renderPowerRow(container, data, ctx) {
        injectCSS();
        if (!container || !data) return;
        const members = data.members || [];
        const battle = data.battle || { title: '8h Combined Boss Fight', targetMin: 480, mode: 'combined' };
        const isRace = battle.mode === 'race';
        const curVal = isRace
            ? Math.max(0, ...members.map(m => m.minsToday || 0))
            : (data.combinedMinsToday || 0);
        const target = Math.max(30, parseInt(battle.targetMin || 480, 10));
        const pct = Math.min(100, Math.round((curVal / target) * 100));
        const won = curVal >= target;

        const sp = data.sprint;
        const spActive = sp && sp.expiresAtMs > Date.now();
        const joined = spActive ? (sp.joined || []).length : 0;

        const mvpId = weeklyMvpId(members);
        const mvp = members.find(m => m.userId === mvpId);

        container.innerHTML = `
        <div class="sqp-grid">
            <div class="sqp-card">
                <div class="sqp-head">
                    <h4>⚔️ ${esc(battle.title)}</h4>
                    <span class="sqp-badge ${won ? 'win' : ''}">${won ? '🏆 WON!' : pct + '%'}</span>
                </div>
                <div class="sqp-bar ${won ? 'win' : ''}"><i style="width:${pct}%"></i></div>
                <div style="display:flex;justify-content:space-between;font-size:0.72rem;color:var(--text-2);font-family:monospace">
                    <span>${fmtM(curVal)} / ${fmtM(target)} ${isRace ? '(best)' : '(combined)'}</span>
                    ${mvp ? `<span>👑 ${esc(mvp.displayName)}</span>` : ''}
                </div>
                <div class="sqp-chips">
                    <button type="button" class="sqp-chip" data-bt="8h Combined Boss Fight|480|combined">8h Duo</button>
                    <button type="button" class="sqp-chip" data-bt="10h Beast Mode|600|combined">10h Beast</button>
                    <button type="button" class="sqp-chip" data-bt="First to 4h Race|240|race">Race 4h</button>
                    <button type="button" class="sqp-chip" data-bt="custom">Custom</button>
                </div>
            </div>

            <div class="sqp-card">
                <div class="sqp-head">
                    <h4>🤝 Joint Focus Sprint</h4>
                    <span class="sqp-badge">${spActive ? `${sp.minutes}m LIVE` : 'Ready'}</span>
                </div>
                ${spActive ? `
                    <div class="sqp-sprint-box">
                        <div style="font-size:0.82rem;font-weight:700">${esc(sp.hostName)} invited you to <strong>${sp.minutes}m</strong>: ${esc(sp.task || 'Deep Focus')}</div>
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
                            <span style="font-size:0.7rem;opacity:.8">${joined} joined</span>
                            <div style="display:flex;gap:6px">
                                <button type="button" class="sqp-chip primary" data-sp="join">Join ${sp.minutes}m →</button>
                                <button type="button" class="sqp-chip" data-sp="clear">End</button>
                            </div>
                        </div>
                    </div>
                ` : `
                    <div style="font-size:0.75rem;color:var(--text-3)">Start a synced sprint — your partner gets a 1-tap Join button!</div>
                    <div class="sqp-chips">
                        <button type="button" class="sqp-chip primary" data-sp-start="25">25m Sprint</button>
                        <button type="button" class="sqp-chip" data-sp-start="45">45m Sprint</button>
                        <button type="button" class="sqp-chip" data-sp-start="60">60m Deep</button>
                    </div>
                `}
            </div>
        </div>`;

        container.querySelectorAll('[data-bt]').forEach(b => b.onclick = () => {
            const v = b.dataset.bt;
            if (v === 'custom') {
                const t = prompt('Battle title:', battle.title || 'Study Boss Fight');
                if (!t || !t.trim()) return;
                const m = parseInt(prompt('Target minutes (e.g. 360 for 6h):', String(battle.targetMin || 480)), 10);
                if (!m || m < 30) return;
                ctx.onSetBattle({ title: t.trim(), targetMin: m, mode: 'combined' });
            } else {
                const [title, targetMin, mode] = v.split('|');
                ctx.onSetBattle({ title, targetMin: +targetMin, mode });
            }
        });
        container.querySelectorAll('[data-sp-start]').forEach(b => b.onclick = () => {
            ctx.onSprint('start', +b.dataset.spStart);
        });
        container.querySelector('[data-sp="join"]')?.addEventListener('click', () => {
            ctx.onSprint('join', sp?.minutes || 25);
        });
        container.querySelector('[data-sp="clear"]')?.addEventListener('click', () => {
            ctx.onSprint('clear', 0);
        });
    }

    function renderPacts(container, data, ctx) {
        injectCSS();
        if (!container || !data) return;
        const members = data.members || [];
        const pacts = data.pacts || [];
        const rows = pacts.map(p => {
            const btns = members.slice(0, 2).map(m => {
                const isDone = !!(p.done && p.done[m.userId]);
                const col = m.avatarColor || (m.userId.startsWith('akshat') ? '#A855F7' : '#10B981');
                const mine = m.userId === ctx.myId;
                return `<button type="button" class="sqp-pact-chk ${isDone ? 'done' : ''}" data-ptog="${esc(p.id)}" ${mine ? '' : 'disabled title="Only they can toggle theirs"'} style="${isDone ? `background:${esc(col)}` : ''}">${esc((m.displayName || 'U')[0].toUpperCase())} ${isDone ? '✓' : '○'}</button>`;
            }).join('');
            return `<div class="sqp-pact-row">
                <span class="sqp-pact-title">${esc(p.title)}</span>
                ${btns}
                <button type="button" class="sqp-chip" data-pdel="${esc(p.id)}" style="padding:3px 7px">✕</button>
            </div>`;
        }).join('') || '<small style="color:var(--text-3);font-size:0.75rem">No duo pacts yet — add a shared rule or weekly goal!</small>';

        container.innerHTML = `
            <div class="sqp-card" style="margin-bottom:14px">
                <div class="sqp-head">
                    <h4>🤝 Shared Duo Pacts</h4>
                    <span class="sqp-badge">${pacts.length} active</span>
                </div>
                <form class="sqp-pact-form" data-pform="1">
                    <input type="text" maxlength="64" placeholder="Add shared pact (e.g. No phone while studying)…" required>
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
            ctx.onPact('add', null, v);
        };
        container.querySelectorAll('[data-ptog]').forEach(b => b.onclick = () => ctx.onPact('toggle', b.dataset.ptog));
        container.querySelectorAll('[data-pdel]').forEach(b => b.onclick = () => ctx.onPact('delete', b.dataset.pdel));
    }

    function buildDailyReport(data) {
        if (!data) return 'Thrive Daily Report';
        const lines = [
            `🔥 Thrive Squad Daily Report (${data.todayDate || new Date().toISOString().slice(0, 10)})`,
            `Combined: ${fmtM(data.combinedMinsToday || 0)} / ${fmtM(data.combinedQuotaMin || 480)}`
        ];
        (data.members || []).forEach(m => {
            const p7 = (m.last7Days || []).reduce((s, x) => s + (x?.mins || 0), 0);
            lines.push(`• ${m.displayName}: ${fmtM(m.minsToday || 0)} today (${m.sessionsToday || 0} sessions, ${m.streak || 0}d streak, ${fmtM(p7)} 7d)`);
        });
        if (data.battle?.title) lines.push(`⚔️ Battle: ${data.battle.title}`);
        return lines.join('\n');
    }

    window.SquadPower = { injectCSS, weeklyMvpId, paceText, renderPowerRow, renderPacts, buildDailyReport };
})();
