/* ================================================================
   app.js — SPA Router, Navigation, Modals
   ================================================================ */

const App = {
    currentPage: 'home',
    particleSystem: null,

    init() {
        // Initialize particle system
        this.particleSystem = new ParticleSystem('particleCanvas');

        // Initialize test modules
        VRT.init();
        ART.init();

        // Bind events
        this.bindNavigation();
        this.bindHamburger();
        this.bindModals();
        this.bindBrand();

        // Initialize tilt effect for home cards
        initTiltEffect();

        // Handle initial route
        this.handleRoute();

        // Listen for hash changes
        window.addEventListener('hashchange', () => this.handleRoute());
    },

    /* ---------- Navigation ---------- */

    bindBrand() {
        document.getElementById('navBrand').addEventListener('click', (e) => {
            e.preventDefault();
            window.location.hash = 'home';
        });
    },

    bindNavigation() {
        // Close hamburger menu when any nav/dropdown link is clicked
        document.querySelectorAll('.nav-link, .dropdown-link[data-page]').forEach(link => {
            link.addEventListener('click', () => {
                document.getElementById('hamburgerDropdown').classList.remove('open');
                document.getElementById('hamburger').classList.remove('active');
            });
        });
    },

    /* ---------- Hamburger ---------- */

    bindHamburger() {
        const hamburger = document.getElementById('hamburger');
        const dropdown = document.getElementById('hamburgerDropdown');

        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            hamburger.classList.toggle('active');
            dropdown.classList.toggle('open');
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!hamburger.contains(e.target) && !dropdown.contains(e.target)) {
                hamburger.classList.remove('active');
                dropdown.classList.remove('open');
            }
        });
    },

    /* ---------- Modals ---------- */

    bindModals() {
        // Profile
        document.getElementById('profileBtn').addEventListener('click', (e) => {
            e.preventDefault();
            this.showProfile();
            this.closeHamburger();
        });

        document.getElementById('profileClose').addEventListener('click', () => {
            document.getElementById('profileModal').classList.remove('open');
        });

        document.getElementById('profileModal').addEventListener('click', (e) => {
            if (e.target.id === 'profileModal') {
                document.getElementById('profileModal').classList.remove('open');
            }
        });

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', (e) => {
            e.preventDefault();
            document.getElementById('logoutModal').classList.add('open');
            this.closeHamburger();
        });

        document.getElementById('logoutCancel').addEventListener('click', () => {
            document.getElementById('logoutModal').classList.remove('open');
        });

        document.getElementById('logoutConfirm').addEventListener('click', () => {
            Storage.clearAllScores();
            document.getElementById('logoutModal').classList.remove('open');
            // Reset tests
            VRT.reset();
            ART.reset();
            // Navigate home
            window.location.hash = 'home';
        });

        document.getElementById('logoutModal').addEventListener('click', (e) => {
            if (e.target.id === 'logoutModal') {
                document.getElementById('logoutModal').classList.remove('open');
            }
        });

        // Close modals on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.getElementById('profileModal').classList.remove('open');
                document.getElementById('logoutModal').classList.remove('open');
            }
        });
    },

    /* ---------- Routing ---------- */

    handleRoute() {
        const hash = window.location.hash.slice(1) || 'home';
        this.showPage(hash);
    },

    showPage(page) {
        const validPages = ['home', 'vrt', 'art', 'score'];
        if (!validPages.includes(page)) page = 'home';

        this.currentPage = page;

        // Update visible page
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        const pageEl = document.getElementById(`page-${page}`);
        if (pageEl) pageEl.classList.add('active');

        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.getAttribute('data-page') === page);
        });

        // Page-specific logic
        if (page === 'home') {
            this.particleSystem.start();
        } else {
            this.particleSystem.stop();
        }

        if (page === 'score') {
            Score.render();
        }

        // Scroll to top
        window.scrollTo(0, 0);
    },

    /* ---------- Profile ---------- */

    showProfile() {
        const profile = Storage.getProfile();
        document.getElementById('profileVrtSessions').textContent = profile.vrtSessions;
        document.getElementById('profileBestVrt').textContent =
            profile.bestVrt !== null ? `${Math.round(profile.bestVrt)} ms` : '--';
        document.getElementById('profileArtSessions').textContent = profile.artSessions;
        document.getElementById('profileBestArt').textContent =
            profile.bestArt !== null ? `${Math.round(profile.bestArt)} ms` : '--';
        document.getElementById('profileModal').classList.add('open');
    },

    /* ---------- Helpers ---------- */

    closeHamburger() {
        document.getElementById('hamburgerDropdown').classList.remove('open');
        document.getElementById('hamburger').classList.remove('active');
    }
};

/* ===== Boot ===== */
document.addEventListener('DOMContentLoaded', () => App.init());
