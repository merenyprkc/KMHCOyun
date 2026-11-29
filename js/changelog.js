// js/changelog.js - "Yenilikler" penceresi (her sürümde bir kez gösterilir)

const CHANGELOG_VERSION = '2026-11-30';
const CHANGELOG_TITLE = 'Neler yeni?';
const CHANGELOG_LOOKS = [
    ['eski', 'Eski', 'img/eski.jpg'],
    ['yeni', 'Yeni', 'img/yeni.jpg'],
    ['koyu', 'Yeni (koyu)', 'img/yeni-koyu.jpg']
];
const CHANGELOG_ITEMS = [
    ['🎲', 'Kendi oyunun', 'Admin, istediği oyunu ekleyebilir: emoji, kurallar, oynanış şekli (2v2 / Bireysel / 1v1) ve kazananın nasıl belirleneceği (manuel, en yüksek ya da en düşük puan).'],
    ['⚔️', 'Kafa kafaya', 'Oyuncular sayfasında iki kişi seçip aralarındaki geçmişi gör.'],
    ['📅', 'Dönem filtresi', 'Sıralamayı bu ay, son 30 gün ya da bu yıl için görebilirsin. Öne çıkanlar da buna göre değişir.'],
    ['☔', 'Bahtsız', 'Öne çıkanlara en düşük kazanma oranına sahip oyuncu eklendi.'],
    ['💚', 'Kalpler', 'En yüksek kazanma oranlı çiftte yeşil, admin\'in eş yaptığı çiftte kırmızı kalp çıkar.'],
    ['🤝', 'Berabere', 'Takım puanları eşitse maç berabere sayılır.'],
    ['🖼️', 'Sıralamayı paylaş', 'Sıralamayı görsel olarak indir ya da paylaş.'],
    ['🌙', 'Yeni tasarım ve koyu mod', 'Site baştan tasarlandı. Sağ üstteki ay simgesiyle koyu moda geçebilirsin.'],
    ['📋', 'Sıralama düzeni', 'Sıralamaya girmeyenler artık gizli, istersen açıp kaydırabilirsin.']
];

function showChangelog(force) {
    let seen = null;
    try { seen = localStorage.getItem('changelogSeen'); } catch (e) { }
    if (!force && seen === CHANGELOG_VERSION) return;

    const content = document.getElementById('changelogContent');
    if (!content) return;
    content.innerHTML = `
        <div class="modal-header">
            <h3>✨ ${CHANGELOG_TITLE}</h3>
            <button class="modal-close" onclick="closeChangelog()"><i class="fas fa-times"></i></button>
        </div>
        <div class="modal-body">
            <ul class="changelog-list">
                ${CHANGELOG_ITEMS.map(([icon, title, text]) => `
                <li><span class="changelog-icon">${icon}</span><div><b>${title}</b><p>${text}</p></div></li>`).join('')}
            </ul>
            <div class="changelog-looks">
                <div class="changelog-tabs">
                    ${CHANGELOG_LOOKS.map(([k, l], i) => `<button class="chip ${i === 1 ? 'active' : ''}" data-look="${k}" onclick="showLook('${k}')">${l}</button>`).join('')}
                </div>
                <img id="changelogLook" src="${CHANGELOG_LOOKS[1][2]}" alt="Site görünümü (örnek verilerle)" loading="lazy">
                <p class="changelog-note">Örnek verilerle hazırlanmış görüntüdür.</p>
            </div>
            <button class="btn btn-primary" style="width:100%;margin-top:18px" onclick="closeChangelog()">Anladım</button>
        </div>`;
    document.getElementById('changelogModal').classList.add('open');
}

function showLook(key) {
    const look = CHANGELOG_LOOKS.find(l => l[0] === key);
    if (!look) return;
    document.getElementById('changelogLook').src = look[2];
    document.querySelectorAll('.changelog-tabs .chip').forEach(c => c.classList.toggle('active', c.dataset.look === key));
}

function closeChangelog(e) {
    if (e && e.target && e.target.id !== 'changelogModal') return;
    document.getElementById('changelogModal')?.classList.remove('open');
    try { localStorage.setItem('changelogSeen', CHANGELOG_VERSION); } catch (err) { }
}
