// js/dashboard.js - Ana sayfa: hero, oyun kartları, sıralama, öne çıkanlar, görsel paylaşımı

function renderHero() {
    const names = sortedGames().map(g => g.name);
    const badge = names.slice(0, 3).join(' · ') + (names.length > 3 ? ' · …' : '');
    return `
    <section class="hero">
        <div class="hero-copy">
            <span class="hero-badge">${esc(badge)}</span>
            <h1>Masada kim kazandı,<br>defterde yazar.</h1>
            <p>Arkadaş grubunun skor defteri. Maçı gir, sıralama kendiliğinden güncellensin; kimin kaç kez yendiği de kayıtlı kalsın.</p>
            <div class="hero-actions">
                <button class="btn btn-primary btn-lg" onclick="scrollToLeaderboard()">Sıralamaya bak</button>
                <button class="btn btn-ghost btn-lg" onclick="goHistoryWithType('')">Maçlara göz at</button>
            </div>
        </div>
        <div class="hero-art" aria-hidden="true">
            <div class="sun"></div>
            <div class="tile t1">7</div>
            <div class="tile t2">12</div>
            <div class="tile t3">3</div>
            <div class="tile black"><i class="fas fa-star"></i></div>
            <div class="tile t4"><span>A</span><span class="heart"><i class="fas fa-heart"></i></span><span class="rev">A</span></div>
            <div class="die"><i></i><i></i><i></i><i></i><i></i></div>
        </div>
    </section>`;
}

function renderGameCards(matches, players) {
    return `
    <div class="section-header">
        <h2 class="section-title">Oyunlar</h2>
        <button class="link-arrow" onclick="goHistoryWithType('')">Hepsini gör →</button>
    </div>
    <div class="games-grid">
        ${sortedGames(matches).map(g => {
            const list = matches.filter(m => (m.gameType || '').toLowerCase() === g.key);
            const who = new Set(list.flatMap(m => m.players || [])).size;
            const last = list[0];
            return `<button class="game-card ${g.color}" onclick="goHistoryWithType('${g.key}')">
                <div class="game-card-top">
                    <h3>${g.emoji ? g.emoji + ' ' : ''}${esc(g.name)}</h3>
                    <span class="pill">${who} oyuncu</span>
                </div>
                <div class="game-card-bottom">
                    <div>
                        <div class="game-card-label">Kayıtlı maç</div>
                        <div class="game-card-num">${list.length}</div>
                    </div>
                    <div class="game-card-last">${last ? `Son kazanan<b>${buildWinnerText(last, players) || '-'}</b>` : 'Henüz maç yok'}</div>
                </div>
            </button>`;
        }).join('')}
    </div>`;
}

function leaderboardMatches() {
    const key = state.leaderboardFilter;
    return state.matches
        .filter(m => !key || (m.gameType || '').toLowerCase() === key)
        .filter(m => matchInPeriod(m, state.periodFilter));
}

function renderDashboard() {
    const { players, matches } = state;
    const filterKey = state.leaderboardFilter;
    const lbMatches = leaderboardMatches();

    const allStats = players.map(p => computePlayerStats(p, matches, players));
    const lbStats = players.map(p => computePlayerStats(p, lbMatches, players));
    const leaderboard = computeLeaderboard(lbStats);
    const recent = matches.slice(0, 5);
    // Öne çıkanlar, seçili oyun + dönem filtresine göre hesaplanır
    const topPlayer = leaderboard.find(s => s.total >= 1 && s.isEligible) || null;
    const longestStreak = [...lbStats].sort((a, b) => b.bestStreak - a.bestStreak)[0];
    const mostWins = [...lbStats].sort((a, b) => b.wins - a.wins)[0];
    const topSpectator = [...lbStats].sort((a, b) => (b.spectatorGames || 0) - (a.spectatorGames || 0))[0];
    const unlucky = [...leaderboard].filter(s => s.isEligible && s.total >= 3)
        .sort((a, b) => a.winRate - b.winRate || b.losses - a.losses)[0];
    const teamMatches = matches.filter(m => m.format === 'teams');

    // Şu anki seri
    const hot = [...allStats].sort((a, b) => b.streak - a.streak)[0];
    const hasHot = hot && hot.streak >= 2;
    const record = longestStreak && longestStreak.bestStreak > 0 ? longestStreak : null;

    const filterLabel = (filterKey ? gameLabel(filterKey) : 'Tüm oyunlar') + (state.periodFilter ? ' · ' + PERIODS.find(x => x.key === state.periodFilter).label : '');

    return `
    ${renderHero()}
    ${renderGameCards(matches, players)}

    <div class="dashboard-grid">
        <div class="card" id="siralama">
            <div class="panel-head">
                <div>
                    <h2 class="card-title">Sıralama</h2>
                    <div class="card-sub">${filterLabel} · ${lbMatches.length} maç</div>
                </div>
                <div class="chips">
                    <select class="period-select" onchange="setPeriodFilter(this.value)" aria-label="Dönem">
                        ${PERIODS.map(x => `<option value="${x.key}" ${state.periodFilter === x.key ? 'selected' : ''}>${x.label}</option>`).join('')}
                    </select>
                    <button class="chip ${filterKey === '' ? 'active' : ''}" onclick="setLeaderboardFilter('')">Tümü</button>
                    ${sortedGames().map(g => `<button class="chip ${filterKey === g.key ? 'active' : ''}" onclick="setLeaderboardFilter('${g.key}')">${esc(g.name)}</button>`).join('')}
                </div>
            </div>
            ${lbMatches.length === 0
                ? emptyState('Henüz maç yok', 'Maçlar admin panelinden eklenir.', 'fa-dice')
                : renderLeaderboardRows(leaderboard)}
            ${lbMatches.length ? `<button class="link-arrow" style="margin:14px 0 0" onclick="shareLeaderboardImage()"><i class="fas fa-share-alt"></i> Sıralamayı görsel olarak paylaş</button>` : ''}
            <div class="summary-strip">
                <div><b>${matches.length}</b><span>Toplam maç</span></div>
                <div><b>${players.length}</b><span>Oyuncu</span></div>
                <div><b>${teamMatches.length}</b><span>Takım maçı</span></div>
                <div><b>${matches.length - teamMatches.length}</b><span>Bireysel maç</span></div>
            </div>
        </div>

        <div class="dashboard-side">
            <div class="card">
                <h2 class="card-title">Son maçlar</h2>
                ${recent.length === 0
                    ? `<p style="color:var(--muted);font-size:14px;padding:12px 0">Henüz maç yok</p>`
                    : `<div class="recent-list">${recent.map(m => renderRecentMatchItem(m, players)).join('')}</div>
                       <button class="link-arrow" onclick="goHistoryWithType('')">Tüm maç geçmişi →</button>`}
            </div>

            <div class="streak-card">
                <div class="streak-label">Şu anki seri</div>
                <div class="streak-title">${hasHot ? `${hot.player.name} üst üste ${hot.streak} maç aldı` : 'Şu an aktif bir seri yok'}</div>
                <div class="streak-text">${record ? `Rekor: ${record.player.name}, ${record.bestStreak} maç üst üste.` : 'İlk seriyi kim başlatacak?'}</div>
            </div>
        </div>
    </div>

    <div class="section-header">
        <h2 class="section-title">Öne çıkanlar</h2>
    </div>
    <div class="stat-cards-grid">
        <div class="stat-card gold">
            <div class="stat-card-icon"><i class="fas fa-trophy"></i></div>
            <div class="stat-card-value">${topPlayer ? topPlayer.player.name : '-'}</div>
            <div class="stat-card-label">Lider (en iyi oran)</div>
        </div>
        <div class="stat-card blue">
            <div class="stat-card-icon"><i class="fas fa-fire-alt"></i></div>
            <div class="stat-card-value">${longestStreak && longestStreak.bestStreak > 0 ? longestStreak.player.name : '-'}</div>
            <div class="stat-card-label">Ateşli (${longestStreak && longestStreak.bestStreak ? longestStreak.bestStreak : 0} seri)</div>
        </div>
        <div class="stat-card green">
            <div class="stat-card-icon"><i class="fas fa-medal"></i></div>
            <div class="stat-card-value">${mostWins && mostWins.wins > 0 ? mostWins.player.name : '-'}</div>
            <div class="stat-card-label">Kral (en çok galibiyet)</div>
        </div>
        <div class="stat-card purple">
            <div class="stat-card-icon"><i class="fas fa-cloud-rain"></i></div>
            <div class="stat-card-value">${unlucky ? unlucky.player.name : '-'}</div>
            <div class="stat-card-label">Bahtsız (en düşük oran)</div>
        </div>
        <div class="stat-card red">
            <div class="stat-card-icon"><i class="fas fa-eye"></i></div>
            <div class="stat-card-value">${topSpectator && topSpectator.spectatorGames > 0 ? topSpectator.player.name : '-'}</div>
            <div class="stat-card-label">Tescilli yancı</div>
        </div>
    </div>`;
}

function renderSummaryRow(label, value, icon, color) {
    return `<div class="summary-row">
        <span><i class="fas ${icon}" style="color:var(--${color});width:16px;text-align:center"></i> ${label}</span>
        <b>${value}</b>
    </div>`;
}

function renderLeaderboardRows(leaderboard) {
    let rank = 1;
    const ranked = [], others = [];
    leaderboard.forEach(s => {
        if (s.isEligible && s.total > 0) ranked.push(lbRowHtml(s, rank++, true));
        else others.push(lbRowHtml(s, '–', false));
    });
    const open = !!state.showIneligible;
    return `<div class="lb-list">${ranked.join('') || '<p class="card-sub" style="padding:8px 0">Henüz sıralamaya giren yok.</p>'}</div>
    ${others.length ? `
    <button class="lb-toggle" id="lbToggle" onclick="toggleIneligible()">
        <i class="fas fa-chevron-down ${open ? 'open' : ''}"></i>
        <span>${open ? 'Sıralamaya dahil olmayanları gizle' : 'Sıralamaya dahil olmayanları göster'} (${others.length})</span>
    </button>
    <div class="lb-list lb-more ${open ? 'open' : ''}" id="lbMore">${others.join('')}</div>` : ''}`;
}

function toggleIneligible() {
    state.showIneligible = !state.showIneligible;
    const open = state.showIneligible;
    document.getElementById('lbMore')?.classList.toggle('open', open);
    const btn = document.getElementById('lbToggle');
    if (btn) {
        btn.querySelector('i').classList.toggle('open', open);
        const n = btn.querySelector('span').textContent.match(/\((\d+)\)/)?.[0] || '';
        btn.querySelector('span').textContent = (open ? 'Sıralamaya dahil olmayanları gizle ' : 'Sıralamaya dahil olmayanları göster ') + n;
    }
}

function lbRowHtml(s, shownRank, eligible) {
    const tone = playerTone(s.player.color);
    return `<div class="lb-row ${eligible ? '' : 'dim'}" onclick="showPlayerModal('${s.player.id}')">
        <div class="lb-rank">${shownRank}</div>
        ${avatarHtml(s.player, 46)}
        <div class="lb-main">
            <div class="lb-name">${s.player.name}
                ${shownRank === 1 ? '<i class="fas fa-crown crown"></i>' : ''}
                ${s.streak > 1 ? `<span class="streak-badge"><i class="fas fa-fire"></i>${s.streak}</span>` : ''}
                ${!eligible ? '<small>yeterli maç yok</small>' : ''}
            </div>
            <div class="lb-bar"><i style="width:${s.winRate}%;background:${tone}"></i></div>
        </div>
        <div class="lb-wins">${s.wins}<span>galibiyet</span><small class="lb-games">${s.total} maçta</small></div>
        <div class="lb-rate">%${s.winRate}</div>
    </div>`;
}

function renderRecentMatchItem(match, players) {
    const winnerText = buildWinnerText(match, players);
    return `<div class="recent-match-item" onclick="openMatchDetailModal('${match.id}')">
        <span class="rm-dot" style="background:${gameColor(match.gameType)}"></span>
        <div>
            <div class="rm-title">${esc(gameLabel(match.gameType))}</div>
            <div class="rm-sub">${isDraw(match) ? '🤝 BERABERE' : 'Kazanan: ' + (winnerText || '-')}</div>
        </div>
        <div class="rm-date">${formatRelativeDate(match.date)}</div>
    </div>`;
}

// ─── Sıralama görseli ─────────────────────────────────────────
async function shareLeaderboardImage() {
    const lbMatches = leaderboardMatches();
    const stats = state.players.map(p => computePlayerStats(p, lbMatches, state.players));
    const rows = computeLeaderboard(stats).filter(s => s.isEligible && s.total > 0).slice(0, 10);
    if (!rows.length) { showToast('Paylaşılacak sıralama yok', 'error'); return; }

    const W = 1080, rowH = 96, top = 250, H = top + rows.length * rowH + 110;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    const font = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    const ink = '#1B1B1F';
    g.fillStyle = '#FBF6EA'; g.fillRect(0, 0, W, H);

    g.fillStyle = ink; g.textBaseline = 'alphabetic';
    g.font = `800 64px ${font}`; g.fillText('KMHCOyun', 60, 100);
    g.font = `600 28px ${font}`; g.fillStyle = '#6b6658';
    const sub = (state.leaderboardFilter ? gameLabel(state.leaderboardFilter) : 'Tüm oyunlar')
        + (state.periodFilter ? ' · ' + PERIODS.find(x => x.key === state.periodFilter).label : '') + ` · ${lbMatches.length} maç`;
    g.fillText(sub, 60, 150);
    g.fillStyle = '#F2B94F'; g.fillRect(60, 175, 120, 10);

    rows.forEach((s, i) => {
        const y = top + i * rowH;
        g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 3;
        g.beginPath(); g.roundRect(50, y, W - 100, rowH - 14, 18); g.fill(); g.stroke();
        g.fillStyle = ink; g.font = `800 36px ${font}`; g.textAlign = 'center';
        g.fillText(String(i + 1), 100, y + 56);
        g.fillStyle = playerTone(s.player.color);
        g.beginPath(); g.arc(180, y + 41, 29, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = ink; g.font = `800 28px ${font}`;
        g.fillText((s.player.name || '?').charAt(0).toUpperCase(), 180, y + 52);
        g.textAlign = 'left'; g.font = `700 34px ${font}`;
        g.fillText(s.player.name + (i === 0 ? '  👑' : ''), 232, y + 52);
        g.textAlign = 'right'; g.font = `600 26px ${font}`; g.fillStyle = '#6b6658';
        g.fillText(`${s.wins}/${s.total}`, W - 230, y + 52);
        g.fillStyle = ink; g.font = `800 40px ${font}`;
        g.fillText(`%${s.winRate}`, W - 76, y + 54);
    });
    g.textAlign = 'center'; g.fillStyle = '#6b6658'; g.font = `600 24px ${font}`;
    g.fillText(new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }), W / 2, H - 40);

    const blob = await new Promise(res => c.toBlob(res, 'image/png'));
    if (!blob) { showToast('Görsel oluşturulamadı', 'error'); return; }
    const file = new File([blob], 'kmhcoyun-siralama.png', { type: 'image/png' });
    try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: 'KMHCOyun sıralaması' });
            return;
        }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'kmhcoyun-siralama.png';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    showToast('Görsel indirildi');
}
