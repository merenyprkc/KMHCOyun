// js/admin.js - Admin paneli, oyun yönetimi, yedek

// ─── Yedek ────────────────────────────────────────────────────
function downloadBackup() {
    const data = { exportedAt: new Date().toISOString(), players: state.players, games: state.games, matches: state.matches };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `kmhcoyun-yedek-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    showToast(`Yedek indirildi (${state.matches.length} maç, ${state.players.length} oyuncu)`);
}

function renderPlayerCard(s) {
    const { player, wins, losses, total, winRate, streak, bestPartner, gameTypes } = s;
    const favType = Object.entries(gameTypes).sort((a, b) => b[1] - a[1]).find(([, v]) => v > 0);
    return `<div class="player-card" onclick="showPlayerModal('${player.id}')">
        <div class="player-card-header">
            ${avatarHtml(player, 52)}
            <div>
                <div class="player-card-name">${player.name}</div>
                <div class="player-card-sub">${total} maç ${favType ? '· ' + esc(gameLabel(favType[0])) : ''}</div>
            </div>
        </div>
        <div class="player-stats-row">
            <div class="player-stat-mini">
                <div class="player-stat-mini-val wins-val">${wins}</div>
                <div class="player-stat-mini-lbl">Galibiyet</div>
            </div>
            <div class="player-stat-mini">
                <div class="player-stat-mini-val losses-val">${losses}</div>
                <div class="player-stat-mini-lbl">Mağlubiyet</div>
            </div>
            <div class="player-stat-mini">
                <div class="player-stat-mini-val total-val">${total}</div>
                <div class="player-stat-mini-lbl">Toplam</div>
            </div>
        </div>
        <div class="win-rate-bar-container">
            <div class="win-rate-label">
                <span>Kazanma Oranı</span>
                <strong style="color:${winRateColor(winRate)}">%${winRate}</strong>
            </div>
            <div class="win-rate-bar">
                <div class="win-rate-fill" style="width:${winRate}%;background:${winRateColor(winRate)}"></div>
            </div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted)">
            ${streak > 1 ? `<span style="color:var(--gold)"><i class="fas fa-fire"></i> ${streak} seri galibiyet</span>` : '<span></span>'}
            ${bestPartner ? `<span>🤝 ${bestPartner.name}</span>` : '<span></span>'}
        </div>
    </div>`;
}

// ─── ADMIN PAGE ───────────────────────────────────────────────
const PLAYER_COLORS = [
    '#86B8E8', '#F2B94F', '#F2785C', '#9CCB9A', '#B8A6E8',
    '#F4A8C0'
];

function renderAdmin() {
    if (!state.adminAuthenticated) return renderAdminLogin();
    return renderAdminPanel();
}

function renderAdminLogin() {
    return `
    <div class="admin-login-wrap">
        <div class="card" style="text-align:center;padding:36px">
            <div style="font-size:52px;margin-bottom:16px">🔐</div>
            <h2 style="font-size:22px;font-weight:800;margin-bottom:8px">Admin Girişi</h2>
            <p style="color:var(--text-secondary);font-size:14px;margin-bottom:28px">Yönetim paneline erişmek için e-posta ve şifrenizi giriniz.</p>
            
            <input type="email" id="adminEmailInput" class="form-input" style="margin-bottom: 12px;" placeholder="E-posta adresiniz">
            <input type="password" id="adminPasswordInput" class="form-input" placeholder="••••••••" onkeydown="if(event.key==='Enter') attemptFirebaseLogin()">
            
            <button class="btn btn-primary" id="loginBtn" onclick="attemptFirebaseLogin()" style="width:100%;padding:14px;margin-top:16px">
                <i class="fas fa-unlock"></i> Giriş Yap
            </button>
        </div>
    </div>`;
}

function attemptFirebaseLogin() {
    const emailInput = document.getElementById('adminEmailInput');
    const passwordInput = document.getElementById('adminPasswordInput');
    const loginBtn = document.getElementById('loginBtn');

    if (!emailInput || !passwordInput) return;

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        showToast('E-posta ve şifre giriniz.', 'error');
        return;
    }

    loginBtn.disabled = true;
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Doğrulanıyor...';

    // Senin yapına (v8) uygun Firebase Auth Çağrısı
    firebase.auth().signInWithEmailAndPassword(email, password)
        .then((userCredential) => adminMi(userCredential.user.uid).catch(() => false))
        .then((admin) => {
            if (!admin) {
                firebase.auth().signOut();
                loginBtn.disabled = false;
                loginBtn.innerHTML = '<i class="fas fa-unlock"></i> Giriş Yap';
                showToast('Bu hesap admin değil.', 'error');
                return;
            }
            state.adminAuthenticated = true;
            renderPage();
            showToast('Admin paneline hoş geldiniz Padişahım 👋', 'success');
        })
        .catch((error) => {
            loginBtn.disabled = false;
            loginBtn.innerHTML = '<i class="fas fa-unlock"></i> Giriş Yap';
            showToast('Hatalı e-posta veya şifre!', 'error');
            passwordInput.value = '';
            passwordInput.focus();
        });
}

function logoutAdmin() {
    firebase.auth().signOut().then(() => {
        state.adminAuthenticated = false;
        renderPage();
        showToast('Güvenli çıkış yapıldı.', 'info');
    });
}

function renderAdminPanel() {
    const { players, matches } = state;
    return `
    <div class="page-header" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
        <div>
            <h1 class="page-title">Admin Paneli</h1>
            <p class="page-subtitle">Oyuncu, oyun ve maç yönetimi</p>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="logoutAdmin()">
            <i class="fas fa-sign-out-alt"></i> Çıkış Yap
        </button>
    </div>

    <!-- Yedek -->
    <div class="card admin-section acc ${accOpen('backup')}" data-acc="backup">
        <div class="card-title acc-head" onclick="toggleAcc('backup', event)"><i class="fas fa-download"></i> Veri Yedeği<i class="fas fa-chevron-down acc-chev"></i></div>
        <p class="card-sub" style="margin:-4px 0 14px">Tüm oyuncu, oyun ve maçları tek bir .json dosyası olarak indirir. Ara sıra indirip Drive'a atmanı öneririm.</p>
        <button class="btn btn-primary btn-sm" onclick="downloadBackup()"><i class="fas fa-download"></i> Yedeği indir (.json)</button>
    </div>

    <!-- Eş Ayarla -->
    <div class="card admin-section acc ${accOpen('couple')}" data-acc="couple">
        <div class="card-title acc-head" onclick="toggleAcc('couple', event)"><i class="fas fa-heart" style="color:#e5484d"></i> Eş Ayarla<i class="fas fa-chevron-down acc-chev"></i></div>
        <p class="card-sub" style="margin:-4px 0 14px">İki kişiyi eş yaparsan aynı takımda oynadıkları maçlarda kırmızı kalp görünür. Bir kişinin tek eşi olur.</p>
        <div class="couple-controls">
            <select id="coupleA" class="form-input">${coupleOptions()}</select>
            <span>❤️</span>
            <select id="coupleB" class="form-input">${coupleOptions()}</select>
            <button class="btn btn-primary btn-sm" onclick="addCouple()"><i class="fas fa-heart"></i> Eş yap</button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px">
            ${coupleList().map(([a, b]) => `
            <div class="admin-match-row">
                ${avatarHtml(a, 32)}<span style="font-weight:700">${esc(a.name)}</span>
                <i class="fas fa-heart heart heart-red"></i>
                ${avatarHtml(b, 32)}<span style="font-weight:700;flex:1">${esc(b.name)}</span>
                <button class="btn-icon btn" onclick="removeCouple('${a.id}')" title="Eşliği kaldır"><i class="fas fa-times"></i></button>
            </div>`).join('') || '<p class="card-sub">Henüz eş ayarlanmamış.</p>'}
        </div>
    </div>

    <!-- Oyuncu Yönetimi -->
    <div class="card admin-section acc ${accOpen('players')}" data-acc="players">
        <div class="card-title acc-head" onclick="toggleAcc('players', event)"><i class="fas fa-users"></i> Oyuncu Yönetimi<i class="fas fa-chevron-down acc-chev"></i></div>
        <div style="display:flex;gap:12px;margin-bottom:20px;flex-wrap:wrap;align-items:center">
            <input type="text" id="newPlayerName" class="form-input" placeholder="Oyuncu adı" style="max-width:180px">
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
                <span style="font-size:12px;color:var(--text-muted)">Renk:</span>
                ${PLAYER_COLORS.map((c, i) => `<div class="color-swatch${i === 0 ? ' selected' : ''}" data-color="${c}" onclick="selectPlayerColor(this)" style="background:${c}"></div>`).join('')}
            </div>
            <input type="hidden" id="newPlayerColor" value="${PLAYER_COLORS[0]}">
            <button class="btn btn-primary btn-sm" onclick="addNewPlayer()">
                <i class="fas fa-user-plus"></i> Ekle
            </button>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
            ${players.length === 0
            ? '<p style="color:var(--text-muted);font-size:13px">Henüz oyuncu yok.</p>'
            : players.map(p => `
                <div class="admin-match-row">
                    ${avatarHtml(p, 36)}
                    <span style="flex:1;font-weight:600;font-size:14px">${p.name}</span>
                    <div style="width:16px;height:16px;border-radius:50%;background:${playerTone(p.color)};border:2px solid var(--line)"></div>
                    <button class="btn-icon btn" onclick="confirmDeletePlayer('${p.id}','${p.name}')" title="Oyuncuyu Sil" style="color:var(--red)">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>`).join('')}
        </div>
    </div>

    <!-- Oyun Yönetimi -->
    <div class="card admin-section acc ${accOpen('games')}" data-acc="games" id="gameAdmin">
        <div class="card-title acc-head" onclick="toggleAcc('games', event)"><i class="fas fa-dice"></i> Oyun Yönetimi<i class="fas fa-chevron-down acc-chev"></i></div>
        <p class="card-sub" style="margin-top:0">Düz, 101 ve Katlamalı hazır oyunlardır, silinemez. Kural alanını boş bırakırsan o oyun için "standart kural yok" yazar.</p>
        <div class="form-section" style="margin-bottom:18px">
            <label class="form-label">Oyun adı</label>
            <input type="text" id="newGameName" class="form-input" placeholder="Örn: Pişti, Tavla, 31..." maxlength="30" style="max-width:320px">
        </div>
        <div class="form-section" style="margin-bottom:18px">
            <label class="form-label">Emoji <span style="font-size:12px;color:var(--muted);font-weight:500">(opsiyonel)</span></label>
            <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
                <input type="text" id="newGameEmoji" class="form-input" placeholder="🃏" style="width:80px;text-align:center;font-size:22px;padding:8px">
                <div class="emoji-picks">${GAME_EMOJIS.map(e => `<button type="button" class="emoji-pick" onclick="pickEmoji('newGameEmoji','${e}')">${e}</button>`).join('')}</div>
            </div>
        </div>
        <div class="form-section" style="margin-bottom:18px">
            <label class="form-label">Renk</label>
            <div class="color-swatches" id="gameColorSwatches">
                ${GAME_COLORS.map((c, i) => `<div class="color-swatch${i === 0 ? ' selected' : ''}" data-color="${c}" onclick="selectGameColor(this)" style="background:var(--${c})"></div>`).join('')}
            </div>
        </div>
        <div class="form-section" style="margin-bottom:18px">
            <label class="form-label">Kurallar</label>
            <textarea id="newGameRules" class="form-input form-textarea" style="min-height:130px" placeholder="Oyunun kurallarını yaz. Boş bırakırsan Kurallar sayfasında 'standart kural yok' yazar."></textarea>
        </div>
        <div class="form-section" style="margin-bottom:18px">
            <label class="form-label">Nasıl oynanır?</label>
            ${formatChecksHtml('newGameFormats')}
            <p class="card-sub" style="margin:8px 0 0">Maç eklerken sadece burada işaretlediklerin görünür. Örn: Pişti için sadece "Bireysel" ve "1v1".</p>
        </div>
        <div class="form-section" style="margin-bottom:18px">
            <label class="form-label">Kazanan nasıl belirlensin?</label>
            ${winModeSelectHtml('newGameWinMode', 'manual')}
            <p class="card-sub" style="margin:8px 0 0">Puanlı seçeneklerde maç eklerken puanları girersin, kazanan otomatik bulunur.</p>
        </div>
        <div class="form-section" style="margin-bottom:18px">
            <label class="form-label">Oyun seçenekleri <span style="font-size:12px;color:var(--muted);font-weight:500">(opsiyonel)</span></label>
            <p class="card-sub" style="margin:-4px 0 12px">Bu oyun için maç eklerken doldurulacak alanlar. Örn: "Pişti sayısı" (sayı) veya "Koz" (seçenek listesi: Kupa, Maça, Karo, Sinek).</p>
            <div id="newGameFields" class="field-list"></div>
            <button type="button" class="btn btn-ghost btn-sm" onclick="addFieldRow('newGameFields')"><i class="fas fa-plus"></i> Seçenek ekle</button>
        </div>
        <button class="btn btn-primary btn-sm" onclick="addNewGame()"><i class="fas fa-plus"></i> Oyunu Ekle</button>

        <div style="display:flex;flex-direction:column;gap:8px;margin-top:24px">
            ${(state.games || []).length === 0
                ? '<p style="color:var(--text-muted);font-size:13px">Henüz özel oyun eklenmemiş.</p>'
                : sortedGames().filter(g => !g.builtin).map(g => `
                <div class="admin-match-row">
                    <span style="width:18px;height:18px;border-radius:6px;border:2px solid var(--line);background:var(--${g.color});flex-shrink:0"></span>
                    <span style="flex:1;font-weight:700;font-size:14px">${g.emoji ? g.emoji + ' ' : ''}${esc(g.name)}
                        <small style="font-weight:500;color:var(--muted);margin-left:6px">${g.count} maç · ${g.rules ? 'kuralları var' : 'standart kural yok'} · ${g.formats.map(f => ({ teams: '2v2', individual: 'Bireysel', duel: '1v1' }[f])).join('/')} · ${g.fields.length} seçenek · ${{ manual: 'manuel kazanan', high: 'yüksek puan', low: 'düşük puan' }[g.winMode]}</small></span>
                    <button class="btn-icon btn" onclick="openGameRulesModal('${g.key}')" title="Kuralları düzenle" style="color:var(--blue)"><i class="fas fa-pen"></i></button>
                    <button class="btn-icon btn" onclick="confirmDeleteGame('${g.key}')" title="Oyunu sil" style="color:var(--red)"><i class="fas fa-trash-alt"></i></button>
                </div>`).join('')}
        </div>
    </div>

    <!-- Maç Yönetimi -->
    <div class="card admin-section acc ${accOpen('matches')}" data-acc="matches">
        <div class="card-title acc-head" onclick="toggleAcc('matches', event)">
            <span style="flex:1"><i class="fas fa-scroll"></i> Maç Yönetimi <span style="color:var(--text-muted);font-size:13px;font-weight:400">(${matches.length} maç)</span></span>
            <button class="btn btn-primary btn-sm" onclick="navigate('add-match')">
                <i class="fas fa-plus"></i> Yeni Maç
            </button>
            <i class="fas fa-chevron-down acc-chev"></i>
        </div>
        ${matches.length === 0
            ? '<div class="empty-state" style="padding:32px"><div class="empty-icon"><i class="fas fa-scroll"></i></div><div class="empty-title">Maç yok</div></div>'
            : `<div style="display:flex;flex-direction:column;gap:8px;max-height:520px;overflow-y:auto">
                ${matches.map(m => {
                const { day, month, year } = formatDate(m.date);
                const teams = buildMatchTeamsText(m, players);
                const winner = buildWinnerText(m, players);
                const gtClass = (m.gameType || '').toLowerCase().replace('ı', 'i');
                return `<div class="admin-match-row">
                        <div style="text-align:center;min-width:42px">
                            <div style="font-size:17px;font-weight:800;line-height:1">${day}</div>
                            <div style="font-size:10px;color:var(--text-muted)">${month} ${year}</div>
                        </div>
                        <div style="flex:1;min-width:0">
                            <div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${teams}</div>
                            <div style="display:flex;gap:6px;margin-top:4px;align-items:center;flex-wrap:wrap">
                                ${gameBadge(m.gameType)}
                                <span class="badge ${m.format === 'teams' ? 'badge-teams' : 'badge-individual'}">${formatLabel(m.format, m.variant)}</span>
                                <span style="font-size:11px;color:var(--green);font-weight:600"><i class="fas fa-crown"></i> ${winner}</span>
                            </div>
                        </div>
                        <div style="display:flex;gap:6px;flex-shrink:0">
                            <button class="btn-icon btn" onclick="openEditMatchModal('${m.id}')" title="Düzenle" style="color:var(--blue)">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn-icon btn" onclick="confirmDelete('${m.id}')" title="Sil" style="color:var(--red)">
                                <i class="fas fa-trash-alt"></i>
                            </button>
                        </div>
                    </div>`;
            }).join('')}
            </div>`}
    </div>`;
}

function initAdminColorSwatches() {
    const swatches = document.querySelectorAll('.color-swatch');
    if (swatches.length > 0) swatches[0].classList.add('selected');
}

function selectPlayerColor(el) {
    document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('selected'));
    el.classList.add('selected');
    document.getElementById('newPlayerColor').value = el.dataset.color;
}

async function addNewPlayer() {
    const nameEl = document.getElementById('newPlayerName');
    const name = nameEl?.value?.trim();
    const color = document.getElementById('newPlayerColor')?.value || PLAYER_COLORS[0];
    if (!name) { showToast('Oyuncu adı girin', 'error'); return; }
    if (state.players.find(p => p.name.toLowerCase() === name.toLowerCase())) {
        showToast('Bu isimde oyuncu zaten var', 'error'); return;
    }
    try {
        await addPlayer(name, color);
        showToast(`${name} eklendi! 🎉`, 'success');
        if (nameEl) nameEl.value = '';
    } catch (e) {
        showToast('Eklenemedi: ' + e.message, 'error');
    }
}

// ─── OYUN YÖNETİMİ ────────────────────────────────────────────
let newGameColor = GAME_COLORS[0];

function selectGameColor(el) {
    document.querySelectorAll('#gameColorSwatches .color-swatch').forEach(s => s.classList.remove('selected'));
    el.classList.add('selected');
    newGameColor = el.dataset.color;
}

const GAME_EMOJIS = ['🃏', '🎲', '♟️', '🎯', '🎴', '🧩', '⚽', '🏓', '🎱', '🧠'];

function pickEmoji(inputId, emoji) {
    const el = document.getElementById(inputId);
    if (el) el.value = emoji;
}

// Girilen metinden yalnızca ilk emoji/karakter (grapheme) alınır
function cleanEmoji(raw) {
    const t = (raw || '').trim();
    if (!t) return '';
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
        const first = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(t)][0];
        return first ? first.segment : '';
    }
    return Array.from(t)[0] || '';
}

// Kural alanı boşsa o oyunun standart kuralı yok demektir
function readRules(textareaId) {
    const text = (document.getElementById(textareaId)?.value || '').trim();
    return text || null;
}

async function addNewGame() {
    const name = (document.getElementById('newGameName')?.value || '').trim().replace(/\s+/g, ' ');
    if (name.length < 2) { showToast('Oyun adı en az 2 karakter olmalı', 'error'); return; }
    const key = slugify(name);
    const lower = name.toLocaleLowerCase('tr-TR');
    if (!key || allGames().some(g => g.key === key || g.name.toLocaleLowerCase('tr-TR') === lower || slugify(g.name) === key)) {
        showToast('Bu isimde bir oyun zaten var', 'error');
        return;
    }
    const rules = readRules('newGameRules');
    const emoji = cleanEmoji(document.getElementById('newGameEmoji')?.value);
    const fr = readFields('newGameFields');
    if (!fr.ok) return;
    const formats = readFormatChecks('newGameFormats');
    if (!formats.length) { showToast('En az bir oynanış şekli seç', 'error'); return; }
    try {
        await addGame(key, { name, color: newGameColor, rules, emoji, fields: fr.fields, formats, winMode: document.getElementById('newGameWinMode')?.value || 'manual' });
        newGameColor = GAME_COLORS[0];
        showToast(`${name} eklendi`, 'success');
    } catch (e) {
        console.error(e);
        showToast('Oyun eklenemedi. Firestore kurallarında "games" koleksiyonuna yazma izni var mı?', 'error');
    }
}

function confirmDeleteGame(key) {
    const g = gameByKey(key);
    if (!g || g.builtin) return;
    const count = state.matches.filter(m => (m.gameType || '').toLowerCase() === key).length;
    if (count > 0) {
        showToast(`${g.name} oyununa ait ${count} maç var. Önce o maçları sil ya da başka oyuna taşı.`, 'error');
        return;
    }
    const modal = document.getElementById('deleteModal');
    modal.querySelector('.modal-header h3').innerHTML = '<i class="fas fa-trash-alt"></i> Oyunu Sil';
    modal.querySelector('.modal-body p').innerHTML = `<strong>${esc(g.name)}</strong> oyununu ve kurallarını silmek istediğinizden emin misiniz?`;
    modal.classList.add('open');
    document.getElementById('confirmDeleteBtn').onclick = async () => {
        try {
            await deleteGame(key);
            closeDeleteModal();
            showToast(`${g.name} silindi`, 'success');
        } catch (e) { showToast('Silinemedi', 'error'); }
    };
}

function openGameRulesModal(key) {
    const g = gameByKey(key);
    if (!g || g.builtin) return;
    document.getElementById('gameModalContent').innerHTML = `
        <div class="modal-header">
            <h3>${g.emoji ? g.emoji + ' ' : ''}${esc(g.name)}</h3>
            <button class="modal-close" onclick="closeGameModal()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
            <label class="form-label">Emoji</label>
            <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:20px">
                <input type="text" id="editGameEmoji" class="form-input" value="${esc(g.emoji)}" placeholder="🃏" style="width:80px;text-align:center;font-size:22px;padding:8px">
                <div class="emoji-picks">${GAME_EMOJIS.map(e => `<button type="button" class="emoji-pick" onclick="pickEmoji('editGameEmoji','${e}')">${e}</button>`).join('')}</div>
            </div>
            <label class="form-label">Kurallar <span style="font-size:12px;color:var(--muted);font-weight:500">(boş bırakırsan standart kural yok yazar)</span></label>
            <textarea id="editGameRules" class="form-input form-textarea" style="min-height:160px">${esc(g.rules || '')}</textarea>
            <label class="form-label" style="margin-top:20px">Nasıl oynanır?</label>
            ${formatChecksHtml('editGameFormats', g.formats)}
            <label class="form-label" style="margin-top:20px">Kazanan nasıl belirlensin?</label>
            ${winModeSelectHtml('editGameWinMode', g.winMode)}
            <p class="card-sub" style="margin:6px 0 0">Değişiklik yalnızca bundan sonra eklenecek maçları etkiler.</p>
            <label class="form-label" style="margin-top:20px">Oyun seçenekleri</label>
            <div id="editGameFields" class="field-list">${fieldRowsHtml(g.fields)}</div>
            <button type="button" class="btn btn-ghost btn-sm" onclick="addFieldRow('editGameFields')"><i class="fas fa-plus"></i> Seçenek ekle</button>
        </div>
        <div class="modal-footer">
            <button class="btn btn-ghost" onclick="closeGameModal()">İptal</button>
            <button class="btn btn-primary" onclick="saveGameRules('${g.key}')"><i class="fas fa-save"></i> Kaydet</button>
        </div>`;
    document.getElementById('gameModal').classList.add('open');
}

async function saveGameRules(key) {
    const rules = readRules('editGameRules');
    const emoji = cleanEmoji(document.getElementById('editGameEmoji')?.value);
    const fr = readFields('editGameFields');
    if (!fr.ok) return;
    const formats = readFormatChecks('editGameFormats');
    if (!formats.length) { showToast('En az bir oynanış şekli seç', 'error'); return; }
    try {
        await updateGame(key, { rules, emoji, fields: fr.fields, formats, winMode: document.getElementById('editGameWinMode')?.value || 'manual' });
        closeGameModal();
        showToast('Oyun güncellendi', 'success');
    } catch (e) { showToast('Kaydedilemedi', 'error'); }
}

function closeGameModal(e) {
    if (e && e.target !== document.getElementById('gameModal')) return;
    document.getElementById('gameModal').classList.remove('open');
}

// ─── Eş ayarları ──────────────────────────────────────────────
function coupleOptions() {
    return '<option value="">Oyuncu seç</option>' + state.players.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
}

function coupleList() {
    const seen = new Set(), out = [];
    state.players.forEach(a => {
        const b = state.players.find(p => p.id === a.partnerId);
        if (!b || seen.has(a.id) || seen.has(b.id)) return;
        seen.add(a.id); seen.add(b.id);
        out.push([a, b]);
    });
    return out;
}

async function addCouple() {
    const a = document.getElementById('coupleA')?.value;
    const b = document.getElementById('coupleB')?.value;
    if (!a || !b) { showToast('İki oyuncu seç', 'error'); return; }
    if (a === b) { showToast('Farklı iki oyuncu seçmelisin', 'error'); return; }
    try {
        // Önceki eşlikleri temizle (herkesin tek eşi olur)
        for (const id of [a, b]) {
            const old = state.players.find(p => p.id === id)?.partnerId;
            if (old && old !== a && old !== b) await updatePlayer(old, { partnerId: null });
        }
        await updatePlayer(a, { partnerId: b });
        await updatePlayer(b, { partnerId: a });
        showToast('Eş ayarlandı ❤️', 'success');
    } catch (e) {
        console.error(e);
        showToast('Hata: Eş ayarlanamadı', 'error');
    }
}

async function removeCouple(id) {
    const p = state.players.find(x => x.id === id);
    if (!p) return;
    try {
        if (p.partnerId) await updatePlayer(p.partnerId, { partnerId: null });
        await updatePlayer(id, { partnerId: null });
        showToast('Eşlik kaldırıldı');
    } catch (e) {
        console.error(e);
        showToast('Hata: kaldırılamadı', 'error');
    }
}

function confirmDeletePlayer(id, name) {
    const modal = document.getElementById('deleteModal');
    modal.querySelector('.modal-header h3').innerHTML = '<i class="fas fa-trash-alt"></i> Oyuncuyu Sil';
    const body = modal.querySelector('.modal-body p');
    body.innerHTML = `<strong>${name}</strong> oyuncusunu silmek istediğinizden emin misiniz?<br><span style="color:var(--text-muted);font-size:13px">Oyuncunun maç kaydı silinmez, sadece isim listesinden çıkarılır.</span>`;
    modal.classList.add('open');
    document.getElementById('confirmDeleteBtn').onclick = async () => {
        try {
            await deletePlayer(id);
            closeDeleteModal();
            showToast(`${name} silindi`, 'success');
        } catch (e) { showToast('Silinemedi', 'error'); }
    };
}
