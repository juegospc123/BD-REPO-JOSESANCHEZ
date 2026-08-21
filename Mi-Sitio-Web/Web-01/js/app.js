/* ========================================
   NAVIGATION & SCROLL SPY
   ======================================== */

const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.slide[id^="slide-"]');
const navToggle = document.getElementById('navToggle');
const navLinksContainer = document.getElementById('navLinks');

// Mobile menu toggle
navToggle?.addEventListener('click', () => {
    navLinksContainer.classList.toggle('open');
});

// Close mobile menu on link click
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navLinksContainer.classList.remove('open');
    });
});

// Scroll spy - update active nav link
const observerOptions = {
    root: null,
    rootMargin: '-50% 0px -50% 0px',
    threshold: 0
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach(link => {
                link.classList.toggle('active', link.dataset.slide === id.replace('slide-', ''));
            });
        }
    });
}, observerOptions);

sections.forEach(section => observer.observe(section));

// Smooth scroll with offset for fixed nav
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href.startsWith('#')) {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const navHeight = document.querySelector('.nav-bar').offsetHeight;
                const targetPosition = target.offsetTop - navHeight;
                window.scrollTo({ top: targetPosition, behavior: 'smooth' });
            }
        }
    });
});

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    
    const activeLink = document.querySelector('.nav-link.active');
    const currentIndex = Array.from(navLinks).findIndex(l => l === activeLink);
    
    if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        e.preventDefault();
        const nextIndex = Math.min(currentIndex + 1, navLinks.length - 1);
        navLinks[nextIndex].click();
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        const prevIndex = Math.max(currentIndex - 1, 0);
        navLinks[prevIndex].click();
    } else if (e.key === 'Home') {
        e.preventDefault();
        navLinks[0].click();
    } else if (e.key === 'End') {
        e.preventDefault();
        navLinks[navLinks.length - 1].click();
    }
});

// Progress indicator (optional)
const createProgressBar = () => {
    const bar = document.createElement('div');
    bar.className = 'progress-bar';
    bar.style.cssText = `
        position: fixed; top: 0; left: 0; height: 3px; background: var(--accent);
        z-index: 999; transform-origin: left; transform: scaleX(0);
        transition: transform 0.1s linear;
    `;
    document.body.appendChild(bar);
    return bar;
};

const progressBar = createProgressBar();

window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollTop / docHeight;
    progressBar.style.transform = `scaleX(${progress})`;
});

// Initialize - set first link active
document.addEventListener('DOMContentLoaded', () => {
    if (navLinks.length > 0) navLinks[0].classList.add('active');
});

console.log('📚 Guía SQL 2026 — Navegación cargada');