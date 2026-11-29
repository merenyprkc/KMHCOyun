// js/players.js - Oyuncular sayfası, kafa kafaya, oyuncu detayı

// ─── PLAYERS PAGE ─────────────────────────────────────────────
function renderPlayers() {
    const { players, matches } = state;
    const allStats = players.map(p => computePlayerStats(p, matches, players));

    return `
    <div class="page-header">
        <h1 class="page-title">Oyuncular</h1>
        <p class="page-subtitle">Tüm oyuncuların istatistikleri</p>
    </div>
    ${players.length === 0 ? emptyState('Oyuncu yok', 'Oyuncular otomatik eklenir.', 'fa-users') :
            `<div class="players-grid">${allStats.map(s => renderPlayerCard(s)).join('')}</div>`}
    ${players.length >= 2 ? renderHeadToHead() : ''}`;
}

function renderHeadToHead() {
    const { players, matches, h2h } = state;
    const opts = sel => `<option value="">Oyuncu seç</option>` + players.map(p => `<option value="${p.id}" ${sel === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('');
    const a = players.find(p => p.id === h2h.a), b = players.find(p => p.id === h2h.b);
    let body = '<p class="card-sub" style="margin:18px 0 0">İki oyuncu seç, aralarındaki geçmişi gör.</p>';
    if (a && b && a.id === b.id) body = '<p class="card-sub" style="margin:18px 0 0">Farklı iki oyuncu seçmelisin.</p>';
    else if (a && b) {
        const r = computeHeadToHead(a.id, b.id, matches, h2h.game);
        const ag = r.against;
        const pct = ag.total ? Math.round(ag.aWins / ag.total * 100) : 50;
        const chips = r.recent.map(x => {
            const m = x.match;
            const label = x.result === 'draw' ? 'Berabere' : x.kind === 'together' ? (x.result === 'win' ? 'Birlikte kazandı' : 'Birlikte kaybetti')
                : (x.result === 'a' ? `${a.name} aldı` : x.result === 'b' ? `${b.name} aldı` : 'Üçüncü biri aldı');
            return `<button class="h2h-chip" onclick="openMatchDetailModal('${m.id}')">${esc(gameLabel(m.gameType))} · ${formatRelativeDate(m.date)}<b>${esc(label)}</b></button>`;
        }).join('');
        body = `
        <div class="h2h-versus">
            <div class="h2h-side">${avatarHtml(a, 56)}<div class="h2h-name">${esc(a.name)}</div><div class="h2h-score">${ag.aWins}</div></div>
            <div class="h2h-mid">karşı karşıya<small>${ag.total} maç${ag.draws ? ` · ${ag.draws} berabere` : ''}${ag.other ? ` · ${ag.other} üçüncü kişi` : ''}</small></div>
            <div class="h2h-side">${avatarHtml(b, 56)}<div class="h2h-name">${esc(b.name)}</div><div class="h2h-score">${ag.bWins}</div></div>
        </div>
        <div class="lb-bar h2h-bar"><i style="width:${pct}%;background:${playerTone(a.color)}"></i></div>
        <div class="h2h-together">🤝 Aynı takımda: <b>${r.together.total}</b> maç${r.together.total ? `, <b>${r.together.wins}</b> galibiyet (%${Math.round(r.together.wins / r.together.total * 100)})` : ''}</div>
        ${r.recent.length ? `<div class="h2h-recent">${chips}</div>` : '<p class="card-sub" style="margin-top:14px">Bu ikili ortak maç yapmamış.</p>'}`;
    }
    return `<div class="card h2h-card">
        <h2 class="card-title">Kafa kafaya</h2>
        <div class="h2h-controls">
            <select class="form-input" onchange="setH2H('a', this.value)">${opts(h2h.a)}</select>
            <span>vs</span>
            <select class="form-input" onchange="setH2H('b', this.value)">${opts(h2h.b)}</select>
            <select class="form-input" onchange="setH2H('game', this.value)">
                <option value="">Tüm oyunlar</option>
                ${sortedGames(matches).map(g => `<option value="${g.key}" ${h2h.game === g.key ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}
            </select>
        </div>
        ${body}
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
                <div class="card-title" style="font-size:14px;margin-bottom:10px"><i class="fas fa-dice"></i> Oyun Dağılımı</div>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                    ${Object.entries(s.gameTypes).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<div class="badge" style="background:${gameColor(k)}">${esc(gameLabel(k))}: ${v}</div>`).join('') || '<span style="color:var(--muted);font-size:13px">Henüz maç yok</span>'}
                </div>
            </div>

            ${form.length > 0 ? `
            <div style="margin-bottom:20px">
                <div class="card-title" style="font-size:14px;margin-bottom:10px"><i class="fas fa-history"></i> Son Form</div>
                <div style="display:flex;gap:6px">
                    ${form.map(f => `<div title="${f.date}" style="width:32px;height:32px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;background:${f.won ? 'var(--mint)' : 'var(--coral)'};color:var(--ink-fixed);border:2px solid var(--ink-fixed)">${f.won ? 'G' : 'M'}</div>`).join('')}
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
