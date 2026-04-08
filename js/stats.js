// js/stats.js - İstatistik hesaplama

// ─── Kazanan mı? ──────────────────────────────────────────────
function isWinner(playerId, match) {
    if (match.format === 'teams') {
        if (match.winnerTeam === 'team1') return (match.team1 || []).includes(playerId);
        if (match.winnerTeam === 'team2') return (match.team2 || []).includes(playerId);
        return false;
    }
    return (match.winners || []).includes(playerId);
}

// ─── Oyuncu İstatistikleri ────────────────────────────────────
function computePlayerStats(player, matches, allPlayers) {
    const myMatches = matches.filter(m => (m.players || []).includes(player.id));
    const spectatorMatches = matches.filter(m => (m.spectators || []).includes(player.id));
    const sorted    = [...myMatches].sort((a, b) => {
        if (a.date === 'Bilinmeyen' && b.date !== 'Bilinmeyen') return 1;
        if (a.date !== 'Bilinmeyen' && b.date === 'Bilinmeyen') return -1;
        return a.date > b.date ? 1 : (a.date < b.date ? -1 : 0);
    });

    let wins = 0, losses = 0;
    let currentStreak = 0, bestStreak = 0, finalStreak = 0;
    const gameTypes = { 'düz': 0, '101': 0, 'katlamalı': 0 };
    const teamGames = {}, teamWins = {};

    for (const match of sorted) {
        const won = isWinner(player.id, match);
        
        if (won) {
            wins++;
            if (match.date !== 'Bilinmeyen') {
                currentStreak++;
                if (currentStreak > bestStreak) bestStreak = currentStreak;
            }
        } else {
            losses++;
            if (match.date !== 'Bilinmeyen') {
                currentStreak = 0;
            }
        }

        const gt = (match.gameType || '').toLowerCase();
        if (gt in gameTypes) gameTypes[gt]++;

        // Partner istatistikleri (sadece takım maçlarında)
        if (match.format === 'teams') {
            const myTeam = (match.team1 || []).includes(player.id) ? match.team1 : match.team2;
            const partner = (myTeam || []).find(id => id !== player.id);
            if (partner) {
                teamGames[partner] = (teamGames[partner] || 0) + 1;
                if (won) teamWins[partner] = (teamWins[partner] || 0) + 1;
            }
        }
    }

    finalStreak = currentStreak;

    // En iyi partner
    let bestPartner = null, bestPartnerRate = -1, bestPartnerGames = 0;
    for (const [pid, games] of Object.entries(teamGames)) {
        const w    = teamWins[pid] || 0;
        const rate = games > 0 ? w / games : 0;
        if (rate > bestPartnerRate || (rate === bestPartnerRate && games > bestPartnerGames)) {
            bestPartnerRate  = rate;
            bestPartner      = allPlayers.find(p => p.id === pid) || null;
            bestPartnerGames = games;
        }
    }

    const total   = myMatches.length;
    const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;

    return {
        player,
        total,
        wins,
        losses,
        winRate,
        gameTypes,
        streak:     finalStreak,
        bestStreak,
        bestPartner,
        bestPartnerRate: bestPartnerRate >= 0 ? Math.round(bestPartnerRate * 100) : 0,
        teamGames,
        teamWins,
        spectatorGames: spectatorMatches.length,
        recentMatches: [...myMatches]
            .sort((a, b) => {
                if (a.date === 'Bilinmeyen' && b.date !== 'Bilinmeyen') return 1;
                if (a.date !== 'Bilinmeyen' && b.date === 'Bilinmeyen') return -1;
                return a.date > b.date ? -1 : (a.date < b.date ? 1 : 0);
            })
            .slice(0, 10)
    };
}

// ─── Takım (Çift) İstatistikleri ─────────────────────────────
function computeTeamPairStats(matches, players) {
    const pairs = {};

    for (const match of matches) {
        if (match.format !== 'teams') continue;

        processPair(match.team1, match.winnerTeam === 'team1', pairs);
        processPair(match.team2, match.winnerTeam === 'team2', pairs);
    }

    return Object.entries(pairs).map(([key, s]) => {
        const [id1, id2] = key.split('||');
        return {
            key,
            player1:  players.find(p => p.id === id1),
            player2:  players.find(p => p.id === id2),
            games:    s.games,
            wins:     s.wins,
            losses:   s.games - s.wins,
            winRate:  s.games > 0 ? Math.round((s.wins / s.games) * 100) : 0
        };
    })
    .filter(p => p.player1 && p.player2)
    .sort((a, b) => {
        // Önce oyunlu, sonra kazanma oranına göre
        if (b.games !== a.games) return b.games - a.games;
        return b.winRate - a.winRate;
    });
}

function processPair(team, won, pairs) {
    if (!team || team.length < 2) return;
    const key = [...team].sort().join('||');
    if (!pairs[key]) pairs[key] = { games: 0, wins: 0 };
    pairs[key].games++;
    if (won) pairs[key].wins++;
}

// ─── Liderlik Tablosu ─────────────────────────────────────────
function computeLeaderboard(playerStats) {
    if (!playerStats || playerStats.length === 0) return [];
    
    // Liderlik barajı: Grupta en çok maça çıkan kişinin maç sayısının 4'e bölünüp yukarı yuvarlanması
    const maxGames = Math.max(0, ...playerStats.map(p => p.total));
    const minRequiredGames = Math.ceil(maxGames / 4);

    return [...playerStats]
        .map(p => ({ ...p, isEligible: p.total >= minRequiredGames }))
        .sort((a, b) => {
            if (a.isEligible !== b.isEligible) return a.isEligible ? -1 : 1; // Barajı geçenler üstte
            if (b.winRate !== a.winRate) return b.winRate - a.winRate;
            if (b.wins    !== a.wins)    return b.wins    - a.wins;
            return b.total - a.total;
        });
}

// ─── Son N Maç Formu ──────────────────────────────────────────
function computeRecentForm(playerId, matches, n = 5) {
    const recent = [...matches]
        .filter(m => (m.players || []).includes(playerId))
        .sort((a, b) => {
            if (a.date === 'Bilinmeyen' && b.date !== 'Bilinmeyen') return 1;
            if (a.date !== 'Bilinmeyen' && b.date === 'Bilinmeyen') return -1;
            return a.date > b.date ? -1 : (a.date < b.date ? 1 : 0);
        })
        .slice(0, n);
    return recent.map(m => ({
        won:  isWinner(playerId, m),
        date: m.date,
        gameType: m.gameType
    }));
}

// ─── Win Rate Rengi ───────────────────────────────────────────
function winRateColor(rate) {
    if (rate >= 60) return 'var(--green)';
    if (rate >= 40) return 'var(--gold)';
    return 'var(--red)';
}

// ─── Tarih Formatlayıcı ───────────────────────────────────────
function formatDate(dateStr) {
    if (!dateStr) return { day: '-', month: '', year: '' };
    if (dateStr === 'Bilinmeyen' || dateStr.includes('04-04')) return { day: '?', month: 'Bilinmeyen', year: '' };
    
    const [y, m, d] = dateStr.split('-');
    const months = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
    return { day: d, month: months[parseInt(m, 10) - 1], year: y };
}

function formatDateFull(dateStr) {
    if (!dateStr) return '-';
    if (dateStr === 'Bilinmeyen' || dateStr.includes('04-04')) return 'Bilinmeyen Tarih';
    const { day, month, year } = formatDate(dateStr);
    return `${day} ${month} ${year}`;
}
