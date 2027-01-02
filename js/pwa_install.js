/* =====================================================================
   THRIVE DESK — Smart Auto-Updating PWA Installer (js/pwa_install.js)
   One-tap install on Samsung Tab A 10.1 (Chrome / Samsung Internet),
   live background update detection, zero uninstall/reinstall needed!
   ===================================================================== */

const ThriveInstall = (() => {
    const APP_VERSION = 'v59';
    let _deferredPrompt = null;
    let _swReg = null;
    let _waitingWorker = null;
    let _updateBanner = null;
    let _modalEl = null;

    async function fetchServerVersion() {
        // Primary: /api/version (no-store single source of truth)
        try {
            const r = await fetch(`/api/version?_=${Date.now()}`, { cache: 'no-store' });
            if (r.ok) {
                const j = await r.json();
                if (j && j.version && j.version !== 'unknown') return j.version;
            }
        } catch {}
        // Fallback: parse CACHE_NAME directly from uncached sw.js
        try {
            const r = await fetch(`/sw.js?_=${Date.now()}`, { cache: 'no-store' });
            if (r.ok) {
                const txt = await r.text();
                const m = txt.match(/CACHE_NAME\s*=\s*'thrive-(v\d+)'/);
                if (m) return m[1];
            }
        } catch {}
        return null;
    }

    async function purgeCachesAndReload() {
        // Always flush active focus timer AND Triple-Vault BEFORE reloading for an update!
        try { await window.FocusAutoLog?.flushBeforeReload?.(); } catch {}
        try { await window.ThriveDesk?.flushVault?.(); } catch {}
        try {
            const keys = await caches.keys();
            await Promise.all(keys.map(k => caches.delete(k)));
        } catch {}
        try {
            const reg = _swReg || await navigator.serviceWorker?.getRegistration();
            if (reg) {
                await reg.update();
                if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
        } catch {}
        const sep = location.search ? '&' : '?';
        location.replace(`${location.pathname}${location.search}${sep}u=${Date.now()}${location.hash}`);
    }

    const isInstalled = () =>
        window.matchMedia('(display-mode: fullscreen)').matches ||
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true;

    const isTabletPage = () => /tablet|desk/i.test(location.pathname);
    const isUtkarshPage = () => /utkarsh|^\/u\/|squad/i.test(location.pathname);

    function injectStyles() {
        if (document.getElementById('thrive-pwa-styles')) return;
        const st = document.createElement('style');
        st.id = 'thrive-pwa-styles';
        st.textContent = `
            .pwa-backdrop { position:fixed; inset:0; z-index:900; background:rgba(0,0,0,0.62); display:grid; place-items:center; padding:16px; }
            .pwa-card {
                width:min(440px, 94vw); border-radius:22px; padding:20px 22px;
                background:#111627; color:#F8FAFC; border:1px solid rgba(255,255,255,0.14);
                box-shadow:0 20px 56px rgba(0,0,0,0.5); font-family:'Inter', system-ui, sans-serif;
            }
            .pwa-head { display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:12px; }
            .pwa-head h3 { font-family:'Outfit', sans-serif; font-size:1.18rem; margin:0; display:flex; align-items:center; gap:8px; }
            .pwa-ver { font-family:'JetBrains Mono', monospace; font-size:0.68rem; font-weight:700; padding:2px 8px; border-radius:99px; background:rgba(139,124,255,0.18); color:#C4B5FD; }
            .pwa-close { width:32px; height:32px; border-radius:50%; background:rgba(255,255,255,0.08); color:#fff; border:none; cursor:pointer; font-size:0.9rem; }
            .pwa-desc { font-size:0.84rem; line-height:1.5; color:rgba(255,255,255,0.72); margin-bottom:12px; }
            .pwa-perks { display:flex; flex-direction:column; gap:6px; margin-bottom:14px; font-size:0.8rem; color:rgba(255,255,255,0.88); }
            .pwa-perk { display:flex; align-items:center; gap:8px; padding:7px 10px; border-radius:11px; background:rgba(255,255,255,0.05); }
            .pwa-steps { font-size:0.78rem; line-height:1.55; color:rgba(255,255,255,0.75); padding:10px 12px; border-radius:12px; background:rgba(255,255,255,0.05); margin-bottom:14px; }
            .pwa-steps strong { color:#fff; }
            .pwa-actions { display:flex; gap:8px; flex-wrap:wrap; }
            .pwa-btn {
                flex:1; min-width:130px; min-height:42px; padding:9px 14px; border-radius:12px;
                border:1px solid rgba(255,255,255,0.14); background:rgba(255,255,255,0.07);
                color:#fff; font-weight:600; font-size:0.84rem; cursor:pointer; text-align:center; text-decoration:none;
                display:inline-flex; align-items:center; justify-content:center; gap:6px;
            }
            .pwa-btn.primary { background:linear-gradient(135deg,#8B7CFF,#FF8C66); border-color:transparent; }
            .pwa-btn.good { background:rgba(45,212,160,0.18); border-color:#2DD4A0; color:#2DD4A0; }
            .pwa-status { margin-top:10px; font-size:0.74rem; color:rgba(255,255,255,0.55); text-align:center; min-height:16px; }
            .pwa-update-pill {
                position:fixed; bottom:18px; right:18px; z-index:920;
                display:flex; align-items:center; gap:10px; padding:10px 16px; border-radius:99px;
                background:#151B30; border:1px solid #8B7CFF; color:#fff;
                box-shadow:0 12px 32px rgba(0,0,0,0.45); font-size:0.82rem; font-weight:600;
            }
            .pwa-update-pill button {
                padding:5px 12px; border-radius:99px; border:none; cursor:pointer;
                background:linear-gradient(135deg,#8B7CFF,#FF8C66); color:#fff; font-weight:700; font-size:0.76rem;
            }
        `;
        document.head.appendChild(st);
    }

    function showUpdateBanner(worker) {
        _waitingWorker = worker;
        injectStyles();
        if (_updateBanner) return;
        const bar = document.createElement('div');
        bar.className = 'pwa-update-pill';
        bar.innerHTML = `<span>✨ New Thrive update ready</span><button id="pwa-apply-now">Update Now</button>`;
        bar.querySelector('#pwa-apply-now').onclick = () => applyWaitingUpdate();
        document.body.appendChild(bar);
        _updateBanner = bar;
    }

    async function applyWaitingUpdate() {
        try { await window.ThriveDesk?.flushVault?.(); } catch {}
        if (_waitingWorker) {
            _waitingWorker.postMessage({ type: 'SKIP_WAITING' });
        } else {
            location.reload();
        }
    }

    async function checkForUpdates(statusEl = null) {
        const setMsg = (m) => { if (statusEl) statusEl.textContent = m; };
        if (!('serviceWorker' in navigator)) {
            setMsg('Browser handles updates automatically on reload.');
            return;
        }
        setMsg('Checking server for latest Thrive version…');
        try {
            const serverVer = await fetchServerVersion();
            const reg = _swReg || await navigator.serviceWorker.getRegistration();

            // Force SW update check bypassing browser HTTP cache
            if (reg) {
                await reg.update();
                if (reg.waiting) {
                    setMsg(`New update (${serverVer || 'latest'}) ready! Installing…`);
                    reg.waiting.postMessage({ type: 'SKIP_WAITING' });
                    return;
                }
            }

            // If server literally has a different/newer version than this running bundle, purge stale caches & reload!
            if (serverVer && serverVer !== APP_VERSION) {
                setMsg(`Update found: ${APP_VERSION} → ${serverVer}! Applying now…`);
                await purgeCachesAndReload();
                return;
            }

            if (reg && reg.installing) {
                setMsg('Downloading latest update in background…');
                reg.installing.addEventListener('statechange', () => {
                    if (reg.installing?.state === 'installed' && navigator.serviceWorker.controller) {
                        showUpdateBanner(reg.waiting || reg.installing);
                    }
                });
                return;
            }

            setMsg(`✓ You are on the latest version (${serverVer || APP_VERSION}). Auto-updates active.`);
        } catch {
            setMsg('Offline right now — updates will sync automatically once online.');
        }
    }

    async function triggerInstall(statusEl = null) {
        const setMsg = (m) => { if (statusEl) statusEl.textContent = m; };
        if (_deferredPrompt) {
            try {
                _deferredPrompt.prompt();
                const choice = await _deferredPrompt.userChoice;
                if (choice.outcome === 'accepted') {
                    setMsg('✓ Installing Thrive Desk to your device!');
                    _deferredPrompt = null;
                    updateInstallButtons();
                } else {
                    setMsg('Install cancelled — tap anytime to install.');
                }
            } catch {
                setMsg('Use the browser menu (⋮ → Install app) below.');
            }
            return;
        }
        if (!isTabletPage() && !isUtkarshPage()) {
            location.href = '/tablet?install=1';
            return;
        }
        setMsg('Use your browser menu below to add Thrive to your home screen.');
    }

    function openModal() {
        injectStyles();
        if (_modalEl) _modalEl.remove();

        const installed = isInstalled();
        const onTablet = isTabletPage();
        const onUtkarsh = isUtkarshPage();
        const hasPrompt = Boolean(_deferredPrompt);
        const appName = onUtkarsh ? 'Thrive — Utkarsh' : 'Thrive Desk OS';
        const appDesc = onUtkarsh
            ? 'Install your own minimal <strong>Thrive Workspace</strong> app on phone, tablet, or laptop with live <strong>Shared Daily Quota</strong> sync.'
            : 'Install <strong>Thrive Desk</strong> directly on your <strong>Samsung Galaxy Tab A 10.1</strong> as a fullscreen landscape app.';

        const wrap = document.createElement('div');
        wrap.className = 'pwa-backdrop';
        wrap.innerHTML = `
            <div class="pwa-card" role="dialog" aria-modal="true" aria-label="Download ${appName}">
                <div class="pwa-head">
                    <h3>📲 ${appName} <span class="pwa-ver">${APP_VERSION}</span></h3>
                    <button class="pwa-close" aria-label="Close">✕</button>
                </div>
                <p class="pwa-desc">${appDesc}</p>
                <div class="pwa-perks">
                    <div class="pwa-perk">⚡ <span><strong>Auto-Updates Forever:</strong> Never delete & reinstall — every new update arrives automatically.</span></div>
                    <div class="pwa-perk">📴 <span><strong>Works Offline:</strong> All widgets, timers, goals &amp; notes stay cached locally.</span></div>
                    <div class="pwa-perk">🤝 <span><strong>Live Squad Sync:</strong> Real-time shared daily quota with Akshat &amp; Utkarsh.</span></div>
                </div>
                ${!installed ? `
                <div class="pwa-steps">
                    <strong>How to install on Android / Tablet / Phone:</strong><br>
                    • <strong>Chrome:</strong> Tap <strong>⋮</strong> → <strong>Install app</strong> (or <strong>Add to Home screen</strong>)<br>
                    • <strong>Samsung Internet:</strong> Tap <strong>≡</strong> → <strong>Add page to</strong> → <strong>Home screen</strong><br>
                    • <strong>iPad / iPhone Safari:</strong> Tap <strong>Share</strong> → <strong>Add to Home Screen</strong>
                </div>` : ''}
                <div class="pwa-actions">
                    ${installed
                        ? `<span class="pwa-btn good">✓ Already Installed</span>`
                        : (onTablet || onUtkarsh)
                            ? `<button class="pwa-btn primary" id="pwa-do-install">${hasPrompt ? '⬇ Install App Now' : '⬇ Open Install Guide'}</button>`
                            : `<a class="pwa-btn primary" href="/tablet?install=1">⬇ Akshat Tablet OS</a><a class="pwa-btn" href="/utkarsh">⬇ Utkarsh Thrive</a>`
                    }
                    <button class="pwa-btn" id="pwa-do-update">🔄 Check Updates</button>
                </div>
                <div class="pwa-status" id="pwa-status">${installed ? 'Auto-updates enabled via live Vercel sync.' : (onUtkarsh ? 'Installs straight to your own Thrive ID.' : 'Tip: Install from /tablet so it launches straight into Desk OS.')}</div>
            </div>`;

        const close = () => { wrap.remove(); _modalEl = null; };
        wrap.onclick = (e) => { if (e.target === wrap) close(); };
        wrap.querySelector('.pwa-close').onclick = close;

        const statusEl = wrap.querySelector('#pwa-status');
        wrap.querySelector('#pwa-do-install')?.addEventListener('click', () => triggerInstall(statusEl));
        wrap.querySelector('#pwa-do-update')?.addEventListener('click', () => checkForUpdates(statusEl));

        document.body.appendChild(wrap);
        _modalEl = wrap;
    }

    function updateInstallButtons() {
        const installed = isInstalled();
        const railBtn = document.getElementById('btn-install-app');
        if (railBtn) railBtn.classList.toggle('hidden', installed);
        const studioBtn = document.getElementById('btn-studio-install');
        if (studioBtn) {
            studioBtn.textContent = installed ? '✓ App Installed' : (_deferredPrompt ? '⬇ Install Thrive Desk' : '⬇ Download Tablet OS');
        }
        const verEl = document.getElementById('pwa-ver-label');
        if (verEl) verEl.textContent = APP_VERSION;
    }

    function watchServiceWorker() {
        if (!('serviceWorker' in navigator)) return;
        let refreshing = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (refreshing) return;
            refreshing = true;
            location.reload();
        });
        navigator.serviceWorker.ready.then(reg => {
            _swReg = reg;
            if (reg.waiting && navigator.serviceWorker.controller) showUpdateBanner(reg.waiting);
            reg.addEventListener('updatefound', () => {
                const nw = reg.installing;
                if (!nw) return;
                nw.addEventListener('statechange', () => {
                    if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                        showUpdateBanner(nw);
                    }
                });
            });
            // Quietly check real server version on launch and when returning to the app
            const silentCheck = async () => {
                reg.update().catch(() => {});
                const sv = await fetchServerVersion();
                if (sv && sv !== APP_VERSION) {
                    showUpdateBanner(reg.waiting || null);
                    if (_updateBanner) {
                        _updateBanner.querySelector('span').textContent = `✨ Update ${sv} ready`;
                        _updateBanner.querySelector('#pwa-apply-now').onclick = purgeCachesAndReload;
                    }
                }
            };
            silentCheck();
            document.addEventListener('visibilitychange', () => {
                if (document.visibilityState === 'visible') silentCheck();
            });
        }).catch(() => {});
    }

    function init() {
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            _deferredPrompt = e;
            updateInstallButtons();
            if (new URLSearchParams(location.search).get('install') === '1' && isTabletPage()) {
                setTimeout(openModal, 450);
            }
        });
        window.addEventListener('appinstalled', () => {
            _deferredPrompt = null;
            updateInstallButtons();
            if (_modalEl) { _modalEl.remove(); _modalEl = null; }
        });

        watchServiceWorker();
        updateInstallButtons();

        // Bind any global install/update buttons if present
        document.getElementById('btn-install-app')?.addEventListener('click', openModal);
        document.getElementById('btn-studio-install')?.addEventListener('click', openModal);
        document.getElementById('btn-studio-update')?.addEventListener('click', () => openModal());
        document.getElementById('btn-classic-install')?.addEventListener('click', openModal);

        // If arrived via /tablet?install=1 without prompt event yet, show modal guide
        if (new URLSearchParams(location.search).get('install') === '1' && isTabletPage() && !isInstalled()) {
            setTimeout(() => { if (!_modalEl) openModal(); }, 900);
        }
    }

    document.addEventListener('DOMContentLoaded', init);
    return { openModal, checkForUpdates, triggerInstall, isInstalled, APP_VERSION };
})();

window.ThriveInstall = ThriveInstall;
