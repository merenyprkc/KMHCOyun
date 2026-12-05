// js/games.js - Oyun tanımları ve oyun seçenekleri

// ─── DASHBOARD ────────────────────────────────────────────────
// ─── OYUNLAR (hazır + admin'in eklediği) ──────────────────────
const BUILTIN_GAMES = [
    { key: 'düz',       name: 'Düz',       color: 'sky',    emoji: '🀄', builtin: true, ruleTab: 'duz' },
    { key: '101',       name: '101',       color: 'yellow', emoji: '🎯', builtin: true, ruleTab: 'yuzbiir' },
    { key: 'katlamalı', name: 'Katlamalı', color: 'coral',  emoji: '🔥', builtin: true, ruleTab: 'katlamali' }
];
const GAME_COLORS = ['yellow', 'coral', 'sky', 'mint', 'lilac', 'pink'];

function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function slugify(name) {
    return String(name).toLocaleLowerCase('tr-TR')
        .replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function allGames() {
    const custom = (state.games || []).map(g => ({
        key: g.id,
        name: g.name || g.id,
        color: GAME_COLORS.includes(g.color) ? g.color : 'mint',
        rules: typeof g.rules === 'string' && g.rules.trim() ? g.rules : null,
        emoji: typeof g.emoji === 'string' ? g.emoji : '',
        fields: Array.isArray(g.fields) ? g.fields : [],
        formats: Array.isArray(g.formats) && g.formats.length ? g.formats.filter(f => FORMAT_OPTIONS.some(o => o[0] === f)) : ['teams', 'individual'],
        winMode: ['high', 'low'].includes(g.winMode) ? g.winMode : 'manual',
        builtin: false,
        ruleTab: 'g-' + g.id
    }));
    // Sunucu/önbellek sırası değişse de görünüm sabit kalsın
    custom.sort((a, b) => a.key.localeCompare(b.key, 'tr'));
    return [...BUILTIN_GAMES, ...custom];
}

function gameByKey(key) {
    const k = (key || '').toLowerCase();
    return allGames().find(g => g.key === k) || null;
}
function gameLabel(key) { const g = gameByKey(key); return g ? g.name : capitalizeFirst(key || 'Oyun'); }
function gameColor(key) { const g = gameByKey(key); return `var(--${g ? g.color : 'sky'})`; }
function gameBadge(key) { return `<span class="badge" style="background:${gameColor(key)}">${esc(gameLabel(key))}</span>`; }

// En çok oynanandan en az oynanana (eşitlikte hazır oyunlar → ekleme sırası)
function sortedGames(matches = state.matches) {
    const counts = {};
    matches.forEach(m => { const k = (m.gameType || '').toLowerCase(); counts[k] = (counts[k] || 0) + 1; });
    return allGames()
        .map((g, i) => ({ ...g, count: counts[g.key] || 0, _i: i }))
        .sort((a, b) => b.count - a.count || a._i - b._i);
}

const FORMAT_OPTIONS = [['teams', '🤝 2v2 Takım'], ['individual', '👤 Bireysel'], ['duel', '⚔️ 1v1']];
function gameFormats(key) {
    const g = key ? gameByKey(key) : null;
    return g && !g.builtin && g.formats && g.formats.length ? g.formats : ['teams', 'individual'];
}
function formatKeyOf(format, variant) { return format === 'teams' ? 'teams' : (variant === 'duel' ? 'duel' : 'individual'); }
function formatLabel(format, variant) { return format === 'teams' ? '2v2' : (variant === 'duel' ? '1v1' : 'Bireysel'); }
function formatChecksHtml(prefix, cur) {
    const sel = cur && cur.length ? cur : ['teams', 'individual'];
    return `<div class="format-checks" id="${prefix}">${FORMAT_OPTIONS.map(([v, l]) =>
        `<label class="format-check"><input type="checkbox" value="${v}" ${sel.includes(v) ? 'checked' : ''}> ${l}</label>`).join('')}</div>`;
}
function readFormatChecks(id) {
    return [...document.querySelectorAll(`#${id} input:checked`)].map(i => i.value);
}
function isCustomGame(key) { const g = gameByKey(key); return !!g && !g.builtin; }
const WIN_MODES = [['manual', 'Manuel (kazananı ben seçerim)'], ['high', 'En yüksek puan kazanır'], ['low', 'En düşük puan kazanır']];
function gameWinMode(key) { const g = gameByKey(key); return g && !g.builtin ? (g.winMode || 'manual') : null; }
function needsManualWinner(key) { return isCustomGame(key) && gameWinMode(key) === 'manual'; }
function needsScores(key) { return !isCustomGame(key) || gameWinMode(key) !== 'manual'; }
function winModeSelectHtml(id, cur) {
    return `<select id="${id}" class="form-input">${WIN_MODES.map(([v, l]) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
}
function gameFields(key) { const g = gameByKey(key); return g && !g.builtin ? (g.fields || []) : []; }

// ─── Oyun seçenekleri (admin'in tanımladığı alanlar) ───────────
const FIELD_TYPES = [['number', 'Sayı'], ['text', 'Yazı'], ['choice', 'Seçenek listesi'], ['bool', 'Evet / Hayır']];

function fieldRowHtml(f = {}) {
    return `<div class="field-row" data-id="${esc(f.id || '')}">
        <input type="text" class="form-input f-label" placeholder="Seçenek adı (örn: Pişti sayısı)" maxlength="40" value="${esc(f.label || '')}">
        <select class="form-input f-type" onchange="this.closest('.field-row').querySelector('.f-choices').style.display = this.value === 'choice' ? '' : 'none'">
            ${FIELD_TYPES.map(([v, l]) => `<option value="${v}" ${f.type === v ? 'selected' : ''}>${l}</option>`).join('')}
        </select>
        <input type="text" class="form-input f-choices" placeholder="Seçenekler, virgülle ayır (Kupa, Maça, Karo)" value="${esc((f.choices || []).join(', '))}" style="${f.type === 'choice' ? '' : 'display:none'}">
        <button type="button" class="btn-icon btn" onclick="this.closest('.field-row').remove()" title="Kaldır"><i class="fas fa-times"></i></button>
    </div>`;
}

function addFieldRow(containerId, f) {
    document.getElementById(containerId)?.insertAdjacentHTML('beforeend', fieldRowHtml(f));
}

function fieldRowsHtml(fields) { return (fields || []).map(fieldRowHtml).join(''); }

// Satırları okur; hatalıysa toast gösterip { ok:false } döner
function readFields(containerId) {
    const rows = [...document.querySelectorAll(`#${containerId} .field-row`)];
    const fields = [];
    const used = new Set();
    for (const row of rows) {
        const label = row.querySelector('.f-label').value.trim();
        if (!label) continue;
        const type = row.querySelector('.f-type').value;
        let choices = [];
        if (type === 'choice') {
            choices = [...new Set(row.querySelector('.f-choices').value.split(',').map(x => x.trim()).filter(Boolean))];
            if (choices.length < 2) { showToast(`"${label}" için en az 2 seçenek yaz (virgülle ayır)`, 'error'); return { ok: false }; }
        }
        let id = row.dataset.id || slugify(label) || 'alan';
        let n = 2; const base = id;
        while (used.has(id)) id = `${base}-${n++}`;
        used.add(id);
        fields.push(type === 'choice' ? { id, label, type, choices } : { id, label, type });
    }
    if (fields.length > 10) { showToast('En fazla 10 seçenek ekleyebilirsin', 'error'); return { ok: false }; }
    return { ok: true, fields };
}

function renderCustomFieldInputs(fields, values, prefix) {
    return `<div class="custom-fields">${fields.map(f => {
        const id = prefix + f.id;
        const v = values?.[f.id];
        let input;
        if (f.type === 'number') input = `<input type="number" inputmode="decimal" id="${id}" class="form-input" value="${v ?? ''}">`;
        else if (f.type === 'choice') input = `<select id="${id}" class="form-input"><option value="">Seçilmedi</option>${f.choices.map(c => `<option value="${esc(c)}" ${v === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>`;
        else if (f.type === 'bool') input = `<select id="${id}" class="form-input"><option value="">Seçilmedi</option><option value="yes" ${v === true ? 'selected' : ''}>Evet</option><option value="no" ${v === false ? 'selected' : ''}>Hayır</option></select>`;
        else input = `<input type="text" id="${id}" class="form-input" value="${esc(v ?? '')}">`;
        return `<div class="custom-field"><label class="form-label" style="font-size:13px;margin-bottom:6px">${esc(f.label)}</label>${input}</div>`;
    }).join('')}</div>`;
}

function readCustomValues(fields, prefix) {
    const out = {};
    (fields || []).forEach(f => {
        const el = document.getElementById(prefix + f.id);
        if (!el || el.value === '') return;
        if (f.type === 'number') out[f.id] = Number(el.value);
        else if (f.type === 'bool') out[f.id] = el.value === 'yes';
        else out[f.id] = el.value;
    });
    return out;
}

function formatCustomValue(f, v) {
    if (f.type === 'bool') return v ? 'Evet' : 'Hayır';
    return String(v);
}

function gameOptionButtons(handler) {
    return sortedGames().map(g =>
        `<button class="option-btn" data-value="${g.key}" onclick="${handler}(this)" style="--sel:var(--${g.color})">${g.emoji ? g.emoji + ' ' : ''}${esc(g.name)}</button>`
    ).join('');
}
