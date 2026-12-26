/* ════════════════════════════════════════════════════════════════
   FAMILY MANUAL — HOME PAGE RENDERER
   Renders the four Family Manual category cards and gallery view.
   ════════════════════════════════════════════════════════════════ */
(function () {
    'use strict';

    /* Force Family Manual storage namespace */
    function activeMode() {
        return 'family';
    }

    function modeKey(suffix) {
        return `storypot-dark.family.${suffix}`;
    }

    const MODE_LABELS = {
        family: {
            eyebrow: 'Private family playbook',
            logo:    'booknotelogo.jpeg'
        }
    };

    function applyMode() {
        const labels = MODE_LABELS.family;

        document.querySelectorAll('[data-mode-label]').forEach(el => {
            const key = el.getAttribute('data-mode-label');
            if (labels[key]) el.textContent = labels[key];
        });

        const logo = document.getElementById('masthead-logo');
        if (logo) logo.src = labels.logo;

        document.body.classList.remove('mode-team');
        document.body.classList.add('mode-family');

        const themeColorMeta = document.querySelector('meta[name="theme-color"]');
        if (themeColorMeta) {
            themeColorMeta.setAttribute('content', '#0A0A0A');
        }
    }

    /* Storage keys — family-scoped */
    const KEY_PEOPLE     = modeKey('people.v1');
    const KEY_CATEGORIES = modeKey('categories.v1');
    const KEY_RECORDINGS = modeKey('recordings.v1');

    /* IndexedDB config */
    const DB_NAME    = 'storypot-dark.archive';
    const STORE_NAME = 'media';
    const DB_VERSION = 1;

    /* Family Manual category slots (preserving existing category IDs) */
    const HOME_SLOTS = [
        {
            id: 'story',
            label: 'Marriage & Family',
            placeholder: 'Marriage advice, raising kids, and lessons learned together.',
            accent: '#C7568A'
        },
        {
            id: 'recipe',
            label: 'Family Recipes',
            placeholder: 'Go-to meals, holiday dishes, and cooking traditions.',
            accent: '#4A8C72'
        },
        {
            id: 'song',
            label: 'Life Lessons',
            placeholder: 'Money habits, work ethic, resilience, and practical wisdom.',
            accent: '#6777FF'
        },
        {
            id: 'poem',
            label: 'Letters & Traditions',
            placeholder: 'Handwritten notes, family traditions, and keepsakes.',
            accent: '#B47828'
        }
    ];

    let activeCardUrls = [];

    function revokeCardUrls() {
        activeCardUrls.forEach(url => {
            try { URL.revokeObjectURL(url); } catch {}
        });
        activeCardUrls = [];
    }

    /* ─── Storage helpers ─── */
    function loadJSON(key, fallback) {
        try {
            const raw = window.localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (err) {
            console.warn('[home] Storage read failed for', key, err);
            return fallback;
        }
    }

    function openDB() {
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

    async function getBlob(id) {
        if (!id) return null;
        try {
            const db = await openDB();
            return new Promise((resolve, reject) => {
                const tx = db.transaction(STORE_NAME, 'readonly');
                const store = tx.objectStore(STORE_NAME);
                const req = store.get(id);
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => reject(req.error);
            });
        } catch (err) {
            console.warn('[home] IndexedDB open failed:', err);
            return null;
        }
    }

    /* For a given category id, returns recordings in that category that
       have a photo, sorted newest first. */
    function recordingsWithPhotos(recordings, categoryId) {
        return recordings
            .filter(r => r.categoryId === categoryId && r.photoBlobId)
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    /* ─── Build a placeholder card (no photos in category) ─── */
    function buildPlaceholderCard(slot) {
        const card = document.createElement('article');
        card.className = 'home-card home-card--placeholder';
        card.style.borderTop = `3px solid ${slot.accent}`;

        const title = document.createElement('h3');
        title.textContent = slot.label;
        card.appendChild(title);

        const desc = document.createElement('p');
        desc.textContent = slot.placeholder;
        card.appendChild(desc);

        card.addEventListener('click', () => {
            window.location.href = 'recorder.html?v=38';
        });

        return card;
    }

    /* ─── Build a photo card (one or more photos in category) ─── */
    function buildPhotoCard(slot, latestRec, person, allWithPhotos) {
        const card = document.createElement('article');
        card.className = 'home-card home-card--photo';

        const photoWrap = document.createElement('div');
        photoWrap.className = 'home-card-photo';
        const img = document.createElement('img');
        img.alt = '';
        img.loading = 'lazy';
        photoWrap.appendChild(img);

        if (allWithPhotos.length > 1) {
            const badge = document.createElement('span');
            badge.className = 'home-card-badge';
            badge.textContent = `+${allWithPhotos.length - 1}`;
            badge.title = `${allWithPhotos.length} photos in ${slot.label}`;
            photoWrap.appendChild(badge);
        }

        card.appendChild(photoWrap);

        getBlob(latestRec.photoBlobId).then(record => {
            if (record && record.blob && card.isConnected) {
                const url = URL.createObjectURL(record.blob);
                activeCardUrls.push(url);
                img.src = url;
            }
        }).catch(err => console.warn('[home] Photo load failed:', err));

        const caption = document.createElement('div');
        caption.className = 'home-card-caption';

        const title = document.createElement('h3');
        title.className = 'home-card-title';
        title.textContent = (latestRec.title || 'untitled').trim();
        caption.appendChild(title);

        if (person) {
            const sub = document.createElement('p');
            sub.className = 'home-card-sub';
            sub.textContent = `from ${person.name}`;
            caption.appendChild(sub);
        }

        card.appendChild(caption);

        card.addEventListener('click', () => {
            if (allWithPhotos.length > 1) {
                openGallery(slot, allWithPhotos);
            } else {
                window.location.href = 'recorder.html?v=38';
            }
        });

        return card;
    }

    /* ─── Gallery overlay — opens when user taps a multi-photo card ─── */
    function openGallery(slot, recordings) {
        const people = loadJSON(KEY_PEOPLE, []);
        const objectUrls = [];

        const overlay = document.createElement('div');
        overlay.className = 'home-gallery-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', `${slot.label} gallery`);

        const panel = document.createElement('div');
        panel.className = 'home-gallery-panel';

        const head = document.createElement('header');
        head.className = 'home-gallery-head';

        const heading = document.createElement('h2');
        heading.className = 'home-gallery-title';
        heading.textContent = slot.label;
        head.appendChild(heading);

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'home-gallery-close';
        closeBtn.setAttribute('aria-label', 'Close gallery');
        closeBtn.textContent = '✕';
        head.appendChild(closeBtn);

        panel.appendChild(head);

        const sub = document.createElement('p');
        sub.className = 'home-gallery-sub';
        sub.textContent = `${recordings.length} ${recordings.length === 1 ? 'photo' : 'photos'}`;
        panel.appendChild(sub);

        const grid = document.createElement('div');
        grid.className = 'home-gallery-grid';

        recordings.forEach(rec => {
            const person = people.find(p => p.id === rec.personId);
            const tile = document.createElement('article');
            tile.className = 'home-gallery-tile';

            const tilePhotoWrap = document.createElement('div');
            tilePhotoWrap.className = 'home-gallery-photo';
            const tileImg = document.createElement('img');
            tileImg.alt = '';
            tileImg.loading = 'lazy';
            tilePhotoWrap.appendChild(tileImg);
            tile.appendChild(tilePhotoWrap);

            getBlob(rec.photoBlobId).then(record => {
                if (record && record.blob && overlay.isConnected) {
                    const url = URL.createObjectURL(record.blob);
                    objectUrls.push(url);
                    tileImg.src = url;
                }
            }).catch(err => console.warn('[home] Gallery photo load failed:', err));

            const tileCap = document.createElement('div');
            tileCap.className = 'home-gallery-cap';
            const tileTitle = document.createElement('h4');
            tileTitle.textContent = (rec.title || 'untitled').trim();
            tileCap.appendChild(tileTitle);
            if (person) {
                const tileSub = document.createElement('p');
                tileSub.textContent = `from ${person.name}`;
                tileCap.appendChild(tileSub);
            }
            tile.appendChild(tileCap);

            tile.addEventListener('click', () => {
                close();
                window.location.href = 'recorder.html?v=38';
            });

            grid.appendChild(tile);
        });

        panel.appendChild(grid);
        overlay.appendChild(panel);
        document.body.appendChild(overlay);
        document.body.classList.add('gallery-open');

        function close() {
            objectUrls.forEach(url => {
                try { URL.revokeObjectURL(url); } catch {}
            });
            document.body.classList.remove('gallery-open');
            if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
            document.removeEventListener('keydown', onKey);
        }
        function onKey(e) {
            if (e.key === 'Escape') close();
        }
        closeBtn.addEventListener('click', close);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) close();
        });
        document.addEventListener('keydown', onKey);
    }

    /* ─── Main render — always renders 4 cards ─── */
    function render() {
        const container = document.getElementById('homeRecordings');
        if (!container) return;

        revokeCardUrls();

        const recordings = loadJSON(KEY_RECORDINGS, []);
        const people     = loadJSON(KEY_PEOPLE, []);

        const wrapper = document.createElement('div');

        const head = document.createElement('div');
        head.className = 'home-section-head';
        const headLabel = document.createElement('h2');
        headLabel.className = 'home-section-label';
        headLabel.textContent = 'In the manual';
        head.appendChild(headLabel);
        wrapper.appendChild(head);

        const grid = document.createElement('div');
        grid.className = 'home-grid';

        HOME_SLOTS.forEach(slot => {
            const withPhotos = recordingsWithPhotos(recordings, slot.id);
            if (withPhotos.length > 0) {
                const latest = withPhotos[0];
                const person = people.find(p => p.id === latest.personId);
                grid.appendChild(buildPhotoCard(slot, latest, person, withPhotos));
            } else {
                grid.appendChild(buildPlaceholderCard(slot));
            }
        });

        wrapper.appendChild(grid);
        container.innerHTML = '';
        container.appendChild(wrapper);
    }

    let authBound = false;
    function bindDriveRefresh() {
        if (authBound) return;
        const drive = window.FamilyManualDrive;
        if (drive && typeof drive.onAuthChange === 'function') {
            authBound = true;
            drive.onAuthChange((signedIn) => {
                if (signedIn) render();
            });
        }
    }

    function init() {
        applyMode();
        render();
        bindDriveRefresh();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            bindDriveRefresh();
            render();
        }
    });

    window.addEventListener('pagehide', revokeCardUrls);

    window.FamilyManualHomeRender = render;
    window.StoryPotMode = { get: activeMode, apply: applyMode };

})();
