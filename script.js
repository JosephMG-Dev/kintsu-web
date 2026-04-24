document.addEventListener('DOMContentLoaded', () => {

    // ─────────────────────────────────────────────
    // STICKY FOCUS FIX — válido para todo el proyecto
    // En móvil, los botones/enlaces se quedan "marcados" visualmente
    // al tocarlos porque el navegador mantiene :focus.
    // Quitamos el foco 150ms después del click para evitarlo.
    // (El Tab de teclado no se ve afectado porque usa :focus-visible)
    // ─────────────────────────────────────────────
    document.addEventListener('click', e => {
        const el = e.target.closest('button, a');
        // Excluir el bot\u00f3n hamburguesa: blur() puede re-disparar click en algunos m\u00f3viles
        if (el && !el.classList.contains('mobile-menu-btn')) {
            setTimeout(() => el.blur(), 150);
        }
    }, { passive: true });

    // ─────────────────────────────────────────────
    // HEADER + BOTÓN SCROLL TOP — un solo listener
    // ─────────────────────────────────────────────
    const header       = document.querySelector('.header');
    const scrollTopBtn = document.getElementById('scrollTopBtn');
    let prevY = window.scrollY;

    if (scrollTopBtn) {
        scrollTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        // Header compacto
        header?.classList.toggle('scrolled', y > 50);
        // Botón volver arriba: aparece cuando el usuario sube y ya pasó 300px
        scrollTopBtn?.classList.toggle('show', y < prevY && y > 300);
        prevY = y;
    }, { passive: true });


    // ─────────────────────────────────────────────
    // SCROLL SPY — resalta el enlace activo del menú
    // ─────────────────────────────────────────────
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const spyObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navLinks.forEach(link => {
                    link.classList.toggle(
                        'active',
                        link.getAttribute('href') === `#${entry.target.id}`
                    );
                });
            }
        });
    }, { threshold: 0.4 });

    sections.forEach(section => spyObserver.observe(section));


    // ─────────────────────────────────────────────
    // MENÚ MÓVIL
    // ─────────────────────────────────────────────
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const navList   = document.querySelector('.nav-list');

    if (mobileBtn) {
        mobileBtn.addEventListener('click', () => {
            navList.classList.toggle('active');
            const isOpen = navList.classList.contains('active');
            const icon   = mobileBtn.querySelector('i');

            mobileBtn.setAttribute('aria-expanded', String(isOpen));

            if (isOpen) {
                icon.classList.replace('fa-bars', 'fa-times');
                mobileBtn.setAttribute('aria-label', 'Cerrar menú de navegación');
                navList.classList.add('nav--open');
            } else {
                icon.classList.replace('fa-times', 'fa-bars');
                mobileBtn.setAttribute('aria-label', 'Abrir menú de navegación');
                navList.classList.remove('nav--open');
            }
        });
    }

    // Cerrar menú al hacer click en cualquier enlace
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            if (navList.classList.contains('nav--open')) mobileBtn.click();
        });
    });


    // ─────────────────────────────────────────────
    // ANIMACIONES DE SCROLL — IntersectionObserver
    // (reemplaza ScrollTrigger de GSAP)
    // ─────────────────────────────────────────────
    const revealTargets = [
        { selector: '.service-card',  modifier: '' },
        { selector: '.product-card',  modifier: '' },
        { selector: '.resource-card', modifier: '' },
        { selector: '.feature',       modifier: '' },
        { selector: '.step-card',     modifier: '' },
        { selector: '.about-image',   modifier: 'reveal--left' },
        { selector: '.about-content', modifier: 'reveal--right' },
    ];

    revealTargets.forEach(({ selector, modifier }) => {
        document.querySelectorAll(selector).forEach(el => {
            el.classList.add('reveal');
            if (modifier) el.classList.add(modifier);
        });
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal--visible');
                revealObserver.unobserve(entry.target); // animar solo una vez
            }
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


    // ─────────────────────────────────────────────
    // BOTÓN VOLVER ARRIBA — movido al listener unificado
    // (ver sección HEADER + BOTÓN SCROLL TOP arriba)
    // ─────────────────────────────────────────────


    // ─────────────────────────────────────────────
    // MODO OSCURO
    // ─────────────────────────────────────────────
    const themeToggle       = document.getElementById('themeToggle');
    const mobileThemeToggle = document.getElementById('mobileThemeToggle');
    const body              = document.body;

    const updateIcon = (isDark) => {
        const iconClass = isDark ? 'fa-sun' : 'fa-moon';
        [themeToggle, mobileThemeToggle].forEach(btn => {
            if (!btn) return;
            btn.querySelector('i').className = `fas ${iconClass}`;
            btn.setAttribute('aria-pressed', String(isDark));
        });
    };

    // Sincronizar ícono con el tema ya aplicado por el inline script
    updateIcon(body.classList.contains('dark-mode'));

    const toggleTheme = () => {
        body.classList.toggle('dark-mode');
        const isDark = body.classList.contains('dark-mode');
        updateIcon(isDark);
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    };

    if (themeToggle)       themeToggle.addEventListener('click', toggleTheme);
    if (mobileThemeToggle) mobileThemeToggle.addEventListener('click', toggleTheme);


    // ─────────────────────────────────────────────
    // ACORDEÓN FAQ
    // ─────────────────────────────────────────────
    document.querySelectorAll('.faq-question').forEach(question => {
        question.setAttribute('aria-expanded', 'false');

        question.addEventListener('click', function () {
            const faqItem = this.parentElement;
            const isActive = faqItem.classList.contains('active');

            // Cerrar todos
            document.querySelectorAll('.faq-item').forEach(item => {
                item.classList.remove('active');
                item.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
            });

            // Abrir el pulsado (si estaba cerrado)
            if (!isActive) {
                faqItem.classList.add('active');
                this.setAttribute('aria-expanded', 'true');
            }
        });
    });


    // ─────────────────────────────────────────────
    // MODAL — eventos internos
    // ─────────────────────────────────────────────
    const modalOverlay = document.querySelector('.modal-overlay');
    if (modalOverlay) modalOverlay.addEventListener('click', closeContactModal);

    document.getElementById('modalCloseBtn')?.addEventListener('click', closeContactModal);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeContactModal();
    });

    document.querySelectorAll('a[href="#contacto"]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            openContactModal();
        });
    });

    // ─────────────────────────────────────────────
    // COPYRIGHT — Año dinámico
    // ─────────────────────────────────────────────
    const yearEl = document.getElementById('copyrightYear');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

});


// ─────────────────────────────────────────────
// MODAL — abrir y cerrar (CSS transitions, sin GSAP)
// ─────────────────────────────────────────────
let _lastFocusedElement = null;

function openContactModal() {
    const modal = document.getElementById('contactModal');
    if (!modal) return;

    _lastFocusedElement = document.activeElement;
    modal.classList.add('modal--open');
    document.body.style.overflow = 'hidden';

    // Mover foco al primer elemento interactivo del modal (accesibilidad)
    setTimeout(() => {
        const firstFocusable = modal.querySelector('button, a[href], input');
        firstFocusable?.focus();
    }, 50);
}

function closeContactModal() {
    const modal = document.getElementById('contactModal');
    if (!modal) return;

    modal.classList.remove('modal--open');
    document.body.style.overflow = '';

    // Devolver foco al elemento que abrió el modal
    _lastFocusedElement?.focus();
}