document.addEventListener('DOMContentLoaded', () => {
    // ano no rodapé
    document.querySelectorAll('[data-year]').forEach((n) => { n.textContent = new Date().getFullYear(); });

    // menu do celular
    const navToggle = document.querySelector('[data-nav-toggle]');
    const navMenu = document.querySelector('[data-nav-menu]');
    if (navToggle && navMenu) {
        const fechar = () => {
            navMenu.classList.remove('is-open');
            navToggle.setAttribute('aria-expanded', 'false');
        };
        navToggle.addEventListener('click', () => {
            const aberto = navMenu.classList.toggle('is-open');
            navToggle.setAttribute('aria-expanded', String(aberto));
        });
        navMenu.querySelectorAll('a').forEach((a) => a.addEventListener('click', fechar));
        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) fechar();
        });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });
    }

    // página atual no menu
    const atual = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('[data-nav-link]').forEach((link) => {
        if (link.getAttribute('href') === atual) {
            link.classList.add('is-active');
            link.setAttribute('aria-current', 'page');
        }
    });

    // banners da página inicial: passam sozinhos a cada 6 segundos
    const banners = document.querySelector('[data-banners]');
    if (banners) {
        const trilho = banners.querySelector('.banners-trilho');
        const slides = [...banners.querySelectorAll('.banner')];
        const pontos = banners.querySelector('.banners-pontos');
        const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let atualSlide = 0;
        let timer = null;

        slides.forEach((slide, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('aria-label', `Mostrar banner ${i + 1} de ${slides.length}`);
            b.addEventListener('click', () => { ir(i); reiniciar(); });
            pontos.appendChild(b);
        });

        const ir = (i) => {
            atualSlide = (i + slides.length) % slides.length;
            trilho.style.transform = `translateX(-${atualSlide * 100}%)`;
            slides.forEach((s, n) => {
                s.setAttribute('aria-hidden', String(n !== atualSlide));
                s.querySelectorAll('a').forEach((a) => { a.tabIndex = n === atualSlide ? 0 : -1; });
            });
            [...pontos.children].forEach((p, n) => p.setAttribute('aria-current', String(n === atualSlide)));
        };
        const parar = () => { clearInterval(timer); timer = null; };
        const iniciar = () => { if (!reduzir && !timer) timer = setInterval(() => ir(atualSlide + 1), 6000); };
        const reiniciar = () => { parar(); iniciar(); };

        banners.querySelector('[data-anterior]')?.addEventListener('click', () => { ir(atualSlide - 1); reiniciar(); });
        banners.querySelector('[data-proximo]')?.addEventListener('click', () => { ir(atualSlide + 1); reiniciar(); });
        banners.addEventListener('mouseenter', parar);
        banners.addEventListener('mouseleave', iniciar);
        banners.addEventListener('focusin', parar);
        banners.addEventListener('focusout', iniciar);
        document.addEventListener('visibilitychange', () => (document.hidden ? parar() : iniciar()));

        // arrastar com o dedo no celular
        let x0 = null;
        banners.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; parar(); }, { passive: true });
        banners.addEventListener('touchend', (e) => {
            if (x0 === null) return;
            const dx = e.changedTouches[0].clientX - x0;
            if (Math.abs(dx) > 40) ir(atualSlide + (dx < 0 ? 1 : -1));
            x0 = null; iniciar();
        });

        ir(0);
        iniciar();
    }

    // aparecer suavemente ao rolar
    const alvos = document.querySelectorAll('.revelar');
    if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entradas) => {
            entradas.forEach((e) => {
                if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); }
            });
        }, { threshold: 0.12 });
        alvos.forEach((el) => obs.observe(el));
    } else {
        alvos.forEach((el) => el.classList.add('is-visible'));
    }
});
