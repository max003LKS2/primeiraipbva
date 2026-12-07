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
        // passa sozinho sempre; só pausa com a aba do navegador escondida
        const iniciar = () => { if (!timer) timer = setInterval(() => ir(atualSlide + 1), 6000); };
        const reiniciar = () => { parar(); iniciar(); };

        banners.querySelector('[data-anterior]')?.addEventListener('click', () => { ir(atualSlide - 1); reiniciar(); });
        banners.querySelector('[data-proximo]')?.addEventListener('click', () => { ir(atualSlide + 1); reiniciar(); });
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

    // abas das séries de pregações (Hebreus, Ester, Outras)
    const abas = document.querySelector('[data-abas]');
    if (abas) {
        const botoes = [...abas.querySelectorAll('[role="tab"]')];
        const abrir = (botao, focar) => {
            botoes.forEach((b) => {
                const ativo = b === botao;
                b.setAttribute('aria-selected', String(ativo));
                b.tabIndex = ativo ? 0 : -1;
                const painel = document.getElementById(b.getAttribute('aria-controls'));
                if (painel) painel.hidden = !ativo;
            });
            if (focar) botao.focus();
            history.replaceState(null, '', `#${botao.getAttribute('aria-controls')}`);
        };
        botoes.forEach((b, i) => {
            b.addEventListener('click', () => abrir(b));
            b.addEventListener('keydown', (e) => {
                const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
                if (passo) { e.preventDefault(); abrir(botoes[(i + passo + botoes.length) % botoes.length], true); }
            });
        });
        // abre direto a aba do link (ex.: pregacoes.html#ester)
        const doLink = botoes.find((b) => `#${b.getAttribute('aria-controls')}` === window.location.hash);
        if (doLink) abrir(doLink);
    }

    // "pasta" da pregação: clicar no vídeo abre o resumo e o botão do YouTube
    const sermoes = document.querySelectorAll('.painel-aba .sermao');
    if (sermoes.length && typeof HTMLDialogElement === 'function') {
        const pasta = document.createElement('dialog');
        pasta.className = 'pasta';
        pasta.setAttribute('aria-labelledby', 'pasta-titulo');
        pasta.innerHTML = `
            <div class="pasta-topo"><span>Pregação</span><button class="pasta-fechar" type="button" aria-label="Fechar">&times;</button></div>
            <div class="pasta-capa"></div>
            <div class="pasta-corpo">
                <div class="pasta-meta"></div>
                <h2 id="pasta-titulo"></h2>
                <div class="pasta-texto"></div>
                <a class="botao pasta-youtube" target="_blank" rel="noopener">Assistir no YouTube</a>
            </div>`;
        document.body.appendChild(pasta);
        pasta.querySelector('.pasta-fechar').addEventListener('click', () => pasta.close());
        pasta.addEventListener('click', (e) => { if (e.target === pasta) pasta.close(); });
        // ao fechar, tira o vídeo para ele parar de tocar
        pasta.addEventListener('close', () => { pasta.querySelector('.pasta-capa').innerHTML = ''; });

        const abrirPasta = (sermao) => {
            const corpo = sermao.querySelector('.corpo');
            const id = new URL(sermao.querySelector('a.video').href).searchParams.get('v');
            if (sermao.hasAttribute('data-sem-player')) {
                // o canal não deixa este vídeo tocar fora do YouTube: mostra a capa com link
                const capa = document.createElement('a');
                capa.className = 'pasta-sem-player';
                capa.href = sermao.querySelector('a.video').href;
                capa.target = '_blank';
                capa.rel = 'noopener';
                capa.innerHTML = `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt=""><span>Este vídeo abre no YouTube</span>`;
                pasta.querySelector('.pasta-capa').replaceChildren(capa);
            } else {
            const player = document.createElement('iframe');
            player.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
            player.title = corpo.querySelector('h3').textContent;
            player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
            player.allowFullscreen = true;
            pasta.querySelector('.pasta-capa').replaceChildren(player);
            }
            pasta.querySelector('.pasta-meta').innerHTML = corpo.querySelector('.meta').innerHTML;
            pasta.querySelector('h2').textContent = corpo.querySelector('h3').textContent;
            const texto = pasta.querySelector('.pasta-texto');
            texto.innerHTML = '';
            const resumo = corpo.querySelector(':scope > p');
            const pontos = corpo.querySelector('.pontos');
            if (resumo) texto.appendChild(resumo.cloneNode(true));
            if (pontos) texto.appendChild(pontos.cloneNode(true));
            if (!resumo && !pontos) {
                texto.innerHTML = '<p class="pasta-vazio">O resumo desta mensagem ainda não foi escrito. Assista à pregação completa no canal da igreja.</p>';
            }
            pasta.querySelector('.pasta-youtube').href = sermao.querySelector('a.video').href;
            pasta.showModal();
            pasta.scrollTop = 0;
        };

        sermoes.forEach((sermao) => {
            const link = sermao.querySelector('a.video');
            link.setAttribute('aria-haspopup', 'dialog');
            link.addEventListener('click', (e) => {
                if (e.ctrlKey || e.metaKey || e.shiftKey) return; // Ctrl+clique continua abrindo o YouTube
                e.preventDefault();
                abrirPasta(sermao);
            });
            sermao.querySelector('h3').addEventListener('click', () => abrirPasta(sermao));
        });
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
