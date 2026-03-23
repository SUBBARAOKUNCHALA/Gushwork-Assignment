'use strict';

/* =====================================================
   script.js – Mangalam HDPE Pipes
   Sections in order:
   1.  Hamburger / Mobile Menu
   2.  Sticky Top Bar (scroll-based show/hide)
   3.  Hero Gallery + Hover Zoom
   4.  FAQ Accordion
   5.  Catalogue Email Submit
   6.  Applications Carousel
   7.  Manufacturing Process Tabs
   8.  Testimonials Drag Carousel
   9.  Modal Open / Close
   ===================================================== */


/* =====================================================
   1. HAMBURGER / MOBILE MENU
   Toggles .open on #mobileMenu when hamburger clicked.
   closeMobileMenu() also called from nav links and CTA.
   ===================================================== */
(function () {
  var btn = document.getElementById('hamburger');
  var menu = document.getElementById('mobileMenu');
  if (!btn || !menu) return;

  btn.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
})();

function closeMobileMenu() {
  var menu = document.getElementById('mobileMenu');
  var btn = document.getElementById('hamburger');
  if (menu) menu.classList.remove('open');
  if (btn) btn.setAttribute('aria-expanded', 'false');
}


/* =====================================================
   2. STICKY TOP BAR
   Shows above nav when scrolling DOWN past first fold.
   Hides when scrolling back UP or above first fold.
   Uses requestAnimationFrame for performance.
   ===================================================== */
/* =====================================================
   2. STICKY TOP BAR
   Uses IntersectionObserver to detect when hero leaves view.
   Shows on scroll DOWN, hides on scroll UP.
   ===================================================== */

var stickyBar    = document.getElementById('stickyBar');
var stickyHero   = document.querySelector('.hero');
var stickyGone   = false;
var stickyLastY  = 0;
var stickyTick   = false;

document.addEventListener('DOMContentLoaded', function () {
  if (!stickyBar || !stickyHero) return;

  /* Start at top always */
  window.scrollTo(0, 0);
  stickyBar.classList.remove('sb--visible');

  /* Watch hero — when it leaves viewport, allow sticky to show */
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        stickyGone = false;
        stickyBar.classList.remove('sb--visible');
      } else {
        stickyGone = true;
      }
    });
  }, { threshold: 0 });

  observer.observe(stickyHero);

  /* Show on scroll down, hide on scroll up — only when past hero */
  window.addEventListener('scroll', function () {
    if (!stickyTick) {
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (stickyGone) {
          if (y > stickyLastY) {
            stickyBar.classList.add('sb--visible');
          } else {
            stickyBar.classList.remove('sb--visible');
          }
        }
        stickyLastY = y;
        stickyTick  = false;
      });
      stickyTick = true;
    }
  }, { passive: true });

});
/* =====================================================
   3. HERO GALLERY + HOVER ZOOM
   heroImages: single source of truth for all 6 images.
   heroSet(index) / heroNav(dir): change active image.
   initZoom(): attaches mousemove to update zoom lens.
   ===================================================== */
(function () {

  /* All 6 product images at high resolution for zoom quality */
  var heroImages = [
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=90',
    'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=1200&q=90',
    'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=90',
    'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1200&q=90',
    'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200&q=90',
    'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=90'
  ];

  /* Track current index globally so heroNav() can access it */
  window.heroCurrentIndex = 0;

  /* ---- Gallery navigation ---- */

  /* Set a specific image by index */
  function setHeroImage(index) {
    window.heroCurrentIndex = (index + heroImages.length) % heroImages.length;

    /* Fade main image out → swap src → fade in */
    var mainImg = document.getElementById('heroImgEl');
    if (mainImg) {
      mainImg.style.opacity = '0';
      setTimeout(function () {
        /* Use 900px wide version for display (lighter) */
        mainImg.src = heroImages[window.heroCurrentIndex].replace('w=1200', 'w=900');
        mainImg.style.opacity = '1';
      }, 150);
    }

    /* Update zoom lens to show the new image */
    var lens = document.getElementById('heroZoomLens');
    if (lens) {
      lens.style.backgroundImage = 'url(' + heroImages[window.heroCurrentIndex] + ')';
    }

    /* Highlight the active thumbnail */
    document.querySelectorAll('.hero__thumb').forEach(function (t, i) {
      t.classList.toggle('active', i === window.heroCurrentIndex);
    });
  }

  /* Exposed globally so onclick attributes in HTML can call them */
  window.heroSet = function (index) { setHeroImage(index); };
  window.heroNav = function (dir) { setHeroImage(window.heroCurrentIndex + dir); };

  /* ---- Hover Zoom ---- */

  function initZoom() {
    var mainImgEl = document.getElementById('heroMainImg');
    var zoomLensEl = document.getElementById('heroZoomLens');
    var cursorDotEl = document.getElementById('heroCursorDot');

    if (!mainImgEl || !zoomLensEl) return;

    /* Set initial background on the zoom lens */
    zoomLensEl.style.backgroundImage = 'url(' + heroImages[0] + ')';
    zoomLensEl.style.backgroundPosition = '50% 50%';

    /* On mouse move: calculate % position and update lens background-position.
       The lens uses background-size: 300% which gives a 3× zoom effect. */
    mainImgEl.addEventListener('mousemove', function (e) {
      var rect = mainImgEl.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width) * 100;
      var y = ((e.clientY - rect.top) / rect.height) * 100;

      /* Clamp to 0–100 to avoid overflow */
      x = Math.max(0, Math.min(100, x));
      y = Math.max(0, Math.min(100, y));

      zoomLensEl.style.backgroundPosition = x + '% ' + y + '%';

      /* Move custom cursor dot to follow mouse */
      if (cursorDotEl) {
        cursorDotEl.style.left = (e.clientX - rect.left) + 'px';
        cursorDotEl.style.top = (e.clientY - rect.top) + 'px';
      }
    });

    /* Reset zoom to center when mouse leaves */
    mainImgEl.addEventListener('mouseleave', function () {
      zoomLensEl.style.backgroundPosition = '50% 50%';
    });
  }

  /* Wait for DOM before attaching events */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initZoom);
  } else {
    initZoom();
  }

})();


/* =====================================================
   4. FAQ ACCORDION
   One item open at a time (accordion behaviour).
   Adds .open to clicked item, removes from others.
   max-height transition on .faq__ans creates smooth animation.
   ===================================================== */
(function () {
  var items = document.querySelectorAll('.faq__item');

  items.forEach(function (item) {
    var btn = item.querySelector('.faq__btn');
    var ans = item.querySelector('.faq__ans');
    if (!btn || !ans) return;

    btn.addEventListener('click', function () {
      var isOpen = item.classList.contains('open') || item.classList.contains('faq__item--open');

      /* Close all items */
      items.forEach(function (other) {
        other.classList.remove('open', 'faq__item--open');
        var ob = other.querySelector('.faq__btn');
        var oa = other.querySelector('.faq__ans');
        if (ob) ob.setAttribute('aria-expanded', 'false');
        if (oa) oa.classList.remove('open', 'faq__ans--open');
      });

      /* Re-open clicked item if it was closed */
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        ans.classList.add('open');
      }
    });
  });
})();


/* =====================================================
   5. CATALOGUE EMAIL SUBMIT
   Validates email input, shows success state briefly.
   ===================================================== */
function handleCatalogueSubmit() {
  var input = document.getElementById('catEmail');
  if (!input || !input.value.includes('@')) {
    if (input) { input.style.borderColor = '#e53e3e'; input.focus(); }
    return;
  }

  /* Reset border, clear input, show success on button */
  input.style.borderColor = '';
  var btn = input.nextElementSibling;
  var orig = btn.textContent;
  input.value = '';
  btn.textContent = '✓ Sent!';
  btn.disabled = true;

  setTimeout(function () {
    btn.textContent = orig;
    btn.disabled = false;
  }, 3000);
}


/* =====================================================
   6. APPLICATIONS CAROUSEL
   Arrow buttons advance the track by one card width.
   Touch swipe (≥40px) also navigates.
   Visible card count adjusts per breakpoint.
   ===================================================== */
(function () {
  var track = document.getElementById('appTrack');
  var prevBtn = document.getElementById('appPrev');
  var nextBtn = document.getElementById('appNext');
  if (!track || !prevBtn || !nextBtn) return;

  var cards = track.querySelectorAll('.app-card');
  var currentIdx = 0;
  var gap = 16;

  /* Returns how many cards are visible at the current viewport width */
  function getVisible() {
    var w = window.innerWidth;
    if (w <= 380) return 1;
    if (w <= 600) return 2;
    if (w <= 1080) return 3;
    return 4;
  }

  /* Maximum index we can scroll to without over-shooting */
  function getMax() {
    return Math.max(0, cards.length - getVisible());
  }

  function goTo(i) {
    currentIdx = Math.max(0, Math.min(i, getMax()));
    var cardW = cards[0] ? cards[0].offsetWidth + gap : 0;
    track.style.transform = 'translateX(-' + (currentIdx * cardW) + 'px)';
    prevBtn.disabled = currentIdx === 0;
    nextBtn.disabled = currentIdx >= getMax();
  }

  prevBtn.addEventListener('click', function () { goTo(currentIdx - 1); });
  nextBtn.addEventListener('click', function () { goTo(currentIdx + 1); });

  /* Touch swipe support */
  var startX = 0;
  track.addEventListener('touchstart', function (e) {
    startX = e.changedTouches[0].clientX;
  }, { passive: true });
  track.addEventListener('touchend', function (e) {
    var diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      goTo(diff > 0 ? currentIdx + 1 : currentIdx - 1);
    }
  }, { passive: true });

  /* Recalculate on viewport resize */
  window.addEventListener('resize', function () { goTo(currentIdx); });

  goTo(0); /* Initialise */
})();


/* =====================================================
   7. MANUFACTURING PROCESS TABS
   Desktop: clicking a tab shows the matching panel.
   Mobile (≤600px): prev/next buttons + step indicator pill.
   Tab bar scrolls to keep active tab in view.
   ===================================================== */
(function () {
  var tabs = document.querySelectorAll('.proc__tab');
  var panels = document.querySelectorAll('.proc__panel');
  var indicator = document.getElementById('procStepIndicator');
  var mobilePrev = document.getElementById('procMobilePrev');
  var mobileNext = document.getElementById('procMobileNext');

  /* Tab labels for the mobile step indicator text */
  var tabLabels = ['Raw Material', 'Extrusion', 'Cooling', 'Sizing', 'Quality Control', 'Marking', 'Cutting', 'Packaging'];
  var current = 0;

  function activateTab(idx) {
    current = Math.max(0, Math.min(idx, tabs.length - 1));

    /* Toggle active tab */
    tabs.forEach(function (t, i) {
      t.classList.toggle('proc__tab--active', i === current);
      t.setAttribute('aria-selected', String(i === current));
    });

    /* Show matching panel */
    panels.forEach(function (p, i) {
      p.classList.toggle('proc__panel--active', i === current);
    });

    /* Update mobile step indicator */
    if (indicator) {
      indicator.textContent = 'Step ' + (current + 1) + '/' + tabs.length + ': ' + tabLabels[current];
    }

    /* Enable/disable mobile prev/next */
    if (mobilePrev) mobilePrev.disabled = current === 0;
    if (mobileNext) mobileNext.disabled = current === tabs.length - 1;

    /* Scroll active tab into view (for mobile overflow) */
    if (tabs[current]) {
      tabs[current].scrollIntoView({ inline: 'nearest', behavior: 'smooth', block: 'nearest' });
    }
  }

  /* Tab click */
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { activateTab(i); });
  });

  /* Image arrows inside panels advance to prev/next tab */
  document.querySelectorAll('.proc__img-arrow--prev').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var idx = parseInt(btn.closest('.proc__panel').dataset.panel);
      activateTab(idx - 1);
    });
  });
  document.querySelectorAll('.proc__img-arrow--next').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var idx = parseInt(btn.closest('.proc__panel').dataset.panel);
      activateTab(idx + 1);
    });
  });

  /* Mobile prev/next */
  if (mobilePrev) mobilePrev.addEventListener('click', function () { activateTab(current - 1); });
  if (mobileNext) mobileNext.addEventListener('click', function () { activateTab(current + 1); });

  activateTab(0); /* Initialise */
})();


/* =====================================================
   8. TESTIMONIALS DRAG CAROUSEL
   Supports mouse drag (mousedown/mousemove/mouseup)
   and touch swipe. Snaps to nearest card on release.
   Threshold: 25% of card width triggers navigation.
   ===================================================== */
(function () {
  var track = document.getElementById('testiTrack');
  if (!track) return;

  var wrap = track.parentElement;
  var cards = Array.from(track.children);
  var total = cards.length;
  var current = 0;
  var startX = 0;
  var dragDelta = 0;
  var isDragging = false;

  function getCardWidth() {
    var gap = parseFloat(getComputedStyle(track).gap) || 24;
    return (cards[0] ? cards[0].offsetWidth : 0) + gap;
  }

  /* Maximum index before over-scrolling */
  function getMaxIndex() {
    var wrapW = wrap.offsetWidth;
    var cardW = getCardWidth();
    return Math.max(0, total - Math.floor(wrapW / cardW));
  }

  function applyTransform(extra, animated) {
    track.style.transition = animated
      ? 'transform 0.35s cubic-bezier(0.25, 0.8, 0.25, 1)'
      : 'none';
    track.style.transform = 'translateX(' + (-(current * getCardWidth()) + (extra || 0)) + 'px)';
  }

  function goTo(index) {
    current = Math.max(0, Math.min(index, getMaxIndex()));
    applyTransform(0, true);
  }

  /* ---- Mouse events ---- */
  wrap.addEventListener('mousedown', function (e) {
    isDragging = true;
    startX = e.clientX;
    dragDelta = 0;
    wrap.style.cursor = 'grabbing';
    track.style.transition = 'none';
  });

  window.addEventListener('mousemove', function (e) {
    if (!isDragging) return;
    dragDelta = e.clientX - startX;
    applyTransform(dragDelta, false);
  });

  window.addEventListener('mouseup', function () {
    if (!isDragging) return;
    isDragging = false;
    wrap.style.cursor = 'grab';
    var threshold = getCardWidth() * 0.25;
    if (dragDelta < -threshold) { goTo(current + 1); }
    else if (dragDelta > threshold) { goTo(current - 1); }
    else { applyTransform(0, true); } /* snap back */
  });

  /* ---- Touch events ---- */
  wrap.addEventListener('touchstart', function (e) {
    startX = e.touches[0].clientX;
    dragDelta = 0;
    track.style.transition = 'none';
  }, { passive: true });

  wrap.addEventListener('touchmove', function (e) {
    dragDelta = e.touches[0].clientX - startX;
    applyTransform(dragDelta, false);
  }, { passive: true });

  wrap.addEventListener('touchend', function () {
    var threshold = getCardWidth() * 0.25;
    if (dragDelta < -threshold) { goTo(current + 1); }
    else if (dragDelta > threshold) { goTo(current - 1); }
    else { applyTransform(0, true); }
  });

  /* Prevent image drag interfering with carousel drag */
  track.querySelectorAll('img').forEach(function (img) {
    img.addEventListener('dragstart', function (e) { e.preventDefault(); });
  });

  /* Recalculate on resize */
  window.addEventListener('resize', function () { goTo(current); });
})();



// ---------------------9. MODAL OPEN / CLOSE-----------------------------

function openModal(id) {
  var m = document.getElementById(id);
  if (!m) return;
  m.classList.add('modal--open');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  var m = document.getElementById(id);
  if (!m) return;
  m.classList.remove('modal--open');
  document.body.style.overflow = '';
}

/* Shorthands used by onclick attributes in HTML */
function openQuoteModal() { openModal('modalQuote'); }
function openDownloadModal() { openModal('modalDownload'); }

/* Close modal when clicking the dark backdrop (not the box itself) */
document.querySelectorAll('.modal-overlay').forEach(function (overlay) {
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

/* Close modal or mobile menu on Escape key */
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.modal--open').forEach(function (m) {
      closeModal(m.id);
    });
    closeMobileMenu();
  }
});