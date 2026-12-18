/* ==========================================================================
   Portfólio | Filipe Picinin
   Organização: utilitários · animação de entrada · header/scroll · navegação
                tema · arco-íris interativo · modal de ajustes · lightbox · contato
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

// ==========================================
// ARCO-ÍRIS INTERATIVO (MEIO CÍRCULO)
// ==========================================
const tracksContainer = $('.rainbow-tracks-container');
const colors = ['#ff0055', '#ff5500', '#ffcc00', '#00ff66', '#00ccff', '#9900ff'];

const config = {
    width: 14,
    borderRadius: 20,
    quantity: 24,
    radius: getArcRadius()
};

// Raio do arco de acordo com a largura da tela
function getArcRadius() {
    if (window.innerWidth <= 480) return 105;
    if (window.innerWidth <= 960) return 150;
    return 230;
}

function arcPosition(index) {
    // Distribui os ângulos de 180º a 360º, gerando o semicírculo superior
    const percent = config.quantity > 1 ? index / (config.quantity - 1) : 0;
    const angle = Math.PI + percent * Math.PI;
    return {
        percent,
        angle,
        x: Math.cos(angle) * config.radius,
        y: Math.sin(angle) * config.radius
    };
}

function generateRainbow() {
    tracksContainer.textContent = '';
    rootEl.style.setProperty('--arc-radius', `${config.radius}px`);

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < config.quantity; i++) {
        const { percent, angle, x, y } = arcPosition(i);
        const track = document.createElement('div');
        track.className = 'rainbow-track';
        track.style.setProperty('--track-color', colors[Math.floor(percent * (colors.length - 1))]);
        track.style.setProperty('--track-w', `${config.width}px`);
        track.style.setProperty('--track-r', `${config.borderRadius}px`);
        // cada barra fica perpendicular à curva do arco
        track.style.transform = `translate(${x}px, ${y}px) rotate(${angle + Math.PI / 2}rad)`;
        fragment.appendChild(track);
    }
    tracksContainer.appendChild(fragment);
}

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let heroVisible = true;

// As barras "olham" para o ponteiro do mouse
function updateTrackRotations() {
    const rect = tracksContainer.getBoundingClientRect();
    if (rect.width === 0) return;
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    $$('.rainbow-track', tracksContainer).forEach((track, index) => {
        const { x, y } = arcPosition(index);
        const target = Math.atan2(mouseY - (centerY + y), mouseX - (centerX + x)) + Math.PI / 2;
        track.style.transform = `translate(${x}px, ${y}px) rotate(${target}rad)`;
    });
}

let rotationFrame = null;
function scheduleTrackRotations() {
    if (rotationFrame || !heroVisible) return;
    rotationFrame = requestAnimationFrame(() => {
        rotationFrame = null;
        updateTrackRotations();
    });
}

function rebuildRainbow() {
    generateRainbow();
    updateTrackRotations();
}

generateRainbow();

if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; }).observe($('.hero'));
}

if (!prefersReducedMotion) {
    window.addEventListener('mousemove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        scheduleTrackRotations();
    }, { passive: true });
}

let resizeTimer = null;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        const newRadius = getArcRadius();
        if (newRadius === config.radius) return;
        config.radius = newRadius;
        rebuildRainbow();
    }, 150);
});

// ==========================================
// MODAL DE AJUSTES DO EFEITO (ARRASTÁVEL)
// ==========================================
const configBtn = $('#config-btn');
const configModal = $('#config-modal');
const closeModalBtn = $('#close-modal-btn');
const modalContent = $('.modal-content', configModal);
const modalHeader = $('h3', modalContent);

const sliders = [
    { input: $('#input-width'), label: $('#val-width'), key: 'width', suffix: 'px' },
    { input: $('#input-radius'), label: $('#val-radius'), key: 'borderRadius', suffix: 'px' },
    { input: $('#input-quantity'), label: $('#val-quantity'), key: 'quantity', suffix: '' }
];

sliders.forEach(({ input, label, key, suffix }) => {
    input.addEventListener('input', () => {
        config[key] = parseInt(input.value, 10);
        label.textContent = `${config[key]}${suffix}`;
        rebuildRainbow();
    });
});

function openModal() {
    configModal.classList.add('active');
    configModal.setAttribute('aria-hidden', 'false');
    modalContent.style.left = `${Math.max(0, (window.innerWidth - modalContent.offsetWidth) / 2)}px`;
    modalContent.style.top = `${Math.max(0, (window.innerHeight - modalContent.offsetHeight) / 2)}px`;
    sliders[0].input.focus();
}

function closeModal() {
    configModal.classList.remove('active');
    configModal.setAttribute('aria-hidden', 'true');
    configBtn.focus();
}

configBtn.addEventListener('click', openModal);
closeModalBtn.addEventListener('click', closeModal);
configModal.addEventListener('click', e => { if (e.target === configModal) closeModal(); });

// Tab fica preso dentro do modal enquanto ele está aberto
configModal.addEventListener('keydown', e => {
    if (e.key !== 'Tab') return;
    const focusables = $$('input, button', configModal);
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (configModal.classList.contains('active')) closeModal();
    else if (mobileMenu.classList.contains('active')) { setMenu(false); menuToggle.focus(); }
});

// Arrastar o modal pelo título
let dragging = false;
let startX = 0, startY = 0, initialLeft = 0, initialTop = 0;

modalHeader.addEventListener('pointerdown', e => {
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    initialLeft = modalContent.offsetLeft;
    initialTop = modalContent.offsetTop;
    e.preventDefault();
});

window.addEventListener('pointermove', e => {
    if (!dragging) return;
    const maxX = window.innerWidth - modalContent.offsetWidth;
    const maxY = window.innerHeight - modalContent.offsetHeight;
    modalContent.style.left = `${Math.max(0, Math.min(initialLeft + e.clientX - startX, maxX))}px`;
    modalContent.style.top = `${Math.max(0, Math.min(initialTop + e.clientY - startY, maxY))}px`;
});

window.addEventListener('pointerup', () => { dragging = false; });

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
