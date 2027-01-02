// js/db.js - Firebase Firestore veri yönetimi

let db = null;
let auth = null; // YENİ EKLENDİ: Kimlik doğrulama nesnesi
let unsubPlayers = null;
let unsubMatches = null;
let unsubGames = null;

// Yerel önbellekten gelen boş ilk yanıt "veri yok" demek değildir; sunucu cevabını bekle
// (aksi halde sayfa önce boş çizilir, sonra dolar ve yenileniyormuş gibi görünür)
function isEmptyCacheSnap(snap) {
    return !!(snap.metadata && snap.metadata.fromCache && snap.empty);
}

// ─── Başlatma ────────────────────────────────────────────────
function initDB() {
    try {
        firebase.initializeApp(firebaseConfig);
        db = firebase.firestore();
        auth = firebase.auth(); // YENİ EKLENDİ: Auth servisini başlat

        // Oturum durumunu dinle (Sayfa yenilense bile admin kalmanı sağlar)
        auth.onAuthStateChanged((user) => {
            if (!user) {
                state.adminAuthenticated = false;
                scheduleRender();
                return;
            }
            adminMi(user.uid).catch(() => false).then((admin) => {
                if (!auth.currentUser || auth.currentUser.uid !== user.uid) return;
                state.adminAuthenticated = admin;
                scheduleRender();
            });
        });

        // Offline cache (tek sekme destekli)
        db.enablePersistence({ synchronizeTabs: true }).catch(err => {
            if (err.code !== 'failed-precondition' && err.code !== 'unimplemented') {
                console.error('Persistence error:', err);
            }
        });

        updateConnectionStatus(true);
        return true;
    } catch (e) {
        console.error('Firebase init error:', e);
        updateConnectionStatus(false);
        return false;
    }
}

// Yalnızca admins/<uid> belgesi olan hesap admindir (asıl koruma firestore.rules içinde)
function adminMi(uid) {
    return db.collection('admins').doc(uid).get().then(s => s.exists);
}

// ─── Realtime Abonelikler ─────────────────────────────────────
function subscribeToPlayers(callback) {
    if (unsubPlayers) unsubPlayers();
    unsubPlayers = db.collection('players')
        .orderBy('name')
        .onSnapshot({ includeMetadataChanges: true }, snap => {
            if (isEmptyCacheSnap(snap)) return;
            const players = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            callback(players, !snap.metadata.fromCache);
        }, err => {
            console.error('Players snapshot error:', err);
            showToast('Oyuncu verisi alınamadı', 'error');
        });
}

function subscribeToMatches(callback) {
    if (unsubMatches) unsubMatches();
    unsubMatches = db.collection('matches')
        .orderBy('date', 'desc')
        .onSnapshot({ includeMetadataChanges: true }, snap => {
            if (isEmptyCacheSnap(snap)) return;
            const matches = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            
            // Bilinmeyen tarihlileri her zaman en sona atıyoruz
            matches.sort((a, b) => {
                if (a.date === 'Bilinmeyen' && b.date !== 'Bilinmeyen') return 1;
                if (a.date !== 'Bilinmeyen' && b.date === 'Bilinmeyen') return -1;
                if (a.date > b.date) return -1;
                if (a.date < b.date) return 1;
                return 0;
            });
            
            callback(matches, !snap.metadata.fromCache);
        }, err => {
            console.error('Matches snapshot error:', err);
            showToast('Maç verisi alınamadı', 'error');
        });
}

function subscribeToGames(callback) {
    if (unsubGames) unsubGames();
    unsubGames = db.collection('games')
        .onSnapshot({ includeMetadataChanges: true }, snap => {
            if (isEmptyCacheSnap(snap)) return;
            callback(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })), !snap.metadata.fromCache);
        }, err => {
            console.error('Games snapshot error:', err);
            showToast('Özel oyunlar okunamadı. Firestore kurallarına "games" koleksiyonu için okuma izni ekle.', 'error');
            callback([], true);
        });
}

// ─── Oyun CRUD ────────────────────────────────────────────────
async function addGame(key, data) {
    return db.collection('games').doc(key).set({
        ...data,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
}

async function updateGame(key, data) {
    return db.collection('games').doc(key).update(data);
}

async function deleteGame(key) {
    return db.collection('games').doc(key).delete();
}

// ─── Oyuncu CRUD ──────────────────────────────────────────────
async function addPlayer(name, color) {
    return db.collection('players').add({
        name,
        color: color || getColorForName(name),
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
}

async function deletePlayer(id) {
    return db.collection('players').doc(id).delete();
}

// ─── Maç CRUD ────────────────────────────────────────────────
async function addMatch(data) {
    return db.collection('matches').add({
        ...data,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
}

async function deleteMatch(id) {
    return db.collection('matches').doc(id).delete();
}

async function updateMatch(id, data) {
    return db.collection('matches').doc(id).update(data);
}

async function updatePlayer(id, data) {
    return db.collection('players').doc(id).update(data);
}

// ─── Seed (İlk Kurulum) ───────────────────────────────────────
async function seedInitialPlayers() {
    const snap = await db.collection('players').limit(1).get();
    if (!snap.empty) return; // Zaten veri var

    const players = [
        { name: 'Eren', color: '#86B8E8' },
        { name: 'Galip', color: '#F2B94F' },
        { name: 'Said', color: '#F2785C' },
        { name: 'Emirhan', color: '#9CCB9A' },
        { name: 'Mustafa', color: '#B8A6E8' }
    ];

    const batch = db.batch();
    players.forEach(p => {
        const ref = db.collection('players').doc();
        batch.set(ref, { ...p, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
    });
    await batch.commit();
    console.log('İlk oyuncular eklendi.');
}

// ─── Yardımcı ─────────────────────────────────────────────────
function updateConnectionStatus(ok) {
    const dot = document.getElementById('connectionIndicator')?.querySelector('.conn-dot');
    const text = document.getElementById('connectionIndicator')?.querySelector('.conn-text');
    if (!dot || !text) return;

    if (ok) {
        dot.classList.add('connected');
        dot.classList.remove('error');
        text.textContent = 'Bağlı';
    } else {
        dot.classList.remove('connected');
        dot.classList.add('error');
        text.textContent = 'Bağlantı yok';
    }
}

function getColorForName(name) {
    const palette = ['#86B8E8', '#F2B94F', '#F2785C', '#9CCB9A', '#B8A6E8', '#F4A8C0', '#86B8E8'];
    let h = 0;
    for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
    return palette[Math.abs(h) % palette.length];
}
