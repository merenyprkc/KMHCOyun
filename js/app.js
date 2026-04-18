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
    historyFilter: { player: '', gameType: '', format: '' }
};

// ─── Avatar ───────────────────────────────────────────────────
function avatarHtml(player, size = 34) {
    const initials = (player.name || '?').slice(0, 2).toUpperCase();
    return `<div class="player-avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.38)}px;background:${player.color || '#555'}">${initials}</div>`;
}

// ─── Router ───────────────────────────────────────────────────
function navigate(page) {
    state.currentPage = page;
    document.querySelectorAll('.nav-item').forEach(el => {
        el.classList.toggle('active', el.dataset.page === page);
    });
    renderPage();
    // Mobilde sidebar'ı kapat
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('open');
}

function renderPage() {
    const pc = document.getElementById('pageContent');
    pc.classList.remove('page-enter');
    void pc.offsetWidth;
    pc.classList.add('page-enter');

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

// ─── DASHBOARD ────────────────────────────────────────────────
function renderDashboard() {
    const { players, matches } = state;
    const allStats = players.map(p => computePlayerStats(p, matches, players));
    const leaderboard = computeLeaderboard(allStats);
    const recent = [...matches].slice(0, 6);
    const topPlayer = leaderboard.find(s => s.total >= 1 && s.isEligible) || leaderboard[0];
    const longestStreak = [...allStats].sort((a, b) => b.bestStreak - a.bestStreak)[0];
    const mostWins = [...allStats].sort((a, b) => b.wins - a.wins)[0];
    const topSpectator = [...allStats].sort((a, b) => (b.spectatorGames || 0) - (a.spectatorGames || 0))[0];
    const teamMatches = matches.filter(m => m.format === 'teams');

    const totalWins = matches.length;
    const gameTypeCounts = { 'düz': 0, '101': 0, 'katlamalı': 0 };
    matches.forEach(m => {
        const gt = (m.gameType || '').toLowerCase();
        if (gt in gameTypeCounts) gameTypeCounts[gt]++;
    });
    const favType = Object.entries(gameTypeCounts).sort((a, b) => b[1] - a[1])[0];

    return `
    <div class="page-header">
        <h1 class="page-title">🏠 Dashboard</h1>
        <p class="page-subtitle">KMHC arkadaş grubu okey istatistikleri</p>
    </div>

    <div class="stat-cards-grid">
        <div class="stat-card gold">
            <div class="stat-card-icon"><i class="fas fa-trophy"></i></div>
            <div class="stat-card-value">${topPlayer ? topPlayer.player.name : '-'}</div>
            <div class="stat-card-label">Lider (En İyi Oran)</div>
        </div>
        <div class="stat-card blue">
            <div class="stat-card-icon"><i class="fas fa-fire-alt"></i></div>
            <div class="stat-card-value">${longestStreak && longestStreak.bestStreak > 0 ? longestStreak.player.name : '-'}</div>
            <div class="stat-card-label">Ateşli (${longestStreak && longestStreak.bestStreak ? longestStreak.bestStreak : 0} Seri)</div>
        </div>
        <div class="stat-card green">
            <div class="stat-card-icon"><i class="fas fa-medal"></i></div>
            <div class="stat-card-value">${mostWins && mostWins.wins > 0 ? mostWins.player.name : '-'}</div>
            <div class="stat-card-label">Kral (En Çok Win)</div>
        </div>
        <div class="stat-card red">
            <div class="stat-card-icon"><i class="fas fa-eye"></i></div>
            <div class="stat-card-value">${topSpectator && topSpectator.spectatorGames > 0 ? topSpectator.player.name : '-'}</div>
            <div class="stat-card-label">Tescilli Yancı</div>
        </div>
    </div>

    <div class="dashboard-grid">
        <div class="card">
            <div class="card-title"><i class="fas fa-medal"></i> Liderlik Tablosu</div>
            ${matches.length === 0 ? emptyState('Henüz maç yok', 'Maç eklemek için sol menüden "Maç Ekle" seçin.', 'fa-gamepad') : renderLeaderboardTable(leaderboard, players)}
        </div>
        <div>
            <div class="card" style="margin-bottom:16px">
                <div class="card-title"><i class="fas fa-clock"></i> Son Maçlar</div>
                ${recent.length === 0 ? `<p style="color:var(--text-muted);font-size:13px;text-align:center;padding:24px 0">Henüz maç yok</p>` : recent.map(m => renderRecentMatchItem(m, players)).join('')}
            </div>
            <div class="card">
                <div class="card-title"><i class="fas fa-chart-pie"></i> Özet</div>
                <div style="display:flex;flex-direction:column;gap:10px">
                    ${renderSummaryRow('Toplam Maç', matches.length, 'fa-gamepad', 'gold')}
                    ${renderSummaryRow('Toplam Oyuncu', players.length, 'fa-users', 'blue')}
                    ${renderSummaryRow('Takım Maçı', teamMatches.length, 'fa-handshake', 'purple')}
                    ${renderSummaryRow('Bireysel Maç', matches.length - teamMatches.length, 'fa-user', 'green')}
                </div>
            </div>
        </div>
    </div>`;
}

function renderSummaryRow(label, value, icon, color) {
    return `<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border)">
        <span style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-secondary)">
            <i class="fas ${icon}" style="color:var(--${color});width:14px"></i> ${label}
        </span>
        <span style="font-size:13px;font-weight:700;color:var(--text-primary)">${value}</span>
    </div>`;
}

function renderLeaderboardTable(leaderboard, players) {
    let rank = 1;
    return `<div class="table-wrapper"><table>
        <thead><tr>
            <th>#</th><th>Oyuncu</th><th>Maç</th><th>G</th><th>B</th><th>Oran</th><th>Seri</th>
        </tr></thead>
        <tbody>
        ${leaderboard.map((s, i) => {
        let rankHtml = '-';
        let opacity = '1';

        if (s.isEligible) {
            rankHtml = `<span class="rank-badge rank-${rank <= 3 ? rank : 'other'}">${rank}</span>`;
            rank++;
        } else {
            rankHtml = `<span style="opacity: 0.3; font-size: 11px;">#</span>`;
            opacity = '0.6';
        }

        return `
            <tr onclick="showPlayerModal('${s.player.id}')" style="opacity: ${opacity}">
                <td>${rankHtml}</td>
                <td><div class="player-cell">${avatarHtml(s.player, 32)}<span class="player-name-cell">${s.player.name}</span></div></td>
                <td>${s.total}</td>
                <td style="color:var(--green);font-weight:700">${s.wins}</td>
                <td style="color:var(--red);font-weight:700">${s.losses}</td>
                <td>
                    <div class="wr-cell">
                        <div class="wr-bar-bg"><div class="wr-bar-fill" style="width:${s.winRate}%;background:${winRateColor(s.winRate)}"></div></div>
                        <span class="wr-text" style="color:${winRateColor(s.winRate)}">%${s.winRate}</span>
                    </div>
                </td>
                <td>${s.streak > 1 ? `<span class="streak-badge"><i class="fas fa-fire"></i>${s.streak}</span>` : s.streak === 1 ? `<span style="color:var(--gold);font-size:12px">1 G</span>` : '-'}</td>
            </tr>`;
    }).join('')}
        </tbody>
    </table></div>`;
}

function renderRecentMatchItem(match, players) {
    const { day, month } = formatDate(match.date);
    const teamsText = buildMatchTeamsText(match, players);
    const winnerText = buildWinnerText(match, players);
    const gtClass = (match.gameType || '').toLowerCase().replace('ı', 'i');
    return `<div class="recent-match-item">
        <div class="match-date-badge">
            <div class="match-date-day">${day}</div>
            <div class="match-date-month">${month}</div>
        </div>
        <div class="match-info">
            <div class="match-teams">${teamsText}</div>
            <div class="match-meta">
                <span class="badge badge-${gtClass}">${capitalizeFirst(match.gameType || '')}</span>
                <span class="match-winner-tag"><i class="fas fa-crown"></i> ${winnerText}</span>
            </div>
        </div>
    </div>`;
}

// ─── PLAYERS PAGE ─────────────────────────────────────────────
function renderPlayers() {
    const { players, matches } = state;
    const allStats = players.map(p => computePlayerStats(p, matches, players));

    return `
    <div class="page-header">
        <h1 class="page-title">👥 Oyuncular</h1>
        <p class="page-subtitle">Tüm oyuncuların istatistikleri</p>
    </div>
    ${players.length === 0 ? emptyState('Oyuncu yok', 'Oyuncular otomatik eklenir.', 'fa-users') :
            `<div class="players-grid">${allStats.map(s => renderPlayerCard(s)).join('')}</div>`}`;
}

function renderPlayerCard(s) {
    const { player, wins, losses, total, winRate, streak, bestPartner, gameTypes } = s;
    const favType = Object.entries(gameTypes).sort((a, b) => b[1] - a[1]).find(([, v]) => v > 0);
    return `<div class="player-card" onclick="showPlayerModal('${player.id}')">
        <div class="player-card-header">
            ${avatarHtml(player, 52)}
            <div>
                <div class="player-card-name">${player.name}</div>
                <div class="player-card-sub">${total} maç ${favType ? '· ' + capitalizeFirst(favType[0]) : ''}</div>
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

// ─── PLAYER DETAIL MODAL ──────────────────────────────────────
function showPlayerModal(playerId) {
    const player = state.players.find(p => p.id === playerId);
    if (!player) return;
    const s = computePlayerStats(player, state.matches, state.players);
    const form = computeRecentForm(playerId, state.matches, 8);
    const pairs = computeTeamPairStats(state.matches, state.players).filter(p =>
        p.player1?.id === playerId || p.player2?.id === playerId
    );

    document.getElementById('playerModalContent').innerHTML = `
        <div class="modal-header">
            <h3>${avatarHtml(player, 28)} ${player.name}</h3>
            <button class="modal-close" onclick="closePlayerModal()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
            <div class="player-modal-stats">
                <div class="pms-item"><div class="pms-val" style="color:var(--text-primary)">${s.total}</div><div class="pms-lbl">Maç</div></div>
                <div class="pms-item"><div class="pms-val" style="color:var(--green)">${s.wins}</div><div class="pms-lbl">Galibiyet</div></div>
                <div class="pms-item"><div class="pms-val" style="color:var(--red)">${s.losses}</div><div class="pms-lbl">Mağlubiyet</div></div>
                <div class="pms-item"><div class="pms-val" style="color:${winRateColor(s.winRate)}">%${s.winRate}</div><div class="pms-lbl">Oran</div></div>
            </div>

            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">
                <div class="pms-item"><div class="pms-val" style="color:var(--gold)">${s.bestStreak}</div><div class="pms-lbl">En İyi Seri</div></div>
                <div class="pms-item"><div class="pms-val" style="color:var(--text-primary)">${s.streak}</div><div class="pms-lbl">Güncel Seri</div></div>
            </div>

            <div style="margin-bottom:20px">
                <div class="card-title" style="font-size:14px;margin-bottom:10px"><i class="fas fa-dice"></i> Oyun Türü Dağılımı</div>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                    ${Object.entries(s.gameTypes).map(([k, v]) => `<div class="badge badge-${k.replace('ı', 'i')}">${capitalizeFirst(k)}: ${v}</div>`).join('')}
                </div>
            </div>

            ${form.length > 0 ? `
            <div style="margin-bottom:20px">
                <div class="card-title" style="font-size:14px;margin-bottom:10px"><i class="fas fa-history"></i> Son Form</div>
                <div style="display:flex;gap:6px">
                    ${form.map(f => `<div title="${f.date}" style="width:32px;height:32px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;background:${f.won ? 'var(--green-glow)' : 'var(--red-glow)'};color:${f.won ? 'var(--green)' : 'var(--red)'};border:1px solid ${f.won ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)'}">${f.won ? 'G' : 'M'}</div>`).join('')}
                </div>
            </div>` : ''}

            ${pairs.length > 0 ? `
            <div>
                <div class="card-title" style="font-size:14px;margin-bottom:10px"><i class="fas fa-handshake"></i> Takım Oranları</div>
                <div style="display:flex;flex-direction:column;gap:8px">
                    ${pairs.map(p => {
        const partner = p.player1?.id === playerId ? p.player2 : p.player1;
        return `<div style="display:flex;align-items:center;gap:10px;padding:8px;background:var(--bg-card);border-radius:8px">
                            ${avatarHtml(partner, 28)}
                            <span style="flex:1;font-size:13px;font-weight:600">${partner?.name}</span>
                            <span style="font-size:12px;color:var(--text-muted)">${p.games} maç</span>
                            <span style="font-size:13px;font-weight:700;color:${winRateColor(p.winRate)}">%${p.winRate}</span>
                        </div>`;
    }).join('')}
                </div>
            </div>` : ''}
        </div>`;

    document.getElementById('playerModal').classList.add('open');
}

function closePlayerModal(e) {
    if (e && e.target !== document.getElementById('playerModal')) return;
    document.getElementById('playerModal').classList.remove('open');
}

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
        stakesHtml = `<div style="margin-top:8px; padding:12px; background:rgba(255,0,0,0.1); border:1px solid rgba(255,0,0,0.2); border-radius:8px;">
            <div style="color:var(--red); font-size:13px; font-weight:700; margin-bottom:4px"><i class="fas fa-sack-dollar"></i> İddia (${match.stakes.type})</div>
            ${match.stakes.type === 'Hesabına'
                ? `<div style="font-size:12px; color:var(--text-secondary)">Tutar: <b>${match.stakes.amount}₺</b> | Ödeyen: <b>${match.stakes.payer || '?'}</b></div>`
                : `<div style="font-size:12px; color:var(--text-secondary)">Not: <b>${match.stakes.note || '?'}</b></div>`}
        </div>`;
    }

    // Puan Durumu Tablosu
    let scoreTableHtml = '';
    if (match.teamScores || match.playerScores) {
        scoreTableHtml += `<div style="margin-top:16px"><h4 style="font-size:13px; color:var(--gold); margin-bottom:8px">Puan Durumu</h4>`;
        if (match.format === 'teams' && match.teamScores) {
            scoreTableHtml += `
            <table class="data-table" style="width:100%; font-size:13px; text-align:left; border-collapse:collapse;">
                <tr style="border-bottom:1px solid var(--border)"><th>Takım</th><th>Puan</th><th>Ceza</th><th>Toplam</th></tr>
                <tr style="border-bottom:1px solid var(--border)">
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
                <tr style="border-bottom:1px solid var(--border)"><th>Oyuncu</th><th>Puan</th><th>Ceza</th><th>Toplam</th></tr>`;
            for (const [pid, s] of Object.entries(match.playerScores)) {
                const name = state.players.find(p => p.id === pid)?.name || '?';
                scoreTableHtml += `
                <tr style="border-bottom:1px solid var(--border)">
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
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border); padding-bottom:12px; margin-bottom:12px;">
                <div style="font-weight:600; font-size:15px">${dateStr}</div>
                <div style="display:flex; gap:6px;">
                    <span class="badge badge-${gtClass}">${capitalizeFirst(match.gameType || '')}</span>
                    <span class="badge ${match.format === 'teams' ? 'badge-teams' : 'badge-individual'}">${match.format === 'teams' ? '2v2' : 'Bireysel'}</span>
                </div>
            </div>
            
            <div style="display:flex; justify-content:space-between; margin-bottom:12px; font-size:13px; color:var(--text-secondary)">
                <div><i class="fas fa-layer-group"></i> <b>El Sayısı:</b> ${match.handCount || '?'} El</div>
                <div><i class="fas fa-map-marker-alt"></i> <b>Lokasyon:</b> ${match.city ? `${match.city} ${match.cafe ? '- ' + match.cafe : ''}` : 'Belirtilmedi'}</div>
            </div>

            <div style="margin-bottom:16px;">
                <div style="font-size:14px; font-weight:700; margin-bottom:6px">Taraflar:</div>
                <div style="padding:10px; background:var(--bg-card); border-radius:6px; font-size:14px;">
                    ${buildMatchTeamsText(match, state.players)}
                </div>
            </div>
            
            <div style="margin-bottom:16px;">
                <div style="font-size:14px; font-weight:700; margin-bottom:6px; color:var(--green)">Kazanan:</div>
                <div style="padding:10px; background:rgba(16,185,129,0.1); border:1px solid rgba(16,185,129,0.2); border-radius:6px; font-size:14px; color:var(--green); font-weight:600;">
                    <i class="fas fa-crown"></i> ${buildWinnerText(match, state.players)}
                </div>
            </div>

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

// ─── ADD MATCH ────────────────────────────────────────────────
function renderAddMatch() {
    const today = new Date().toISOString().split('T')[0];
    return `
    <div class="page-header">
        <h1 class="page-title">➕ Maç Ekle</h1>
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
                <label class="form-label">Okey Türü</label>
                <div class="option-group" id="gameTypeBtns">
                    <button class="option-btn blue-opt" data-value="düz" onclick="selectGameType(this)">🀄 Düz</button>
                    <button class="option-btn" data-value="101" onclick="selectGameType(this)" style="--sel-color:var(--gold)">🎯 101</button>
                    <button class="option-btn red-opt" data-value="katlamalı" onclick="selectGameType(this)">🔥 Katlamalı</button>
                </div>
            </div>

            <div class="form-section">
                <label class="form-label">Format</label>
                <div class="option-group">
                    <button class="option-btn" onclick="selectFormat('teams')">🤝 2v2 Takım</button>
                    <button class="option-btn" onclick="selectFormat('individual')">👤 Bireysel</button>
                </div>
            </div>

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

            <!-- Ekstra Ayarlar (El, Lokasyon, İddia) -->
            <div id="extraSettingsSection" style="display:none; margin-top:24px; border-top:1px solid var(--border); padding-top:16px;">
                <!-- El Sayısı -->
                <div class="form-section">
                    <label class="form-label">Oynanan El Sayısı</label>
                    <input type="number" id="matchHandCount" class="form-input" placeholder="Kaç el oynandı? (Örn: 11)" min="1">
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
                    <div id="stakesDetailSection" style="display:none; padding:12px; margin-top:8px; background:rgba(0,0,0,0.1); border-radius:var(--radius-sm); border:1px solid var(--border);">
                        <div id="stakesHesabina" style="display:none; flex-direction:column; gap:8px;">
                            <div>
                                <label class="form-label" style="font-size: 11px;">Hesap Tutarı (₺)</label>
                                <input type="number" id="stakesAmount" class="form-input" placeholder="0" min="0">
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
        winnerTeam: null, winnerPlayerId: null, notes: ''
    };
    renderPlayerPool();
    renderIndivPlayers();
}

function selectGameType(btn) {
    document.querySelectorAll('#gameTypeBtns .option-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    state.matchForm.gameType = btn.dataset.value;
}

function selectFormat(fmt) {
    state.matchForm.format = fmt;
    state.matchForm.team1 = [];
    state.matchForm.team2 = [];
    state.matchForm.indivPlayers = [];
    state.matchForm.spectators = [];
    state.matchForm.winnerTeam = null;
    state.matchForm.winnerPlayerId = null;

    document.querySelectorAll('.add-match-container .option-group')[1]?.querySelectorAll('.option-btn').forEach(b => {
        b.classList.toggle('selected', b.textContent.includes(fmt === 'teams' ? '2v2' : 'Bireysel'));
    });

    document.getElementById('teamAssignmentSection').style.display = fmt === 'teams' ? 'block' : 'none';
    document.getElementById('individualSection').style.display = fmt === 'individual' ? 'block' : 'none';
    document.getElementById('extraSettingsSection').style.display = 'block';

    renderPlayerPool();
    renderIndivPlayers();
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

    pool.innerHTML = state.players.filter(p => !playingIds.includes(p.id)).map(p => {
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
    pool.innerHTML = state.players.map(p => {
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
    document.querySelectorAll('#winnerTeamSection .winner-btn').forEach((b, i) => {
        b.classList.toggle('selected', (i === 0 ? 'team1' : 'team2') === team);
    });
}

function renderIndivPlayers() {
    const el = document.getElementById('indivPlayerBtns');
    if (!el) return;
    el.innerHTML = state.players.map(p => {
        const sel = state.matchForm.indivPlayers.includes(p.id);
        return `<button class="indiv-player-btn ${sel ? 'selected' : ''}" onclick="toggleIndivPlayer('${p.id}')">
            ${avatarHtml(p, 24)} ${p.name}
        </button>`;
    }).join('');
    renderScorePenaltySection();
    renderSpectatorsPool();
}

function toggleIndivPlayer(playerId) {
    const arr = state.matchForm.indivPlayers;
    if (arr.includes(playerId)) {
        state.matchForm.indivPlayers = arr.filter(id => id !== playerId);
        if (state.matchForm.winnerPlayerId === playerId) state.matchForm.winnerPlayerId = null;
    } else {
        state.matchForm.indivPlayers.push(playerId);
    }
    renderIndivPlayers();
}

function renderWinnerButtons() {
    const sec = document.getElementById('winnerPlayerSection');
    const el = document.getElementById('winnerPlayerBtns');
    if (!sec || !el) return;
    const sel = state.matchForm.indivPlayers;
    sec.style.display = sel.length >= 2 ? 'block' : 'none';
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
                        <input type="number" id="team_score_${teamKey}" class="form-input score-num-input"
                               placeholder="0" min="0" value="${savedVals.score}">
                    </div>
                    <div class="score-input-group">
                        <span class="score-input-label">Ceza</span>
                        <input type="number" id="team_penalty_${teamKey}" class="form-input score-num-input"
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
                        <input type="number" id="score_${pid}" class="form-input score-num-input"
                               placeholder="0" min="0" value="${saved[pid]?.score || ''}">
                    </div>
                    <div class="score-input-group">
                        <span class="score-input-label">Ceza</span>
                        <input type="number" id="penalty_${pid}" class="form-input score-num-input"
                               placeholder="0" min="0" value="${saved[pid]?.penalty || ''}">
                    </div>
                </div>
            </div>`;
        }).join('');
    }
}

async function submitMatch() {
    const { gameType, format, team1, team2, indivPlayers, winnerTeam, winnerPlayerId } = state.matchForm;
    let date = document.getElementById('matchDate')?.value;
    const isUnknown = document.getElementById('matchDateUnknown')?.checked;
    if (isUnknown) date = 'Bilinmeyen';

    const notes = document.getElementById('matchNotes')?.value || '';

    if (!date) { showToast('Lütfen tarih seçin', 'error'); return; }
    if (!gameType) { showToast('Lütfen okey türünü seçin', 'error'); return; }
    if (!format) { showToast('Lütfen format seçin', 'error'); return; }

    if (format === 'teams') {
        if (team1.length < 2 || team2.length < 2) { showToast('Her takımda 2 oyuncu olmalı', 'error'); return; }
    } else {
        if (indivPlayers.length < 2) { showToast('En az 2 oyuncu seçin', 'error'); return; }
    }

    const btn = document.getElementById('submitMatchBtn');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Kaydediliyor...';

    // Puan ve cezaları topla
    let scoresData = {};
    let autoWinnerTeam = null;
    let autoWinnerPlayerId = null;

    if (format === 'teams') {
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

        if (totalT2 < totalT1) {
            autoWinnerTeam = 'team2';
        } else {
            autoWinnerTeam = 'team1'; // Beraberlik veya T1 önde
        }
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
        players: format === 'teams' ? [...team1, ...team2] : indivPlayers,
        team1: format === 'teams' ? team1 : null,
        team2: format === 'teams' ? team2 : null,
        winnerTeam: format === 'teams' ? autoWinnerTeam : null,
        winners: format === 'individual' ? [autoWinnerPlayerId] : (autoWinnerTeam === 'team1' ? team1 : team2),
        notes,
        handCount: parseInt(document.getElementById('matchHandCount')?.value || '0') || 0,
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
        showToast('Hata: Maç kaydedilemedi', 'error');
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-save"></i> Maçı Kaydet';
    }
}

// ─── HISTORY ──────────────────────────────────────────────────
function renderHistory() {
    const { matches, players, historyFilter } = state;
    let filtered = [...matches];

    if (historyFilter.player) filtered = filtered.filter(m => (m.players || []).includes(historyFilter.player));
    if (historyFilter.gameType) filtered = filtered.filter(m => m.gameType === historyFilter.gameType);
    if (historyFilter.format) filtered = filtered.filter(m => m.format === historyFilter.format);

    return `
    <div class="page-header">
        <h1 class="page-title">📋 Maç Geçmişi</h1>
        <p class="page-subtitle">${matches.length} maç kayıtlı — ${filtered.length} gösteriliyor</p>
    </div>

    <div class="history-filters">
        <select class="filter-select" onchange="setHistoryFilter('player',this.value)">
            <option value="">Tüm Oyuncular</option>
            ${players.map(p => `<option value="${p.id}" ${historyFilter.player === p.id ? 'selected' : ''}>${p.name}</option>`).join('')}
        </select>
        <select class="filter-select" onchange="setHistoryFilter('gameType',this.value)">
            <option value="">Tüm Türler</option>
            <option value="düz" ${historyFilter.gameType === 'düz' ? 'selected' : ''}>Düz</option>
            <option value="101" ${historyFilter.gameType === '101' ? 'selected' : ''}>101</option>
            <option value="katlamalı" ${historyFilter.gameType === 'katlamalı' ? 'selected' : ''}>Katlamalı</option>
        </select>
        <select class="filter-select" onchange="setHistoryFilter('format',this.value)">
            <option value="">Tüm Formatlar</option>
            <option value="teams" ${historyFilter.format === 'teams' ? 'selected' : ''}>2v2 Takım</option>
            <option value="individual" ${historyFilter.format === 'individual' ? 'selected' : ''}>Bireysel</option>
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

    const handCountHtml = match.handCount ? `<span class="badge" style="background:#444" title="${match.handCount} El Oynandı"><i class="fas fa-layer-group"></i> ${match.handCount}</span>` : '';
    const stakesHtml = match.stakes && match.stakes.type !== 'Yok' ? `<span class="badge" style="background:var(--red);color:white" title="İddialı"><i class="fas fa-sack-dollar"></i></span>` : '';

    let pointDiffHtml = '';
    if (match.teamScores && match.format === 'teams') {
        const t1Total = match.teamScores.team1.score + match.teamScores.team1.penalty;
        const t2Total = match.teamScores.team2.score + match.teamScores.team2.penalty;
        const diff = Math.abs(t1Total - t2Total);
        if (diff > 0) pointDiffHtml = `<span class="badge" style="background:var(--blue);color:white" title="Puan Farkı"><i class="fas fa-arrows-alt-v"></i> Fark: ${diff}</span>`;
    } else if (match.playerScores && match.format === 'individual') {
        const scores = Object.values(match.playerScores).map(s => s.score + s.penalty).sort((a, b) => a - b);
        if (scores.length >= 2) {
            const diff = Math.abs(scores[1] - scores[0]);
            if (diff > 0) pointDiffHtml = `<span class="badge" style="background:var(--blue);color:white" title="1. ve 2. Arasındaki Puan Farkı"><i class="fas fa-arrows-alt-v"></i> Fark: ${diff}</span>`;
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
                <span class="badge badge-${gtClass}">${capitalizeFirst(match.gameType || '')}</span>
                <span class="badge ${match.format === 'teams' ? 'badge-teams' : 'badge-individual'}">${match.format === 'teams' ? '2v2' : 'Bireysel'}</span>
                ${handCountHtml}
                ${pointDiffHtml}
                ${stakesHtml}
            </div>
            <div class="history-winner"><i class="fas fa-crown"></i> ${winnerText}</div>
        </div>
        ${match.notes ? `<div style="font-size:12px;color:var(--text-muted);max-width:160px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${match.notes}"><i class="fas fa-sticky-note"></i> ${match.notes}</div>` : '<div></div>'}
        <button class="btn-icon btn" onclick="event.stopPropagation(); confirmDelete('${match.id}')" title="Sil" style="position:absolute; right:16px; top:50%; transform:translateY(-50%);">
            <i class="fas fa-trash-alt"></i>
        </button>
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

// ─── TEAMS PAGE ───────────────────────────────────────────────
function renderTeams() {
    const { players, matches } = state;
    const pairs = computeTeamPairStats(matches, players);
    const teamMatches = matches.filter(m => m.format === 'teams');

    return `
    <div class="page-header">
        <h1 class="page-title">🤝 Ortaklıklar</h1>
        <p class="page-subtitle">${teamMatches.length} takım maçından hesaplandı</p>
    </div>

    ${pairs.length === 0 ? emptyState('Henüz takım maçı yok', 'Takım formatında maç ekleyince ortaklık istatistikleri burada görünür.', 'fa-handshake') : `
    <div class="section-header">
        <div class="section-title">Tüm Çiftler</div>
        <span style="font-size:13px;color:var(--text-muted)">${pairs.length} çift</span>
    </div>
    <div class="teams-pairs-grid">
        ${pairs.map(p => renderPairCard(p)).join('')}
    </div>`}`;
}

function renderPairCard(p) {
    const { player1, player2, games, wins, losses, winRate } = p;
    return `<div class="pair-card">
        <div class="pair-card-players">
            ${avatarHtml(player1, 40)}
            <span class="pair-plus">+</span>
            ${avatarHtml(player2, 40)}
            <div>
                <div class="pair-card-name">${player1?.name} & ${player2?.name}</div>
                <div style="font-size:12px;color:var(--text-muted)">${games} maç birlikte</div>
            </div>
        </div>
        <div class="pair-stats-row">
            <div class="pair-stat"><div class="pair-stat-val" style="color:var(--text-secondary)">${games}</div><div class="pair-stat-lbl">Maç</div></div>
            <div class="pair-stat"><div class="pair-stat-val" style="color:var(--green)">${wins}</div><div class="pair-stat-lbl">Galibiyet</div></div>
            <div class="pair-stat"><div class="pair-stat-val" style="color:var(--red)">${losses}</div><div class="pair-stat-lbl">Mağlubiyet</div></div>
        </div>
        <div class="pair-wr-bar"><div class="pair-wr-fill" style="width:${winRate}%"></div></div>
        <div class="pair-wr-label" style="color:${winRateColor(winRate)}">%${winRate} kazanma oranı</div>
    </div>`;
}

// ─── RECORDS (ENLER) ──────────────────────────────────────────
function renderRecords() {
    const { matches, players } = state;
    if (matches.length === 0) return emptyState('Kayıt Yok', 'Maç bulunamadı.', 'fa-trophy');

    // Stats
    const allStats = players.map(p => computePlayerStats(p, matches, players)).filter(s => s.total >= 5);
    const pairs = computeTeamPairStats(matches, players).filter(p => p.games >= 3);

    let maxDiffMatch = null, maxDiff = -1;
    let maxPenaltyMatch = null, maxPenalty = -1, maxPenaltyEntity = '';
    let maxHandsMatch = null, maxHands = -1;

    matches.forEach(m => {
        // Puan Farkı
        if (m.format === 'teams' && m.teamScores) {
            const diff = Math.abs((m.teamScores.team1.score + m.teamScores.team1.penalty) - (m.teamScores.team2.score + m.teamScores.team2.penalty));
            if (diff > maxDiff) { maxDiff = diff; maxDiffMatch = m; }
        } else if (m.format === 'individual' && m.playerScores) {
            const scores = Object.values(m.playerScores).map(s => s.score + s.penalty).sort((a, b) => a - b);
            if (scores.length >= 2) {
                const diff = Math.abs(scores[scores.length - 1] - scores[0]);
                if (diff > maxDiff) { maxDiff = diff; maxDiffMatch = m; }
            }
        }
        // Ceza
        if (m.format === 'teams' && m.teamScores) {
            if (m.teamScores.team1.penalty > maxPenalty) { maxPenalty = m.teamScores.team1.penalty; maxPenaltyMatch = m; maxPenaltyEntity = 'Takım 1'; }
            if (m.teamScores.team2.penalty > maxPenalty) { maxPenalty = m.teamScores.team2.penalty; maxPenaltyMatch = m; maxPenaltyEntity = 'Takım 2'; }
        } else if (m.format === 'individual' && m.playerScores) {
            for (const [pid, s] of Object.entries(m.playerScores)) {
                if (s.penalty > maxPenalty) { maxPenalty = s.penalty; maxPenaltyMatch = m; maxPenaltyEntity = players.find(p => p.id === pid)?.name || '?'; }
            }
        }
        // El Sayısı
        if (m.handCount && m.handCount > maxHands) { maxHands = m.handCount; maxHandsMatch = m; }
    });

    const worstTeam = pairs.length > 0 ? pairs.reduce((prev, curr) => curr.winRate < prev.winRate ? curr : prev) : null;
    const worstPlayer = allStats.length > 0 ? allStats.reduce((prev, curr) => curr.winRate < prev.winRate ? curr : prev) : null;
    const bestPlayer = allStats.length > 0 ? allStats.reduce((prev, curr) => curr.winRate > prev.winRate ? curr : prev) : null;
    const topPlayed = allStats.length > 0 ? allStats.reduce((prev, curr) => curr.total > prev.total ? curr : prev) : null;

    const renderValCard = (title, value, subtext, icon, colorClass) => `
        <div class="stat-card ${colorClass}" style="height:100%">
            <div class="stat-card-icon"><i class="fas ${icon}"></i></div>
            <div class="stat-card-value" style="font-size:22px">${value}</div>
            <div class="stat-card-label">${title}</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:6px;line-height:1.4">${subtext}</div>
            ${title.includes('Maç') ? `<button class="btn btn-ghost btn-sm" style="margin-top:12px;width:100%" onclick="openMatchDetailModal('<TARGET_MATCH_ID>')"><i class="fas fa-eye"></i> Maçı Gör</button>` : ''}
        </div>
    `;

    // To properly insert match ID we do string replace
    const renderCardWithMatch = (title, value, mMatch, text, icon, color) => {
        let card = renderValCard(title, value, text, icon, color);
        if (mMatch && mMatch.id) card = card.replace('<TARGET_MATCH_ID>', mMatch.id);
        return card;
    };

    return `
    <div class="page-header">
        <h1 class="page-title">🏆 Bütün Enler</h1>
        <p class="page-subtitle">Tarihe Kazınan Rekorlar ve Hüsranlar</p>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;margin-bottom:24px;">
        ${maxDiffMatch ? renderCardWithMatch('En Çok Fark Atılan Maç', maxDiff + ' Puan', maxDiffMatch, buildMatchTeamsText(maxDiffMatch, players) + '<br>' + formatDateFull(maxDiffMatch.date), 'fa-arrows-alt-v', 'blue') : ''}
        ${maxPenaltyMatch ? renderCardWithMatch('En Çok Ceza Yenilen Maç', maxPenalty + ' Ceza', maxPenaltyMatch, maxPenaltyEntity + ' (' + formatDateFull(maxPenaltyMatch.date) + ')', 'fa-gavel', 'red') : ''}
        ${worstPlayer ? renderValCard('En Bahtsız Oyuncu', worstPlayer.player.name, '%' + (100 - worstPlayer.winRate) + ' Kaybetme Oranı (En az 5 maç)', 'fa-thumbs-down', 'red') : ''}
        ${worstTeam ? renderValCard('En Uyumsuz Çift', worstTeam.player1.name + ' & ' + worstTeam.player2.name, '%' + (100 - worstTeam.winRate) + ' Kaybetme Oranı (En az 3 maç)', 'fa-heart-broken', 'purple') : ''}
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;">
        ${bestPlayer ? renderValCard('En İyi Kazanma Oranı', bestPlayer.player.name, '%' + bestPlayer.winRate + ' Oran (En az 5 maç)', 'fa-crown', 'gold') : ''}
        ${topPlayed ? renderValCard('Okey Bağımlısı', topPlayed.player.name, topPlayed.total + ' Maç Yaptı', 'fa-dice', 'green') : ''}
        ${maxHandsMatch ? renderCardWithMatch('En Uzun Süren Maç', maxHands + ' El', maxHandsMatch, buildMatchTeamsText(maxHandsMatch, players) + '<br>' + formatDateFull(maxHandsMatch.date), 'fa-hourglass-half', 'blue') : ''}
    </div>
    `;
}

// ─── RULES PAGE ───────────────────────────────────────────────
function renderRules() {
    return `
    <div class="page-header">
        <h1 class="page-title">📖 Oyun Kuralları</h1>
        <p class="page-subtitle">KMHC Okey resmi oyun kuralları</p>
    </div>
    <div class="card">
        <div class="rules-tabs">
            <button class="rules-tab active" onclick="switchRulesTab('duz', this)">🀄 Düz Okey</button>
            <button class="rules-tab" onclick="switchRulesTab('yuzbiir', this)">🎯 101 Okey</button>
            <button class="rules-tab" onclick="switchRulesTab('katlamali', this)">🔥 Katlamalı</button>
        </div>

        <div id="rules-duz" class="rules-content active">
            <div class="rules-intro">
                <strong>Düz Okey</strong>, Türk Okeyi'nin klasik formu. Amaç, elindeki tüm taşları geçerli seriler ve gruplar halinde açmak.
            </div>
            <div class="rules-section">
                <div class="rules-section-title"><i class="fas fa-chess-board"></i> Taşlar & Kurulum</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span>Oyun 106 taşla oynanır: sarı, mavi, kırmızı ve siyah renklerde 1'den 13'e kadar numaralı taşların 2 takımı + 2 adet sahte okey (joker).</li>
                    <li><span class="rule-num">2</span>4 kişi oynanır. Başlangıçta her oyuncuya 14'er taş dağıtılır (açan oyuncuya 15 taş verilir veya masadan ilk çeker).</li>
                    <li><span class="rule-num">3</span>Bir taş kapalı olarak gösterge konumuна yerleştirilir. Göstergenin bir üst numarası okey (joker) olur. Gösterge 13 ise okey 1 olur.</li>
                    <li><span class="rule-num">4</span>Okey taşıher renk ve sayıyı temsil edebilir.</li>
                </ul>
            </div>
            <div class="rules-section">
                <div class="rules-section-title"><i class="fas fa-layer-group"></i> Seri & Grup Kuralları</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span><strong>Seri:</strong> Aynı renkten ardışık en az 3 taş. (örn: Kırmızı 5-6-7)</li>
                    <li><span class="rule-num">2</span><strong>Grup (El):</strong> Farklı renklerde aynı numaradan 3 veya 4 taş. (örn: Sarı 8, Mavi 8, Kırmızı 8)</li>
                    <li><span class="rule-num">3</span>Bir seri veya grupta birden fazla okey kullanılamaz.</li>
                    <li><span class="rule-num">4</span>Taş sayısı en az 3 olmalıdır.</li>
                </ul>
            </div>
            <div class="rules-section">
                <div class="rules-section-title"><i class="fas fa-play"></i> Oyun Akışı</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span>Sıradaki oyuncu havuzdan bir taş çeker ya da önceki oyuncunun attığı taşı alır.</li>
                    <li><span class="rule-num">2</span>İlk açılış için masaya en az 51 puan değerinde taş konulmalıdır.</li>
                    <li><span class="rule-num">3</span>Tüm taşlarını açan oyuncu kazanır. Son taşını masaya atarak kapatan kazanır.</li>
                    <li><span class="rule-num">4</span><strong>Çifte (Çift Okey):</strong> El açık değilken okeyle kapanırsa — bu "çifte" sayılır ve özel puan değeri taşır.</li>
                </ul>
            </div>
        </div>

        <div id="rules-yuzbiir" class="rules-content">
            <div class="rules-intro">
                <strong style="color:var(--gold); font-size:16px; font-family:'Cinzel',serif;">🎯 101 OKEY VE KMHC NİZAMNAMESİ</strong><br>
                101 Okey, puan tabanlı ve disiplinli bir oyun formatıdır. Masaya oturan her oyuncu, aşağıda zikredilen KMHC maddelerini peşinen kabul ve taahhüt etmiş sayılır.
            </div>
            
            <div class="rules-section">
                <div class="rules-section-title" style="color:var(--gold)"><i class="fas fa-gavel"></i> I. AÇILIŞ VE İRADEYE DAİR HÜKÜMLER</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span><strong>Tur-u Evvel:</strong> Oyunun ilk turu ısınma ve nizam turudur; hiçbir oyuncu elini açamaz.</li>
                    <li><span class="rule-num">2</span><strong>Rücu Hakkı:</strong> Sırası henüz savuşturulmamış oyuncu, yaptığı hamleden dönme selahiyetine sahiptir. Soldan çektiği taşı mahaline iade edebilir; açtığı yahut işlediği taşları geri toplayabilir. Lakin sıra geçtiği an hüküm kesinleşir, dönüş yoktur.</li>
                </ul>
            </div>

            <div class="rules-section">
                <div class="rules-section-title" style="color:var(--gold)"><i class="fas fa-hand-holding"></i> II. YANDAN ALINAN TAŞLAR VE TAZMİNAT SİSTEMİ</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span><strong>Zorunlu İfşa:</strong> Atılan taşı haznesine dahil eden kişi, elini açmakla mükelleftir.</li>
                    <li><span class="rule-num">2</span><strong>Per Cezası:</strong> Yandan aldığı taşla per teşkil edip açan oyuncu, aldığı taşın bedelinin 10 katı miktarında rakip takıma ceza puanı yazdırır.</li>
                    <li><span class="rule-num">3</span><strong>Çift Cezası:</strong> Yandan aldığı taşla çift teşkil edip açan oyuncu, taş bedelinin 20 katı miktarında ceza puanı yansıtır.</li>
                    <li><span class="rule-num">4</span><strong>Okey'in Kıymeti:</strong> Şayet alınan taş Okey ise, ceza hesaplamasında sabit kıymet 13 olarak kabul edilir.</li>
                </ul>
            </div>

            <div class="rules-section">
                <div class="rules-section-title" style="color:var(--red)"><i class="fas fa-ban"></i> III. AĞIR CEZA MÜEYYİDELERİ (101 CEZALARI)</div>
                <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 8px;">Aşağıdaki hallerin vuku bulması durumunda, kuralı ihlal eden yahut rakibi lehine anında +101 puan ceza tahakkuk edilir:</p>
                <ul class="rules-list">
                    <li><span class="rule-num" style="background:var(--red); border-color:var(--red); color: white;">!</span><strong>Görkemli Açılış:</strong> 50 ve üzeri puanla per açılması durumunda rakip hanesine 101 ceza dercedilir.</li>
                    <li><span class="rule-num" style="background:var(--red); border-color:var(--red); color: white;">!</span><strong>Kudretli Çift:</strong> 7 ve üzeri çift ile açan oyuncu, rakibine 101 ceza kilitler.</li>
                    <li><span class="rule-num" style="background:var(--red); border-color:var(--red); color: white;">!</span><strong>Okey'in Gaspı:</strong> Masada açık duran Okey, Okey'i açan tarafın rakibi tarafından ele geçirilirse, karşı takıma 101 ceza yazılır.</li>
                    <li><span class="rule-num" style="background:var(--red); border-color:var(--red); color: white;">!</span><strong>İşlek Cürmü:</strong> Masaya "işlek" taş bırakma gafletinde bulunan oyuncu, 101 puanla cezalandırılır.</li>
                    <li><span class="rule-num" style="background:var(--red); border-color:var(--red); color: white;">!</span><strong>Bitiriş Hatası:</strong> Elinde Okey mevcut iken oyunu bitiren oyuncu, 101 ceza puanına müstahak olur.</li>
                </ul>
            </div>

            <div class="rules-section">
                <div class="rules-section-title" style="color:var(--gold)"><i class="fas fa-eye"></i> IV. GÖSTERGE VE MÜSTESNA DURUMLAR</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span><strong>Gösterge Sırrı:</strong> Masadaki göstergenin eşi şayet ilk turda oyuncunun eline gelirse, "Çift" giden oyuncu için Okey makamındadır. Lakin bu imtiyazdan faydalanmak isteyen kişi, ilk turda bu durumu masadaki diğer haziruna beyan etmekle mükelleftir. Sonraki turlarda bu taşın hükmü yoktur.</li>
                </ul>
            </div>

            <div class="rules-section">
                <div class="rules-section-title" style="color:var(--gold)"><i class="fas fa-balance-scale"></i> V. ADALET-İ MUTLAKA VE HİLE DİSİPLİNİ</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span><strong>İhbar ve Delil:</strong> Hileye tevessül eden oyuncu, sırası geçmeden evvel ifşa edilirse 101 ceza yer.</li>
                    <li><span class="rule-num">2</span><strong>El Çabukluğu:</strong> Turu geçirmek gayesiyle yapılan hileli hamleler, tespit edildiği an süreye bakılmaksızın cezalandırılır. Lakin hile yapılıp sıra selametle savuşturulmuşsa, bu durum rakiplerin dikkatsizliği addolunur ve ceza düşer.</li>
                </ul>
            </div>
        </div>

        <div id="rules-katlamali" class="rules-content">
            <div class="rules-intro">
                <strong style="color:var(--gold); font-size:16px; font-family:'Cinzel',serif;">📜 KMHC KATLAMALI KURALLARI</strong><br>
                Bu nizamname, masa dahilinde adaletin tesisi ve oyun disiplininin muhafazası amacıyla kaleme alınmıştır. Masaya oturan her oyuncu, aşağıda zikredilen maddeleri peşinen kabul ve taahhüt etmiş sayılır.
            </div>
            
            <div class="rules-section">
                <div class="rules-section-title" style="color:var(--gold)"><i class="fas fa-gavel"></i> I. AÇILIŞ VE İRADEYE DAİR HÜKÜMLER</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span><strong>Tur-u Evvel:</strong> Oyunun ilk turu ısınma ve nizam turudur; hiçbir oyuncu elini açamaz.</li>
                    <li><span class="rule-num">2</span><strong>Rücu Hakkı:</strong> Sırası henüz savuşturulmamış oyuncu, yaptığı hamleden dönme selahiyetine sahiptir. Soldan çektiği taşı mahaline iade edebilir; açtığı yahut işlediği taşları geri toplayabilir. Lakin sıra geçtiği an hüküm kesinleşir, dönüş yoktur.</li>
                </ul>
            </div>

            <div class="rules-section">
                <div class="rules-section-title" style="color:var(--gold)"><i class="fas fa-hand-holding"></i> II. YANDAN ALINAN TAŞLAR VE TAZMİNAT SİSTEMİ</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span><strong>Zorunlu İfşa:</strong> Atılan taşı haznesine dahil eden kişi, elini açmakla mükelleftir.</li>
                    <li><span class="rule-num">2</span><strong>Per Cezası:</strong> Yandan aldığı taşla per teşkil edip açan oyuncu, aldığı taşın bedelinin 10 katı miktarında rakip takıma ceza puanı yazdırır.</li>
                    <li><span class="rule-num">3</span><strong>Çift Cezası:</strong> Yandan aldığı taşla çift teşkil edip açan oyuncu, taş bedelinin 20 katı miktarında ceza puanı yansıtır.</li>
                    <li><span class="rule-num">4</span><strong>Okey'in Kıymeti:</strong> Şayet alınan taş Okey ise, ceza hesaplamasında sabit kıymet 13 olarak kabul edilir.</li>
                </ul>
            </div>

            <div class="rules-section">
                <div class="rules-section-title" style="color:var(--red)"><i class="fas fa-ban"></i> III. AĞIR CEZA MÜEYYİDELERİ (101 CEZALARI)</div>
                <p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 8px;">Aşağıdaki hallerin vuku bulması durumunda, kuralı ihlal eden yahut rakibi lehine anında +101 puan ceza tahakkuk edilir:</p>
                <ul class="rules-list">
                    <li><span class="rule-num" style="background:var(--red); border-color:var(--red); color: white;">!</span><strong>Görkemli Açılış:</strong> 50 ve üzeri puanla per açılması durumunda rakip hanesine 101 ceza dercedilir.</li>
                    <li><span class="rule-num" style="background:var(--red); border-color:var(--red); color: white;">!</span><strong>Kudretli Çift:</strong> 7 ve üzeri çift ile açan oyuncu, rakibine 101 ceza kilitler.</li>
                    <li><span class="rule-num" style="background:var(--red); border-color:var(--red); color: white;">!</span><strong>Okey'in Gaspı:</strong> Masada açık duran Okey, Okey'i açan tarafın rakibi tarafından ele geçirilirse, karşı takıma 101 ceza yazılır.</li>
                    <li><span class="rule-num" style="background:var(--red); border-color:var(--red); color: white;">!</span><strong>İşlek Cürmü:</strong> Masaya "işlek" taş bırakma gafletinde bulunan oyuncu, 101 puanla cezalandırılır.</li>
                    <li><span class="rule-num" style="background:var(--red); border-color:var(--red); color: white;">!</span><strong>Bitiriş Hatası:</strong> Elinde Okey mevcut iken oyunu bitiren oyuncu, 101 ceza puanına müstahak olur.</li>
                </ul>
            </div>

            <div class="rules-section">
                <div class="rules-section-title" style="color:var(--gold)"><i class="fas fa-eye"></i> IV. GÖSTERGE VE MÜSTESNA DURUMLAR</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span><strong>Gösterge Sırrı:</strong> Masadaki göstergenin eşi şayet ilk turda oyuncunun eline gelirse, "Çift" giden oyuncu için Okey makamındadır. Lakin bu imtiyazdan faydalanmak isteyen kişi, ilk turda bu durumu masadaki diğer haziruna beyan etmekle mükelleftir. Sonraki turlarda bu taşın hükmü yoktur.</li>
                </ul>
            </div>

            <div class="rules-section">
                <div class="rules-section-title" style="color:var(--gold)"><i class="fas fa-balance-scale"></i> V. ADALET-İ MUTLAKA VE HİLE DİSİPLİNİ</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span><strong>İhbar ve Delil:</strong> Hileye tevessül eden oyuncu, sırası geçmeden evvel ifşa edilirse 101 ceza yer.</li>
                    <li><span class="rule-num">2</span><strong>El Çabukluğu:</strong> Turu geçirmek gayesiyle yapılan hileli hamleler, tespit edildiği an süreye bakılmaksızın cezalandırılır. Lakin hile yapılıp sıra selametle savuşturulmuşsa, bu durum rakiplerin dikkatsizliği addolunur ve ceza düşer.</li>
                </ul>
            </div>
        </div>


    </div>`;
}

function switchRulesTab(id, btn) {
    document.querySelectorAll('.rules-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.rules-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('rules-' + id)?.classList.add('active');
}

// ─── DELETE FLOW ──────────────────────────────────────────────
function confirmDelete(matchId) {
    state.deleteTarget = matchId;
    document.getElementById('deleteModal').classList.add('open');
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
function buildMatchTeamsText(match, players) {
    const getName = id => players.find(p => p.id === id)?.name || '?';
    if (match.format === 'teams') {
        const t1 = (match.team1 || []).map(getName).join(' & ');
        const t2 = (match.team2 || []).map(getName).join(' & ');
        return `${t1} <span style="color:var(--text-muted)">vs</span> ${t2}`;
    }
    return (match.players || []).map(getName).join(', ');
}

function buildWinnerText(match, players) {
    const getName = id => players.find(p => p.id === id)?.name || '?';
    if (match.format === 'teams') {
        const wTeam = match.winnerTeam === 'team1' ? match.team1 : match.team2;
        return (wTeam || []).map(getName).join(' & ');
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
        <p>KMHC Okey çalışmaya hazır! Sadece Firebase projenizi bağlamanız gerekiyor.</p>
        <p style="margin-top:12px"><strong style="color:var(--text-primary)">Adım 1:</strong> <a href="https://firebase.google.com" target="_blank" style="color:var(--gold)">firebase.google.com</a> adresine gidin ve ücretsiz proje oluşturun.</p>
        <p><strong style="color:var(--text-primary)">Adım 2:</strong> Firestore Database oluşturun (Test modunda başlayın).</p>
        <p><strong style="color:var(--text-primary)">Adım 3:</strong> Web uygulaması ekleyin ve yapılandırma bilgilerini kopyalayın.</p>
        <p><strong style="color:var(--text-primary)">Adım 4:</strong> <code>js/config.js</code> dosyasını kendi bilgilerinizle doldurun.</p>
        <p style="margin-top:16px">Detaylı kurulum için <code>SETUP.md</code> dosyasına bakın.</p>
    </div>`;
}

// ─── ADMIN PAGE ───────────────────────────────────────────────
const PLAYER_COLORS = [
    '#4e9af1', '#f0b429', '#ef4444', '#10b981', '#8b5cf6',
    '#e67e22', '#1abc9c', '#e91e63', '#00bcd4', '#ff7043'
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
        .then((userCredential) => {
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
            <h1 class="page-title">⚙️ Admin Paneli</h1>
            <p class="page-subtitle">Oyuncu ve maç yönetimi</p>
        </div>
        <button class="btn btn-ghost btn-sm" onclick="logoutAdmin()">
            <i class="fas fa-sign-out-alt"></i> Çıkış Yap
        </button>
    </div>

    <!-- Oyuncu Yönetimi -->
    <div class="card admin-section">
        <div class="card-title"><i class="fas fa-users"></i> Oyuncu Yönetimi</div>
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
                    <div style="width:14px;height:14px;border-radius:50%;background:${p.color};border:1px solid rgba(255,255,255,0.2)"></div>
                    <button class="btn-icon btn" onclick="confirmDeletePlayer('${p.id}','${p.name}')" title="Oyuncuyu Sil" style="color:var(--red)">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </div>`).join('')}
        </div>
    </div>

    <!-- Maç Yönetimi -->
    <div class="card admin-section">
        <div class="card-title" style="display:flex;align-items:center;justify-content:space-between">
            <span><i class="fas fa-scroll"></i> Maç Yönetimi <span style="color:var(--text-muted);font-size:13px;font-weight:400">(${matches.length} maç)</span></span>
            <button class="btn btn-primary btn-sm" onclick="navigate('add-match')">
                <i class="fas fa-plus"></i> Yeni Maç
            </button>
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
                                <span class="badge badge-${gtClass}">${capitalizeFirst(m.gameType || '')}</span>
                                <span class="badge ${m.format === 'teams' ? 'badge-teams' : 'badge-individual'}">${m.format === 'teams' ? '2v2' : 'Bireysel'}</span>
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

function logoutAdmin() {
    state.adminAuthenticated = false;
    renderPage();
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

function confirmDeletePlayer(id, name) {
    const modal = document.getElementById('deleteModal');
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

// ─── EDIT MATCH MODAL ────────────────────────────────────────
function openEditMatchModal(matchId) {
    const match = state.matches.find(m => m.id === matchId);
    if (!match) return;
    state.editForm = {
        id: matchId,
        date: match.date || '',
        gameType: match.gameType || null,
        format: match.format || null,
        team1: [...(match.team1 || [])],
        team2: [...(match.team2 || [])],
        indivPlayers: match.format === 'individual' ? [...(match.players || [])] : [],
        winnerTeam: match.winnerTeam || null,
        winnerPlayerId: match.format === 'individual' ? (match.winners?.[0] || null) : null,
        notes: match.notes || '',
        handCount: match.handCount || 0,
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
            <label class="form-label">Okey Türü</label>
            <div class="option-group" id="editGameTypeBtns">
                <button class="option-btn blue-opt" data-value="düz" onclick="editSelectGameType(this)">🀄 Düz</button>
                <button class="option-btn" data-value="101" onclick="editSelectGameType(this)">🎯 101</button>
                <button class="option-btn red-opt" data-value="katlamalı" onclick="editSelectGameType(this)">🔥 Katlamalı</button>
            </div>
        </div>
        <div class="form-section">
            <label class="form-label">Format</label>
            <div class="option-group" id="editFormatBtns">
                <button class="option-btn" onclick="editSelectFormat('teams')">🤝 2v2 Takım</button>
                <button class="option-btn" onclick="editSelectFormat('individual')">👤 Bireysel</button>
            </div>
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
                </div>
            </div>
        </div>

        <div id="editIndivSection" style="display:none">
            <div class="form-section">
                <label class="form-label">Oynayan Oyuncular</label>
                <div class="individual-players-grid" id="editIndivPlayerBtns"></div>
            </div>
        </div>

        <div id="editExtraSettingsSection" style="margin-top:24px; border-top:1px solid var(--border); padding-top:16px;">
            <div class="form-section">
                <label class="form-label">Oynanan El Sayısı</label>
                <input type="number" id="editMatchHandCount" class="form-input" value="${state.editForm.handCount || ''}" min="1">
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
                <div id="editStakesDetailSection" style="display:${state.editForm.stakes.type !== 'Yok' && state.editForm.stakes.type ? 'block' : 'none'}; padding:12px; margin-top:8px; background:rgba(0,0,0,0.1); border-radius:var(--radius-sm); border:1px solid var(--border);">
                    <div id="editStakesHesabina" style="display:${state.editForm.stakes.type === 'Hesabına' ? 'flex' : 'none'}; flex-direction:column; gap:8px;">
                        <div>
                            <label class="form-label" style="font-size: 11px;">Hesap Tutarı (₺)</label>
                            <input type="number" id="editStakesAmount" class="form-input" value="${state.editForm.stakes.amount || ''}" min="0">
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
    document.querySelectorAll('#editFormatBtns .option-btn').forEach((b, i) => {
        const val = i === 0 ? 'teams' : 'individual';
        b.classList.toggle('selected', val === ef.format);
    });
    // Sections göster
    document.getElementById('editTeamSection').style.display = ef.format === 'teams' ? 'block' : 'none';
    document.getElementById('editIndivSection').style.display = ef.format === 'individual' ? 'block' : 'none';
    renderEditPlayerPool();
    renderEditIndivPlayers();
    renderEditSpectatorsPool();
}

function editSelectGameType(btn) {
    document.querySelectorAll('#editGameTypeBtns .option-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    state.editForm.gameType = btn.dataset.value;
}

function editSelectFormat(fmt) {
    state.editForm.format = fmt;
    state.editForm.team1 = [];
    state.editForm.team2 = [];
    state.editForm.indivPlayers = [];
    state.editForm.spectators = [];
    state.editForm.winnerTeam = null;
    state.editForm.winnerPlayerId = null;
    document.querySelectorAll('#editFormatBtns .option-btn').forEach((b, i) => {
        b.classList.toggle('selected', (i === 0 ? 'teams' : 'individual') === fmt);
    });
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
    pool.innerHTML = state.players.map(p => {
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
        b.classList.toggle('selected', (i === 0 ? 'team1' : 'team2') === state.editForm.winnerTeam);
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

    pool.innerHTML = state.players.filter(p => !playingIds.includes(p.id)).map(p => {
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
        b.classList.toggle('selected', (i === 0 ? 'team1' : 'team2') === team);
    });
}

function renderEditIndivPlayers() {
    const el = document.getElementById('editIndivPlayerBtns');
    if (!el) return;
    el.innerHTML = state.players.map(p => {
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
}

async function saveEditMatch() {
    const ef = state.editForm;
    if (!ef) return;
    let date = document.getElementById('editMatchDate')?.value;
    if (document.getElementById('editMatchDateUnknown')?.checked) date = 'Bilinmeyen';
    const notes = document.getElementById('editMatchNotes')?.value || '';
    if (!date) { showToast('Tarih seçin', 'error'); return; }
    if (!ef.gameType) { showToast('Okey türü seçin', 'error'); return; }
    if (!ef.format) { showToast('Format seçin', 'error'); return; }
    if (ef.format === 'teams') {
        if (ef.team1.length < 2 || ef.team2.length < 2) { showToast('Her takımda 2 oyuncu olmalı', 'error'); return; }
    } else {
        if (ef.indivPlayers.length < 2) { showToast('En az 2 oyuncu seçin', 'error'); return; }
    }

    // Otomatik Kazanan (Admin için de geçerli ise autoWinner veya varolanı koru. Edit işleminde score input'ları gelmediği için burada mecburen eski state'i koruyalım veya "Edit için de puanları hesapla" özelliği eklemeliyiz). 
    // Plan gereği edit sayfası gelişmiş hale getirilecek. O zamana kadar autoWinner veya mevcut value korunacak.
    let wT = ef.winnerTeam;
    let wP = ef.winnerPlayerId;

    const data = {
        date,
        gameType: ef.gameType,
        format: ef.format,
        players: ef.format === 'teams' ? [...ef.team1, ...ef.team2] : ef.indivPlayers,
        team1: ef.format === 'teams' ? ef.team1 : null,
        team2: ef.format === 'teams' ? ef.team2 : null,
        winnerTeam: ef.format === 'teams' ? ef.winnerTeam : null,
        winners: ef.format === 'individual'
            ? [ef.winnerPlayerId]
            : (ef.winnerTeam === 'team1' ? ef.team1 : ef.team2),
        notes,
        handCount: parseInt(document.getElementById('editMatchHandCount')?.value || '0') || 0,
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

// ─── MOBILE SIDEBAR ───────────────────────────────────────────
document.getElementById('menuToggle')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebarOverlay').classList.toggle('open');
});

document.getElementById('sidebarOverlay')?.addEventListener('click', () => {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('open');
});

// ─── NAV CLICK ────────────────────────────────────────────────
document.querySelectorAll('.nav-item').forEach(el => {
    el.addEventListener('click', e => {
        e.preventDefault();
        navigate(el.dataset.page);
    });
});

// ─── INIT ─────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', async () => {
    if (IS_DEMO_MODE) {
        renderSetupScreen();
        return;
    }

    if (!initDB()) {
        renderSetupScreen();
        return;
    }

    await seedInitialPlayers();

    subscribeToPlayers(players => {
        state.players = players;
        renderPage();
    });

    subscribeToMatches(matches => {
        state.matches = matches;
        renderPage();

        // TEK SEFERLİK GÜNCELLEME: 04-04 tarihli olanları Bilinmeyen yap
        if (!state.migrated0404) {
            state.migrated0404 = true;
            matches.filter(m => String(m.date).includes('04-04') && m.date !== 'Bilinmeyen').forEach(m => {
                updateMatch(m.id, { date: 'Bilinmeyen' });
            });
        }
    });
});
