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
            const box = current.getBoundingClientRect();
            const listBox = list.getBoundingClientRect();
            indicator.style.width = `${box.width}px`;
            indicator.style.transform = `translateX(${box.left - listBox.left}px)`;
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
        if (!bar && !toTop) return;

        let ticking = false;
        function update() {
            ticking = false;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const y = window.scrollY;
            if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
            if (toTop) toTop.classList.toggle('is-shown', y > 600);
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
    // Cursor spotlight on cards (fine pointers only)
    // -----------------------------
    function initSpotlight() {
        const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
        if (!finePointer.matches || prefersReducedMotion) return;

        root.classList.add('spotlight-on');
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
                const rect = target.getBoundingClientRect();
                target.style.setProperty('--mx', `${lastEvent.clientX - rect.left}px`);
                target.style.setProperty('--my', `${lastEvent.clientY - rect.top}px`);
            });
        }, { passive: true });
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

        // Stagger the items that come into view together (a row of cards,
        // a group of badges), so each batch cascades in order.
        const observer = new IntersectionObserver((entries, obs) => {
            let step = 0;
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.style.setProperty('--delay', `${Math.min(step, 6) * 80}ms`);
                step += 1;
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        items.forEach((el) => observer.observe(el));
    }

    // -----------------------------
    // Project filters
    // -----------------------------
    function initProjectFilters() {
        const buttons = document.querySelectorAll('.filter-btn[data-filter]');
        const cards = document.querySelectorAll('.project-card');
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

                cards.forEach((card) => {
                    const categories = (card.dataset.category || '').split(' ');
                    const show = filter === 'all' || categories.includes(filter);
                    card.hidden = !show;
                    if (show) card.classList.add('is-visible');
                });

                if (status) {
                    const shown = Array.from(cards).filter((card) => !card.hidden).length;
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
    // Repos already shown as featured projects, plus the profile README repo
    const REPO_EXCLUDE = ['dahami_sathsarani', 'service-center', 'dahamisathsarani', 'feel-alert'];
    const REPO_VISIBLE = 6;
    const REPO_CACHE_KEY = 'gh-repos-v1';
    const REPO_CACHE_MS = 30 * 60 * 1000;

    // Extra details for repos that have no description on GitHub
    const REPO_META = {
        'product-management-app': { title: 'Product Management App', lang: 'Flutter', desc: 'Flutter app for managing products and categories with online/offline mode, image uploads and filtering, backed by a Laravel REST API.' },
        'gbl-website-revamp': { title: 'Global Bridge Labs Website', desc: 'Website revamp for Global Bridge Labs, a UK social media, web and BPO business.', live: 'https://globalbridgelabs.com/' },
        'support-ticket-system': { title: 'Support Ticket System', desc: 'Support ticket system with a Next.js and React frontend and a Go backend.' },
        'wallet_app': { title: 'Wallet App', lang: 'Laravel', desc: 'Wallet application with separate backend and frontend, built with Laravel and JavaScript.' },
        'front-end-dev-project': { title: 'Front-end Dev Project', desc: 'Front-end web page built with HTML, CSS and JavaScript.' },
        'gift-card-app': { title: 'Gift Card App', lang: 'Flutter', desc: 'Mobile app for creating, sending and redeeming digital gift cards with QR codes. Source code not published yet.' },
        'pettrace': { title: 'PetTrace', desc: 'Lost pet finding web app built with PHP and CodeIgniter.' },
        'ibm_tools_for_datascience': { title: 'IBM Tools for Data Science', desc: 'Data Science Ecosystem notebook from the IBM Tools for Data Science course.' },
        'restaurant_management_system': { title: 'Restaurant Management System', desc: 'Console application using C language with file handling.' },
    };

    // Snapshot shown instantly and used if the API is unavailable
    const REPO_FALLBACK = [
        { name: 'Product-Management-App', language: 'Blade', pushed_at: '2026-12-26T11:31:18Z' },
        { name: 'Front-end-Dev-Project', language: 'HTML', pushed_at: '2026-12-26T11:26:37Z' },
        { name: 'GBL-Website-Revamp', language: 'JavaScript', pushed_at: '2026-12-26T11:26:37Z' },
        { name: 'Gift-Card-App', language: null, pushed_at: '2026-12-26T11:26:36Z' },
        { name: 'PetTrace', language: 'PHP', pushed_at: '2026-12-26T11:26:36Z' },
        { name: 'Restaurant_Management_System', language: 'C', pushed_at: '2026-12-26T11:26:36Z' },
        { name: 'Support-Ticket-System', language: 'TypeScript', pushed_at: '2026-12-26T11:26:36Z' },
        { name: 'IBM_Tools_for_DataScience', language: 'Jupyter Notebook', pushed_at: '2026-12-26T11:26:35Z' },
        { name: 'Wallet_App', language: 'Blade', pushed_at: '2026-12-26T11:26:35Z' },
    ].map((r) => ({ ...r, html_url: `https://github.com/${GITHUB_USER}/${r.name}`, description: null, homepage: null, stargazers_count: 0 }));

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
        li.style.setProperty('--i', String(index % REPO_VISIBLE));

        const link = el('a', 'repo-link');
        link.href = repo.html_url;
        link.target = '_blank';
        link.rel = 'noopener';

        const top = el('div', 'repo-top');
        const icon = el('span', 'repo-icon');
        icon.innerHTML = '<i class="fa-regular fa-folder-open" aria-hidden="true"></i>';
        top.appendChild(icon);
        if (repo.stargazers_count > 0) {
            const stars = el('span', 'repo-stars mono');
            stars.innerHTML = '<i class="fa-regular fa-star" aria-hidden="true"></i> ';
            stars.append(String(repo.stargazers_count));
            top.appendChild(stars);
        }

        const title = el('h4', 'repo-name', meta.title || prettifyName(repo.name));
        const desc = el('p', 'repo-desc', repo.description || meta.desc || 'Public repository on GitHub.');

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
        const toggle = document.getElementById('repo-toggle');
        const filters = document.getElementById('repo-filters');
        const count = document.getElementById('repo-count');
        const OTHER = 'Other';
        let expanded = false;
        let activeLang = 'all';

        function setStatus(state, text) {
            if (!status) return;
            status.dataset.state = state;
            status.querySelector('.sync-text').textContent = text;
        }

        function render(repos) {
            const list = repos
                .filter((r) => !r.fork && !r.archived && !REPO_EXCLUDE.includes(r.name.toLowerCase()))
                .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));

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

        // Show the cards for the active language, up to REPO_VISIBLE until expanded
        function applyFilter() {
            const cards = Array.from(grid.children);
            const matches = cards.filter((card) => activeLang === 'all' || card.dataset.lang === activeLang);
            const extra = matches.length - REPO_VISIBLE;

            cards.forEach((card) => { card.hidden = true; });
            matches.forEach((card, i) => {
                card.hidden = i >= REPO_VISIBLE && !expanded;
                card.style.setProperty('--i', String(i % REPO_VISIBLE));
            });

            if (filters) {
                filters.querySelectorAll('.filter-btn').forEach((btn) => {
                    const active = btn.dataset.lang === activeLang;
                    btn.classList.toggle('is-active', active);
                    btn.setAttribute('aria-pressed', String(active));
                });
            }
            if (toggle) {
                toggle.hidden = extra <= 0;
                toggle.setAttribute('aria-expanded', String(expanded));
                toggle.classList.toggle('is-open', expanded);
                toggle.querySelector('span').textContent = expanded ? 'Show less' : `Show ${extra} more`;
            }
            return matches;
        }

        function announce(matches) {
            if (!count) return;
            const shown = matches.filter((card) => !card.hidden).length;
            const kind = activeLang === 'all' ? '' : `${activeLang} `;
            count.textContent = `Showing ${shown} of ${matches.length} ${kind}repositor${matches.length === 1 ? 'y' : 'ies'}`;
        }

        if (filters) {
            filters.addEventListener('click', (event) => {
                const btn = event.target.closest('.filter-btn');
                if (!btn) return;
                activeLang = btn.dataset.lang;
                expanded = false;
                announce(applyFilter());
            });
        }

        if (toggle) {
            toggle.addEventListener('click', () => {
                expanded = !expanded;
                announce(applyFilter());
            });
        }

        // Show the snapshot straight away so the section never looks empty
        render(REPO_FALLBACK);

        let cached = null;
        try {
            cached = JSON.parse(sessionStorage.getItem(REPO_CACHE_KEY) || 'null');
        } catch (err) {
            cached = null;
        }
        if (cached && Date.now() - cached.time < REPO_CACHE_MS && Array.isArray(cached.repos)) {
            render(cached.repos);
            setStatus('live', 'Live from GitHub');
            return;
        }

        const controller = 'AbortController' in window ? new AbortController() : null;
        const timeout = setTimeout(() => controller && controller.abort(), 8000);

        fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`, {
            headers: { Accept: 'application/vnd.github+json' },
            signal: controller ? controller.signal : undefined,
        })
            .then((res) => {
                if (!res.ok) throw new Error(`GitHub API ${res.status}`);
                return res.json();
            })
            .then((data) => {
                if (!Array.isArray(data)) throw new Error('Unexpected response');
                const repos = data.map((r) => ({
                    name: r.name, html_url: r.html_url, description: r.description, language: r.language,
                    homepage: r.homepage, stargazers_count: r.stargazers_count, pushed_at: r.pushed_at,
                    fork: r.fork, archived: r.archived,
                }));
                render(repos);
                setStatus('live', 'Live from GitHub');
                try {
                    sessionStorage.setItem(REPO_CACHE_KEY, JSON.stringify({ time: Date.now(), repos }));
                } catch (err) {
                    // Storage full or blocked; the live list still shows.
                }
            })
            .catch(() => {
                setStatus('offline', 'Saved snapshot');
            })
            .finally(() => clearTimeout(timeout));
    }

    document.addEventListener('DOMContentLoaded', () => {
        initThemeSwitcher();
        initMobileMenu();
        initScrollSpy();
        initScrollUi();
        initSpotlight();
        initReveal();
        initProjectFilters();
        initCopyEmail();
        initContactForm();
        initFocusLinks();
        initGitHubRepos();
    });
})();
