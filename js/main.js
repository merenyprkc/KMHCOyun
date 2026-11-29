// js/main.js - Tema, gezinme, başlatma

// ─── TEMA (açık / koyu) ───────────────────────────────────────
function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#1B1916' : '#F4EEE2');
    try { localStorage.setItem('theme', theme); } catch (e) { }
}

document.getElementById('themeToggle')?.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
});
applyTheme(document.documentElement.getAttribute('data-theme') || 'light');

document.getElementById('brandLink')?.addEventListener('click', e => {
    e.preventDefault();
    navigate('dashboard');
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
    setTimeout(() => showChangelog(), 600);
    if (IS_DEMO_MODE) {
        renderSetupScreen();
        return;
    }

    if (!initDB()) {
        renderSetupScreen();
        return;
    }

    await seedInitialPlayers();

    // İlk çizimi, yerel önbellekteki eski veriyle değil sunucudan gelen güncel veriyle yap.
    // Aksi halde oyun kartlarının sırası önce eski sayılarla çizilip sonra değişir.
    subscribeToPlayers((players, fresh) => {
        state.players = players;
        if (fresh) state.ready.players = true;
        scheduleRender();
    });

    subscribeToGames((games, fresh) => {
        state.games = games;
        if (fresh) state.ready.games = true;
        scheduleRender();
    });

    subscribeToMatches((matches, fresh) => {
        state.matches = matches;
        if (fresh) state.ready.matches = true;
        scheduleRender();
    });

    // Yazı tipleri ve ikonlar yüklenmeden çizme: sonradan harfler/ikonlar yer değiştirip sayfa "yenileniyor" gibi görünür
    const fontLoads = [
        '800 16px "Bricolage Grotesque"', '500 16px "Bricolage Grotesque"',
        '400 16px Inter', '700 16px Inter', '800 16px Inter',
        '900 16px "Font Awesome 6 Free"', '400 16px "Font Awesome 6 Free"'
    ].map(f => document.fonts ? document.fonts.load(f).catch(() => { }) : Promise.resolve());
    Promise.race([Promise.all(fontLoads), new Promise(r => setTimeout(r, 2000))]).then(() => {
        state.ready.fonts = true;
        scheduleRender();
    });

    // Bir koleksiyon hiç cevap vermezse (izin hatası vb.) yükleme ekranında takılma
    setTimeout(() => {
        if (!state.firstRendered) {
            state.ready = { players: true, matches: true, games: true, fonts: true };
            scheduleRender();
        }
    }, 3000);
});
