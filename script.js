(function () {
  'use strict';

  const THEME_KEY = 'bento-portfolio-theme';
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const surfaceCards = Array.from(document.querySelectorAll('.surface-card'));
  const segButtons = Array.from(document.querySelectorAll('.seg-btn'));
  const projectCards = Array.from(document.querySelectorAll('.project-card'));
  const copyTriggers = Array.from(document.querySelectorAll('.copy-trigger'));
  const contactForm = document.getElementById('contact-form');
  const cmdTrigger = document.getElementById('cmd-trigger');
  const cmdBackdrop = document.getElementById('cmd-backdrop');
  const cmdInput = document.getElementById('cmd-input');
  const cmdItems = Array.from(document.querySelectorAll('.cmd-item'));
  const cmdGroups = Array.from(document.querySelectorAll('.cmd-group-label'));
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const toastEl = document.getElementById('toast');
  const yearEl = document.getElementById('current-year');

  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2200);
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      const isDark = theme === 'dark';
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }

  function toggleTheme() {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (err) {
      // Ignore storage errors
    }
    showToast(next === 'dark' ? 'Dark appearance' : 'Light appearance');
  }

  function initTheme() {
    applyTheme(root.getAttribute('data-theme') || 'dark');
    if (themeToggle) {
      themeToggle.addEventListener('click', toggleTheme);
    }
  }

  function initSpotlight() {
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    surfaceCards.forEach((card) => {
      card.addEventListener('mousemove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
      });
    });
  }

  function initScrollReveal() {
    if (!revealEls.length) return;
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px -16px 0px' }
    );

    revealEls.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min(index % 3, 2) * 55}ms`;
      observer.observe(el);
    });
  }

  function initProjectFilters() {
    if (!segButtons.length || !projectCards.length) return;

    segButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter || 'all';
        segButtons.forEach((item) => {
          const active = item === btn;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-selected', String(active));
        });

        projectCards.forEach((card) => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('is-hidden', !match);
          if (match) {
            card.classList.add('is-visible');
          }
        });
      });
    });
  }

  async function copyValue(value) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const temp = document.createElement('textarea');
        temp.value = value;
        temp.setAttribute('readonly', '');
        temp.style.position = 'absolute';
        temp.style.left = '-9999px';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      showToast(`Copied ${value}`);
      return true;
    } catch (err) {
      showToast('Copy failed — please copy manually.');
      return false;
    }
  }

  function initCopyTriggers() {
    copyTriggers.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const value = btn.dataset.copy;
        if (!value) return;
        const ok = await copyValue(value);
        if (ok && btn.classList.contains('copy-btn')) {
          const original = btn.textContent;
          btn.textContent = 'Copied';
          setTimeout(() => {
            btn.textContent = original;
          }, 1500);
        }
      });
    });
  }

  function initContactForm() {
    if (!contactForm) return;

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = (document.getElementById('sender-name')?.value || '').trim();
      const email = (document.getElementById('sender-email')?.value || '').trim();
      const message = (document.getElementById('sender-message')?.value || '').trim();

      if (!name || !email || !message) {
        showToast('Please fill in your name, email, and message.');
        return;
      }

      const subject = encodeURIComponent(`QA & Automation Inquiry from ${name}`);
      const body = encodeURIComponent(`Hi Naveen,\n\n${message}\n\nBest regards,\n${name}\n(${email})`);
      window.location.href = `mailto:bmnaveen96@gmail.com?subject=${subject}&body=${body}`;
      showToast('Opening your email client...');
    });
  }

  function initScrollSpy() {
    const targets = ['#overview', '#experience', '#projects', '#skills', '#contact']
      .map((id) => document.querySelector(id))
      .filter(Boolean);

    if (!targets.length || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-25% 0px -60% 0px' }
    );

    targets.forEach((el) => observer.observe(el));
  }

  function initCommandPalette() {
    if (!cmdBackdrop || !cmdInput) return;

    function getVisibleItems() {
      return cmdItems.filter((item) => !item.classList.contains('is-hidden'));
    }

    function setSelected(targetItem) {
      cmdItems.forEach((item) => {
        const selected = item === targetItem;
        item.classList.toggle('is-selected', selected);
        item.setAttribute('aria-selected', String(selected));
      });
      if (targetItem) {
        targetItem.scrollIntoView({ block: 'nearest' });
      }
    }

    function openPalette() {
      cmdBackdrop.hidden = false;
      cmdInput.value = '';
      cmdItems.forEach((item) => item.classList.remove('is-hidden'));
      cmdGroups.forEach((group) => {
        group.style.display = '';
      });
      setSelected(cmdItems[0] || null);
      cmdInput.focus();
    }

    function closePalette() {
      cmdBackdrop.hidden = true;
    }

    async function runCommand(item) {
      if (!item) return;
      const action = item.dataset.action;
      if (action === 'jump') {
        const target = document.querySelector(item.dataset.target || '');
        closePalette();
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'copy') {
        await copyValue(item.dataset.copy || '');
        closePalette();
      } else if (action === 'theme') {
        toggleTheme();
        closePalette();
      } else if (item.tagName === 'A') {
        item.click();
        closePalette();
      } else {
        closePalette();
      }
    }

    if (cmdTrigger) {
      cmdTrigger.addEventListener('click', openPalette);
    }

    cmdBackdrop.addEventListener('click', (event) => {
      if (event.target === cmdBackdrop) {
        closePalette();
      }
    });

    document.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (cmdBackdrop.hidden) openPalette();
        else closePalette();
        return;
      }

      if (cmdBackdrop.hidden) return;

      if (event.key === 'Escape') {
        closePalette();
        return;
      }

      const visible = getVisibleItems();
      if (!visible.length) return;

      const currentIdx = visible.findIndex((item) => item.classList.contains('is-selected'));

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        const next = visible[(currentIdx + 1) % visible.length];
        setSelected(next);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        const prev = visible[(currentIdx - 1 + visible.length) % visible.length];
        setSelected(prev);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        const active = visible[currentIdx >= 0 ? currentIdx : 0];
        runCommand(active);
      }
    });

    cmdInput.addEventListener('input', () => {
      const q = cmdInput.value.trim().toLowerCase();
      cmdItems.forEach((item) => {
        const text = (item.textContent || '').toLowerCase();
        item.classList.toggle('is-hidden', Boolean(q) && !text.includes(q));
      });
      cmdGroups.forEach((group) => {
        group.style.display = q ? 'none' : '';
      });
      const visible = getVisibleItems();
      setSelected(visible[0] || null);
    });

    cmdItems.forEach((item) => {
      item.addEventListener('mouseenter', () => setSelected(item));
      item.addEventListener('click', (event) => {
        if (item.tagName === 'A') {
          closePalette();
          return;
        }
        event.preventDefault();
        runCommand(item);
      });
    });
  }

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  initTheme();
  initSpotlight();
  initScrollReveal();
  initProjectFilters();
  initCopyTriggers();
  initContactForm();
  initScrollSpy();
  initCommandPalette();
})();
