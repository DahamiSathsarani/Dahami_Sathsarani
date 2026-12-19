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
    // Multi-theme switcher
    // -----------------------------
    // Keep ids in sync with the [data-theme] blocks in style.css
    // and the list in each page's inline <head> script.
    const THEMES = [
        { id: 'midnight', name: 'Midnight Emerald', bg: '#0B1120', a: '#10B981', b: '#38BDF8' },
        { id: 'light', name: 'Clean Light', bg: '#F8FAFC', a: '#047857', b: '#0369A1' },
        { id: 'ocean', name: 'Ocean Slate', bg: '#0A1622', a: '#22D3EE', b: '#60A5FA' },
        { id: 'indigo', name: 'Royal Indigo', bg: '#0D0B1E', a: '#A78BFA', b: '#F0ABFC' },
        { id: 'rose', name: 'Espresso Rose Gold', bg: '#15100E', a: '#F2A68E', b: '#E9C46A' },
    ];
    const DEFAULT_THEME = 'midnight';

    function initThemeSwitcher() {
        const metaTheme = document.querySelector('meta[name="theme-color"]');
        const switchers = document.querySelectorAll('.theme-switcher');

        function currentTheme() {
            const id = root.getAttribute('data-theme');
            return THEMES.some((t) => t.id === id) ? id : DEFAULT_THEME;
        }

        let transitionTimer;
        function applyTheme(id, animate) {
            const theme = THEMES.find((t) => t.id === id) || THEMES[0];
            if (animate && !prefersReducedMotion) {
                root.classList.add('theme-transition');
                clearTimeout(transitionTimer);
                transitionTimer = setTimeout(() => root.classList.remove('theme-transition'), 400);
            }
            root.setAttribute('data-theme', theme.id);
            if (metaTheme) metaTheme.setAttribute('content', theme.bg);
            document.querySelectorAll('.theme-option').forEach((opt) => {
                opt.setAttribute('aria-checked', String(opt.dataset.themeId === theme.id));
            });
        }

        switchers.forEach((switcher) => {
            const button = switcher.querySelector('.theme-btn');
            const menu = switcher.querySelector('.theme-menu');
            if (!button || !menu) return;

            const title = document.createElement('p');
            title.className = 'theme-menu-title';
            title.textContent = 'Theme';
            menu.appendChild(title);

            THEMES.forEach((theme) => {
                const option = document.createElement('button');
                option.type = 'button';
                option.className = 'theme-option';
                option.setAttribute('role', 'menuitemradio');
                option.dataset.themeId = theme.id;

                const swatch = document.createElement('span');
                swatch.className = 'swatch';
                swatch.setAttribute('aria-hidden', 'true');
                swatch.style.setProperty('--sw-bg', theme.bg);
                swatch.style.setProperty('--sw-a', theme.a);
                swatch.style.setProperty('--sw-b', theme.b);

                const label = document.createElement('span');
                label.textContent = theme.name;

                const check = document.createElement('i');
                check.className = 'fa-solid fa-check check';
                check.setAttribute('aria-hidden', 'true');

                option.append(swatch, label, check);
                menu.appendChild(option);

                option.addEventListener('click', () => {
                    applyTheme(theme.id, true);
                    try {
                        localStorage.setItem('theme', theme.id);
                    } catch (err) {
                        // Storage can be blocked (private mode); the theme still applies for this visit.
                    }
                    setOpen(false);
                    button.focus();
                });
            });

            const options = () => Array.from(menu.querySelectorAll('.theme-option'));

            function setOpen(open) {
                menu.hidden = !open;
                button.setAttribute('aria-expanded', String(open));
                if (open) {
                    const checked = menu.querySelector('[aria-checked="true"]') || options()[0];
                    checked.focus();
                }
            }

            button.addEventListener('click', () => setOpen(menu.hidden));

            menu.addEventListener('keydown', (event) => {
                const list = options();
                const index = list.indexOf(document.activeElement);
                if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    list[(index + 1) % list.length].focus();
                } else if (event.key === 'ArrowUp') {
                    event.preventDefault();
                    list[(index - 1 + list.length) % list.length].focus();
                } else if (event.key === 'Escape') {
                    setOpen(false);
                    button.focus();
                } else if (event.key === 'Tab') {
                    setOpen(false);
                }
            });

            document.addEventListener('click', (event) => {
                if (!menu.hidden && !switcher.contains(event.target)) setOpen(false);
            });
        });

        applyTheme(currentTheme(), false);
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
                const css = getComputedStyle(root);
                const v = (name) => css.getPropertyValue(name).trim();
                window.Swal.fire({
                    background: v('--surface'),
                    color: v('--text-strong'),
                    confirmButtonColor: v('--accent'),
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
                        text: 'Your message could not be sent. Please email me directly at dahamisathsarani99@gmail.com.',
                        confirmButtonText: 'OK',
                    });
                })
                .finally(() => setSending(false));
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        initThemeSwitcher();
        initMobileMenu();
        initScrollSpy();
        initReveal();
        initProjectFilters();
        initContactForm();
    });
})();
