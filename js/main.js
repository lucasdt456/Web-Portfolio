/**
 * Portfolio: year in footer + dynamic writing section + dynamic projects section.
 */
(function () {
  // Page loader — skip on fast loads (localhost)
  var loader = document.querySelector('.page-loader');
  if (loader) {
    if (document.readyState === 'complete') {
      // Already loaded (cached/fast) — kill it immediately
      loader.classList.add('page-loader--done');
    } else {
      window.addEventListener('load', function () {
        // CSS animation handles the reveal; JS is just a safety net
        setTimeout(function () { loader.classList.add('page-loader--done'); }, 1800);
      });
    }
  }

  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // SVG icons
  var githubIcon = '<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>';
  var externalIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>';

  // Load and render projects section
  function loadProjects() {
    var projectsGrid = document.getElementById('projects-grid');
    if (!projectsGrid || window.location.protocol === 'file:') return;

    fetch('data/projects.json')
      .then(function(response) {
        if (!response.ok) throw new Error('Failed to load projects');
        return response.json();
      })
      .then(function(projects) {
        // Filter featured projects and sort by order
        var featuredProjects = projects
          .filter(function(project) { return project.featured; })
          .sort(function(a, b) { return a.order - b.order; });

        projectsGrid.innerHTML = featuredProjects.map(function(project) {
          var links = '';
          if (project.links.github) {
            links += `<a href="${project.links.github}" target="_blank" rel="noopener noreferrer" aria-label="View on GitHub" class="project-link" data-tooltip="GitHub">${githubIcon}</a>`;
          }
          if (project.links.live) {
            links += `<a href="${project.links.live}" target="_blank" rel="noopener noreferrer" aria-label="View live site" class="project-link" data-tooltip="Live Demo">${externalIcon}</a>`;
          }

          var descKey = project.order ? ' data-i18n="proj.' + project.order + '.desc"' : '';
          var techKey = project.order === 4 ? ' data-i18n="proj.4.tech"' : '';
          var tags = Array.isArray(project.tags) ? project.tags.join(',') : '';

          return `
            <article class="project-card" data-tags="${tags}">
              <div class="project-card__header">
                <h3 class="project-card__name">${project.name}</h3>
                <div class="project-card__links">
                  ${links}
                </div>
              </div>
              <p class="project-card__description"${descKey}>${project.description}</p>
              <div class="project-card__footer">
                ${project.tech ? `<span class="project-card__tech"${techKey}>${project.tech}</span>` : ''}
                ${project.language ? `<span class="project-card__language">${project.language}</span>` : ''}
              </div>
            </article>
          `;
        }).join('');
        applyTranslations(getCurrentLang());
        applyProjectFilter(getActiveFocus());
      })
      .catch(function(error) {
        console.error('Error loading projects:', error);
        if (!projectsGrid.querySelector('.project-card')) {
          projectsGrid.innerHTML = '<p style="color: var(--color-text-muted); text-align: center;">Unable to load projects at this time.</p>';
        }
      });
  }

  // URL parameter helpers
  function getUrlParam(key) {
    return new URLSearchParams(window.location.search).get(key);
  }

  function syncUrlParam(key, value, onlyIfPresent) {
    try {
      var url = new URL(window.location.href);
      if (onlyIfPresent && !url.searchParams.has(key)) return;
      if (value === null || value === '') {
        url.searchParams.delete(key);
      } else {
        url.searchParams.set(key, value);
      }
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (e) {
      // Ignore if history API is restricted
    }
  }

  // Theme toggle
  var themeToggle = document.querySelector('.theme-toggle');
  function getPreferredTheme() {
    var paramTheme = getUrlParam('theme');
    if (paramTheme === 'dark' || paramTheme === 'light') return paramTheme;
    var stored = localStorage.getItem('theme');
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }
  applyTheme(getPreferredTheme());
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      syncUrlParam('theme', next, true);
      // Trigger spin animation
      themeToggle.classList.add('theme-toggle--spin');
      setTimeout(function () { themeToggle.classList.remove('theme-toggle--spin'); }, 400);
    });
  }

  // Internationalization (EN / ES)
  function getCurrentLang() {
    var paramLang = getUrlParam('lang');
    if (paramLang === 'es' || paramLang === 'en') {
      localStorage.setItem('lang', paramLang);
      return paramLang;
    }
    var stored = localStorage.getItem('lang');
    return stored === 'es' ? 'es' : 'en';
  }

  function t(key, lang) {
    var dict = window.PORTFOLIO_I18N;
    if (!dict) return null;
    var active = dict[lang || getCurrentLang()] || dict.en;
    return active && Object.prototype.hasOwnProperty.call(active, key) ? active[key] : null;
  }

  function applyTranslations(lang) {
    var dict = window.PORTFOLIO_I18N;
    if (!dict || !dict[lang]) return;

    document.documentElement.setAttribute('lang', lang);

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var val = t(el.dataset.i18n, lang);
      if (val !== null) el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-tip]').forEach(function (el) {
      var val = t(el.dataset.i18nTip, lang);
      if (val !== null) el.dataset.tip = val;
    });

    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var val = t(el.dataset.i18nAria, lang);
      if (val !== null) el.setAttribute('aria-label', val);
    });

    document.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      var val = t(el.dataset.i18nTitle, lang);
      if (val !== null) el.setAttribute('title', val);
    });

    document.querySelectorAll('[data-i18n-href]').forEach(function (el) {
      var val = t(el.dataset.i18nHref, lang);
      if (val !== null) el.setAttribute('href', val);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var val = t(el.dataset.i18nPlaceholder, lang);
      if (val !== null) el.setAttribute('placeholder', val);
    });

    var statusEl = document.getElementById('contact-status');
    if (statusEl && statusEl.dataset.statusKey) {
      var statusVal = t(statusEl.dataset.statusKey, lang);
      if (statusVal !== null) statusEl.textContent = statusVal;
    }

    var langBtn = document.querySelector('.lang-toggle');
    if (langBtn) {
      var labelEl = langBtn.querySelector('.lang-toggle__label');
      var nextLabel = t('ui.langLabel', lang);
      var tip = t('ui.langTooltip', lang);
      if (labelEl && nextLabel) labelEl.textContent = nextLabel;
      if (tip) {
        langBtn.setAttribute('aria-label', tip);
        langBtn.setAttribute('title', tip);
      }
    }

    applyVisitorGreeting(lang);
  }

  function initLanguageToggle() {
    var langBtn = document.querySelector('.lang-toggle');
    applyTranslations(getCurrentLang());

    if (langBtn) {
      langBtn.addEventListener('click', function () {
        var next = getCurrentLang() === 'es' ? 'en' : 'es';
        localStorage.setItem('lang', next);
        syncUrlParam('lang', next, true);
        applyTranslations(next);
        applyVisitorGreeting(next);
      });
    }
  }

  // URL Personalization: visitor greeting, project focus filter, and section jump
  var activeFocus = 'all';
  var allowedFocuses = ['all', 'ai', 'data', 'web', 'python'];

  function getActiveFocus() {
    var paramFocus = (getUrlParam('focus') || '').trim().toLowerCase();
    return allowedFocuses.indexOf(paramFocus) !== -1 ? paramFocus : activeFocus;
  }

  function applyProjectFilter(focus) {
    activeFocus = allowedFocuses.indexOf(focus) !== -1 ? focus : 'all';
    var cards = document.querySelectorAll('#projects-grid .project-card');
    cards.forEach(function (card) {
      if (activeFocus === 'all') {
        card.hidden = false;
        return;
      }
      var tags = (card.getAttribute('data-tags') || '').split(',').map(function (s) { return s.trim(); });
      var match = tags.indexOf(activeFocus) !== -1 || (activeFocus === 'ai' && tags.indexOf('data') !== -1);
      card.hidden = !match;
    });

    var buttons = document.querySelectorAll('.projects-filter');
    buttons.forEach(function (btn) {
      var btnFocus = btn.getAttribute('data-focus');
      var isSelected = btnFocus === activeFocus || (activeFocus === 'data' && btnFocus === 'ai');
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });
  }

  function applyVisitorGreeting(lang) {
    var rawName = getUrlParam('visitor') || getUrlParam('name');
    if (!rawName) return;
    var cleanName = rawName.trim().slice(0, 40);
    if (!cleanName) return;
    var greetingEl = document.querySelector('.hero__greeting');
    if (!greetingEl) return;
    var template = t('hero.greetingVisitor', lang || getCurrentLang()) || 'Hello {name}, my name is';
    greetingEl.textContent = template.replace('{name}', cleanName);
  }

  function initUrlPersonalization() {
    applyVisitorGreeting(getCurrentLang());

    var initialFocus = getActiveFocus();
    applyProjectFilter(initialFocus);

    document.querySelectorAll('.projects-filter').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var focus = btn.getAttribute('data-focus') || 'all';
        applyProjectFilter(focus);
        syncUrlParam('focus', focus === 'all' ? null : focus, false);
      });
    });

    var targetSection = (getUrlParam('section') || '').trim();
    if (targetSection) {
      var sectionEl = document.getElementById(targetSection);
      if (sectionEl) {
        setTimeout(function () {
          sectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    }
  }

  // Copy email to clipboard
  document.querySelectorAll('.copy-email').forEach(function (btn) {
    btn.addEventListener('click', function () {
      navigator.clipboard.writeText(btn.dataset.email).then(function () {
        var copiedText = t('ui.emailCopied') || 'Copied!';
        var copyText = t('ui.copyEmail') || 'Copy email';
        btn.classList.add('copied');
        btn.dataset.tip = copiedText;
        btn.setAttribute('aria-label', copiedText);
        setTimeout(function () {
          btn.classList.remove('copied');
          btn.dataset.tip = copyText;
          btn.setAttribute('aria-label', copyText);
        }, 2000);
      });
    });
  });

  // Certifications carousel + template rendering + image fallback handling
  function initCertCarousel() {
    var carousel = document.getElementById('cert-carousel');
    if (!carousel) return;

    var track = document.getElementById('cert-track');
    var template = document.getElementById('cert-card-template');
    var dotsContainer = document.getElementById('cert-dots');
    var prevBtn = document.querySelector('.cert-carousel__btn--prev');
    var nextBtn = document.querySelector('.cert-carousel__btn--next');

    if (template && Array.isArray(window.PORTFOLIO_CERTIFICATIONS)) {
      var fragment = document.createDocumentFragment();
      window.PORTFOLIO_CERTIFICATIONS.forEach(function (cert) {
        var clone = template.content.cloneNode(true);
        var link = clone.querySelector('.cert-card__link');
        var img = clone.querySelector('.cert-card__img');
        var placeholderName = clone.querySelector('.cert-card__placeholder-name');
        var title = clone.querySelector('.cert-card__title');
        var issuer = clone.querySelector('.cert-card__issuer');

        if (link) link.href = cert.url || '#';
        if (img) {
          img.src = cert.image;
          img.alt = cert.alt || cert.title;
        }
        if (placeholderName) placeholderName.textContent = cert.image.split('/').pop();
        if (title) {
          title.setAttribute('data-i18n', cert.titleKey);
          title.textContent = cert.title;
        }
        if (issuer) issuer.textContent = cert.issuer;

        fragment.appendChild(clone);
      });
      track.innerHTML = '';
      track.appendChild(fragment);
      applyTranslations(getCurrentLang());
    }

    var cards = Array.prototype.slice.call(track.querySelectorAll('.cert-card'));

    // Show clean placeholder when image file is not added yet
    track.querySelectorAll('.cert-card__img').forEach(function (img) {
      function markMissing() { img.classList.add('is-missing'); }
      function markLoaded() { img.classList.remove('is-missing'); }

      if (img.complete && img.naturalWidth === 0) {
        markMissing();
      }
      img.addEventListener('error', markMissing);
      img.addEventListener('load', markLoaded);
    });

    // Prevent jumping to top when credential URL is still '#'
    track.querySelectorAll('.cert-card__link').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (link.getAttribute('href') === '#') {
          e.preventDefault();
        }
      });
    });

    function getPerPage() {
      return window.innerWidth <= 600 ? 1 : 2;
    }

    function getTotalPages() {
      return Math.max(1, Math.ceil(cards.length / getPerPage()));
    }

    function getPageScrollLeft(pageIndex) {
      var perPage = getPerPage();
      var targetIdx = Math.min(pageIndex * perPage, cards.length - 1);
      var baseOffset = cards.length ? cards[0].offsetLeft : 0;
      return Math.max(0, cards[targetIdx].offsetLeft - baseOffset);
    }

    function getCurrentPage() {
      var total = getTotalPages();
      if (!cards.length || !track.clientWidth) return 0;
      var maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 0) return 0;
      if (track.scrollLeft >= maxScroll - 4) return total - 1;
      var current = 0;
      var minDiff = Infinity;
      for (var i = 0; i < total; i++) {
        var diff = Math.abs(track.scrollLeft - getPageScrollLeft(i));
        if (diff < minDiff) {
          minDiff = diff;
          current = i;
        }
      }
      return current;
    }

    function scrollToPage(pageIndex) {
      var total = getTotalPages();
      var clamped = Math.max(0, Math.min(pageIndex, total - 1));
      track.scrollTo({ left: getPageScrollLeft(clamped), behavior: 'smooth' });
    }

    function renderDots() {
      if (!dotsContainer) return;
      var total = getTotalPages();
      dotsContainer.innerHTML = '';
      for (var i = 0; i < total; i++) {
        (function (index) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'cert-carousel__dot';
          dot.setAttribute('aria-label', 'Go to certifications page ' + (index + 1));
          dot.addEventListener('click', function () { scrollToPage(index); });
          dotsContainer.appendChild(dot);
        })(i);
      }
    }

    function updateControls() {
      var page = getCurrentPage();
      var total = getTotalPages();
      if (prevBtn) prevBtn.disabled = track.scrollLeft <= 2;
      if (nextBtn) nextBtn.disabled = track.scrollLeft >= (track.scrollWidth - track.clientWidth - 2);
      if (dotsContainer) {
        var dots = dotsContainer.querySelectorAll('.cert-carousel__dot');
        dots.forEach(function (dot, idx) {
          dot.classList.toggle('is-active', idx === page);
        });
      }
      if (total <= 1 && dotsContainer) dotsContainer.style.display = 'none';
      else if (dotsContainer) dotsContainer.style.display = 'flex';
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        scrollToPage(getCurrentPage() - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        scrollToPage(getCurrentPage() + 1);
      });
    }

    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        scrollToPage(getCurrentPage() + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        scrollToPage(getCurrentPage() - 1);
      }
    });

    track.addEventListener('scroll', updateControls, { passive: true });
    window.addEventListener('resize', function () {
      renderDots();
      updateControls();
    });

    renderDots();
    updateControls();
  }

  // Contact form (Web3Forms)
  function initContactForm() {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var statusEl = document.getElementById('contact-status');
    var submitBtn = form.querySelector('.contact-form__submit');
    var emailRe = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    function setStatus(key, type) {
      if (!statusEl) return;
      statusEl.dataset.statusKey = key || '';
      statusEl.textContent = key ? (t(key) || '') : '';
      statusEl.classList.remove('is-success', 'is-error');
      if (type) statusEl.classList.add(type);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var botcheck = form.querySelector('input[name="botcheck"]');
      if (botcheck && botcheck.checked) {
        return;
      }

      var name = (form.elements.name.value || '').trim();
      var email = (form.elements.email.value || '').trim();
      var message = (form.elements.message.value || '').trim();
      var accessKey = (form.elements.access_key.value || '').trim();

      if (name.length < 2) {
        setStatus('contact.errName', 'is-error');
        form.elements.name.focus();
        return;
      }
      if (!emailRe.test(email)) {
        setStatus('contact.errEmail', 'is-error');
        form.elements.email.focus();
        return;
      }
      if (message.length < 10) {
        setStatus('contact.errMessage', 'is-error');
        form.elements.message.focus();
        return;
      }
      if (!accessKey || accessKey === 'YOUR_WEB3FORMS_ACCESS_KEY') {
        setStatus('contact.errKey', 'is-error');
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = t('contact.sending') || 'Sending...';
      setStatus('', '');

      fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          subject: form.elements.subject.value,
          from_name: form.elements.from_name.value,
          name: name,
          email: email,
          message: message
        })
      })
      .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
      .then(function (result) {
        if (result.ok && result.data && result.data.success) {
          setStatus('contact.success', 'is-success');
          form.reset();
        } else {
          setStatus('contact.errNetwork', 'is-error');
        }
      })
      .catch(function () {
        setStatus('contact.errNetwork', 'is-error');
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = t('contact.submit') || 'Send message';
      });
    });
  }

  // Quick Q&A floating assistant
  function initQaWidget() {
    var fab = document.getElementById('qa-fab');
    var panel = document.getElementById('qa-panel');
    var closeBtn = document.getElementById('qa-close');
    var messagesEl = document.getElementById('qa-messages');
    var chips = document.querySelectorAll('.qa-chip');
    if (!fab || !panel) return;

    function setOpen(open) {
      if (open) {
        panel.hidden = false;
        requestAnimationFrame(function () { panel.classList.add('is-open'); });
      } else {
        panel.classList.remove('is-open');
        setTimeout(function () {
          if (!panel.classList.contains('is-open')) panel.hidden = true;
        }, 180);
      }
      fab.setAttribute('aria-expanded', String(open));
    }

    function appendMessage(i18nKey, role) {
      if (!messagesEl) return null;
      var msg = document.createElement('div');
      msg.className = 'qa-msg qa-msg--' + role;
      msg.setAttribute('data-i18n', i18nKey);
      msg.textContent = t(i18nKey) || '';
      messagesEl.appendChild(msg);
      return msg;
    }

    function scrollQuestionToTop(userMsg, botMsg) {
      if (!messagesEl || !userMsg || !botMsg) return;
      var oldSpacer = messagesEl.querySelector('.qa-spacer');
      if (oldSpacer) oldSpacer.remove();

      var topMargin = 12;
      var turnHeight = (botMsg.offsetTop + botMsg.offsetHeight) - userMsg.offsetTop;
      var needed = (messagesEl.clientHeight - topMargin) - turnHeight;
      if (needed > 0) {
        var spacer = document.createElement('div');
        spacer.className = 'qa-spacer';
        spacer.style.height = needed + 'px';
        messagesEl.appendChild(spacer);
      }

      messagesEl.scrollTo({
        top: Math.max(0, userMsg.offsetTop - topMargin),
        behavior: 'smooth'
      });
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var qaKey = chip.dataset.qa;
        if (!qaKey) return;

        var userMsg = appendMessage('qa.chip.' + qaKey, 'user');
        var botMsg = appendMessage('qa.answer.' + qaKey, 'bot');
        scrollQuestionToTop(userMsg, botMsg);

        if (qaKey === 'contact') {
          var form = document.getElementById('contact-form');
          var nameInput = document.getElementById('contact-name');
          if (form) {
            setTimeout(function () {
              if (window.innerWidth <= 600) setOpen(false);
              form.scrollIntoView({ behavior: 'smooth', block: 'center' });
              if (nameInput) nameInput.focus({ preventScroll: true });
            }, 350);
          }
        }
      });
    });

    fab.addEventListener('click', function () {
      var isOpen = fab.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function () { setOpen(false); });
    }

    document.addEventListener('click', function (e) {
      if (
        fab.getAttribute('aria-expanded') === 'true' &&
        !panel.contains(e.target) &&
        !fab.contains(e.target)
      ) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && fab.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
      }
    });
  }

  // Initialize
  initLanguageToggle();
  loadProjects();
  initUrlPersonalization();
  initCertCarousel();
  initContactForm();
  initQaWidget();

  // Active nav highlighting via IntersectionObserver
  var sections = document.querySelectorAll('section[id]');
  var navLinksAll = document.querySelectorAll('.nav__list a[href^="#"]');

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        navLinksAll.forEach(function (link) { link.classList.remove('nav--active'); });
        var active = document.querySelector('.nav__list a[href="#' + entry.target.id + '"]');
        if (active) active.classList.add('nav--active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  
  sections.forEach(function (s) { observer.observe(s); });

  // Mobile menu toggle
  var navToggle = document.querySelector('.nav__toggle');
  var navList = document.querySelector('.nav__list');
  var navBackdrop = document.querySelector('.nav__backdrop');

  function closeMenu() {
    navToggle.setAttribute('aria-expanded', 'false');
    navList.classList.remove('active');
    if (navBackdrop) navBackdrop.classList.remove('active');
  }

  function openMenu() {
    navToggle.setAttribute('aria-expanded', 'true');
    navList.classList.add('active');
    if (navBackdrop) navBackdrop.classList.add('active');
  }
  
  if (navToggle && navList) {
    navToggle.addEventListener('click', function() {
      var isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      isExpanded ? closeMenu() : openMenu();
    });
    
    // Close menu when clicking on a link
    var navLinks = navList.querySelectorAll('a');
    navLinks.forEach(function(link) {
      link.addEventListener('click', closeMenu);
    });
    
    // Close menu when clicking backdrop or outside
    if (navBackdrop) navBackdrop.addEventListener('click', closeMenu);
    document.addEventListener('click', function(event) {
      if (!navToggle.contains(event.target) && !navList.contains(event.target)) {
        closeMenu();
      }
    });
  }
})();
