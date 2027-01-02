/**
 * OP & PRIYANKA KUMAWAT — ROYAL INDIAN MINIATURE ART ATELIER
 * Master Interactive Controller
 * Exact Reference Match:
 * - Top curator bar currency switcher
 * - Dynamic "Art Forms" dropdown with live school previews & quotes
 * - Hero carousel slider (01, 02, <, >)
 * - "Explore by Art Form" interactive card navigation
 * - Gallery filtering & full-screen lightbox inspection
 * - Collector Bag (Inquiry Cart) with currency conversion (INR, USD, EUR, GBP)
 * - Live search, commission, workshop & user profile modals
 */

(function () {
  'use strict';

  // --- Currency Conversion Matrix ---
  const CURRENCY_RATES = {
    INR: { symbol: '₹', rate: 1, label: 'INR' },
    USD: { symbol: '$', rate: 0.012, label: 'USD' },
    EUR: { symbol: '€', rate: 0.011, label: 'EUR' },
    GBP: { symbol: '£', rate: 0.0095, label: 'GBP' }
  };
  let currentCurrency = 'INR';

  const WA_BASE = 'https://wa.me/918239933613';
  const BAG_STORAGE_KEY = 'op_priyanka_collector_bag';

  // --- Collector Bag Items (Inquiry List, persisted in localStorage) ---
  function loadBag() {
    try {
      const saved = JSON.parse(localStorage.getItem(BAG_STORAGE_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }
  function saveBag() {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(collectorBag));
    } catch {
      /* ignore storage quota errors */
    }
  }
  const collectorBag = loadBag();

  // --- Art Forms Dropdown Preview Content Map (100% Authentic Real Artworks) ---
  const SCHOOL_PREVIEWS = {
    rajasthani: {
      img: 'images/home-art-swayamvar.jpg',
      quote: '"Each style tells a different story, all rooted in India’s rich artistic heritage."'
    },
    mughal: {
      img: 'images/home-school-mughal.jpg',
      quote: '"Imperial Durbar realism, single-hair fine brush work, and 22K gold illumination."'
    },
    pahari: {
      img: 'images/home-art-priyanka-holi.jpg',
      quote: '"Radha-Krishna devotion, Kangra poetics, and lush groves of Vrindavan."'
    },
    deccani: {
      img: 'images/home-school-deccani.jpg',
      quote: '"Hand-painted floral borders, delicate natural pigments, and timeless romance."'
    },
    sikh: {
      img: 'images/image7.jpeg',
      quote: '"The grand durbar of Maharaja Ranjit Singh, martial dignity and golden canopies."'
    },
    malwa: {
      img: 'images/home-art-shabari.jpg',
      quote: '"Sacred epic narratives hand-painted with natural mineral colours on handmade paper."'
    },
    all: {
      img: 'images/home-art-swayamvar.jpg',
      quote: '"Each style tells a different story, all rooted in India’s rich artistic heritage."'
    }
  };

  // --- Hero Slides Data (2 Custom 16:9 Panoramic Heritage Posters) ---
  const HERO_SLIDES = [
    {
      index: 1,
      kicker: 'ROYAL DURBAR HERITAGE',
      headline: 'Timeless<br>Masterpieces',
      summary: 'Explore the world of traditional Indian miniature art — a celebration of royal heritage, single-hair detail, and stories that live forever.',
      image: 'images/hero-durbar-banner.jpg'
    },
    {
      index: 2,
      kicker: 'SACRED DEVOTION & EPIC',
      headline: 'Eternal Devotion<br>in Pigment',
      summary: 'Lord Ram, Lakshman, and Shabari hand-painted with natural mineral pigments and fine traditional brushwork on handmade Wasli.',
      image: 'images/hero-ram-shabari-banner.jpg'
    }
  ];
  let currentHeroSlide = 1;
  let heroInterval = null;

  function initApp() {
    initHeaderScroll();
    initCurrencySwitcher();
    initArtFormsDropdown();
    initHeroCarousel();
    initGalleryFilters();
    initLightbox();
    initCollectorDrawer();
    initSearchModal();
    initModals();
    initMobileNavigation();
    updatePrices();
  }

  // --- Sticky Header Scroll Effect ---
  function initHeaderScroll() {
    const header = document.querySelector('.site-header');
    window.addEventListener('scroll', () => {
      if (window.scrollY > 30) {
        header?.classList.add('is-scrolled');
      } else {
        header?.classList.remove('is-scrolled');
      }
    }, { passive: true });
  }

  // --- Currency Conversion ---
  function initCurrencySwitcher() {
    const currencySelect = document.getElementById('currency-selector');
    if (currencySelect) {
      currencySelect.addEventListener('change', (e) => {
        currentCurrency = e.target.value;
        updatePrices();
      });
    }
  }

  function formatPrice(inrAmount) {
    const conf = CURRENCY_RATES[currentCurrency] || CURRENCY_RATES.INR;
    const converted = Math.round(inrAmount * conf.rate);
    return conf.symbol + ' ' + converted.toLocaleString();
  }

  function updatePrices() {
    document.querySelectorAll('[data-price-inr]').forEach((el) => {
      const inr = parseFloat(el.getAttribute('data-price-inr'));
      if (!isNaN(inr)) {
        el.textContent = formatPrice(inr);
      }
    });
    renderCollectorBag();
  }

  // --- "Art Forms" Dropdown Dynamic Previews ---
  function initArtFormsDropdown() {
    const links = document.querySelectorAll('.dropdown-school-link');
    const previewImg = document.getElementById('dropdown-preview-img');
    const previewQuote = document.getElementById('dropdown-preview-quote');

    links.forEach((link) => {
      const schoolKey = link.getAttribute('data-school');
      link.addEventListener('mouseenter', () => {
        links.forEach((l) => l.classList.remove('active'));
        link.classList.add('active');

        if (SCHOOL_PREVIEWS[schoolKey] && previewImg && previewQuote) {
          previewImg.style.opacity = '0.4';
          previewQuote.style.opacity = '0.4';
          setTimeout(() => {
            previewImg.src = SCHOOL_PREVIEWS[schoolKey].img;
            previewQuote.textContent = SCHOOL_PREVIEWS[schoolKey].quote;
            previewImg.style.opacity = '1';
            previewQuote.style.opacity = '1';
          }, 150);
        }
      });
    });
  }

  // --- Hero Section Carousel (01, 02, 03, <, >) ---
  function initHeroCarousel() {
    const slideNumbers = document.querySelectorAll('.slide-num');
    const prevBtn = document.querySelector('.slide-arrow.prev');
    const nextBtn = document.querySelector('.slide-arrow.next');
    const heroSlides = document.querySelectorAll('.hero-slide');

    function goToSlide(targetIndex) {
      if (targetIndex < 1) targetIndex = HERO_SLIDES.length;
      if (targetIndex > HERO_SLIDES.length) targetIndex = 1;
      currentHeroSlide = targetIndex;

      heroSlides.forEach((slide) => {
        const idx = parseInt(slide.getAttribute('data-slide-index'), 10);
        if (idx === targetIndex) {
          slide.classList.add('active');
        } else {
          slide.classList.remove('active');
        }
      });

      slideNumbers.forEach((num) => {
        const target = parseInt(num.getAttribute('data-slide-target'), 10);
        if (target === targetIndex) {
          num.classList.add('active');
        } else {
          num.classList.remove('active');
        }
      });
    }

    slideNumbers.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.getAttribute('data-slide-target'), 10);
        goToSlide(target);
        resetHeroAutoplay();
      });
    });

    prevBtn?.addEventListener('click', () => {
      goToSlide(currentHeroSlide - 1);
      resetHeroAutoplay();
    });

    nextBtn?.addEventListener('click', () => {
      goToSlide(currentHeroSlide + 1);
      resetHeroAutoplay();
    });

    function startHeroAutoplay() {
      heroInterval = setInterval(() => {
        goToSlide(currentHeroSlide + 1);
      }, 7000);
    }

    function resetHeroAutoplay() {
      if (heroInterval) clearInterval(heroInterval);
      startHeroAutoplay();
    }

    startHeroAutoplay();
  }

  // --- Curated Gallery Filtering ---
  function initGalleryFilters() {
    const filterBtns = document.querySelectorAll('.gallery-filter-btn');
    const cards = document.querySelectorAll('.gallery-card');

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');
        cards.forEach((card) => {
          const cat = card.getAttribute('data-category');
          if (filter === 'all' || cat === filter) {
            card.style.display = 'flex';
            setTimeout(() => (card.style.opacity = '1'), 50);
          } else {
            card.style.opacity = '0';
            setTimeout(() => (card.style.display = 'none'), 200);
          }
        });
      });
    });
  }

  // --- Lightbox Preview ---
  function initLightbox() {
    const lightbox = document.getElementById('artwork-lightbox');
    const lightboxImg = lightbox?.querySelector('img');
    const closeBtn = lightbox?.querySelector('.lightbox-close-btn');

    document.querySelectorAll('[data-full-image]').forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const fullSrc = trigger.getAttribute('data-full-image');
        const altText = trigger.getAttribute('data-image-alt') || 'Indian Miniature Painting';
        if (lightbox && lightboxImg) {
          lightboxImg.src = fullSrc;
          lightboxImg.alt = altText;
          lightbox.showModal();
        }
      });
    });

    closeBtn?.addEventListener('click', () => lightbox?.close());
    lightbox?.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-inner')) lightbox.close();
    });
  }

  // --- Collector Bag (Inquiry Cart) ---
  function initCollectorDrawer() {
    const bagTriggers = document.querySelectorAll('[data-action="toggle-bag"]');
    const bagBackdrop = document.getElementById('collector-drawer-backdrop');
    const closeBtn = document.getElementById('drawer-close-btn');

    bagTriggers.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        renderCollectorBag();
        bagBackdrop?.classList.add('is-open');
      });
    });

    closeBtn?.addEventListener('click', () => {
      bagBackdrop?.classList.remove('is-open');
    });

    bagBackdrop?.addEventListener('click', (e) => {
      if (e.target === bagBackdrop) {
        bagBackdrop.classList.remove('is-open');
      }
    });

    // Add to bag handlers
    document.querySelectorAll('[data-action="add-to-bag"]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const id = btn.getAttribute('data-art-id');
        const title = btn.getAttribute('data-art-title');
        const school = btn.getAttribute('data-art-school');
        const price = parseFloat(btn.getAttribute('data-art-price')) || 0;
        const img = btn.getAttribute('data-art-img');

        // Check if exists
        const exists = collectorBag.some((item) => item.id === id);
        if (!exists) {
          collectorBag.push({
            id,
            title,
            school,
            priceINR: price,
            image: img
          });
          saveBag();
        }
        renderCollectorBag();
        bagBackdrop?.classList.add('is-open');
      });
    });
  }

  function renderCollectorBag() {
    const listContainer = document.getElementById('drawer-items-list');
    const bagBadges = document.querySelectorAll('.bag-counter-badge');
    const totalEl = document.getElementById('drawer-subtotal-price');
    const drawerWaBtn = document.querySelector('.btn-drawer-whatsapp');

    bagBadges.forEach((badge) => {
      badge.textContent = collectorBag.length;
    });

    if (drawerWaBtn) {
      if (collectorBag.length === 0) {
        drawerWaBtn.href = `${WA_BASE}?text=${encodeURIComponent('Hello OP & Priyanka Kumawat, I would like to enquire about available original miniature paintings.')}`;
      } else {
        const lines = collectorBag.map((it, idx) => `${idx + 1}. ${it.title}${it.priceINR > 0 ? ` (${formatPrice(it.priceINR)})` : ' (Price on Request)'}`).join('\n');
        const msg = `Hello OP & Priyanka Kumawat, I am interested in enquiring about:\n${lines}\n\nPlease share availability, price and details.`;
        drawerWaBtn.href = `${WA_BASE}?text=${encodeURIComponent(msg)}`;
      }
    }

    if (!listContainer) return;

    if (collectorBag.length === 0) {
      listContainer.innerHTML = `
        <div style="text-align: center; padding: 3rem 1rem; color: var(--ink-soft);">
          <div style="font-size: 2.2rem; color: var(--gold); margin-bottom: 0.5rem;">◈</div>
          <h4 style="font-family: var(--font-serif); font-size: 1.2rem; color: var(--ink-rich);">Your Collector Bag is Empty</h4>
          <p style="font-size: 0.78rem; margin: 0.5rem 0 1.2rem;">Explore our miniature paintings or request a custom commission.</p>
          <a href="shop.html" class="btn-hero-explore" style="display: inline-flex;" onclick="document.getElementById('collector-drawer-backdrop').classList.remove('is-open')">Explore Available Works</a>
        </div>
      `;
      if (totalEl) totalEl.textContent = 'Shared on WhatsApp';
      return;
    }

    let subtotal = 0;
    let html = '';

    collectorBag.forEach((item, index) => {
      subtotal += item.priceINR > 0 ? item.priceINR : 0;
      const priceLabel = item.priceINR > 0 ? formatPrice(item.priceINR) : 'Price on Request';
      html += `
        <div class="inquiry-art-card">
          <div class="inquiry-art-thumb">
            <img src="${item.image}" alt="${item.title}">
          </div>
          <div class="inquiry-art-meta">
            <h4>${item.title}</h4>
            <p>${item.school}</p>
            <div class="inquiry-price">${priceLabel}</div>
          </div>
          <button type="button" aria-label="Remove item" data-remove-index="${index}" style="position: absolute; top: 8px; right: 8px; font-size: 1.2rem; color: var(--ink-muted); cursor: pointer;">&times;</button>
        </div>
      `;
    });

    listContainer.innerHTML = html;
    if (totalEl) totalEl.textContent = subtotal > 0 ? formatPrice(subtotal) : 'Shared on WhatsApp';

    listContainer.querySelectorAll('[data-remove-index]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.currentTarget.getAttribute('data-remove-index'), 10);
        collectorBag.splice(idx, 1);
        saveBag();
        renderCollectorBag();
      });
    });
  }

  // --- Search Modal & Live Filtering ---
  function initSearchModal() {
    const searchTriggers = document.querySelectorAll('[data-action="open-search-modal"]');
    const searchModal = document.getElementById('search-modal-backdrop');
    const searchInput = document.getElementById('search-input');
    const resultsContainer = document.getElementById('search-results');
    const searchPills = document.querySelectorAll('.search-tag-pill');

    searchTriggers.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        searchModal?.classList.add('is-open');
        setTimeout(() => searchInput?.focus(), 100);
      });
    });

    searchPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const tag = pill.getAttribute('data-tag') || pill.textContent.trim();
        if (searchInput) {
          searchInput.value = tag;
          performLiveSearch(tag);
        }
      });
    });

    searchInput?.addEventListener('input', (e) => {
      performLiveSearch(e.target.value);
    });

    function performLiveSearch(term) {
      if (!resultsContainer) return;
      const q = term.toLowerCase().trim();

      if (!q) {
        resultsContainer.innerHTML = '';
        return;
      }

      const searchableArt = [
        { title: 'Couple on a Terrace During Monsoon', type: 'Available in Shop', desc: '14.3 × 19.4 inches, Kangra School, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'Eternal Love Beneath the Kadamba Tree', type: 'Original Work • Available in Shop', desc: 'Original Composition, 12.4 × 10.5 inches, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'Krishna Milking Cow', type: 'Available in Shop', desc: '15 × 11.9 inches, Kangra School, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'Radha Krishna', type: 'Available in Shop', desc: '11.6 × 7.6 inches, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'A Royal Lady with a Hookah', type: 'Available in Shop', desc: '8.2 × 11.1 inches, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'The Nayika Adorning Herself by Moonlight', type: 'Available in Shop', desc: '8.2 × 11.1 inches, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'A Royal Lady in a Moonlit Chamber', type: 'Available in Shop', desc: '8.2 × 11.1 inches, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'Flower (Blue)', type: 'Available in Shop', desc: '8 × 11 inches, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'Flower (Yellow)', type: 'Available in Shop', desc: '8 × 11 inches, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'Flower (Red)', type: 'Available in Shop', desc: '8 × 11 inches, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'Flower (Orange)', type: 'Available in Shop', desc: '8 × 11 inches, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'Flower (Pink & Orange)', type: 'Available in Shop', desc: '8 × 11 inches, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'Radha-Krishna in the Flowering Grove', type: 'Available in Shop', desc: '10.5 × 14.6 inches, Kangra School, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'Radha-Krishna Beneath the Trees', type: 'Available in Shop', desc: 'Indigo floral & rose-speckled border miniature — Price & size on Request', link: 'shop.html' },
        { title: 'Sakhi Persuades Radha to Meet Krishna', type: 'Available in Shop', desc: '10.6 × 12 inches, Kangra School of Miniature Painting, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'Radha Krishna in the Palace Courtyard', type: 'Available in Shop', desc: '18 × 13 inches, Bikaner School of Miniature Painting, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'Elephant', type: 'Available in Shop', desc: '9.2 × 6.9 inches, Handmade Paper, Natural Pigments & Original 22-Carat Gold by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'Vishnu Rising from the Matsya Avatar', type: 'Available in Shop', desc: '15.5 × 11.5 inches, Natural Pigments on Handmade Paper by Om Prakash Kumawat', link: 'shop.html' },
        { title: 'Radha-Krishna Holi Miniature', type: 'Artist Priyanka Kumawat', desc: 'Hand-painted devotional miniature celebrating the festive colours of Holi on Wasli', link: 'index.html#art-forms' },
        { title: 'Sita Swayamvar — Lord Rama', type: 'Signed Original', desc: 'Lord Rama lifting Shiva’s bow before King Janak and royal assembly', link: 'index.html#art-forms' },
        { title: 'Ram, Lakshman & Shabari', type: 'Sacred Ramayana', desc: 'Devotional lotus lake miniature signed by Master Om Prakash Kumawat', link: 'index.html#art-forms' },
        { title: 'The Court of Maharaja Ranjit Singh', type: 'Royal Durbar Heritage', desc: 'Monumental Sikh durbar created over five years by Senior Artist Om Prakash Kumawat', link: 'achievements.html' },
        { title: 'Made-to-Order Royal Heritage Commission', type: 'Custom Atelier Work', desc: 'Custom family or heritage portraiture on antique Wasli', link: 'shop.html#custom-commission-panel', action: 'open-commission-modal' },
        { title: 'Online & Offline Miniature Art Classes (Hindi Only)', type: 'Workshops & Classes', desc: '3-day demo class (₹500), Jaipur offline (₹20,000/month) & 6-month online classes (₹15,000/month) in Hindi only', link: 'workshops.html' }
      ];

      const matches = searchableArt.filter(
        (item) => item.title.toLowerCase().includes(q) || item.type.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q)
      );

      if (matches.length === 0) {
        resultsContainer.innerHTML = `
          <div style="padding: 1.5rem; text-align: center; color: var(--ink-muted); font-size: 0.85rem;">
            No miniature paintings or workshops found for "${term}".
          </div>
        `;
        return;
      }

      let resHtml = '<div style="display: flex; flex-direction: column; gap: 0.75rem;">';
      matches.forEach((item) => {
        const actionAttr = item.action ? `data-action="${item.action}"` : '';
        resHtml += `
          <a href="${item.link}" ${actionAttr} class="dropdown-school-link" style="padding: 0.85rem; border: 1px solid var(--line); border-radius: 6px;">
            <div>
              <div style="font-weight: 600; font-size: 0.88rem; color: var(--ink-rich); margin-bottom: 0.15rem;">
                ${item.title} <span style="font-size: 0.65rem; color: var(--rust); font-weight: 600; margin-left: 0.5rem; text-transform: uppercase;">${item.type}</span>
              </div>
              <div style="font-size: 0.75rem; color: var(--ink-soft);">${item.desc}</div>
            </div>
            <span style="color: var(--gold-dark); font-size: 1.1rem;">&rarr;</span>
          </a>
        `;
      });
      resHtml += '</div>';
      resultsContainer.innerHTML = resHtml;

      resultsContainer.querySelectorAll('[data-action]').forEach((el) => {
        el.addEventListener('click', (e) => {
          e.preventDefault();
          searchModal?.classList.remove('is-open');
          const act = el.getAttribute('data-action');
          if (act === 'open-commission-modal') {
            const modal = document.getElementById('commission-modal-backdrop');
            const panel = document.getElementById('custom-commission-panel');
            if (modal) modal.classList.add('is-open');
            else if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
            else window.location.href = 'shop.html#custom-commission-panel';
          }
          if (act === 'open-workshop-modal') document.getElementById('workshop-modal-backdrop')?.classList.add('is-open');
        });
      });
    }
  }

  // --- Build human-readable WhatsApp summary from any form ---
  function buildFormSummary(formEl, heading) {
    const lines = [heading];
    formEl.querySelectorAll('input, select, textarea').forEach((field) => {
      if (field.type === 'password' || field.type === 'submit' || field.type === 'button') return;
      if (field.type === 'checkbox') {
        if (!field.checked) return;
        const cbLabel = (field.getAttribute('name') || 'Confirmation').trim();
        const cbVal = (field.value || 'Agreed').trim();
        lines.push(`${cbLabel}: ${cbVal}`);
        return;
      }
      const val = (field.value || '').trim();
      if (!val) return;
      const group = field.closest('.form-group');
      const labelEl = group?.querySelector('label');
      const label = (labelEl?.textContent || field.getAttribute('name') || field.getAttribute('placeholder') || field.type || 'Field').trim();
      lines.push(`${label}: ${val}`);
    });
    return lines.join('\n');
  }

  function showInlineNote(formEl, text) {
    let note = formEl.querySelector('.form-wa-note');
    if (!note) {
      note = document.createElement('p');
      note.className = 'form-wa-note';
      note.style.cssText = 'margin-top:0.75rem;font-size:0.8rem;color:#2b6e44;background:rgba(37,211,102,0.1);border:1px solid rgba(37,211,102,0.35);padding:0.5rem 0.75rem;border-radius:6px;line-height:1.45;';
      formEl.appendChild(note);
    }
    note.textContent = text;
    setTimeout(() => note?.remove(), 6000);
  }

  // Global newsletter handler -> sends directly to WhatsApp (zero fake alert)
  window.handleNewsletterSubmit = function (event, formEl) {
    if (event) event.preventDefault();
    const input = formEl?.querySelector('input[type="email"]');
    const email = (input?.value || '').trim();
    if (!email) return;
    const msg = `Hello OP & Priyanka Kumawat, I would like to join your Collector Circle for updates on new miniature artworks and workshops.\nEmail: ${email}`;
    window.open(`${WA_BASE}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    formEl.reset();
    showInlineNote(formEl, 'Opening WhatsApp to confirm your Collector Circle subscription...');
  };

  // --- Modal Helpers & Setup ---
  function initModals() {
    setupModalGeneric('commission-modal-backdrop', '[data-action="open-commission-modal"]');
    setupModalGeneric('workshop-modal-backdrop', '[data-action="open-workshop-modal"]');
    setupModalGeneric('user-modal-backdrop', '[data-action="open-user-modal"]');
    setupModalGeneric('contact-modal-backdrop', '[data-action="open-contact-modal"]');

    // Route all modal/page forms directly to WhatsApp with real user inputs (zero fake alerts)
    const formConfigs = [
      { id: 'commission-form', modalId: 'commission-modal-backdrop', heading: 'Hello OP & Priyanka Kumawat, I would like to request a custom miniature commission:' },
      { id: 'workshop-form', modalId: 'workshop-modal-backdrop', heading: 'Hello OP & Priyanka Kumawat, I would like to reserve a workshop seat:' },
      { id: 'user-form', modalId: 'user-modal-backdrop', heading: 'Hello OP & Priyanka Kumawat, I would like to join the Collector Circle:' },
      { id: 'contact-form', modalId: 'contact-modal-backdrop', heading: 'Hello OP & Priyanka Kumawat, I have an enquiry from your website:' }
    ];

    formConfigs.forEach((cfg) => {
      const formEl = document.getElementById(cfg.id);
      formEl?.addEventListener('submit', (e) => {
        e.preventDefault();
        const msg = buildFormSummary(formEl, cfg.heading);
        window.open(`${WA_BASE}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
        formEl.reset();
        showInlineNote(formEl, 'Opening WhatsApp with your details...');
        if (cfg.modalId) {
          setTimeout(() => document.getElementById(cfg.modalId)?.classList.remove('is-open'), 800);
        }
      });
    });

    // Bind footer newsletter forms cleanly
    document.querySelectorAll('.newsletter-form').forEach((formEl) => {
      formEl.addEventListener('submit', (e) => window.handleNewsletterSubmit(e, formEl));
    });
  }

  function setupModalGeneric(modalId, triggerSelector) {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    document.querySelectorAll(triggerSelector).forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('collector-drawer-backdrop')?.classList.remove('is-open');
        modal.classList.add('is-open');
      });
    });

    modal.querySelectorAll('.modal-close-btn').forEach((btn) => {
      btn.addEventListener('click', () => modal.classList.remove('is-open'));
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('is-open');
    });
  }

  // --- Mobile Navigation Drawer ---
  function initMobileNavigation() {
    const mobileBtn = document.getElementById('mobile-menu-toggle');
    const mobileDrawer = document.getElementById('mobile-drawer-backdrop');
    const mobileClose = document.getElementById('mobile-drawer-close');

    function openMobileDrawer() {
      mobileDrawer?.classList.add('is-open');
      document.body.classList.add('no-scroll');
    }

    function closeMobileDrawer() {
      mobileDrawer?.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
    }

    mobileBtn?.addEventListener('click', openMobileDrawer);
    mobileClose?.addEventListener('click', closeMobileDrawer);

    mobileDrawer?.addEventListener('click', (e) => {
      if (e.target === mobileDrawer) closeMobileDrawer();
    });

    document.querySelectorAll('.mobile-drawer-link').forEach((link) => {
      link.addEventListener('click', closeMobileDrawer);
    });
  }

  // Initialize on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();

