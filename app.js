/* ════════════════════════════════════════════════════════════════
   FAMILY MANUAL · app.js
   Record family recipes, songs, and stories before they're gone.
   Vanilla JS · no libraries · five closure-based factory functions.
   textContent for every user-supplied string (XSS-safe).
   IndexedDB for media blobs (audio/video). localStorage for metadata.
   ════════════════════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────────────────────
   MODE BOOTSTRAP — Family Manual lock
   Keeps the archive locked to 'family' mode across reloads and
   secondary pages, applies masthead labels/logo, and hides any
   Team switcher UI so branding cannot revert.
   ──────────────────────────────────────────────────────────── */
(function () {
    const KEY = 'storypot-dark.active-mode';
    const LABELS = {
        family: {
            family:     'Family',
            addPerson:  'Add person',
            editPerson: 'Edit person',
            tagline:    'A family memory archive',
            logo:       'booknotelogo.jpeg'
        }
    };

    function getMode() {
        try {
            if (localStorage.getItem(KEY) !== 'family') {
                localStorage.setItem(KEY, 'family');
            }
        } catch {}
        return 'family';
    }

    function applyMode() {
        getMode();
        const labels = LABELS.family;

        document.querySelectorAll('[data-mode-label]').forEach(el => {
            const key = el.getAttribute('data-mode-label');
            if (labels[key]) el.textContent = labels[key];
        });

        const logo = document.getElementById('masthead-logo');
        if (logo) logo.src = labels.logo;

        document.querySelectorAll('.mode-toggle, .mode-toggle-btn').forEach(el => {
            if (el.classList.contains('mode-toggle') || el.getAttribute('data-mode') === 'team') {
                el.hidden = true;
                el.style.display = 'none';
            } else {
                el.setAttribute('aria-pressed', 'true');
                el.classList.add('mode-toggle-btn--active');
            }
        });

        document.body.classList.toggle('mode-team', false);
        document.body.classList.toggle('mode-family', true);

        const themeColorMeta = document.querySelector('meta[name="theme-color"]');
        if (themeColorMeta) {
            themeColorMeta.setAttribute('content', '#0A0A0A');
        }
    }

    document.addEventListener('DOMContentLoaded', applyMode);
    if (document.readyState !== 'loading') applyMode();

    window.StoryPotMode = { get: getMode, apply: applyMode };
})();

/* ─────────────────────────────────────────────────────────────
   LANGUAGES — for transcription dropdown.
   BCP 47 codes grouped by family for Web Speech API.
   ──────────────────────────────────────────────────────────── */

const LANGUAGE_GROUPS = [
    { group: 'ENGLISH', items: [
        { code: 'en-US', label: 'UNITED STATES' },
        { code: 'en-GB', label: 'UNITED KINGDOM' },
        { code: 'en-AU', label: 'AUSTRALIA' },
        { code: 'en-CA', label: 'CANADA' },
        { code: 'en-IN', label: 'INDIA' },
        { code: 'en-IE', label: 'IRELAND' },
        { code: 'en-NZ', label: 'NEW ZEALAND' },
        { code: 'en-ZA', label: 'SOUTH AFRICA' }
    ]},
    { group: 'SPANISH', items: [
        { code: 'es-MX', label: 'MEXICO' },
        { code: 'es-ES', label: 'SPAIN' },
        { code: 'es-AR', label: 'ARGENTINA' },
        { code: 'es-CO', label: 'COLOMBIA' },
        { code: 'es-CL', label: 'CHILE' },
        { code: 'es-PE', label: 'PERU' },
        { code: 'es-VE', label: 'VENEZUELA' },
        { code: 'es-US', label: 'UNITED STATES' }
    ]},
    { group: 'CHINESE', items: [
        { code: 'zh-CN', label: 'MANDARIN (CHINA)' },
        { code: 'zh-TW', label: 'MANDARIN (TAIWAN)' },
        { code: 'zh-HK', label: 'CANTONESE (HK)' }
    ]},
    { group: 'ARABIC', items: [
        { code: 'ar-EG', label: 'EGYPT' },
        { code: 'ar-SA', label: 'SAUDI ARABIA' },
        { code: 'ar-AE', label: 'UAE' },
        { code: 'ar-MA', label: 'MOROCCO' },
        { code: 'ar-LB', label: 'LEBANON' },
        { code: 'ar-JO', label: 'JORDAN' }
    ]},
    { group: 'PORTUGUESE', items: [
        { code: 'pt-BR', label: 'BRAZIL' },
        { code: 'pt-PT', label: 'PORTUGAL' }
    ]},
    { group: 'FRENCH', items: [
        { code: 'fr-FR', label: 'FRANCE' },
        { code: 'fr-CA', label: 'CANADA' }
    ]},
    { group: 'EUROPEAN', items: [
        { code: 'it-IT', label: 'ITALIAN' },
        { code: 'de-DE', label: 'GERMAN' },
        { code: 'nl-NL', label: 'DUTCH' },
        { code: 'pl-PL', label: 'POLISH' },
        { code: 'ru-RU', label: 'RUSSIAN' },
        { code: 'uk-UA', label: 'UKRAINIAN' },
        { code: 'cs-CZ', label: 'CZECH' },
        { code: 'sk-SK', label: 'SLOVAK' },
        { code: 'hu-HU', label: 'HUNGARIAN' },
        { code: 'ro-RO', label: 'ROMANIAN' },
        { code: 'bg-BG', label: 'BULGARIAN' },
        { code: 'el-GR', label: 'GREEK' },
        { code: 'sv-SE', label: 'SWEDISH' },
        { code: 'no-NO', label: 'NORWEGIAN' },
        { code: 'da-DK', label: 'DANISH' },
        { code: 'fi-FI', label: 'FINNISH' },
        { code: 'tr-TR', label: 'TURKISH' },
        { code: 'he-IL', label: 'HEBREW' }
    ]},
    { group: 'SOUTH ASIAN', items: [
        { code: 'hi-IN', label: 'HINDI' },
        { code: 'bn-IN', label: 'BENGALI' },
        { code: 'ta-IN', label: 'TAMIL' },
        { code: 'te-IN', label: 'TELUGU' },
        { code: 'mr-IN', label: 'MARATHI' },
        { code: 'gu-IN', label: 'GUJARATI' },
        { code: 'kn-IN', label: 'KANNADA' },
        { code: 'ml-IN', label: 'MALAYALAM' },
        { code: 'pa-IN', label: 'PUNJABI' },
        { code: 'ur-PK', label: 'URDU' }
    ]},
    { group: 'EAST + SE ASIAN', items: [
        { code: 'ja-JP', label: 'JAPANESE' },
        { code: 'ko-KR', label: 'KOREAN' },
        { code: 'vi-VN', label: 'VIETNAMESE' },
        { code: 'th-TH', label: 'THAI' },
        { code: 'id-ID', label: 'INDONESIAN' },
        { code: 'ms-MY', label: 'MALAY' },
        { code: 'fil-PH', label: 'TAGALOG' }
    ]},
    { group: 'AFRICAN', items: [
        { code: 'sw-KE', label: 'SWAHILI' },
        { code: 'af-ZA', label: 'AFRIKAANS' },
        { code: 'zu-ZA', label: 'ZULU' }
    ]}
];

/* ═════════════════════════════════════════════════════════════
   ARCHIVE NAMESPACE — Family Manual locked to 'family'
   ═════════════════════════════════════════════════════════════ */

const KEY_ACTIVE_MODE = 'storypot-dark.active-mode';

function activeMode() {
    return 'family';
}

function setActiveMode() {
    try { localStorage.setItem(KEY_ACTIVE_MODE, 'family'); } catch {}
}

function modeKey(suffix) {
    return `storypot-dark.family.${suffix}`;
}

const MODE_LABELS = {
    family: {
        modeName:        'Family',
        addPersonLabel:  '+ add',
        personSingular:  'person',
        personPlural:    'people',
        whoLabel:        'Who?',
        addPersonTitle:  'Add person',
        editPersonTitle: 'Edit person',
        defaultCategories: [
            { id: 'recipe', name: 'Recipe', color: '#7C8FFF', isDefault: true },
            { id: 'song',   name: 'Song',   color: '#FFB347', isDefault: true },
            { id: 'story',  name: 'Story',  color: '#A8A8A8', isDefault: true },
            { id: 'poem',   name: 'Poem',   color: '#FF6B9D', isDefault: true }
        ]
    }
};

function modeLabel(key) {
    return MODE_LABELS.family[key] || key;
}

function migrateLegacyKeysToFamilyMode() {
    const legacyKeys = [
        'storypot-dark.people.v1',
        'storypot-dark.categories.v1',
        'storypot-dark.recordings.v1',
        'storypot-dark.meta.v1'
    ];
    let migrated = 0;
    legacyKeys.forEach(oldKey => {
        try {
            const val = localStorage.getItem(oldKey);
            if (val === null) return;
            const suffix = oldKey.replace('storypot-dark.', '');
            const newKey = `storypot-dark.family.${suffix}`;
            if (localStorage.getItem(newKey) === null) {
                localStorage.setItem(newKey, val);
                migrated++;
            }
            localStorage.removeItem(oldKey);
        } catch (err) {
            console.warn('[storypot] Legacy key migration failed for', oldKey, err);
        }
    });
    if (migrated > 0) {
        console.log(`[storypot] Migrated ${migrated} legacy keys to family mode.`);
    }
}
migrateLegacyKeysToFamilyMode();
setActiveMode();

/* ─────────────────────────────────────────────────────────────
   ARCHIVE FACTORY — IndexedDB-backed blob storage
   ──────────────────────────────────────────────────────────── */

function createArchive() {
    const DB_NAME = 'storypot-dark.archive';
    const STORE_NAME = 'media';
    const DB_VERSION = 1;
    let _db = null;

    function _openDB() {
        if (_db) return Promise.resolve(_db);
        return new Promise((resolve, reject) => {
            if (!window.indexedDB) {
                reject(new Error('IndexedDB not supported in this browser.'));
                return;
            }
            const req = indexedDB.open(DB_NAME, DB_VERSION);
            req.onerror = () => reject(req.error);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, {
                        keyPath: 'id',
                        autoIncrement: true
                    });
                }
            };
            req.onsuccess = () => {
                _db = req.result;
                resolve(_db);
            };
        });
    }

    return {
        async saveBlob(blob, mimeType, durationMs) {
            const db = await _openDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readwrite');
                const store = tx.objectStore(STORE_NAME);
                const record = { blob, mimeType, durationMs: durationMs || 0, createdAt: Date.now() };
                const req = store.add(record);
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error);
            });
        },

        async getBlob(id) {
            const db = await _openDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readonly');
                const store = tx.objectStore(STORE_NAME);
                const req = store.get(id);
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => reject(req.error);
            });
        },

        async deleteBlob(id) {
            const db = await _openDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readwrite');
                const store = tx.objectStore(STORE_NAME);
                const req = store.delete(id);
                req.onsuccess = () => resolve();
                req.onerror = () => reject(req.error);
            });
        },

        async getStorageEstimate() {
            if (navigator.storage && navigator.storage.estimate) {
                try {
                    const est = await navigator.storage.estimate();
                    return { usage: est.usage || 0, quota: est.quota || 0 };
                } catch {
                    return { usage: 0, quota: 0 };
                }
            }
            return { usage: 0, quota: 0 };
        }
    };
}

/* ─────────────────────────────────────────────────────────────
   PERSON STORE FACTORY
   ──────────────────────────────────────────────────────────── */

function createPersonStore() {
    const KEY_PEOPLE     = modeKey('people.v1');
    const KEY_CATEGORIES = modeKey('categories.v1');
    const KEY_RECORDINGS = modeKey('recordings.v1');
    const KEY_META       = modeKey('meta.v1');

    const DEFAULT_CATEGORIES = MODE_LABELS.family.defaultCategories.map(c => ({ ...c }));

    function _loadJSON(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return fallback;
            return JSON.parse(raw);
        } catch {
            return fallback;
        }
    }

    function _saveJSON(key, val) {
        try {
            localStorage.setItem(key, JSON.stringify(val));
            return true;
        } catch {
            return false;
        }
    }

    let _people     = _loadJSON(KEY_PEOPLE, []);
    let _categories = _loadJSON(KEY_CATEGORIES, DEFAULT_CATEGORIES);
    let _recordings = _loadJSON(KEY_RECORDINGS, []);
    let _meta       = _loadJSON(KEY_META, { hasSeenTranscribeNote: false });

    (function ensureDefaultCategories() {
        let categoriesChanged = false;
        let recordingsChanged = false;

        DEFAULT_CATEGORIES.forEach(defaultCat => {
            const builtinExists = _categories.some(c => c.id === defaultCat.id);
            const duplicate = _categories.find(c =>
                c.id !== defaultCat.id &&
                c.name.toLowerCase().trim() === defaultCat.name.toLowerCase().trim()
            );

            if (duplicate) {
                _recordings.forEach(rec => {
                    if (rec.categoryId === duplicate.id) {
                        rec.categoryId = defaultCat.id;
                        recordingsChanged = true;
                    }
                });
                _categories = _categories.filter(c => c.id !== duplicate.id);
                categoriesChanged = true;
            }

            if (!builtinExists) {
                _categories.push(defaultCat);
                categoriesChanged = true;
            }
        });

        if (categoriesChanged) _saveJSON(KEY_CATEGORIES, _categories);
        if (recordingsChanged) _saveJSON(KEY_RECORDINGS, _recordings);
    })();

    const _listeners = [];

    function _generateId() {
        if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
        return 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9);
    }

    function _emit() {
        _listeners.forEach(fn => fn({
            people: [..._people],
            categories: [..._categories],
            recordings: [..._recordings]
        }));
    }

    return {
        getPeople: () => [..._people],
        addPerson(person) {
            const p = {
                id: _generateId(),
                name: String(person.name || '').trim(),
                relation: String(person.relation || '').trim(),
                color: person.color || '#7C8FFF',
                createdAt: Date.now()
            };
            _people.push(p);
            _saveJSON(KEY_PEOPLE, _people);
            _emit();
            return p;
        },
        getPersonById(id) {
            return _people.find(p => p.id === id) || null;
        },
        updatePerson(id, patch) {
            const idx = _people.findIndex(p => p.id === id);
            if (idx < 0) return null;
            const updated = {
                ..._people[idx],
                ...(patch.name !== undefined ? { name: String(patch.name).trim() } : {}),
                ...(patch.relation !== undefined ? { relation: String(patch.relation).trim() } : {}),
                ...(patch.color !== undefined ? { color: patch.color } : {})
            };
            _people[idx] = updated;
            _saveJSON(KEY_PEOPLE, _people);
            _emit();
            return updated;
        },
        removePerson(id) {
            const idx = _people.findIndex(p => p.id === id);
            if (idx < 0) return false;
            _people.splice(idx, 1);
            _saveJSON(KEY_PEOPLE, _people);
            _emit();
            return true;
        },

        getCategories: () => [..._categories],
        addCategory(cat) {
            const c = {
                id: _generateId(),
                name: String(cat.name || '').trim(),
                color: cat.color || '#7C8FFF',
                isDefault: false
            };
            _categories.push(c);
            _saveJSON(KEY_CATEGORIES, _categories);
            _emit();
            return c;
        },
        getCategoryById(id) {
            return _categories.find(c => c.id === id) || null;
        },

        getRecordings: () => [..._recordings],
        addRecording(rec) {
            const r = {
                id: _generateId(),
                personId: rec.personId,
                categoryId: rec.categoryId,
                title: String(rec.title || '').trim(),
                mode: rec.mode === 'video' ? 'video' : 'audio',
                blobId: rec.blobId,
                mimeType: rec.mimeType,
                durationMs: rec.durationMs || 0,
                transcript: String(rec.transcript || ''),
                photoBlobId: rec.photoBlobId || null,
                game: rec.game || null,
                driveFolderId: rec.driveFolderId || null,
                driveMediaFileId: rec.driveMediaFileId || null,
                drivePhotoFileId: rec.drivePhotoFileId || null,
                driveTranscriptFileId: rec.driveTranscriptFileId || null,
                vaultSynced: Boolean(rec.vaultSynced),
                createdAt: Date.now()
            };
            _recordings.unshift(r);
            _saveJSON(KEY_RECORDINGS, _recordings);
            _emit();
            return r;
        },
        updateRecording(id, patch) {
            const idx = _recordings.findIndex(r => r.id === id);
            if (idx === -1) return null;
            _recordings[idx] = { ..._recordings[idx], ...patch };
            _saveJSON(KEY_RECORDINGS, _recordings);
            _emit();
            return _recordings[idx];
        },
        removeRecording(id) {
            const idx = _recordings.findIndex(r => r.id === id);
            if (idx === -1) return null;
            const removed = _recordings.splice(idx, 1)[0];
            _saveJSON(KEY_RECORDINGS, _recordings);
            _emit();
            return removed;
        },
        getRecordingById(id) {
            return _recordings.find(r => r.id === id) || null;
        },
        reloadFromStorage() {
            _people = _loadJSON(KEY_PEOPLE, []);
            _categories = _loadJSON(KEY_CATEGORIES, DEFAULT_CATEGORIES);
            _recordings = _loadJSON(KEY_RECORDINGS, []);
            _emit();
        },

        getMeta: () => ({ ..._meta }),
        setMeta(patch) {
            _meta = { ..._meta, ...patch };
            _saveJSON(KEY_META, _meta);
        },

        onChange(fn) {
            _listeners.push(fn);
            fn({
                people: [..._people],
                categories: [..._categories],
                recordings: [..._recordings]
            });
        }
    };
}

/* ─────────────────────────────────────────────────────────────
   MEDIA RECORDER FACTORY
   ──────────────────────────────────────────────────────────── */

function createMediaRecorder() {
    let _stream     = null;
    let _recorder   = null;
    let _chunks     = [];
    let _audioCtx   = null;
    let _analyser   = null;
    let _mode       = 'audio';
    let _startTime  = 0;
    let _pausedTime = 0;
    let _pauseStart = 0;
    let _state      = 'idle';
    let _waveCallback = null;
    let _waveRafId  = null;

    function _pickMimeType(mode) {
        if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return '';
        const candidates = mode === 'video'
            ? [
                'video/webm;codecs=vp9,opus',
                'video/webm;codecs=vp8,opus',
                'video/webm',
                'video/mp4;codecs=h264,aac',
                'video/mp4'
            ]
            : [
                'audio/webm;codecs=opus',
                'audio/webm',
                'audio/mp4',
                'audio/mpeg',
                'audio/ogg'
            ];
        return candidates.find(t => MediaRecorder.isTypeSupported(t)) || '';
    }

    function _startWaveLoop() {
        if (!_analyser || !_waveCallback) return;
        const data = new Uint8Array(_analyser.frequencyBinCount);
        const tick = () => {
            if (_state !== 'recording') return;
            _analyser.getByteFrequencyData(data);
            let sum = 0;
            const len = Math.min(32, data.length);
            for (let i = 0; i < len; i++) sum += data[i];
            _waveCallback(sum / len / 255);
            _waveRafId = requestAnimationFrame(tick);
        };
        tick();
    }

    return {
        async start({ mode, videoEl, onWave }) {
            if (_state === 'recording') return;
            _mode = mode === 'video' ? 'video' : 'audio';
            _waveCallback = onWave || null;
            _chunks = [];

            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
                throw new Error('Recording not supported in this browser.');
            }
            const constraints = _mode === 'video'
                ? { audio: true, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } }
                : { audio: true, video: false };

            try {
                _stream = await navigator.mediaDevices.getUserMedia(constraints);
            } catch (err) {
                if (_mode === 'video' && err && err.name === 'OverconstrainedError') {
                    _stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
                } else {
                    throw err;
                }
            }

            if (_mode === 'video' && videoEl) {
                videoEl.srcObject = _stream;
                try { await videoEl.play(); } catch {}
            }

            const mimeType = _pickMimeType(_mode);
            const opts = mimeType ? { mimeType } : {};
            try {
                _recorder = new MediaRecorder(_stream, opts);
            } catch {
                _recorder = new MediaRecorder(_stream);
            }

            _recorder.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) _chunks.push(e.data);
            };

            if (_waveCallback) {
                const Ctx = window.AudioContext || window.webkitAudioContext;
                if (Ctx) {
                    _audioCtx = new Ctx();
                    if (_audioCtx.state === 'suspended') {
                        try { await _audioCtx.resume(); } catch {}
                    }
                    const source = _audioCtx.createMediaStreamSource(_stream);
                    _analyser = _audioCtx.createAnalyser();
                    _analyser.fftSize = 256;
                    source.connect(_analyser);
                }
            }

            _recorder.start(250);
            _startTime = Date.now();
            _pausedTime = 0;
            _state = 'recording';
            _startWaveLoop();
        },

        pause() {
            if (_state !== 'recording' || !_recorder) return;
            try {
                _recorder.pause();
                _pauseStart = Date.now();
                _state = 'paused';
                if (_waveRafId) cancelAnimationFrame(_waveRafId);
            } catch {}
        },

        resume() {
            if (_state !== 'paused' || !_recorder) return;
            try {
                _recorder.resume();
                _pausedTime += Date.now() - _pauseStart;
                _state = 'recording';
                _startWaveLoop();
            } catch {}
        },

        stop() {
            return new Promise((resolve, reject) => {
                if (_state !== 'recording' && _state !== 'paused') {
                    reject(new Error('Not currently recording'));
                    return;
                }
                const rec = _recorder;
                const chunksSnapshot = _chunks.slice();
                const modeSnapshot = _mode;
                const durationMs = Math.max(0, Date.now() - _startTime - _pausedTime - (_state === 'paused' ? Date.now() - _pauseStart : 0));

                rec.onstop = () => {
                    const mimeType = rec.mimeType || _pickMimeType(modeSnapshot) || (modeSnapshot === 'video' ? 'video/webm' : 'audio/webm');
                    const blob = new Blob(chunksSnapshot.length ? chunksSnapshot : _chunks, { type: mimeType });
                    this._cleanup();
                    resolve({ blob, mimeType, durationMs });
                };
                rec.onerror = (err) => {
                    this._cleanup();
                    reject(err);
                };
                try {
                    rec.stop();
                    _state = 'stopped';
                } catch (err) {
                    this._cleanup();
                    reject(err);
                }
            });
        },

        cancel() {
            try { if (_recorder && _recorder.state !== 'inactive') _recorder.stop(); } catch {}
            this._cleanup();
        },

        _cleanup() {
            if (_waveRafId) cancelAnimationFrame(_waveRafId);
            _waveRafId = null;
            if (_stream) {
                _stream.getTracks().forEach(t => t.stop());
                _stream = null;
            }
            if (_audioCtx && _audioCtx.state !== 'closed') {
                try { _audioCtx.close(); } catch {}
            }
            _audioCtx = null;
            _analyser = null;
            _recorder = null;
            _chunks = [];
            _state = 'idle';
            _waveCallback = null;
        },

        getState: () => _state,
        getElapsedMs: () => {
            if (_state === 'idle' || _state === 'stopped') return 0;
            const pauseAdjustment = _state === 'paused' ? Date.now() - _pauseStart : 0;
            return Math.max(0, Date.now() - _startTime - _pausedTime - pauseAdjustment);
        }
    };
}

/* ─────────────────────────────────────────────────────────────
   TRANSCRIBER FACTORY
   ──────────────────────────────────────────────────────────── */

function createTranscriber() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let _rec = null;
    let _interim = '';
    let _final = '';
    let _onUpdate = null;
    let _shouldRestart = false;

    function isSupported() {
        return !!SR;
    }

    return {
        isSupported,
        start(onUpdate, lang) {
            if (!SR) throw new Error('Speech recognition not supported in this browser.');
            _final = '';
            _interim = '';
            _onUpdate = onUpdate || null;
            _shouldRestart = true;

            _rec = new SR();
            _rec.continuous = true;
            _rec.interimResults = true;
            _rec.lang = lang || navigator.language || 'en-US';

            _rec.onresult = (event) => {
                let interim = '';
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        _final += transcript + ' ';
                    } else {
                        interim += transcript;
                    }
                }
                _interim = interim;
                if (_onUpdate) _onUpdate((_final + interim).trim());
            };

            _rec.onerror = (e) => {
                console.warn('SpeechRecognition error:', e && e.error);
                if (e && (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'audio-capture')) {
                    _shouldRestart = false;
                }
            };

            _rec.onend = () => {
                if (_rec && _shouldRestart) {
                    try { _rec.start(); } catch {}
                }
            };

            try {
                _rec.start();
            } catch (e) {
                _shouldRestart = false;
                throw e;
            }
        },
        stop() {
            _shouldRestart = false;
            const result = (_final + _interim).trim();
            if (_rec) {
                _rec.onend = null;
                try { _rec.stop(); } catch {}
                _rec = null;
            }
            _onUpdate = null;
            return result;
        },
        getCurrentText() {
            return (_final + _interim).trim();
        }
    };
}

/* ─────────────────────────────────────────────────────────────
   SEARCH INDEX FACTORY
   ──────────────────────────────────────────────────────────── */

function createSearchIndex() {
    return {
        search(recordings, people, categories, query, categoryFilter) {
            const q = (query || '').trim().toLowerCase();
            const cat = categoryFilter && categoryFilter !== 'all' ? categoryFilter : null;

            return recordings.filter(rec => {
                if (cat && rec.categoryId !== cat) return false;
                if (!q) return true;

                const person = people.find(p => p.id === rec.personId);
                const category = categories.find(c => c.id === rec.categoryId);
                const haystack = [
                    rec.title || '',
                    rec.transcript || '',
                    person ? person.name : '',
                    person ? person.relation : '',
                    category ? category.name : '',
                    rec.game ? rec.game.deckName || '' : ''
                ].join(' ').toLowerCase();

                return haystack.includes(q);
            });
        }
    };
}

/* ─────────────────────────────────────────────────────────────
   FORMAT HELPERS
   ──────────────────────────────────────────────────────────── */

function formatTime(ms) {
    const totalSeconds = Math.max(0, Math.floor((ms || 0) / 1000));
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatDuration(ms) {
    const seconds = Math.floor((ms || 0) / 1000);
    if (seconds < 60) return `${seconds} sec`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes} min`;
}

function formatDate(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[d.getMonth()]} ${d.getFullYear()}`;
}

function formatBytes(bytes) {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function getInitial(name) {
    return (name || '?').trim().charAt(0).toUpperCase() || '?';
}

function isLightOnColor(hex) {
    const c = (hex || '#000').replace('#', '');
    if (c.length < 6) return true;
    const r = parseInt(c.slice(0, 2), 16);
    const g = parseInt(c.slice(2, 4), 16);
    const b = parseInt(c.slice(4, 6), 16);
    const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum < 0.55;
}

/* ─────────────────────────────────────────────────────────────
   TOAST
   ──────────────────────────────────────────────────────────── */

let _toastHideTimer = null;
let _toastClearTimer = null;

function showToast(message, ms = 2400) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    if (_toastHideTimer) clearTimeout(_toastHideTimer);
    if (_toastClearTimer) clearTimeout(_toastClearTimer);
    toast.textContent = message;
    toast.hidden = false;
    void toast.offsetWidth;
    toast.classList.add('show');
    _toastHideTimer = setTimeout(() => {
        toast.classList.remove('show');
        _toastClearTimer = setTimeout(() => { toast.hidden = true; }, 350);
    }, ms);
}

/* ─────────────────────────────────────────────────────────────
   INIT — wire all the factories to the DOM
   ──────────────────────────────────────────────────────────── */

function init() {
    const archive = createArchive();
    const store = createPersonStore();
    const recorder = createMediaRecorder();
    const transcriber = createTranscriber();
    const searchIndex = createSearchIndex();

    const $ = (id) => document.getElementById(id);

    const peopleRow       = $('peopleRow');
    const recordingsList  = $('recordingsList');
    const recordingsCount = $('recordingsCount');
    const emptyState      = $('emptyState');
    const searchInput     = $('searchInput');
    const searchClear     = $('searchClear');
    const fabBtn          = $('fabBtn');

    let _selectedCategoryFilter = 'all';
    let _selectedPersonFilter   = null;
    let _searchQuery            = '';
    let _thumbBlobUrls          = [];

    function _revokeThumbBlobUrls() {
        _thumbBlobUrls.forEach(url => {
            try { URL.revokeObjectURL(url); } catch {}
        });
        _thumbBlobUrls = [];
    }

    let _recPersonId     = null;
    let _recCategoryId   = 'recipe';
    let _recMode         = 'audio';
    let _recTranscribeOn = true;
    let _recTimerHandle  = null;
    let _recWaveBars     = null;
    let _recPhotoBlob    = null;
    let _recGameMeta     = null;
    let _cameraStream    = null;
    let _replaceModeActive = false;
    let _editingPersonId = null;
    let _duplicateContext = null;

    const personModal = $('personModal');
    const personForm  = $('personForm');
    const swatchRow   = $('swatchRow');
    const personNameHint = $('personNameHint');

    const categoryModal = $('categoryModal');
    const categoryForm  = $('categoryForm');
    const catSwatchRow  = $('catSwatchRow');
    const categoryNameHint = $('categoryNameHint');

    const duplicateModal = $('duplicateModal');
    const duplicateModalMessage = $('duplicateModalMessage');
    const duplicateModalSub = $('duplicateModalSub');

    const recModal      = $('recModal');
    const recSetup      = $('recSetup');
    const recActive     = $('recActive');
    const recPeopleRow  = $('recPeopleRow');
    const recCategoryRow= $('recCategoryRow');
    const recTitle      = $('recTitle');
    const recVideoWrap  = $('recVideoWrap');
    const recVideo      = $('recVideo');
    const recTimer      = $('recTimer');
    const recWave       = $('recWave');
    const recTranscriptWrap = $('recTranscriptWrap');
    const recTranscript = $('recTranscript');
    const transcribeToggle = $('transcribeToggle');

    const detailModal = $('detailModal');
    const editModal = $('editModal');
    const editTextarea = $('editTextarea');
    const transcribeDisclosureModal = $('transcribeDisclosureModal');
    const replacePhotoModal = $('replacePhotoModal');

    let _currentDetailRecId = null;
    let _currentBlobUrl = null;

    function getDrive() {
        const d = window.FamilyManualDrive;
        if (!d) return null;
        if (
            typeof d.uploadRecordingMedia !== 'function' ||
            typeof d.pushIndex !== 'function' ||
            typeof d.moveRecordingToDeleted !== 'function'
        ) {
            return null;
        }
        return d;
    }

    function updateDetailAttribution(rec) {
        if (!rec) return;
        const person = store.getPersonById(rec.personId);
        $('flipAttribution').textContent =
            (person ? `from ${person.name}` : '') +
            (rec.game && rec.game.deckName ? ` · Reel Rolls (${rec.game.deckName})` : '') +
            (rec.createdAt ? ` · ${formatDate(rec.createdAt)}` : '') +
            (rec.vaultSynced ? ' · Vault synced' : ' · Local only');
    }

    async function syncRecordingToVault(rec, { promptSignIn = true } = {}) {
        const drive = getDrive();
        if (!drive) {
            throw new Error('Vault sync module is not ready.');
        }
        if (!drive.isSignedIn()) {
            if (!promptSignIn || typeof drive.signIn !== 'function') {
                throw new Error('Not signed in to Family Manual Vault.');
            }
            showToast('Signing in to Family Manual Vault…', 4000);
            await drive.signIn('consent');
        }
        showToast('Uploading to Family Manual Vault…', 7000);
        const uploadedRec = await drive.uploadRecordingMedia(rec, { requireAuth: true });
        if (uploadedRec) {
            store.updateRecording(rec.id, {
                driveFolderId: uploadedRec.driveFolderId || rec.driveFolderId || null,
                driveMediaFileId: uploadedRec.driveMediaFileId || rec.driveMediaFileId || null,
                drivePhotoFileId: uploadedRec.drivePhotoFileId || rec.drivePhotoFileId || null,
                driveTranscriptFileId: uploadedRec.driveTranscriptFileId || rec.driveTranscriptFileId || null
            });
        }
        const pushedIndex = await drive.pushIndex();
        const syncedRec = (pushedIndex && Array.isArray(pushedIndex.recordings)
            ? pushedIndex.recordings.find(r => r.id === rec.id)
            : null) || uploadedRec || rec;

        const updated = store.updateRecording(rec.id, {
            driveFolderId: syncedRec.driveFolderId || rec.driveFolderId || null,
            driveMediaFileId: syncedRec.driveMediaFileId || rec.driveMediaFileId || null,
            drivePhotoFileId: syncedRec.drivePhotoFileId || rec.drivePhotoFileId || null,
            driveTranscriptFileId: syncedRec.driveTranscriptFileId || rec.driveTranscriptFileId || null,
            vaultSynced: true
        });
        return updated || syncedRec;
    }

    function buildPersonCell(person, isSelected) {
        const cell = document.createElement('div');
        cell.className = 'person-cell' + (isSelected ? ' is-selected' : '');
        cell.dataset.personId = person.id;

        const avatar = document.createElement('div');
        avatar.className = 'person-avatar';
        avatar.style.background = person.color;
        if (isLightOnColor(person.color)) avatar.classList.add('is-light');
        avatar.textContent = getInitial(person.name);
        cell.appendChild(avatar);

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'person-edit-btn';
        editBtn.setAttribute('aria-label', `Edit ${person.name}`);
        editBtn.innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>';
        cell.appendChild(editBtn);

        const nameEl = document.createElement('div');
        nameEl.className = 'person-name';
        nameEl.textContent = person.name;
        cell.appendChild(nameEl);

        return cell;
    }

    function buildAddPersonCell() {
        const cell = document.createElement('div');
        cell.className = 'person-cell person-add';
        cell.dataset.action = 'add-person';

        const avatar = document.createElement('div');
        avatar.className = 'person-avatar';
        avatar.textContent = '+';
        cell.appendChild(avatar);

        const name = document.createElement('div');
        name.className = 'person-name';
        name.textContent = 'Add';
        cell.appendChild(name);

        return cell;
    }

    function renderPeople(people) {
        peopleRow.innerHTML = '';
        people.forEach(p => {
            peopleRow.appendChild(buildPersonCell(p, p.id === _selectedPersonFilter));
        });
        peopleRow.appendChild(buildAddPersonCell());
    }

    function buildRecordingItem(rec, person, category) {
        const item = document.createElement('article');
        item.className = 'recording-item';
        item.dataset.recId = rec.id;
        if (rec.photoBlobId) item.classList.add('has-photo');

        const avatar = document.createElement('div');
        avatar.className = 'recording-avatar';
        if (person) {
            avatar.style.background = person.color;
            if (isLightOnColor(person.color)) avatar.style.color = 'var(--c-paper)';
            avatar.textContent = getInitial(person.name);
        } else {
            avatar.style.background = 'var(--c-paper-2)';
            avatar.textContent = '?';
        }
        item.appendChild(avatar);

        if (rec.photoBlobId) {
            const thumb = document.createElement('div');
            thumb.className = 'recording-thumb';
            const thumbImg = document.createElement('img');
            thumbImg.alt = '';
            thumbImg.loading = 'lazy';
            thumb.appendChild(thumbImg);
            item.appendChild(thumb);
            archive.getBlob(rec.photoBlobId).then(record => {
                if (record && record.blob && item.isConnected) {
                    const url = URL.createObjectURL(record.blob);
                    _thumbBlobUrls.push(url);
                    thumbImg.src = url;
                }
            }).catch(err => console.warn('Photo load failed:', err));
        }

        const middle = document.createElement('div');

        if (category) {
            const pill = document.createElement('div');
            pill.className = 'recording-cat-pill';
            pill.style.background = category.color;
            if (isLightOnColor(category.color)) pill.style.color = 'var(--c-paper)';
            pill.textContent = rec.game && rec.game.deckName ? `Reel Rolls · ${rec.game.deckName}` : category.name;
            middle.appendChild(pill);
        }

        const title = document.createElement('h3');
        title.className = 'recording-title';
        title.textContent = rec.title || '(untitled)';
        middle.appendChild(title);

        const meta = document.createElement('p');
        meta.className = 'recording-meta';
        const parts = [
            person ? `from ${person.name}` : null,
            formatDuration(rec.durationMs),
            rec.mode === 'video' ? 'audio + video' : 'audio',
            rec.vaultSynced ? 'vault synced' : 'local only',
            formatDate(rec.createdAt)
        ].filter(Boolean);
        meta.textContent = parts.join(' · ');
        middle.appendChild(meta);

        item.appendChild(middle);

        const arrow = document.createElement('div');
        arrow.className = 'recording-arrow';
        arrow.textContent = '▸';
        arrow.setAttribute('aria-hidden', 'true');
        item.appendChild(arrow);

        return item;
    }

    let _viewMode = window.localStorage.getItem('storypot-dark.viewMode.v1') || 'list';

    function buildRecordingTile(rec, person, category) {
        const tile = document.createElement('article');
        tile.className = 'recording-tile';
        tile.dataset.recId = rec.id;
        if (rec.photoBlobId) tile.classList.add('has-photo');

        if (rec.photoBlobId) {
            const photoWrap = document.createElement('div');
            photoWrap.className = 'recording-tile-photo';
            const img = document.createElement('img');
            img.alt = '';
            img.loading = 'lazy';
            photoWrap.appendChild(img);
            tile.appendChild(photoWrap);
            archive.getBlob(rec.photoBlobId).then(record => {
                if (record && record.blob && tile.isConnected) {
                    const url = URL.createObjectURL(record.blob);
                    _thumbBlobUrls.push(url);
                    img.src = url;
                }
            }).catch(err => console.warn('Photo load failed:', err));
        } else {
            const placeholder = document.createElement('div');
            placeholder.className = 'recording-tile-placeholder';
            if (category) placeholder.style.background = category.color;
            placeholder.textContent = (category && category.name) ? category.name.charAt(0) : '·';
            tile.appendChild(placeholder);
        }

        const caption = document.createElement('div');
        caption.className = 'recording-tile-caption';
        const title = document.createElement('h3');
        title.className = 'recording-tile-title';
        title.textContent = rec.title || '(untitled)';
        caption.appendChild(title);
        if (person) {
            const sub = document.createElement('p');
            sub.className = 'recording-tile-sub';
            sub.textContent = person.name;
            caption.appendChild(sub);
        }
        tile.appendChild(caption);

        return tile;
    }

    function renderRecordings(state) {
        _revokeThumbBlobUrls();

        const filtered = searchIndex.search(
            state.recordings,
            state.people,
            state.categories,
            _searchQuery,
            _selectedCategoryFilter
        );

        const finalList = _selectedPersonFilter
            ? filtered.filter(r => r.personId === _selectedPersonFilter)
            : filtered;

        recordingsList.innerHTML = '';
        recordingsList.classList.toggle('view-grid', _viewMode === 'grid');
        recordingsList.classList.toggle('view-list', _viewMode !== 'grid');

        finalList.forEach(rec => {
            const person = state.people.find(p => p.id === rec.personId);
            const category = state.categories.find(c => c.id === rec.categoryId);
            const item = _viewMode === 'grid'
                ? buildRecordingTile(rec, person, category)
                : buildRecordingItem(rec, person, category);
            recordingsList.appendChild(item);
        });

        recordingsCount.textContent = finalList.length > 0 ? `${finalList.length} total` : '';
        emptyState.hidden = state.recordings.length > 0;
    }

    function renderCategoryFilters(categories) {
        const filterRow = document.querySelector('.filter-section .filter-row');
        if (!filterRow) return;

        Array.from(filterRow.querySelectorAll('.filter-btn[data-cat]')).forEach(btn => {
            if (btn.dataset.cat !== 'all') btn.remove();
        });

        const newBtn = $('addCategoryBtn');
        categories.forEach(c => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'filter-btn';
            btn.dataset.cat = c.id;
            btn.textContent = c.name;
            if (_selectedCategoryFilter === c.id) {
                btn.classList.add('is-active');
                btn.style.background = c.color;
                btn.style.color = isLightOnColor(c.color) ? 'var(--c-paper)' : 'var(--c-ink)';
            }
            filterRow.insertBefore(btn, newBtn);
        });
    }

    function render(state) {
        renderPeople(state.people);
        renderCategoryFilters(state.categories);
        renderRecordings(state);
    }

    async function updateStorageMeter() {
        const { usage, quota } = await archive.getStorageEstimate();
        const section = $('storageSection');
        if (!section) return;
        if (usage > 0) {
            section.hidden = false;
            $('storageValue').textContent = formatBytes(usage);
            const pct = quota > 0 ? Math.min(100, (usage / quota) * 100) : 0;
            $('storageFill').style.width = pct + '%';
        }
    }

    let _didInitialStoreEmit = false;
    store.onChange(state => {
        render(state);
        updateStorageMeter();
        if (!_didInitialStoreEmit) {
            _didInitialStoreEmit = true;
            return;
        }
        const drive = window.FamilyManualDrive;
        if (drive && typeof drive.isSignedIn === 'function' && drive.isSignedIn() && typeof drive.schedulePushIndex === 'function') {
            drive.schedulePushIndex();
        }
    });

    window.addEventListener('family-manual:vault-synced', () => {
        store.reloadFromStorage();
        if (_currentDetailRecId) {
            const rec = store.getRecordingById(_currentDetailRecId);
            if (rec) {
                updateDetailAttribution(rec);
                $('flipTranscript').textContent = rec.transcript || '(NO TRANSCRIPT YET. TAP EDIT TO ADD ONE.)';
            }
        }
    });

    window.addEventListener('pagehide', _revokeThumbBlobUrls);

    /* ===== Search + filter handlers ===== */

    searchInput.addEventListener('input', (e) => {
        _searchQuery = e.target.value || '';
        searchClear.hidden = _searchQuery.length === 0;
        render({ people: store.getPeople(), categories: store.getCategories(), recordings: store.getRecordings() });
    });

    searchClear.addEventListener('click', () => {
        searchInput.value = '';
        _searchQuery = '';
        searchClear.hidden = true;
        searchInput.focus();
        render({ people: store.getPeople(), categories: store.getCategories(), recordings: store.getRecordings() });
    });

    function _setViewMode(mode) {
        _viewMode = (mode === 'grid') ? 'grid' : 'list';
        try { window.localStorage.setItem('storypot-dark.viewMode.v1', _viewMode); } catch {}
        const listBtn = $('viewListBtn');
        const gridBtn = $('viewGridBtn');
        if (listBtn) {
            listBtn.classList.toggle('is-active', _viewMode === 'list');
            listBtn.setAttribute('aria-pressed', _viewMode === 'list' ? 'true' : 'false');
        }
        if (gridBtn) {
            gridBtn.classList.toggle('is-active', _viewMode === 'grid');
            gridBtn.setAttribute('aria-pressed', _viewMode === 'grid' ? 'true' : 'false');
        }
        render({ people: store.getPeople(), categories: store.getCategories(), recordings: store.getRecordings() });
    }

    if ($('viewListBtn')) $('viewListBtn').addEventListener('click', () => _setViewMode('list'));
    if ($('viewGridBtn')) $('viewGridBtn').addEventListener('click', () => _setViewMode('grid'));
    _setViewMode(_viewMode);

    document.querySelector('.filter-section').addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-btn[data-cat]');
        if (!btn) return;
        _selectedCategoryFilter = btn.dataset.cat;
        document.querySelectorAll('.filter-section .filter-btn').forEach(b => {
            b.classList.toggle('is-active', b === btn);
        });
        render({ people: store.getPeople(), categories: store.getCategories(), recordings: store.getRecordings() });
    });

    peopleRow.addEventListener('click', (e) => {
        const editBtn = e.target.closest('.person-edit-btn');
        if (editBtn) {
            e.stopPropagation();
            const cell = editBtn.closest('.person-cell');
            if (cell && cell.dataset.personId) openEditPersonModal(cell.dataset.personId);
            return;
        }
        const addCell = e.target.closest('[data-action="add-person"]');
        if (addCell) {
            openPersonModal();
            return;
        }
        const cell = e.target.closest('.person-cell[data-person-id]');
        if (!cell) return;
        const pid = cell.dataset.personId;
        _selectedPersonFilter = (_selectedPersonFilter === pid) ? null : pid;
        render({ people: store.getPeople(), categories: store.getCategories(), recordings: store.getRecordings() });
    });

    recordingsList.addEventListener('click', (e) => {
        const item = e.target.closest('.recording-item[data-rec-id], .recording-tile[data-rec-id]');
        if (!item) return;
        openDetailModal(item.dataset.recId);
    });

    /* ===== Person modal (add & edit) ===== */

    function findDuplicate(name, items) {
        const needle = String(name || '').trim().toLowerCase();
        if (!needle) return null;
        return items.find(item => String(item.name || '').trim().toLowerCase() === needle) || null;
    }

    function resetPersonModalState() {
        _editingPersonId = null;
        $('personModalTitle').textContent = modeLabel('addPersonTitle');
        $('personDeleteBtn').hidden = true;
        personNameHint.hidden = true;
    }

    function openPersonModal() {
        resetPersonModalState();
        personForm.reset();
        Array.from(swatchRow.querySelectorAll('.swatch')).forEach((s, i) => {
            s.classList.toggle('is-active', i === 0);
        });
        personModal.hidden = false;
        $('personName').focus();
    }

    function openEditPersonModal(personId) {
        const person = store.getPersonById(personId);
        if (!person) return;
        _editingPersonId = personId;
        $('personModalTitle').textContent = modeLabel('editPersonTitle');
        $('personName').value = person.name || '';
        $('personRelation').value = person.relation || '';
        Array.from(swatchRow.querySelectorAll('.swatch')).forEach(s => {
            s.classList.toggle('is-active', s.dataset.color === person.color);
        });
        if (!swatchRow.querySelector('.swatch.is-active') && swatchRow.querySelector('.swatch')) {
            swatchRow.querySelector('.swatch').classList.add('is-active');
        }
        $('personDeleteBtn').hidden = false;
        personNameHint.hidden = true;
        personModal.hidden = false;
        $('personName').focus();
    }

    function closePersonModal() {
        personModal.hidden = true;
        resetPersonModalState();
    }

    swatchRow.addEventListener('click', (e) => {
        const sw = e.target.closest('.swatch');
        if (!sw) return;
        Array.from(swatchRow.querySelectorAll('.swatch')).forEach(s => s.classList.remove('is-active'));
        sw.classList.add('is-active');
    });

    $('personName').addEventListener('input', (e) => {
        const dup = store.getPeople().find(p =>
            p.id !== _editingPersonId &&
            String(p.name || '').trim().toLowerCase() === String(e.target.value || '').trim().toLowerCase()
        );
        personNameHint.hidden = !dup;
    });

    personForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = $('personName').value.trim();
        const relation = $('personRelation').value.trim();
        const colorBtn = swatchRow.querySelector('.swatch.is-active');
        const color = colorBtn ? colorBtn.dataset.color : '#7C8FFF';
        if (!name) {
            $('personName').focus();
            return;
        }

        if (_editingPersonId) {
            const dup = store.getPeople().find(p =>
                p.id !== _editingPersonId &&
                String(p.name || '').trim().toLowerCase() === name.toLowerCase()
            );
            if (dup) {
                personNameHint.hidden = false;
                $('personName').focus();
                return;
            }
            store.updatePerson(_editingPersonId, { name, relation, color });
            closePersonModal();
            showToast('Person updated.');
            return;
        }

        const existing = findDuplicate(name, store.getPeople());
        if (existing) {
            _duplicateContext = { type: 'person', existing };
            showDuplicateModal(`"${name.toUpperCase()}" ALREADY EXISTS.`, 'USE THE ONE YOU ALREADY HAVE?');
            return;
        }
        store.addPerson({ name, relation, color });
        closePersonModal();
        showToast('Person added.');
    });

    $('personDeleteBtn').addEventListener('click', () => {
        if (!_editingPersonId) return;
        const person = store.getPersonById(_editingPersonId);
        if (!person) return;
        const recCount = store.getRecordings().filter(r => r.personId === _editingPersonId).length;
        const msg = recCount > 0
            ? `Delete ${person.name}? Their ${recCount} recording${recCount === 1 ? '' : 's'} will stay but show as "unknown."`
            : `Delete ${person.name}?`;
        if (!confirm(msg)) return;
        store.removePerson(_editingPersonId);
        closePersonModal();
        showToast('Person deleted.');
    });

    $('personCloseBtn').addEventListener('click', closePersonModal);
    $('personCancelBtn').addEventListener('click', closePersonModal);
    $('addPersonBtn').addEventListener('click', openPersonModal);

    /* ===== Category modal ===== */

    function openCategoryModal() {
        categoryForm.reset();
        categoryNameHint.hidden = true;
        Array.from(catSwatchRow.querySelectorAll('.swatch')).forEach((s, i) => {
            s.classList.toggle('is-active', i === 0);
        });
        categoryModal.hidden = false;
        $('categoryName').focus();
    }
    function closeCategoryModal() {
        categoryModal.hidden = true;
        categoryNameHint.hidden = true;
    }

    $('addCategoryBtn').addEventListener('click', openCategoryModal);
    $('categoryCloseBtn').addEventListener('click', closeCategoryModal);
    $('categoryCancelBtn').addEventListener('click', closeCategoryModal);

    catSwatchRow.addEventListener('click', (e) => {
        const sw = e.target.closest('.swatch');
        if (!sw) return;
        Array.from(catSwatchRow.querySelectorAll('.swatch')).forEach(s => s.classList.remove('is-active'));
        sw.classList.add('is-active');
    });

    $('categoryName').addEventListener('input', (e) => {
        categoryNameHint.hidden = !findDuplicate(e.target.value, store.getCategories());
    });

    categoryForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = $('categoryName').value.trim();
        const colorBtn = catSwatchRow.querySelector('.swatch.is-active');
        const color = colorBtn ? colorBtn.dataset.color : '#7C8FFF';
        if (!name) return;
        const existing = findDuplicate(name, store.getCategories());
        if (existing) {
            _duplicateContext = { type: 'category', existing };
            showDuplicateModal(`"${name.toUpperCase()}" ALREADY EXISTS.`, 'USE THE ONE YOU ALREADY HAVE?');
            return;
        }
        store.addCategory({ name, color });
        closeCategoryModal();
        showToast('Category added.');
    });

    /* ===== Duplicate modal ===== */

    function showDuplicateModal(message, sub) {
        duplicateModalMessage.textContent = message;
        duplicateModalSub.textContent = sub;
        duplicateModal.hidden = false;
    }
    function closeDuplicateModal() {
        duplicateModal.hidden = true;
        _duplicateContext = null;
    }

    $('duplicateCancelBtn').addEventListener('click', closeDuplicateModal);
    $('duplicateUseExistingBtn').addEventListener('click', () => {
        if (!_duplicateContext) return closeDuplicateModal();
        const { type, existing } = _duplicateContext;
        if (type === 'category') {
            _selectedCategoryFilter = existing.id;
            document.querySelectorAll('.filter-section .filter-btn').forEach(b => {
                b.classList.toggle('is-active', b.dataset.cat === existing.id);
            });
            render({ people: store.getPeople(), categories: store.getCategories(), recordings: store.getRecordings() });
            closeDuplicateModal();
            closeCategoryModal();
            showToast(`USING EXISTING "${existing.name}"`);
        } else if (type === 'person') {
            const inRecordingFlow = !recModal.hidden && !recSetup.hidden;
            if (inRecordingFlow) {
                _recPersonId = existing.id;
                recPeopleRow.querySelectorAll('.person-cell').forEach(c => {
                    c.classList.toggle('is-selected', c.dataset.personId === existing.id);
                });
            } else {
                _selectedPersonFilter = existing.id;
                render({ people: store.getPeople(), categories: store.getCategories(), recordings: store.getRecordings() });
            }
            closeDuplicateModal();
            closePersonModal();
            showToast(`USING EXISTING "${existing.name.toUpperCase()}"`);
        }
    });
    duplicateModal.addEventListener('click', (e) => {
        if (e.target === duplicateModal) closeDuplicateModal();
    });

    /* ===== FAB & tooltip ===== */

    fabBtn.addEventListener('click', () => openRecordingSetup());
    try {
        if (!sessionStorage.getItem('sp_fab_tooltip_seen')) {
            setTimeout(() => {
                fabBtn.classList.add('fab-show-tooltip');
                setTimeout(() => fabBtn.classList.remove('fab-show-tooltip'), 3500);
            }, 900);
            sessionStorage.setItem('sp_fab_tooltip_seen', '1');
        }
    } catch {}
    fabBtn.addEventListener('touchstart', () => {
        fabBtn.classList.add('fab-show-tooltip');
        setTimeout(() => fabBtn.classList.remove('fab-show-tooltip'), 1500);
    }, { passive: true });

    /* ===== Photo helpers & camera ===== */

    async function _resizeImageBlob(blob, maxEdge = 1200) {
        return new Promise((resolve, reject) => {
            const url = URL.createObjectURL(blob);
            const img = new Image();
            img.onload = () => {
                let w = img.naturalWidth || img.width;
                let h = img.naturalHeight || img.height;
                if (w > maxEdge || h > maxEdge) {
                    if (w > h) { h = Math.round(h * maxEdge / w); w = maxEdge; }
                    else { w = Math.round(w * maxEdge / h); h = maxEdge; }
                }
                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, w, h);
                URL.revokeObjectURL(url);
                canvas.toBlob((outBlob) => {
                    if (outBlob) resolve(outBlob);
                    else reject(new Error('Failed to encode photo'));
                }, 'image/jpeg', 0.85);
            };
            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error('Could not load image'));
            };
            img.src = url;
        });
    }

    function _showPhotoPreview(blob) {
        if (_replaceModeActive) {
            _replaceModeActive = false;
            _saveReplacementPhoto(blob);
            return;
        }
        _recPhotoBlob = blob;
        const preview = $('recPhotoPreview');
        const img = $('recPhotoPreviewImg');
        if (!preview || !img) return;
        if (img.src && img.src.startsWith('blob:')) URL.revokeObjectURL(img.src);
        img.src = URL.createObjectURL(blob);
        preview.hidden = false;
    }

    function _closeCameraModal() {
        $('cameraModal').hidden = true;
        if (_cameraStream) {
            _cameraStream.getTracks().forEach(t => t.stop());
            _cameraStream = null;
        }
        $('cameraVideo').srcObject = null;
        _replaceModeActive = false;
    }

    $('recPhotoClearBtn').addEventListener('click', () => {
        _recPhotoBlob = null;
        const img = $('recPhotoPreviewImg');
        if (img && img.src && img.src.startsWith('blob:')) URL.revokeObjectURL(img.src);
        if (img) img.src = '';
        $('recPhotoPreview').hidden = true;
        $('recPhotoFile').value = '';
    });

    $('recPhotoUploadBtn').addEventListener('click', () => $('recPhotoFile').click());
    $('recPhotoFile').addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
            const blob = await _resizeImageBlob(file, 1200);
            _showPhotoPreview(blob);
        } catch (err) {
            console.error('Photo processing failed:', err);
            showToast('Could not load that photo.');
        }
    });

    $('recPhotoTakeBtn').addEventListener('click', async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            showToast('Camera not supported here.');
            return;
        }
        try {
            const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
            _cameraStream = await navigator.mediaDevices.getUserMedia({
                video: isMobile
                    ? { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }
                    : { width: { ideal: 1280 }, height: { ideal: 720 } },
                audio: false
            });
            $('cameraVideo').srcObject = _cameraStream;
            $('cameraModal').hidden = false;
        } catch (err) {
            console.error('Camera access failed:', err);
            showToast(err && err.name === 'NotAllowedError' ? 'Camera access denied.' : 'Could not open camera.');
        }
    });

    $('cameraSnapBtn').addEventListener('click', () => {
        const video = $('cameraVideo');
        const canvas = $('cameraCanvas');
        if (!video.videoWidth || !video.videoHeight) {
            showToast('Camera not ready yet. Try again.');
            return;
        }
        const MAX = 1200;
        let w = video.videoWidth, h = video.videoHeight;
        if (w > MAX || h > MAX) {
            if (w > h) { h = Math.round(h * MAX / w); w = MAX; }
            else { w = Math.round(w * MAX / h); h = MAX; }
        }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(video, 0, 0, w, h);
        canvas.toBlob((blob) => {
            if (!blob || blob.size === 0) {
                showToast('Photo was empty.');
                return;
            }
            _showPhotoPreview(blob);
            _closeCameraModal();
            showToast('Photo captured.');
        }, 'image/jpeg', 0.85);
    });

    $('cameraCloseBtn').addEventListener('click', _closeCameraModal);
    $('cameraCancelBtn').addEventListener('click', _closeCameraModal);

    /* ===== Recording flow ===== */

    function openRecordingSetup() {
        _recPersonId = null;
        _recCategoryId = _recGameMeta && store.getCategoryById('story') ? 'story' : 'recipe';
        _recMode = 'audio';
        _recTranscribeOn = transcriber.isSupported();
        _recPhotoBlob = null;
        recTitle.value = _recGameMeta && _recGameMeta.prompt ? _recGameMeta.prompt : '';
        recTimer.textContent = '00:00';
        $('recPauseBtn').textContent = '⏸';
        $('recPauseBtn').setAttribute('aria-label', 'Pause');

        const photoPreview = $('recPhotoPreview');
        const photoPreviewImg = $('recPhotoPreviewImg');
        if (photoPreview) photoPreview.hidden = true;
        if (photoPreviewImg) {
            if (photoPreviewImg.src && photoPreviewImg.src.startsWith('blob:')) URL.revokeObjectURL(photoPreviewImg.src);
            photoPreviewImg.src = '';
        }
        const photoFile = $('recPhotoFile');
        if (photoFile) photoFile.value = '';

        const langSelect = $('recLanguage');
        if (langSelect) {
            langSelect.innerHTML = '';
            const browserLang = (navigator.language || 'en-US').toLowerCase();
            let defaultCode = 'en-US';
            LANGUAGE_GROUPS.forEach(group => {
                const og = document.createElement('optgroup');
                og.label = group.group;
                group.items.forEach(lang => {
                    const opt = document.createElement('option');
                    opt.value = lang.code;
                    opt.textContent = lang.label;
                    og.appendChild(opt);
                    if (lang.code.toLowerCase() === browserLang) defaultCode = lang.code;
                    else if (defaultCode === 'en-US' && lang.code.toLowerCase().startsWith(browserLang.split('-')[0] + '-')) {
                        defaultCode = lang.code;
                    }
                });
                langSelect.appendChild(og);
            });
            langSelect.value = defaultCode;
        }

        recSetup.hidden = false;
        recActive.hidden = true;

        recPeopleRow.innerHTML = '';
        const people = store.getPeople();
        if (people.length === 0) {
            const hint = document.createElement('p');
            hint.className = 'modal-helper';
            hint.textContent = 'No people yet. Add one from the home screen first.';
            recPeopleRow.appendChild(hint);
        } else {
            people.forEach(p => {
                const cell = buildPersonCell(p, false);
                cell.addEventListener('click', () => {
                    _recPersonId = p.id;
                    recPeopleRow.querySelectorAll('.person-cell').forEach(c => c.classList.remove('is-selected'));
                    cell.classList.add('is-selected');
                });
                recPeopleRow.appendChild(cell);
            });
        }

        recCategoryRow.innerHTML = '';
        store.getCategories().forEach(cat => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'filter-btn' + (cat.id === _recCategoryId ? ' is-active' : '');
            btn.dataset.cat = cat.id;
            btn.textContent = cat.name;
            if (cat.id === _recCategoryId) {
                btn.style.background = cat.color;
                btn.style.color = isLightOnColor(cat.color) ? 'var(--c-paper)' : 'var(--c-ink)';
            }
            btn.addEventListener('click', () => {
                _recCategoryId = cat.id;
                recCategoryRow.querySelectorAll('.filter-btn').forEach(b => {
                    b.classList.remove('is-active');
                    b.style.background = '';
                    b.style.color = '';
                });
                btn.classList.add('is-active');
                btn.style.background = cat.color;
                btn.style.color = isLightOnColor(cat.color) ? 'var(--c-paper)' : 'var(--c-ink)';
            });
            recCategoryRow.appendChild(btn);
        });

        document.querySelectorAll('.mode-btn').forEach(b => b.classList.toggle('is-active', b.dataset.mode === 'audio'));

        if (!transcriber.isSupported()) {
            transcribeToggle.classList.remove('is-active');
            transcribeToggle.setAttribute('aria-pressed', 'false');
            transcribeToggle.disabled = true;
            transcribeToggle.querySelector('.transcribe-label').textContent = 'Transcription not supported';
        } else {
            transcribeToggle.classList.add('is-active');
            transcribeToggle.setAttribute('aria-pressed', 'true');
            transcribeToggle.disabled = false;
            transcribeToggle.querySelector('.transcribe-label').textContent = 'Auto-transcribe to text';
        }

        recModal.hidden = false;
    }

    function closeRecordingFlow() {
        transcriber.stop();
        recorder.cancel();
        if (_recTimerHandle) {
            clearInterval(_recTimerHandle);
            _recTimerHandle = null;
        }
        recModal.hidden = true;
        recVideo.srcObject = null;
        recTranscript.textContent = '';
        _recGameMeta = null;
    }

    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            _recMode = btn.dataset.mode;
            document.querySelectorAll('.mode-btn').forEach(b => b.classList.toggle('is-active', b === btn));
        });
    });

    transcribeToggle.addEventListener('click', () => {
        if (transcribeToggle.disabled) return;
        const isOn = transcribeToggle.classList.toggle('is-active');
        transcribeToggle.setAttribute('aria-pressed', isOn ? 'true' : 'false');
        _recTranscribeOn = isOn;
    });

    $('recSetupCloseBtn').addEventListener('click', closeRecordingFlow);
    $('recSetupCancelBtn').addEventListener('click', closeRecordingFlow);

    $('recSetupGoBtn').addEventListener('click', async () => {
        if (!_recPersonId) {
            showToast('Pick someone first.');
            return;
        }
        if (!recTitle.value.trim()) {
            showToast('Give it a title.');
            recTitle.focus();
            return;
        }

        if (_recTranscribeOn && !store.getMeta().hasSeenTranscribeNote && transcribeDisclosureModal) {
            transcribeDisclosureModal.hidden = false;
            return;
        }

        try {
            await beginActiveRecording();
        } catch (err) {
            console.error('[storypot] beginActiveRecording failed:', err);
            showToast('Could not start recording: ' + (err.message || 'unknown error'), 4000);
        }
    });

    async function beginActiveRecording() {
        recSetup.hidden = true;
        recActive.hidden = false;

        const person = store.getPersonById(_recPersonId);
        $('recActivePerson').textContent = person ? person.name : '?';
        $('recActiveTitle').textContent = recTitle.value.trim();
        recVideoWrap.hidden = _recMode !== 'video';

        recWave.innerHTML = '';
        _recWaveBars = [];
        for (let i = 0; i < 28; i++) {
            const bar = document.createElement('div');
            bar.className = 'rec-wave-bar';
            bar.style.height = '4px';
            recWave.appendChild(bar);
            _recWaveBars.push(bar);
        }

        if (_recTranscribeOn && transcriber.isSupported()) {
            recTranscriptWrap.hidden = false;
            recTranscript.textContent = '';
        } else {
            recTranscriptWrap.hidden = true;
        }

        try {
            await recorder.start({
                mode: _recMode,
                videoEl: _recMode === 'video' ? recVideo : null,
                onWave: (amplitude) => {
                    for (let i = _recWaveBars.length - 1; i > 0; i--) {
                        _recWaveBars[i].style.height = _recWaveBars[i - 1].style.height;
                    }
                    const h = Math.max(4, Math.min(56, amplitude * 70 + Math.random() * 10));
                    _recWaveBars[0].style.height = h.toFixed(0) + 'px';
                }
            });

            if (_recTranscribeOn && transcriber.isSupported()) {
                try {
                    const langSelectEl = $('recLanguage');
                    transcriber.start((text) => {
                        recTranscript.textContent = text;
                        recTranscript.scrollTop = recTranscript.scrollHeight;
                    }, langSelectEl ? langSelectEl.value : null);
                } catch (e) {
                    console.warn('Transcription start failed:', e);
                }
            }

            _recTimerHandle = setInterval(() => {
                recTimer.textContent = formatTime(recorder.getElapsedMs());
            }, 250);
        } catch (err) {
            console.error('Recording start failed:', err);
            let msg = 'COULD NOT START RECORDING';
            if (err && err.name === 'NotAllowedError') msg = 'PERMISSION DENIED. ALLOW MIC ACCESS.';
            else if (err && err.name === 'NotFoundError') msg = 'NO MICROPHONE FOUND';
            else if (err && err.message && err.message.toLowerCase().includes('not supported')) {
                msg = 'RECORDING NOT SUPPORTED IN THIS BROWSER';
            }
            showToast(msg, 4000);
            closeRecordingFlow();
        }
    }

    const stopBtn = $('recStopBtn');
    stopBtn.addEventListener('click', async () => {
        if (recorder.getState() === 'idle' || stopBtn.disabled) return;
        stopBtn.disabled = true;

        let savedRec = null;
        try {
            const transcript = _recTranscribeOn ? transcriber.stop() : '';
            const { blob, mimeType, durationMs } = await recorder.stop();
            if (_recTimerHandle) {
                clearInterval(_recTimerHandle);
                _recTimerHandle = null;
            }

            const blobId = await archive.saveBlob(blob, mimeType, durationMs);
            let photoBlobId = null;
            if (_recPhotoBlob) {
                try {
                    photoBlobId = await archive.saveBlob(_recPhotoBlob, 'image/jpeg', 0);
                } catch (photoErr) {
                    console.warn('[storypot] Photo save failed (continuing without photo):', photoErr);
                }
            }

            savedRec = store.addRecording({
                personId: _recPersonId,
                categoryId: _recCategoryId,
                title: recTitle.value.trim(),
                mode: _recMode,
                blobId,
                mimeType,
                durationMs,
                transcript,
                photoBlobId,
                game: _recGameMeta ? {
                    deckId: _recGameMeta.deckId,
                    deckName: _recGameMeta.deckName,
                    roll: _recGameMeta.roll
                } : null,
                vaultSynced: false
            });

            await syncRecordingToVault(savedRec, { promptSignIn: true });

            _recGameMeta = null;
            recModal.hidden = true;
            recVideo.srcObject = null;
            recTranscript.textContent = '';
            showToast('Saved & uploaded to Family Manual Vault.');
        } catch (err) {
            console.error('[storypot] Recording save/Vault sync failed:', err);
            _recGameMeta = null;
            recModal.hidden = true;
            recVideo.srcObject = null;
            recTranscript.textContent = '';
            if (savedRec) {
                showToast(`Saved locally; Vault sync failed (${err.message || err}). Open entry to retry.`, 6500);
            } else {
                showToast(`Could not save recording: ${err.message || err}`, 5000);
            }
        } finally {
            stopBtn.disabled = false;
        }
    });

    $('recPauseBtn').addEventListener('click', () => {
        const state = recorder.getState();
        if (state === 'recording') {
            recorder.pause();
            $('recPauseBtn').textContent = '▶';
            $('recPauseBtn').setAttribute('aria-label', 'Resume');
        } else if (state === 'paused') {
            recorder.resume();
            $('recPauseBtn').textContent = '⏸';
            $('recPauseBtn').setAttribute('aria-label', 'Pause');
        }
    });

    $('recActiveCancelBtn').addEventListener('click', () => {
        if (confirm('STOP WITHOUT SAVING?')) closeRecordingFlow();
    });

    $('transcribeDisclosureOkBtn').addEventListener('click', async () => {
        store.setMeta({ hasSeenTranscribeNote: true });
        transcribeDisclosureModal.hidden = true;
        await beginActiveRecording();
    });
    $('transcribeDisclosureSkipBtn').addEventListener('click', async () => {
        _recTranscribeOn = false;
        transcribeToggle.classList.remove('is-active');
        transcribeToggle.setAttribute('aria-pressed', 'false');
        store.setMeta({ hasSeenTranscribeNote: true });
        transcribeDisclosureModal.hidden = true;
        await beginActiveRecording();
    });

    /* ===== Detail, edit, delete, photo replacement ===== */

    async function openDetailModal(recId) {
        const rec = store.getRecordingById(recId);
        if (!rec) return;
        _currentDetailRecId = recId;

        const person = store.getPersonById(rec.personId);
        const category = store.getCategoryById(rec.categoryId);

        const pill = $('flipCatPill');
        pill.textContent = rec.game && rec.game.deckName
            ? `Reel Rolls · ${rec.game.deckName}`
            : (category ? category.name : 'RECORDING');
        if (category) {
            pill.style.background = category.color;
            pill.style.color = isLightOnColor(category.color) ? 'var(--c-paper)' : 'var(--c-ink)';
        }
        $('flipTitle').textContent = rec.title || '(untitled)';
        updateDetailAttribution(rec);
        $('flipDuration').textContent = formatDuration(rec.durationMs);
        $('flipMode').textContent = rec.mode === 'video' ? 'audio + video' : 'audio';

        const detailPhoto = $('detailPhoto');
        if (detailPhoto) {
            if (detailPhoto.src && detailPhoto.src.startsWith('blob:')) URL.revokeObjectURL(detailPhoto.src);
            if (rec.photoBlobId) {
                try {
                    const photoRecord = await archive.getBlob(rec.photoBlobId);
                    if (photoRecord && photoRecord.blob) {
                        detailPhoto.src = URL.createObjectURL(photoRecord.blob);
                        detailPhoto.hidden = false;
                    } else {
                        detailPhoto.hidden = true;
                    }
                } catch {
                    detailPhoto.hidden = true;
                }
            } else {
                detailPhoto.hidden = true;
                detailPhoto.src = '';
            }
        }

        try {
            if (_currentBlobUrl) {
                URL.revokeObjectURL(_currentBlobUrl);
                _currentBlobUrl = null;
            }
            const blobRecord = await archive.getBlob(rec.blobId);
            const audio = $('flipAudio');
            const video = $('flipVideo');
            audio.hidden = true;
            video.hidden = true;
            audio.src = '';
            video.src = '';
            if (blobRecord && blobRecord.blob) {
                _currentBlobUrl = URL.createObjectURL(blobRecord.blob);
                if (rec.mode === 'video') {
                    video.src = _currentBlobUrl;
                    video.hidden = false;
                } else {
                    audio.src = _currentBlobUrl;
                    audio.hidden = false;
                }
            }
        } catch (err) {
            console.warn('Failed to load blob:', err);
        }

        $('flipTranscript').textContent = rec.transcript || '(NO TRANSCRIPT YET. TAP EDIT TO ADD ONE.)';
        detailModal.hidden = false;
    }

    function closeDetailModal() {
        detailModal.hidden = true;
        if (_currentBlobUrl) {
            URL.revokeObjectURL(_currentBlobUrl);
            _currentBlobUrl = null;
        }
        $('flipAudio').src = '';
        $('flipVideo').src = '';
        const detailPhoto = $('detailPhoto');
        if (detailPhoto && detailPhoto.src && detailPhoto.src.startsWith('blob:')) {
            URL.revokeObjectURL(detailPhoto.src);
        }
        if (detailPhoto) {
            detailPhoto.src = '';
            detailPhoto.hidden = true;
        }
        _currentDetailRecId = null;
    }

    $('detailCloseBtn').addEventListener('click', closeDetailModal);

    $('detailDeleteBtn').addEventListener('click', async () => {
        if (!_currentDetailRecId) return;
        if (!confirm("Delete this recording? It will be moved to the Vault's Deleted folder.")) return;
        const rec = store.getRecordingById(_currentDetailRecId);
        let movedInVault = false;
        let vaultError = null;

        const drive = getDrive();
        if (rec && drive && drive.isSignedIn()) {
            try {
                const res = await drive.moveRecordingToDeleted(rec);
                movedInVault = Boolean(res && (res.movedFolderId || (res.movedFileIds && res.movedFileIds.length > 0)));
            } catch (err) {
                vaultError = err;
                console.warn('[storypot] Move to Deleted folder failed:', err);
            }
        }

        if (rec && rec.blobId) { try { await archive.deleteBlob(rec.blobId); } catch {} }
        if (rec && rec.photoBlobId) { try { await archive.deleteBlob(rec.photoBlobId); } catch {} }
        store.removeRecording(_currentDetailRecId);

        if (drive && drive.isSignedIn()) {
            try { await drive.pushIndex(); } catch (err) {
                console.warn('[storypot] Index push after delete failed:', err);
            }
        }

        closeDetailModal();
        if (movedInVault) {
            showToast('Removed & moved to Vault Deleted folder.');
        } else if (vaultError) {
            showToast(`Removed locally; Vault move failed (${vaultError.message || vaultError}).`, 5000);
        } else {
            showToast('Removed locally.');
        }
    });

    $('detailEditBtn').addEventListener('click', () => {
        if (!_currentDetailRecId) return;
        const rec = store.getRecordingById(_currentDetailRecId);
        if (!rec) return;
        editTextarea.value = rec.transcript || '';
        editModal.hidden = false;
        setTimeout(() => editTextarea.focus(), 50);
    });
    $('editCloseBtn').addEventListener('click', () => { editModal.hidden = true; });
    $('editCancelBtn').addEventListener('click', () => { editModal.hidden = true; });
    $('editSaveBtn').addEventListener('click', async () => {
        if (!_currentDetailRecId) return;
        const transcript = editTextarea.value;
        const updated = store.updateRecording(_currentDetailRecId, { transcript, vaultSynced: false });
        $('flipTranscript').textContent = transcript || '(NO TRANSCRIPT YET. TAP EDIT TO ADD ONE.)';
        updateDetailAttribution(updated);
        editModal.hidden = true;
        if (updated) {
            try {
                const synced = await syncRecordingToVault(updated, { promptSignIn: false });
                updateDetailAttribution(synced);
                showToast('Transcript saved & synced to Vault.');
            } catch {
                showToast('Transcript saved locally; sign in to sync Vault.');
            }
        }
    });

    [personModal, categoryModal, detailModal, editModal, transcribeDisclosureModal, replacePhotoModal].forEach(m => {
        if (!m) return;
        m.addEventListener('click', (e) => {
            if (e.target !== m) return;
            if (m === detailModal) closeDetailModal();
            else if (m === personModal) closePersonModal();
            else m.hidden = true;
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if ($('cameraModal') && !$('cameraModal').hidden) { _closeCameraModal(); return; }
        [categoryModal, editModal, transcribeDisclosureModal, duplicateModal, replacePhotoModal].forEach(m => {
            if (m && !m.hidden) m.hidden = true;
        });
        if (personModal && !personModal.hidden) closePersonModal();
        if (detailModal && !detailModal.hidden) closeDetailModal();
        if (recModal && !recModal.hidden && !recSetup.hidden) closeRecordingFlow();
    });

    /* ===== Export, share, card, replace photo ===== */

    function _safeFilename(s) {
        return String(s || 'recording')
            .replace(/[^a-z0-9\-_]+/gi, '_')
            .replace(/_+/g, '_')
            .replace(/^_|_$/g, '')
            .slice(0, 50) || 'recording';
    }

    function _filenameForRec(rec, blobMimeType) {
        let ext = 'webm';
        if (blobMimeType) {
            if (blobMimeType.includes('mp4')) ext = 'mp4';
            else if (blobMimeType.includes('mpeg')) ext = 'mp3';
            else if (blobMimeType.includes('wav')) ext = 'wav';
            else if (blobMimeType.includes('ogg')) ext = 'ogg';
            else if (blobMimeType.includes('webm')) ext = 'webm';
        }
        return `storypot-${_safeFilename(rec.title || 'recording')}.${ext}`;
    }

    $('detailDownloadBtn').addEventListener('click', async () => {
        if (!_currentDetailRecId) return;
        const rec = store.getRecordingById(_currentDetailRecId);
        if (!rec) return;
        try {
            const blobRecord = await archive.getBlob(rec.blobId);
            if (!blobRecord || !blobRecord.blob) {
                showToast('Recording not found.');
                return;
            }
            const url = URL.createObjectURL(blobRecord.blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = _filenameForRec(rec, blobRecord.mimeType || blobRecord.blob.type);
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 4000);
            showToast('Downloading recording.');
        } catch (err) {
            console.warn('[storypot] Download failed:', err);
            showToast('Could not download recording.');
        }
    });

    if ($('detailSendMediaBtn') && navigator.share && navigator.canShare) {
        $('detailSendMediaBtn').hidden = false;
    }
    $('detailSendMediaBtn').addEventListener('click', async () => {
        if (!_currentDetailRecId) return;
        const rec = store.getRecordingById(_currentDetailRecId);
        if (!rec) return;
        const person = store.getPersonById(rec.personId);
        const blobRecord = await archive.getBlob(rec.blobId).catch(() => null);
        if (!blobRecord || !blobRecord.blob) {
            showToast('No media file to send.');
            return;
        }
        const mediaFile = new File([blobRecord.blob], _filenameForRec(rec, blobRecord.mimeType || blobRecord.blob.type), {
            type: blobRecord.mimeType || blobRecord.blob.type || 'audio/webm'
        });
        try {
            if (navigator.canShare({ files: [mediaFile] })) {
                await navigator.share({
                    title: rec.title || 'Family Manual recording',
                    text: person ? `from ${person.name}` : 'from Family Manual',
                    files: [mediaFile]
                });
                showToast('Sent.');
                return;
            }
            showToast("This browser can't send the file directly. Try Download.");
        } catch (err) {
            if (err && err.name === 'AbortError') return;
            showToast('Could not send. Try Download instead.');
        }
    });

    if ($('detailShareBtn') && (navigator.share || (navigator.clipboard && navigator.clipboard.writeText))) {
        $('detailShareBtn').hidden = false;
    }
    $('detailShareBtn').addEventListener('click', async () => {
        if (!_currentDetailRecId) return;
        const rec = store.getRecordingById(_currentDetailRecId);
        if (!rec) return;
        const person = store.getPersonById(rec.personId);
        const title = rec.title || 'Family Manual recording';
        const attribution = person ? `from ${person.name}` : 'from Family Manual';
        const shareText = `${title} — ${attribution}\n${rec.transcript || ''}`.trim();
        if (navigator.share) {
            try {
                await navigator.share({ title, text: shareText, url: window.location.href });
                showToast('Shared.');
                return;
            } catch (err) {
                if (err && err.name === 'AbortError') return;
            }
        }
        try {
            await navigator.clipboard.writeText(`${shareText}\n${window.location.href}`);
            showToast('Copied to clipboard.');
        } catch {
            showToast('Could not share. Try downloading instead.');
        }
    });

    $('detailShareCardBtn').addEventListener('click', async () => {
        if (!_currentDetailRecId) return;
        const rec = store.getRecordingById(_currentDetailRecId);
        if (!rec) return;
        const person = store.getPersonById(rec.personId);
        const category = store.getCategoryById(rec.categoryId);

        let photoDataUrl = null;
        if (rec.photoBlobId) {
            try {
                const photoRec = await archive.getBlob(rec.photoBlobId);
                if (photoRec && photoRec.blob) {
                    photoDataUrl = await new Promise((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(reader.result);
                        reader.onerror = () => reject(reader.error);
                        reader.readAsDataURL(photoRec.blob);
                    });
                }
            } catch (err) {
                console.warn('[storypot] Card photo load failed:', err);
            }
        }

        const cardData = {
            title: rec.title || '(untitled)',
            personName: person ? person.name : '',
            personColor: person ? person.color : '#7C8FFF',
            categoryName: category ? category.name : '',
            categoryColor: category ? category.color : '#7C8FFF',
            transcript: rec.transcript || '',
            createdAt: rec.createdAt || Date.now(),
            durationMs: rec.durationMs || 0,
            mode: rec.mode || 'audio',
            photoDataUrl
        };

        try {
            sessionStorage.setItem('storypot-dark.card-handoff', JSON.stringify(cardData));
            window.location.href = 'card.html';
        } catch {
            showToast('Card too large to share. Try without photo.');
        }
    });

    $('detailReplacePhotoBtn').addEventListener('click', () => {
        if (_currentDetailRecId) replacePhotoModal.hidden = false;
    });
    const _closeReplacePhotoModal = () => { replacePhotoModal.hidden = true; };
    $('replacePhotoCloseBtn').addEventListener('click', _closeReplacePhotoModal);
    $('replacePhotoCancelBtn').addEventListener('click', _closeReplacePhotoModal);

    async function _saveReplacementPhoto(blob) {
        if (!_currentDetailRecId) return;
        const rec = store.getRecordingById(_currentDetailRecId);
        if (!rec) return;
        try {
            const photoBlobId = await archive.saveBlob(blob, blob.type || 'image/jpeg', 0);
            if (rec.photoBlobId) { try { await archive.deleteBlob(rec.photoBlobId); } catch {} }
            const updatedRec = store.updateRecording(rec.id, {
                photoBlobId,
                drivePhotoFileId: null,
                vaultSynced: false
            });
            await syncRecordingToVault(updatedRec, { promptSignIn: true });
            showToast('Photo updated & uploaded to Vault.');
        } catch (err) {
            console.warn('[storypot] Replace photo Vault upload failed:', err);
            showToast(`Photo saved locally; Vault sync failed: ${err.message || err}`, 5000);
        } finally {
            _closeReplacePhotoModal();
            openDetailModal(rec.id);
        }
    }

    $('replacePhotoTakeBtn').addEventListener('click', async () => {
        _replaceModeActive = true;
        _closeReplacePhotoModal();
        try {
            _cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
            $('cameraVideo').srcObject = _cameraStream;
            $('cameraModal').hidden = false;
        } catch (err) {
            _replaceModeActive = false;
            showToast(err && err.name === 'NotAllowedError' ? 'Camera access denied.' : 'Could not open camera.');
        }
    });

    $('replacePhotoUploadBtn').addEventListener('click', () => $('replacePhotoUploadInput').click());
    $('replacePhotoUploadInput').addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        e.target.value = '';
        const blob = await _resizeImageBlob(file, 1200).catch(() => file);
        await _saveReplacementPhoto(blob);
    });

    $('replacePhotoRemoveBtn').addEventListener('click', async () => {
        if (!_currentDetailRecId) return;
        const rec = store.getRecordingById(_currentDetailRecId);
        if (!rec) return;
        try {
            if (rec.photoBlobId) { try { await archive.deleteBlob(rec.photoBlobId); } catch {} }
            store.updateRecording(rec.id, { photoBlobId: null, drivePhotoFileId: null, vaultSynced: false });
            const drive = getDrive();
            if (drive && drive.isSignedIn()) {
                await drive.pushIndex();
                store.updateRecording(rec.id, { vaultSynced: true });
            }
            showToast('Photo removed.');
        } catch (err) {
            console.warn('[storypot] Remove photo failed:', err);
            showToast('Photo removed locally; Vault sync failed.');
        } finally {
            _closeReplacePhotoModal();
            openDetailModal(rec.id);
        }
    });

    try {
        const rawHandoff = sessionStorage.getItem('storypot-dark.game-handoff');
        if (rawHandoff) {
            sessionStorage.removeItem('storypot-dark.game-handoff');
            const handoff = JSON.parse(rawHandoff);
            if (handoff && handoff.prompt) {
                _recGameMeta = handoff;
                openRecordingSetup();
            }
        }
    } catch {}

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js').catch(err => {
            console.warn('Service worker registration failed.', err);
        });
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
