/* =====================================================================
   THRIVE — ZERO-LOST-SECOND FOCUS AUTO-LOGGER v59
   Shared by Akshat (/tablet) & Utkarsh (/utkarsh).
   • Persists wall-clock focus checkpoint every few seconds & on hide/unload
   • Upserts into Today's Log using ONE stable sessionId (zero duplicates!)
   • Auto-logs partial studied time (exact seconds + minutes) on:
       - app close / crash / kill / phone lock
       - app update reload (flushed BEFORE reload)
       - timer Reset (↻), preset switch, mode switch, new sprint, restart
   • True wall-clock elapsed calculation immune to mobile timer throttling
   ===================================================================== */
(function () {
    'use strict';

    const MIN_LOG_SEC = 10; // save every studied session >= 10s
    const _reloadFlushers = new Set();

    function todayKey(d) {
        const x = d ? new Date(d) : new Date();
        return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    }

    function fmtDur(item) {
        if (!item) return '0m';
        const sec = Number(item.duration || 0);
        if (sec > 0) {
            if (sec < 60) return `${Math.round(sec)}s`;
            const m = Math.floor(sec / 60);
            const r = Math.round(sec % 60);
            return r > 0 ? `${m}m ${r}s` : `${m}m`;
        }
        return `${Math.max(0, Math.round(Number(item.durationMin || 0)))}m`;
    }

    function fmtSec(sec) {
        sec = Math.max(0, Math.round(sec || 0));
        if (sec < 60) return `${sec}s`;
        const m = Math.floor(sec / 60);
        const r = sec % 60;
        return r > 0 ? `${m}m ${r}s` : `${m}m`;
    }

    function readCP(key) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return null;
            const o = JSON.parse(raw);
            return (o && typeof o === 'object' && o.sessionId) ? o : null;
        } catch {
            return null;
        }
    }

    function writeCP(key, cp) {
        try {
            if (!cp) localStorage.removeItem(key);
            else localStorage.setItem(key, JSON.stringify(cp));
        } catch {}
    }

    function elapsedOf(cp, atMs) {
        if (!cp) return 0;
        const now = atMs || Date.now();
        let sec = Number(cp.baseElapsedSec || 0);
        if (cp.running && cp.startedAtMs) {
            sec += Math.max(0, (now - cp.startedAtMs) / 1000);
        }
        const cap = Number(cp.totalSec || 36000);
        return Math.max(0, Math.min(cap, Math.floor(sec)));
    }

    function makeEntry(cp, elapsedSec, partial, nowMs) {
        const sec = Math.max(1, Math.floor(elapsedSec));
        return {
            id: cp.sessionId,
            date: cp.date || todayKey(nowMs),
            duration: sec,
            durationMin: Math.max(1, Math.round(sec / 60)),
            task: String(cp.task || 'Deep Focus').slice(0, 64),
            completedAt: nowMs || Date.now(),
            partial: !!partial,
            autoSaved: !!partial
        };
    }

    function createTracker(key) {
        let _lastSaveMs = 0;

        function current() {
            return readCP(key);
        }

        function startOrResume({ totalSec, task, mode, remainingSec, existingId }) {
            if (mode !== 'focus') return null;
            const now = Date.now();
            const existing = readCP(key);
            const curElapsed = Math.max(0, Math.round((totalSec || 0) - (remainingSec ?? totalSec ?? 0)));
            if (existing && existing.mode === 'focus' && !existing.committed && (!existingId || existing.sessionId === existingId)) {
                existing.running = true;
                existing.totalSec = Math.max(existing.totalSec || 0, totalSec || 0);
                existing.task = String(task || existing.task || 'Deep Focus').slice(0, 64);
                existing.baseElapsedSec = Math.max(Number(existing.baseElapsedSec || 0), curElapsed);
                existing.startedAtMs = now;
                existing.lastSeenAtMs = now;
                writeCP(key, existing);
                _lastSaveMs = now;
                return existing;
            }
            const cp = {
                sessionId: existingId || (`fa_${now}_${Math.random().toString(36).slice(2, 6)}`),
                task: String(task || 'Deep Focus').slice(0, 64),
                mode: 'focus',
                date: todayKey(now),
                totalSec: Math.max(60, Math.round(totalSec || 1500)),
                baseElapsedSec: curElapsed,
                startedAtMs: now,
                lastSeenAtMs: now,
                running: true,
                committed: false
            };
            writeCP(key, cp);
            _lastSaveMs = now;
            return cp;
        }

        function tick(totalSec, task) {
            const cp = readCP(key);
            if (!cp || !cp.running) return null;
            const now = Date.now();
            if (totalSec && totalSec > cp.totalSec) cp.totalSec = Math.round(totalSec);
            if (task) cp.task = String(task).slice(0, 64);
            const el = elapsedOf(cp, now);
            cp.lastSeenAtMs = now;
            if (now - _lastSaveMs >= 3000) {
                writeCP(key, cp);
                _lastSaveMs = now;
            }
            return { cp, elapsedSec: el, remainingSec: Math.max(0, cp.totalSec - el) };
        }

        function pause(task) {
            const cp = readCP(key);
            if (!cp) return null;
            const now = Date.now();
            const el = elapsedOf(cp, now);
            cp.baseElapsedSec = el;
            cp.startedAtMs = null;
            cp.running = false;
            cp.lastSeenAtMs = now;
            if (task) cp.task = String(task).slice(0, 64);
            writeCP(key, cp);
            _lastSaveMs = now;
            return { cp, elapsedSec: el };
        }

        function extend(extraSec) {
            const cp = readCP(key);
            if (!cp) return;
            cp.totalSec = Math.max(60, (cp.totalSec || 0) + Math.round(extraSec || 0));
            cp.lastSeenAtMs = Date.now();
            writeCP(key, cp);
        }

        function snapshotEntry(partial, atMs, overrideSec) {
            const cp = readCP(key);
            if (!cp || cp.mode !== 'focus' || cp.committed) return null;
            const now = atMs || Date.now();
            const el = overrideSec != null ? Math.max(0, Math.floor(overrideSec)) : elapsedOf(cp, now);
            if (partial && el < MIN_LOG_SEC) return null;
            return makeEntry(cp, Math.max(partial ? MIN_LOG_SEC : 1, el), partial, now);
        }

        function markCommitted() {
            writeCP(key, null);
        }

        function getSessionId() {
            return readCP(key)?.sessionId || null;
        }

        // Recover any interrupted/uncommitted session from before close/crash/update!
        function recover() {
            const cp = readCP(key);
            if (!cp || cp.mode !== 'focus' || cp.committed) return null;
            // Use exact lastSeenAtMs (updated every 3s & on pagehide/visibilitychange/update)
            // so closing the app after studying 32m logs ~32m, NEVER a phantom full hour!
            const refMs = Number(cp.lastSeenAtMs || cp.startedAtMs || Date.now());
            const el = elapsedOf(cp, refMs);
            writeCP(key, null);
            if (el < MIN_LOG_SEC) return null;
            return makeEntry(cp, el, true, refMs);
        }

        function freezeForHide(task) {
            const cp = readCP(key);
            if (!cp || cp.mode !== 'focus' || cp.committed) return null;
            const now = Date.now();
            const el = elapsedOf(cp, now);
            cp.baseElapsedSec = el;
            cp.lastSeenAtMs = now;
            if (cp.running) cp.startedAtMs = now;
            if (task) cp.task = String(task).slice(0, 64);
            writeCP(key, cp);
            _lastSaveMs = now;
            if (el < MIN_LOG_SEC) return null;
            return makeEntry(cp, el, true, now);
        }

        return {
            key, MIN_LOG_SEC, current, startOrResume, tick, pause, extend,
            snapshotEntry, markCommitted, getSessionId, recover, freezeForHide
        };
    }

    function registerReloadFlusher(fn) {
        if (typeof fn === 'function') _reloadFlushers.add(fn);
    }

    async function flushBeforeReload() {
        for (const fn of _reloadFlushers) {
            try { await fn(); } catch {}
        }
    }

    window.FocusAutoLog = {
        MIN_LOG_SEC,
        fmtDur,
        fmtSec,
        createTracker,
        registerReloadFlusher,
        flushBeforeReload
    };
})();
