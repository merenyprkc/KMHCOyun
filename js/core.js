// js/core.js - Çekirdek: durum, avatar, yönlendirme, ortak yardımcılar

// js/app.js - Ana uygulama mantığı

// ─── Global State ─────────────────────────────────────────────
const state = {
    players: [],
    matches: [],
    currentPage: 'dashboard',
    adminAuthenticated: false,
    editForm: null,
    matchForm: {
        date: '',
        gameType: null,
        format: null,
        team1: [],
        team2: [],
        indivPlayers: [],
        winnerTeam: null,
        winnerPlayerId: null,
        notes: ''
    },
    deleteTarget: null,
    historyFilter: { player: '', gameType: '', format: '' },
    leaderboardFilter: '',
    periodFilter: '',
    showIneligible: false,
    ready: { players: false, matches: false, games: false, fonts: false },
    lastRenderKey: null,
    firstRendered: false,
    adminOpen: {},
    h2h: { a: '', b: '', game: '' },
    games: []
};

// ─── Avatar ───────────────────────────────────────────────────
// Stil rehberindeki oyuncu renkleri (Hardal, Mercan, Gök, Nane, Lila, Pembe)
const TONES = ['#F2B94F', '#F2785C', '#86B8E8', '#9CCB9A', '#B8A6E8', '#F4A8C0'];

// Eski/rastgele kayıtlı oyuncu renklerini en yakın rehber rengine çevirir
function playerTone(color) {
    const m = /^#?([0-9a-f]{6})$/i.exec(color || '');
    if (!m) return TONES[0];
    const n = parseInt(m[1], 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    let best = TONES[0], bestD = Infinity;
    for (const t of TONES) {
        const v = parseInt(t.slice(1), 16);
        const d = ((v >> 16) & 255) - r, e = ((v >> 8) & 255) - g, f = (v & 255) - b;
        const dist = d * d + e * e + f * f;
        if (dist < bestD) { bestD = dist; best = t; }
    }
    return best;
}

function avatarHtml(player, size = 34) {
    const initials = (player.name || '?').slice(0, 1).toLocaleUpperCase('tr-TR');
    return `<div class="player-avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.42)}px;background:${playerTone(player.color)}">${initials}</div>`;
}

// Oyuncu seçim listeleri: en çok maç oynayan en başta (eşitlikte ada göre sıra korunur)
function playersByMatchCount() {
    const count = {};
    state.matches.forEach(m => new Set(m.players || []).forEach(id => count[id] = (count[id] || 0) + 1));
    return [...state.players].sort((a, b) => (count[b.id] || 0) - (count[a.id] || 0));
}

// ─── Router ───────────────────────────────────────────────────
function navigate(page) {
    state.currentPage = page;
    document.querySelectorAll('.nav-item').forEach(el => {
        el.classList.toggle('active', el.dataset.page === (page === 'add-match' ? 'admin' : page));
    });
    renderPage(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Maç ekleme yalnızca admin girişiyle çalışıyor; girişsizse giriş ekranına yönlendir
function goAddMatch() {
    if (state.adminAuthenticated) {
        navigate('add-match');
    } else {
        navigate('admin');
        showToast('Maç eklemek için önce admin girişi yap.', 'info');
    }
}

function goHistoryWithType(type) {
    state.historyFilter = { player: '', gameType: type || '', format: '' };
    navigate('history');
}

function accOpen(key) { return state.adminOpen[key] ? 'open' : ''; }

function toggleAcc(key, ev) {
    if (ev && ev.target.closest('button:not(.acc-head)')) return;
    state.adminOpen[key] = !state.adminOpen[key];
    document.querySelector(`.acc[data-acc="${key}"]`)?.classList.toggle('open', state.adminOpen[key]);
}

function goAddGame() {
    if (!state.adminAuthenticated) {
        navigate('admin');
        showToast('Oyun eklemek için önce admin girişi yap.', 'info');
        return;
    }
    state.adminOpen.games = true;
    navigate('admin');
    setTimeout(() => document.getElementById('gameAdmin')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
}

function setPeriodFilter(key) {
    state.periodFilter = key;
    renderPage();
}

function setH2H(field, value) {
    state.h2h[field] = value;
    renderPage();
}

function setLeaderboardFilter(type) {
    state.leaderboardFilter = type;
    renderPage();
}

function scrollToLeaderboard() {
    document.getElementById('siralama')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Veri ve oturum olayları art arda gelir; ilk veriler gelene kadar bekleyip tek seferde çiz
let _renderTimer = null;
function scheduleRender() {
    if (!state.ready.players || !state.ready.matches || !state.ready.games || !state.ready.fonts) return;
    clearTimeout(_renderTimer);
    _renderTimer = setTimeout(() => {
        // Veri ve oturum aynıysa yeniden çizme (boşuna yenileniyormuş gibi görünmesin)
        const key = JSON.stringify([state.players, state.matches, state.games, state.adminAuthenticated, state.currentPage]);
        if (state.firstRendered && key === state.lastRenderKey) return;
        state.lastRenderKey = key;
        // Sayfa ilk kez çiziliyorsa animasyon bir kez oynasın, sonraki yenilemeler sessiz olsun
        renderPage(!state.firstRendered);
        state.firstRendered = true;
    }, 60);
}

function renderPage(animate) {
    if (state.currentPage === 'add-match' && !state.adminAuthenticated) state.currentPage = 'admin';
    const pc = document.getElementById('pageContent');
    pc.classList.remove('page-enter');
    if (animate) {
        void pc.offsetWidth;
        pc.classList.add('page-enter');
    }

    switch (state.currentPage) {
        case 'dashboard': pc.innerHTML = renderDashboard(); break;
        case 'players': pc.innerHTML = renderPlayers(); break;
        case 'add-match': pc.innerHTML = renderAddMatch(); initMatchForm(); break;
        case 'history': pc.innerHTML = renderHistory(); break;
        case 'records': pc.innerHTML = renderRecords(); break;
        case 'teams': pc.innerHTML = renderTeams(); break;
        case 'rules': pc.innerHTML = renderRules(); break;
        case 'admin': pc.innerHTML = renderAdmin(); if (state.adminAuthenticated) setTimeout(initAdminColorSwatches, 50); break;
        default: pc.innerHTML = renderDashboard();
    }
}

// ─── DELETE FLOW ──────────────────────────────────────────────
function confirmDelete(matchId) {
    state.deleteTarget = matchId;
    const dm = document.getElementById('deleteModal');
    dm.querySelector('.modal-header h3').innerHTML = '<i class="fas fa-trash-alt"></i> Maçı Sil';
    dm.querySelector('.modal-body p').innerHTML = 'Bu maçı silmek istediğinizden emin misiniz?<br><strong>Bu işlem geri alınamaz.</strong>';
    dm.classList.add('open');
    document.getElementById('confirmDeleteBtn').onclick = async () => {
        try {
            await deleteMatch(matchId);
            closeDeleteModal();
            showToast('Maç silindi', 'success');
        } catch (e) {
            showToast('Silinemedi', 'error');
        }
    };
}

function closeDeleteModal(e) {
    if (e && e.target !== document.getElementById('deleteModal')) return;
    document.getElementById('deleteModal').classList.remove('open');
    state.deleteTarget = null;
}

// ─── TOAST ────────────────────────────────────────────────────
function showToast(msg, type = 'info') {
    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<i class="fas ${icons[type]} toast-icon"></i><span>${msg}</span>`;
    document.getElementById('toastContainer').appendChild(el);
    setTimeout(() => el.remove(), 3500);
}

// ─── HELPERS ──────────────────────────────────────────────────
// ─── Kalpler: eşler (kırmızı) ve en iyi çiftler (yeşil) ────────
function pairKey(ids) { return [...ids].sort().join('||'); }

function isCouplePair(ids) {
    if (!ids || ids.length !== 2) return false;
    const [a, b] = ids.map(id => state.players.find(p => p.id === id));
    return !!a && !!b && (a.partnerId === b.id || b.partnerId === a.id);
}

let _bestPairCache = null;
function bestPairKeys() {
    if (_bestPairCache && _bestPairCache.m === state.matches && _bestPairCache.p === state.players) return _bestPairCache.set;
    // En yüksek kazanma oranına sahip çift(ler): kim olduğu fark etmez, eşitlik varsa hepsi
    const eligible = computeTeamPairStats(state.matches, state.players).filter(p => p.games >= 3);
    const maxRate = Math.max(0, ...eligible.map(p => p.winRate));
    const top = maxRate > 0 ? eligible.filter(p => p.winRate === maxRate) : [];
    const set = new Set(top.map(p => p.key));
    _bestPairCache = { m: state.matches, p: state.players, set };
    return set;
}

function pairHeartHtml(ids) {
    if (!ids || ids.length !== 2) return '';
    // En iyi çift her durumda yeşil; eş olmak yalnızca en iyi değillerde kırmızı gösterir
    if (bestPairKeys().has(pairKey(ids))) return '<i class="fas fa-heart heart heart-green" title="En yüksek kazanma oranı"></i>';
    if (isCouplePair(ids)) return '<i class="fas fa-heart heart heart-red" title="Eşler"></i>';
    return '';
}

// "Eren & Galip" yazısında, çiftin kalbi varsa "&" yerine kalp koyar
function pairNamesHtml(ids, getName) {
    const heart = pairHeartHtml(ids);
    const names = (ids || []).map(getName);
    if (heart && names.length === 2) return `${names[0]}${heart}${names[1]}`;
    return names.join(' & ');
}

function buildMatchTeamsText(match, players) {
    const getName = id => players.find(p => p.id === id)?.name || '?';
    if (match.format === 'teams') {
        const t1 = pairNamesHtml(match.team1, getName);
        const t2 = pairNamesHtml(match.team2, getName);
        return `${t1} <span style="color:var(--text-muted)">vs</span> ${t2}`;
    }
    return (match.players || []).map(getName).join(', ');
}

function isDraw(match) { return match.format === 'teams' && match.winnerTeam === 'draw'; }

function buildWinnerText(match, players) {
    const getName = id => players.find(p => p.id === id)?.name || '?';
    if (isDraw(match)) return 'BERABERE';
    if (match.format === 'teams') {
        const wTeam = match.winnerTeam === 'team1' ? match.team1 : match.team2;
        return pairNamesHtml(wTeam, getName);
    }
    return (match.winners || []).map(getName).join(', ');
}

function emptyState(title, text, icon) {
    return `<div class="empty-state">
        <div class="empty-icon"><i class="fas ${icon}"></i></div>
        <div class="empty-title">${title}</div>
        <p class="empty-text">${text}</p>
    </div>`;
}

function capitalizeFirst(str) {
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : '';
}

// ─── SETUP SCREEN ─────────────────────────────────────────────
function renderSetupScreen() {
    document.getElementById('pageContent').innerHTML = `
    <div class="setup-notice">
        <div class="setup-notice-icon">🔧</div>
        <h2>Firebase Kurulumu Gerekli</h2>
        <p>KMHCOyun çalışmaya hazır! Sadece Firebase projenizi bağlamanız gerekiyor.</p>
        <p style="margin-top:12px"><strong style="color:var(--text-primary)">Adım 1:</strong> <a href="https://firebase.google.com" target="_blank" style="color:var(--gold)">firebase.google.com</a> adresine gidin ve ücretsiz proje oluşturun.</p>
        <p><strong style="color:var(--text-primary)">Adım 2:</strong> Firestore Database oluşturun (Test modunda başlayın).</p>
        <p><strong style="color:var(--text-primary)">Adım 3:</strong> Web uygulaması ekleyin ve yapılandırma bilgilerini kopyalayın.</p>
        <p><strong style="color:var(--text-primary)">Adım 4:</strong> <code>js/config.js</code> dosyasını kendi bilgilerinizle doldurun.</p>
        <p style="margin-top:16px">Detaylı kurulum için <code>SETUP.md</code> dosyasına bakın.</p>
    </div>`;
}
