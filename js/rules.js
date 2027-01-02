// js/rules.js - Kurallar sayfası

// ─── RULES PAGE ───────────────────────────────────────────────
const RULES_BUILTIN = {
    duz: `
            <div class="rules-intro">
                <strong>Düz Okey</strong>, Türk Okeyi'nin klasik hali. Masaya el açılmaz; taşlarını ıstakanda dizer, elin tamamı hazır olunca bitirirsin.
            </div>
            <div class="rules-section">
                <div class="rules-section-title"><i class="fas fa-chess-board"></i> Taşlar & Kurulum</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span>Oyun 106 taşla oynanır: sarı, mavi, kırmızı ve siyah renklerde 1'den 13'e kadar ikişer takım taş ve 2 sahte okey.</li>
                    <li><span class="rule-num">2</span>4 kişi oynanır. Bir oyuncu 15, diğerleri 14 taş alır. 15 taşlı oyuncu taş çekmeden bir taş atarak başlar, sıra sağa doğru döner.</li>
                    <li><span class="rule-num">3</span>Gösterge açık olarak belirlenir; sahte okey gösterge olamaz. Göstergenin aynı renkten bir üstü okeydir (gösterge 13 ise okey 1).</li>
                    <li><span class="rule-num">4</span>Okey, istenen her taşın yerine geçer.</li>
                    <li><span class="rule-num">5</span>Sahte okeyler joker değildir; o elde okey olan taşın kendi renk ve sayısı yerine kullanılır.</li>
                </ul>
            </div>
            <div class="rules-section">
                <div class="rules-section-title"><i class="fas fa-layer-group"></i> Per Kuralları</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span><strong>Seri:</strong> Aynı renkten ardışık en az 3 taş (örn: Kırmızı 5-6-7). 12-13-1 olur, 13-1-2 olmaz.</li>
                    <li><span class="rule-num">2</span><strong>Grup:</strong> Farklı renklerde aynı sayıdan 3 veya 4 taş (örn: Sarı 8, Mavi 8, Kırmızı 8).</li>
                    <li><span class="rule-num">3</span>Bir taş yalnızca bir perde kullanılır.</li>
                </ul>
            </div>
            <div class="rules-section">
                <div class="rules-section-title"><i class="fas fa-play"></i> Oyun Akışı</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span>Sırası gelen oyuncu ortadan bir taş çeker ya da solundaki oyuncunun son attığı taşı alır, ardından bir taş atar.</li>
                    <li><span class="rule-num">2</span>Oyun sırasında masaya per açılmaz ve açılış için puan barajı aranmaz.</li>
                    <li><span class="rule-num">3</span>Ortadaki taşlar biter ve sıradaki oyuncu atılan taşı almazsa el berabere sayılır, kimseden puan düşmez.</li>
                </ul>
            </div>
            <div class="rules-section">
                <div class="rules-section-title"><i class="fas fa-flag-checkered"></i> Bitiş</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span>14 taşını perlere tamamlayan oyuncu, 15. taşı ortaya kapalı koyup elini gösterir ve eli kazanır.</li>
                    <li><span class="rule-num">2</span><strong>Çift bitiş:</strong> Perler yerine 7 çift yaparak da bitirilir. Çift, aynı renk ve sayıdan iki taştır; okey eksik eşin yerine geçebilir.</li>
                    <li><span class="rule-num">3</span><strong>Okey atarak bitiş:</strong> Bitirirken ortaya kapatılan taş okey ise puan iki kat düşer.</li>
                </ul>
            </div>
            <div class="rules-section">
                <div class="rules-section-title"><i class="fas fa-calculator"></i> Puanlama</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span>Herkes 20 puanla başlar. Eşli oyunda puan takım olarak tutulur.</li>
                    <li><span class="rule-num">2</span>Normal bitişte rakiplerden 2 puan düşer.</li>
                    <li><span class="rule-num">3</span>Okey atarak ya da çiftten bitişte 4 puan düşer.</li>
                    <li><span class="rule-num">4</span>Çiftten bitip okey atılırsa 8 puan düşer.</li>
                    <li><span class="rule-num">5</span><strong>Gösterge:</strong> Göstergenin eşi elinde olan oyuncu, ilk hamlesinden önce gösterirse rakiplerden 1 puan düşer.</li>
                    <li><span class="rule-num">6</span>Bir oyuncunun ya da takımın puanı sıfıra indiğinde oyun biter; puanı en yüksek olan kazanır.</li>
                </ul>
            </div>
        `,
    yuzbiir: `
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
        `,
    katlamali: `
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

            <div class="rules-section">
                <div class="rules-section-title" style="color:var(--red)"><i class="fas fa-hand-fist"></i> VI. ELDEN BİTİŞ VE KATLAMA HÜKÜMLERİ</div>
                <ul class="rules-list">
                    <li><span class="rule-num">1</span><strong>Elden Bitişin Tarifi:</strong> Hiçbir per yahut çift indirmeksizin, bütün taşlarını perlere dizip son taşı atarak oyunu bitirmeye "elden bitiş" denir. Önce açma şartının (101 barajı) yerine getirilmesi aranmaz; el tek hamlede kapanır.</li>
                    <li><span class="rule-num">2</span><strong>Katlama Çarpanları:</strong> Çarpanlar üst üste biner. Elden bitişte cezalar 2 ile çarpılır; elden bitip son taşı Okey atarak bitiren oyuncu için cezalar bir kez daha 2 ile çarpılır.</li>
                    <li><span class="rule-num">3</span><strong>Okey ile Bitişin Müstesnası:</strong> Elden bitişte son taşın Okey olması, III. bölümdeki "Bitiriş Hatası" hükmünden istisnadır; bu halde 101 ceza yazılmaz, yukarıdaki Okey ile elden bitiş çarpanı uygulanır.</li>
                    <li><span class="rule-num" style="background:var(--red); border-color:var(--red); color: white;">!</span><strong>Eşin Açması:</strong> Eşi (takım arkadaşı) elini açmış olan oyuncunun takımı "açmış" sayılır. Bu durumda oyuncu sonradan eli bitirse bile bitiş elden bitiş sayılmaz; elden bitiş çarpanları düşer ve normal bitiş cezası uygulanır.</li>
                </ul>
            </div>
        `
};

function renderCustomRules(g) {
    if (!g.rules) {
        return `<div class="rules-empty">
            <i class="fas fa-circle-info"></i>
            <div><strong>Bu oyunun standart bir kural kılavuzu yok.</strong>
            Kurallar, masaya oturan oyuncuların kendi aralarındaki anlaşmasına göre belirleniyor.</div>
        </div>`;
    }
    return `<div class="rules-intro"><strong>${esc(g.name)}</strong> için masada geçerli kurallar:</div>
        <div class="rules-text">${esc(g.rules)}</div>`;
}

function renderRules() {
    const games = sortedGames();
    return `
    <div class="page-header">
        <h1 class="page-title">Oyun Kuralları</h1>
        <p class="page-subtitle">KMHCOyun masalarında geçerli kurallar</p>
    </div>
    <div class="card">
        <div class="rules-tabs">
            ${games.map((g, i) => `<button class="rules-tab ${i === 0 ? 'active' : ''}" onclick="switchRulesTab('${g.ruleTab}', this)">${g.emoji ? g.emoji + ' ' : ''}${esc(g.name)}</button>`).join('')}
        </div>
        ${games.map((g, i) => `<div id="rules-${g.ruleTab}" class="rules-content ${i === 0 ? 'active' : ''}">
            ${g.builtin ? RULES_BUILTIN[g.ruleTab] : renderCustomRules(g)}
        </div>`).join('')}
    </div>`;
}

function switchRulesTab(id, btn) {
    document.querySelectorAll('.rules-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.rules-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('rules-' + id)?.classList.add('active');
}
