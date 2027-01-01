/* =====================================================================
   THRIVE — FAST SQUAD HELPERS v55 (Shared: /tablet & /utkarsh)
   • Distinct 1-tap personal color picker (updates bars, rings, chart, chat)
   • Clear LIVE / PAUSED / BREAK / ONLINE / OFFLINE presence pills
   • 7-Day Head-to-Head: Bars (w/ numbers) + Side-by-Side Numbers Table
   • Crisp chat-bubble message & activity feed
   GPU-light • Phone & Tablet friendly • Zero color-mix()
   ===================================================================== */
(function () {
    'use strict';

    const CSS_ID = 'thrive-sqe-css';
    const SWATCHES = ['#A855F7', '#10B981', '#38BDF8', '#F59E0B', '#FB7185', '#F97316', '#22D3EE', '#EC4899'];
    const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const fmtM = m => {
        m = Math.max(0, Math.round(m || 0));
        if (m < 60) return `${m}m`;
        const h = Math.floor(m / 60), r = m % 60;
        return r ? `${h}h ${r}m` : `${h}h`;
    };
    const fmtClock = s => {
        s = Math.max(0, Math.floor(s || 0));
        return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    };

    function injectCSS() {
        if (document.getElementById(CSS_ID)) return;
        const st = document.createElement('style');
        st.id = CSS_ID;
        st.textContent = `
        .sqe-color-bar {
            display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
            margin-top: 10px; padding-top: 9px; border-top: 1px solid var(--border, rgba(255,255,255,0.09));
            font-size: 0.7rem; color: var(--text-3, #94a3b8); font-weight: 700;
        }
        .sqe-sw {
            width: 22px; height: 22px; border-radius: 50%; border: 2px solid transparent;
            cursor: pointer; padding: 0; transition: transform 0.1s;
        }
        .sqe-sw:active { transform: scale(0.9); }
        .sqe-sw.active { border-color: #fff; box-shadow: 0 0 0 2px var(--accent, #38BDF8); }
        .sqe-cpick {
            width: 24px; height: 24px; border-radius: 50%; border: 1.5px solid var(--border-strong, rgba(255,255,255,0.22));
            background: transparent; padding: 0; cursor: pointer;
        }
        .sqe-presence-pill {
            display: inline-flex; align-items: center; gap: 4px;
            font-family: 'JetBrains Mono', monospace; font-size: 0.6rem; font-weight: 800;
            padding: 2px 7px; border-radius: 99px; letter-spacing: 0.04em; white-space: nowrap;
        }
        .sqe-presence-pill.live   { background: rgba(16,185,129,0.20); color: #34D399; border: 1px solid rgba(52,211,153,0.45); }
        .sqe-presence-pill.paused { background: rgba(245,158,11,0.20); color: #FBBF24; border: 1px solid rgba(251,191,36,0.45); }
        .sqe-presence-pill.break  { background: rgba(56,189,248,0.18); color: #38BDF8; border: 1px solid rgba(56,189,248,0.42); }
        .sqe-presence-pill.online { background: rgba(16,185,129,0.12); color: #6EE7B7; border: 1px solid rgba(110,231,183,0.28); }
        .sqe-presence-pill.offline{ background: rgba(255,255,255,0.06); color: var(--text-3, #94a3b8); border: 1px solid var(--border, rgba(255,255,255,0.1)); }

        .sqe-h2h-toggle { display: inline-flex; gap: 2px; padding: 2px; border-radius: 99px; background: var(--input-bg, rgba(255,255,255,0.06)); border: 1px solid var(--border, rgba(255,255,255,0.1)); }
        .sqe-h2h-toggle button { padding: 3px 9px; border-radius: 99px; font-size: 0.66rem; font-weight: 700; color: var(--text-2, #cbd5e1); background: none; border: none; cursor: pointer; }
        .sqe-h2h-toggle button.active { background: var(--accent, #38BDF8); color: #fff; }
        .sqe-bars-wrap { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; align-items: end; height: 140px; padding-top: 10px; }
        .sqe-bcol { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; min-width: 0; }
        .sqe-bpair { display: flex; align-items: flex-end; gap: 3px; height: 76%; width: 100%; justify-content: center; }
        .sqe-bar-col { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; gap: 2px; }
        .sqe-bar-col i { width: 11px; border-radius: 4px 4px 2px 2px; min-height: 3px; display: block; }
        .sqe-bar-col em { font-style: normal; font-family: 'JetBrains Mono', monospace; font-size: 0.52rem; color: var(--text-3, #94a3b8); line-height: 1; }
        .sqe-bday { font-family: 'JetBrains Mono', monospace; font-size: 0.62rem; color: var(--text-3, #94a3b8); font-weight: 700; }

        .sqe-tbl { width: 100%; border-collapse: collapse; font-size: 0.75rem; font-family: 'JetBrains Mono', monospace; }
        .sqe-tbl th, .sqe-tbl td { padding: 6px 6px; border-bottom: 1px solid var(--border, rgba(255,255,255,0.08)); text-align: right; white-space: nowrap; }
        .sqe-tbl th:first-child, .sqe-tbl td:first-child { text-align: left; }
        .sqe-tbl thead th { font-size: 0.64rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--text-3, #94a3b8); }
        .sqe-tbl tfoot td { border-bottom: none; font-weight: 800; padding-top: 8px; }
        .sqe-tbl .dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 4px; vertical-align: middle; }
        .sqe-win { font-weight: 800; }

        .sqe-msg {
            display: flex; align-items: flex-start; gap: 8px; padding: 8px 10px;
            border-radius: 12px; background: var(--input-bg, rgba(255,255,255,0.05));
            border-left: 3px solid transparent; font-size: 0.78rem;
        }
        .sqe-msg.chat { background: rgba(255,255,255,0.075); }
        .sqe-msg.mine { border-left-width: 3px; }
        .sqe-msg-body { flex: 1; min-width: 0; line-height: 1.3; word-break: break-word; }
        .sqe-msg-head { display: flex; align-items: center; gap: 6px; font-size: 0.72rem; margin-bottom: 2px; }
        .sqe-msg-time { margin-left: auto; font-family: 'JetBrains Mono', monospace; font-size: 0.62rem; color: var(--text-3, #94a3b8); white-space: nowrap; }
        .sqe-online-sum {
            font-family: 'JetBrains Mono', monospace; font-size: 0.66rem; font-weight: 700;
            padding: 3px 9px; border-radius: 99px; background: rgba(16,185,129,0.14); color: #34D399;
        }
        `;
        document.head.appendChild(st);
    }

    function presenceInfo(m) {
        const age = Number(m?.ageSec ?? 999999);
        const ago = age < 60 ? `${age}s` : age < 3600 ? `${Math.floor(age / 60)}m` : age < 86400 ? `${Math.floor(age / 3600)}h` : 'long';
        if (m?.isLive) {
            return {
                cls: 'live',
                pill: '● LIVE',
                text: `Focusing${m.liveTask ? ' · ' + m.liveTask : ''} · ${fmtClock(m.liveRemainingSec || 0)} left`
            };
        }
        if (m?.status === 'paused' && age < 240) {
            return {
                cls: 'paused',
                pill: '❚❚ PAUSED',
                text: `Paused (${fmtClock(m.liveRemainingSec || 0)} left) · ${ago} ago`
            };
        }
        if (m?.status === 'break' && age < 240) {
            return { cls: 'break', pill: '☕ BREAK', text: `On break · ${fmtClock(m.liveRemainingSec || 0)} left` };
        }
        if (m?.isOnline) {
            return { cls: 'online', pill: '● ONLINE', text: `Active now · ${m.minsToday ? fmtM(m.minsToday) + ' today' : 'ready'}` };
        }
        return { cls: 'offline', pill: '○ OFFLINE', text: m?.updatedAtMs ? `Last seen ${ago} ago` : 'Not synced yet' };
    }

    function renderColorPicker(container, activeHex, label, onPick) {
        injectCSS();
        if (!container) return;
        const cur = (activeHex || '#A855F7').toLowerCase();
        container.className = 'sqe-color-bar';
        container.innerHTML = `<span>${esc(label || 'My Color:')}</span>`
            + SWATCHES.map(c => `<button type="button" class="sqe-sw ${c.toLowerCase() === cur ? 'active' : ''}" data-sqc="${c}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')
            + `<input type="color" class="sqe-cpick" value="${/^#[0-9a-f]{6}$/i.test(cur) ? cur : '#A855F7'}" title="Custom color" aria-label="Custom color">`;
        container.querySelectorAll('[data-sqc]').forEach(b => b.onclick = () => onPick(b.dataset.sqc));
        container.querySelector('.sqe-cpick').onchange = e => onPick(e.target.value);
    }

    function renderH2H(el, m0, m1, mode) {
        injectCSS();
        if (!el) return;
        const a7 = m0?.last7Days || [], b7 = m1?.last7Days || [];
        const base = a7.length >= b7.length ? a7 : b7;
        const days = base.length ? base : ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(l => ({ label: l, date: '', mins: 0 }));
        const c0 = m0?.avatarColor || '#A855F7', c1 = m1?.avatarColor || '#10B981';
        const n0 = m0?.displayName || 'Akshat', n1 = m1?.displayName || 'Utkarsh';
        const tot0 = a7.reduce((s, x) => s + (x?.mins || 0), 0);
        const tot1 = b7.reduce((s, x) => s + (x?.mins || 0), 0);

        if (mode === 'table') {
            const rows = days.map((d, i) => {
                const am = a7[i]?.mins || 0, bm = b7[i]?.mins || 0;
                const dLbl = d.date ? `${d.label} ${d.date.slice(8)}` : d.label;
                const lead = am === bm ? (am > 0 ? 'Tie' : '—')
                    : (am > bm ? `<span class="sqe-win" style="color:${esc(c0)}">${esc(n0.slice(0, 3))} +${am - bm}m</span>`
                               : `<span class="sqe-win" style="color:${esc(c1)}">${esc(n1.slice(0, 3))} +${bm - am}m</span>`);
                return `<tr><td>${esc(dLbl)}</td><td style="color:${am ? esc(c0) : 'inherit'};font-weight:${am ? 700 : 400}">${fmtM(am)}</td><td style="color:${bm ? esc(c1) : 'inherit'};font-weight:${bm ? 700 : 400}">${fmtM(bm)}</td><td>${lead}</td></tr>`;
            }).join('');
            const totLead = tot0 === tot1 ? (tot0 > 0 ? 'Tie' : '—')
                : (tot0 > tot1 ? `<span style="color:${esc(c0)}">${esc(n0.slice(0, 3))} +${fmtM(tot0 - tot1)}</span>`
                               : `<span style="color:${esc(c1)}">${esc(n1.slice(0, 3))} +${fmtM(tot1 - tot0)}</span>`);
            el.innerHTML = `<table class="sqe-tbl"><thead><tr><th>Day</th><th><i class="dot" style="background:${esc(c0)}"></i>${esc(n0)}</th><th><i class="dot" style="background:${esc(c1)}"></i>${esc(n1)}</th><th>Lead</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td>7d Total</td><td style="color:${esc(c0)}">${fmtM(tot0)}</td><td style="color:${esc(c1)}">${fmtM(tot1)}</td><td>${totLead}</td></tr></tfoot></table>`;
            return;
        }

        const maxM = Math.max(30, ...a7.map(x => x?.mins || 0), ...b7.map(x => x?.mins || 0));
        el.innerHTML = `<div class="sqe-bars-wrap">${days.map((d, i) => {
            const am = a7[i]?.mins || 0, bm = b7[i]?.mins || 0;
            const ah = am ? Math.max(10, Math.round((am / maxM) * 100)) : 4;
            const bh = bm ? Math.max(10, Math.round((bm / maxM) * 100)) : 4;
            return `<div class="sqe-bcol" title="${esc(n0)}: ${am}m • ${esc(n1)}: ${bm}m">
                <div class="sqe-bpair">
                    <div class="sqe-bar-col">${am ? `<em>${am}</em>` : ''}<i style="height:${ah}%;background:${esc(c0)}"></i></div>
                    <div class="sqe-bar-col">${bm ? `<em>${bm}</em>` : ''}<i style="height:${bh}%;background:${esc(c1)}"></i></div>
                </div>
                <span class="sqe-bday">${esc(d.label)}</span>
            </div>`;
        }).join('')}</div>
        <div style="display:flex;justify-content:space-between;font-size:0.68rem;font-family:'JetBrains Mono',monospace;margin-top:6px;padding-top:6px;border-top:1px solid var(--border,rgba(255,255,255,0.08))">
            <span><b style="color:${esc(c0)}">●</b> ${esc(n0)}: <strong>${fmtM(tot0)}</strong></span>
            <span><b style="color:${esc(c1)}">●</b> ${esc(n1)}: <strong>${fmtM(tot1)}</strong></span>
        </div>`;
    }

    function renderFeed(el, feed, serverNowMs, myId) {
        injectCSS();
        if (!el) return;
        const list = feed || [];
        if (!list.length) {
            el.innerHTML = '<small style="color:var(--text-3,#94a3b8)">No messages or activity yet — send a note or start focusing!</small>';
            return;
        }
        el.innerHTML = list.map(f => {
            const s = Math.max(0, Math.round(((serverNowMs || Date.now()) - (f.ts || 0)) / 1000));
            const ago = s < 5 ? 'now' : s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m` : `${Math.floor(s / 3600)}h`;
            const isChat = f.kind === 'chat' || (f.text || '').startsWith('to ');
            const mine = f.userId === myId;
            const col = f.color || '#38BDF8';
            return `<div class="sqe-msg ${isChat ? 'chat' : ''} ${mine ? 'mine' : ''}" style="border-left-color:${esc(col)}">
                <span style="font-size:1rem;line-height:1.2">${esc(f.emoji || '⚡')}</span>
                <div class="sqe-msg-body">
                    <div class="sqe-msg-head">
                        <strong style="color:${esc(col)}">${esc(f.name || 'Friend')}</strong>
                        ${f.toName ? `<span style="opacity:.6">→ ${esc(f.toName)}</span>` : ''}
                        <span class="sqe-msg-time">${ago}</span>
                    </div>
                    <div>${esc(f.text || '')}</div>
                </div>
            </div>`;
        }).join('');
    }

    window.SquadUI = { SWATCHES, presenceInfo, renderColorPicker, renderH2H, renderFeed, injectCSS };
})();
