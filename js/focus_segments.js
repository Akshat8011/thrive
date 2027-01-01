/* =====================================================================
   THRIVE — FOCUS SEGMENTS & GOAL CHECKPOINTS (Shared: /utkarsh & /tablet)
   Split any timer into segments with goals, checkpoint pop-up (Yes/No),
   carry-over, +5m extension, mini-breather, templates & session summary.
   GPU-light • Phone & Tablet friendly • Zero color-mix()
   ===================================================================== */
(function () {
    'use strict';

    const CSS_ID = 'thrive-fseg-css';
    function injectStyles() {
        if (document.getElementById(CSS_ID)) return;
        const s = document.createElement('style');
        s.id = CSS_ID;
        s.textContent = `
        .fseg-btn {
            display: inline-flex; align-items: center; gap: 5px;
            padding: 6px 12px; border-radius: 99px; font-size: 0.74rem; font-weight: 700;
            background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14);
            color: var(--text, #F4F6FA); cursor: pointer; white-space: nowrap;
        }
        .fseg-btn.active {
            background: var(--accent-soft, rgba(56,189,248,0.18));
            border-color: var(--accent, #38BDF8); color: var(--accent, #38BDF8);
        }
        .fseg-strip {
            width: min(520px, 100%); display: flex; flex-direction: column; gap: 7px;
            padding: 9px 11px; border-radius: 14px;
            background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.10);
        }
        .fseg-strip.hidden { display: none !important; }
        .fseg-strip-top {
            display: flex; align-items: center; justify-content: space-between; gap: 8px;
            font-size: 0.73rem; font-weight: 600;
        }
        .fseg-strip-lbl { color: var(--accent, #38BDF8); min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .fseg-strip-acts { display: flex; gap: 6px; flex-shrink: 0; }
        .fseg-strip-acts button {
            padding: 2px 8px; border-radius: 99px; font-size: 0.66rem; font-weight: 700;
            background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.12);
            color: var(--text-2, #cbd5e1); cursor: pointer;
        }
        .fseg-bars { display: flex; gap: 5px; width: 100%; align-items: stretch; }
        .fseg-seg {
            position: relative; height: 22px; border-radius: 7px; overflow: hidden;
            background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.10);
            display: flex; align-items: center; justify-content: center;
            font-size: 0.62rem; font-weight: 700; color: var(--text-2, #cbd5e1);
            min-width: 30px; padding: 0 4px;
        }
        .fseg-seg > i {
            position: absolute; left: 0; top: 0; bottom: 0; width: 0%;
            background: var(--accent-soft, rgba(56,189,248,0.28)); pointer-events: none;
        }
        .fseg-seg > span { position: relative; z-index: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .fseg-seg.active { border-color: var(--accent, #38BDF8); color: var(--text, #fff); }
        .fseg-seg.hit { background: rgba(16,185,129,0.20); border-color: #10B981; color: #34D399; }
        .fseg-seg.miss { background: rgba(255,255,255,0.11); border-color: rgba(255,255,255,0.24); color: var(--text-3, #94a3b8); }

        .fseg-overlay {
            position: fixed; inset: 0; z-index: 9500;
            background: rgba(5,7,12,0.72); display: flex; align-items: center; justify-content: center;
            padding: 14px;
        }
        .fseg-modal {
            width: min(470px, 100%); max-height: 90vh; max-height: 90dvh; overflow-y: auto;
            background: var(--surface-solid, #141822); color: var(--text, #F4F6FA);
            border: 1px solid var(--border-strong, rgba(255,255,255,0.18));
            border-radius: 22px; padding: 18px; box-shadow: 0 24px 60px rgba(0,0,0,0.55);
            display: flex; flex-direction: column; gap: 12px;
        }
        .fseg-mhead { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        .fseg-mhead h3 { margin: 0; font-size: 1.08rem; font-weight: 800; }
        .fseg-x {
            width: 32px; height: 32px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.14);
            background: rgba(255,255,255,0.06); color: inherit; cursor: pointer; font-size: 0.9rem;
        }
        .fseg-chips { display: flex; flex-wrap: wrap; gap: 6px; }
        .fseg-chip {
            padding: 5px 10px; border-radius: 99px; font-size: 0.72rem; font-weight: 700;
            background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14);
            color: inherit; cursor: pointer;
        }
        .fseg-chip:hover { border-color: var(--accent, #38BDF8); color: var(--accent, #38BDF8); }
        .fseg-list { display: flex; flex-direction: column; gap: 8px; }
        .fseg-row {
            display: grid; grid-template-columns: 24px 68px minmax(0,1fr) auto; gap: 6px; align-items: center;
            padding: 7px 8px; border-radius: 12px;
            background: rgba(255,255,255,0.045); border: 1px solid rgba(255,255,255,0.10);
        }
        .fseg-idx { font-family: monospace; font-size: 0.74rem; font-weight: 800; color: var(--accent, #38BDF8); text-align: center; }
        .fseg-row input {
            padding: 7px 8px; border-radius: 9px; font-size: 0.82rem; outline: none;
            background: rgba(0,0,0,0.22); border: 1px solid rgba(255,255,255,0.12); color: inherit; min-width: 0;
        }
        .fseg-row input:focus { border-color: var(--accent, #38BDF8); }
        .fseg-row-acts { display: flex; gap: 3px; }
        .fseg-row-acts button {
            width: 24px; height: 28px; border-radius: 7px; font-size: 0.7rem;
            background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
            color: inherit; cursor: pointer;
        }
        .fseg-opts { display: flex; flex-direction: column; gap: 6px; padding-top: 6px; border-top: 1px solid rgba(255,255,255,0.1); }
        .fseg-opt { display: flex; align-items: center; justify-content: space-between; font-size: 0.78rem; gap: 8px; }
        .fseg-foot { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; align-items: center; padding-top: 6px; }
        .fseg-primary {
            padding: 10px 18px; border-radius: 12px; font-weight: 800; font-size: 0.84rem;
            background: var(--accent, #38BDF8); color: #fff; border: none; cursor: pointer;
        }
        .fseg-good {
            padding: 12px 16px; border-radius: 13px; font-weight: 800; font-size: 0.9rem;
            background: #10B981; color: #fff; border: none; cursor: pointer; flex: 1;
        }
        .fseg-ghost {
            padding: 10px 14px; border-radius: 12px; font-weight: 700; font-size: 0.8rem;
            background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.14);
            color: inherit; cursor: pointer;
        }
        .fseg-cp-goal {
            padding: 14px; border-radius: 15px; text-align: center;
            background: var(--accent-soft, rgba(56,189,248,0.14)); border: 1px solid var(--accent, #38BDF8);
            font-size: 1.05rem; font-weight: 800; line-height: 1.3;
        }
        .fseg-cp-btns { display: flex; gap: 8px; flex-wrap: wrap; }
        .fseg-sum-row {
            display: flex; align-items: center; justify-content: space-between; gap: 8px;
            padding: 8px 10px; border-radius: 10px; background: rgba(255,255,255,0.05); font-size: 0.8rem;
        }
        .fseg-sum-row.hit { border-left: 3px solid #10B981; }
        .fseg-sum-row.miss { border-left: 3px solid rgba(255,255,255,0.22); }
        .fseg-goal-badge {
            display: inline-flex; align-items: center; gap: 4px;
            color: #34D399; font-weight: 700;
        }
        .fseg-tpl-chip {
            display: inline-flex; align-items: center; gap: 5px;
            padding: 4px 8px; border-radius: 99px; font-size: 0.7rem; font-weight: 600;
            background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
        }
        .fseg-tpl-chip button { background: none; border: none; color: inherit; cursor: pointer; padding: 0; font: inherit; }
        @media (max-width: 640px) {
            .fseg-overlay { align-items: flex-end; padding: 0; }
            .fseg-modal { width: 100vw; border-radius: 24px 24px 0 0; padding: 18px 14px max(18px, env(safe-area-inset-bottom)); }
            .fseg-row { grid-template-columns: 20px 60px minmax(0,1fr) auto; }
            .fseg-row input { font-size: 16px !important; }
            .fseg-cp-btns { flex-direction: column; }
            .fseg-good, .fseg-ghost { width: 100%; text-align: center; }
        }
        `;
        document.head.appendChild(s);
    }

    function esc(s) {
        return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    function loadTemplates(key) {
        try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
    }
    function saveTemplates(key, list) {
        try { localStorage.setItem(key, JSON.stringify((list || []).slice(0, 12))); } catch {}
    }

    function splitEqual(total, n) {
        total = Math.max(n, parseInt(total, 10) || 60);
        const base = Math.floor(total / n);
        let rem = total - base * n;
        return Array.from({ length: n }, () => {
            const m = base + (rem > 0 ? 1 : 0);
            rem--;
            return { min: Math.max(1, m), goal: '' };
        });
    }

    function renderStrip(el, plan, idx, pct, opts = {}) {
        injectStyles();
        if (!el) return;
        if (!plan || !Array.isArray(plan.segments) || !plan.segments.length) {
            el.classList.add('hidden');
            el.innerHTML = '';
            return;
        }
        el.classList.remove('hidden');
        const segs = plan.segments;
        const cur = segs[idx] || segs[0];
        const totalMin = segs.reduce((s, x) => s + (parseInt(x.min, 10) || 1), 0);
        const label = cur.goal ? `Seg ${idx + 1}/${segs.length} · ${cur.goal}` : `Seg ${idx + 1}/${segs.length} · ${cur.min}m`;
        const bars = segs.map((sg, i) => {
            const res = (plan.results || [])[i];
            const cls = i < idx ? (res && res.goalDone ? 'hit' : 'miss') : (i === idx ? 'active' : '');
            const fillW = i < idx ? 100 : (i === idx ? Math.round(Math.max(0, Math.min(1, pct || 0)) * 100) : 0);
            const icon = i < idx ? (res && res.goalDone ? '✓ ' : '○ ') : '';
            const flex = Math.max(1, parseInt(sg.min, 10) || 1);
            return `<div class="fseg-seg ${cls}" style="flex:${flex}" title="${esc(sg.goal || `${sg.min}m`)}"><i style="width:${fillW}%"></i><span>${icon}${sg.min}m</span></div>`;
        }).join('');
        el.innerHTML = `
            <div class="fseg-strip-top">
                <span class="fseg-strip-lbl">${esc(label)}</span>
                <div class="fseg-strip-acts">
                    <span style="opacity:.6;font-family:monospace">${totalMin}m</span>
                    <button type="button" data-fsa="edit">Edit</button>
                    <button type="button" data-fsa="clear">✕</button>
                </div>
            </div>
            <div class="fseg-bars">${bars}</div>`;
        el.querySelector('[data-fsa="edit"]')?.addEventListener('click', () => opts.onEdit && opts.onEdit());
        el.querySelector('[data-fsa="clear"]')?.addEventListener('click', () => opts.onClear && opts.onClear());
    }

    function openBuilder({ totalMin = 60, currentPlan = null, templatesKey = 'thrive_seg_tpls_v1', onApply, onClear }) {
        injectStyles();
        const ov = document.createElement('div');
        ov.className = 'fseg-overlay';
        let segs = currentPlan?.segments?.length
            ? currentPlan.segments.map(s => ({ min: parseInt(s.min, 10) || 15, goal: String(s.goal || '') }))
            : splitEqual(Math.max(20, totalMin || 60), 2);
        let autoNext = currentPlan?.autoNext !== false;
        let offerBreak = currentPlan?.offerBreak !== false;
        let templates = loadTemplates(templatesKey);

        function paint() {
            const sum = segs.reduce((a, b) => a + (parseInt(b.min, 10) || 1), 0);
            ov.innerHTML = `
            <div class="fseg-modal" role="dialog" aria-modal="true" aria-label="Focus Segments Builder">
                <div class="fseg-mhead">
                    <h3>▤ Focus Segments &amp; Goals</h3>
                    <button type="button" class="fseg-x" data-act="close">✕</button>
                </div>
                <div style="font-size:0.76rem;opacity:.75">Divide your timer into focused blocks and attach a goal to each. When a block ends, Thrive asks if you completed it.</div>
                <div class="fseg-chips">
                    <button type="button" class="fseg-chip" data-sp="2">2× Equal</button>
                    <button type="button" class="fseg-chip" data-sp="3">3× Equal</button>
                    <button type="button" class="fseg-chip" data-sp="4">4× Equal</button>
                    <button type="button" class="fseg-chip" data-sp="warm">10+25+25</button>
                    <button type="button" class="fseg-chip" data-sp="flow">20+40</button>
                </div>
                <div class="fseg-list" id="fseg-list">
                    ${segs.map((sg, i) => `
                        <div class="fseg-row" data-i="${i}">
                            <span class="fseg-idx">${i + 1}</span>
                            <input type="number" min="1" max="180" value="${sg.min}" data-f="min" aria-label="Segment ${i + 1} minutes">
                            <input type="text" maxlength="48" value="${esc(sg.goal)}" placeholder="Goal for segment ${i + 1}…" data-f="goal" aria-label="Segment ${i + 1} goal">
                            <div class="fseg-row-acts">
                                <button type="button" data-mv="-1" title="Move up">↑</button>
                                <button type="button" data-del="1" title="Remove">✕</button>
                            </div>
                        </div>`).join('')}
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                    <button type="button" class="fseg-ghost" data-act="add">+ Add Segment</button>
                    <span id="fseg-total-lbl" style="font-family:monospace;font-size:0.8rem;font-weight:800;color:var(--accent,#38BDF8)">Total: ${sum}m</span>
                </div>
                <div class="fseg-opts">
                    <label class="fseg-opt"><span>Auto-start next segment after check-in</span><input type="checkbox" data-opt="autoNext" ${autoNext ? 'checked' : ''}></label>
                    <label class="fseg-opt"><span>Offer 2m / 5m breather between segments</span><input type="checkbox" data-opt="offerBreak" ${offerBreak ? 'checked' : ''}></label>
                </div>
                ${templates.length ? `<div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center"><span style="font-size:0.66rem;opacity:.6;text-transform:uppercase;letter-spacing:.08em">Saved:</span>${templates.map((t, ti) => `<span class="fseg-tpl-chip"><button type="button" data-load-tpl="${ti}">${esc(t.name)}</button><button type="button" data-del-tpl="${ti}" style="opacity:.55">✕</button></span>`).join('')}</div>` : ''}
                <div class="fseg-foot">
                    <div style="display:flex;gap:6px;flex-wrap:wrap">
                        ${currentPlan ? '<button type="button" class="fseg-ghost" data-act="clear">Clear</button>' : ''}
                        <button type="button" class="fseg-ghost" data-act="savetpl">Save Template</button>
                    </div>
                    <button type="button" class="fseg-primary" data-act="apply">Apply ${sum}m (${segs.length} segs)</button>
                </div>
            </div>`;

            const syncInputs = () => {
                ov.querySelectorAll('.fseg-row').forEach(row => {
                    const i = +row.dataset.i;
                    const m = Math.max(1, Math.min(180, parseInt(row.querySelector('[data-f="min"]').value, 10) || 1));
                    const g = row.querySelector('[data-f="goal"]').value.trim();
                    segs[i] = { min: m, goal: g };
                });
            };
            ov.querySelector('[data-act="close"]').onclick = () => ov.remove();
            ov.onclick = e => { if (e.target === ov) ov.remove(); };
            ov.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => {
                syncInputs();
                const sp = b.dataset.sp;
                const baseTotal = Math.max(20, segs.reduce((a, x) => a + x.min, 0) || totalMin || 60);
                if (sp === 'warm') segs = [{ min: 10, goal: segs[0]?.goal || 'Warmup / Plan' }, { min: 25, goal: segs[1]?.goal || '' }, { min: 25, goal: segs[2]?.goal || '' }];
                else if (sp === 'flow') segs = [{ min: 20, goal: segs[0]?.goal || '' }, { min: 40, goal: segs[1]?.goal || '' }];
                else {
                    const old = segs.map(x => x.goal);
                    segs = splitEqual(baseTotal, +sp).map((x, idx) => ({ min: x.min, goal: old[idx] || '' }));
                }
                paint();
            });
            ov.querySelectorAll('[data-f]').forEach(inp => inp.oninput = () => {
                syncInputs();
                const sum = segs.reduce((a, b) => a + (parseInt(b.min, 10) || 1), 0);
                const ap = ov.querySelector('[data-act="apply"]');
                if (ap) ap.textContent = `Apply ${sum}m (${segs.length} segs)`;
                const tl = ov.querySelector('#fseg-total-lbl');
                if (tl) tl.textContent = `Total: ${sum}m`;
            });
            ov.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => {
                syncInputs();
                const i = +b.closest('.fseg-row').dataset.i;
                if (i > 0) { const t = segs[i - 1]; segs[i - 1] = segs[i]; segs[i] = t; paint(); }
            });
            ov.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
                if (segs.length <= 1) return;
                syncInputs();
                segs.splice(+b.closest('.fseg-row').dataset.i, 1);
                paint();
            });
            ov.querySelector('[data-act="add"]').onclick = () => {
                syncInputs();
                if (segs.length >= 8) return;
                segs.push({ min: 15, goal: '' });
                paint();
            };
            ov.querySelector('[data-opt="autoNext"]').onchange = e => { autoNext = e.target.checked; };
            ov.querySelector('[data-opt="offerBreak"]').onchange = e => { offerBreak = e.target.checked; };
            ov.querySelector('[data-act="savetpl"]').onclick = () => {
                syncInputs();
                const nm = prompt('Template name (e.g. DSA Sprint):', `${segs.length}× Focus`);
                if (!nm || !nm.trim()) return;
                templates.unshift({ name: nm.trim().slice(0, 22), segments: segs.map(x => ({ ...x })) });
                saveTemplates(templatesKey, templates);
                paint();
            };
            ov.querySelectorAll('[data-load-tpl]').forEach(b => b.onclick = () => {
                const t = templates[+b.dataset.loadTpl];
                if (t?.segments?.length) { segs = t.segments.map(x => ({ ...x })); paint(); }
            });
            ov.querySelectorAll('[data-del-tpl]').forEach(b => b.onclick = () => {
                templates.splice(+b.dataset.delTpl, 1);
                saveTemplates(templatesKey, templates);
                paint();
            });
            ov.querySelector('[data-act="clear"]')?.addEventListener('click', () => {
                ov.remove();
                onClear && onClear();
            });
            ov.querySelector('[data-act="apply"]').onclick = () => {
                syncInputs();
                ov.remove();
                onApply && onApply({ segments: segs, autoNext, offerBreak, results: [] });
            };
        }
        paint();
        document.body.appendChild(ov);
    }

    function openCheckpoint({ seg, idx, total, isLast, nextSeg, offerBreak, onAnswer, onExtend5, onBreak }) {
        injectStyles();
        const ov = document.createElement('div');
        ov.className = 'fseg-overlay';
        const goalTxt = (seg.goal || '').trim();
        ov.innerHTML = `
        <div class="fseg-modal" role="dialog" aria-modal="true" aria-label="Segment Goal Check-In">
            <div class="fseg-mhead">
                <h3>⏱ Segment ${idx + 1} of ${total} Complete · ${seg.min}m</h3>
            </div>
            <div class="fseg-cp-goal">${goalTxt ? `“${esc(goalTxt)}”` : `Segment ${idx + 1} Focus Block (${seg.min}m)`}</div>
            <div style="text-align:center;font-size:0.86rem;opacity:.85">
                ${goalTxt ? 'Did you complete this segment’s goal?' : 'How did this focus block go?'}
            </div>
            <div class="fseg-cp-btns">
                <button type="button" class="fseg-good" data-ans="yes">✓ Yes, Goal Done!</button>
                <button type="button" class="fseg-ghost" data-ans="no">No, Log Time Only</button>
            </div>
            ${(!isLast && goalTxt) ? `<label class="fseg-opt" style="justify-content:center;opacity:.82"><input type="checkbox" id="fseg-carry"><span>If “No”, carry this goal into Segment ${idx + 2}</span></label>` : ''}
            <div class="fseg-cp-btns" style="justify-content:center;padding-top:4px;border-top:1px solid rgba(255,255,255,0.1)">
                <button type="button" class="fseg-ghost" data-act="ext5">+5m More Time</button>
                ${(offerBreak && !isLast) ? '<button type="button" class="fseg-ghost" data-brk="2">2m Breather</button><button type="button" class="fseg-ghost" data-brk="5">5m Breather</button>' : ''}
            </div>
            ${(!isLast && nextSeg) ? `<div style="text-align:center;font-size:0.74rem;opacity:.6">Up next: Seg ${idx + 2}/${total} · ${nextSeg.min}m${nextSeg.goal ? ` — ${esc(nextSeg.goal)}` : ''}</div>` : ''}
        </div>`;
        ov.querySelector('[data-ans="yes"]').onclick = () => { ov.remove(); onAnswer && onAnswer(true, false); };
        ov.querySelector('[data-ans="no"]').onclick = () => {
            const carry = !!ov.querySelector('#fseg-carry')?.checked;
            ov.remove();
            onAnswer && onAnswer(false, carry);
        };
        ov.querySelector('[data-act="ext5"]').onclick = () => { ov.remove(); onExtend5 && onExtend5(); };
        ov.querySelectorAll('[data-brk]').forEach(b => b.onclick = () => { ov.remove(); onBreak && onBreak(+b.dataset.brk); });
        document.body.appendChild(ov);
    }

    function openSummary({ results, totalMin, onClose }) {
        injectStyles();
        const ov = document.createElement('div');
        ov.className = 'fseg-overlay';
        const hits = results.filter(r => r.goalDone).length;
        const pct = results.length ? Math.round((hits / results.length) * 100) : 0;
        ov.innerHTML = `
        <div class="fseg-modal" role="dialog" aria-modal="true" aria-label="Segmented Session Summary">
            <div class="fseg-mhead">
                <h3>🎯 Session Complete · ${totalMin}m</h3>
                <button type="button" class="fseg-x" data-act="close">✕</button>
            </div>
            <div class="fseg-cp-goal">${hits}/${results.length} Segment Goals Hit · ${pct}%</div>
            <div style="display:flex;flex-direction:column;gap:6px">
                ${results.map((r, i) => `
                    <div class="fseg-sum-row ${r.goalDone ? 'hit' : 'miss'}">
                        <span>${r.goalDone ? '✓' : '○'} <strong>Seg ${i + 1}:</strong> ${esc(r.goalDone && r.segmentGoal ? r.segmentGoal : (r.task || 'Focus time'))}</span>
                        <span style="font-family:monospace;font-weight:700">${r.durationMin}m</span>
                    </div>`).join('')}
            </div>
            <button type="button" class="fseg-primary" data-act="close">Awesome, Done</button>
        </div>`;
        ov.querySelectorAll('[data-act="close"]').forEach(b => b.onclick = () => { ov.remove(); onClose && onClose(); });
        ov.onclick = e => { if (e.target === ov) { ov.remove(); onClose && onClose(); } };
        document.body.appendChild(ov);
    }

    function renderLogTaskHTML(item) {
        if (item && item.goalDone && item.segmentGoal) {
            return `<span class="fseg-goal-badge">✓ ${esc(item.segmentGoal)}</span>`;
        }
        return esc((item && item.task) || 'Deep Focus');
    }

    window.FocusSegments = { openBuilder, openCheckpoint, openSummary, renderStrip, renderLogTaskHTML };
})();
