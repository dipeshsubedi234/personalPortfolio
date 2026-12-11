(function () {
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Header state on scroll + back-to-top button
    var header = document.getElementById('siteHeader');
    var topBtn = document.getElementById('scrollTop');
    function onScroll() {
        var y = window.scrollY || document.documentElement.scrollTop;
        header.classList.toggle('scrolled', y > 20);
        topBtn.classList.toggle('show', y > 400);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    // Mobile menu
    var toggle = document.getElementById('menuToggle');
    var menu = document.getElementById('navMenu');
    function setMenu(open) {
        menu.classList.toggle('active', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    toggle.addEventListener('click', function () { setMenu(!menu.classList.contains('active')); });
    menu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

    // Highlight the nav link of the section in view
    var links = {};
    menu.querySelectorAll('a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    if ('IntersectionObserver' in window) {
        var navObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting && links[en.target.id]) {
                    Object.keys(links).forEach(function (k) { links[k].classList.remove('active'); });
                    links[en.target.id].classList.add('active');
                }
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        document.querySelectorAll('main section[id]').forEach(function (s) { navObs.observe(s); });

        // Skill bars: fill + count up when the section comes into view
        var skills = document.getElementById('skills');
        var skillObs = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                skills.classList.add('skills-in');
                countUp();
                obs.disconnect();
            });
        }, { threshold: 0.25 });
        skillObs.observe(skills);

        // Timeline dots light up as each entry is reached
        var tlObs = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { en.target.classList.add('in'); tlObs.unobserve(en.target); }
            });
        }, { rootMargin: '0px 0px -30% 0px' });
        document.querySelectorAll('.timeline-item').forEach(function (t) { tlObs.observe(t); });
    } else {
        document.getElementById('skills').classList.add('skills-in');
        document.querySelectorAll('.timeline-item').forEach(function (t) { t.classList.add('in'); });
    }

    function countUp() {
        var els = document.querySelectorAll('.skill-pct');
        if (reduceMotion) return;
        els.forEach(function (el) {
            var to = parseInt(el.getAttribute('data-to'), 10);
            var start = null;
            function step(ts) {
                if (!start) start = ts;
                var p = Math.min((ts - start) / 1400, 1);
                var eased = 1 - Math.pow(1 - p, 3);
                el.textContent = Math.round(to * eased) + '%';
                if (p < 1) requestAnimationFrame(step);
            }
            requestAnimationFrame(step);
        });
    }

    // Footer year
    var yr = document.getElementById('year');
    if (yr) yr.textContent = new Date().getFullYear();

    // Contact form: send without leaving the page (falls back to normal submit)
    var form = document.getElementById('contactForm');
    var statusEl = document.getElementById('formStatus');
    if (form && window.fetch) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var btn = form.querySelector('button[type="submit"]');
            btn.disabled = true;
            statusEl.className = 'form-status';
            statusEl.textContent = 'Sending…';
            fetch(form.action, {
                method: 'POST',
                body: new FormData(form),
                headers: { 'Accept': 'application/json' }
            }).then(function (res) {
                if (!res.ok) throw new Error('bad response');
                form.reset();
                statusEl.className = 'form-status ok';
                statusEl.textContent = 'Message sent. I will get back to you soon.';
            }).catch(function () {
                statusEl.className = 'form-status err';
                statusEl.textContent = 'The message could not be sent. Please try again or email me directly.';
            }).finally(function () { btn.disabled = false; });
        });
    }
})();
