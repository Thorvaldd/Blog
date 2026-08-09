// Site-wide behaviors for the paper redesign. Each feature guards on element
// existence so this single file is safe to load on every page.

(function () {
    'use strict';

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------- Reading progress bar (post pages only) ----------
    var progressBar = document.getElementById('progress-bar');
    if (progressBar) {
        var progressTicking = false;
        window.addEventListener('scroll', function () {
            if (progressTicking) return;
            progressTicking = true;
            window.requestAnimationFrame(function () {
                var totalHeight = document.documentElement.scrollHeight - window.innerHeight;
                var progress = totalHeight > 0 ? (window.pageYOffset / totalHeight) * 100 : 0;
                progressBar.style.width = progress + '%';
                progressTicking = false;
            });
        }, { passive: true });
    }

    // ---------- Scroll-to-top button ----------
    var scrollTop = document.getElementById('scroll-top');
    if (scrollTop) {
        window.addEventListener('scroll', function () {
            var visible = window.scrollY > 400;
            scrollTop.classList.toggle('opacity-0', !visible);
            scrollTop.classList.toggle('pointer-events-none', !visible);
        }, { passive: true });
        scrollTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    }

    // ---------- Nav: mobile menu toggle ----------
    var navToggle = document.getElementById('nav-toggle');
    var navMobile = document.getElementById('nav-mobile');
    if (navToggle && navMobile) {
        navToggle.addEventListener('click', function () {
            var isOpen = navMobile.classList.toggle('flex');
            navMobile.classList.toggle('hidden', !isOpen);
            navToggle.setAttribute('aria-expanded', String(isOpen));
            var open = document.getElementById('nav-icon-open');
            var close = document.getElementById('nav-icon-close');
            if (open) open.classList.toggle('hidden', isOpen);
            if (close) close.classList.toggle('hidden', !isOpen);
        });
    }

    // ---------- Mobile TOC disclosure ----------
    var tocToggle = document.getElementById('toc_list');
    var tocPanel = document.getElementById('toc');
    if (tocToggle && tocPanel) {
        tocToggle.addEventListener('click', function () {
            var isOpen = tocPanel.classList.toggle('flex');
            tocPanel.classList.toggle('hidden', !isOpen);
            tocToggle.setAttribute('aria-expanded', String(isOpen));
        });
    }

    // ---------- Post TOC rail: active-entry tracking ----------
    var tocRail = document.getElementById('toc-rail');
    if (tocRail && 'IntersectionObserver' in window) {
        var railLinks = Array.prototype.slice.call(tocRail.querySelectorAll('a[href^="#"]'));
        var targets = railLinks
            .map(function (a) {
                var id = decodeURIComponent(a.getAttribute('href').slice(1));
                var el = id ? document.getElementById(id) : null;
                return el ? { link: a, el: el } : null;
            })
            .filter(Boolean);

        if (targets.length) {
            var setActive = function (link) {
                railLinks.forEach(function (a) { a.classList.toggle('is-active', a === link); });
            };
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        var match = targets.find(function (t) { return t.el === entry.target; });
                        if (match) setActive(match.link);
                    }
                });
            }, { rootMargin: '0px 0px -70% 0px', threshold: 0 });
            targets.forEach(function (t) { observer.observe(t.el); });
        }
    }

    // ---------- Homepage: category filter ----------
    var grid = document.getElementById('article-grid');
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.filter-tab'));
    if (grid && tabs.length) {
        var noResults = document.getElementById('no-results');
        var cards = Array.prototype.slice.call(grid.querySelectorAll('article'));

        var ACTIVE_TAB = 'filter-tab text-ink border-b-2 border-accent pb-1';
        var INACTIVE_TAB = 'filter-tab text-label hover:text-ink pb-1 transition-colors';

        var applyFilter = function (filter) {
            var visible = 0;
            cards.forEach(function (card) {
                var cats = (card.dataset.categories || '').split(',');
                var show = !filter || cats.indexOf(filter) !== -1;
                card.classList.toggle('hidden', !show);
                if (show) visible++;
            });
            if (noResults) noResults.classList.toggle('hidden', visible > 0);
        };

        tabs.forEach(function (tab) {
            tab.addEventListener('click', function () {
                var filter = tab.dataset.filter || '';
                tabs.forEach(function (t) { t.className = t === tab ? ACTIVE_TAB : INACTIVE_TAB; });
                applyFilter(filter);
            });
        });
    }

    // ---------- Search overlay ----------
    var overlay = document.getElementById('search-overlay');
    var indexEl = document.getElementById('search-index');
    if (overlay && indexEl) {
        var input = document.getElementById('search-input');
        var resultsEl = document.getElementById('search-results');
        var statusEl = document.getElementById('search-status');
        var backdrop = document.getElementById('search-backdrop');
        var closeBtn = document.getElementById('search-close');
        var triggers = [
            document.getElementById('search-trigger'),
            document.getElementById('search-trigger-mobile')
        ].filter(Boolean);

        var index = [];
        try { index = JSON.parse(indexEl.textContent) || []; } catch (e) { index = []; }

        // Unique category shortcuts.
        var tagShortcuts = [];
        index.forEach(function (item) {
            (item.categories || []).forEach(function (c) {
                if (c && tagShortcuts.indexOf(c) === -1) tagShortcuts.push(c);
            });
        });

        var lastFocused = null;
        var selectedIndex = -1;
        var currentResults = [];

        var escapeHtml = function (s) {
            return String(s || '').replace(/[&<>"']/g, function (ch) {
                return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
            });
        };

        var highlight = function (text, query) {
            var safe = escapeHtml(text);
            if (!query) return safe;
            var lower = safe.toLowerCase();
            var q = query.toLowerCase();
            var i = lower.indexOf(q);
            if (i === -1) return safe;
            // Build a snippet around the first match.
            var start = Math.max(0, i - 60);
            var snippet = safe.slice(start, i + q.length + 80);
            var prefix = start > 0 ? '…' : '';
            var rel = i - start;
            return prefix + snippet.slice(0, rel) +
                '<mark>' + snippet.slice(rel, rel + q.length) + '</mark>' +
                snippet.slice(rel + q.length);
        };

        var renderShortcuts = function () {
            selectedIndex = -1;
            currentResults = [];
            if (statusEl) statusEl.textContent = tagShortcuts.length ? 'Browse by tag' : '';
            if (!resultsEl) return;
            if (!tagShortcuts.length) { resultsEl.innerHTML = ''; return; }
            resultsEl.innerHTML = '<div class="flex flex-wrap gap-3">' +
                tagShortcuts.map(function (c) {
                    return '<button type="button" data-tag="' + escapeHtml(c) + '" ' +
                        'class="search-tag border border-hairline px-3 py-1.5 font-mono text-[11px] tracking-[.08em] uppercase text-muted hover:text-ink hover:border-ink transition-colors">' +
                        escapeHtml(c) + '</button>';
                }).join('') + '</div>';
            Array.prototype.slice.call(resultsEl.querySelectorAll('.search-tag')).forEach(function (btn) {
                btn.addEventListener('click', function () {
                    if (input) { input.value = btn.dataset.tag; input.focus(); }
                    runSearch(btn.dataset.tag);
                });
            });
        };

        var renderResults = function (query) {
            var q = query.toLowerCase();
            currentResults = index.filter(function (item) {
                var hay = (item.title || '') + ' ' + (item.description || '') + ' ' + (item.categories || []).join(' ');
                return hay.toLowerCase().indexOf(q) !== -1;
            });
            selectedIndex = -1;

            if (statusEl) {
                statusEl.textContent = currentResults.length === 0 ? 'No results' :
                    currentResults.length === 1 ? '1 result' : currentResults.length + ' results';
            }
            if (!resultsEl) return;

            if (currentResults.length === 0) {
                resultsEl.innerHTML = '<p class="font-sans text-muted">Nothing matches “' + escapeHtml(query) + '”.</p>';
                return;
            }

            resultsEl.innerHTML = currentResults.map(function (item, i) {
                var cat = (item.categories && item.categories[0]) ? item.categories[0] : '';
                return '<a href="' + escapeHtml(item.url) + '" data-i="' + i + '" ' +
                    'class="search-result block outline-none" tabindex="-1">' +
                    (cat ? '<div class="font-mono text-[11px] tracking-[.1em] uppercase text-accent-strong">' + escapeHtml(cat) + '</div>' : '') +
                    '<div class="mt-1.5 font-serif font-medium text-[20px] leading-[1.25] text-ink">' + escapeHtml(item.title) + '</div>' +
                    '<div class="mt-1.5 font-sans text-[15px] leading-[1.55] text-muted">' + highlight(item.description, query) + '</div>' +
                    '</a>';
            }).join('');

            Array.prototype.slice.call(resultsEl.querySelectorAll('.search-result')).forEach(function (a) {
                a.addEventListener('click', closeOverlay);
            });
        };

        var runSearch = function (value) {
            var query = (value || '').trim();
            if (!query) renderShortcuts();
            else renderResults(query);
        };

        var updateSelection = function (delta) {
            var links = Array.prototype.slice.call(resultsEl.querySelectorAll('.search-result'));
            if (!links.length) return;
            selectedIndex = (selectedIndex + delta + links.length) % links.length;
            links.forEach(function (a, i) {
                a.classList.toggle('bg-[#efe9de]', i === selectedIndex);
            });
            var el = links[selectedIndex];
            if (el) el.scrollIntoView({ block: 'nearest' });
        };

        var focusable = function () {
            return Array.prototype.slice.call(
                overlay.querySelectorAll('input, button, a[href]')
            ).filter(function (el) { return el.offsetParent !== null; });
        };

        var openOverlay = function () {
            lastFocused = document.activeElement;
            overlay.classList.remove('hidden');
            overlay.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            if (input) { input.value = ''; }
            renderShortcuts();
            if (input) input.focus();
        };

        var closeOverlay = function () {
            overlay.classList.add('hidden');
            overlay.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
            if (lastFocused && lastFocused.focus) lastFocused.focus();
        };

        var isOpen = function () { return !overlay.classList.contains('hidden'); };

        triggers.forEach(function (t) { t.addEventListener('click', openOverlay); });
        if (closeBtn) closeBtn.addEventListener('click', closeOverlay);
        if (backdrop) backdrop.addEventListener('click', closeOverlay);
        if (input) input.addEventListener('input', function () { runSearch(input.value); });

        document.addEventListener('keydown', function (e) {
            // Open with Cmd/Ctrl+K, or "/" when not typing in a field.
            if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
                e.preventDefault();
                isOpen() ? closeOverlay() : openOverlay();
                return;
            }
            if (!isOpen() && e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || '')) && !e.target.isContentEditable) {
                e.preventDefault();
                openOverlay();
                return;
            }
            if (!isOpen()) return;

            if (e.key === 'Escape') { e.preventDefault(); closeOverlay(); }
            else if (e.key === 'ArrowDown') { e.preventDefault(); updateSelection(1); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); updateSelection(-1); }
            else if (e.key === 'Enter') {
                var links = Array.prototype.slice.call(resultsEl.querySelectorAll('.search-result'));
                if (selectedIndex >= 0 && links[selectedIndex]) { window.location.href = links[selectedIndex].getAttribute('href'); }
                else if (links.length === 1) { window.location.href = links[0].getAttribute('href'); }
            }
            else if (e.key === 'Tab') {
                // Focus trap.
                var items = focusable();
                if (!items.length) return;
                var first = items[0], last = items[items.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        });
    }

    // ---------- Newsletter: submit with status states ----------
    var newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        var nlStatus = document.getElementById('newsletter-status');
        var nlButton = newsletterForm.querySelector('button[type="submit"]');
        newsletterForm.addEventListener('submit', function (e) {
            var action = newsletterForm.getAttribute('action');
            if (!action) return; // no endpoint → let it be
            e.preventDefault();
            var setStatus = function (msg) { if (nlStatus) nlStatus.textContent = msg; };
            if (nlButton) nlButton.disabled = true;
            setStatus('Submitting…');
            fetch(action, { method: 'POST', body: new FormData(newsletterForm), mode: 'no-cors' })
                .then(function () {
                    setStatus('Thanks — check your inbox to confirm.');
                    newsletterForm.reset();
                })
                .catch(function () {
                    setStatus('Something went wrong. Please try again.');
                })
                .finally(function () { if (nlButton) nlButton.disabled = false; });
        });
    }
})();
