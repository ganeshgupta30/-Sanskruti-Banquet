/* ==========================================================================
   Sanskruti Banquet — Interactive Frontend Controller (Phase 1)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initGallery();
  initEvents();
  initFacilities();
  initMenu();
  initPackages();
  initForms();
  initRevealAnimations();
  setYearAndMinDates();
});

/* --------------------------------------------------------------------------
   Navigation & Mobile Drawer
   -------------------------------------------------------------------------- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  const onScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.textContent = isOpen ? 'Close' : 'Menu';
  });

  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.textContent = 'Menu';
    });
  });
}

/* --------------------------------------------------------------------------
   Venue Gallery & Lightbox
   -------------------------------------------------------------------------- */
let activeGalleryItems = [...VENUE_DATA.gallery];
let currentLightboxIndex = 0;

function initGallery() {
  const filterBar = document.getElementById('galleryFilters');
  const categories = ['All', ...new Set(VENUE_DATA.gallery.map((item) => item.category))];

  filterBar.innerHTML = categories
    .map(
      (cat, idx) =>
        `<button class="filter-btn ${idx === 0 ? 'active' : ''}" data-category="${cat}" type="button">${cat}</button>`
    )
    .join('');

  filterBar.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;

    filterBar.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    const selected = btn.dataset.category;
    activeGalleryItems =
      selected === 'All'
        ? [...VENUE_DATA.gallery]
        : VENUE_DATA.gallery.filter((item) => item.category === selected);

    renderGalleryGrid();
  });

  renderGalleryGrid();
  initLightboxEvents();
}

function renderGalleryGrid() {
  const grid = document.getElementById('galleryGrid');
  grid.innerHTML = activeGalleryItems
    .map(
      (item, idx) => `
      <article class="gallery-card" data-index="${idx}" tabindex="0" role="button" aria-label="Open ${item.title}">
        <div class="photo-placeholder">
          <img
            src="${item.imagePath}"
            alt="${item.title} at Sanskruti Banquet"
            class="photo-placeholder__img"
            onerror="this.style.display='none'"
          />
          <span class="photo-placeholder__badge">${item.category} &middot; Placeholder</span>
          <h3 class="photo-placeholder__title">${item.title}</h3>
          <p class="photo-placeholder__note">${item.ownerPhotoNeeded}</p>
        </div>
        <div class="gallery-card__body">
          <span class="gallery-card__cat">${item.category}</span>
          <h3 class="gallery-card__title">${item.title}</h3>
          <p class="gallery-card__desc">${item.description}</p>
        </div>
      </article>
    `
    )
    .join('');

  grid.querySelectorAll('.gallery-card').forEach((card) => {
    const open = () => openLightbox(Number(card.dataset.index));
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

function initLightboxEvents() {
  const lightbox = document.getElementById('lightbox');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');

  const close = () => lightbox.classList.remove('open');

  closeBtn.addEventListener('click', close);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) close();
  });

  prevBtn.addEventListener('click', () => {
    currentLightboxIndex =
      (currentLightboxIndex - 1 + activeGalleryItems.length) % activeGalleryItems.length;
    updateLightboxContent();
  });

  nextBtn.addEventListener('click', () => {
    currentLightboxIndex = (currentLightboxIndex + 1) % activeGalleryItems.length;
    updateLightboxContent();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') prevBtn.click();
    if (e.key === 'ArrowRight') nextBtn.click();
  });
}

function openLightbox(index) {
  currentLightboxIndex = index;
  updateLightboxContent();
  document.getElementById('lightbox').classList.add('open');
}

function updateLightboxContent() {
  const item = activeGalleryItems[currentLightboxIndex];
  if (!item) return;

  document.getElementById('lightboxCat').textContent = item.category;
  document.getElementById('lightboxTitle').textContent = item.title;
  document.getElementById('lightboxDesc').textContent = item.description;
  document.getElementById('lightboxMedia').innerHTML = `
    <div style="position:relative;width:100%;min-height:280px;display:flex;flex-direction:column;align-items:center;justify-content:center;">
      <img
        src="${item.imagePath}"
        alt="${item.title} at Sanskruti Banquet"
        style="max-height:420px;width:100%;object-fit:contain;border-radius:8px;position:relative;z-index:2;"
        onerror="this.style.display='none'"
      />
      <span class="photo-placeholder__badge">${item.category} &middot; Owner Photo Required</span>
      <h3 class="photo-placeholder__title">${item.title}</h3>
      <p class="photo-placeholder__note">${item.ownerPhotoNeeded}</p>
    </div>
  `;
}

/* --------------------------------------------------------------------------
   Events & Facilities
   -------------------------------------------------------------------------- */
function initEvents() {
  const grid = document.getElementById('eventsGrid');
  grid.innerHTML = VENUE_DATA.events
    .map(
      (ev) => `
      <article class="event-card reveal">
        <div class="event-card__icon">${ev.code}</div>
        <h3>${ev.title}</h3>
        <p>${ev.description}</p>
      </article>
    `
    )
    .join('');
}

function initFacilities() {
  const grid = document.getElementById('facilitiesGrid');
  grid.innerHTML = VENUE_DATA.facilities
    .map(
      (fac) => `
      <article class="facility-card reveal">
        <span class="facility-card__status">${fac.status}</span>
        <h3>${fac.name}</h3>
        <p>${fac.description}</p>
      </article>
    `
    )
    .join('');
}

/* --------------------------------------------------------------------------
   Food Menu Tabs
   -------------------------------------------------------------------------- */
function initMenu() {
  const tabsEl = document.getElementById('menuTabs');
  const categories = Object.keys(VENUE_DATA.menu);

  tabsEl.innerHTML = categories
    .map(
      (cat, idx) =>
        `<button class="menu-tab ${idx === 0 ? 'active' : ''}" data-category="${cat}" type="button">${cat}</button>`
    )
    .join('');

  tabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.menu-tab');
    if (!btn) return;
    tabsEl.querySelectorAll('.menu-tab').forEach((t) => t.classList.remove('active'));
    btn.classList.add('active');
    renderMenuCategory(btn.dataset.category);
  });

  renderMenuCategory(categories[0]);
}

function renderMenuCategory(category) {
  const grid = document.getElementById('menuGrid');
  const items = VENUE_DATA.menu[category] || [];
  grid.innerHTML = items
    .map(
      (item) => `
      <article class="menu-item">
        <div>
          <h4>${item.name}</h4>
          <p>${item.desc}</p>
        </div>
        <span class="menu-item__tag">${item.tag}</span>
      </article>
    `
    )
    .join('');
}

/* --------------------------------------------------------------------------
   Packages & Quick Selection
   -------------------------------------------------------------------------- */
function initPackages() {
  const grid = document.getElementById('packagesGrid');
  grid.innerHTML = VENUE_DATA.packages
    .map(
      (pkg) => `
      <article class="package-card ${pkg.featured ? 'package-card--featured' : ''} reveal">
        ${pkg.featured ? '<span class="package-card__badge">Most Requested</span>' : ''}
        <h3 class="package-card__name">${pkg.name}</h3>
        <div class="package-card__price">${pkg.pricePerPlate}</div>
        <div class="package-card__guests">Ideal for ${pkg.guests}</div>
        <ul class="package-card__list">
          ${pkg.inclusions.map((inc) => `<li>${inc}</li>`).join('')}
        </ul>
        <button class="btn ${pkg.featured ? 'btn--gold' : 'btn--outline'} select-package-btn" data-package="${pkg.name}" type="button">
          Request Customized Quotation
        </button>
      </article>
    `
    )
    .join('');

  grid.querySelectorAll('.select-package-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const select = document.getElementById('bookPackage');
      select.value = btn.dataset.package;
      document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
      select.focus();
    });
  });
}

/* --------------------------------------------------------------------------
   Forms: Validation & Honest Pending-Check Feedback
   -------------------------------------------------------------------------- */
function initForms() {
  const bookingForm = document.getElementById('bookingForm');
  const appointmentForm = document.getElementById('appointmentForm');

  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormErrors(bookingForm);

    const data = {
      name: document.getElementById('bookName').value.trim(),
      phone: document.getElementById('bookPhone').value.trim(),
      email: document.getElementById('bookEmail').value.trim(),
      eventType: document.getElementById('bookEvent').value,
      date: document.getElementById('bookDate').value,
      guests: Number(document.getElementById('bookGuests').value),
      pkg: document.getElementById('bookPackage').value,
      notes: document.getElementById('bookNotes').value.trim()
    };

    let valid = true;
    if (data.name.length < 2) {
      setFieldError('bookName', 'Please enter your full name.');
      valid = false;
    }
    if (!isValidIndianMobile(data.phone)) {
      setFieldError('bookPhone', 'Enter a valid 10-digit mobile number.');
      valid = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      setFieldError('bookEmail', 'Enter a valid email address.');
      valid = false;
    }
    if (!data.eventType) {
      setFieldError('bookEvent', 'Please select an event type.');
      valid = false;
    }
    if (!isFutureOrToday(data.date)) {
      setFieldError('bookDate', 'Please select an upcoming date.');
      valid = false;
    }
    if (!data.guests || data.guests < 20) {
      setFieldError('bookGuests', 'Minimum guest count is 20.');
      valid = false;
    }
    if (!data.pkg) {
      setFieldError('bookPackage', 'Please select a package or quotation option.');
      valid = false;
    }

    const status = document.getElementById('bookingStatus');
    if (!valid) {
      showStatus(status, 'Please correct the highlighted fields before submitting.', 'error');
      return;
    }

    const waText = encodeURIComponent(
      `Hello Sanskruti Banquet, I have submitted a booking enquiry:\nName: ${data.name}\nPhone: ${data.phone}\nEvent: ${data.eventType}\nDate: ${data.date}\nGuests: ${data.guests}\nPackage: ${data.pkg}`
    );

    showStatus(
      status,
      `<strong>Enquiry Recorded (Pending Availability Check):</strong> Thank you, ${escapeHtml(
        data.name
      )}. Your ${escapeHtml(data.eventType)} enquiry for <strong>${escapeHtml(
        data.date
      )}</strong> (${data.guests} guests) is not yet confirmed. Our team will verify hall availability and contact you at ${escapeHtml(
        data.phone
      )}. <br><br><a href="${VENUE_DATA.business.whatsappHref}?text=${waText}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:600;">Send this enquiry directly via WhatsApp &rarr;</a>`,
      'pending'
    );
    bookingForm.reset();
  });

  appointmentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFormErrors(appointmentForm);

    const data = {
      name: document.getElementById('visitName').value.trim(),
      phone: document.getElementById('visitPhone').value.trim(),
      date: document.getElementById('visitDate').value,
      time: document.getElementById('visitTime').value,
      visitors: Number(document.getElementById('visitCount').value),
      message: document.getElementById('visitMessage').value.trim()
    };

    let valid = true;
    if (data.name.length < 2) {
      setFieldError('visitName', 'Please enter your name.');
      valid = false;
    }
    if (!isValidIndianMobile(data.phone)) {
      setFieldError('visitPhone', 'Enter a valid 10-digit mobile number.');
      valid = false;
    }
    if (!isFutureOrToday(data.date)) {
      setFieldError('visitDate', 'Please choose an upcoming date.');
      valid = false;
    }
    if (!data.time) {
      setFieldError('visitTime', 'Please choose a preferred time.');
      valid = false;
    }
    if (!data.visitors || data.visitors < 1) {
      setFieldError('visitCount', 'Enter at least 1 visitor.');
      valid = false;
    }

    const status = document.getElementById('appointmentStatus');
    if (!valid) {
      showStatus(status, 'Please check the highlighted visit details.', 'error');
      return;
    }

    showStatus(
      status,
      `<strong>Visit Request Noted (Awaiting Confirmation):</strong> Thank you, ${escapeHtml(
        data.name
      )}. Your request to visit Sanskruti Banquet on <strong>${escapeHtml(
        data.date
      )} at ${escapeHtml(data.time)}</strong> (${data.visitors} visitor${
        data.visitors > 1 ? 's' : ''
      }) has been recorded. Please await confirmation from +91 98200 38072.`,
      'pending'
    );
    appointmentForm.reset();
  });
}

function isValidIndianMobile(raw) {
  const digits = raw.replace(/\D/g, '');
  return /^(\+?91)?[6-9]\d{9}$/.test(digits);
}

function isFutureOrToday(dateStr) {
  if (!dateStr) return false;
  const today = new Date().toISOString().split('T')[0];
  return dateStr >= today;
}

function setFieldError(id, message) {
  const el = document.querySelector(`[data-error-for="${id}"]`);
  if (el) el.textContent = message;
}

function clearFormErrors(form) {
  form.querySelectorAll('.field-error').forEach((el) => {
    el.textContent = '';
  });
}

function showStatus(el, html, type) {
  el.innerHTML = html;
  el.className = `form-status visible form-status--${type}`;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* --------------------------------------------------------------------------
   Scroll Reveal & Date Initialization
   -------------------------------------------------------------------------- */
function initRevealAnimations() {
  const reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('in-view'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  reveals.forEach((el) => observer.observe(el));
}

function setYearAndMinDates() {
  document.getElementById('currentYear').textContent = new Date().getFullYear();
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('bookDate').setAttribute('min', today);
  document.getElementById('visitDate').setAttribute('min', today);
}
