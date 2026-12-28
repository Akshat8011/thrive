import os
import re
import sqlite3
import json
import gzip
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

# Fetch Supabase REST API credentials
SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY")

def get_supabase_client():
    if SUPABASE_URL and SUPABASE_KEY:
        from supabase import create_client
        return create_client(SUPABASE_URL, SUPABASE_KEY)
    return None

def get_local_db_path():
    # Use a persistent file beside app.py when writable (local dev), else /tmp (Vercel serverless)
    local_candidate = os.path.join(basedir, 'thrive_local.db')
    if os.environ.get('VERCEL') or not os.access(basedir, os.W_OK):
        return os.path.join('/tmp', 'thrive.db')
    return local_candidate

def init_db():
    # Only initialize SQLite if we are NOT using Supabase (local fallback)
    if not SUPABASE_URL:
        DB_PATH = get_local_db_path()
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS sync_data (
                user_id TEXT PRIMARY KEY,
                data TEXT NOT NULL
            )
        ''')
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS push_subs (
                user_id TEXT PRIMARY KEY,
                subscription TEXT NOT NULL
            )
        ''')
        conn.commit()
        conn.close()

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
        if path in ('sw.js', 'js/pwa_install.js', 'manifest-tablet.json', 'manifest.json'):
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
    supabase = get_supabase_client()
    if supabase:
        try:
            r = supabase.table('sync_data').select('data').eq('user_id', user_key).execute()
            if r.data and len(r.data) > 0:
                return json.loads(r.data[0]['data'])
        except Exception as e:
            print(f"Supabase vault fetch error: {e}")
        return {}
    DB_PATH = get_local_db_path()
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('SELECT data FROM sync_data WHERE user_id = ?', (user_key,))
    row = cursor.fetchone()
    conn.close()
    try:
        return json.loads(row[0]) if row else {}
    except Exception:
        return {}

def _write_vault_raw(user_key, data_obj):
    payload_json = json.dumps(data_obj)
    supabase = get_supabase_client()
    if supabase:
        supabase.table('sync_data').upsert({'user_id': user_key, 'data': payload_json}).execute()
        return 'cloud'
    DB_PATH = get_local_db_path()
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO sync_data (user_id, data)
        VALUES (?, ?)
        ON CONFLICT(user_id) DO UPDATE SET data=excluded.data
    ''', (user_key, payload_json))
    conn.commit()
    conn.close()
    return 'local-db'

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
    storage = 'cloud' if get_supabase_client() else 'local-db'
    resp = jsonify({"status": "success" if data else "empty", "storage": storage, "data": data})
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

    # Non-destructive UNION merge for Pomodoro focus sessions (never drop history!)
    def _pomo_key(x):
        return str(x.get('id') or f"{x.get('date')}_{x.get('durationMin', x.get('duration'))}_{x.get('completedAt','')}")
    merged['pomodoro'] = _merge_by_id(existing.get('pomodoro'), incoming.get('pomodoro'), _pomo_key)

    # Non-destructive UNION merge for custom presets
    merged['customPresets'] = _merge_by_id(existing.get('customPresets'), incoming.get('customPresets'), lambda x: str(x.get('id') or x.get('name') or ''))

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
