/* ==========================================================================
   Portfólio | Filipe Picinin
   Organização: utilitários · animação de entrada · header/scroll · navegação
                tema · lightbox · contato · efeitos dinâmicos · crachá com física
   ========================================================================== */
'use strict';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const rootEl = document.documentElement;
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

// Ano atual no rodapé
const yearEl = $('#ano');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ==========================================
// ANIMAÇÃO DE ENTRADA (sem bibliotecas externas)
// ==========================================
const revealEls = $$('[data-reveal]');
if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => revealObserver.observe(el));
} else {
    revealEls.forEach(el => el.classList.add('is-visible'));
}

// ==========================================
// HEADER, BOTÃO "VOLTAR AO TOPO" E MENU ATIVO
// ==========================================
const header = $('#site-header');
const toTopBtn = $('#to-top');

let scrollTicking = false;
function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
        scrollTicking = false;
        header.classList.toggle('is-scrolled', window.scrollY > 8);
        toTopBtn.classList.toggle('is-visible', window.scrollY > 700);
    });
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

toTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
});

// Scroll-spy: destaca no menu a seção que está na tela
const navLinks = $$('.nav a');
const spyTargets = navLinks
    .map(link => ({ link, section: $(link.getAttribute('href')) }))
    .filter(item => item.section);

if ('IntersectionObserver' in window && spyTargets.length) {
    const spyObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(l => l.removeAttribute('aria-current'));
            const match = spyTargets.find(item => item.section === entry.target);
            if (match) match.link.setAttribute('aria-current', 'true');
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spyTargets.forEach(item => spyObserver.observe(item.section));
}

// ==========================================
// MENU MOBILE
// ==========================================
const menuToggle = $('#menu-toggle');
const mobileMenu = $('#mobile-menu');
const desktopQuery = window.matchMedia('(min-width: 961px)');

function setMenu(open) {
    mobileMenu.classList.toggle('active', open);
    menuToggle.classList.toggle('active', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = open ? 'hidden' : '';
}

menuToggle.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('active')));
// fecha na hora: com o body travado o navegador não rolaria até a seção
$$('a', mobileMenu).forEach(link => link.addEventListener('click', () => setMenu(false)));
desktopQuery.addEventListener('change', e => { if (e.matches) setMenu(false); });

// ==========================================
// TEMA CLARO / ESCURO
// (a classe inicial é aplicada por um script no <head>, sem "flash")
// ==========================================
const themeToggleBtn = $('#theme-toggle');
const themeColorMeta = $('meta[name="theme-color"]');

function updateThemeUI(isLight) {
    themeToggleBtn.setAttribute('aria-pressed', String(isLight));
    if (themeColorMeta) themeColorMeta.setAttribute('content', isLight ? '#f7f8fb' : '#0a0d14');
}
updateThemeUI(rootEl.classList.contains('light-mode'));

themeToggleBtn.addEventListener('click', () => {
    const isLight = rootEl.classList.toggle('light-mode');
    try { localStorage.setItem('portfolio-theme', isLight ? 'light' : 'dark'); } catch (e) { /* navegação privada */ }
    updateThemeUI(isLight);
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('active')) { setMenu(false); menuToggle.focus(); }
});

// ==========================================
// LIGHTBOX DOS CERTIFICADOS
// ==========================================
const lightbox = $('#lightbox');
const lightboxImg = $('#lightbox-img');

if (lightbox && typeof lightbox.showModal === 'function') {
    $$('.cert-zoom').forEach(btn => {
        btn.addEventListener('click', () => {
            lightboxImg.src = btn.dataset.full;
            lightboxImg.alt = btn.dataset.alt || '';
            lightbox.showModal();
        });
    });
    $('#lightbox-close').addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });
} else {
    // navegadores sem <dialog>: o botão simplesmente não amplia
    $$('.cert-zoom').forEach(btn => { btn.style.cursor = 'default'; });
}

// ==========================================
// COPIAR E-MAIL + AVISO (TOAST)
// ==========================================
const toast = $('#toast');
let toastTimer = null;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
}

async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
    }
    // alternativa para contextos sem a Clipboard API
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (!ok) throw new Error('copy failed');
}

const copyBtn = $('#copy-email');
if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
        try {
            await copyText(copyBtn.dataset.email);
            showToast('E-mail copiado!');
        } catch (e) {
            showToast('Não foi possível copiar. Selecione o e-mail manualmente.');
        }
    });
}


/* ==========================================================================
   EFEITOS DINÂMICOS
   Tudo é desligado com prefers-reduced-motion; os que dependem de mouse só
   rodam em dispositivos com ponteiro preciso (nada de custo extra no celular).
   ========================================================================== */
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const hero = $('#topo');

// --- barra de progresso de leitura -----------------------------------------
const progressBar = $('#scroll-progress');
if (progressBar) {
    let progTicking = false;
    const updateProgress = () => {
        progTicking = false;
        const max = rootEl.scrollHeight - window.innerHeight;
        progressBar.style.transform = `scaleX(${max > 0 ? Math.min(window.scrollY / max, 1) : 0})`;
    };
    window.addEventListener('scroll', () => {
        if (progTicking) return;
        progTicking = true;
        requestAnimationFrame(updateProgress);
    }, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
}

// --- pílula deslizante no menu ---------------------------------------------
const navEl = $('.nav');
const navIndicator = $('#nav-indicator');
if (navEl && navIndicator && !prefersReducedMotion) {
    const moveTo = link => {
        if (!link) { navIndicator.style.opacity = '0'; return; }
        navIndicator.style.left = `${link.offsetLeft}px`;
        navIndicator.style.width = `${link.offsetWidth}px`;
        navIndicator.style.opacity = '1';
    };
    const current = () => $('.nav a[aria-current="true"]');
    navLinks.forEach(link => {
        link.addEventListener('mouseenter', () => moveTo(link));
        link.addEventListener('focus', () => moveTo(link));
    });
    navEl.addEventListener('mouseleave', () => moveTo(current()));
    navEl.addEventListener('focusout', () => moveTo(current()));
    new MutationObserver(() => moveTo(current()))
        .observe(navEl, { attributes: true, attributeFilter: ['aria-current'], subtree: true });
    window.addEventListener('resize', () => moveTo(current()));
    moveTo(current());
}

// --- texto digitado no hero --------------------------------------------------
const typedEl = $('#typed');
if (typedEl && !prefersReducedMotion) {
    const roles = ['desenvolvedor web', 'técnico em Informática', 'futuro engenheiro de software', 'criador de sites e sistemas'];
    let roleIndex = 0, charIndex = roles[0].length, deleting = true;
    const tick = () => {
        const word = roles[roleIndex];
        charIndex += deleting ? -1 : 1;
        typedEl.textContent = word.slice(0, charIndex);
        let delay = deleting ? 35 : 70;
        if (!deleting && charIndex === word.length) { deleting = true; delay = 1700; }
        else if (deleting && charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; delay = 350; }
        setTimeout(tick, delay);
    };
    setTimeout(tick, 2200);
}

// --- títulos revelados palavra por palavra -----------------------------------
if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const splitTargets = $$('[data-split]');
    const wrapWords = node => {
        let index = 0;
        const walk = parent => {
            [...parent.childNodes].forEach(child => {
                if (child.nodeType === Node.TEXT_NODE) {
                    const frag = document.createDocumentFragment();
                    child.textContent.split(/(\s+)/).forEach(part => {
                        if (!part) return;
                        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
                        const outer = document.createElement('span');
                        const inner = document.createElement('span');
                        outer.className = 'split-word';
                        inner.textContent = part;
                        inner.style.setProperty('--i', String(index++));
                        outer.appendChild(inner);
                        frag.appendChild(outer);
                    });
                    parent.replaceChild(frag, child);
                } else if (child.nodeType === Node.ELEMENT_NODE) {
                    walk(child);
                }
            });
        };
        walk(node);
    };
    const splitObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-split-in');
            obs.unobserve(entry.target);
        });
    }, { threshold: 0.3 });
    splitTargets.forEach(el => { wrapWords(el); splitObserver.observe(el); });
}

// --- contadores animados -------------------------------------------------------
const statValues = $$('.stat dd');
if (statValues.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
    const countObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            obs.unobserve(entry.target);
            const el = entry.target;
            const match = /^(\+?)(\d+)$/.exec(el.textContent.trim());
            if (!match) return;
            const [, prefix, digits] = match;
            const target = parseInt(digits, 10);
            const start = performance.now();
            const duration = 1200;
            const step = now => {
                const t = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - t, 3);
                el.textContent = prefix + Math.round(target * eased);
                if (t < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        });
    }, { threshold: 0.6 });
    statValues.forEach(el => countObserver.observe(el));
}

// --- parallax do hero (mouse + scroll) -------------------------------------------
if (hero && !prefersReducedMotion) {
    if (finePointer) {
        hero.addEventListener('pointermove', e => {
            const r = hero.getBoundingClientRect();
            hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
            hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
        });
    }
    let parallaxTicking = false;
    window.addEventListener('scroll', () => {
        if (parallaxTicking) return;
        parallaxTicking = true;
        requestAnimationFrame(() => {
            parallaxTicking = false;
            if (window.scrollY < window.innerHeight * 1.2) hero.style.setProperty('--sy', String(window.scrollY));
        });
    }, { passive: true });
}

// --- brilho que segue o mouse, tilt 3D e botões magnéticos -----------------------
if (finePointer && !prefersReducedMotion) {
    $$('.project-card, .stack-group, .skill-card, .timeline-card, .cert-card, .stat').forEach(card => {
        const tilts = card.classList.contains('project-card');
        card.addEventListener('pointermove', e => {
            const r = card.getBoundingClientRect();
            const x = e.clientX - r.left, y = e.clientY - r.top;
            card.style.setProperty('--mx', `${x}px`);
            card.style.setProperty('--my', `${y}px`);
            if (tilts) {
                card.style.setProperty('--ry', `${((x / r.width) - 0.5) * 8}deg`);
                card.style.setProperty('--rx', `${(0.5 - (y / r.height)) * 8}deg`);
            }
        });
        if (tilts) {
            card.addEventListener('pointerleave', () => {
                card.style.setProperty('--rx', '0deg');
                card.style.setProperty('--ry', '0deg');
            });
        }
    });

    $$('.btn').forEach(btn => {
        btn.addEventListener('pointermove', e => {
            const r = btn.getBoundingClientRect();
            btn.style.setProperty('--mag-x', `${((e.clientX - (r.left + r.width / 2)) * 0.25).toFixed(1)}px`);
            btn.style.setProperty('--mag-y', `${((e.clientY - (r.top + r.height / 2)) * 0.35).toFixed(1)}px`);
        });
        btn.addEventListener('pointerleave', () => {
            btn.style.setProperty('--mag-x', '0px');
            btn.style.setProperty('--mag-y', '0px');
        });
    });

    // cursor personalizado (o cursor nativo continua visível)
    const dot = $('#cursor-dot'), ring = $('#cursor-ring');
    if (dot && ring) {
        let mx = -100, my = -100, rx = -100, ry = -100, cursorRunning = false;
        const loop = () => {
            rx += (mx - rx) * 0.2;
            ry += (my - ry) * 0.2;
            dot.style.transform = `translate(${mx}px, ${my}px)`;
            ring.style.transform = `translate(${rx}px, ${ry}px)`;
            if (Math.abs(mx - rx) + Math.abs(my - ry) > 0.1) requestAnimationFrame(loop);
            else cursorRunning = false;
        };
        window.addEventListener('pointermove', e => {
            if (e.pointerType !== 'mouse') return;
            mx = e.clientX; my = e.clientY;
            rootEl.classList.add('has-cursor');
            rootEl.classList.remove('cursor-hidden');
            ring.classList.toggle('is-hover', !!e.target.closest('a, button, .badge, [role="button"]'));
            if (!cursorRunning) { cursorRunning = true; requestAnimationFrame(loop); }
        }, { passive: true });
        document.addEventListener('pointerleave', () => rootEl.classList.add('cursor-hidden'));
    }
}

/* ==========================================================================
   CRACHÁ PENDURADO COM FÍSICA
   Corda de Verlet (fita) presa ao topo + corpo rígido (crachá) na ponta.
   Passo fixo de 1/60 s; só simula enquanto o hero está visível.
   ========================================================================== */
(function lanyard() {
    const wrap = $('#lanyard');
    const badge = $('#badge');
    const svg = $('#lanyard-svg');
    const strapPath = $('#strap-path');
    const strapEdge = $('#strap-edge');
    if (!wrap || !badge || !svg) return;

    const SEGMENTS = 9;
    const GRAVITY = 0.55;
    const DAMPING = 0.992;
    const ITERATIONS = 14;
    const TOP_OFFSET = 120; // o SVG começa 120px acima do contêiner

    let pts = [];            // pontos da fita + clipe + centro do crachá
    let segLen = 0, cardDist = 0, anchorX = 0;
    let stretch = 1, stretchV = 0;   // fator de elasticidade da fita (estilingue)
    const MAX_STRETCH = 1.6;
    let dragging = false, grabDX = 0, grabDY = 0, dragX = 0, dragY = 0;
    let running = false, last = 0, acc = 0, visible = true;

    function layout(reset) {
        const w = wrap.clientWidth, h = wrap.clientHeight;
        const bh = badge.offsetHeight;
        cardDist = (bh - 20) / 2 + 20;               // do clipe ao centro do cartão
        const ropeLen = Math.max(120, h + TOP_OFFSET - bh - 24);
        segLen = ropeLen / SEGMENTS;
        anchorX = w / 2;
        if (!reset && pts.length) { pts[0].x = anchorX; return; }
        pts = [];
        // começa quase todo recolhido no topo, com um pouco de assimetria, e "cai"
        for (let i = 0; i <= SEGMENTS + 1; i++) {
            const x = anchorX + (prefersReducedMotion ? 0 : 6 + i * 1.5);
            const y = prefersReducedMotion ? Math.min(i, SEGMENTS) * segLen + (i > SEGMENTS ? cardDist : 0) : i * 3;
            pts.push({ x, y, px: prefersReducedMotion ? x : x - 2.5, py: y, w: i === 0 ? 0 : (i === SEGMENTS + 1 ? 0.35 : 1) });
        }
        pts[0].x = anchorX; pts[0].y = 0;
    }

    function constrain(a, b, dist, rigid) {
        let dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.0001;
        if (!rigid && d <= dist) return;
        const diff = (d - dist) / d;
        const wsum = a.w + b.w;
        if (!wsum) return;
        a.x += dx * diff * (a.w / wsum); a.y += dy * diff * (a.w / wsum);
        b.x -= dx * diff * (b.w / wsum); b.y -= dy * diff * (b.w / wsum);
    }

    function step() {
        for (let i = 1; i < pts.length; i++) {
            const p = pts[i];
            if (dragging && i === pts.length - 1) continue;
            const vx = (p.x - p.px) * DAMPING, vy = (p.y - p.py) * DAMPING;
            p.px = p.x; p.py = p.y;
            p.x += vx;
            p.y += vy + GRAVITY;
        }
        const card = pts[pts.length - 1];
        if (dragging) {
            // limita o alcance para não esticar a fita
            const rope = segLen * SEGMENTS;
            let tx = dragX - grabDX - anchorX, ty = dragY - grabDY;
            const d = Math.hypot(tx, ty);
            const maxReach = rope * MAX_STRETCH + cardDist;
            if (d > maxReach) { tx *= maxReach / d; ty *= maxReach / d; }
            // quanto além do comprimento natural a fita é puxada, mais ela estica
            const want = Math.min(MAX_STRETCH, Math.max(1, (Math.min(d, maxReach) - cardDist) / rope));
            stretch += (want - stretch) * 0.5;
            stretchV = 0;
            const ox = card.x, oy = card.y;
            card.x = anchorX + tx; card.y = ty; card.px = ox; card.py = oy;
            card.w = 0;
        } else {
            card.w = 0.35;
            // mola: ao soltar, a fita volta ao tamanho e lança o crachá para cima
            stretchV += (1 - stretch) * 0.1;
            stretchV = Math.max(-0.022, Math.min(0.022, stretchV * 0.9));
            stretch = Math.max(0.94, stretch + stretchV);
            if (Math.abs(stretch - 1) < 0.0005 && Math.abs(stretchV) < 0.0005) { stretch = 1; stretchV = 0; }
        }
        for (let k = 0; k < ITERATIONS; k++) {
            pts[0].x = anchorX; pts[0].y = 0;
            for (let i = 0; i < SEGMENTS; i++) constrain(pts[i], pts[i + 1], segLen * stretch, false);
            constrain(pts[SEGMENTS], pts[SEGMENTS + 1], cardDist, true);
            // paredes invisíveis: o crachá nunca sai da largura da tela
            const pad = Math.min(badge.offsetWidth * 0.5, wrap.clientWidth / 2 - 4);
            for (let i = SEGMENTS; i <= SEGMENTS + 1; i++) {
                const p = pts[i];
                if (p.x < pad) { p.x = pad; p.px = Math.max(p.px, p.x + (p.x - p.px) * 0.3); }
                else if (p.x > wrap.clientWidth - pad) { p.x = wrap.clientWidth - pad; p.px = Math.min(p.px, p.x + (p.x - p.px) * 0.3); }
            }
        }
    }

    function render() {
        const clip = pts[SEGMENTS], card = pts[SEGMENTS + 1];
        const angle = Math.atan2(-(card.x - clip.x), card.y - clip.y);
        badge.style.transform = `translate(${(clip.x - badge.offsetWidth / 2).toFixed(2)}px, ${(clip.y - TOP_OFFSET).toFixed(2)}px) rotate(${angle.toFixed(4)}rad)`;
        let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
        for (let i = 1; i < SEGMENTS; i++) {
            const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
            d += ` Q ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
        }
        d += ` L ${clip.x.toFixed(1)} ${(clip.y + 6).toFixed(1)}`;
        strapPath.setAttribute('d', d);
        strapEdge.setAttribute('d', d);
        // a fita afina quando esticada
        const thin = 1 / Math.pow(Math.max(stretch, 0.9), 1.1);
        strapPath.setAttribute('stroke-width', (15 * thin).toFixed(1));
        strapEdge.setAttribute('stroke-width', (19 * thin).toFixed(1));
        // reflexo holográfico acompanha a inclinação
        badge.style.setProperty('--sheen', `${(50 - angle * 90).toFixed(1)}%`);
    }

    function frame(now) {
        if (!running) return;
        acc += Math.min(now - last, 50);
        last = now;
        while (acc >= 1000 / 60) { step(); acc -= 1000 / 60; }
        render();
        requestAnimationFrame(frame);
    }
    function start() {
        if (running || prefersReducedMotion || !visible) return;
        running = true; last = performance.now(); acc = 0;
        requestAnimationFrame(frame);
    }
    function stop() { running = false; }

    function toLocal(e) {
        const r = svg.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    badge.addEventListener('pointerdown', e => {
        if (prefersReducedMotion) return;
        const m = toLocal(e), card = pts[SEGMENTS + 1];
        dragging = true;
        grabDX = m.x - card.x; grabDY = m.y - card.y;
        dragX = m.x; dragY = m.y;
        badge.classList.add('is-dragging');
        wrap.classList.add('is-touched');
        badge.setPointerCapture(e.pointerId);
        e.preventDefault();
    });
    badge.addEventListener('pointermove', e => {
        if (!dragging) return;
        const m = toLocal(e);
        dragX = m.x; dragY = m.y;
    });
    const release = () => {
        if (!dragging) return;
        dragging = false;
        badge.classList.remove('is-dragging');
    };
    badge.addEventListener('pointerup', release);
    badge.addEventListener('pointercancel', release);

    if ('IntersectionObserver' in window) {
        new IntersectionObserver(entries => {
            visible = entries[0].isIntersecting;
            if (visible) start(); else stop();
        }).observe(wrap);
    }
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => { layout(false); render(); }, 120);
    });

    const init = () => {
        layout(true);
        render();
        badge.classList.add('is-ready');
        start();
    };
    const photo = $('img', badge);
    if (photo && !photo.complete) photo.addEventListener('load', init, { once: true });
    else init();
})();


// --- linha do tempo: a linha "enche" conforme a rolagem ----------------------
(function timelineProgress() {
    const tl = $('#timeline');
    if (!tl) return;
    const items = $$('.timeline-item', tl);
    let ticking = false;
    const update = () => {
        ticking = false;
        const r = tl.getBoundingClientRect();
        const mid = window.innerHeight * 0.55;
        const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
        tl.style.setProperty('--tl', p.toFixed(4));
        items.forEach(item => {
            const dot = $('.timeline-dot', item).getBoundingClientRect();
            item.classList.toggle('is-active', dot.top + dot.height / 2 < mid);
        });
    };
    const onTl = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onTl, { passive: true });
    window.addEventListener('resize', onTl);
    update();
})();
