(function () {
    'use strict';
    var doc = document.documentElement;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    document.getElementById('year').textContent = new Date().getFullYear();

    /* ---- Theme toggle ---- */
    var toggle = document.getElementById('themeToggle');
    function syncIcon() {
        toggle.innerHTML = doc.getAttribute('data-theme') === 'light'
            ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    }
    syncIcon();
    toggle.addEventListener('click', function () {
        var next = doc.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        doc.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
        syncIcon();
    });

    /* ---- Mobile nav ---- */
    var navToggle = document.getElementById('navToggle');
    var navLinks = document.getElementById('navLinks');
    navToggle.addEventListener('click', function () {
        var open = navLinks.classList.toggle('open');
        navToggle.setAttribute('aria-expanded', open);
    });
    navLinks.addEventListener('click', function (e) {
        if (e.target.tagName === 'A') {
            navLinks.classList.remove('open');
            navToggle.setAttribute('aria-expanded', 'false');
        }
    });

    /* ---- Scroll progress + scrollspy ---- */
    var progress = document.getElementById('progress');
    var links = [].slice.call(document.querySelectorAll('.nav-links a'));
    var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    function onScroll() {
        var h = doc.scrollHeight - window.innerHeight;
        progress.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
        var y = window.scrollY + window.innerHeight * 0.35, current = -1;
        sections.forEach(function (s, i) { if (s && s.offsetTop <= y) current = i; });
        links.forEach(function (a, i) { a.classList.toggle('active', i === current); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---- Reveal on scroll (stagger siblings) ---- */
    var groups = document.querySelectorAll('.bento, .projects, .skills, .timeline, .gi-grid, .hero-copy');
    groups.forEach(function (g) {
        [].slice.call(g.querySelectorAll(':scope > .reveal')).forEach(function (el, i) {
            el.style.setProperty('--d', i * 90 + 'ms');
        });
    });
    var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
            if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;
    document.querySelectorAll('.reveal').forEach(function (el) {
        if (io) io.observe(el); else el.classList.add('in');
    });

    /* ---- Card spotlight follows cursor ---- */
    document.querySelectorAll('.spot').forEach(function (card) {
        card.addEventListener('pointermove', function (e) {
            var r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
    });

    /* ---- Rotating hero word ---- */
    var swap = document.getElementById('swap');
    var words = ['decisions', 'products', 'stories', 'forecasts', 'clarity'];
    var wi = 0;
    if (!reduce) {
        setInterval(function () {
            swap.classList.add('out');
            setTimeout(function () {
                wi = (wi + 1) % words.length;
                swap.textContent = words[wi];
                swap.classList.remove('out');
            }, 420);
        }, 2600);
    }

    /* ---- Count-up stats ---- */
    var statIO = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
            if (!en.isIntersecting) return;
            statIO.unobserve(en.target);
            var el = en.target;
            var target = parseFloat(el.dataset.count);
            var dec = parseInt(el.dataset.decimals || '0', 10);
            var suffix = el.dataset.suffix || '';
            if (reduce) return;
            var start = performance.now(), dur = 1400;
            (function tick(now) {
                var p = Math.min((now - start) / dur, 1);
                var eased = 1 - Math.pow(1 - p, 3);
                el.textContent = (target * eased).toFixed(dec) + (p === 1 ? suffix : '');
                if (p < 1) requestAnimationFrame(tick);
            })(start);
        });
    }, { threshold: 0.6 }) : null;
    document.querySelectorAll('[data-count]').forEach(function (el) { if (statIO) statIO.observe(el); });
})();
