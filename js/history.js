// js/history.js - Maç detayı ve maç geçmişi

// ─── MATCH DETAIL MODAL ───────────────────────────────────────
function openMatchDetailModal(matchId) {
    const match = state.matches.find(m => m.id === matchId);
    if (!match) return;

    const { day, month, year } = formatDate(match.date);
    const dateStr = match.date === 'Bilinmeyen' || String(match.date).includes('04-04') ? 'Bilinmeyen Tarih' : `${day} ${month} ${year}`;
    const gtClass = (match.gameType || '').toLowerCase().replace('ı', 'i');

    let spectatorsHtml = '';
    if (match.spectators && match.spectators.length > 0) {
        const specNames = match.spectators.map(id => state.players.find(p => p.id === id)?.name).join(', ');
        spectatorsHtml = `<div style="margin-top:12px; font-size:12px; color:var(--text-muted)"><i class="fas fa-eye"></i> <b>Yancılar:</b> ${specNames}</div>`;
    }

    let stakesHtml = '';
    if (match.stakes && match.stakes.type !== 'Yok' && match.stakes.type) {
        stakesHtml = `<div style="margin-top:8px; padding:12px; background:var(--red-glow); border:2px solid var(--line); border-radius:12px;">
            <div style="color:var(--red); font-size:13px; font-weight:700; margin-bottom:4px"><i class="fas fa-sack-dollar"></i> İddia (${match.stakes.type})</div>
            ${match.stakes.type === 'Hesabına'
                ? `<div style="font-size:12px; color:var(--text-secondary)">Tutar: <b>${match.stakes.amount}₺</b> | Ödeyen: <b>${match.stakes.payer || '?'}</b></div>`
                : `<div style="font-size:12px; color:var(--text-secondary)">Not: <b>${match.stakes.note || '?'}</b></div>`}
        </div>`;
    }

    // Oyun seçenekleri (özel oyunlar)
    let optionsHtml = '';
    const optFields = gameFields(match.gameType).filter(f => match.options && match.options[f.id] !== undefined);
    if (optFields.length) {
        optionsHtml = `<div style="margin-bottom:16px"><div style="font-size:14px;font-weight:700;margin-bottom:6px">Oyun seçenekleri</div><div class="option-chips">${optFields.map(f => `<span class="badge" style="background:var(--card)">${esc(f.label)}: <b>${esc(formatCustomValue(f, match.options[f.id]))}</b></span>`).join('')}</div></div>`;
    }

    // Puan Durumu Tablosu
    let scoreTableHtml = '';
    if (match.teamScores || match.playerScores) {
        scoreTableHtml += `<div style="margin-top:16px"><h4 style="font-size:13px; color:var(--gold); margin-bottom:8px">Puan Durumu</h4>`;
        if (match.format === 'teams' && match.teamScores) {
            scoreTableHtml += `
            <table class="data-table" style="width:100%; font-size:13px; text-align:left; border-collapse:collapse;">
                <tr style="border-bottom:2px dashed var(--border)"><th>Takım</th><th>Puan</th><th>Ceza</th><th>Toplam</th></tr>
                <tr style="border-bottom:2px dashed var(--border)">
                    <td>Takım 1</td>
                    <td>${match.teamScores.team1.score}</td>
                    <td>${match.teamScores.team1.penalty}</td>
                    <td><b>${match.teamScores.team1.score + match.teamScores.team1.penalty}</b></td>
                </tr>
                <tr>
                    <td>Takım 2</td>
                    <td>${match.teamScores.team2.score}</td>
                    <td>${match.teamScores.team2.penalty}</td>
                    <td><b>${match.teamScores.team2.score + match.teamScores.team2.penalty}</b></td>
                </tr>
            </table>`;
        } else if (match.playerScores) {
            scoreTableHtml += `
            <table class="data-table" style="width:100%; font-size:13px; text-align:left; border-collapse:collapse;">
                <tr style="border-bottom:2px dashed var(--border)"><th>Oyuncu</th><th>Puan</th><th>Ceza</th><th>Toplam</th></tr>`;
            for (const [pid, s] of Object.entries(match.playerScores)) {
                const name = state.players.find(p => p.id === pid)?.name || '?';
                scoreTableHtml += `
                <tr style="border-bottom:2px dashed var(--border)">
                    <td>${name}</td>
                    <td>${s.score}</td>
                    <td>${s.penalty}</td>
                    <td><b>${s.score + s.penalty}</b></td>
                </tr>`;
            }
            scoreTableHtml += `</table>`;
        }
        scoreTableHtml += `</div>`;
    }

    document.getElementById('matchDetailContent').innerHTML = `
        <div class="modal-header">
            <h3><i class="fas fa-file-invoice" style="color:var(--gold)"></i> Maç Özeti</h3>
            <button class="modal-close" onclick="closeMatchDetailModal()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body" style="line-height:1.5">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px dashed var(--border); padding-bottom:12px; margin-bottom:12px;">
                <div style="font-weight:600; font-size:15px">${dateStr}</div>
                <div style="display:flex; gap:6px;">
                    ${gameBadge(match.gameType)}
                    <span class="badge ${match.format === 'teams' ? 'badge-teams' : 'badge-individual'}">${formatLabel(match.format, match.variant)}</span>
                </div>
            </div>
            
            <div style="display:flex; justify-content:space-between; margin-bottom:12px; font-size:13px; color:var(--text-secondary)">
                <div>${isCustomGame(match.gameType) ? '' : `<i class="fas fa-layer-group"></i> <b>El Sayısı:</b> ${match.handCount || '?'} El`}</div>
                <div><i class="fas fa-map-marker-alt"></i> <b>Lokasyon:</b> ${match.city ? `${match.city} ${match.cafe ? '- ' + match.cafe : ''}` : 'Belirtilmedi'}</div>
            </div>

            <div style="margin-bottom:16px;">
                <div style="font-size:14px; font-weight:700; margin-bottom:6px">Taraflar:</div>
                <div style="padding:10px; background:var(--bg-card); border-radius:6px; font-size:14px;">
                    ${buildMatchTeamsText(match, state.players)}
                </div>
            </div>
            
            <div style="margin-bottom:16px;">
                <div style="font-size:14px; font-weight:700; margin-bottom:6px; color:var(--green)">${isDraw(match) ? 'Sonuç:' : 'Kazanan:'}</div>
                <div style="padding:10px; background:var(--green-glow); border:2px solid var(--line); border-radius:12px; font-size:14px; color:var(--green); font-weight:600;">
                    ${isDraw(match) ? '🤝' : '<i class="fas fa-crown"></i>'} ${buildWinnerText(match, state.players)}
                </div>
            </div>

            ${optionsHtml}
            ${scoreTableHtml}
            ${stakesHtml}
            ${spectatorsHtml}

            ${match.notes ? `<div style="margin-top:16px; padding-top:12px; border-top:1px solid var(--border); font-size:13px;"><i class="fas fa-sticky-note" style="color:var(--text-muted)"></i> <b>Not:</b> ${match.notes}</div>` : ''}
        </div>
    `;

    document.getElementById('matchDetailModal').classList.add('open');
}

function closeMatchDetailModal(e) {
    if (e && e.target !== document.getElementById('matchDetailModal')) return;
    document.getElementById('matchDetailModal').classList.remove('open');
}

// ─── HISTORY ──────────────────────────────────────────────────
function renderHistory() {
    const { matches, players, historyFilter } = state;
    let filtered = [...matches];

    if (historyFilter.player) filtered = filtered.filter(m => (m.players || []).includes(historyFilter.player));
    if (historyFilter.gameType) filtered = filtered.filter(m => (m.gameType || '').toLowerCase() === historyFilter.gameType);
    if (historyFilter.format) filtered = filtered.filter(m => formatKeyOf(m.format, m.variant) === historyFilter.format);

    return `
    <div class="page-header">
        <h1 class="page-title">Maçlar</h1>
        <p class="page-subtitle">${matches.length} maç kayıtlı — ${filtered.length} gösteriliyor</p>
    </div>

    <div class="history-filters">
        <select class="filter-select" onchange="setHistoryFilter('player',this.value)">
            <option value="">Tüm Oyuncular</option>
            ${players.map(p => `<option value="${p.id}" ${historyFilter.player === p.id ? 'selected' : ''}>${p.name}</option>`).join('')}
        </select>
        <select class="filter-select" onchange="setHistoryFilter('gameType',this.value)">
            <option value="">Tüm Oyunlar</option>
            ${sortedGames().map(g => `<option value="${g.key}" ${historyFilter.gameType === g.key ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}
        </select>
        <select class="filter-select" onchange="setHistoryFilter('format',this.value)">
            <option value="">Tüm Formatlar</option>
            <option value="teams" ${historyFilter.format === 'teams' ? 'selected' : ''}>2v2 Takım</option>
            <option value="individual" ${historyFilter.format === 'individual' ? 'selected' : ''}>Bireysel</option>
            <option value="duel" ${historyFilter.format === 'duel' ? 'selected' : ''}>1v1</option>
        </select>
        ${Object.values(historyFilter).some(v => v) ? `<button class="btn btn-ghost btn-sm" onclick="clearHistoryFilters()"><i class="fas fa-times"></i> Temizle</button>` : ''}
    </div>

    ${filtered.length === 0 ? emptyState('Maç bulunamadı', 'Farklı filtre deneyin veya maç ekleyin.', 'fa-search') :
            filtered.map(m => renderHistoryCard(m, players)).join('')}`;
}

function renderHistoryCard(match, players) {
    const { day, month, year } = formatDate(match.date);
    const teamsText = buildMatchTeamsText(match, players);
    const winnerText = buildWinnerText(match, players);
    const gtClass = (match.gameType || '').toLowerCase().replace('ı', 'i');

    const handCountHtml = match.handCount ? `<span class="badge badge-hand" title="${match.handCount} El Oynandı"><i class="fas fa-layer-group"></i> ${match.handCount}</span>` : '';
    const stakesHtml = match.stakes && match.stakes.type !== 'Yok' ? `<span class="badge badge-stakes" title="İddialı"><i class="fas fa-sack-dollar"></i></span>` : '';

    let pointDiffHtml = '';
    if (match.teamScores && match.format === 'teams') {
        const t1Total = match.teamScores.team1.score + match.teamScores.team1.penalty;
        const t2Total = match.teamScores.team2.score + match.teamScores.team2.penalty;
        const diff = Math.abs(t1Total - t2Total);
        if (diff > 0) pointDiffHtml = `<span class="badge badge-diff" title="Puan Farkı"><i class="fas fa-arrows-alt-v"></i> Fark: ${diff}</span>`;
    } else if (match.playerScores && match.format === 'individual') {
        const scores = Object.values(match.playerScores).map(s => s.score + s.penalty).sort((a, b) => a - b);
        if (scores.length >= 2) {
            const diff = Math.abs(scores[1] - scores[0]);
            if (diff > 0) pointDiffHtml = `<span class="badge badge-diff" title="1. ve 2. Arasındaki Puan Farkı"><i class="fas fa-arrows-alt-v"></i> Fark: ${diff}</span>`;
        }
    }

    return `<div class="history-card" onclick="openMatchDetailModal('${match.id}')" style="cursor:pointer; position:relative;">
        <div class="history-date">
            <div class="history-date-day">${day}</div>
            <div class="history-date-rest">${month} ${year}</div>
        </div>
        <div class="history-teams">
            <div class="history-teams-text">${teamsText}</div>
            <div class="history-badges">
                ${gameBadge(match.gameType)}
                <span class="badge ${match.format === 'teams' ? 'badge-teams' : 'badge-individual'}">${formatLabel(match.format, match.variant)}</span>
                ${handCountHtml}
                ${pointDiffHtml}
                ${stakesHtml}
            </div>
            <div class="history-winner"><i class="fas fa-crown"></i> ${winnerText}</div>
        </div>
        ${match.notes ? `<div style="font-size:12px;color:var(--text-muted);max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${match.notes}"><i class="fas fa-sticky-note"></i> ${match.notes}</div>` : '<div></div>'}
        ${state.adminAuthenticated ? `<button class="btn-icon btn" onclick="event.stopPropagation(); confirmDelete('${match.id}')" title="Sil" style="position:absolute; right:16px; top:50%; transform:translateY(-50%);">
            <i class="fas fa-trash-alt"></i>
        </button>` : ''}
    </div>`;
}

function setHistoryFilter(key, value) {
    state.historyFilter[key] = value;
    renderPage();
}

function clearHistoryFilters() {
    state.historyFilter = { player: '', gameType: '', format: '' };
    renderPage();
}
