window.__app = window.__app || {};
(function () {
  var BREAK_MOBILE = 576;
  var BREAK_DESKTOP = 1024;

  function debounce(fn, wait) {
    var t;
    return function () {
      var ctx = this, args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, wait);
    };
  }

  function initAOS() {
    if (__app.aosReady) return;
    if (!window.AOS) return;
    document.querySelectorAll('[data-aos][data-avoid-layout="true"]').forEach(function (el) {
      el.removeAttribute('data-aos');
    });
    AOS.init({
      once: false,
      duration: 600,
      easing: 'ease-out',
      offset: 120,
      mirror: false,
      disable: function () {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      }
    });
    __app.aosReady = true;
    __app.refreshAOS = function () { try { AOS.refresh(); } catch (e) { } };
  }

  function initNav() {
    if (__app.navReady) return;
    var toggle = document.querySelector('.c-nav__toggle');
    var nav = document.querySelector('.c-nav#main-nav');
    if (!toggle || !nav) return;
    var list = nav.querySelector('.c-nav__list');
    var links = nav.querySelectorAll('.c-nav__link');

    function getFocusable() {
      return Array.prototype.slice.call(list.querySelectorAll('a,button,[tabindex]'));
    }

    function openNav() {
      nav.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('u-no-scroll');
      var focusable = getFocusable();
      if (focusable.length) focusable[0].focus();
    }

    function closeNav() {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('u-no-scroll');
    }

    function trapFocus(e) {
      if (!nav.classList.contains('is-open')) return;
      var focusable = getFocusable();
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          if (document.activeElement === first) { e.preventDefault(); last.focus(); }
        } else {
          if (document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
    }

    toggle.addEventListener('click', function () {
      if (nav.classList.contains('is-open')) { closeNav(); } else { openNav(); }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) closeNav();
      trapFocus(e);
    });

    document.addEventListener('click', function (e) {
      if (
        nav.classList.contains('is-open') &&
        !nav.contains(e.target) &&
        !toggle.contains(e.target)
      ) closeNav();
    });

    links.forEach(function (link) {
      link.addEventListener('click', function () {
        if (window.innerWidth < BREAK_DESKTOP) closeNav();
      });
    });

    window.addEventListener('resize', debounce(function () {
      if (window.innerWidth >= BREAK_DESKTOP) closeNav();
    }, 150));

    __app.navReady = true;
  }

  function initAnchors() {
    if (__app.anchorsReady) return;

    function getHeaderH() {
      var h = document.querySelector('.l-header');
      return h ? h.getBoundingClientRect().height : 80;
    }

    document.addEventListener('click', function (e) {
      var anchor = e.target.closest('a[href^="#"],a[href^="/#"]');
      if (!anchor) return;
      var href = anchor.getAttribute('href');
      if (href === '#' || href === '#!') return;
      var hash = href.replace(/^//, '');
      if (hash.charAt(0) === '#') {
        var target = document.querySelector(hash);
        if (target) {
          e.preventDefault();
          var offset = getHeaderH();
          var top = target.getBoundingClientRect().top + window.pageYOffset - offset;
          window.scrollTo({ top: top, behavior: 'smooth' });
        }
      }
    }, true);

    __app.anchorsReady = true;
  }

  function initActiveNav() {
    if (__app.activeNavReady) return;
    var links = document.querySelectorAll('.c-nav__link');
    var path = window.location.pathname.replace(/^//, '');

    links.forEach(function (link) {
      link.removeAttribute('aria-current');
      link.classList.remove('is-active');
    });

    links.forEach(function (link) {
      var href = link.getAttribute('href');
      if (!href) return;
      var parts = href.split('#');
      var linkPath = parts[0].replace(/^//, '');
      var isHome = path === '' || path === 'index.html';
      var linkIsHome = linkPath === '' || linkPath === 'index.html';

      if (isHome && linkIsHome) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('is-active');
      } else if (linkPath && !linkIsHome && path === linkPath) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('is-active');
      }
    });

    __app.activeNavReady = true;
  }

  function initImages() {
    if (__app.imagesReady) return;
    var allImgs = document.querySelectorAll('img');
    allImgs.forEach(function (img) {
      var isCritical = img.hasAttribute('data-critical') || !!img.closest('.c-logo');
      if (!isCritical && !img.hasAttribute('loading')) {
        img.setAttribute('loading', 'lazy');
      }
      if (!img.classList.contains('img-fluid') && !img.closest('.c-logo')) {
        img.classList.add('img-fluid');
      }
      img.addEventListener('error', function onImgError() {
        img.removeEventListener('error', onImgError);
        var isLogo = img.classList.contains('c-logo__img') || !!img.closest('.c-logo');
        var svgW = img.getAttribute('width') || 200;
        var svgH = img.getAttribute('height') || 150;
        var svg = 'data:image/svg+xml;utf8,' +
          '<svg xmlns="http://www.w3.org/2000/svg" width="' + svgW + '" height="' + svgH + '" viewBox="0 0 ' + svgW + ' ' + svgH + '">' +
          '<rect width="100%25" height="100%25" fill="%23f3ede8"/>' +
          '<text x="50%25" y="50%25" font-family="sans-serif" font-size="14" fill="%237a6558" text-anchor="middle" dy=".3em">Bild nicht verf%C3%BCgbar</text>' +
          '</svg>';
        img.src = svg;
        img.style.objectFit = 'contain';
        if (isLogo) img.style.maxHeight = '40px';
      });
    });
    __app.imagesReady = true;
  }

  function initForms() {
    if (__app.formsReady) return;
    var forms = document.querySelectorAll('.needs-validation');
    forms.forEach(function (form) {
      if (form.dataset.formInitialized) return;
      form.dataset.formInitialized = '1';

      form.addEventListener('submit', function (e) {
        if (!form.checkValidity()) {
          e.preventDefault();
          e.stopPropagation();
          form.classList.add('was-validated');
          var firstInvalid = form.querySelector(':invalid');
          if (firstInvalid) firstInvalid.focus();
          return;
        }
        form.classList.add('was-validated');
        e.preventDefault();

        var submitBtn = form.querySelector('[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = true;
          var originalText = submitBtn.textContent;
          submitBtn.innerHTML =
            '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Wird gesendet…';
        }

        var formData = {};
        var elements = form.elements;
        for (var i = 0; i < elements.length; i++) {
          var el = elements[i];
          if (el.name) {
            if (el.type === 'checkbox') {
              formData[el.name] = el.checked;
            } else {
              formData[el.name] = el.value;
            }
          }
        }

        fetch('process.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        })
          .then(function (res) {
            if (res.ok) {
              __app.notify('Ihre Anfrage wurde erfolgreich gesendet. Wir melden uns innerhalb von 24 Stunden.', 'success');
              form.reset();
              form.classList.remove('was-validated');
            } else {
              __app.notify('Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.', 'error');
            }
          })
          .catch(function () {
            __app.notify('Verbindungsfehler. Bitte prüfen Sie Ihre Internetverbindung.', 'error');
          })
          .finally(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = originalText || 'Reise anfragen';
            }
          });
      });
    });
    __app.formsReady = true;
  }

  function initToast() {
    if (__app.toastReady) return;
    __app.notify = function (message, type) {
      var container = document.getElementById('toast-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'c-toast-container';
        container.setAttribute('role', 'status');
        container.setAttribute('aria-live', 'polite');
        container.setAttribute('aria-atomic', 'true');
        document.body.appendChild(container);
      }
      var toast = document.createElement('div');
      toast.className = 'c-toast c-toast--' + (type || 'success');
      toast.textContent = message;
      container.appendChild(toast);
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          toast.classList.add('is-visible');
        });
      });
      setTimeout(function () {
        toast.classList.remove('is-visible');
        setTimeout(function () {
          if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 400);
      }, 5000);
    };
    __app.toastReady = true;
  }

  function initAnime() {
    if (__app.animeReady) return;
    if (!window.anime) return;
    var targets = document.querySelectorAll(
      '.card, .c-card, .feature-card, .animal-card, .c-service-card, .c-blog-card'
    );
    targets.forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        anime({ targets: el, translateY: -4, opacity: 1, duration: 200, easing: 'easeOutQuad' });
      });
      el.addEventListener('mouseleave', function () {
        anime({ targets: el, translateY: 0, opacity: 1, duration: 200, easing: 'easeOutQuad' });
      });
    });
    var btns = document.querySelectorAll('.btn-primary, .btn-success, .c-button--primary, .c-button--success');
    btns.forEach(function (btn) {
      btn.addEventListener('mouseenter', function () {
        anime({ targets: btn, scale: 1.03, duration: 150, easing: 'easeOutQuad' });
      });
      btn.addEventListener('mouseleave', function () {
        anime({ targets: btn, scale: 1, duration: 150, easing: 'easeOutQuad' });
      });
    });
    __app.animeReady = true;
  }

  function initMobileFlexGaps() {
    if (__app.flexGapsReady) return;

    function applyGaps() {
      var isMobile = window.innerWidth < BREAK_MOBILE;
      var flexContainers = document.querySelectorAll('.d-flex');
      flexContainers.forEach(function (el) {
        var hasGap = false;
        var classes = Array.prototype.slice.call(el.classList);
        classes.forEach(function (c) {
          if (/^gap-/.test(c) || /^g-/.test(c)) hasGap = true;
        });
        if (isMobile && !hasGap && el.children.length > 1) {
          el.classList.add('gap-3');
          el.dataset.gapAdded = '1';
        } else if (!isMobile && el.dataset.gapAdded) {
          el.classList.remove('gap-3');
          delete el.dataset.gapAdded;
        }
      });
    }

    applyGaps();
    window.addEventListener('resize', debounce(applyGaps, 200), { passive: true });
    __app.flexGapsReady = true;
  }

  function initFooterYear() {
    var el = document.getElementById('footer-year');
    if (el) el.textContent = new Date().getFullYear();
  }

  __app.init = function () {
    if (__app.initialized) return;
    __app.initialized = true;
    initAOS();
    initNav();
    initAnchors();
    initActiveNav();
    initImages();
    initToast();
    initForms();
    initAnime();
    initMobileFlexGaps();
    initFooterYear();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', __app.init);
  } else {
    __app.init();
  }
}());