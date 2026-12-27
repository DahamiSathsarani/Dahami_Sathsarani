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

        // Themes switch instantly: every colour comes from the
        // [data-theme] custom properties, so one attribute change repaints
        // the whole page at once.
        function applyTheme(id) {
            const theme = THEMES.find((t) => t.id === id) || THEMES[0];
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
                    applyTheme(theme.id);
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

        applyTheme(currentTheme());

        // Keep other open tabs (main page / project pages) in sync
        window.addEventListener('storage', (event) => {
            if (event.key === 'theme' && event.newValue) applyTheme(event.newValue);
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

        // Sliding pill behind the active link (desktop nav)
        const list = links[0].closest('ul');
        const indicator = document.createElement('span');
        indicator.className = 'nav-indicator';
        indicator.setAttribute('aria-hidden', 'true');
        list.prepend(indicator);

        let current = null;

        function moveIndicator() {
            if (!current) {
                indicator.classList.remove('is-visible');
                return;
            }
            // Layout position, so the magnetic hover offset does not count
            indicator.style.width = `${current.offsetWidth}px`;
            indicator.style.transform = `translateX(${current.parentElement.offsetLeft}px)`;
            indicator.classList.add('is-visible');
        }

        function setActive(id) {
            const next = id ? linkById.get(id) || null : null;
            if (next === current) return;
            links.forEach((link) => {
                link.classList.toggle('is-active', link === next);
                if (link === next) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
            });
            current = next;
            moveIndicator();
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) setActive(entry.target.id);
            });
        }, { rootMargin: '-45% 0px -50% 0px' });

        sections.forEach((section) => observer.observe(section));

        // Clear the highlight when back at the hero
        const hero = document.getElementById('home');
        if (hero) {
            new IntersectionObserver(([entry]) => {
                if (entry.isIntersecting) setActive(null);
            }, { rootMargin: '-45% 0px -50% 0px' }).observe(hero);
        }

        // Keep the pill aligned after resizes and font loading
        window.addEventListener('resize', moveIndicator);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);
    }

    // -----------------------------
    // Scroll progress + back-to-top
    // -----------------------------
    function initScrollUi() {
        const bar = document.querySelector('.scroll-progress span');
        const toTop = document.getElementById('to-top');
        const navbar = document.querySelector('.navbar');

        let ticking = false;
        function update() {
            ticking = false;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const y = window.scrollY;
            const progress = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
            if (bar) bar.style.transform = `translateX(${progress > 0 ? (progress - 1) * 100 : -101}%)`;
            // Hidden near the end of the page, where the footer has its own button
            if (toTop) toTop.classList.toggle('is-shown', y > 600 && y < max - 120);
            if (navbar) navbar.classList.toggle('is-scrolled', y > 8);
        }

        window.addEventListener('scroll', () => {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(update);
            }
        }, { passive: true });
        window.addEventListener('resize', update);
        update();

        if (toTop) {
            toTop.addEventListener('click', () => {
                window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
                // Return keyboard focus to the start of the page
                const brand = document.querySelector('.brand');
                if (brand) brand.focus({ preventScroll: true });
            });
        }
    }

    // -----------------------------
    // Pause ambient motion (aurora, portrait ring) while it is off screen
    // -----------------------------
    function initAmbientMotion() {
        if (prefersReducedMotion || !('IntersectionObserver' in window)) return;
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => entry.target.classList.toggle('is-offscreen', !entry.isIntersecting));
        });
        document.querySelectorAll('.hero, .project-hero').forEach((el) => observer.observe(el));
    }

    // -----------------------------
    // Cursor spotlight on cards, plus a 3D tilt on project cards (fine pointers only)
    // -----------------------------
    function initSpotlight() {
        const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
        if (!finePointer.matches || prefersReducedMotion) return;

        root.classList.add('spotlight-on');
        const MAX_TILT = 4; // degrees
        const SELECTOR = '.pcard, .repo-link, .skill-card, .timeline .card, .edu-card, .cert-card, .quick-card';
        let frame = 0;
        let lastEvent = null;

        document.addEventListener('pointermove', (event) => {
            if (event.pointerType !== 'mouse') return;
            lastEvent = event;
            if (frame) return;
            frame = window.requestAnimationFrame(() => {
                frame = 0;
                const target = lastEvent.target.closest && lastEvent.target.closest(SELECTOR);
                if (!target) return;
                // A tilted card is measured by its list item, which stays still
                const tilts = target.classList.contains('pcard');
                const rect = (tilts ? target.parentElement : target).getBoundingClientRect();
                const x = lastEvent.clientX - rect.left;
                const y = lastEvent.clientY - rect.top;
                target.style.setProperty('--mx', `${x}px`);
                target.style.setProperty('--my', `${y}px`);
                if (tilts) {
                    const across = Math.min(Math.max(x / rect.width, 0), 1) - 0.5;
                    const down = Math.min(Math.max(y / rect.height, 0), 1) - 0.5;
                    target.style.setProperty('--rx', `${(down * -2 * MAX_TILT).toFixed(2)}deg`);
                    target.style.setProperty('--ry', `${(across * 2 * MAX_TILT).toFixed(2)}deg`);
                }
            });
        }, { passive: true });
    }

    // -----------------------------
    // Magnetic buttons and hero depth (fine pointers only)
    // -----------------------------
    // Each target eases towards the cursor and back to rest. The frame loop
    // runs only while something is still moving.
    function initPointerMotion() {
        const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
        if (!finePointer.matches || prefersReducedMotion) return;

        const states = new Map();
        let frame = 0;
        let lastTime = 0;

        function step(time) {
            const ease = 1 - Math.exp(-Math.min(time - lastTime, 50) / 85);
            lastTime = time;
            states.forEach((state, el) => {
                state.x += (state.toX - state.x) * ease;
                state.y += (state.toY - state.y) * ease;
                const settled = Math.abs(state.toX - state.x) < state.epsilon && Math.abs(state.toY - state.y) < state.epsilon;
                if (settled) {
                    state.x = state.toX;
                    state.y = state.toY;
                }
                state.apply(el, state.x, state.y);
                state.settled = settled;
                if (settled && !state.x && !state.y) states.delete(el);
            });
            frame = Array.from(states.values()).some((state) => !state.settled) ? window.requestAnimationFrame(step) : 0;
        }

        function moveTo(el, x, y, apply, epsilon) {
            const state = states.get(el) || { x: 0, y: 0 };
            Object.assign(state, { toX: x, toY: y, apply, epsilon, settled: false });
            states.set(el, state);
            if (!frame) {
                lastTime = performance.now();
                frame = window.requestAnimationFrame(step);
            }
        }

        function applyPull(el, x, y) {
            el.style.translate = x || y ? `${x.toFixed(2)}px ${y.toFixed(2)}px` : '';
        }

        function applyDepth(el, x, y) {
            el.style.setProperty('--px', x.toFixed(3));
            el.style.setProperty('--py', y.toFixed(3));
        }

        const MAGNETIC = '.btn, .nav-link, .filter-btn, .socials a';
        const hero = document.querySelector('.hero');
        let pulled = null;
        let overHero = false;

        function release() {
            if (pulled) moveTo(pulled, 0, 0, applyPull, 0.05);
            pulled = null;
            if (overHero) moveTo(hero, 0, 0, applyDepth, 0.002);
            overHero = false;
        }

        document.addEventListener('pointermove', (event) => {
            if (event.pointerType !== 'mouse' || !event.target.closest) return;

            const target = event.target.closest(MAGNETIC);
            if (pulled && pulled !== target) moveTo(pulled, 0, 0, applyPull, 0.05);
            pulled = target;
            if (target) {
                const rect = target.getBoundingClientRect();
                const now = states.get(target) || { x: 0, y: 0 };
                const limit = target.matches('.btn') ? 7 : 4;
                const dx = event.clientX - (rect.left - now.x + rect.width / 2);
                const dy = event.clientY - (rect.top - now.y + rect.height / 2);
                const pull = (distance, half) => Math.max(-1, Math.min(1, distance / half)) * limit;
                moveTo(target, pull(dx, rect.width / 2), pull(dy, rect.height / 2) * 0.7, applyPull, 0.05);
            }

            if (hero && hero.contains(event.target)) {
                const rect = hero.getBoundingClientRect();
                const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
                const y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
                overHero = true;
                moveTo(hero, x, y, applyDepth, 0.002);
            } else if (overHero) {
                overHero = false;
                moveTo(hero, 0, 0, applyDepth, 0.002);
            }
        }, { passive: true });

        root.addEventListener('pointerleave', release);
        window.addEventListener('blur', release);
    }

    // -----------------------------
    // Reveal-on-scroll animations
    // -----------------------------
    function initReveal() {
        const items = document.querySelectorAll('.reveal, .repo-grid');
        if (!items.length) return;

        // Position of each entry in its list, for the staggers
        document.querySelectorAll('.skill-card .pills, .timeline .bullets, .stats, .filters').forEach((list) => {
            Array.from(list.children).forEach((item, i) => item.style.setProperty('--i', String(i)));
        });

        if (prefersReducedMotion || !('IntersectionObserver' in window)) {
            items.forEach((el) => el.classList.add('is-visible'));
            return;
        }

        // Stagger the items that come into view together (a row of cards,
        // a group of badges), so each batch cascades in order.
        const observer = new IntersectionObserver((entries, obs) => {
            let step = 0;
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.style.setProperty('--delay', `${Math.min(step, 6) * 95}ms`);
                step += 1;
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

        items.forEach((el) => observer.observe(el));
    }

    // -----------------------------
    // Filter transitions, shared by the project and repository grids
    // -----------------------------
    // Cards that stay glide from their old position to the new one, and cards
    // that return fade in. Only transform and opacity are animated.
    function animateFilter(cards, update) {
        if (prefersReducedMotion || !Element.prototype.animate) {
            update();
            return;
        }

        const before = new Map();
        cards.forEach((card) => {
            if (!card.hidden) before.set(card, card.getBoundingClientRect());
        });

        update();

        const shown = cards.filter((card) => !card.hidden);
        shown.forEach((card) => {
            card.style.animation = 'none'; // the scroll entrance has done its job
            card.getAnimations().forEach((animation) => animation.cancel());
        });

        const after = shown.map((card) => card.getBoundingClientRect());
        const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';
        shown.forEach((card, i) => {
            const old = before.get(card);
            if (!old) {
                card.animate(
                    [{ opacity: 0, transform: 'translateY(14px) scale(0.96)' }, { opacity: 1, transform: 'none' }],
                    { duration: 420, delay: Math.min(i, 8) * 35, easing, fill: 'backwards' }
                );
                return;
            }
            const dx = old.left - after[i].left;
            const dy = old.top - after[i].top;
            if (dx || dy) {
                card.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 480, easing });
            }
        });
    }

    // -----------------------------
    // Project filters
    // -----------------------------
    function initProjectFilters() {
        const buttons = document.querySelectorAll('.filter-btn[data-filter]');
        const cards = Array.from(document.querySelectorAll('.project-card'));
        const status = document.getElementById('project-status');
        if (!buttons.length || !cards.length) return;

        buttons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const filter = btn.dataset.filter;

                buttons.forEach((b) => {
                    const active = b === btn;
                    b.classList.toggle('is-active', active);
                    b.setAttribute('aria-pressed', String(active));
                });

                animateFilter(cards, () => {
                    cards.forEach((card) => {
                        const categories = (card.dataset.category || '').split(' ');
                        const show = filter === 'all' || categories.includes(filter);
                        card.hidden = !show;
                        if (show) card.classList.add('is-visible');
                    });
                });

                if (status) {
                    const shown = cards.filter((card) => !card.hidden).length;
                    status.textContent = `Showing ${shown} project${shown === 1 ? '' : 's'}`;
                }
            });
        });
    }

    // -----------------------------
    // Toast notifications
    // -----------------------------
    let toastTimer;
    function showToast(message, icon) {
        const toast = document.getElementById('toast');
        if (!toast) return;
        toast.querySelector('.toast-text').textContent = message;
        toast.querySelector('i').className = `fa-solid ${icon || 'fa-circle-check'}`;
        toast.hidden = false;
        // Restart the enter animation
        toast.classList.remove('is-visible');
        void toast.offsetWidth;
        toast.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('is-visible');
            setTimeout(() => { toast.hidden = true; }, 250);
        }, 2600);
    }

    // -----------------------------
    // Copy email button
    // -----------------------------
    function legacyCopy(text) {
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '0';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        area.setSelectionRange(0, text.length);
        let ok = false;
        try {
            ok = document.execCommand('copy');
        } catch (err) {
            ok = false;
        }
        area.remove();
        return ok;
    }

    // Try the async Clipboard API first; if it is missing or blocked by
    // browser permissions, fall back to the older execCommand method.
    function copyText(text) {
        const fallback = () => (legacyCopy(text) ? Promise.resolve() : Promise.reject(new Error('copy failed')));
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).catch(fallback);
        }
        return fallback();
    }

    function initCopyEmail() {
        document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
            const label = btn.querySelector('span');
            const icon = btn.querySelector('i');
            const labelText = label ? label.textContent : '';
            btn.addEventListener('click', () => {
                copyText(btn.dataset.copy)
                    .then(() => {
                        btn.classList.add('is-copied');
                        if (label) label.textContent = 'Copied';
                        if (icon) icon.className = 'fa-solid fa-check';
                        showToast('Email address copied to clipboard');
                        setTimeout(() => {
                            btn.classList.remove('is-copied');
                            if (label) label.textContent = labelText;
                            if (icon) icon.className = 'fa-regular fa-copy';
                        }, 2000);
                    })
                    .catch(() => showToast(`Copy failed. The address is ${btn.dataset.copy}`, 'fa-circle-exclamation'));
            });
        });
    }

    // -----------------------------
    // Contact form → mailto:
    // -----------------------------
    // Links like "Start a project" scroll to the form, then focus a field
    function initFocusLinks() {
        document.querySelectorAll('a[data-focus]').forEach((link) => {
            link.addEventListener('click', () => {
                const field = document.getElementById(link.dataset.focus);
                if (!field) return;
                window.setTimeout(() => field.focus({ preventScroll: true }), prefersReducedMotion ? 0 : 600);
            });
        });
    }

    function initContactForm() {
        const form = document.getElementById('contact-form');
        if (!form) return;

        const TO = 'dahamisathsarani99@gmail.com';
        const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        const fields = {
            name: form.querySelector('#name'),
            email: form.querySelector('#email'),
            message: form.querySelector('#message'),
        };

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
            const errors = {
                name: values.name.length < 2 ? 'Please enter your name.' : '',
                email: !EMAIL_PATTERN.test(values.email) ? 'Please enter a valid email address.' : '',
                message: values.message.length < 10 ? 'Please write a message of at least 10 characters.' : '',
            };
            Object.keys(errors).forEach((key) => setError(key, errors[key]));
            return Object.values(errors).some(Boolean) ? null : values;
        }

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

            const subject = `Portfolio enquiry from ${values.name}`;
            const body = `${values.message}\r\n\r\n---\r\nName: ${values.name}\r\nEmail: ${values.email}`;
            const url = `mailto:${TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

            // A temporary link click hands the mailto: URL to the email app
            // without navigating away from the page.
            const link = document.createElement('a');
            link.href = url;
            link.rel = 'noopener';
            document.body.appendChild(link);
            link.click();
            link.remove();
            showToast('Opening your email app…', 'fa-paper-plane');
        });
    }

    // -----------------------------
    // More on GitHub (live repos)
    // -----------------------------
    const GITHUB_USER = 'DahamiSathsarani';
    const REPO_CACHE_KEY = 'gh-repos-v2';
    const REPO_PER_PAGE = 100;

    // Optional nicer titles, languages and live links, keyed by lowercase repo name
    const REPO_META = {
        'dahami_sathsarani': { title: 'Portfolio Website' },
        'dahamisathsarani': { title: 'GitHub Profile README' },
        'feel-alert': { title: 'Feel Alert' },
        'product-management-app': { title: 'Product Management App', lang: 'Flutter' },
        'gbl-website-revamp': { title: 'Global Bridge Labs Website', live: 'https://globalbridgelabs.com/' },
        'wallet_app': { title: 'Wallet App', lang: 'Laravel' },
        'front-end-dev-project': { title: 'Front-end Dev Project' },
        'gift-card-app': { title: 'Gift Card App', lang: 'Flutter' },
        'budget-management-system': { title: 'TripFund Pro', lang: 'C#' },
        'pettrace': { title: 'PetTrace' },
        'ibm_tools_for_datascience': { title: 'IBM Tools for Data Science' },
    };

    // Snapshot of every public repo, shown first and kept if the API is unavailable
    const REPO_SNAPSHOT_TIME = Date.parse('2026-12-27T17:45:00Z');
    const REPO_FALLBACK = [
        { name: 'Gift-Card-App', language: 'Dart', pushed_at: '2026-12-27T18:10:00Z',
          description: 'QR-based digital gift cards: a Flutter app, a React admin panel and NestJS services with MySQL.' },
        { name: 'Budget-Management-System', language: 'C#', pushed_at: '2026-12-27T17:57:35Z', fork: true,
          description: 'TripFund Pro: shared budgets for trips and events, with fair expense splitting and PDF and Excel reports. .NET 10 and Blazor. Team project.' },
        { name: 'Dahami_Sathsarani', language: 'HTML', pushed_at: '2026-12-27T16:50:45Z', homepage: 'https://dahamisathsarani.github.io/Dahami_Sathsarani/',
          description: 'Personal portfolio of Dahami Sathsarani, Associate Software Engineer. Built with plain HTML, CSS and JavaScript.' },
        { name: 'DahamiSathsarani', language: null, pushed_at: '2026-12-26T15:13:45Z', homepage: 'https://dahamisathsarani.github.io/Dahami_Sathsarani/',
          description: 'My GitHub profile README.' },
        { name: 'Product-Management-App', language: 'Blade', pushed_at: '2026-12-26T11:31:18Z',
          description: 'Flutter app for managing products and categories, with offline viewing and a Laravel REST API.' },
        { name: 'GBL-Website-Revamp', language: 'JavaScript', pushed_at: '2026-12-26T11:26:37Z', homepage: 'https://gbl-website-revamp.vercel.app',
          description: 'Company website for Global Bridge Labs, built with React, Tailwind CSS and Framer Motion.' },
        { name: 'Front-end-Dev-Project', language: 'HTML', pushed_at: '2026-12-26T11:26:37Z',
          description: 'Single-page marketing site for a digital agency, built with HTML, CSS and Bootstrap.' },
        { name: 'Restaurant_Management_System', language: 'C', pushed_at: '2026-12-26T11:26:36Z',
          description: 'Console application in C for a restaurant: menus, orders, hall bookings, appointments and reports, stored in files.' },
        { name: 'Child-Educational-Robot', language: 'Python', pushed_at: '2026-12-26T11:26:36Z', fork: true,
          description: 'Voice-controlled learning robot for children, with alphabet, maths and animal sound games. Python on a Raspberry Pi. Team project.' },
        { name: 'Support-Ticket-System', language: 'TypeScript', pushed_at: '2026-12-26T11:26:36Z',
          description: 'Help desk web app with a Go API and a Next.js frontend: raise, assign and resolve tickets, with user, agent and admin roles.' },
        { name: 'PetTrace', language: 'PHP', pushed_at: '2026-12-26T11:26:36Z',
          description: 'Web app for finding lost pets, with photo posts and admin approval. Built with PHP and CodeIgniter 3.' },
        { name: 'Wallet_App', language: 'Blade', pushed_at: '2026-12-26T11:26:35Z',
          description: 'Digital wallet demo: top-ups, transfers, bill payments and transaction history. Laravel API and React frontend.' },
        { name: 'IBM_Tools_for_DataScience', language: 'Jupyter Notebook', pushed_at: '2026-12-26T11:26:35Z',
          description: 'Notebook from the IBM Tools for Data Science course: languages, libraries and tools.' },
    ].map((r) => ({ ...r, html_url: `https://github.com/${GITHUB_USER}/${r.name}` }));

    const LANG_COLORS = {
        JavaScript: '#F1E05A', TypeScript: '#3178C6', PHP: '#4F5D95', Laravel: '#FF2D20', Blade: '#F7523F',
        Dart: '#00B4AB', Flutter: '#02569B', HTML: '#E34C26', CSS: '#663399', C: '#A8B9CC', 'C#': '#178600',
        Python: '#3572A5', Go: '#00ADD8', Java: '#B07219', Vue: '#41B883', 'Jupyter Notebook': '#DA5B0B',
    };

    function prettifyName(name) {
        return name.replace(/[-_]+/g, ' ').replace(/\b[a-z]/g, (c) => c.toUpperCase());
    }

    function formatMonth(iso) {
        const date = new Date(iso);
        if (Number.isNaN(date.getTime())) return '';
        return date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    // The language shown on a card, also used by the filter chips
    function repoLang(repo) {
        const meta = REPO_META[repo.name.toLowerCase()] || {};
        return meta.lang || repo.language || '';
    }

    function repoCard(repo, index) {
        const meta = REPO_META[repo.name.toLowerCase()] || {};
        const lang = repoLang(repo);
        const live = meta.live || repo.homepage;

        const li = el('li', 'repo-card');
        li.style.setProperty('--i', String(index % 6));

        const link = el('a', 'repo-link');
        link.href = repo.html_url;
        link.target = '_blank';
        link.rel = 'noopener';

        const top = el('div', 'repo-top');
        const icon = el('span', 'repo-icon');
        icon.innerHTML = '<i class="fa-regular fa-folder-open" aria-hidden="true"></i>';
        top.appendChild(icon);
        [[repo.fork, 'Fork', 'fa-code-fork'], [repo.archived, 'Archived', 'fa-box-archive']].forEach(([on, label, glyph]) => {
            if (!on) return;
            const tag = el('span', 'repo-tag');
            tag.innerHTML = `<i class="fa-solid ${glyph}" aria-hidden="true"></i> ${label}`;
            top.appendChild(tag);
        });
        if (repo.stargazers_count > 0) {
            const stars = el('span', 'repo-stars mono');
            stars.innerHTML = '<i class="fa-regular fa-star" aria-hidden="true"></i> ';
            stars.append(String(repo.stargazers_count));
            top.appendChild(stars);
        }

        const title = el('h4', 'repo-name', meta.title || prettifyName(repo.name));
        const desc = el('p', 'repo-desc', repo.description || 'Public repository on GitHub.');

        const foot = el('div', 'repo-foot');
        if (lang) {
            const langEl = el('span', 'repo-lang');
            const dot = el('span', 'lang-dot');
            dot.style.setProperty('--lang', LANG_COLORS[lang] || 'var(--muted)');
            langEl.append(dot, lang);
            foot.appendChild(langEl);
        }
        const updated = formatMonth(repo.pushed_at);
        if (updated) foot.appendChild(el('span', 'repo-updated', updated));
        const cta = el('span', 'repo-cta');
        cta.innerHTML = 'View code <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>';
        foot.appendChild(cta);

        link.append(top, title, desc, foot);
        li.appendChild(link);

        if (live) {
            const liveLink = el('a', 'repo-live');
            liveLink.href = live;
            liveLink.target = '_blank';
            liveLink.rel = 'noopener';
            liveLink.setAttribute('aria-label', `${meta.title || prettifyName(repo.name)} live site`);
            liveLink.innerHTML = '<i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i> Live';
            li.appendChild(liveLink);
        }
        return li;
    }

    function initGitHubRepos() {
        const grid = document.getElementById('repo-grid');
        if (!grid) return;
        const status = document.getElementById('repo-status');
        const filters = document.getElementById('repo-filters');
        const count = document.getElementById('repo-count');
        const OTHER = 'Other';
        let activeLang = 'all';

        function setStatus(state, text) {
            if (!status) return;
            status.dataset.state = state;
            status.querySelector('.sync-text').textContent = text;
        }

        function render(repos) {
            const list = [...repos].sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));

            grid.replaceChildren(...list.map((repo, i) => {
                const card = repoCard(repo, i);
                card.dataset.lang = repoLang(repo) || OTHER;
                return card;
            }));
            renderFilters();
            applyFilter();
        }

        // One chip per language in the current list, most used first
        function renderFilters() {
            if (!filters) return;
            const cards = Array.from(grid.children);
            const totals = new Map();
            cards.forEach(({ dataset }) => totals.set(dataset.lang, (totals.get(dataset.lang) || 0) + 1));
            if (!totals.has(activeLang)) activeLang = 'all';

            const langs = Array.from(totals).sort(([a, x], [b, y]) => (a === OTHER) - (b === OTHER) || y - x || a.localeCompare(b));
            filters.replaceChildren(...[['all', cards.length], ...langs].map(([lang, total]) => {
                const btn = el('button', 'filter-btn');
                btn.type = 'button';
                btn.dataset.lang = lang;
                if (LANG_COLORS[lang]) {
                    const dot = el('span', 'lang-dot');
                    dot.style.setProperty('--lang', LANG_COLORS[lang]);
                    btn.append(dot);
                }
                btn.append(lang === 'all' ? 'All' : lang, ' ', el('span', 'filter-count mono', String(total)));
                return btn;
            }));
        }

        function applyFilter(animate) {
            const cards = Array.from(grid.children);
            const matches = cards.filter((card) => activeLang === 'all' || card.dataset.lang === activeLang);

            const show = () => cards.forEach((card) => { card.hidden = !matches.includes(card); });
            if (animate) animateFilter(cards, show);
            else show();

            if (filters) {
                filters.querySelectorAll('.filter-btn').forEach((btn) => {
                    const active = btn.dataset.lang === activeLang;
                    btn.classList.toggle('is-active', active);
                    btn.setAttribute('aria-pressed', String(active));
                });
            }
            return matches.length;
        }

        function announce(total) {
            if (!count) return;
            const kind = activeLang === 'all' ? '' : `${activeLang} `;
            count.textContent = `Showing ${total} ${kind}repositor${total === 1 ? 'y' : 'ies'}`;
        }

        if (filters) {
            filters.addEventListener('click', (event) => {
                const btn = event.target.closest('.filter-btn');
                if (!btn) return;
                activeLang = btn.dataset.lang;
                announce(applyFilter(true));
            });
        }

        // Show the newest saved list first, so the section never looks empty
        let saved = null;
        try {
            saved = JSON.parse(localStorage.getItem(REPO_CACHE_KEY) || 'null');
        } catch (err) {
            // Storage blocked or unreadable; the snapshot is used.
        }
        const useSaved = saved && Array.isArray(saved.repos) && saved.time > REPO_SNAPSHOT_TIME;
        render(useSaved ? saved.repos : REPO_FALLBACK);

        // Then always ask GitHub, skipping the browser cache so new repos appear right away
        const controller = 'AbortController' in window ? new AbortController() : null;
        const timeout = setTimeout(() => controller && controller.abort(), 8000);

        async function fetchRepos() {
            const all = [];
            for (let page = 1; ; page += 1) {
                const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=${REPO_PER_PAGE}&page=${page}`, {
                    headers: { Accept: 'application/vnd.github+json' },
                    cache: 'no-store',
                    signal: controller ? controller.signal : undefined,
                });
                if (!res.ok) throw new Error(`GitHub API ${res.status}`);
                const data = await res.json();
                if (!Array.isArray(data)) throw new Error('Unexpected response');
                all.push(...data);
                if (data.length < REPO_PER_PAGE) return all;
            }
        }

        fetchRepos()
            .then((data) => {
                const repos = data.map((r) => ({
                    name: r.name, html_url: r.html_url, description: r.description, language: r.language,
                    homepage: r.homepage, stargazers_count: r.stargazers_count, pushed_at: r.pushed_at,
                    fork: r.fork, archived: r.archived,
                }));
                render(repos);
                setStatus('live', 'Live from GitHub');
                try {
                    localStorage.setItem(REPO_CACHE_KEY, JSON.stringify({ time: Date.now(), repos }));
                } catch (err) {
                    // Storage full or blocked; the live list still shows.
                }
            })
            .catch(() => {
                setStatus('offline', useSaved ? 'Last saved list' : 'Saved snapshot');
            })
            .finally(() => clearTimeout(timeout));
    }

    document.addEventListener('DOMContentLoaded', () => {
        initThemeSwitcher();
        initMobileMenu();
        initScrollSpy();
        initScrollUi();
        initAmbientMotion();
        initSpotlight();
        initPointerMotion();
        initReveal();
        initProjectFilters();
        initCopyEmail();
        initContactForm();
        initFocusLinks();
        initGitHubRepos();
    });
})();
