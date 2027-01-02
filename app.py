import os
import re
import time
import hashlib
import secrets
import sqlite3
import tempfile
import json
import gzip
from datetime import datetime, timedelta, timezone
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

basedir = os.path.abspath(os.path.dirname(__file__))
app = Flask(__name__, static_folder=basedir)
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 86400
CORS(app)

@app.after_request
def optimize_response(response):
    # Gzip compress text/js/css/json/html payloads > 1KB for 3-4x faster loads
    try:
        if (
            response.status_code == 200
            and 'gzip' in request.headers.get('Accept-Encoding', '')
            and 'Content-Encoding' not in response.headers
            and response.mimetype in (
                'text/html', 'text/css', 'application/javascript',
                'text/javascript', 'application/json', 'image/svg+xml'
            )
        ):
            response.direct_passthrough = False
            data = response.get_data()
            if len(data) > 1024:
                compressed = gzip.compress(data, compresslevel=5)
                response.set_data(compressed)
                response.headers['Content-Encoding'] = 'gzip'
                response.headers['Content-Length'] = str(len(compressed))
                response.headers['Vary'] = 'Accept-Encoding'
    except Exception:
        pass
    return response

# Register Vita (Voice Assistant) Blueprint
from vita_routes import vita_bp
app.register_blueprint(vita_bp)

# Register RSS Proxy (Knowledge Hub) Blueprint
from rss_proxy import rss_bp
app.register_blueprint(rss_bp)

# Register Buy Analyzer (Should I Buy This) Blueprint
from buy_routes import buy_bp
app.register_blueprint(buy_bp)

# Fetch Supabase REST API credentials (strip accidental quotes or trailing /rest/v1)
SUPABASE_URL = re.sub(r'/rest/v1/?$', '', (os.environ.get("SUPABASE_URL") or "").strip().strip('"').strip("'").rstrip("/"))
SUPABASE_KEY = (os.environ.get("SUPABASE_KEY") or "").strip().strip('"').strip("'")
_supabase_client = None
_sb_session = None
_mem_vault = {}
_resolved_db_path = None
_last_storage_mode = 'local-db'
_last_storage_err = ''
_last_heal_ts = {}  # room_id -> epoch sec (avoid 4x vault reads on every fast poll!)

def _is_serverless():
    return bool(
        os.environ.get('VERCEL') or
        os.environ.get('VERCEL_ENV') or
        os.environ.get('AWS_LAMBDA_FUNCTION_NAME') or
        os.environ.get('NOW_REGION')
    )

def get_supabase_client():
    global _supabase_client
    if SUPABASE_URL and SUPABASE_KEY:
        if _supabase_client is None:
            from supabase import create_client
            _supabase_client = create_client(SUPABASE_URL, SUPABASE_KEY)
        return _supabase_client
    return None

def _get_sb_session():
    global _sb_session
    if _sb_session is None:
        import requests
        s = requests.Session()
        headers = {
            "apikey": SUPABASE_KEY,
            "Content-Type": "application/json"
        }
        # New Supabase sb_secret_/sb_publishable_ keys are NOT JWTs; only send Bearer for legacy JWT keys!
        if not SUPABASE_KEY.startswith(("sb_secret_", "sb_publishable_")):
            headers["Authorization"] = f"Bearer {SUPABASE_KEY}"
        s.headers.update(headers)
        _sb_session = s
    return _sb_session

def get_local_db_path():
    global _resolved_db_path
    if _resolved_db_path:
        return _resolved_db_path
    tmp_candidate = os.path.join(tempfile.gettempdir(), 'thrive_runtime.db')
    local_candidate = os.path.join(basedir, 'thrive_local.db')
    if _is_serverless() or not os.access(basedir, os.W_OK):
        _resolved_db_path = tmp_candidate
        return _resolved_db_path
    try:
        # Probe writability cleanly (handles OneDrive locks & read-only mounts)
        conn = sqlite3.connect(local_candidate, timeout=10)
        conn.execute('PRAGMA journal_mode=DELETE')
        conn.execute('CREATE TABLE IF NOT EXISTS sync_data (user_id TEXT PRIMARY KEY, data TEXT NOT NULL)')
        conn.execute('CREATE TABLE IF NOT EXISTS push_subs (user_id TEXT PRIMARY KEY, subscription TEXT NOT NULL)')
        conn.commit()
        conn.close()
        _resolved_db_path = local_candidate
        return _resolved_db_path
    except Exception:
        _resolved_db_path = tmp_candidate
        return _resolved_db_path

def _open_sqlite_safe():
    candidates = [get_local_db_path(), os.path.join(tempfile.gettempdir(), 'thrive_runtime.db')]
    seen = set()
    last_err = None
    for path in candidates:
        if path in seen:
            continue
        seen.add(path)
        try:
            conn = sqlite3.connect(path, timeout=15)
            conn.execute('PRAGMA journal_mode=DELETE')
            conn.execute('PRAGMA busy_timeout=8000')
            conn.execute('CREATE TABLE IF NOT EXISTS sync_data (user_id TEXT PRIMARY KEY, data TEXT NOT NULL)')
            conn.execute('CREATE TABLE IF NOT EXISTS push_subs (user_id TEXT PRIMARY KEY, subscription TEXT NOT NULL)')
            return conn
        except Exception as e:
            last_err = e
            continue
    raise last_err or RuntimeError('SQLite unavailable')

def init_db():
    if not (SUPABASE_URL and SUPABASE_KEY):
        try:
            conn = _open_sqlite_safe()
            conn.commit()
            conn.close()
        except Exception as e:
            print(f"SQLite init warning (will retry lazily): {e}")

init_db()

@app.route('/')
def serve_index():
    response = send_from_directory(basedir, 'index.html')
    response.headers['Cache-Control'] = 'public, max-age=60, stale-while-revalidate=86400'
    return response

@app.route('/tablet')
@app.route('/desk')
def serve_tablet():
    response = send_from_directory(basedir, 'tablet.html')
    response.headers['Cache-Control'] = 'public, max-age=60, stale-while-revalidate=86400'
    return response

@app.route('/utkarsh')
@app.route('/u/<user_id>')
@app.route('/squad')
def serve_utkarsh(user_id=None):
    response = send_from_directory(basedir, 'utkarsh.html')
    response.headers['Cache-Control'] = 'public, max-age=60, stale-while-revalidate=86400'
    return response

@app.route('/api/version', methods=['GET'])
def api_version():
    ver = 'unknown'
    try:
        with open(os.path.join(basedir, 'sw.js'), 'r', encoding='utf-8') as f:
            m = re.search(r"CACHE_NAME\s*=\s*'thrive-(v\d+)'", f.read())
            if m:
                ver = m.group(1)
    except Exception:
        pass
    resp = jsonify({"version": ver, "cache": f"thrive-{ver}"})
    resp.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    resp.headers['Pragma'] = 'no-cache'
    return resp

@app.route('/<path:path>')
def serve_static(path):
    target = os.path.join(basedir, path)
    if os.path.exists(target):
        response = send_from_directory(basedir, path)
        if path in ('sw.js', 'js/pwa_install.js', 'manifest-tablet.json', 'manifest-utkarsh.json', 'manifest.json'):
            # Critical: NEVER cache service worker or updater script so updates are detected instantly!
            response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
            response.headers['Pragma'] = 'no-cache'
            response.headers['Expires'] = '0'
        elif path.endswith(('.js', '.css', '.html')):
            response.headers['Cache-Control'] = 'public, max-age=300, stale-while-revalidate=86400'
        elif path.endswith(('.png', '.jpg', '.jpeg', '.webp', '.svg', '.ico', '.json')):
            response.headers['Cache-Control'] = 'public, max-age=604800, immutable'
        return response
    return "Not found", 404

@app.route('/api/sync', methods=['POST'])
def sync_data():
    req = request.json
    user_id = req.get('userId', 'Akshat')
    client_data = req.get('data', {})

    supabase = get_supabase_client()
    server_data = {}

    if supabase:
        # Fetch from Supabase via REST
        try:
            response = supabase.table('sync_data').select('data').eq('user_id', user_id).execute()
            if response.data and len(response.data) > 0:
                server_data = json.loads(response.data[0]['data'])
        except Exception as e:
            print(f"Supabase fetch error: {e}")
    else:
        # Local SQLite Fallback
        DB_PATH = get_local_db_path()
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute('SELECT data FROM sync_data WHERE user_id = ?', (user_id,))
        row = cursor.fetchone()
        server_data = json.loads(row[0]) if row else {}
        conn.close()

    # Smart Merge Server and Client
    merged_data = {"goals": [], "milestones": [], "journal": [], "ideas": [], "finances": []}
    for key in merged_data.keys():
        server_arr = server_data.get(key, [])
        client_arr = client_data.get(key, [])
        merged_dict = {item.get('id', item.get('date', item.get('description'))): item for item in server_arr}
        for item in client_arr:
            identifier = item.get('id', item.get('date', item.get('description')))
            merged_dict[identifier] = item 
        merged_data[key] = list(merged_dict.values())

    merged_json = json.dumps(merged_data)

    if supabase:
        # Upsert to Supabase via REST
        try:
            supabase.table('sync_data').upsert({'user_id': user_id, 'data': merged_json}).execute()
        except Exception as e:
            print(f"Supabase upsert error: {e}")
            return jsonify({"status": "error", "message": str(e)}), 500
    else:
        # Local SQLite Fallback
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO sync_data (user_id, data) 
            VALUES (?, ?) 
            ON CONFLICT(user_id) DO UPDATE SET data=excluded.data
        ''', (user_id, merged_json))
        conn.commit()
        conn.close()

    return jsonify({"status": "success", "message": "synced", "data": merged_data})

@app.route('/api/sync/<user_id>', methods=['GET'])
def get_sync_data(user_id):
    supabase = get_supabase_client()
    
    if supabase:
        try:
            response = supabase.table('sync_data').select('data').eq('user_id', user_id).execute()
            if response.data and len(response.data) > 0:
                return jsonify({"status": "success", "data": json.loads(response.data[0]['data'])})
        except Exception as e:
            print(f"Supabase fetch error: {e}")
    else:
        DB_PATH = get_local_db_path()
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute('SELECT data FROM sync_data WHERE user_id = ?', (user_id,))
        row = cursor.fetchone()
        conn.close()
        if row:
            return jsonify({"status": "success", "data": json.loads(row[0])})

    return jsonify({"status": "empty", "data": {}})

def _read_vault_raw(user_key):
    global _last_storage_mode, _last_storage_err
    if SUPABASE_URL and SUPABASE_KEY:
        rest_err = ''
        # Fast direct PostgREST GET (avoids supabase-py / httpx EBUSY issues on serverless!)
        try:
            s = _get_sb_session()
            r = s.get(
                f"{SUPABASE_URL}/rest/v1/sync_data",
                params={"select": "data", "user_id": f"eq.{user_key}", "limit": "1"},
                timeout=8
            )
            if r.status_code == 200:
                _last_storage_mode = 'cloud'
                _last_storage_err = ''
                rows = r.json()
                if rows and isinstance(rows, list) and rows[0].get('data'):
                    return json.loads(rows[0]['data'])
                return {}
            rest_err = f"REST {r.status_code}: {r.text[:160].replace(SUPABASE_KEY, '[key]')}"
            _last_storage_err = rest_err
            print(f"Supabase {rest_err}")
        except Exception as e:
            rest_err = f"REST error: {type(e).__name__}: {str(e)[:120].replace(SUPABASE_KEY, '[key]')}"
            _last_storage_err = rest_err
            print(f"Supabase {rest_err}")
        # Only fall back to supabase-py for legacy JWT keys (supabase==2.4.5 rejects sb_secret_ keys)
        if not SUPABASE_KEY.startswith(("sb_secret_", "sb_publishable_")):
            try:
                supabase = get_supabase_client()
                if supabase:
                    r = supabase.table('sync_data').select('data').eq('user_id', user_key).execute()
                    _last_storage_mode = 'cloud'
                    _last_storage_err = ''
                    if r.data and len(r.data) > 0:
                        return json.loads(r.data[0]['data'])
                    return {}
            except Exception as e:
                _last_storage_err = rest_err or f"Client error: {type(e).__name__}: {str(e)[:120].replace(SUPABASE_KEY, '[key]')}"
                print(f"Supabase client read error: {e}")
        _last_storage_mode = 'memory'
        return _mem_vault.get(user_key, {})

    for attempt in range(3):
        conn = None
        try:
            conn = _open_sqlite_safe()
            row = conn.execute('SELECT data FROM sync_data WHERE user_id = ?', (user_key,)).fetchone()
            _last_storage_mode = 'local-db'
            _last_storage_err = ''
            return json.loads(row[0]) if row and row[0] else {}
        except (OSError, sqlite3.Error) as e:
            _last_storage_err = f"SQLite read error: {type(e).__name__}"
            print(f"SQLite read retry {attempt+1}: {e}")
            time.sleep(0.08 * (attempt + 1))
        except Exception:
            return {}
        finally:
            if conn:
                try: conn.close()
                except Exception: pass
    _last_storage_mode = 'memory'
    return _mem_vault.get(user_key, {})

def _write_vault_raw(user_key, data_obj):
    global _last_storage_mode, _last_storage_err
    payload_json = json.dumps(data_obj)
    if SUPABASE_URL and SUPABASE_KEY:
        rest_err = ''
        # Fast direct PostgREST UPSERT (zero repeated client init, zero EBUSY!)
        try:
            s = _get_sb_session()
            r = s.post(
                f"{SUPABASE_URL}/rest/v1/sync_data",
                params={"on_conflict": "user_id"},
                headers={"Prefer": "resolution=merge-duplicates,return=minimal"},
                json={"user_id": user_key, "data": payload_json},
                timeout=8
            )
            if r.status_code in (200, 201, 204):
                _mem_vault[user_key] = data_obj
                _last_storage_mode = 'cloud'
                _last_storage_err = ''
                return 'cloud'
            rest_err = f"REST {r.status_code}: {r.text[:160].replace(SUPABASE_KEY, '[key]')}"
            _last_storage_err = rest_err
            print(f"Supabase write {rest_err}")
        except Exception as e:
            rest_err = f"REST write error: {type(e).__name__}: {str(e)[:120].replace(SUPABASE_KEY, '[key]')}"
            _last_storage_err = rest_err
            print(f"Supabase {rest_err}")
        if not SUPABASE_KEY.startswith(("sb_secret_", "sb_publishable_")):
            try:
                supabase = get_supabase_client()
                if supabase:
                    supabase.table('sync_data').upsert({'user_id': user_key, 'data': payload_json}).execute()
                    _mem_vault[user_key] = data_obj
                    _last_storage_mode = 'cloud'
                    _last_storage_err = ''
                    return 'cloud'
            except Exception as e:
                _last_storage_err = rest_err or f"Client write error: {type(e).__name__}: {str(e)[:120].replace(SUPABASE_KEY, '[key]')}"
                print(f"Supabase client write error: {e}")

    for attempt in range(3):
        conn = None
        try:
            conn = _open_sqlite_safe()
            conn.execute('''
                INSERT INTO sync_data (user_id, data)
                VALUES (?, ?)
                ON CONFLICT(user_id) DO UPDATE SET data=excluded.data
            ''', (user_key, payload_json))
            conn.commit()
            _mem_vault[user_key] = data_obj
            if not (SUPABASE_URL and SUPABASE_KEY):
                _last_storage_mode = 'local-db'
            return 'local-db'
        except (OSError, sqlite3.Error) as e:
            _last_storage_err = f"SQLite write error: {type(e).__name__}"
            print(f"SQLite write retry {attempt+1}: {e}")
            time.sleep(0.08 * (attempt + 1))
        finally:
            if conn:
                try: conn.close()
                except Exception: pass
    # Last-resort non-crashing fallback so registration / heartbeats never throw Errno 16!
    _mem_vault[user_key] = data_obj
    _last_storage_mode = 'memory'
    return 'memory'

def _storage_meta(active_mode=None):
    has_sb = bool(SUPABASE_URL and SUPABASE_KEY)
    serverless = _is_serverless()
    mode = active_mode or _last_storage_mode or ('cloud' if has_sb else 'local-db')
    warning = ''
    if serverless and not has_sb:
        warning = 'No shared cloud DB configured on Vercel (set SUPABASE_URL & SUPABASE_KEY). Devices cannot see each other.'
    elif has_sb and mode != 'cloud':
        warning = f'Cloud DB unreachable ({_last_storage_err or "fallback active"}). Changes may not sync across devices.'
    return mode, serverless, warning

@app.route('/api/storage_status', methods=['GET'])
def storage_status():
    if SUPABASE_URL and SUPABASE_KEY:
        # Perform a live lightweight probe so /api/storage_status always reflects real health
        _read_vault_raw('__health_probe__')
    mode, serverless, warning = _storage_meta()
    kp = 'sb_secret_' if SUPABASE_KEY.startswith('sb_secret_') else (
         'sb_publishable_' if SUPABASE_KEY.startswith('sb_publishable_') else (
         'jwt' if SUPABASE_KEY.startswith('eyJ') else ('other' if SUPABASE_KEY else 'none')))
    return _no_store(jsonify({
        "hasSupabaseUrl": bool(SUPABASE_URL),
        "hasSupabaseKey": bool(SUPABASE_KEY),
        "keyType": kp,
        "urlHasRestV1": False,
        "serverless": serverless,
        "storage": mode,
        "warning": warning,
        "lastError": _last_storage_err
    }))

def _merge_by_id(server_list, client_list, id_fn):
    merged = {}
    for item in (server_list or []):
        if isinstance(item, dict):
            k = id_fn(item)
            if k:
                merged[k] = item
    for item in (client_list or []):
        if isinstance(item, dict):
            k = id_fn(item)
            if k:
                merged[k] = item
    return list(merged.values())

@app.route('/api/desk_vault/<user_id>', methods=['GET'])
def get_desk_vault(user_id):
    safe_id = re.sub(r'[^a-zA-Z0-9_-]', '', (user_id or 'default'))[:40] or 'default'
    vault_key = f'desk_vault::{safe_id}'
    data = _read_vault_raw(vault_key)
    storage, serverless, warning = _storage_meta()
    resp = jsonify({"status": "success" if data else "empty", "storage": storage, "serverless": serverless, "storageWarning": warning, "data": data})
    resp.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    return resp

@app.route('/api/desk_vault', methods=['POST'])
def save_desk_vault():
    req = request.get_json(silent=True) or {}
    raw_uid = str(req.get('userId') or 'default')
    safe_id = re.sub(r'[^a-zA-Z0-9_-]', '', raw_uid)[:40] or 'default'
    vault_key = f'desk_vault::{safe_id}'
    incoming = req.get('data') or {}
    if not isinstance(incoming, dict):
        return jsonify({"status": "error", "message": "Invalid vault payload"}), 400

    existing = _read_vault_raw(vault_key) or {}
    merged = dict(existing)

    # Merge tombstone IDs so intentionally deleted focus sessions stay deleted permanently
    del_ids = []
    seen_del = set()
    for src_d in (existing.get('deletedPomoIds') or [], incoming.get('deletedPomoIds') or []):
        for did in src_d:
            ds = str(did or '').strip()
            if ds and ds not in seen_del:
                seen_del.add(ds)
                del_ids.append(ds)
    del_ids = del_ids[-300:]
    del_set = set(del_ids)
    merged['deletedPomoIds'] = del_ids

    # Non-destructive UNION merge for Pomodoro focus sessions (excluding explicitly deleted tombstones!)
    def _pomo_key(x):
        return str(x.get('id') or f"{x.get('date')}_{x.get('durationMin', x.get('duration'))}_{x.get('completedAt','')}")
    ex_pomo = [x for x in (existing.get('pomodoro') or []) if isinstance(x, dict) and _pomo_key(x) not in del_set]
    in_pomo = [x for x in (incoming.get('pomodoro') or []) if isinstance(x, dict) and _pomo_key(x) not in del_set]
    merged['pomodoro'] = _merge_by_id(ex_pomo, in_pomo, _pomo_key)

    # Non-destructive UNION merge for custom presets
    merged['customPresets'] = _merge_by_id(existing.get('customPresets'), incoming.get('customPresets'), lambda x: str(x.get('id') or x.get('name') or ''))

    # Merge goals & todos (used by /utkarsh multi-user vaults)
    if 'goals' in incoming or 'goals' in existing:
        merged['goals'] = _merge_by_id(existing.get('goals'), incoming.get('goals'), lambda x: str(x.get('id') or ''))
    if 'todos' in incoming or 'todos' in existing:
        merged['todos'] = _merge_by_id(existing.get('todos'), incoming.get('todos'), lambda x: str(x.get('id') or ''))
    if 'reminders' in incoming or 'reminders' in existing:
        merged['reminders'] = _merge_by_id(existing.get('reminders'), incoming.get('reminders'), lambda x: str(x.get('id') or ''))

    # Keep newest prefs by _updatedAt timestamp
    ex_prefs = existing.get('prefs') if isinstance(existing.get('prefs'), dict) else {}
    in_prefs = incoming.get('prefs') if isinstance(incoming.get('prefs'), dict) else {}
    if int(in_prefs.get('_updatedAt') or 0) >= int(ex_prefs.get('_updatedAt') or 0) and in_prefs:
        merged['prefs'] = in_prefs
    elif ex_prefs:
        merged['prefs'] = ex_prefs

    # Merge kv snapshot (notes, habits, quotes, addon widgets) keeping newest timestamp per vault
    ex_kv = existing.get('kv') if isinstance(existing.get('kv'), dict) else {}
    in_kv = incoming.get('kv') if isinstance(incoming.get('kv'), dict) else {}
    if int(incoming.get('kvUpdatedAt') or 0) >= int(existing.get('kvUpdatedAt') or 0):
        merged['kv'] = {**ex_kv, **in_kv}
        merged['kvUpdatedAt'] = int(incoming.get('kvUpdatedAt') or 0)
    else:
        merged['kv'] = {**in_kv, **ex_kv}

    # Merge focus garden collection by max count per fruit
    ex_col = existing.get('gardenCollection') if isinstance(existing.get('gardenCollection'), dict) else {}
    in_col = incoming.get('gardenCollection') if isinstance(incoming.get('gardenCollection'), dict) else {}
    col_merged = dict(ex_col)
    for fid, cnt in in_col.items():
        col_merged[fid] = max(int(col_merged.get(fid) or 0), int(cnt or 0))
    merged['gardenCollection'] = col_merged

    # Keep garden progress if newer date or higher minutes same date
    ex_gp = existing.get('gardenProgress') if isinstance(existing.get('gardenProgress'), dict) else {}
    in_gp = incoming.get('gardenProgress') if isinstance(incoming.get('gardenProgress'), dict) else {}
    if (in_gp.get('date', '') > ex_gp.get('date', '')) or (
        in_gp.get('date') == ex_gp.get('date') and int(in_gp.get('minutes') or 0) >= int(ex_gp.get('minutes') or 0)
    ):
        merged['gardenProgress'] = in_gp
    elif ex_gp:
        merged['gardenProgress'] = ex_gp

    merged['updatedAt'] = int(incoming.get('updatedAt') or existing.get('updatedAt') or 0)

    try:
        storage = _write_vault_raw(vault_key, merged)
        resp = jsonify({"status": "success", "storage": storage, "data": merged})
        resp.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
        return resp
    except Exception as e:
        print(f"Vault write error: {e}")
        return jsonify({"status": "error", "message": str(e)}), 500

# ===== MULTI-USER PROFILES & REAL-TIME SHARED SQUAD QUOTA =====
def _safe_id(raw, fallback='user'):
    cleaned = re.sub(r'[^a-zA-Z0-9_-]', '', str(raw or '').strip().lower())[:32]
    return cleaned or fallback

def _hash_pin(pin, salt_hex):
    return hashlib.pbkdf2_hmac('sha256', str(pin).encode('utf-8'), bytes.fromhex(salt_hex), 60000).hex()

def _public_profile(prof):
    if not isinstance(prof, dict):
        return None
    return {
        "userId": prof.get("userId", ""),
        "displayName": prof.get("displayName", ""),
        "avatarColor": prof.get("avatarColor", "#38BDF8"),
        "dailyQuotaMin": int(prof.get("dailyQuotaMin") or 240),
        "roomId": prof.get("roomId", "akshat-utkarsh"),
        "hasPin": bool(prof.get("pinHash")),
        "createdAt": prof.get("createdAt", 0)
    }

def _today_ist():
    tz_min = int(os.environ.get('THRIVE_TZ_OFFSET_MIN') or 330)
    return datetime.now(timezone(timedelta(minutes=tz_min))).strftime('%Y-%m-%d')

def _valid_date_str(raw, fallback=None):
    s = str(raw or '').strip()
    if re.match(r'^\d{4}-\d{2}-\d{2}$', s):
        return s
    return fallback or _today_ist()

def _calc_pomo_summary(pomo_list, today_str=None):
    today_str = _valid_date_str(today_str, _today_ist())
    tz_min = int(os.environ.get('THRIVE_TZ_OFFSET_MIN') or 330)
    mins_by_day = {}
    today_log = []
    today_mins = 0
    today_sessions = 0
    for r in (pomo_list or []):
        if not isinstance(r, dict):
            continue
        d = str(r.get('date') or '')
        m = int(r.get('durationMin') or round((int(r.get('duration') or 0)) / 60) or 0)
        if m <= 0:
            continue
        if d:
            mins_by_day[d] = mins_by_day.get(d, 0) + m
        if d == today_str:
            today_mins += m
            today_sessions += 1
            entry = {
                "task": str(r.get('task') or 'Deep Focus')[:48],
                "durationMin": m,
                "completedAt": int(r.get('completedAt') or 0)
            }
            if r.get('goalDone') and r.get('segmentGoal'):
                entry["goalDone"] = True
                entry["segmentGoal"] = str(r.get('segmentGoal'))[:48]
            if r.get('segmentTotal'):
                entry["segmentIndex"] = int(r.get('segmentIndex') or 0)
                entry["segmentTotal"] = int(r.get('segmentTotal') or 0)
            today_log.append(entry)
    last7 = []
    try:
        base = datetime.strptime(today_str, '%Y-%m-%d')
    except Exception:
        base = datetime.now(timezone(timedelta(minutes=tz_min))).replace(tzinfo=None)
    for i in range(6, -1, -1):
        dt = base - timedelta(days=i)
        k = dt.strftime('%Y-%m-%d')
        last7.append({"date": k, "label": dt.strftime('%a')[0], "mins": mins_by_day.get(k, 0)})
    streak = 0
    cur = base if mins_by_day.get(today_str, 0) > 0 else (base - timedelta(days=1))
    for _ in range(365):
        k = cur.strftime('%Y-%m-%d')
        if mins_by_day.get(k, 0) > 0:
            streak += 1
            cur -= timedelta(days=1)
        else:
            break
    today_log.sort(key=lambda x: x.get('completedAt') or 0, reverse=True)
    return today_mins, today_sessions, streak, today_log[:12], last7

def _merge_today_logs(a_list, b_list):
    seen = {}
    for src in (a_list or [], b_list or []):
        for item in src:
            if not isinstance(item, dict):
                continue
            task = str(item.get('task') or 'Deep Focus')[:48]
            dm = int(item.get('durationMin') or 0)
            ts = int(item.get('completedAt') or 0)
            if dm <= 0:
                continue
            key = f"{ts}_{task}_{dm}" if ts else f"{task}_{dm}_{len(seen)}"
            entry = {"task": task, "durationMin": dm, "completedAt": ts}
            if item.get('duration'):
                entry["duration"] = int(item.get('duration') or 0)
            if item.get('autoSaved') or item.get('partial'):
                entry["autoSaved"] = True
            if item.get('goalDone') and item.get('segmentGoal'):
                entry["goalDone"] = True
                entry["segmentGoal"] = str(item.get('segmentGoal'))[:48]
            if item.get('segmentTotal'):
                entry["segmentIndex"] = int(item.get('segmentIndex') or 0)
                entry["segmentTotal"] = int(item.get('segmentTotal') or 0)
            seen[key] = entry
    out = list(seen.values())
    out.sort(key=lambda x: x.get('completedAt') or 0, reverse=True)
    return out[:12]

def _merge_last7(prev_list, new_list):
    by_date = {}
    order = []
    for src in (prev_list or [], new_list or []):
        for item in src:
            if not isinstance(item, dict) or not item.get('date'):
                continue
            d = str(item['date'])
            if d not in by_date:
                order.append(d)
                by_date[d] = {"date": d, "label": str(item.get('label') or ''), "mins": int(item.get('mins') or 0)}
            else:
                by_date[d]['mins'] = max(by_date[d]['mins'], int(item.get('mins') or 0))
                if item.get('label'):
                    by_date[d]['label'] = str(item['label'])
    order.sort()
    return [by_date[d] for d in order[-7:]]

def _slot_for_member(key, m=None):
    kl = str(key or '').strip().lower()
    dl = str((m or {}).get('displayName') or '').strip().lower() if isinstance(m, dict) else ''
    if kl == 'akshat' or kl.startswith('akshat') or dl == 'akshat' or dl.startswith('akshat '):
        return 'akshat'
    if kl == 'utkarsh' or kl.startswith('utkarsh') or dl == 'utkarsh' or dl.startswith('utkarsh '):
        return 'utkarsh'
    return None

def _canonical_squad_keys(members, room_id):
    """Pick the single best canonical key for 'akshat' and 'utkarsh' in 'akshat-utkarsh'."""
    if room_id != 'akshat-utkarsh' or not isinstance(members, dict):
        return set(members.keys()) if isinstance(members, dict) else set(), []
    def _score(key):
        m = members.get(key) or {}
        has_7d = 1 if any(int(x.get('mins') or 0) > 0 for x in (m.get('last7Days') or []) if isinstance(x, dict)) else 0
        return (
            1 if m.get('status') == 'focusing' else 0,
            int(m.get('minsToday') or 0),
            int(m.get('sessionsToday') or 0),
            int(m.get('streak') or 0),
            has_7d,
            len(m.get('todayLog') or []),
            int(m.get('updatedAtMs') or 0),
            1 if key not in ('akshat', 'utkarsh') else 0
        )
    keep = set()
    extras = []
    for prefix in ('akshat', 'utkarsh'):
        group = [k for k, m in members.items() if isinstance(m, dict) and _slot_for_member(k, m) == prefix]
        if group:
            group.sort(key=_score, reverse=True)
            keep.add(group[0])
            extras.extend(group[1:])
    for k, m in members.items():
        if k not in keep and k not in extras and isinstance(m, dict):
            extras.append(k)
    return keep, extras

def _prune_duplicate_placeholders(members, room_id, drop_others=False):
    """Ensure room 'akshat-utkarsh' keeps EXACTLY ONE Akshat entry and ONE Utkarsh entry.
    Ranks duplicates by live focus > today mins > sessions > streak > 7d history > logs > recency,
    merges any real stats into the winner, and permanently drops fake/duplicate rows.
    When drop_others=True, also permanently removes every non-Akshat / non-Utkarsh member."""
    if room_id != 'akshat-utkarsh' or not isinstance(members, dict):
        return False
    changed = False
    for prefix in ('akshat', 'utkarsh'):
        group_keys = [k for k, m in list(members.items()) if isinstance(m, dict) and _slot_for_member(k, m) == prefix]
        if len(group_keys) <= 1:
            continue

        def _score(key):
            m = members.get(key) or {}
            has_7d = 1 if any(int(x.get('mins') or 0) > 0 for x in (m.get('last7Days') or []) if isinstance(x, dict)) else 0
            return (
                1 if m.get('status') == 'focusing' else 0,
                int(m.get('minsToday') or 0),
                int(m.get('sessionsToday') or 0),
                int(m.get('streak') or 0),
                has_7d,
                len(m.get('todayLog') or []),
                int(m.get('updatedAtMs') or 0),
                1 if key != prefix else 0  # prefer real registered custom ID on exact tie
            )

        group_keys.sort(key=_score, reverse=True)
        winner_key = group_keys[0]
        winner = dict(members[winner_key])
        for loser_key in group_keys[1:]:
            loser = members.pop(loser_key, None)
            changed = True
            if isinstance(loser, dict):
                # Preserve any real progress/history if the dropped row had any
                winner['minsToday'] = max(int(winner.get('minsToday') or 0), int(loser.get('minsToday') or 0))
                winner['sessionsToday'] = max(int(winner.get('sessionsToday') or 0), int(loser.get('sessionsToday') or 0))
                winner['streak'] = max(int(winner.get('streak') or 0), int(loser.get('streak') or 0))
                winner['todayLog'] = _merge_today_logs(winner.get('todayLog'), loser.get('todayLog'))
                winner['last7Days'] = _merge_last7(winner.get('last7Days'), loser.get('last7Days'))
        members[winner_key] = winner
    if drop_others:
        for k in list(members.keys()):
            if _slot_for_member(k, members.get(k)) is None:
                members.pop(k, None)
                changed = True
    return changed

def _hydrate_member_from_vault(uid, member, today_str):
    keys = [f'desk_vault::{uid}']
    if uid == 'akshat':
        keys.insert(0, 'desk_vault::default')
    best_vault = None
    best_mins = int(member.get('minsToday') or 0)
    changed = False
    for vk in keys:
        v = _read_vault_raw(vk)
        if not isinstance(v, dict) or not v.get('pomodoro'):
            continue
        tm, ts, st, tlog, l7 = _calc_pomo_summary(v.get('pomodoro'), today_str)
        if tm > best_mins or (tm == best_mins and ts > int(member.get('sessionsToday') or 0)):
            best_mins = tm
            best_vault = (tm, ts, st, tlog, l7)
    if best_vault:
        tm, ts, st, tlog, l7 = best_vault
        member['minsToday'] = tm
        member['sessionsToday'] = max(int(member.get('sessionsToday') or 0), ts)
        member['streak'] = max(int(member.get('streak') or 0), st)
        member['todayLog'] = _merge_today_logs(member.get('todayLog'), tlog)
        member['last7Days'] = _merge_last7(member.get('last7Days'), l7)
        member['todayDate'] = today_str
        changed = True
    return changed

def _ensure_room_defaults(room_id, today_str=None):
    today_str = _valid_date_str(today_str, _today_ist())
    squad_key = f'squad::{room_id}'
    data = _read_vault_raw(squad_key)
    if not isinstance(data, dict):
        data = {}
    members = data.get('members') if isinstance(data.get('members'), dict) else {}
    pruned = _prune_duplicate_placeholders(members, room_id)
    # Seed starter entries cleanly for Akshat & Utkarsh if room is brand new
    if room_id == 'akshat-utkarsh':
        has_ak = any(str(k).startswith('akshat') or str((m or {}).get('displayName') or '').strip().lower() == 'akshat' for k, m in members.items() if isinstance(m, dict))
        has_ut = any(str(k).startswith('utkarsh') or str((m or {}).get('displayName') or '').strip().lower() == 'utkarsh' for k, m in members.items() if isinstance(m, dict))
        if not has_ak:
            # Auto-hydrate from Akshat's existing vault if present
            vault_ak = _read_vault_raw('desk_vault::default') or _read_vault_raw('desk_vault::akshat') or {}
            tm, ts, st, tlog, l7 = _calc_pomo_summary(vault_ak.get('pomodoro'), today_str)
            ak_prefs = vault_ak.get('prefs') if isinstance(vault_ak.get('prefs'), dict) else {}
            members['akshat'] = {
                "userId": "akshat",
                "displayName": str(ak_prefs.get('owner') or 'Akshat')[:24],
                "avatarColor": "#8B7CFF",
                "dailyQuotaMin": int(ak_prefs.get('dailyQuotaMin') or 240),
                "minsToday": tm,
                "sessionsToday": ts,
                "goalsDone": 0,
                "goalsTotal": 0,
                "streak": st,
                "status": "idle",
                "liveTask": "",
                "liveRemainingSec": 0,
                "liveTotalSec": 0,
                "todayLog": tlog,
                "last7Days": l7,
                "todayDate": today_str,
                "updatedAtMs": int(time.time() * 1000) if tm or ts else 0
            }
        if not has_ut:
            vault_ut = _read_vault_raw('desk_vault::utkarsh') or {}
            tm, ts, st, tlog, l7 = _calc_pomo_summary(vault_ut.get('pomodoro'), today_str)
            ut_prefs = vault_ut.get('prefs') if isinstance(vault_ut.get('prefs'), dict) else {}
            members['utkarsh'] = {
                "userId": "utkarsh",
                "displayName": str(ut_prefs.get('owner') or 'Utkarsh')[:24],
                "avatarColor": "#38BDF8",
                "dailyQuotaMin": int(ut_prefs.get('dailyQuotaMin') or 240),
                "minsToday": tm,
                "sessionsToday": ts,
                "goalsDone": 0,
                "goalsTotal": 0,
                "streak": st,
                "status": "idle",
                "liveTask": "",
                "liveRemainingSec": 0,
                "liveTotalSec": 0,
                "todayLog": tlog,
                "last7Days": l7,
                "todayDate": today_str,
                "updatedAtMs": int(time.time() * 1000) if tm or ts else 0
            }
    data['roomId'] = room_id
    data['members'] = members
    data['feed'] = data.get('feed') if isinstance(data.get('feed'), list) else []
    data['cheers'] = data.get('cheers') if isinstance(data.get('cheers'), list) else []
    if pruned:
        try:
            _write_vault_raw(squad_key, data)
        except Exception:
            pass
    return data

def _no_store(resp):
    resp.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    resp.headers['Pragma'] = 'no-cache'
    return resp

@app.route('/api/users/list', methods=['GET'])
def list_users():
    directory = _read_vault_raw('user_directory::global') or {}
    items = [x for x in (directory.get('users') or []) if isinstance(x, dict) and x.get('userId')]
    # Keep only ONE Akshat and ONE Utkarsh in the directory list (prefer real registered profile)
    dedup = {}
    for x in items:
        uid = str(x.get('userId') or '').strip().lower()
        dl = str(x.get('displayName') or '').strip().lower()
        slot = 'akshat' if (uid.startswith('akshat') or dl == 'akshat') else ('utkarsh' if (uid.startswith('utkarsh') or dl == 'utkarsh') else uid)
        if slot not in dedup or (slot in ('akshat', 'utkarsh') and uid != slot):
            dedup[slot] = x
    if 'akshat' not in dedup:
        dedup['akshat'] = {"userId": "akshat", "displayName": "Akshat", "avatarColor": "#8B7CFF", "roomId": "akshat-utkarsh", "hasPin": False}
    if 'utkarsh' not in dedup:
        dedup['utkarsh'] = {"userId": "utkarsh", "displayName": "Utkarsh", "avatarColor": "#38BDF8", "roomId": "akshat-utkarsh", "hasPin": False}
    # Keep strictly the 2 permanent users: Akshat and Utkarsh
    out = [dedup[k] for k in ('akshat', 'utkarsh') if k in dedup]
    return _no_store(jsonify({"status": "success", "users": out}))

@app.route('/api/users/register', methods=['POST'])
def register_user():
    req = request.get_json(silent=True) or {}
    user_id = _safe_id(req.get('userId'), '')
    if not user_id or len(user_id) < 2:
        return _no_store(jsonify({"status": "error", "message": "User ID must be at least 2 letters/numbers."})), 400
    display_name = str(req.get('displayName') or user_id.capitalize()).strip()[:24] or user_id.capitalize()
    avatar_color = str(req.get('avatarColor') or '#38BDF8').strip()
    if not re.match(r'^#[0-9a-fA-F]{6}$', avatar_color):
        avatar_color = '#38BDF8'
    daily_quota = max(30, min(960, int(req.get('dailyQuotaMin') or 240)))
    room_id = _safe_id(req.get('roomId') or 'akshat-utkarsh', 'akshat-utkarsh')
    if room_id == 'akshat-utkarsh' and _slot_for_member(user_id, {"displayName": display_name}) is None:
        return _no_store(jsonify({"status": "error", "message": "This Squad is permanently locked to Akshat & Utkarsh only."})), 403
    pin = str(req.get('pin') or '').strip()

    prof_key = f'user_profile::{user_id}'
    existing = _read_vault_raw(prof_key) or {}
    if existing.get('pinHash'):
        # Require matching PIN if updating an already PIN-protected ID
        if not pin or _hash_pin(pin, existing.get('pinSalt', '')) != existing.get('pinHash'):
            return _no_store(jsonify({"status": "error", "message": "This ID already exists and is PIN-protected. Sign in with its PIN."})), 409

    prof = {
        "userId": user_id,
        "displayName": display_name,
        "avatarColor": avatar_color,
        "dailyQuotaMin": daily_quota,
        "roomId": room_id,
        "pinSalt": existing.get('pinSalt', ''),
        "pinHash": existing.get('pinHash', ''),
        "createdAt": existing.get('createdAt') or int(time.time() * 1000),
        "updatedAt": int(time.time() * 1000)
    }
    if pin and re.match(r'^\d{4,8}$', pin):
        salt = secrets.token_hex(16)
        prof['pinSalt'] = salt
        prof['pinHash'] = _hash_pin(pin, salt)

    try:
        storage = _write_vault_raw(prof_key, prof)
        # Also keep directory strictly deduplicated for akshat & utkarsh slots
        directory = _read_vault_raw('user_directory::global') or {}
        raw_users = [u for u in (directory.get('users') or []) if isinstance(u, dict) and u.get('userId') != user_id]
        if room_id == 'akshat-utkarsh':
            new_slot = 'akshat' if (user_id.startswith('akshat') or display_name.lower() == 'akshat') else ('utkarsh' if (user_id.startswith('utkarsh') or display_name.lower() == 'utkarsh') else '')
            if new_slot:
                raw_users = [u for u in raw_users if not (str(u.get('userId') or '').startswith(new_slot) or str(u.get('displayName') or '').strip().lower() == new_slot)]
        raw_users.append(_public_profile(prof))
        _write_vault_raw('user_directory::global', {"users": raw_users[-30:]})

        # Ensure member exists in shared squad room (and drop any empty duplicate placeholder)
        squad = _ensure_room_defaults(room_id)
        m = squad['members'].get(user_id) or {}
        squad['members'][user_id] = {
            "userId": user_id,
            "displayName": display_name,
            "avatarColor": avatar_color,
            "dailyQuotaMin": daily_quota,
            "minsToday": int(m.get('minsToday') or 0),
            "sessionsToday": int(m.get('sessionsToday') or 0),
            "goalsDone": int(m.get('goalsDone') or 0),
            "goalsTotal": int(m.get('goalsTotal') or 0),
            "streak": int(m.get('streak') or 0),
            "status": m.get('status') or 'idle',
            "liveTask": m.get('liveTask') or '',
            "liveRemainingSec": int(m.get('liveRemainingSec') or 0),
            "liveTotalSec": int(m.get('liveTotalSec') or 0),
            "todayLog": m.get('todayLog') or [],
            "last7Days": m.get('last7Days') or [],
            "todayDate": m.get('todayDate') or _today_ist(),
            "updatedAtMs": int(m.get('updatedAtMs') or int(time.time() * 1000))
        }
        _prune_duplicate_placeholders(squad['members'], room_id)
        _write_vault_raw(f'squad::{room_id}', squad)
        return _no_store(jsonify({"status": "success", "storage": storage, "profile": _public_profile(prof)}))
    except Exception as e:
        return _no_store(jsonify({"status": "error", "message": str(e)})), 500

@app.route('/api/users/login', methods=['POST'])
def login_user():
    req = request.get_json(silent=True) or {}
    user_id = _safe_id(req.get('userId'), '')
    pin = str(req.get('pin') or '').strip()
    if not user_id:
        return _no_store(jsonify({"status": "error", "message": "Enter a valid User ID."})), 400
    prof = _read_vault_raw(f'user_profile::{user_id}') or {}
    if not prof:
        return _no_store(jsonify({"status": "not_found", "message": f"ID '{user_id}' not found yet. Create it!"})), 404
    if prof.get('pinHash'):
        if not pin or _hash_pin(pin, prof.get('pinSalt', '')) != prof.get('pinHash'):
            return _no_store(jsonify({"status": "error", "message": "Incorrect PIN for this ID."})), 401
    return _no_store(jsonify({"status": "success", "profile": _public_profile(prof)}))

def _build_squad_response(safe_room, data, today_str, now_ms, storage_override=None):
    raw_members = data.get('members') or {}
    keep_keys, extra_keys = _canonical_squad_keys(raw_members, safe_room)
    extra_members = []
    for ek in extra_keys:
        em = raw_members.get(ek)
        if isinstance(em, dict):
            extra_members.append({"userId": str(em.get('userId') or ek), "displayName": str(em.get('displayName') or ek)[:24]})
    members_out = []
    combined_quota = 0
    combined_mins = 0
    online_count = 0
    live_count = 0
    for uid, m in list(raw_members.items()):
        if not isinstance(m, dict) or uid not in keep_keys:
            continue
        item = dict(m)
        if safe_room == 'akshat-utkarsh':
            item['permanent'] = True
        if item.get('todayDate') and item.get('todayDate') < today_str:
            item['minsToday'] = 0
            item['sessionsToday'] = 0
            item['todayLog'] = []
            item['todayDate'] = today_str
        updated = int(item.get('updatedAtMs') or 0)
        age_sec = max(0, (now_ms - updated) // 1000) if updated else 999999
        raw_status = item.get('status') or 'idle'
        is_live = (raw_status == 'focusing') and age_sec < 70
        is_online = age_sec < 95 or is_live
        if raw_status == 'focusing' and not is_live:
            item['status'] = 'idle' if is_online else 'offline'
        elif raw_status in ('paused', 'break') and age_sec >= 240:
            item['status'] = 'offline'
        elif not is_online and raw_status == 'idle':
            item['status'] = 'offline'
        if is_live and item.get('liveRemainingSec', 0) > 0:
            item['liveRemainingSec'] = max(0, int(item['liveRemainingSec']) - age_sec)
        # Distinct default colors so Akshat & Utkarsh are never hard to tell apart
        if not item.get('avatarColor'):
            item['avatarColor'] = '#A855F7' if str(uid).startswith('akshat') else '#10B981'
        item['isLive'] = is_live
        item['isOnline'] = is_online
        item['ageSec'] = age_sec
        if is_live:
            live_count += 1
        if is_online:
            online_count += 1
        combined_quota += int(item.get('dailyQuotaMin') or 240)
        combined_mins += int(item.get('minsToday') or 0)
        members_out.append(item)
    members_out.sort(key=lambda x: (-int(x.get('minsToday') or 0), x.get('displayName', '')))
    storage, serverless, warning = _storage_meta(storage_override)
    return {
        "status": "success",
        "storage": storage,
        "serverless": serverless,
        "storageWarning": warning,
        "todayDate": today_str,
        "serverNowMs": now_ms,
        "roomId": safe_room,
        "combinedQuotaMin": combined_quota,
        "combinedMinsToday": combined_mins,
        "onlineCount": online_count,
        "liveCount": live_count,
        "members": members_out,
        "permanentOnly": safe_room == 'akshat-utkarsh',
        "extraMembersCount": len(extra_members),
        "extraMembers": extra_members[:20],
        "feed": (data.get('feed') or [])[-30:][::-1],
        "cheers": (data.get('cheers') or [])[-25:][::-1],
        "sprint": data.get('sprint') if isinstance(data.get('sprint'), dict) else None,
        "pacts": (data.get('pacts') or [])[:12],
        "sharedGoals": (data.get('sharedGoals') or [])[:10]
    }

@app.route('/api/squad/<room_id>', methods=['GET'])
def get_squad(room_id):
    safe_room = _safe_id(room_id, 'akshat-utkarsh')
    today_str = _valid_date_str(request.args.get('today'), _today_ist())
    force_heal = request.args.get('heal') == '1'
    now_sec = time.time()
    now_ms = int(now_sec * 1000)
    data = _ensure_room_defaults(safe_room, today_str)
    dirty = _prune_duplicate_placeholders(data['members'], safe_room)
    # Only run expensive multi-key vault cross-check every 60s (or ?heal=1) so fast polling is 1 single DB read!
    if force_heal or (now_sec - _last_heal_ts.get(safe_room, 0)) >= 60:
        _last_heal_ts[safe_room] = now_sec
        for uid, m in list(data['members'].items()):
            if not isinstance(m, dict):
                continue
            item = dict(m)
            if _hydrate_member_from_vault(uid, item, today_str):
                data['members'][uid] = item
                dirty = True
    if dirty:
        try:
            _write_vault_raw(f'squad::{safe_room}', data)
        except Exception:
            pass
    return _no_store(jsonify(_build_squad_response(safe_room, data, today_str, now_ms)))

@app.route('/api/squad/color', methods=['POST'])
def squad_color():
    req = request.get_json(silent=True) or {}
    room_id = _safe_id(req.get('roomId') or 'akshat-utkarsh', 'akshat-utkarsh')
    user_id = _safe_id(req.get('userId') or 'akshat', 'akshat')
    if room_id == 'akshat-utkarsh' and _slot_for_member(user_id) is None:
        return _no_store(jsonify({"status": "error", "message": "Only Akshat & Utkarsh are permitted in this Squad."})), 403
    color = str(req.get('color') or '').strip()
    if not re.match(r'^#[0-9a-fA-F]{6}$', color):
        return _no_store(jsonify({"status": "error", "message": "Invalid hex color"})), 400
    today_str = _valid_date_str(req.get('todayDate'), _today_ist())
    now_ms = int(time.time() * 1000)
    squad = _ensure_room_defaults(room_id, today_str)
    m = squad['members'].get(user_id)
    if not isinstance(m, dict):
        m = {"userId": user_id, "displayName": user_id.capitalize(), "dailyQuotaMin": 240, "todayDate": today_str}
    m['avatarColor'] = color
    m['updatedAtMs'] = now_ms
    squad['members'][user_id] = m
    # Recolor recent feed entries from this user for instant consistency
    for f in (squad.get('feed') or []):
        if isinstance(f, dict) and f.get('userId') == user_id:
            f['color'] = color
    storage = _write_vault_raw(f'squad::{room_id}', squad)
    # Also persist on user_profile if registered
    prof = _read_vault_raw(f'user_profile::{user_id}')
    if isinstance(prof, dict) and prof.get('userId'):
        prof['avatarColor'] = color
        _write_vault_raw(f'user_profile::{user_id}', prof)
    return _no_store(jsonify(_build_squad_response(room_id, squad, today_str, now_ms, storage)))

@app.route('/api/squad/prune_members', methods=['POST'])
def squad_prune_members():
    """Permanently remove every user other than the canonical Akshat & Utkarsh from the Squad room & directory."""
    req = request.get_json(silent=True) or {}
    room_id = _safe_id(req.get('roomId') or 'akshat-utkarsh', 'akshat-utkarsh')
    today_str = _valid_date_str(req.get('todayDate'), _today_ist())
    now_ms = int(time.time() * 1000)
    squad = _ensure_room_defaults(room_id, today_str)
    members = squad.get('members') if isinstance(squad.get('members'), dict) else {}
    keep_keys, extra_keys = _canonical_squad_keys(members, room_id)
    removed = []
    for ek in extra_keys:
        em = members.pop(ek, None)
        if isinstance(em, dict):
            removed.append({"userId": str(em.get('userId') or ek), "displayName": str(em.get('displayName') or ek)[:24]})
    # Also ensure duplicate akshat/utkarsh rows are cleanly merged into the 2 permanent winners
    _prune_duplicate_placeholders(members, room_id, drop_others=True)
    squad['members'] = members
    # Also prune directory so only Akshat & Utkarsh remain globally
    removed_dir = 0
    try:
        directory = _read_vault_raw('user_directory::global') or {}
        raw_users = [u for u in (directory.get('users') or []) if isinstance(u, dict)]
        kept_users = [u for u in raw_users if _slot_for_member(u.get('userId'), u) is not None]
        removed_dir = max(0, len(raw_users) - len(kept_users))
        if removed_dir:
            _write_vault_raw('user_directory::global', {"users": kept_users})
    except Exception:
        pass
    if removed:
        feed = list(squad.get('feed') or [])
        feed.append({"id": f"ev_{now_ms}_{secrets.token_hex(2)}", "userId": "akshat", "name": "Squad", "color": "#10B981", "emoji": "🔒", "text": f"cleaned Squad — kept only Akshat & Utkarsh (removed {len(removed)})", "ts": now_ms})
        squad['feed'] = feed[-30:]
    storage = _write_vault_raw(f'squad::{room_id}', squad)
    payload = _build_squad_response(room_id, squad, today_str, now_ms, storage)
    payload['removedCount'] = len(removed)
    payload['removedDirectoryCount'] = removed_dir
    payload['removed'] = removed
    return _no_store(jsonify(payload))

@app.route('/api/squad/heartbeat', methods=['POST'])
def squad_heartbeat():
    req = request.get_json(silent=True) or {}
    room_id = _safe_id(req.get('roomId') or 'akshat-utkarsh', 'akshat-utkarsh')
    user_id = _safe_id(req.get('userId') or 'akshat', 'akshat')
    if room_id == 'akshat-utkarsh' and _slot_for_member(user_id, {"displayName": req.get('displayName')}) is None:
        return _no_store(jsonify({"status": "error", "message": "This Squad is permanently locked to Akshat & Utkarsh only."})), 403
    now_ms = int(time.time() * 1000)
    today_str = _valid_date_str(req.get('todayDate'), _today_ist())

    squad = _ensure_room_defaults(room_id, today_str)
    prev = squad['members'].get(user_id) if isinstance(squad['members'].get(user_id), dict) else {}
    same_day = (prev.get('todayDate') == today_str)
    force_reset = bool(req.get('forceReset'))

    # Keep user's chosen squad color unless explicitly overridden
    default_col = '#A855F7' if user_id.startswith('akshat') else '#10B981'
    if req.get('explicitColor') and req.get('avatarColor'):
        avatar_color = str(req.get('avatarColor')).strip()
    else:
        avatar_color = str(prev.get('avatarColor') or req.get('avatarColor') or default_col).strip()
    if not re.match(r'^#[0-9a-fA-F]{6}$', avatar_color):
        avatar_color = prev.get('avatarColor') or default_col

    inc_mins = max(0, min(1440, int(req.get('minsToday') if req.get('minsToday') is not None else (prev.get('minsToday') or 0))))
    inc_sess = max(0, int(req.get('sessionsToday') if req.get('sessionsToday') is not None else (prev.get('sessionsToday') or 0)))
    inc_streak = max(0, int(req.get('streak') if req.get('streak') is not None else (prev.get('streak') or 0)))

    if same_day and not force_reset:
        final_mins = max(int(prev.get('minsToday') or 0), inc_mins)
        final_sess = max(int(prev.get('sessionsToday') or 0), inc_sess)
        final_streak = max(int(prev.get('streak') or 0), inc_streak)
        final_log = _merge_today_logs(prev.get('todayLog'), req.get('todayLog'))
    else:
        final_mins = inc_mins
        final_sess = inc_sess
        final_streak = inc_streak
        final_log = _merge_today_logs([], req.get('todayLog'))

    if isinstance(req.get('last7Days'), list):
        final_last7 = _merge_last7([], req.get('last7Days')) if force_reset else _merge_last7(prev.get('last7Days'), req.get('last7Days'))
    else:
        final_last7 = prev.get('last7Days') or []

    member = {
        "userId": user_id,
        "displayName": str(req.get('displayName') or prev.get('displayName') or user_id.capitalize())[:24],
        "avatarColor": avatar_color,
        "dailyQuotaMin": max(30, min(960, int(req.get('dailyQuotaMin') or prev.get('dailyQuotaMin') or 240))),
        "minsToday": final_mins,
        "sessionsToday": final_sess,
        "goalsDone": max(0, int(req.get('goalsDone') if req.get('goalsDone') is not None else (prev.get('goalsDone') or 0))),
        "goalsTotal": max(0, int(req.get('goalsTotal') if req.get('goalsTotal') is not None else (prev.get('goalsTotal') or 0))),
        "streak": final_streak,
        "status": req.get('status') if req.get('status') in ('focusing', 'paused', 'break', 'idle') else (prev.get('status') or 'idle'),
        "liveTask": str(req.get('liveTask') if req.get('liveTask') is not None else (prev.get('liveTask') or ''))[:48],
        "liveRemainingSec": max(0, int(req.get('liveRemainingSec') if req.get('liveRemainingSec') is not None else (prev.get('liveRemainingSec') or 0))),
        "liveTotalSec": max(0, int(req.get('liveTotalSec') if req.get('liveTotalSec') is not None else (prev.get('liveTotalSec') or 0))),
        "todayLog": final_log,
        "last7Days": final_last7,
        "todayDate": today_str,
        "updatedAtMs": now_ms
    }
    squad['members'][user_id] = member
    _prune_duplicate_placeholders(squad['members'], room_id)

    ev = req.get('event')
    if isinstance(ev, dict) and ev.get('text'):
        feed = list(squad.get('feed') or [])
        feed.append({
            "id": f"ev_{now_ms}_{secrets.token_hex(2)}",
            "userId": user_id,
            "name": member['displayName'],
            "color": member['avatarColor'],
            "emoji": str(ev.get('emoji') or '⚡')[:4],
            "text": str(ev.get('text'))[:120],
            "ts": now_ms
        })
        squad['feed'] = feed[-30:]

    try:
        storage = _write_vault_raw(f'squad::{room_id}', squad)
        payload = _build_squad_response(room_id, squad, today_str, now_ms, storage)
        payload['member'] = member
        return _no_store(jsonify(payload))
    except Exception as e:
        return _no_store(jsonify({"status": "error", "message": str(e)})), 500

@app.route('/api/squad/cheer', methods=['POST'])
def squad_cheer():
    req = request.get_json(silent=True) or {}
    room_id = _safe_id(req.get('roomId') or 'akshat-utkarsh', 'akshat-utkarsh')
    from_id = _safe_id(req.get('fromId') or 'akshat', 'akshat')
    to_id = _safe_id(req.get('toId') or 'utkarsh', 'utkarsh')
    from_name = str(req.get('fromName') or from_id.capitalize())[:24]
    emoji = str(req.get('emoji') or '🔥')[:4]
    message = str(req.get('message') or 'Keep pushing!').strip()[:140]
    today_str = _valid_date_str(req.get('todayDate'), _today_ist())
    now_ms = int(time.time() * 1000)

    squad = _ensure_room_defaults(room_id, today_str)
    cheer = {
        "id": f"ch_{now_ms}_{secrets.token_hex(2)}",
        "fromId": from_id,
        "fromName": from_name,
        "toId": to_id,
        "emoji": emoji,
        "message": message,
        "ts": now_ms
    }
    cheers = list(squad.get('cheers') or [])
    cheers.append(cheer)
    squad['cheers'] = cheers[-30:]

    feed = list(squad.get('feed') or [])
    from_col = (squad['members'].get(from_id) or {}).get('avatarColor') or ('#A855F7' if from_id.startswith('akshat') else '#10B981')
    feed.append({
        "id": cheer['id'],
        "userId": from_id,
        "name": from_name,
        "color": from_col,
        "emoji": emoji,
        "text": message,
        "kind": "chat",
        "toName": (squad['members'].get(to_id) or {}).get('displayName') or to_id.capitalize(),
        "ts": now_ms
    })
    squad['feed'] = feed[-30:]

    try:
        storage = _write_vault_raw(f'squad::{room_id}', squad)
        payload = _build_squad_response(room_id, squad, today_str, now_ms, storage)
        payload['cheer'] = cheer
        return _no_store(jsonify(payload))
    except Exception as e:
        return _no_store(jsonify({"status": "error", "message": str(e)})), 500

@app.route('/api/squad/shared_goal', methods=['POST'])
def squad_shared_goal():
    req = request.get_json(silent=True) or {}
    room_id = _safe_id(req.get('roomId') or 'akshat-utkarsh', 'akshat-utkarsh')
    user_id = _safe_id(req.get('userId') or 'akshat', 'akshat')
    by_name = str(req.get('byName') or user_id.capitalize())[:24]
    action = str(req.get('action') or 'add')
    today_str = _valid_date_str(req.get('todayDate'), _today_ist())
    now_ms = int(time.time() * 1000)
    squad = _ensure_room_defaults(room_id, today_str)
    goals = [g for g in (squad.get('sharedGoals') or []) if isinstance(g, dict)]
    feed = list(squad.get('feed') or [])
    col = (squad['members'].get(user_id) or {}).get('avatarColor') or ('#A855F7' if user_id.startswith('akshat') else '#10B981')

    if action == 'add':
        title = str(req.get('title') or '').strip()[:60]
        target_date = _valid_date_str(req.get('targetDate'), today_str)
        total = max(1, min(9999, int(req.get('total') or 10)))
        unit = str(req.get('unit') or 'done').strip()[:16] or 'done'
        emoji = str(req.get('emoji') or '🤝')[:4]
        if title:
            g = {
                "id": f"sg_{now_ms}_{secrets.token_hex(2)}",
                "title": title, "targetDate": target_date,
                "current": 0, "total": total, "unit": unit, "emoji": emoji,
                "createdBy": by_name, "updatedBy": by_name, "updatedAtMs": now_ms
            }
            goals.insert(0, g)
            feed.append({"id": f"ev_{now_ms}_{secrets.token_hex(2)}", "userId": user_id, "name": by_name, "color": col, "emoji": emoji, "text": f"added shared goal: {title} (by {target_date})", "ts": now_ms})
    elif action == 'update':
        gid = str(req.get('id') or '')
        delta = int(req.get('delta') or 0)
        for g in goals:
            if g.get('id') == gid:
                prev_c = int(g.get('current') or 0)
                tot = max(1, int(g.get('total') or 1))
                new_c = max(0, min(tot, int(req['current']) if req.get('current') is not None else prev_c + delta))
                g['current'] = new_c
                g['updatedBy'] = by_name
                g['updatedAtMs'] = now_ms
                if req.get('targetDate'):
                    g['targetDate'] = _valid_date_str(req.get('targetDate'), g.get('targetDate'))
                if new_c > prev_c:
                    msg = f"completed shared goal: {g.get('title')}!" if new_c >= tot else f"updated {g.get('title')} → {new_c}/{tot} {g.get('unit','')}"
                    feed.append({"id": f"ev_{now_ms}_{secrets.token_hex(2)}", "userId": user_id, "name": by_name, "color": col, "emoji": "🎉" if new_c >= tot else "🤝", "text": msg, "ts": now_ms})
                break
    elif action == 'delete':
        gid = str(req.get('id') or '')
        goals = [g for g in goals if g.get('id') != gid]

    squad['sharedGoals'] = goals[:10]
    squad['feed'] = feed[-30:]
    storage = _write_vault_raw(f'squad::{room_id}', squad)
    return _no_store(jsonify(_build_squad_response(room_id, squad, today_str, now_ms, storage)))

@app.route('/api/squad/sprint', methods=['POST'])
def squad_sprint():
    req = request.get_json(silent=True) or {}
    room_id = _safe_id(req.get('roomId') or 'akshat-utkarsh', 'akshat-utkarsh')
    user_id = _safe_id(req.get('userId') or 'akshat', 'akshat')
    name = str(req.get('displayName') or user_id.capitalize())[:24]
    action = str(req.get('action') or 'start')
    today_str = _valid_date_str(req.get('todayDate'), _today_ist())
    now_ms = int(time.time() * 1000)
    squad = _ensure_room_defaults(room_id, today_str)
    feed = list(squad.get('feed') or [])
    col = (squad['members'].get(user_id) or {}).get('avatarColor') or ('#A855F7' if user_id.startswith('akshat') else '#10B981')

    if action == 'clear':
        squad['sprint'] = None
    elif action == 'join' and isinstance(squad.get('sprint'), dict):
        sp = dict(squad['sprint'])
        joined = list(sp.get('joined') or [])
        if user_id not in joined:
            joined.append(user_id)
        sp['joined'] = joined
        squad['sprint'] = sp
        feed.append({"id": f"ev_{now_ms}_{secrets.token_hex(2)}", "userId": user_id, "name": name, "color": col, "emoji": "🤝", "text": f"joined {sp.get('minutes', 25)}m joint sprint!", "ts": now_ms})
    else:
        mins = max(5, min(180, int(req.get('minutes') or 25)))
        task = str(req.get('task') or 'Joint Focus Sprint').strip()[:40]
        squad['sprint'] = {"id": f"sp_{now_ms}", "hostId": user_id, "hostName": name, "minutes": mins, "task": task, "createdAtMs": now_ms, "expiresAtMs": now_ms + (mins + 15) * 60 * 1000, "joined": [user_id]}
        feed.append({"id": f"ev_{now_ms}_{secrets.token_hex(2)}", "userId": user_id, "name": name, "color": col, "emoji": "🤝", "text": f"invited squad to {mins}m sprint: {task}", "ts": now_ms})
    squad['feed'] = feed[-30:]
    storage = _write_vault_raw(f'squad::{room_id}', squad)
    return _no_store(jsonify(_build_squad_response(room_id, squad, today_str, now_ms, storage)))

@app.route('/api/squad/pact', methods=['POST'])
def squad_pact():
    req = request.get_json(silent=True) or {}
    room_id = _safe_id(req.get('roomId') or 'akshat-utkarsh', 'akshat-utkarsh')
    user_id = _safe_id(req.get('userId') or 'akshat', 'akshat')
    action = str(req.get('action') or 'add')
    today_str = _valid_date_str(req.get('todayDate'), _today_ist())
    now_ms = int(time.time() * 1000)
    squad = _ensure_room_defaults(room_id, today_str)
    pacts = [p for p in (squad.get('pacts') or []) if isinstance(p, dict)]

    if action == 'add':
        title = str(req.get('title') or '').strip()[:64]
        if title:
            pacts.insert(0, {"id": f"pc_{now_ms}_{secrets.token_hex(2)}", "title": title, "done": {}, "createdBy": user_id, "createdAtMs": now_ms})
    elif action == 'toggle':
        pid = str(req.get('id') or '')
        for p in pacts:
            if p.get('id') == pid:
                done = dict(p.get('done') or {})
                done[user_id] = not bool(done.get(user_id))
                p['done'] = done
                break
    elif action == 'delete':
        pid = str(req.get('id') or '')
        pacts = [p for p in pacts if p.get('id') != pid]

    squad['pacts'] = pacts[:12]
    storage = _write_vault_raw(f'squad::{room_id}', squad)
    return _no_store(jsonify(_build_squad_response(room_id, squad, today_str, now_ms, storage)))

@app.route('/api/vapid_public_key', methods=['GET'])
def get_vapid_key():
    try:
        from py_vapid import Vapid
        vapid_file = os.path.join('/tmp', 'private_key.pem')
        if not os.path.exists(vapid_file):
            v = Vapid()
            v.generate_keys()
            v.save_keys(vapid_file)
        v = Vapid.from_file(vapid_file)
        return jsonify({"public_key": v.public_key.to_b64()})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/subscribe', methods=['POST'])
def subscribe():
    req = request.json
    user_id = req.get('userId', 'Akshat')
    sub_data = json.dumps(req.get('subscription'))

    supabase = get_supabase_client()
    
    if supabase:
        supabase.table('push_subs').upsert({'user_id': user_id, 'subscription': sub_data}).execute()
    else:
        DB_PATH = get_local_db_path()
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO push_subs (user_id, subscription) 
            VALUES (?, ?) 
            ON CONFLICT(user_id) DO UPDATE SET subscription=excluded.subscription
        ''', (user_id, sub_data))
        conn.commit()
        conn.close()
        
    return jsonify({"status": "subscribed"})

@app.route('/api/trigger_push', methods=['POST'])
def trigger_push():
    try:
        from pywebpush import webpush, WebPushException
        supabase = get_supabase_client()
        subs = []
        
        if supabase:
            response = supabase.table('push_subs').select('subscription').execute()
            if response.data:
                subs = [(row['subscription'],) for row in response.data]
        else:
            DB_PATH = os.path.join('/tmp', 'thrive.db')
            conn = sqlite3.connect(DB_PATH)
            cursor = conn.cursor()
            cursor.execute('SELECT subscription FROM push_subs')
            subs = cursor.fetchall()
            conn.close()
            
        vapid_file = os.path.join('/tmp', 'private_key.pem')
        if not subs or not os.path.exists(vapid_file):
            return jsonify({"status": "no subs or keys"})

        payload = json.dumps({"title": "Thrive ☀️", "body": "Did you record your expenses and complete your goals today?"})
        
        for (sub_str,) in subs:
            sub = json.loads(sub_str)
            try:
                webpush(
                    subscription_info=sub,
                    data=payload,
                    vapid_private_key=vapid_file,
                    vapid_claims={"sub": "mailto:admin@thrive-os.com"}
                )
            except WebPushException as ex:
                print("Push failed", repr(ex))
        
        return jsonify({"status": "sent"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 3000))
    app.run(host='0.0.0.0', port=port, debug=True)
