/* =========================================================
   Dahami Sathsarani · Portfolio
   Shared script (also loaded by Projects/*.html).
   Every feature checks that its elements exist first.
   ========================================================= */

(function () {
    'use strict';

    const root = document.documentElement;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // -----------------------------
    // Theme toggle (dark / light)
    // -----------------------------
    function initThemeToggle() {
        const toggles = document.querySelectorAll('.theme-toggle');
        const metaTheme = document.querySelector('meta[name="theme-color"]');

        function applyTheme(theme) {
            root.setAttribute('data-theme', theme);
            if (metaTheme) {
                metaTheme.setAttribute('content', theme === 'light' ? '#F8FAFC' : '#0B1120');
            }
        }

        applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

        toggles.forEach((btn) => {
            btn.addEventListener('click', () => {
                const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
                applyTheme(next);
                try {
                    localStorage.setItem('theme', next);
                } catch (err) {
                    // Storage can be blocked (private mode); the theme still switches for this visit.
                }
            });
        });
    }

    // -----------------------------
    // Mobile navigation drawer
    // -----------------------------
    function initMobileMenu() {
        const toggle = document.getElementById('menu-toggle');
        const menu = document.getElementById('nav-links');
        if (!toggle || !menu) return;

        const icon = toggle.querySelector('i');

        function setOpen(open) {
            menu.classList.toggle('is-open', open);
            toggle.setAttribute('aria-expanded', String(open));
            toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
            if (icon) {
                icon.classList.toggle('fa-bars', !open);
                icon.classList.toggle('fa-xmark', open);
            }
        }

        toggle.addEventListener('click', () => {
            setOpen(!menu.classList.contains('is-open'));
        });

        menu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setOpen(false));
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') setOpen(false);
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 900) setOpen(false);
        });
    }

    // -----------------------------
    // Scroll-spy for nav links
    // -----------------------------
    function initScrollSpy() {
        const links = document.querySelectorAll('.nav-link[href^="#"]');
        if (!links.length || !('IntersectionObserver' in window)) return;

        const linkById = new Map();
        links.forEach((link) => linkById.set(link.getAttribute('href').slice(1), link));

        const sections = Array.from(linkById.keys())
            .map((id) => document.getElementById(id))
            .filter(Boolean);

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                links.forEach((link) => link.classList.remove('is-active'));
                const active = linkById.get(entry.target.id);
                if (active) active.classList.add('is-active');
            });
        }, { rootMargin: '-45% 0px -50% 0px' });

        sections.forEach((section) => observer.observe(section));

        // Clear the highlight when back at the hero
        const hero = document.getElementById('home');
        if (hero) {
            new IntersectionObserver(([entry]) => {
                if (entry.isIntersecting) links.forEach((link) => link.classList.remove('is-active'));
            }, { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
        }
    }

    // -----------------------------
    // Reveal-on-scroll animations
    // -----------------------------
    function initReveal() {
        const items = document.querySelectorAll('.reveal');
        if (!items.length) return;

        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            items.forEach((el) => el.classList.add('is-visible'));
            return;
        }

        // Stagger siblings that share a parent
        items.forEach((el) => {
            const siblings = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
            const index = siblings.indexOf(el);
            el.style.setProperty('--delay', `${Math.min(index, 5) * 60}ms`);
        });

        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        items.forEach((el) => observer.observe(el));
    }

    // -----------------------------
    // Project filters
    // -----------------------------
    function initProjectFilters() {
        const buttons = document.querySelectorAll('.filter-btn');
        const cards = document.querySelectorAll('.project-card');
        if (!buttons.length || !cards.length) return;

        buttons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const filter = btn.dataset.filter;

                buttons.forEach((b) => {
                    const active = b === btn;
                    b.classList.toggle('is-active', active);
                    b.setAttribute('aria-pressed', String(active));
                });

                cards.forEach((card) => {
                    const categories = (card.dataset.category || '').split(' ');
                    const show = filter === 'all' || categories.includes(filter);
                    card.hidden = !show;
                    if (show) card.classList.add('is-visible');
                });
            });
        });
    }

    // -----------------------------
    // Contact form (EmailJS)
    // -----------------------------
    function initContactForm() {
        const form = document.getElementById('contact-form');
        if (!form) return;

        const SERVICE_ID = 'service_36kvrtb';
        const TEMPLATE_ID = 'template_j2vogqo';
        const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        const fields = {
            name: form.querySelector('#name'),
            email: form.querySelector('#email'),
            message: form.querySelector('#message'),
        };
        const sendBtn = form.querySelector('#send-btn');
        const sendLabel = sendBtn.querySelector('span');
        const sendIcon = sendBtn.querySelector('i');

        function setError(key, message) {
            const field = fields[key].closest('.field');
            const slot = form.querySelector(`.error[data-for="${key}"]`);
            field.classList.toggle('has-error', Boolean(message));
            fields[key].setAttribute('aria-invalid', message ? 'true' : 'false');
            if (slot) slot.textContent = message || '';
        }

        function validate() {
            const values = {
                name: fields.name.value.trim(),
                email: fields.email.value.trim(),
                message: fields.message.value.trim(),
            };
            let valid = true;

            if (values.name.length < 2) {
                setError('name', 'Please enter your name.');
                valid = false;
            } else {
                setError('name', '');
            }

            if (!EMAIL_PATTERN.test(values.email)) {
                setError('email', 'Please enter a valid email address.');
                valid = false;
            } else {
                setError('email', '');
            }

            if (values.message.length < 10) {
                setError('message', 'Please write a message of at least 10 characters.');
                valid = false;
            } else {
                setError('message', '');
            }

            return valid ? values : null;
        }

        function setSending(sending) {
            sendBtn.disabled = sending;
            sendLabel.textContent = sending ? 'Sending…' : 'Send message';
            sendIcon.className = sending ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-paper-plane';
        }

        function notify(options) {
            if (window.Swal) {
                const light = root.getAttribute('data-theme') === 'light';
                window.Swal.fire({
                    background: light ? '#FFFFFF' : '#111827',
                    color: light ? '#0F172A' : '#F9FAFB',
                    confirmButtonColor: '#10B981',
                    ...options,
                });
            } else {
                window.alert(options.text);
            }
        }

        // Clear a field's error as soon as the user edits it
        Object.keys(fields).forEach((key) => {
            fields[key].addEventListener('input', () => setError(key, ''));
        });

        form.addEventListener('submit', (event) => {
            event.preventDefault();

            const values = validate();
            if (!values) {
                const firstInvalid = form.querySelector('[aria-invalid="true"]');
                if (firstInvalid) firstInvalid.focus();
                return;
            }

            if (!window.emailjs) {
                notify({
                    icon: 'error',
                    title: 'Unable to send',
                    text: 'The email service could not load. Please email me directly at dahamisathsarani99@gmail.com.',
                });
                return;
            }

            setSending(true);

            window.emailjs.send(SERVICE_ID, TEMPLATE_ID, values)
                .then(() => {
                    form.reset();
                    notify({
                        icon: 'success',
                        title: 'Message sent!',
                        text: 'Thanks for reaching out. I will get back to you soon.',
                        confirmButtonText: 'Great',
                    });
                })
                .catch((err) => {
                    console.error('EmailJS error:', err);
                    notify({
                        icon: 'error',
                        title: 'Something went wrong',
                        text: 'Your message could not be sent. Please try again later or email me directly.',
                        confirmButtonText: 'OK',
                    });
                })
                .finally(() => setSending(false));
        });
    }

    // -----------------------------
    // Footer year
    // -----------------------------
    function initYear() {
        const year = document.getElementById('year');
        if (year) year.textContent = String(new Date().getFullYear());
    }

    document.addEventListener('DOMContentLoaded', () => {
        initThemeToggle();
        initMobileMenu();
        initScrollSpy();
        initReveal();
        initProjectFilters();
        initContactForm();
        initYear();
    });
})();
