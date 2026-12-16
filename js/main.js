/* ==========================================================================
   Sanskruti Banquet — Interactive Frontend Controller (Phase 2 Full-Stack)
   Connects to Spring Boot REST API (/api/v1) with automatic static fallback.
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
  hydrateFromBackend();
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
   Hydrate Live Catalog Data from Spring Boot Backend (with Fallback)
   -------------------------------------------------------------------------- */
let liveGallerySource = [...VENUE_DATA.gallery];
let liveMenuSource = { ...VENUE_DATA.menu };
let livePackagesSource = [...VENUE_DATA.packages];

async function hydrateFromBackend() {
  if (typeof BanquetAPI === 'undefined') return;

  const [galleryResult, menuResult, packagesResult] = await Promise.allSettled([
    BanquetAPI.getGallery(),
    BanquetAPI.getMenu(),
    BanquetAPI.getPackages()
  ]);

  if (galleryResult.status === 'fulfilled' && Array.isArray(galleryResult.value) && galleryResult.value.length) {
    liveGallerySource = galleryResult.value.map((g) => ({
      id: g.slug,
      category: g.category,
      imagePath: g.imagePath,
      title: g.title,
      description: g.description,
      ownerPhotoNeeded: `Image path: ${g.imagePath}`
    }));
    renderGalleryControlsAndGrid();
  }

  if (menuResult.status === 'fulfilled' && Array.isArray(menuResult.value) && menuResult.value.length) {
    const mappedMenu = {};
    menuResult.value.forEach((cat) => {
      mappedMenu[cat.name] = (cat.items || []).map((item) => ({
        name: item.name,
        desc: item.description,
        tag: item.tag || 'Chef Special'
      }));
    });
    if (Object.keys(mappedMenu).length) {
      liveMenuSource = mappedMenu;
      renderMenuTabsAndItems();
    }
  }

  if (packagesResult.status === 'fulfilled' && Array.isArray(packagesResult.value) && packagesResult.value.length) {
    livePackagesSource = packagesResult.value.map((pkg) => ({
      id: pkg.id,
      name: pkg.name,
      pricePerPlate: pkg.pricePerPlateLabel,
      guests: pkg.guestsRange,
      featured: pkg.featured,
      inclusions: pkg.inclusions || []
    }));
    renderPackagesAndSelect();
  }
}

/* --------------------------------------------------------------------------
   Venue Gallery & Lightbox
   -------------------------------------------------------------------------- */
let activeGalleryItems = [...liveGallerySource];
let currentLightboxIndex = 0;

function initGallery() {
  renderGalleryControlsAndGrid();
  initLightboxEvents();
}

function renderGalleryControlsAndGrid() {
  const filterBar = document.getElementById('galleryFilters');
  const categories = ['All', ...new Set(liveGallerySource.map((item) => item.category))];
  activeGalleryItems = [...liveGallerySource];

  filterBar.innerHTML = categories
    .map(
      (cat, idx) =>
        `<button class="filter-btn ${idx === 0 ? 'active' : ''}" data-category="${escapeHtml(cat)}" type="button">${escapeHtml(cat)}</button>`
    )
    .join('');

  filterBar.onclick = (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;

    filterBar.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    const selected = btn.dataset.category;
    activeGalleryItems =
      selected === 'All'
        ? [...liveGallerySource]
        : liveGallerySource.filter((item) => item.category === selected);

    renderGalleryGrid();
  };

  renderGalleryGrid();
}

function renderGalleryGrid() {
  const grid = document.getElementById('galleryGrid');
  grid.innerHTML = activeGalleryItems
    .map(
      (item, idx) => `
      <article class="gallery-card" data-index="${idx}" tabindex="0" role="button" aria-label="Open ${escapeHtml(item.title)}">
        <div class="photo-placeholder">
          <img
            src="${escapeHtml(item.imagePath)}"
            alt="${escapeHtml(item.title)} at Sanskruti Banquet"
            class="photo-placeholder__img"
            onerror="this.style.display='none'"
          />
          <span class="photo-placeholder__badge">${escapeHtml(item.category)} &middot; Photo</span>
          <h3 class="photo-placeholder__title">${escapeHtml(item.title)}</h3>
          <p class="photo-placeholder__note">${escapeHtml(item.ownerPhotoNeeded || '')}</p>
        </div>
        <div class="gallery-card__body">
          <span class="gallery-card__cat">${escapeHtml(item.category)}</span>
          <h3 class="gallery-card__title">${escapeHtml(item.title)}</h3>
          <p class="gallery-card__desc">${escapeHtml(item.description)}</p>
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
    if (!activeGalleryItems.length) return;
    currentLightboxIndex =
      (currentLightboxIndex - 1 + activeGalleryItems.length) % activeGalleryItems.length;
    updateLightboxContent();
  });

  nextBtn.addEventListener('click', () => {
    if (!activeGalleryItems.length) return;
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
        src="${escapeHtml(item.imagePath)}"
        alt="${escapeHtml(item.title)} at Sanskruti Banquet"
        style="max-height:420px;width:100%;object-fit:contain;border-radius:8px;position:relative;z-index:2;"
        onerror="this.style.display='none'"
      />
      <span class="photo-placeholder__badge">${escapeHtml(item.category)}</span>
      <h3 class="photo-placeholder__title">${escapeHtml(item.title)}</h3>
      <p class="photo-placeholder__note">${escapeHtml(item.ownerPhotoNeeded || '')}</p>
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
        <div class="event-card__icon">${escapeHtml(ev.code)}</div>
        <h3>${escapeHtml(ev.title)}</h3>
        <p>${escapeHtml(ev.description)}</p>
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
        <span class="facility-card__status">${escapeHtml(fac.status)}</span>
        <h3>${escapeHtml(fac.name)}</h3>
        <p>${escapeHtml(fac.description)}</p>
      </article>
    `
    )
    .join('');
}

/* --------------------------------------------------------------------------
   Food Menu Tabs
   -------------------------------------------------------------------------- */
function initMenu() {
  renderMenuTabsAndItems();
}

function renderMenuTabsAndItems() {
  const tabsEl = document.getElementById('menuTabs');
  const categories = Object.keys(liveMenuSource);
  if (!categories.length) return;

  tabsEl.innerHTML = categories
    .map(
      (cat, idx) =>
        `<button class="menu-tab ${idx === 0 ? 'active' : ''}" data-category="${escapeHtml(cat)}" type="button">${escapeHtml(cat)}</button>`
    )
    .join('');

  tabsEl.onclick = (e) => {
    const btn = e.target.closest('.menu-tab');
    if (!btn) return;
    tabsEl.querySelectorAll('.menu-tab').forEach((t) => t.classList.remove('active'));
    btn.classList.add('active');
    renderMenuCategory(btn.dataset.category);
  };

  renderMenuCategory(categories[0]);
}

function renderMenuCategory(category) {
  const grid = document.getElementById('menuGrid');
  const items = liveMenuSource[category] || [];
  grid.innerHTML = items
    .map(
      (item) => `
      <article class="menu-item">
        <div>
          <h4>${escapeHtml(item.name)}</h4>
          <p>${escapeHtml(item.desc)}</p>
        </div>
        <span class="menu-item__tag">${escapeHtml(item.tag)}</span>
      </article>
    `
    )
    .join('');
}

/* --------------------------------------------------------------------------
   Packages & Quick Selection
   -------------------------------------------------------------------------- */
function initPackages() {
  renderPackagesAndSelect();
}

function renderPackagesAndSelect() {
  const grid = document.getElementById('packagesGrid');
  grid.innerHTML = livePackagesSource
    .map(
      (pkg) => `
      <article class="package-card ${pkg.featured ? 'package-card--featured' : ''} reveal in-view">
        ${pkg.featured ? '<span class="package-card__badge">Most Requested</span>' : ''}
        <h3 class="package-card__name">${escapeHtml(pkg.name)}</h3>
        <div class="package-card__price">${escapeHtml(pkg.pricePerPlate)}</div>
        <div class="package-card__guests">Ideal for ${escapeHtml(pkg.guests)}</div>
        <ul class="package-card__list">
          ${pkg.inclusions.map((inc) => `<li>${escapeHtml(inc)}</li>`).join('')}
        </ul>
        <button class="btn ${pkg.featured ? 'btn--gold' : 'btn--outline'} select-package-btn" data-package="${escapeHtml(pkg.name)}" type="button">
          Request Customized Quotation
        </button>
      </article>
    `
    )
    .join('');

  const select = document.getElementById('bookPackage');
  if (select) {
    const currentValue = select.value;
    select.innerHTML = `
      <option value="">Select a package</option>
      ${livePackagesSource
        .map(
          (pkg) =>
            `<option value="${escapeHtml(pkg.name)}" data-package-id="${pkg.id || ''}">${escapeHtml(pkg.name)} (${escapeHtml(pkg.guests)})</option>`
        )
        .join('')}
      <option value="Custom Quotation">Request Customized Quotation</option>
    `;
    if (currentValue) {
      select.value = currentValue;
    }
  }

  grid.querySelectorAll('.select-package-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (select) {
        select.value = btn.dataset.package;
        document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
        select.focus();
      }
    });
  });
}

/* --------------------------------------------------------------------------
   Forms: Validation & Spring Boot API Submission (with Offline Fallback)
   -------------------------------------------------------------------------- */
function initForms() {
  const bookingForm = document.getElementById('bookingForm');
  const appointmentForm = document.getElementById('appointmentForm');
  const contactForm = document.getElementById('contactForm');
  const bookDateInput = document.getElementById('bookDate');

  if (bookingForm) {
    bookingForm.addEventListener('submit', handleBookingSubmit);
  }
  if (bookDateInput) {
    bookDateInput.addEventListener('change', handleDateAvailabilityCheck);
  }
  if (appointmentForm) {
    appointmentForm.addEventListener('submit', handleAppointmentSubmit);
  }
  if (contactForm) {
    contactForm.addEventListener('submit', handleContactSubmit);
  }
}

async function handleDateAvailabilityCheck(e) {
  const dateStr = e.currentTarget.value;
  const hint = document.getElementById('dateAvailabilityHint');
  if (!hint) return;

  if (!dateStr || typeof BanquetAPI === 'undefined') {
    hint.textContent = '';
    hint.className = 'availability-hint';
    return;
  }

  hint.textContent = 'Checking availability...';
  hint.className = 'availability-hint';

  try {
    const res = await BanquetAPI.checkBookingAvailability(dateStr);
    if (!res) {
      hint.textContent = '';
      return;
    }
    hint.textContent = res.available ? `✓ ${res.message}` : `✕ ${res.message}`;
    hint.className = `availability-hint ${res.available ? 'availability-hint--ok' : 'availability-hint--busy'}`;
  } catch {
    // Offline fallback: stay silent so static preview stays clean
    hint.textContent = '';
    hint.className = 'availability-hint';
  }
}

async function handleBookingSubmit(e) {
  e.preventDefault();
  const bookingForm = e.currentTarget;
  clearFormErrors(bookingForm);

  const packageSelect = document.getElementById('bookPackage');
  const selectedOption = packageSelect.options[packageSelect.selectedIndex];
  const rawPackageId = selectedOption ? selectedOption.dataset.packageId : '';

  const data = {
    customerName: document.getElementById('bookName').value.trim(),
    mobile: document.getElementById('bookPhone').value.trim(),
    email: document.getElementById('bookEmail').value.trim(),
    eventType: document.getElementById('bookEvent').value,
    preferredDate: document.getElementById('bookDate').value,
    guests: Number(document.getElementById('bookGuests').value),
    selectedPackage: packageSelect.value,
    packageId: rawPackageId ? Number(rawPackageId) : null,
    requirements: document.getElementById('bookNotes').value.trim()
  };

  let valid = true;
  if (data.customerName.length < 2) {
    setFieldError('bookName', 'Please enter your full name.');
    valid = false;
  }
  if (!isValidIndianMobile(data.mobile)) {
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
  if (!isFutureOrToday(data.preferredDate)) {
    setFieldError('bookDate', 'Please select an upcoming date.');
    valid = false;
  }
  if (!data.guests || data.guests < 20) {
    setFieldError('bookGuests', 'Minimum guest count is 20.');
    valid = false;
  }
  if (!data.selectedPackage) {
    setFieldError('bookPackage', 'Please select a package or quotation option.');
    valid = false;
  }

  const status = document.getElementById('bookingStatus');
  if (!valid) {
    showStatus(status, 'Please correct the highlighted fields before submitting.', 'error');
    return;
  }

  const waText = encodeURIComponent(
    `Hello Sanskruti Banquet, I have submitted a booking enquiry:\nName: ${data.customerName}\nPhone: ${data.mobile}\nEvent: ${data.eventType}\nDate: ${data.preferredDate}\nGuests: ${data.guests}\nPackage: ${data.selectedPackage}`
  );

  const submitBtn = bookingForm.querySelector('button[type="submit"]');
  setButtonBusy(submitBtn, true, 'Submitting...');

  try {
    const saved = await BanquetAPI.submitBooking(data);
    const refHtml = saved && saved.referenceCode
      ? ` Reference ID: <strong>${escapeHtml(saved.referenceCode)}</strong>.`
      : '';

    showStatus(
      status,
      `<strong>Enquiry Saved (Pending Availability Check):</strong> Thank you, ${escapeHtml(
        data.customerName
      )}. Your ${escapeHtml(data.eventType)} enquiry for <strong>${escapeHtml(
        data.preferredDate
      )}</strong> (${data.guests} guests) has been stored.${refHtml} Our team will verify hall availability and contact you at ${escapeHtml(
        data.mobile
      )}. <br><br><a href="${VENUE_DATA.business.whatsappHref}?text=${waText}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:600;">Send this enquiry directly via WhatsApp &rarr;</a>`,
      'pending'
    );
    bookingForm.reset();
  } catch (err) {
    if (err.fieldErrors) {
      applyBackendFieldErrors(err.fieldErrors, {
        customerName: 'bookName',
        mobile: 'bookPhone',
        email: 'bookEmail',
        eventType: 'bookEvent',
        preferredDate: 'bookDate',
        guests: 'bookGuests',
        selectedPackage: 'bookPackage',
        requirements: 'bookNotes'
      });
      showStatus(status, escapeHtml(err.message), 'error');
    } else if (err.isNetworkError) {
      showStatus(
        status,
        `<strong>Backend Offline — Send via WhatsApp:</strong> Could not reach the booking server right now. You can submit your ${escapeHtml(
          data.eventType
        )} details for <strong>${escapeHtml(data.preferredDate)}</strong> directly via WhatsApp: <br><br><a href="${VENUE_DATA.business.whatsappHref}?text=${waText}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:600;">Send Enquiry on WhatsApp &rarr;</a>`,
        'pending'
      );
    } else {
      showStatus(status, escapeHtml(err.message || 'Unable to submit booking enquiry.'), 'error');
    }
  } finally {
    setButtonBusy(submitBtn, false);
  }
}

async function handleAppointmentSubmit(e) {
  e.preventDefault();
  const appointmentForm = e.currentTarget;
  clearFormErrors(appointmentForm);

  const rawTime = document.getElementById('visitTime').value;
  const normalizedTime = rawTime && rawTime.length === 5 ? `${rawTime}:00` : rawTime;

  const data = {
    visitorName: document.getElementById('visitName').value.trim(),
    visitorPhone: document.getElementById('visitPhone').value.trim(),
    visitDate: document.getElementById('visitDate').value,
    visitTime: normalizedTime,
    visitors: Number(document.getElementById('visitCount').value),
    message: document.getElementById('visitMessage').value.trim()
  };

  let valid = true;
  if (data.visitorName.length < 2) {
    setFieldError('visitName', 'Please enter your name.');
    valid = false;
  }
  if (!isValidIndianMobile(data.visitorPhone)) {
    setFieldError('visitPhone', 'Enter a valid 10-digit mobile number.');
    valid = false;
  }
  if (!isFutureOrToday(data.visitDate)) {
    setFieldError('visitDate', 'Please choose an upcoming date.');
    valid = false;
  }
  if (!rawTime) {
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

  const submitBtn = appointmentForm.querySelector('button[type="submit"]');
  setButtonBusy(submitBtn, true, 'Scheduling...');

  try {
    const saved = await BanquetAPI.submitAppointment(data);
    const refHtml = saved && saved.referenceCode
      ? ` Reference ID: <strong>${escapeHtml(saved.referenceCode)}</strong>.`
      : '';

    showStatus(
      status,
      `<strong>Visit Request Saved (Awaiting Confirmation):</strong> Thank you, ${escapeHtml(
        data.visitorName
      )}. Your request to visit Sanskruti Banquet on <strong>${escapeHtml(
        data.visitDate
      )} at ${escapeHtml(rawTime)}</strong> (${data.visitors} visitor${
        data.visitors > 1 ? 's' : ''
      }) has been recorded.${refHtml} Please await confirmation from +91 98200 38072.`,
      'pending'
    );
    appointmentForm.reset();
  } catch (err) {
    if (err.fieldErrors) {
      applyBackendFieldErrors(err.fieldErrors, {
        visitorName: 'visitName',
        visitorPhone: 'visitPhone',
        visitDate: 'visitDate',
        visitTime: 'visitTime',
        visitors: 'visitCount',
        message: 'visitMessage'
      });
      showStatus(status, escapeHtml(err.message), 'error');
    } else if (err.isNetworkError) {
      showStatus(
        status,
        `<strong>Backend Offline:</strong> Could not connect to the server. Please call <a href="tel:+919820038072" style="text-decoration:underline;font-weight:600;">+91 98200 38072</a> to confirm your visit slot.`,
        'error'
      );
    } else {
      showStatus(status, escapeHtml(err.message || 'Unable to schedule visit.'), 'error');
    }
  } finally {
    setButtonBusy(submitBtn, false);
  }
}

async function handleContactSubmit(e) {
  e.preventDefault();
  const contactForm = e.currentTarget;
  clearFormErrors(contactForm);

  const data = {
    name: document.getElementById('contactName').value.trim(),
    phone: document.getElementById('contactPhone').value.trim(),
    email: document.getElementById('contactEmail').value.trim() || null,
    subject: document.getElementById('contactSubject').value.trim(),
    message: document.getElementById('contactMessage').value.trim()
  };

  let valid = true;
  if (data.name.length < 2) {
    setFieldError('contactName', 'Please enter your name.');
    valid = false;
  }
  if (!isValidIndianMobile(data.phone)) {
    setFieldError('contactPhone', 'Enter a valid 10-digit mobile number.');
    valid = false;
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    setFieldError('contactEmail', 'Enter a valid email address.');
    valid = false;
  }
  if (data.subject.length < 2) {
    setFieldError('contactSubject', 'Please enter a subject.');
    valid = false;
  }
  if (data.message.length < 5) {
    setFieldError('contactMessage', 'Please write a short message (at least 5 characters).');
    valid = false;
  }

  const status = document.getElementById('contactStatus');
  if (!valid) {
    showStatus(status, 'Please correct the highlighted fields.', 'error');
    return;
  }

  const submitBtn = contactForm.querySelector('button[type="submit"]');
  setButtonBusy(submitBtn, true, 'Sending...');

  try {
    await BanquetAPI.submitContact(data);
    showStatus(
      status,
      `<strong>Message Sent:</strong> Thank you, ${escapeHtml(data.name)}. Our venue team will reply shortly.`,
      'pending'
    );
    contactForm.reset();
  } catch (err) {
    if (err.fieldErrors) {
      applyBackendFieldErrors(err.fieldErrors, {
        name: 'contactName',
        phone: 'contactPhone',
        email: 'contactEmail',
        subject: 'contactSubject',
        message: 'contactMessage'
      });
      showStatus(status, escapeHtml(err.message), 'error');
    } else {
      showStatus(status, escapeHtml(err.message || 'Unable to send message right now.'), 'error');
    }
  } finally {
    setButtonBusy(submitBtn, false);
  }
}

function applyBackendFieldErrors(fieldErrors, fieldMap) {
  Object.entries(fieldErrors).forEach(([backendField, message]) => {
    const inputId = fieldMap[backendField];
    if (inputId) {
      setFieldError(inputId, message);
    }
  });
}

function setButtonBusy(btn, busy, label) {
  if (!btn) return;
  if (busy) {
    btn.dataset.originalLabel = btn.textContent;
    btn.textContent = label;
    btn.disabled = true;
  } else {
    btn.textContent = btn.dataset.originalLabel || btn.textContent;
    btn.disabled = false;
  }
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
  div.textContent = str ?? '';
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
