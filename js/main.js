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

    subscribeToGames(games => {
        state.games = games;
        renderPage();
    });

    subscribeToMatches(matches => {
        state.matches = matches;
        renderPage();
    });
});
