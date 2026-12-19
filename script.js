document.addEventListener('DOMContentLoaded', () => {
    const pageLoader = document.querySelector('.page-loader');
    const progress = document.querySelector('.scroll-progress span');
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.addEventListener('load', () => {
        window.setTimeout(() => pageLoader?.classList.add('is-hidden'), 450);
    }, { once: true });

    const revealElements = document.querySelectorAll(
        '.section-heading, .service-row, .about-text, .portfolio-item'
    );

    if ('IntersectionObserver' in window && !reducedMotion) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        revealElements.forEach((element) => {
            element.classList.add('reveal');
            observer.observe(element);
        });
    } else {
        revealElements.forEach((element) => element.classList.add('active'));
    }

    const updateProgress = () => {
        if (!progress) return;
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const percentage = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
        progress.style.width = `${Math.min(percentage, 100)}%`;
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();

    const portfolioGrid = document.querySelector('.portfolio-grid');
    const portfolioMore = document.querySelector('.portfolio-more');

    portfolioMore?.addEventListener('click', () => {
        const isExpanded = portfolioMore.getAttribute('aria-expanded') === 'true';
        portfolioGrid?.classList.toggle('is-expanded', !isExpanded);
        portfolioMore.setAttribute('aria-expanded', String(!isExpanded));
        portfolioMore.querySelector('span').textContent = isExpanded ? 'View more works' : 'View fewer works';
    });

    const closeMenu = () => {
        navLinks?.classList.remove('active');
        hamburger?.setAttribute('aria-expanded', 'false');
        hamburger?.setAttribute('aria-label', 'Open menu');
    };

    hamburger?.addEventListener('click', () => {
        const isOpen = navLinks?.classList.toggle('active') ?? false;
        hamburger.setAttribute('aria-expanded', String(isOpen));
        hamburger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeMenu();
    });

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (event) => {
            const href = anchor.getAttribute('href');
            const target = href && href.length > 1 ? document.querySelector(href) : null;
            event.preventDefault();
            closeMenu();
            target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        });
    });

    const canvas = document.getElementById('bgCanvas');
    const ctx = canvas?.getContext('2d', { alpha: true });

    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];

    const resizeCanvas = () => {
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * pixelRatio;
        canvas.height = height * pixelRatio;
        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        particles = Array.from({ length: Math.min(42, Math.floor(width / 28)) }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 1.4 + .4,
            speedX: (Math.random() - .5) * .18,
            speedY: (Math.random() - .5) * .18,
            opacity: Math.random() * .45 + .15
        }));
        drawParticles(false);
    };

    const drawParticles = (animate) => {
        ctx.clearRect(0, 0, width, height);
        particles.forEach((particle) => {
            if (animate) {
                particle.x = (particle.x + particle.speedX + width) % width;
                particle.y = (particle.y + particle.speedY + height) % height;
            }
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(125, 211, 252, ${particle.opacity})`;
            ctx.fill();
        });
        if (animate) window.requestAnimationFrame(() => drawParticles(true));
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    if (!reducedMotion) drawParticles(true);
});
