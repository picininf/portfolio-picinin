// ==========================================
// ANIMAÇÃO DE ENTRADA (sem bibliotecas externas)
// ==========================================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const revealEls = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => revealObserver.observe(el));
} else {
    revealEls.forEach(el => el.classList.add('is-visible'));
}

// Ano atual no rodapé
const anoEl = document.getElementById('ano');
if (anoEl) anoEl.textContent = new Date().getFullYear();

// ==========================================
// SELEÇÃO DE ELEMENTOS DO DOM
// ==========================================
const tracksContainer = document.querySelector('.rainbow-tracks-container');
const wrapper = document.querySelector('.hero-image-wrapper');
const configBtn = document.getElementById('config-btn');
const configModal = document.getElementById('config-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const modalContent = document.querySelector('.modal-content');
const modalHeader = modalContent.querySelector('h3');

const inputWidth = document.getElementById('input-width');
const inputRadius = document.getElementById('input-radius');
const inputQuantity = document.getElementById('input-quantity');

const valWidth = document.getElementById('val-width');
const valRadius = document.getElementById('val-radius');
const valQuantity = document.getElementById('val-quantity');

// Elementos do Menu de Nuvens
const menuToggle = document.getElementById('menu-toggle');
const cloudMenu = document.getElementById('cloud-menu');
const cloudBackdrop = document.getElementById('cloud-backdrop');
const menuLinks = document.querySelectorAll('.menu-link');

// Elementos de Tema
const themeToggleBtn = document.getElementById('theme-toggle');
const themeIcon = themeToggleBtn.querySelector('i');
const themeText = themeToggleBtn.querySelector('span');

// ==========================================
// CONFIGURAÇÕES DO ARCO-ÍRIS (MEIO CÍRCULO)
// ==========================================
let config = {
    width: 14,
    borderRadius: 20,
    quantity: 24,       // Quantidade ideal de traços para preencher os 180 graus
    radius: 230         // Raio do Arco-Íris no Desktop
};

// Raio do arco de acordo com a largura da tela
function getArcRadius() {
    if (window.innerWidth <= 480) return 115;
    if (window.innerWidth <= 900) return 150;
    return 230;
}
config.radius = getArcRadius();
// Repassa o valor do raio como variável CSS para que a foto o acompanhe na ponta
document.documentElement.style.setProperty('--arc-radius', `${config.radius}px`);

const colors = ['#ff0055', '#ff5500', '#ffcc00', '#00ff66', '#00ccff', '#9900ff'];

function generateRainbow() {
    tracksContainer.innerHTML = '';
    
    // Injeta a propriedade CSS atualizada
    document.documentElement.style.setProperty('--arc-radius', `${config.radius}px`);

    for (let i = 0; i < config.quantity; i++) {
        const track = document.createElement('div');
        track.classList.add('rainbow-track');

        // MATEMÁTICA DO MEIO CÍRCULO:
        // Distribuímos os ângulos de 180º a 360º (PI a 2*PI radianos), gerando o semicírculo superior.
        const percent = i / (config.quantity - 1);
        const angle = Math.PI + (percent * Math.PI); 

        const offsetX = Math.cos(angle) * config.radius;
        const offsetY = Math.sin(angle) * config.radius;
        const colorIndex = Math.floor(percent * (colors.length - 1));

        track.style.setProperty('--track-color', colors[colorIndex]);
        track.style.setProperty('--track-w', `${config.width}px`);
        track.style.setProperty('--track-r', `${config.borderRadius}px`);
        track.style.setProperty('--offset-x', `${offsetX}px`);
        track.style.setProperty('--offset-y', `${offsetY}px`);

        // Rotaciona cada barra perpendicularmente à curva do arco
        track.style.transform = `translate(${offsetX}px, ${offsetY}px) rotate(${angle + Math.PI / 2}rad)`;
        tracksContainer.appendChild(track);
    }
}
generateRainbow();

// Interação Dinâmica: Barras olham para o ponteiro do Mouse
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;

let heroVisible = true;
if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { heroVisible = entry.isIntersecting; })
        .observe(document.querySelector('.hero'));
}

function updateTrackRotations() {
    const rect = tracksContainer.getBoundingClientRect();
    if (rect.width === 0) return;

    // Centro da base do arco-íris
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const allTracks = document.querySelectorAll('.rainbow-track');

    allTracks.forEach((track, index) => {
        const percent = index / (config.quantity - 1);
        const baseAngle = Math.PI + (percent * Math.PI);

        const trackX = centerX + Math.cos(baseAngle) * config.radius;
        const trackY = centerY + Math.sin(baseAngle) * config.radius;

        const dx = mouseX - trackX;
        const dy = mouseY - trackY;
        
        // Calcula o ângulo em direção ao mouse
        const targetAngle = Math.atan2(dy, dx) + Math.PI / 2;

        const offsetX = Math.cos(baseAngle) * config.radius;
        const offsetY = Math.sin(baseAngle) * config.radius;

        track.style.transform = `translate(${offsetX}px, ${offsetY}px) rotate(${targetAngle}rad)`;
    });
}

// Agrupa as atualizações em um quadro de animação (evita recalcular a cada pixel do mouse)
let rotationFrame = null;
function scheduleTrackRotations() {
    if (rotationFrame || !heroVisible) return;
    rotationFrame = requestAnimationFrame(() => {
        rotationFrame = null;
        updateTrackRotations();
    });
}

if (!prefersReducedMotion) {
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        scheduleTrackRotations();
    }, { passive: true });
}

// Reajuste em mudanças de tela (Responsividade)
let resizeTimer = null;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        const newRadius = getArcRadius();
        if (newRadius === config.radius) return;
        config.radius = newRadius;
        generateRainbow();
        updateTrackRotations();
    }, 150);
});

// Ouvintes dos Sliders do Modal
inputWidth.addEventListener('input', (e) => {
    config.width = parseInt(e.target.value);
    valWidth.innerText = `${config.width}px`;
    generateRainbow();
    updateTrackRotations();
});

inputRadius.addEventListener('input', (e) => {
    config.borderRadius = parseInt(e.target.value);
    valRadius.innerText = `${config.borderRadius}px`;
    generateRainbow();
    updateTrackRotations();
});

inputQuantity.addEventListener('input', (e) => {
    config.quantity = parseInt(e.target.value);
    valQuantity.innerText = config.quantity;
    generateRainbow();
    updateTrackRotations();
});

// ==========================================
// CONTROLE DO MENU DE NUVENS
// ==========================================
function toggleMenu() {
    const isActive = cloudMenu.classList.toggle('active');
    menuToggle.classList.toggle('active', isActive);
    menuToggle.setAttribute('aria-expanded', String(isActive));
    menuToggle.setAttribute('aria-label', isActive ? 'Fechar menu' : 'Abrir menu');
    document.body.style.overflow = isActive ? 'hidden' : '';
    if (isActive && menuLinks[0]) setTimeout(() => menuLinks[0].focus(), 300);
}

menuToggle.addEventListener('click', toggleMenu);
cloudBackdrop.addEventListener('click', toggleMenu);
menuLinks.forEach(link => {
    link.addEventListener('click', () => {
        // fecha já: com o body travado (overflow hidden) o navegador não rolaria até a seção
        if (cloudMenu.classList.contains('active')) toggleMenu();
    });
});

// ==========================================
// PERSISTÊNCIA E ALTERNÂNCIA DE TEMA
// ==========================================
// A classe inicial é aplicada por um script no <head> (evita o "flash" de tema errado).
const rootEl = document.documentElement;
updateThemeUI(rootEl.classList.contains('light-mode'));

themeToggleBtn.addEventListener('click', () => {
    const isLightNow = rootEl.classList.toggle('light-mode');
    try { localStorage.setItem('portfolio-theme', isLightNow ? 'light' : 'dark'); } catch (e) { /* ignora */ }
    updateThemeUI(isLightNow);
});

function updateThemeUI(isLight) {
    themeToggleBtn.setAttribute('aria-pressed', String(isLight));
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute('content', isLight ? '#f9fafb' : '#0b0f19');
    if (isLight) {
        themeIcon.className = 'fas fa-sun';
        themeText.innerText = 'Modo Claro';
    } else {
        themeIcon.className = 'fas fa-moon';
        themeText.innerText = 'Modo Escuro';
    }
}

// ==========================================
// COMPORTAMENTO DO MODAL CONFIGURADOR (DRAG)
// ==========================================
function openModal() {
    configModal.classList.add('active');
    configModal.setAttribute('aria-hidden', 'false');
    const left = (window.innerWidth - modalContent.offsetWidth) / 2;
    const top = (window.innerHeight - modalContent.offsetHeight) / 2;
    modalContent.style.left = `${Math.max(0, left)}px`;
    modalContent.style.top = `${Math.max(0, top)}px`;
    inputWidth.focus();
}

function closeModal() {
    configModal.classList.remove('active');
    configModal.setAttribute('aria-hidden', 'true');
    configBtn.focus();
}

configBtn.addEventListener('click', openModal);
closeModalBtn.addEventListener('click', closeModal);
configModal.addEventListener('click', (e) => { if (e.target === configModal) closeModal(); });

// Tab fica preso dentro do modal enquanto ele está aberto
configModal.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const focusables = configModal.querySelectorAll('input, button');
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

// Tecla Esc fecha o modal ou o menu
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (configModal.classList.contains('active')) closeModal();
    else if (cloudMenu.classList.contains('active')) { toggleMenu(); menuToggle.focus(); }
});

let isDragging = false;
let startX, startY, initialLeft, initialTop;

modalHeader.addEventListener('pointerdown', (e) => {
    isDragging = true;
    startX = e.clientX;
    startY = e.clientY;
    initialLeft = modalContent.offsetLeft;
    initialTop = modalContent.offsetTop;
    modalHeader.style.cursor = 'grabbing';
    e.preventDefault();
});

window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    let newLeft = initialLeft + dx;
    let newTop = initialTop + dy;

    const maxX = window.innerWidth - modalContent.offsetWidth;
    const maxY = window.innerHeight - modalContent.offsetHeight;

    newLeft = Math.max(0, Math.min(newLeft, maxX));
    newTop = Math.max(0, Math.min(newTop, maxY));

    modalContent.style.left = `${newLeft}px`;
    modalContent.style.top = `${newTop}px`;
});

window.addEventListener('pointerup', () => {
    isDragging = false;
    modalHeader.style.cursor = 'move';
});


// ==========================================
// LIGHTBOX DOS CERTIFICADOS
// ==========================================
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxClose = document.getElementById('lightbox-close');

if (lightbox && typeof lightbox.showModal === 'function') {
    document.querySelectorAll('.cert-zoom').forEach(btn => {
        btn.addEventListener('click', () => {
            lightboxImg.src = btn.dataset.full;
            lightboxImg.alt = btn.dataset.alt || '';
            lightbox.showModal();
        });
    });
    lightboxClose.addEventListener('click', () => lightbox.close());
    // clique fora da imagem fecha
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
} else {
    // navegadores sem <dialog>: o botão simplesmente não amplia
    document.querySelectorAll('.cert-zoom').forEach(btn => { btn.style.cursor = 'default'; });
}
