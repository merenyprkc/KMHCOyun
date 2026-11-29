// js/teams-records.js - Ortaklıklar ve En'ler sayfaları

// ─── TEAMS PAGE ───────────────────────────────────────────────
function renderTeams() {
    const { players, matches } = state;
    const pairs = computeTeamPairStats(matches, players);
    const teamMatches = matches.filter(m => m.format === 'teams');

    return `
    <div class="page-header">
        <h1 class="page-title">Ortaklıklar</h1>
        <p class="page-subtitle">${teamMatches.length} takım maçından hesaplandı</p>
        <p class="heart-legend"><i class="fas fa-heart heart heart-green"></i> en yüksek kazanma oranı (en az 3 maç) &nbsp; <i class="fas fa-heart heart heart-red"></i> eşler</p>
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
                <div class="pair-card-name">${pairNamesHtml([player1.id, player2.id], id => id === player1.id ? player1.name : player2.name)}</div>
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
        <h1 class="page-title">Bütün Enler</h1>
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
        ${topPlayed ? renderValCard('Masa Bağımlısı', topPlayed.player.name, topPlayed.total + ' Maç Yaptı', 'fa-dice', 'green') : ''}
        ${maxHandsMatch ? renderCardWithMatch('En Uzun Süren Maç', maxHands + ' El', maxHandsMatch, buildMatchTeamsText(maxHandsMatch, players) + '<br>' + formatDateFull(maxHandsMatch.date), 'fa-hourglass-half', 'blue') : ''}
    </div>
    `;
}
