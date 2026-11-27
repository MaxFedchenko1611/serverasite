(function () {
  'use strict';

  /* Split headlines into words and characters for the terminal-style reveal. */
  function splitHeadline(el) {
    const text = el.textContent.trim();
    el.textContent = '';
    let index = 0;

    text.split(/(\s+)/).forEach(function (part) {
      if (/^\s+$/.test(part)) {
        el.appendChild(document.createTextNode(part));
        return;
      }

      const word = document.createElement('span');
      word.className = 'word';
      word.style.whiteSpace = 'nowrap';

      Array.from(part).forEach(function (char) {
        const span = document.createElement('span');
        span.className = 'char';
        span.style.setProperty('--i', index++);
        span.textContent = char;
        word.appendChild(span);
      });

      el.appendChild(word);
    });
  }

  document.querySelectorAll('[data-split]').forEach(splitHeadline);

  /* Reveal on entrance. */
  const reveals = document.querySelectorAll('[data-reveal], [data-split]');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    reveals.forEach(function (el) { observer.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Mobile navigation. */
  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');

  function closeMenu() {
    if (!header || !menuToggle || !nav) return;
    header.classList.remove('nav-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Открыть меню');
  }

  if (header && menuToggle && nav) {
    menuToggle.addEventListener('click', function () {
      const open = header.classList.toggle('nav-open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }

  /* Mark the section currently in view in the header navigation. */
  const navLinks = nav ? Array.from(nav.querySelectorAll('a[href^="#"]')) : [];
  const sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          const active = link.getAttribute('href') === '#' + entry.target.id;
          link.classList.toggle('active', active);
        });
      });
    }, { rootMargin: '-30% 0px -60% 0px' });

    sections.forEach(function (section) { sectionObserver.observe(section); });
  }

  /* Lead form: name, Russian phone or Telegram username, comment. */
  const form = document.getElementById('leadForm');
  if (form) {
    const nameInput = document.getElementById('name');
    const contact = document.getElementById('contact');
    const comment = document.getElementById('comment');
    const status = document.getElementById('formStatus');

    const fields = [
      { input: nameInput, error: document.getElementById('nameError') },
      { input: contact, error: document.getElementById('contactError') },
      { input: comment, error: document.getElementById('commentError') }
    ];

    function setError(field, message) {
      field.error.textContent = message || '';
      if (message) field.input.setAttribute('aria-invalid', 'true');
      else field.input.removeAttribute('aria-invalid');
    }

    function isRussianPhone(value) {
      const digits = value.replace(/\D/g, '');
      return digits.length === 11 && (digits[0] === '7' || digits[0] === '8');
    }

    function isTelegram(value) {
      return /^@[A-Za-z0-9_]{4,}$/.test(value);
    }

    fields.forEach(function (field) {
      field.input.addEventListener('input', function () {
        setError(field, '');
        status.textContent = '';
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      status.textContent = '';

      const nameValue = nameInput.value.trim();
      const contactValue = contact.value.trim();
      const commentValue = comment.value.trim();
      let valid = true;

      if (nameValue.length < 2) {
        setError(fields[0], 'Укажите, как к вам обращаться');
        valid = false;
      } else {
        setError(fields[0], '');
      }

      if (!contactValue) {
        setError(fields[1], 'Укажите телефон или Telegram');
        valid = false;
      } else if (!isRussianPhone(contactValue) && !isTelegram(contactValue)) {
        setError(fields[1], 'Нужен номер +7 с 10 цифрами или Telegram @username');
        valid = false;
      } else {
        setError(fields[1], '');
      }

      if (!commentValue) {
        setError(fields[2], 'Опишите задачу');
        valid = false;
      } else {
        setError(fields[2], '');
      }

      if (!valid) {
        status.textContent = 'Проверьте выделенные поля.';
        return;
      }

      status.textContent = 'Заявка заполнена корректно.';
    });
  }
})();
