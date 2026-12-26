/* ════════════════════════════════════════════════════════════════
   FAMILY MANUAL — GOOGLE DRIVE SYNC
   Signs in with Google Identity Services and syncs metadata +
   per-entry folders (media, photo, transcript.txt) inside
   category folders in "Family Manual Vault" (and under
   "Reel Rolls/<Deck>" for prompt-game entries).
   ════════════════════════════════════════════════════════════════ */
(function () {
    'use strict';

    const CLIENT_ID = '272982680734-ivfu1uenl9ppo1k4rs9bcnd3uom1vjr0.apps.googleusercontent.com';
    const VAULT_FOLDER_ID = '16X0-iFYp33PsOJoglcI8xkbHKpHkXrVY';
    const GAME_ROOT_FOLDER_NAME = 'Reel Rolls';
    const SCOPE = 'https://www.googleapis.com/auth/drive.file';
    const INDEX_FILENAME = 'family-manual-index.json';
    const TOKEN_STORAGE_KEY = 'family-manual.gdrive.token';

    const KEY_PEOPLE = 'storypot-dark.family.people.v1';
    const KEY_CATEGORIES = 'storypot-dark.family.categories.v1';
    const KEY_RECORDINGS = 'storypot-dark.family.recordings.v1';
    const UPDATED_AT_KEY = 'storypot-dark.family.updatedAt';
    const DB_NAME = 'storypot-dark.archive';
    const STORE_NAME = 'media';
    const DB_VERSION = 1;

    const DEFAULT_CATEGORY_NAMES = {
        recipe: 'Recipes',
        song: 'Songs',
        story: 'Stories',
        poem: 'Poems'
    };

    let accessToken = null;
    let tokenExpiresAt = 0;
    let tokenClient = null;
    let pendingAuthResolvers = [];
    let pushTimer = null;
    let queueChain = Promise.resolve();
    let lastSyncError = null;
    const folderIdCache = new Map();
    const uploadInFlight = new Map();
    const authListeners = new Set();

    function enqueue(fn) {
        const next = queueChain.then(fn, fn);
        queueChain = next.catch(() => {});
        return next;
    }

    function loadSavedToken() {
        try {
            const raw = sessionStorage.getItem(TOKEN_STORAGE_KEY);
            if (!raw) return false;
            const parsed = JSON.parse(raw);
            if (parsed.token && parsed.expiresAt && Date.now() < parsed.expiresAt - 15000) {
                accessToken = parsed.token;
                tokenExpiresAt = parsed.expiresAt;
                return true;
            }
        } catch {}
        return false;
    }

    function saveToken(token, expiresInSec) {
        tokenExpiresAt = Date.now() + (Number(expiresInSec || 3600) * 1000);
        accessToken = token;
        lastSyncError = null;
        try {
            sessionStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify({
                token: accessToken,
                expiresAt: tokenExpiresAt
            }));
        } catch {}
    }

    function clearToken() {
        accessToken = null;
        tokenExpiresAt = 0;
        folderIdCache.clear();
        uploadInFlight.clear();
        try { sessionStorage.removeItem(TOKEN_STORAGE_KEY); } catch {}
    }

    function isSignedIn() {
        return Boolean(accessToken && Date.now() < tokenExpiresAt - 15000);
    }

    function applyGateUI(signedIn, statusText) {
        const gate = document.getElementById('vaultLockGate');
        const shell = document.getElementById('appShell');
        const lockStatus = document.getElementById('vaultLockStatus');
        const btn = document.getElementById('googleSignInBtn');
        const statusEl = document.getElementById('vaultStatusLine');

        document.documentElement.classList.toggle('vault-locked', !signedIn);
        if (gate) gate.hidden = signedIn;
        if (shell) shell.hidden = !signedIn;
        if (lockStatus && statusText) lockStatus.textContent = statusText;
        if (btn) {
            btn.textContent = signedIn ? 'Synced with Google' : 'Sign in with Google';
            btn.setAttribute('aria-pressed', signedIn ? 'true' : 'false');
        }
        if (statusEl && statusText) {
            statusEl.textContent = statusText;
        }
    }

    function notifyAuth(signedIn, statusText) {
        applyGateUI(signedIn, statusText);
        authListeners.forEach(fn => {
            try { fn(signedIn); } catch {}
        });
    }

    function emitVaultSynced(merged) {
        try {
            window.dispatchEvent(new CustomEvent('family-manual:vault-synced', { detail: merged }));
        } catch {}
    }

    function ensureTokenClient() {
        if (tokenClient) return tokenClient;
        if (!window.google || !window.google.accounts || !window.google.accounts.oauth2) {
            throw new Error('Google Identity Services not loaded yet.');
        }
        tokenClient = window.google.accounts.oauth2.initTokenClient({
            client_id: CLIENT_ID,
            scope: SCOPE,
            callback: (resp) => {
                const resolvers = pendingAuthResolvers.splice(0, pendingAuthResolvers.length);
                if (!resp || resp.error) {
                    const err = new Error(resp && resp.error ? resp.error : 'Google sign-in failed.');
                    lastSyncError = err.message;
                    notifyAuth(false, err.message);
                    resolvers.forEach(r => r.reject(err));
                    return;
                }
                saveToken(resp.access_token, resp.expires_in);
                notifyAuth(true, 'Connected · Family Manual Vault');
                resolvers.forEach(r => r.resolve(accessToken));
            }
        });
        return tokenClient;
    }

    function signIn(promptMode) {
        if (isSignedIn() && !promptMode) {
            return Promise.resolve(accessToken);
        }
        return new Promise((resolve, reject) => {
            try {
                const client = ensureTokenClient();
                pendingAuthResolvers.push({ resolve, reject });
                client.requestAccessToken({ prompt: promptMode || (accessToken ? '' : 'consent') });
            } catch (err) {
                reject(err);
            }
        });
    }

    function signOut() {
        clearTimeout(pushTimer);
        pushTimer = null;
        clearToken();
        notifyAuth(false, 'Signed out of Family Manual Vault.');
    }

    async function driveFetch(url, options = {}) {
        if (!isSignedIn()) {
            throw new Error('Not signed in to Family Manual Vault.');
        }
        const headers = new Headers(options.headers || {});
        headers.set('Authorization', `Bearer ${accessToken}`);
        const res = await fetch(url, { ...options, headers });
        if (res.status === 401) {
            clearToken();
            notifyAuth(false, 'Google session expired. Sign in again.');
            throw new Error('Google session expired. Sign in again.');
        }
        return res;
    }

    function sanitizeDriveName(name, fallback = 'Untitled') {
        const cleaned = String(name || '')
            .replace(/[\\/:*?"<>|]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 90);
        return cleaned || fallback;
    }

    function pluralizeCategory(label) {
        const clean = sanitizeDriveName(label, 'Uncategorized');
        const lower = clean.toLowerCase();
        if (DEFAULT_CATEGORY_NAMES[lower]) return DEFAULT_CATEGORY_NAMES[lower];
        if (lower.endsWith('y') && !/[aeiou]y$/i.test(clean)) {
            return clean.slice(0, -1) + 'ies';
        }
        if (!lower.endsWith('s')) return clean + 's';
        return clean;
    }

    function resolveCategoryFolderName(categoryId, categories) {
        const list = Array.isArray(categories) ? categories : [];
        const match = list.find(c => c && c.id === categoryId);
        if (match && match.name) return pluralizeCategory(match.name);
        if (categoryId && DEFAULT_CATEGORY_NAMES[String(categoryId).toLowerCase()]) {
            return DEFAULT_CATEGORY_NAMES[String(categoryId).toLowerCase()];
        }
        return categoryId ? pluralizeCategory(categoryId) : 'Uncategorized';
    }

    function isGameRecording(rec) {
        return Boolean(rec && rec.game && (rec.game.deckName || rec.game.deckId));
    }

    function resolveGameDeckFolderName(rec) {
        const g = (rec && rec.game) || {};
        return sanitizeDriveName(g.deckName || g.deckId || 'General', 'General');
    }

    function buildEntryFolderName(rec, person) {
        const baseTitle = sanitizeDriveName(rec && rec.title, 'Recording');
        const personSuffix = person && person.name ? ` - ${sanitizeDriveName(person.name)}` : '';
        const idSuffix = rec && rec.id ? ` (${String(rec.id).slice(-6)})` : '';
        return sanitizeDriveName(`${baseTitle}${personSuffix}${idSuffix}`, 'Recording');
    }

    async function findAllFilesInVault(filename, parentId = VAULT_FOLDER_ID) {
        const safeName = String(filename).replace(/'/g, "\\'");
        const q = encodeURIComponent(
            `'${parentId}' in parents and name = '${safeName}' and trashed = false`
        );
        const res = await driveFetch(
            `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,modifiedTime)&orderBy=modifiedTime%20desc&pageSize=20&includeItemsFromAllDrives=true&supportsAllDrives=true`
        );
        if (!res.ok) throw new Error(`Drive search failed (${res.status})`);
        const data = await res.json();
        return data.files || [];
    }

    async function findFileInVault(filename, parentId = VAULT_FOLDER_ID) {
        const files = await findAllFilesInVault(filename, parentId);
        return files[0] || null;
    }

    async function findSubfolderId(folderName, parentId = VAULT_FOLDER_ID) {
        const safeName = sanitizeDriveName(folderName, 'Uncategorized');
        const q = encodeURIComponent(
            `'${parentId}' in parents and mimeType = 'application/vnd.google-apps.folder' and name = '${safeName.replace(/'/g, "\\'")}' and trashed = false`
        );
        const searchRes = await driveFetch(
            `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)&pageSize=1&includeItemsFromAllDrives=true&supportsAllDrives=true`
        );
        if (!searchRes.ok) throw new Error(`Folder search failed (${searchRes.status})`);
        const searchData = await searchRes.json();
        return (searchData.files && searchData.files[0]) ? searchData.files[0].id : null;
    }

    async function getOrCreateSubfolder(folderName, parentId = VAULT_FOLDER_ID) {
        const safeName = sanitizeDriveName(folderName, 'Uncategorized');
        const cacheKey = `${parentId}:${safeName.toLowerCase()}`;
        if (folderIdCache.has(cacheKey)) return folderIdCache.get(cacheKey);

        const existingId = await findSubfolderId(safeName, parentId);
        if (existingId) {
            folderIdCache.set(cacheKey, existingId);
            return existingId;
        }

        const createRes = await driveFetch('https://www.googleapis.com/drive/v3/files?supportsAllDrives=true', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify({
                name: safeName,
                mimeType: 'application/vnd.google-apps.folder',
                parents: [parentId]
            })
        });
        if (!createRes.ok) throw new Error(`Folder create failed (${createRes.status})`);
        const created = await createRes.json();
        folderIdCache.set(cacheKey, created.id);
        return created.id;
    }

    async function resolveEntryParentFolderId(rec, categories) {
        if (isGameRecording(rec)) {
            const gameRootId = await getOrCreateSubfolder(GAME_ROOT_FOLDER_NAME, VAULT_FOLDER_ID);
            const deckFolderName = resolveGameDeckFolderName(rec);
            return getOrCreateSubfolder(deckFolderName, gameRootId);
        }
        const categoryFolderName = resolveCategoryFolderName(rec.categoryId, categories);
        return getOrCreateSubfolder(categoryFolderName, VAULT_FOLDER_ID);
    }

    async function moveDriveFileToFolder(fileId, targetParentId) {
        if (!fileId || !targetParentId) return null;
        const metaRes = await driveFetch(
            `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=id,parents&supportsAllDrives=true`
        );
        if (!metaRes.ok) throw new Error(`Drive item lookup failed (${metaRes.status})`);
        const meta = await metaRes.json();
        const currentParents = Array.isArray(meta.parents) ? meta.parents : [];
        if (currentParents.length === 1 && currentParents[0] === targetParentId) {
            return meta;
        }

        const params = new URLSearchParams({
            addParents: targetParentId,
            fields: 'id,parents',
            supportsAllDrives: 'true'
        });
        const removeParents = currentParents.filter(p => p && p !== targetParentId);
        if (removeParents.length > 0) {
            params.set('removeParents', removeParents.join(','));
        }

        const patchRes = await driveFetch(
            `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?${params.toString()}`,
            { method: 'PATCH' }
        );
        if (!patchRes.ok) throw new Error(`Drive move failed (${patchRes.status})`);
        return patchRes.json();
    }

    async function moveRecordingToDeleted(rec) {
        if (!rec) throw new Error('Missing recording metadata.');
        if (!isSignedIn()) {
            throw new Error('Not signed in to Family Manual Vault.');
        }

        const deletedFolderId = await getOrCreateSubfolder('Deleted', VAULT_FOLDER_ID);

        let targetFolderId = rec.driveFolderId || null;
        if (!targetFolderId) {
            const current = readLocalMetadata();
            const person = (current.people || []).find(p => p.id === rec.personId);
            const entryFolderName = buildEntryFolderName(rec, person);
            if (isGameRecording(rec)) {
                const gameRootId = await findSubfolderId(GAME_ROOT_FOLDER_NAME, VAULT_FOLDER_ID);
                if (gameRootId) {
                    const deckFolderId = await findSubfolderId(resolveGameDeckFolderName(rec), gameRootId);
                    if (deckFolderId) targetFolderId = await findSubfolderId(entryFolderName, deckFolderId);
                }
            } else {
                const categoryFolderName = resolveCategoryFolderName(rec.categoryId, current.categories);
                const categoryFolderId = await findSubfolderId(categoryFolderName, VAULT_FOLDER_ID);
                if (categoryFolderId) {
                    targetFolderId = await findSubfolderId(entryFolderName, categoryFolderId);
                }
            }
        }

        if (targetFolderId) {
            await moveDriveFileToFolder(targetFolderId, deletedFolderId);
            for (const key of Array.from(folderIdCache.keys())) {
                if (folderIdCache.get(key) === targetFolderId) {
                    folderIdCache.delete(key);
                }
            }
            return { movedFolderId: targetFolderId, deletedFolderId };
        }

        const fallbackIds = [
            rec.driveMediaFileId,
            rec.drivePhotoFileId,
            rec.driveTranscriptFileId
        ].filter(Boolean);

        const movedIds = [];
        for (const fileId of fallbackIds) {
            await moveDriveFileToFolder(fileId, deletedFolderId);
            movedIds.push(fileId);
        }

        if (movedIds.length === 0) {
            throw new Error('No matching Vault folder or files found for this entry.');
        }
        return { movedFileIds: movedIds, deletedFolderId };
    }

    async function downloadJsonFile(fileId) {
        const res = await driveFetch(
            `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`
        );
        if (!res.ok) throw new Error(`Drive download failed (${res.status})`);
        return res.json();
    }

    async function downloadBlobFile(fileId) {
        const res = await driveFetch(
            `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`
        );
        if (!res.ok) throw new Error(`Drive media download failed (${res.status})`);
        return res.blob();
    }

    async function uploadJsonFile(filename, payload, existingFileId) {
        const boundary = 'fm_boundary_' + Date.now();
        const metadata = existingFileId
            ? { name: filename, mimeType: 'application/json' }
            : { name: filename, mimeType: 'application/json', parents: [VAULT_FOLDER_ID] };

        const body =
            `--${boundary}\r\n` +
            `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
            `${JSON.stringify(metadata)}\r\n` +
            `--${boundary}\r\n` +
            `Content-Type: application/json\r\n\r\n` +
            `${JSON.stringify(payload, null, 2)}\r\n` +
            `--${boundary}--`;

        const url = existingFileId
            ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(existingFileId)}?uploadType=multipart&supportsAllDrives=true`
            : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true';
        const method = existingFileId ? 'PATCH' : 'POST';

        const res = await driveFetch(url, {
            method,
            headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
            body
        });
        if (!res.ok) throw new Error(`Drive JSON upload failed (${res.status})`);
        return res.json();
    }

    async function uploadBlobFile(filename, blob, parentId = VAULT_FOLDER_ID, existingFileId = null) {
        const boundary = 'fm_blob_' + Date.now();
        const mimeType = blob.type || 'application/octet-stream';
        const metadata = existingFileId
            ? { name: filename, mimeType }
            : { name: filename, mimeType, parents: [parentId] };

        const metaPart = new TextEncoder().encode(
            `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
            `--${boundary}\r\nContent-Type: ${mimeType}\r\n\r\n`
        );
        const endPart = new TextEncoder().encode(`\r\n--${boundary}--`);
        const blobBuf = new Uint8Array(await blob.arrayBuffer());

        const body = new Uint8Array(metaPart.length + blobBuf.length + endPart.length);
        body.set(metaPart, 0);
        body.set(blobBuf, metaPart.length);
        body.set(endPart, metaPart.length + blobBuf.length);

        const url = existingFileId
            ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(existingFileId)}?uploadType=multipart&supportsAllDrives=true`
            : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true';
        const method = existingFileId ? 'PATCH' : 'POST';

        const res = await driveFetch(url, {
            method,
            headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
            body
        });
        if (!res.ok) throw new Error(`Drive media upload failed (${res.status})`);
        return res.json();
    }

    function buildTranscriptText(rec, person, folderLabel) {
        const lines = [];
        lines.push(`Title: ${(rec && rec.title) || 'Untitled'}`);
        if (person && person.name) lines.push(`Person: ${person.name}`);
        if (isGameRecording(rec)) {
            lines.push('Game: Reel Rolls');
            lines.push(`Deck: ${resolveGameDeckFolderName(rec)}`);
        } else if (folderLabel) {
            lines.push(`Category: ${folderLabel}`);
        }
        if (rec && rec.createdAt) lines.push(`Date: ${new Date(rec.createdAt).toISOString()}`);
        lines.push('');
        lines.push((rec && rec.transcript && rec.transcript.trim()) || '(No transcript)');
        return lines.join('\n');
    }

    function openMediaDB() {
        return new Promise((resolve, reject) => {
            const req = indexedDB.open(DB_NAME, DB_VERSION);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    async function getBlobRecord(blobId) {
        if (!blobId) return null;
        const db = await openMediaDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readonly');
            const req = tx.objectStore(STORE_NAME).get(blobId);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => reject(req.error);
        });
    }

    async function saveBlobRecord(blob, mimeType, durationMs) {
        const db = await openMediaDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, 'readwrite');
            const req = tx.objectStore(STORE_NAME).add({
                blob,
                mimeType: mimeType || blob.type || 'application/octet-stream',
                durationMs: durationMs || 0,
                createdAt: Date.now()
            });
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
    }

    function readLocalMetadata() {
        const parse = (k, fallback) => {
            try {
                const raw = localStorage.getItem(k);
                return raw ? JSON.parse(raw) : fallback;
            } catch {
                return fallback;
            }
        };
        return {
            people: parse(KEY_PEOPLE, []),
            categories: parse(KEY_CATEGORIES, []),
            recordings: parse(KEY_RECORDINGS, []),
            updatedAt: Number(localStorage.getItem(UPDATED_AT_KEY) || 0)
        };
    }

    function writeLocalMetadata(data) {
        if (Array.isArray(data.people)) localStorage.setItem(KEY_PEOPLE, JSON.stringify(data.people));
        if (Array.isArray(data.categories) && data.categories.length > 0) {
            localStorage.setItem(KEY_CATEGORIES, JSON.stringify(data.categories));
        }
        if (Array.isArray(data.recordings)) localStorage.setItem(KEY_RECORDINGS, JSON.stringify(data.recordings));
        if (data.updatedAt) localStorage.setItem(UPDATED_AT_KEY, String(data.updatedAt));
    }

    function mergeById(localArr, remoteArr) {
        const map = new Map();
        (Array.isArray(remoteArr) ? remoteArr : []).forEach(item => {
            if (item && item.id) map.set(item.id, { ...item });
        });
        (Array.isArray(localArr) ? localArr : []).forEach(item => {
            if (!item || !item.id) return;
            const existing = map.get(item.id);
            if (!existing) {
                map.set(item.id, { ...item });
                return;
            }
            const localTime = item.updatedAt || item.createdAt || 0;
            const remoteTime = existing.updatedAt || existing.createdAt || 0;
            map.set(item.id, localTime >= remoteTime
                ? { ...existing, ...item }
                : {
                    ...item,
                    ...existing,
                    blobId: item.blobId || existing.blobId,
                    photoBlobId: item.photoBlobId || existing.photoBlobId
                }
            );
        });
        return Array.from(map.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    async function uploadRecordingMedia(rec, opts = {}) {
        if (!rec) return rec;
        if (!isSignedIn()) {
            if (!opts.requireAuth) return rec;
            throw new Error('Not signed in to Family Manual Vault.');
        }

        const flightKey = String(rec.id || rec.title || 'rec');
        if (uploadInFlight.has(flightKey)) {
            return uploadInFlight.get(flightKey);
        }

        const task = (async () => {
            const current = readLocalMetadata();
            const person = (current.people || []).find(p => p.id === rec.personId);
            const parentFolderId = await resolveEntryParentFolderId(rec, current.categories);
            const folderLabel = isGameRecording(rec)
                ? resolveGameDeckFolderName(rec)
                : resolveCategoryFolderName(rec.categoryId, current.categories);

            const entryFolderName = buildEntryFolderName(rec, person);
            const entryFolderId = rec.driveFolderId || await getOrCreateSubfolder(entryFolderName, parentFolderId);

            const baseTitle = sanitizeDriveName(rec.title, 'Recording');
            const personSuffix = person && person.name ? ` - ${sanitizeDriveName(person.name)}` : '';
            const mediaBase = `${baseTitle}${personSuffix}`;

            let changed = !rec.driveFolderId;
            const next = { ...rec, driveFolderId: entryFolderId };
            const needsSync = rec.vaultSynced === false;

            if (next.blobId && (!next.driveMediaFileId || needsSync)) {
                const recBlob = await getBlobRecord(next.blobId);
                if (recBlob && recBlob.blob) {
                    const mime = recBlob.mimeType || recBlob.blob.type || next.mimeType || '';
                    const ext = next.mode === 'audio'
                        ? (mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : 'webm')
                        : (mime.includes('mp4') ? 'mp4' : 'webm');
                    const uploaded = await uploadBlobFile(
                        `${mediaBase}.${ext}`,
                        recBlob.blob,
                        entryFolderId,
                        next.driveMediaFileId || null
                    );
                    next.driveMediaFileId = uploaded.id;
                    changed = true;
                }
            }

            if (next.photoBlobId && (!next.drivePhotoFileId || needsSync)) {
                const photoBlob = await getBlobRecord(next.photoBlobId);
                if (photoBlob && photoBlob.blob) {
                    const ext = (photoBlob.blob.type || '').includes('png') ? 'png' : 'jpg';
                    const uploaded = await uploadBlobFile(
                        `${mediaBase} - photo.${ext}`,
                        photoBlob.blob,
                        entryFolderId,
                        next.drivePhotoFileId || null
                    );
                    next.drivePhotoFileId = uploaded.id;
                    changed = true;
                }
            }

            const hasTranscript = Boolean(next.transcript && next.transcript.trim());
            if (hasTranscript && (!next.driveTranscriptFileId || needsSync)) {
                const transcriptBlob = new Blob(
                    [buildTranscriptText(next, person, folderLabel)],
                    { type: 'text/plain; charset=utf-8' }
                );
                const uploaded = await uploadBlobFile(
                    `${mediaBase} - transcript.txt`,
                    transcriptBlob,
                    entryFolderId,
                    next.driveTranscriptFileId || null
                );
                next.driveTranscriptFileId = uploaded.id;
                changed = true;
            }

            if (changed) {
                current.recordings = (current.recordings || []).map(r => (r.id === next.id ? next : r));
                current.updatedAt = Date.now();
                writeLocalMetadata(current);
            }
            return next;
        })();

        uploadInFlight.set(flightKey, task);
        try {
            return await task;
        } finally {
            uploadInFlight.delete(flightKey);
        }
    }

    async function ensureRecordingsUploaded(recordings) {
        const list = Array.isArray(recordings) ? recordings : [];
        const updated = [];
        for (const rec of list) {
            const hasTranscript = Boolean(rec.transcript && rec.transcript.trim());
            const needsUpload =
                rec.vaultSynced === false ||
                (rec.blobId && !rec.driveMediaFileId) ||
                (rec.photoBlobId && !rec.drivePhotoFileId) ||
                (hasTranscript && !rec.driveTranscriptFileId);
            updated.push(needsUpload ? await uploadRecordingMedia(rec, { requireAuth: true }) : rec);
        }
        return updated;
    }

    async function hydrateRemoteMedia(recordings) {
        const list = Array.isArray(recordings) ? recordings : [];
        const hydrated = [];
        for (const rec of list) {
            const next = { ...rec };
            if (!next.blobId && next.driveMediaFileId) {
                try {
                    const blob = await downloadBlobFile(next.driveMediaFileId);
                    next.blobId = await saveBlobRecord(blob, next.mimeType || blob.type, next.durationMs || 0);
                } catch (err) {
                    console.warn('[gdrive-sync] Media hydrate failed:', err);
                }
            }
            if (!next.photoBlobId && next.drivePhotoFileId) {
                try {
                    const blob = await downloadBlobFile(next.drivePhotoFileId);
                    next.photoBlobId = await saveBlobRecord(blob, 'image/jpeg', 0);
                } catch (err) {
                    console.warn('[gdrive-sync] Photo hydrate failed:', err);
                }
            }
            hydrated.push(next);
        }
        return hydrated;
    }

    function pushIndex() {
        if (!isSignedIn()) return Promise.resolve(null);
        return enqueue(async () => {
            const existing = await findFileInVault(INDEX_FILENAME);
            const localData = readLocalMetadata();
            localData.recordings = await ensureRecordingsUploaded(localData.recordings || []);
            localData.recordings = localData.recordings.map(r => ({ ...r, vaultSynced: true }));
            localData.updatedAt = Date.now();
            writeLocalMetadata(localData);
            await uploadJsonFile(INDEX_FILENAME, localData, existing ? existing.id : null);
            return localData;
        });
    }

    function schedulePushIndex() {
        if (!isSignedIn()) return;
        clearTimeout(pushTimer);
        pushTimer = setTimeout(() => {
            pushIndex().catch(err => {
                lastSyncError = err.message;
                applyGateUI(true, 'Vault sync failed — check sign-in');
                console.warn('[gdrive-sync] Push failed:', err);
            });
        }, 600);
    }

    function syncVault() {
        return enqueue(async () => {
            applyGateUI(true, 'Syncing with Family Manual Vault…');
            const existing = await findFileInVault(INDEX_FILENAME);
            const localData = readLocalMetadata();

            if (!existing) {
                localData.recordings = await ensureRecordingsUploaded(localData.recordings || []);
                localData.recordings = localData.recordings.map(r => ({ ...r, vaultSynced: true }));
                localData.updatedAt = Date.now();
                await uploadJsonFile(INDEX_FILENAME, localData, null);
                writeLocalMetadata(localData);
                applyGateUI(true, 'Synced · Family Manual Vault');
                emitVaultSynced(localData);
                return localData;
            }

            const remoteData = await downloadJsonFile(existing.id);
            const merged = {
                people: mergeById(localData.people, remoteData.people),
                categories: (remoteData.categories && remoteData.categories.length) ? remoteData.categories : localData.categories,
                recordings: mergeById(localData.recordings, remoteData.recordings),
                updatedAt: Math.max(localData.updatedAt || 0, remoteData.updatedAt || 0)
            };

            merged.recordings = await hydrateRemoteMedia(merged.recordings);
            merged.recordings = await ensureRecordingsUploaded(merged.recordings);
            merged.recordings = merged.recordings.map(r => ({ ...r, vaultSynced: true }));
            merged.updatedAt = Date.now();

            writeLocalMetadata(merged);
            await uploadJsonFile(INDEX_FILENAME, merged, existing.id);
            applyGateUI(true, 'Synced · Family Manual Vault');
            emitVaultSynced(merged);
            return merged;
        }).catch(err => {
            lastSyncError = err.message;
            console.warn('[gdrive-sync] Sync error:', err);
            if (isSignedIn()) {
                applyGateUI(true, 'Connected (sync error: ' + (err.message || 'retry') + ')');
            } else {
                applyGateUI(false, err.message || 'Vault sync failed');
            }
            throw err;
        });
    }

    const initialSignedIn = loadSavedToken();
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            applyGateUI(initialSignedIn, initialSignedIn ? 'Connected · Family Manual Vault' : 'Sign in with Google to open the family vault.');
        });
    } else {
        applyGateUI(initialSignedIn, initialSignedIn ? 'Connected · Family Manual Vault' : 'Sign in with Google to open the family vault.');
    }

    document.addEventListener('DOMContentLoaded', () => {
        const signInBtn = document.getElementById('googleSignInBtn');
        if (signInBtn && !signInBtn.dataset.vaultBound) {
            signInBtn.dataset.vaultBound = '1';
            signInBtn.addEventListener('click', async () => {
                signInBtn.disabled = true;
                try {
                    await signIn('consent');
                    await syncVault();
                    window.location.reload();
                } catch (err) {
                    console.warn('[gdrive-sync]', err);
                    applyGateUI(false, err.message || 'Sign-in failed');
                } finally {
                    signInBtn.disabled = false;
                }
            });
        }
    });

    window.FamilyManualDrive = {
        signIn,
        signOut,
        isSignedIn,
        getTokenExpiresAt: () => tokenExpiresAt,
        pushIndex,
        schedulePushIndex,
        syncVault,
        uploadRecordingMedia,
        moveRecordingToDeleted,
        uploadBlobFile,
        onAuthChange: (fn) => authListeners.add(fn),
        getLastError: () => lastSyncError
    };
})();
