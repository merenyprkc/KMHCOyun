// js/match-edit.js - Maç düzenleme penceresi

// ─── EDIT MATCH MODAL ────────────────────────────────────────
function openEditMatchModal(matchId) {
    const match = state.matches.find(m => m.id === matchId);
    if (!match) return;
    state.editForm = {
        id: matchId,
        date: match.date || '',
        gameType: match.gameType || null,
        format: match.format || null,
        variant: match.variant || null,
        team1: [...(match.team1 || [])],
        team2: [...(match.team2 || [])],
        indivPlayers: match.format === 'individual' ? [...(match.players || [])] : [],
        winnerTeam: match.winnerTeam || null,
        winnerPlayerId: match.format === 'individual' ? (match.winners?.[0] || null) : null,
        notes: match.notes || '',
        handCount: match.handCount || 0,
        options: { ...(match.options || {}) },
        city: match.city || '',
        cafe: match.cafe || '',
        stakes: match.stakes || { type: 'Yok', amount: 0, payer: '', note: '' },
        spectators: match.spectators || []
    };
    document.getElementById('editMatchContent').innerHTML = buildEditMatchHTML();
    document.getElementById('editMatchModal').classList.add('open');
    setTimeout(initEditFormSelections, 60);
}

function buildEditMatchHTML() {
    const { date, format, notes } = state.editForm;
    return `
    <div class="modal-header">
        <h3><i class="fas fa-edit" style="color:var(--blue)"></i> Maç Düzenle</h3>
        <button class="modal-close" onclick="closeEditMatchModal()"><i class="fas fa-times"></i></button>
    </div>
    <div class="modal-body">
        <div class="form-section">
            <label class="form-label">Tarih</label>
            <div style="display:flex; gap:10px; align-items:center;">
                <input type="date" id="editMatchDate" class="form-input" value="${date === 'Bilinmeyen' || String(date).includes('04-04') ? '' : date}" ${date === 'Bilinmeyen' || String(date).includes('04-04') ? 'disabled' : ''}>
                <label style="display:flex; align-items:center; gap:6px; color:var(--text-primary); cursor:pointer;">
                    <input type="checkbox" id="editMatchDateUnknown" ${date === 'Bilinmeyen' || String(date).includes('04-04') ? 'checked' : ''} onchange="document.getElementById('editMatchDate').disabled = this.checked; if(this.checked) document.getElementById('editMatchDate').value=''"> 
                    Bilinmeyen
                </label>
            </div>
        </div>
        <div class="form-section">
            <label class="form-label">Oyun</label>
            <div class="option-group" id="editGameTypeBtns">
                ${gameOptionButtons('editSelectGameType')}
            </div>
        </div>
        <div class="form-section" id="editCustomFields" style="display:none"></div>
        <div class="form-section">
            <label class="form-label">Format</label>
            <div class="option-group" id="editFormatBtns"></div>
        </div>

        <div id="editTeamSection" style="display:none">
            <div class="form-section">
                <label class="form-label">Takım Ataması</label>
                <div class="teams-grid">
                    <div class="team-box">
                        <div class="team-box-header team1-header"><i class="fas fa-shield-alt"></i> Takım 1</div>
                        <div class="team-slots" id="editTeam1Slots"></div>
                    </div>
                    <div class="vs-divider">VS</div>
                    <div class="team-box">
                        <div class="team-box-header team2-header"><i class="fas fa-shield-alt"></i> Takım 2</div>
                        <div class="team-slots" id="editTeam2Slots"></div>
                    </div>
                </div>
                <div class="player-pool">
                    <div class="player-pool-title">Oyuncular — Tıkla: T1 → T2 → Havuz</div>
                    <div class="player-pool-grid" id="editPlayerPool"></div>
                </div>
            </div>
            <div class="form-section" id="editWinnerTeamSection" style="display:none">
                <label class="form-label">Kazanan Takım</label>
                <div class="winner-selection">
                    <button class="winner-btn" onclick="editSelectWinnerTeam('team1')"><i class="fas fa-crown"></i> Takım 1</button>
                    <button class="winner-btn" onclick="editSelectWinnerTeam('team2')"><i class="fas fa-crown"></i> Takım 2</button>
                    <button class="winner-btn" onclick="editSelectWinnerTeam('draw')">🤝 Berabere</button>
                </div>
            </div>
        </div>

        <div id="editIndivSection" style="display:none">
            <div class="form-section">
                <label class="form-label">Oynayan Oyuncular</label>
                <div class="individual-players-grid" id="editIndivPlayerBtns"></div>
            </div>
            <div class="form-section" id="editWinnerPlayerSection" style="display:none">
                <label class="form-label">Kazanan</label>
                <div class="winner-selection" id="editWinnerPlayerBtns"></div>
            </div>
        </div>

        <div id="editExtraSettingsSection" style="margin-top:24px; border-top:1px solid var(--border); padding-top:16px;">
            <div class="form-section" id="editHandCountWrap">
                <label class="form-label">Oynanan El Sayısı</label>
                <input type="number" inputmode="numeric" id="editMatchHandCount" class="form-input" value="${state.editForm.handCount || ''}" min="1">
            </div>

            <div class="form-section">
                <label class="form-label">Lokasyon ve Yancılar</label>
                <div style="display:flex; gap:10px; margin-bottom:8px">
                    <select id="editMatchCity" class="form-input" style="flex:1">
                        <option value="">Şehir Seç</option>
                        <option value="Konya" ${state.editForm.city === 'Konya' ? 'selected' : ''}>Konya</option>
                        <option value="Elazığ" ${state.editForm.city === 'Elazığ' ? 'selected' : ''}>Elazığ</option>
                        <option value="Diğer" ${state.editForm.city === 'Diğer' ? 'selected' : ''}>Diğer</option>
                    </select>
                    <input type="text" id="editMatchCafe" class="form-input" placeholder="Kafe Adı / Konum" value="${state.editForm.cafe || ''}" style="flex:2">
                </div>
                <div class="option-group" id="editMatchSpectatorsBtns" style="flex-wrap:wrap; margin-top:12px; max-height:100px; overflow-y:auto; padding:4px;"></div>
            </div>

            <div class="form-section">
                <label class="form-label">İddia Durumu</label>
                <select id="editMatchStakesType" class="form-input" onchange="window.toggleEditStakesForm(this.value)">
                    <option value="Yok" ${state.editForm.stakes.type === 'Yok' ? 'selected' : ''}>Yok</option>
                    <option value="Hesabına" ${state.editForm.stakes.type === 'Hesabına' ? 'selected' : ''}>Hesabına</option>
                    <option value="Diğer" ${state.editForm.stakes.type === 'Diğer' ? 'selected' : ''}>Diğer</option>
                </select>
                <div id="editStakesDetailSection" style="display:${state.editForm.stakes.type !== 'Yok' && state.editForm.stakes.type ? 'block' : 'none'}; padding:12px; margin-top:8px; background:var(--row); border-radius:var(--radius-sm); border:2px solid var(--line);">
                    <div id="editStakesHesabina" style="display:${state.editForm.stakes.type === 'Hesabına' ? 'flex' : 'none'}; flex-direction:column; gap:8px;">
                        <div>
                            <label class="form-label" style="font-size: 11px;">Hesap Tutarı (₺)</label>
                            <input type="number" inputmode="numeric" id="editStakesAmount" class="form-input" value="${state.editForm.stakes.amount || ''}" min="0">
                        </div>
                        <div>
                            <label class="form-label" style="font-size: 11px;">Ödeyen / Taraf</label>
                            <input type="text" id="editStakesPayer" class="form-input" value="${state.editForm.stakes.payer || ''}">
                        </div>
                    </div>
                    <div id="editStakesDiger" style="display:${state.editForm.stakes.type === 'Diğer' ? 'block' : 'none'};">
                        <label class="form-label" style="font-size: 11px;">İddia Notu</label>
                        <input type="text" id="editStakesNote" class="form-input" value="${state.editForm.stakes.note || ''}">
                    </div>
                </div>
            </div>
        </div>

        <div class="form-section">
            <label class="form-label">Notlar (opsiyonel)</label>
            <textarea id="editMatchNotes" class="form-input form-textarea" placeholder="Notlar...">${notes}</textarea>
        </div>
    </div>
    <div class="modal-footer">
        <button class="btn btn-ghost" onclick="closeEditMatchModal()">İptal</button>
        <button class="btn btn-primary" onclick="saveEditMatch()"><i class="fas fa-save"></i> Kaydet</button>
    </div>`;
}

function initEditFormSelections() {
    const ef = state.editForm;
    if (!ef) return;
    // Okey türü
    document.querySelectorAll('#editGameTypeBtns .option-btn').forEach(b => {
        b.classList.toggle('selected', b.dataset.value === ef.gameType);
    });
    // Format
    renderEditFormatButtons();
    // Sections göster
    document.getElementById('editTeamSection').style.display = ef.format === 'teams' ? 'block' : 'none';
    document.getElementById('editIndivSection').style.display = ef.format === 'individual' ? 'block' : 'none';
    renderEditPlayerPool();
    renderEditIndivPlayers();
    renderEditSpectatorsPool();
    syncEditGameMode();
}

function syncEditGameMode() {
    const ef = state.editForm;
    if (!ef) return;
    renderEditFormatButtons();
    const custom = isCustomGame(ef.gameType);
    const fields = gameFields(ef.gameType);
    const sec = document.getElementById('editCustomFields');
    if (sec) {
        if (custom && fields.length) {
            sec.style.display = 'block';
            sec.innerHTML = `<label class="form-label">${esc(gameLabel(ef.gameType))} seçenekleri</label>` + renderCustomFieldInputs(fields, ef.options, 'ecf_');
        } else { sec.style.display = 'none'; sec.innerHTML = ''; }
    }
    const hand = document.getElementById('editHandCountWrap');
    if (hand) hand.style.display = custom ? 'none' : '';
}

function editSelectGameType(btn) {
    document.querySelectorAll('#editGameTypeBtns .option-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    state.editForm.gameType = btn.dataset.value;
    state.editForm.options = {};
    syncEditGameMode();
}

function renderEditFormatButtons() {
    const ef = state.editForm;
    const cur = formatKeyOf(ef.format, ef.variant);
    const keys = [...new Set([...gameFormats(ef.gameType), cur])];
    document.getElementById('editFormatBtns').innerHTML = FORMAT_OPTIONS.filter(o => keys.includes(o[0]))
        .map(([k, l]) => `<button class="option-btn ${cur === k ? 'selected' : ''}" data-value="${k}" onclick="editSelectFormat('${k}')">${l}</button>`).join('');
}

function editSelectFormat(key) {
    const fmt = key === 'teams' ? 'teams' : 'individual';
    state.editForm.variant = key === 'duel' ? 'duel' : null;
    state.editForm.format = fmt;
    state.editForm.team1 = [];
    state.editForm.team2 = [];
    state.editForm.indivPlayers = [];
    state.editForm.spectators = [];
    state.editForm.winnerTeam = null;
    state.editForm.winnerPlayerId = null;
    renderEditFormatButtons();
    document.getElementById('editTeamSection').style.display = fmt === 'teams' ? 'block' : 'none';
    document.getElementById('editIndivSection').style.display = fmt === 'individual' ? 'block' : 'none';
    renderEditPlayerPool();
    renderEditIndivPlayers();
    renderEditSpectatorsPool();
}

function renderEditPlayerPool() {
    const pool = document.getElementById('editPlayerPool');
    if (!pool) return;
    if (!state.editForm.spectators) state.editForm.spectators = [];
    const { team1, team2, spectators } = state.editForm;
    pool.innerHTML = playersByMatchCount().map(p => {
        const inT1 = team1.includes(p.id), inT2 = team2.includes(p.id);
        const inSpecs = spectators.includes(p.id);
        const cls = inT1 ? 'in-team1' : inT2 ? 'in-team2' : inSpecs ? 'in-specs' : '';
        const label = inT1 ? 'T1' : inT2 ? 'T2' : inSpecs ? 'Yancı' : '';
        return `<button class="pool-player-btn ${cls}" onclick="editCyclePlayerTeam('${p.id}')">
            ${avatarHtml(p, 24)} ${p.name} ${label ? `<span class="pool-badge">${label}</span>` : ''}
        </button>`;
    }).join('');
    ['team1', 'team2'].forEach((t, i) => {
        const el = document.getElementById(`editTeam${i + 1}Slots`);
        if (!el) return;
        el.innerHTML = [0, 1].map(j => {
            const pid = state.editForm[t][j];
            const pl = pid ? state.players.find(p => p.id === pid) : null;
            return pl
                ? `<div class="player-slot filled">${avatarHtml(pl, 28)} ${pl.name}</div>`
                : `<div class="player-slot"><i class="fas fa-user-plus" style="opacity:0.4;margin-right:6px"></i> Oyuncu ekle</div>`;
        }).join('');
    });
    const winSec = document.getElementById('editWinnerTeamSection');
    if (winSec) winSec.style.display = team1.length === 2 && team2.length === 2 ? 'block' : 'none';
    document.querySelectorAll('#editWinnerTeamSection .winner-btn').forEach((b, i) => {
        b.classList.toggle('selected', ['team1', 'team2', 'draw'][i] === state.editForm.winnerTeam);
    });
}

function editCyclePlayerTeam(playerId) {
    if (!state.editForm.spectators) state.editForm.spectators = [];
    const { team1, team2, spectators } = state.editForm;
    const inT1 = team1.includes(playerId), inT2 = team2.includes(playerId), inSpecs = spectators.includes(playerId);

    if (!inT1 && !inT2 && !inSpecs) {
        if (team1.length < 2) state.editForm.team1.push(playerId);
        else if (team2.length < 2) state.editForm.team2.push(playerId);
        else state.editForm.spectators.push(playerId);
    } else if (inT1) {
        state.editForm.team1 = team1.filter(id => id !== playerId);
        if (state.editForm.team2.length < 2) state.editForm.team2.push(playerId);
        else state.editForm.spectators.push(playerId);
    } else if (inT2) {
        state.editForm.team2 = team2.filter(id => id !== playerId);
        state.editForm.spectators.push(playerId);
    } else if (inSpecs) {
        state.editForm.spectators = spectators.filter(id => id !== playerId);
    }
    renderEditPlayerPool();
}

function renderEditSpectatorsPool() {
    const pool = document.getElementById('editMatchSpectatorsBtns');
    if (!pool) return;
    const { format, team1, team2, indivPlayers, spectators } = state.editForm;
    let playingIds = [];
    if (format === 'teams') playingIds = [...team1, ...team2];
    if (format === 'individual') playingIds = [...indivPlayers];

    let selected = Array.from(pool.querySelectorAll('.selected')).map(b => b.dataset.id);
    if (spectators) {
        selected = [...new Set([...selected, ...spectators])];
    }

    pool.innerHTML = playersByMatchCount().filter(p => !playingIds.includes(p.id)).map(p => {
        const isSel = selected.includes(p.id);
        return `<button class="option-btn ${isSel ? 'selected' : ''}" style="padding:6px 12px;font-size:12px;flex:none;" data-id="${p.id}" onclick="this.classList.toggle('selected'); toggleEditSpectatorDOM('${p.id}')">
            ${p.name}
        </button>`;
    }).join('');
}

window.toggleEditSpectatorDOM = function (pid) {
    if (!state.editForm.spectators) state.editForm.spectators = [];
    const idx = state.editForm.spectators.indexOf(pid);
    if (idx > -1) {
        state.editForm.spectators.splice(idx, 1);
    } else {
        state.editForm.spectators.push(pid);
    }
    renderEditPlayerPool();
}

function editSelectWinnerTeam(team) {
    state.editForm.winnerTeam = team;
    document.querySelectorAll('#editWinnerTeamSection .winner-btn').forEach((b, i) => {
        b.classList.toggle('selected', ['team1', 'team2', 'draw'][i] === team);
    });
}

function renderEditIndivPlayers() {
    const el = document.getElementById('editIndivPlayerBtns');
    if (!el) return;
    el.innerHTML = playersByMatchCount().map(p => {
        const sel = state.editForm.indivPlayers.includes(p.id);
        return `<button class="indiv-player-btn ${sel ? 'selected' : ''}" onclick="editToggleIndivPlayer('${p.id}')">
            ${avatarHtml(p, 24)} ${p.name}
        </button>`;
    }).join('');
    renderEditWinnerButtons();
}

function editToggleIndivPlayer(playerId) {
    const arr = state.editForm.indivPlayers;
    if (arr.includes(playerId)) {
        state.editForm.indivPlayers = arr.filter(id => id !== playerId);
        if (state.editForm.winnerPlayerId === playerId) state.editForm.winnerPlayerId = null;
    } else {
        if (state.editForm.variant === 'duel' && arr.length >= 2) { showToast('1v1 maçta sadece 2 oyuncu olur', 'error'); return; }
        state.editForm.indivPlayers.push(playerId);
        // Bireysel oyunda da, oynayan kişiyi yancılardan çıkaralım.
        if (state.editForm.spectators && state.editForm.spectators.includes(playerId)) {
            state.editForm.spectators = state.editForm.spectators.filter(id => id !== playerId);
        }
    }
    renderEditIndivPlayers();
    renderEditSpectatorsPool();
}

function renderEditWinnerButtons() {
    const sec = document.getElementById('editWinnerPlayerSection');
    const el = document.getElementById('editWinnerPlayerBtns');
    if (!sec || !el) return;
    const sel = state.editForm.indivPlayers;
    sec.style.display = sel.length >= 2 ? 'block' : 'none';
    el.innerHTML = sel.map(pid => {
        const p = state.players.find(pl => pl.id === pid);
        const isW = state.editForm.winnerPlayerId === pid;
        return `<button class="winner-btn ${isW ? 'selected' : ''}" onclick="editSelectWinnerPlayer('${pid}')">
            ${avatarHtml(p, 24)} ${p?.name}
        </button>`;
    }).join('');
}

function editSelectWinnerPlayer(pid) {
    state.editForm.winnerPlayerId = pid;
    renderEditWinnerButtons();
}

async function saveEditMatch() {
    const ef = state.editForm;
    if (!ef) return;
    let date = document.getElementById('editMatchDate')?.value;
    if (document.getElementById('editMatchDateUnknown')?.checked) date = 'Bilinmeyen';
    const notes = document.getElementById('editMatchNotes')?.value || '';
    if (!date) { showToast('Tarih seçin', 'error'); return; }
    if (!ef.gameType) { showToast('Oyunu seçin', 'error'); return; }
    if (!ef.format) { showToast('Format seçin', 'error'); return; }
    if (ef.format === 'teams') {
        if (ef.team1.length < 2 || ef.team2.length < 2) { showToast('Her takımda 2 oyuncu olmalı', 'error'); return; }
    } else {
        if (ef.indivPlayers.length < 2) { showToast('En az 2 oyuncu seçin', 'error'); return; }
        if (ef.variant === 'duel' && ef.indivPlayers.length !== 2) { showToast('1v1 maçta tam 2 oyuncu olmalı', 'error'); return; }
    }

    // Otomatik Kazanan (Admin için de geçerli ise autoWinner veya varolanı koru. Edit işleminde score input'ları gelmediği için burada mecburen eski state'i koruyalım veya "Edit için de puanları hesapla" özelliği eklemeliyiz). 
    // Plan gereği edit sayfası gelişmiş hale getirilecek. O zamana kadar autoWinner veya mevcut value korunacak.
    let wT = ef.winnerTeam;
    let wP = ef.winnerPlayerId;

    const data = {
        date,
        gameType: ef.gameType,
        format: ef.format,
        variant: ef.format === 'individual' && ef.variant === 'duel' ? 'duel' : null,
        players: ef.format === 'teams' ? [...ef.team1, ...ef.team2] : ef.indivPlayers,
        team1: ef.format === 'teams' ? ef.team1 : null,
        team2: ef.format === 'teams' ? ef.team2 : null,
        winnerTeam: ef.format === 'teams' ? ef.winnerTeam : null,
        winners: ef.format === 'individual'
            ? [ef.winnerPlayerId]
            : (ef.winnerTeam === 'team1' ? ef.team1 : (ef.winnerTeam === 'team2' ? ef.team2 : [])),
        notes,
        handCount: isCustomGame(ef.gameType) ? 0 : (parseInt(document.getElementById('editMatchHandCount')?.value || '0') || 0),
        options: isCustomGame(ef.gameType) ? readCustomValues(gameFields(ef.gameType), 'ecf_') : {},
        city: document.getElementById('editMatchCity')?.value || '',
        cafe: document.getElementById('editMatchCafe')?.value || '',
        stakes: {
            type: document.getElementById('editMatchStakesType')?.value || 'Yok',
            amount: parseInt(document.getElementById('editStakesAmount')?.value || '0') || 0,
            payer: document.getElementById('editStakesPayer')?.value || '',
            note: document.getElementById('editStakesNote')?.value || ''
        },
        spectators: state.editForm.spectators || []
    };
    try {
        await updateMatch(ef.id, data);
        closeEditMatchModal();
        showToast('Maç güncellendi! ✅', 'success');
    } catch (e) {
        console.error(e);
        showToast('Güncellenemedi: ' + e.message, 'error');
    }
}

function closeEditMatchModal(e) {
    if (e && e.target !== document.getElementById('editMatchModal')) return;
    document.getElementById('editMatchModal').classList.remove('open');
    state.editForm = null;
}
