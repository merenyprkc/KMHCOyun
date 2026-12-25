// js/match-form.js - Maç ekleme formu

// ─── ADD MATCH ────────────────────────────────────────────────
function renderAddMatch() {
    const today = new Date().toISOString().split('T')[0];
    return `
    <div class="page-header">
        <h1 class="page-title">Maç Ekle</h1>
        <p class="page-subtitle">Yeni bir maç sonucunu kaydet</p>
    </div>
    <div class="add-match-container">
        <div class="card">
            <div class="form-section">
                <label class="form-label">Tarih</label>
                <div style="display:flex; gap:10px; align-items:center;">
                    <input type="date" id="matchDate" class="form-input" value="${today}" max="${today}">
                    <label style="display:flex; align-items:center; gap:6px; color:var(--text-primary); cursor:pointer;">
                        <input type="checkbox" id="matchDateUnknown" onchange="document.getElementById('matchDate').disabled = this.checked; if(this.checked) document.getElementById('matchDate').value=''"> 
                        Bilinmeyen
                    </label>
                </div>
            </div>

            <div class="form-section">
                <label class="form-label">Oyun</label>
                <div class="option-group" id="gameTypeBtns">
                    ${gameOptionButtons('selectGameType')}
                </div>
            </div>

            <div class="form-section">
                <label class="form-label">Format</label>
                <div class="option-group" id="formatBtns">${formatButtonsHtml(null)}</div>
            </div>

            <div class="form-section" id="customFieldsSection" style="display:none"></div>

            <!-- Teams Section -->
            <div class="team-assignment-section" id="teamAssignmentSection">
                <div class="form-section">
                    <label class="form-label">Oyuncuları Takımlara Ata</label>
                    <div class="teams-grid">
                        <div class="team-box">
                            <div class="team-box-header team1-header"><i class="fas fa-shield-alt"></i> Takım 1</div>
                            <div class="team-slots" id="team1Slots"></div>
                        </div>
                        <div class="vs-divider">VS</div>
                        <div class="team-box">
                            <div class="team-box-header team2-header"><i class="fas fa-shield-alt"></i> Takım 2</div>
                            <div class="team-slots" id="team2Slots"></div>
                        </div>
                    </div>
                    <div class="player-pool">
                        <div class="player-pool-title">Oyuncular — Atamak için tıkla (T1 → T2 → Havuz)</div>
                        <div class="player-pool-grid" id="playerPool"></div>
                    </div>
                </div>
            </div>

            <!-- Individual Section -->
            <div class="individual-section" id="individualSection">
                <div class="form-section">
                    <label class="form-label">Oynayan Oyuncular</label>
                    <div class="individual-players-grid" id="indivPlayerBtns"></div>
                </div>
            </div>

            <!-- Kazanan (özel oyunlarda elle seçilir) -->
            <div class="form-section" id="winnerTeamSection" style="display:none">
                <label class="form-label">Kazanan takım</label>
                <div class="winner-selection" id="winnerTeamBtns"></div>
            </div>
            <div class="form-section" id="winnerPlayerSection" style="display:none">
                <label class="form-label">Kazanan</label>
                <div class="winner-selection" id="winnerPlayerBtns"></div>
            </div>

            <!-- Ekstra Ayarlar (El, Lokasyon, İddia) -->
            <div id="extraSettingsSection" style="display:none; margin-top:24px; border-top:1px solid var(--border); padding-top:16px;">
                <!-- El Sayısı -->
                <div class="form-section" id="handCountWrap">
                    <label class="form-label">Oynanan El Sayısı</label>
                    <input type="number" inputmode="numeric" id="matchHandCount" class="form-input" placeholder="Kaç el oynandı? (Örn: 11)" min="1">
                </div>

                <!-- Lokasyon ve Yancılar -->
                <div class="form-section">
                    <label class="form-label">Lokasyon ve Yancılar <span style="font-size:11px;color:var(--text-muted);font-weight:400">(Opsiyonel)</span></label>
                    <div style="display:flex; gap:10px; margin-bottom:8px">
                        <select id="matchCity" class="form-input" style="flex:1">
                            <option value="">Şehir Seç</option>
                            <option value="Konya">Konya</option>
                            <option value="Elazığ">Elazığ</option>
                            <option value="Diğer">Diğer</option>
                        </select>
                        <input type="text" id="matchCafe" class="form-input" placeholder="Kafe Adı / Konum" style="flex:2">
                    </div>
                    
                    <label class="form-label" style="font-size: 11px;">Yancılar (Maçta Oynamayanlar)</label>
                    <div class="option-group" id="matchSpectatorsBtns" style="flex-wrap:wrap"></div>
                </div>

                <!-- İddia Durumu -->
                <div class="form-section">
                    <label class="form-label">İddia Durumu <span style="font-size:11px;color:var(--text-muted);font-weight:400">(Opsiyonel)</span></label>
                    <select id="matchStakesType" class="form-input" onchange="window.toggleStakesForm(this.value)">
                        <option value="">Yok</option>
                        <option value="Hesabına">Hesabına</option>
                        <option value="Diğer">Diğer</option>
                    </select>
                    <div id="stakesDetailSection" style="display:none; padding:12px; margin-top:8px; background:var(--row); border-radius:var(--radius-sm); border:2px solid var(--line);">
                        <div id="stakesHesabina" style="display:none; flex-direction:column; gap:8px;">
                            <div>
                                <label class="form-label" style="font-size: 11px;">Hesap Tutarı (₺)</label>
                                <input type="number" inputmode="numeric" id="stakesAmount" class="form-input" placeholder="0" min="0">
                            </div>
                            <div>
                                <label class="form-label" style="font-size: 11px;">Ödeyen / Taraf</label>
                                <input type="text" id="stakesPayer" class="form-input" placeholder="Örn: Kaybedenler, Ali...">
                            </div>
                        </div>
                        <div id="stakesDiger" style="display:none;">
                            <label class="form-label" style="font-size: 11px;">İddia Notu</label>
                            <input type="text" id="stakesNote" class="form-input" placeholder="Örn: Baklavasına, çayına...">
                        </div>
                    </div>
                </div>
            </div>

            <!-- Puan & Ceza Bölümü -->
            <div class="form-section" id="scorePenaltySection" style="display:none">
                <label class="form-label"><i class="fas fa-calculator" style="color:var(--gold)"></i> Puanlar ve Cezalar <span style="color:var(--text-muted);font-weight:400;font-size:11px;font-family:inherit">(opsiyonel)</span></label>
                <div id="scorePenaltyInputs"></div>
            </div>

            <div class="form-section">
                <label class="form-label">Notlar (Opsiyonel)</label>
                <textarea id="matchNotes" class="form-input form-textarea" placeholder="Özel bir durum var mı?"></textarea>
            </div>

            <button class="btn btn-primary" id="submitMatchBtn" onclick="submitMatch()" style="width:100%;padding:14px">
                <i class="fas fa-save"></i> Maçı Kaydet
            </button>
        </div>
    </div>`;
}

function initMatchForm() {
    state.matchForm = {
        date: '', gameType: null, format: null,
        team1: [], team2: [], indivPlayers: [],
        winnerTeam: null, winnerPlayerId: null, notes: '', variant: null
    };
    renderPlayerPool();
    renderIndivPlayers();
}

function formatButtonsHtml(gameKey, curKey) {
    return gameFormats(gameKey).map(k => {
        const label = FORMAT_OPTIONS.find(o => o[0] === k)[1];
        return `<button class="option-btn ${curKey === k ? 'selected' : ''}" data-value="${k}" onclick="selectFormat('${k}')">${label}</button>`;
    }).join('');
}

function selectGameType(btn) {
    document.querySelectorAll('#gameTypeBtns .option-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    state.matchForm.gameType = btn.dataset.value;
    state.matchForm.winnerTeam = null;
    state.matchForm.winnerPlayerId = null;
    // Oyunun izin verdiği formatlar: seçili olan artık geçerli değilse sıfırla, tek seçenek varsa otomatik seç
    const allowed = gameFormats(btn.dataset.value);
    const cur = state.matchForm.format ? formatKeyOf(state.matchForm.format, state.matchForm.variant) : null;
    document.getElementById('formatBtns').innerHTML = formatButtonsHtml(btn.dataset.value, cur);
    if (cur && !allowed.includes(cur)) selectFormat(allowed.length === 1 ? allowed[0] : null);
    else if (!cur && allowed.length === 1) selectFormat(allowed[0]);
    syncGameMode();
}

// Seçilen oyuna göre formu düzenler: özel alanlar, kazanan seçimi, Okey'e özel alanların gizlenmesi
function syncGameMode() {
    const key = state.matchForm.gameType;
    const custom = isCustomGame(key);
    const fields = gameFields(key);
    const sec = document.getElementById('customFieldsSection');
    if (sec) {
        if (custom && fields.length) {
            sec.style.display = 'block';
            sec.innerHTML = `<label class="form-label">${esc(gameLabel(key))} seçenekleri</label>` + renderCustomFieldInputs(fields, {}, 'cf_');
        } else { sec.style.display = 'none'; sec.innerHTML = ''; }
    }
    const hand = document.getElementById('handCountWrap');
    if (hand) hand.style.display = custom ? 'none' : '';
    renderScorePenaltySection();
    renderWinnerTeamButtons();
    renderWinnerButtons();
}

function renderWinnerTeamButtons() {
    const sec = document.getElementById('winnerTeamSection');
    const el = document.getElementById('winnerTeamBtns');
    if (!sec || !el) return;
    const { format, team1, team2, gameType, winnerTeam } = state.matchForm;
    const show = needsManualWinner(gameType) && format === 'teams' && team1.length === 2 && team2.length === 2;
    sec.style.display = show ? 'block' : 'none';
    if (!show) return;
    const names = ids => ids.map(id => state.players.find(p => p.id === id)?.name || '?').join(' & ');
    el.innerHTML = [['team1', team1], ['team2', team2]].map(([k, ids]) =>
        `<button class="winner-btn ${winnerTeam === k ? 'selected' : ''}" onclick="selectWinnerTeam('${k}')"><i class="fas fa-crown"></i> ${esc(names(ids))}</button>`
    ).join('') + `<button class="winner-btn ${winnerTeam === 'draw' ? 'selected' : ''}" onclick="selectWinnerTeam('draw')">🤝 Berabere</button>`;
}

function selectFormat(key) {
    const fmt = key === null ? null : (key === 'teams' ? 'teams' : 'individual');
    state.matchForm.variant = key === 'duel' ? 'duel' : null;
    state.matchForm.format = fmt;
    state.matchForm.team1 = [];
    state.matchForm.team2 = [];
    state.matchForm.indivPlayers = [];
    state.matchForm.spectators = [];
    state.matchForm.winnerTeam = null;
    state.matchForm.winnerPlayerId = null;

    document.querySelectorAll('#formatBtns .option-btn').forEach(b => {
        b.classList.toggle('selected', b.dataset.value === key);
    });

    document.getElementById('teamAssignmentSection').style.display = fmt === 'teams' ? 'block' : 'none';
    document.getElementById('individualSection').style.display = fmt === 'individual' ? 'block' : 'none';
    document.getElementById('extraSettingsSection').style.display = fmt ? 'block' : 'none';

    renderPlayerPool();
    renderIndivPlayers();
    renderScorePenaltySection();
    renderWinnerTeamButtons();
    renderWinnerButtons();
}

window.toggleStakesForm = function (val) {
    const detail = document.getElementById('stakesDetailSection');
    const h = document.getElementById('stakesHesabina');
    const d = document.getElementById('stakesDiger');
    if (!val || val === 'Yok') {
        detail.style.display = 'none';
    } else {
        detail.style.display = 'block';
        h.style.display = val === 'Hesabına' ? 'flex' : 'none';
        d.style.display = val === 'Diğer' ? 'block' : 'none';
    }
}

window.toggleEditStakesForm = function (val) {
    const detail = document.getElementById('editStakesDetailSection');
    const h = document.getElementById('editStakesHesabina');
    const d = document.getElementById('editStakesDiger');
    if (!val || val === 'Yok') {
        detail.style.display = 'none';
    } else {
        detail.style.display = 'block';
        h.style.display = val === 'Hesabına' ? 'flex' : 'none';
        d.style.display = val === 'Diğer' ? 'block' : 'none';
    }
}

function renderSpectatorsPool() {
    const pool = document.getElementById('matchSpectatorsBtns');
    if (!pool) return;
    const { format, team1, team2, indivPlayers, spectators } = state.matchForm;
    let playingIds = [];
    if (format === 'teams') playingIds = [...team1, ...team2];
    if (format === 'individual') playingIds = [...indivPlayers];

    // DOM'da seçili olanlar
    let selected = Array.from(pool.querySelectorAll('.selected')).map(b => b.dataset.id);
    if (spectators) {
        selected = [...new Set([...selected, ...spectators])];
    }

    pool.innerHTML = playersByMatchCount().filter(p => !playingIds.includes(p.id)).map(p => {
        const isSel = selected.includes(p.id);
        return `<button class="option-btn ${isSel ? 'selected' : ''}" style="padding:6px 12px;font-size:12px;flex:none;" data-id="${p.id}" onclick="this.classList.toggle('selected'); toggleSpectatorDOM('${p.id}')">
            ${p.name}
        </button>`;
    }).join('');
}

window.toggleSpectatorDOM = function (pid) {
    if (!state.matchForm.spectators) state.matchForm.spectators = [];
    const idx = state.matchForm.spectators.indexOf(pid);
    if (idx > -1) {
        state.matchForm.spectators.splice(idx, 1);
    } else {
        state.matchForm.spectators.push(pid);
    }
    renderPlayerPool();
}

function renderPlayerPool() {
    const pool = document.getElementById('playerPool');
    if (!pool) return;
    const { team1, team2, spectators } = state.matchForm;
    pool.innerHTML = playersByMatchCount().map(p => {
        const inT1 = team1.includes(p.id);
        const inT2 = team2.includes(p.id);
        const inSpecs = (spectators || []).includes(p.id);
        const cls = inT1 ? 'in-team1' : inT2 ? 'in-team2' : inSpecs ? 'in-specs' : '';
        const label = inT1 ? 'T1' : inT2 ? 'T2' : inSpecs ? 'Yancı' : '';
        return `<button class="pool-player-btn ${cls}" onclick="cyclePlayerTeam('${p.id}')">
            ${avatarHtml(p, 24)}
            ${p.name}
            ${label ? `<span class="pool-badge">${label}</span>` : ''}
        </button>`;
    }).join('');

    // Slot güncelle
    const renderSlots = (teamArr, slotId) => {
        const el = document.getElementById(slotId);
        if (!el) return;
        const slots = [0, 1].map(i => {
            const pid = teamArr[i];
            const pl = pid ? state.players.find(p => p.id === pid) : null;
            return pl
                ? `<div class="player-slot filled">${avatarHtml(pl, 28)} ${pl.name}</div>`
                : `<div class="player-slot"><i class="fas fa-user-plus" style="margin-right:6px;opacity:0.4"></i> Oyuncu ekle</div>`;
        });
        el.innerHTML = slots.join('');
    };
    renderSlots(team1, 'team1Slots');
    renderSlots(team2, 'team2Slots');

    renderScorePenaltySection();
    renderWinnerTeamButtons();
    renderSpectatorsPool();
}

function cyclePlayerTeam(playerId) {
    if (!state.matchForm.spectators) state.matchForm.spectators = [];
    const { team1, team2, spectators } = state.matchForm;
    const inT1 = team1.includes(playerId);
    const inT2 = team2.includes(playerId);
    const inSpecs = spectators.includes(playerId);

    if (!inT1 && !inT2 && !inSpecs) {
        if (team1.length < 2) state.matchForm.team1.push(playerId);
        else if (team2.length < 2) state.matchForm.team2.push(playerId);
        else state.matchForm.spectators.push(playerId);
    } else if (inT1) {
        state.matchForm.team1 = team1.filter(id => id !== playerId);
        if (state.matchForm.team2.length < 2) state.matchForm.team2.push(playerId);
        else state.matchForm.spectators.push(playerId);
    } else if (inT2) {
        state.matchForm.team2 = team2.filter(id => id !== playerId);
        state.matchForm.spectators.push(playerId);
    } else if (inSpecs) {
        state.matchForm.spectators = spectators.filter(id => id !== playerId);
    }

    // Senkronize et ve yeniden çiz
    renderPlayerPool();
}


function selectWinnerTeam(team) {
    state.matchForm.winnerTeam = team;
    renderWinnerTeamButtons();
}

function renderIndivPlayers() {
    const el = document.getElementById('indivPlayerBtns');
    if (!el) return;
    el.innerHTML = playersByMatchCount().map(p => {
        const sel = state.matchForm.indivPlayers.includes(p.id);
        return `<button class="indiv-player-btn ${sel ? 'selected' : ''}" onclick="toggleIndivPlayer('${p.id}')">
            ${avatarHtml(p, 24)} ${p.name}
        </button>`;
    }).join('');
    renderScorePenaltySection();
    renderWinnerButtons();
    renderSpectatorsPool();
}

function toggleIndivPlayer(playerId) {
    const arr = state.matchForm.indivPlayers;
    if (arr.includes(playerId)) {
        state.matchForm.indivPlayers = arr.filter(id => id !== playerId);
        if (state.matchForm.winnerPlayerId === playerId) state.matchForm.winnerPlayerId = null;
    } else {
        if (state.matchForm.variant === 'duel' && arr.length >= 2) { showToast('1v1 maçta sadece 2 oyuncu olur', 'error'); return; }
        state.matchForm.indivPlayers.push(playerId);
    }
    renderIndivPlayers();
}

function renderWinnerButtons() {
    const sec = document.getElementById('winnerPlayerSection');
    const el = document.getElementById('winnerPlayerBtns');
    if (!sec || !el) return;
    const sel = state.matchForm.indivPlayers;
    const show = needsManualWinner(state.matchForm.gameType) && state.matchForm.format === 'individual' && sel.length >= 2;
    sec.style.display = show ? 'block' : 'none';
    if (!show) { el.innerHTML = ''; return; }
    el.innerHTML = sel.map(pid => {
        const p = state.players.find(pl => pl.id === pid);
        const isW = state.matchForm.winnerPlayerId === pid;
        return `<button class="winner-btn ${isW ? 'selected' : ''}" onclick="selectWinnerPlayer('${pid}')">
            ${avatarHtml(p, 24)} ${p?.name}
        </button>`;
    }).join('');
}

function selectWinnerPlayer(pid) {
    state.matchForm.winnerPlayerId = pid;
    renderWinnerButtons();
}

function renderScorePenaltySection() {
    const { format, team1, team2, indivPlayers } = state.matchForm;
    const sec = document.getElementById('scorePenaltySection');
    const el = document.getElementById('scorePenaltyInputs');
    if (!sec || !el) return;
    // Puan/ceza (en düşük puan kazanır) yalnızca hazır Okey türlerine özel
    if (!needsScores(state.matchForm.gameType)) { sec.style.display = 'none'; el.innerHTML = ''; return; }
    const noPenalty = isCustomGame(state.matchForm.gameType);

    // Görüneceği
    const hasTeamPlayers = format === 'teams' && (team1.length > 0 || team2.length > 0);
    const hasIndivPlayers = format === 'individual' && indivPlayers.length > 0;
    if (!hasTeamPlayers && !hasIndivPlayers) { sec.style.display = 'none'; el.innerHTML = ''; return; }

    sec.style.display = 'block';

    if (format === 'teams') {
        // Takım başına tek puan + ceza
        const getName = ids => ids
            .map(pid => state.players.find(p => p.id === pid)?.name || '?')
            .join(' & ');

        const savedT1 = { score: document.getElementById('team_score_t1')?.value || '', penalty: document.getElementById('team_penalty_t1')?.value || '' };
        const savedT2 = { score: document.getElementById('team_score_t2')?.value || '', penalty: document.getElementById('team_penalty_t2')?.value || '' };

        const makeTeamCard = (teamIds, teamKey, label, colorClass, savedVals) => {
            if (teamIds.length === 0) return '';
            const avatars = teamIds.map(pid => avatarHtml(state.players.find(p => p.id === pid) || { name: '?', color: '#888' }, 28)).join('');
            return `<div class="score-team-card">
                <div class="score-team-card-left">
                    <span class="score-team-label ${colorClass}">${label}</span>
                    <div class="score-team-avatars">${avatars}</div>
                    <span class="score-team-names">${getName(teamIds)}</span>
                </div>
                <div class="score-inputs">
                    <div class="score-input-group">
                        <span class="score-input-label">Puan</span>
                        <input type="number" inputmode="numeric" id="team_score_${teamKey}" class="form-input score-num-input"
                               placeholder="0" min="0" value="${savedVals.score}">
                    </div>
                    <div class="score-input-group">
                        <span class="score-input-label">Ceza</span>
                        <input type="number" inputmode="numeric" id="team_penalty_${teamKey}" class="form-input score-num-input"
                               placeholder="0" min="0" value="${savedVals.penalty}">
                    </div>
                </div>
            </div>`;
        };

        el.innerHTML =
            makeTeamCard(team1, 't1', '⚔️ Takım 1', 'team1-label', savedT1) +
            makeTeamCard(team2, 't2', '⚔️ Takım 2', 'team2-label', savedT2);

    } else {
        // Bireysel: oyuncu başına ayrı puan + ceza
        const saved = {};
        indivPlayers.forEach(pid => {
            saved[pid] = {
                score: document.getElementById(`score_${pid}`)?.value || '',
                penalty: document.getElementById(`penalty_${pid}`)?.value || ''
            };
        });

        el.innerHTML = indivPlayers.map(pid => {
            const p = state.players.find(pl => pl.id === pid);
            if (!p) return '';
            return `<div class="score-penalty-row">
                ${avatarHtml(p, 30)}
                <span class="score-player-name">${p.name}</span>
                <div class="score-inputs">
                    <div class="score-input-group">
                        <span class="score-input-label">Puan</span>
                        <input type="number" inputmode="numeric" id="score_${pid}" class="form-input score-num-input"
                               placeholder="0" min="0" value="${saved[pid]?.score || ''}">
                    </div>
                    <div class="score-input-group">
                        <span class="score-input-label">Ceza</span>
                        <input type="number" inputmode="numeric" id="penalty_${pid}" class="form-input score-num-input"
                               placeholder="0" min="0" value="${saved[pid]?.penalty || ''}">
                    </div>
                </div>
            </div>`;
        }).join('');
    }
    if (noPenalty) {
        el.querySelectorAll('[id^="team_penalty_"], [id^="penalty_"]').forEach(i => { i.closest('.score-input-group').style.display = 'none'; });
    }
}

async function submitMatch() {
    const { gameType, format, team1, team2, indivPlayers, winnerTeam, winnerPlayerId } = state.matchForm;
    let date = document.getElementById('matchDate')?.value;
    const isUnknown = document.getElementById('matchDateUnknown')?.checked;
    if (isUnknown) date = 'Bilinmeyen';

    const notes = document.getElementById('matchNotes')?.value || '';

    if (!date) { showToast('Lütfen tarih seçin', 'error'); return; }
    if (!gameType) { showToast('Lütfen oyunu seçin', 'error'); return; }
    if (!format) { showToast('Lütfen format seçin', 'error'); return; }
    const custom = isCustomGame(gameType);

    if (format === 'teams') {
        if (team1.length < 2 || team2.length < 2) { showToast('Her takımda 2 oyuncu olmalı', 'error'); return; }
        if (needsManualWinner(gameType) && !winnerTeam) { showToast('Kazanan takımı seçin', 'error'); return; }
    } else {
        if (indivPlayers.length < 2) { showToast('En az 2 oyuncu seçin', 'error'); return; }
        if (state.matchForm.variant === 'duel' && indivPlayers.length !== 2) { showToast('1v1 maçta tam 2 oyuncu olmalı', 'error'); return; }
        if (needsManualWinner(gameType) && !winnerPlayerId) { showToast('Kazanan oyuncuyu seçin', 'error'); return; }
    }

    const btn = document.getElementById('submitMatchBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';

    // Puan ve cezaları topla
    let scoresData = {};
    let autoWinnerTeam = null;
    let autoWinnerPlayerId = null;

    if (needsManualWinner(gameType)) {
        // Manuel oyunlarda kazanan elle seçilir, puan yok
        autoWinnerTeam = winnerTeam;
        autoWinnerPlayerId = winnerPlayerId;
    } else if (custom) {
        // Puanlı özel oyun: en yüksek / en düşük puan kazanır
        const high = gameWinMode(gameType) === 'high';
        const num = id => parseFloat(document.getElementById(id)?.value || '0') || 0;
        const better = (a, b) => high ? a > b : a < b;
        if (format === 'teams') {
            const s1 = num('team_score_t1'), s2 = num('team_score_t2');
            scoresData.teamScores = { team1: { score: s1, penalty: 0 }, team2: { score: s2, penalty: 0 } };
            autoWinnerTeam = s1 === s2 ? 'draw' : (better(s1, s2) ? 'team1' : 'team2');
        } else {
            const ps = {}; let best = null, tie = false;
            indivPlayers.forEach(pid => {
                const sc = num(`score_${pid}`);
                ps[pid] = { score: sc, penalty: 0 };
                if (best === null || better(sc, best.sc)) { best = { pid, sc }; tie = false; }
                else if (sc === best.sc) tie = true;
            });
            if (tie) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-save"></i> Maçı Kaydet'; showToast('En iyi puan eşit, kazanan belirlenemedi', 'error'); return; }
            scoresData.playerScores = ps;
            autoWinnerPlayerId = best.pid;
        }
    } else if (format === 'teams') {
        // Takım bazlı puan ve ceza
        const sT1 = parseInt(document.getElementById('team_score_t1')?.value || '0') || 0;
        const pT1 = parseInt(document.getElementById('team_penalty_t1')?.value || '0') || 0;
        const totalT1 = sT1 + pT1;

        const sT2 = parseInt(document.getElementById('team_score_t2')?.value || '0') || 0;
        const pT2 = parseInt(document.getElementById('team_penalty_t2')?.value || '0') || 0;
        const totalT2 = sT2 + pT2;

        scoresData.teamScores = {
            team1: { score: sT1, penalty: pT1 },
            team2: { score: sT2, penalty: pT2 }
        };

        if (totalT2 === totalT1) autoWinnerTeam = 'draw';
        else autoWinnerTeam = totalT2 < totalT1 ? 'team2' : 'team1';
    } else {
        // Bireysel bazlı puan ve ceza
        const playerScores = {};
        let minTotal = Infinity;

        indivPlayers.forEach(pid => {
            const s = parseInt(document.getElementById(`score_${pid}`)?.value || '0') || 0;
            const p = parseInt(document.getElementById(`penalty_${pid}`)?.value || '0') || 0;
            const total = s + p;
            playerScores[pid] = { score: s, penalty: p };

            if (total < minTotal) {
                minTotal = total;
                autoWinnerPlayerId = pid;
            }
        });
        scoresData.playerScores = playerScores;
        if (!autoWinnerPlayerId && indivPlayers.length > 0) autoWinnerPlayerId = indivPlayers[0];
    }

    const matchData = {
        date,
        gameType,
        format,
        variant: format === 'individual' && state.matchForm.variant === 'duel' ? 'duel' : null,
        players: format === 'teams' ? [...team1, ...team2] : indivPlayers,
        team1: format === 'teams' ? team1 : null,
        team2: format === 'teams' ? team2 : null,
        winnerTeam: format === 'teams' ? autoWinnerTeam : null,
        winners: format === 'individual' ? [autoWinnerPlayerId] : (autoWinnerTeam === 'team1' ? team1 : (autoWinnerTeam === 'team2' ? team2 : [])),
        notes,
        handCount: custom ? 0 : (parseInt(document.getElementById('matchHandCount')?.value || '0') || 0),
        options: custom ? readCustomValues(gameFields(gameType), 'cf_') : {},
        city: document.getElementById('matchCity')?.value || '',
        cafe: document.getElementById('matchCafe')?.value || '',
        stakes: {
            type: document.getElementById('matchStakesType')?.value || 'Yok',
            amount: parseInt(document.getElementById('stakesAmount')?.value || '0') || 0,
            payer: document.getElementById('stakesPayer')?.value || '',
            note: document.getElementById('stakesNote')?.value || ''
        },
        spectators: Array.from(document.getElementById('matchSpectatorsBtns')?.querySelectorAll('.selected') || []).map(b => b.dataset.id),
        ...scoresData
    };

    try {
        await addMatch(matchData);
        showToast('Maç başarıyla kaydedildi! 🎉', 'success');
        navigate('history');
    } catch (e) {
        console.error(e);
        showToast(e.code === 'permission-denied' ? 'Bu hesabın kayıt yetkisi yok (Firestore kuralları)' : 'Hata: Maç kaydedilemedi', 'error');
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-save"></i> Maçı Kaydet';
    }
}
