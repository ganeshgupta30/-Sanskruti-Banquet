/* ==========================================================================
   Sanskruti Banquet — Admin Dashboard Controller
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initAuthGate();
  initTabs();
  initCrudForms();
  initFilterControls();
});

function initAuthGate() {
  const loginForm = document.getElementById('adminLoginForm');
  const logoutBtn = document.getElementById('logoutBtn');

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    const statusEl = document.getElementById('loginStatus');

    if (!username || !password) {
      showLoginStatus('Please enter both username and password.', 'error');
      return;
    }

    const submitBtn = loginForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Signing in...';

    try {
      const result = await BanquetAPI.login({ username, password });
      BanquetAPI.setToken(result.accessToken);
      statusEl.className = 'form-status';
      loginForm.reset();
      await enterDashboard();
    } catch (err) {
      showLoginStatus(err.message || 'Sign-in failed.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Sign In to Dashboard';
    }
  });

  logoutBtn.addEventListener('click', () => {
    BanquetAPI.setToken(null);
    showLoginScreen();
  });

  if (BanquetAPI.getToken()) {
    enterDashboard();
  } else {
    showLoginScreen();
  }
}

async function enterDashboard() {
  try {
    const profile = await BanquetAPI.getAdminProfile();
    document.getElementById('loginView').hidden = true;
    document.getElementById('dashboardView').hidden = false;
    document.getElementById('logoutBtn').hidden = false;

    const pill = document.getElementById('adminUserLabel');
    pill.textContent = `${profile.fullName} (${profile.username})`;
    pill.hidden = false;

    await loadAllSections();
  } catch (err) {
    BanquetAPI.setToken(null);
    showLoginScreen();
    if (!err.isNetworkError) {
      showLoginStatus('Session expired. Please sign in again.', 'error');
    } else {
      showLoginStatus(err.message, 'error');
    }
  }
}

function showLoginScreen() {
  document.getElementById('loginView').hidden = false;
  document.getElementById('dashboardView').hidden = true;
  document.getElementById('logoutBtn').hidden = true;
  document.getElementById('adminUserLabel').hidden = true;
}

function showLoginStatus(message, type) {
  const el = document.getElementById('loginStatus');
  el.textContent = message;
  el.className = `form-status visible form-status--${type}`;
}

function showToast(message, isError = false) {
  const toast = document.getElementById('adminToast');
  toast.textContent = message;
  toast.className = isError ? 'admin-toast admin-toast--error' : 'admin-toast';
  toast.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => {
    toast.hidden = true;
  }, 4000);
}

function initTabs() {
  const tabsBar = document.getElementById('adminTabs');
  tabsBar.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    const tab = btn.dataset.tab;

    tabsBar.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    document.querySelectorAll('.admin-panel').forEach((panel) => {
      panel.hidden = panel.dataset.panel !== tab;
    });
  });
}

function initFilterControls() {
  document.getElementById('bookingStatusFilter').addEventListener('change', loadBookings);
  document.getElementById('refreshBookingsBtn').addEventListener('click', loadBookings);
  document.getElementById('appointmentStatusFilter').addEventListener('change', loadAppointments);
  document.getElementById('refreshAppointmentsBtn').addEventListener('click', loadAppointments);
  document.getElementById('contactStatusFilter').addEventListener('change', loadContacts);
  document.getElementById('refreshContactsBtn').addEventListener('click', loadContacts);
}

async function loadAllSections() {
  await Promise.all([
    loadBookings(),
    loadAppointments(),
    loadContacts(),
    loadMenuAdmin(),
    loadPackagesAdmin(),
    loadGalleryAdmin()
  ]);
}

function handleAuthError(err) {
  if (err && err.status === 401) {
    BanquetAPI.setToken(null);
    showLoginScreen();
    showLoginStatus('Your session expired. Please sign in again.', 'error');
    return true;
  }
  showToast((err && err.message) || 'Action failed.', true);
  return false;
}

/* --------------------------------------------------------------------------
   1. Bookings
   -------------------------------------------------------------------------- */
async function loadBookings() {
  const status = document.getElementById('bookingStatusFilter').value;
  try {
    const pageData = await BanquetAPI.getBookings(status);
    const items = pageData ? pageData.items : [];
    if (!status) {
      const pendingCount = items.filter((b) => b.status === 'PENDING').length;
      document.getElementById('statBookings').textContent = pendingCount;
    }
    renderBookings(items);
  } catch (err) {
    handleAuthError(err);
  }
}

function renderBookings(items) {
  const container = document.getElementById('bookingsList');
  if (!items.length) {
    container.innerHTML = '<div class="empty-state">No booking enquiries found.</div>';
    return;
  }

  container.innerHTML = items
    .map(
      (b) => `
      <article class="record-card" data-id="${b.id}">
        <div class="record-card__top">
          <div>
            <strong>${esc(b.customerName)}</strong>
            <span style="color: var(--color-brown-muted); font-size: 0.85rem;"> &middot; ${esc(b.referenceCode)}</span>
            <div class="record-card__meta" style="margin-top: 0.3rem;">
              <span>Event: <strong>${esc(b.eventType)}</strong></span>
              <span>Date: <strong>${esc(b.preferredDate)}</strong></span>
              <span>Guests: <strong>${b.guests}</strong></span>
              <span>Package: <strong>${esc(b.selectedPackage)}</strong></span>
            </div>
            <div class="record-card__meta" style="margin-top: 0.2rem;">
              <span>Phone: ${esc(b.mobile)}</span>
              <span>Email: ${esc(b.email)}</span>
            </div>
            ${b.requirements ? `<p style="font-size: 0.86rem; margin-top: 0.35rem; color: var(--color-brown-mid);">Notes: ${esc(b.requirements)}</p>` : ''}
          </div>
          <span class="status-badge status-badge--${esc(b.status)}">${esc(b.status)}</span>
        </div>
        <div class="record-card__actions">
          <input type="text" class="booking-notes-input" placeholder="Admin notes (e.g. Advance confirmed)" value="${esc(b.adminNotes || '')}" />
          <button type="button" class="btn btn--gold admin-btn-sm" onclick="updateBookingStatus(${b.id}, 'CONFIRMED', this)">Confirm</button>
          <button type="button" class="btn btn--outline admin-btn-sm" onclick="updateBookingStatus(${b.id}, 'COMPLETED', this)">Complete</button>
          <button type="button" class="btn btn--outline admin-btn-sm" onclick="updateBookingStatus(${b.id}, 'CANCELLED', this)">Cancel</button>
          <button type="button" class="btn btn--danger admin-btn-sm" onclick="removeBooking(${b.id})">Delete</button>
        </div>
      </article>
    `
    )
    .join('');
}

window.updateBookingStatus = async (id, status, btn) => {
  const card = btn.closest('.record-card');
  const notes = card.querySelector('.booking-notes-input').value.trim();
  try {
    await BanquetAPI.updateBookingStatus(id, { status, adminNotes: notes || null });
    showToast(`Booking #${id} marked as ${status}.`);
    await loadBookings();
  } catch (err) {
    handleAuthError(err);
  }
};

window.removeBooking = async (id) => {
  if (!confirm('Delete this booking enquiry permanently?')) return;
  try {
    await BanquetAPI.deleteBooking(id);
    showToast('Booking enquiry deleted.');
    await loadBookings();
  } catch (err) {
    handleAuthError(err);
  }
};

/* --------------------------------------------------------------------------
   2. Appointments
   -------------------------------------------------------------------------- */
async function loadAppointments() {
  const status = document.getElementById('appointmentStatusFilter').value;
  try {
    const pageData = await BanquetAPI.getAppointments(status);
    const items = pageData ? pageData.items : [];
    if (!status) {
      document.getElementById('statAppointments').textContent = items.filter((a) => a.status === 'PENDING').length;
    }
    renderAppointments(items);
  } catch (err) {
    handleAuthError(err);
  }
}

function renderAppointments(items) {
  const container = document.getElementById('appointmentsList');
  if (!items.length) {
    container.innerHTML = '<div class="empty-state">No visit appointments found.</div>';
    return;
  }

  container.innerHTML = items
    .map(
      (a) => `
      <article class="record-card" data-id="${a.id}">
        <div class="record-card__top">
          <div>
            <strong>${esc(a.visitorName)}</strong>
            <span style="color: var(--color-brown-muted); font-size: 0.85rem;"> &middot; ${esc(a.referenceCode)}</span>
            <div class="record-card__meta" style="margin-top: 0.3rem;">
              <span>Date: <strong>${esc(a.visitDate)}</strong></span>
              <span>Time: <strong>${esc(a.visitTime)}</strong></span>
              <span>Visitors: <strong>${a.visitors}</strong></span>
              <span>Phone: ${esc(a.visitorPhone)}</span>
            </div>
            ${a.message ? `<p style="font-size: 0.86rem; margin-top: 0.35rem;">Message: ${esc(a.message)}</p>` : ''}
          </div>
          <span class="status-badge status-badge--${esc(a.status)}">${esc(a.status)}</span>
        </div>
        <div class="record-card__actions">
          <input type="text" class="visit-notes-input" placeholder="Coordinator notes" value="${esc(a.adminNotes || '')}" />
          <button type="button" class="btn btn--gold admin-btn-sm" onclick="updateAppointmentStatus(${a.id}, 'CONFIRMED', this)">Confirm</button>
          <button type="button" class="btn btn--outline admin-btn-sm" onclick="updateAppointmentStatus(${a.id}, 'COMPLETED', this)">Completed</button>
          <button type="button" class="btn btn--outline admin-btn-sm" onclick="updateAppointmentStatus(${a.id}, 'CANCELLED', this)">Cancel</button>
          <button type="button" class="btn btn--danger admin-btn-sm" onclick="removeAppointment(${a.id})">Delete</button>
        </div>
      </article>
    `
    )
    .join('');
}

window.updateAppointmentStatus = async (id, status, btn) => {
  const card = btn.closest('.record-card');
  const notes = card.querySelector('.visit-notes-input').value.trim();
  try {
    await BanquetAPI.updateAppointmentStatus(id, { status, adminNotes: notes || null });
    showToast(`Visit #${id} marked as ${status}.`);
    await loadAppointments();
  } catch (err) {
    handleAuthError(err);
  }
};

window.removeAppointment = async (id) => {
  if (!confirm('Delete this appointment permanently?')) return;
  try {
    await BanquetAPI.deleteAppointment(id);
    showToast('Appointment deleted.');
    await loadAppointments();
  } catch (err) {
    handleAuthError(err);
  }
};

/* --------------------------------------------------------------------------
   3. Contacts
   -------------------------------------------------------------------------- */
async function loadContacts() {
  const status = document.getElementById('contactStatusFilter').value;
  try {
    const pageData = await BanquetAPI.getContacts(status);
    const items = pageData ? pageData.items : [];
    if (!status) {
      document.getElementById('statContacts').textContent = items.filter((c) => c.status === 'NEW').length;
    }
    renderContacts(items);
  } catch (err) {
    handleAuthError(err);
  }
}

function renderContacts(items) {
  const container = document.getElementById('contactsList');
  if (!items.length) {
    container.innerHTML = '<div class="empty-state">No contact messages found.</div>';
    return;
  }

  container.innerHTML = items
    .map(
      (c) => `
      <article class="record-card">
        <div class="record-card__top">
          <div>
            <strong>${esc(c.name)}</strong> &mdash; <span>${esc(c.subject)}</span>
            <div class="record-card__meta" style="margin-top: 0.3rem;">
              <span>Phone: ${esc(c.phone)}</span>
              ${c.email ? `<span>Email: ${esc(c.email)}</span>` : ''}
            </div>
            <p style="font-size: 0.88rem; margin-top: 0.4rem;">${esc(c.message)}</p>
          </div>
          <span class="status-badge status-badge--${esc(c.status)}">${esc(c.status)}</span>
        </div>
        <div class="record-card__actions">
          <input type="text" class="contact-notes-input" placeholder="Response notes" value="${esc(c.adminNotes || '')}" />
          <button type="button" class="btn btn--outline admin-btn-sm" onclick="updateContactStatus(${c.id}, 'IN_PROGRESS', this)">In Progress</button>
          <button type="button" class="btn btn--gold admin-btn-sm" onclick="updateContactStatus(${c.id}, 'RESOLVED', this)">Resolve</button>
          <button type="button" class="btn btn--danger admin-btn-sm" onclick="removeContact(${c.id})">Delete</button>
        </div>
      </article>
    `
    )
    .join('');
}

window.updateContactStatus = async (id, status, btn) => {
  const card = btn.closest('.record-card');
  const notes = card.querySelector('.contact-notes-input').value.trim();
  try {
    await BanquetAPI.updateContact(id, { status, adminNotes: notes || null });
    showToast(`Enquiry #${id} updated to ${status}.`);
    await loadContacts();
  } catch (err) {
    handleAuthError(err);
  }
};

window.removeContact = async (id) => {
  if (!confirm('Delete this contact enquiry?')) return;
  try {
    await BanquetAPI.deleteContact(id);
    showToast('Contact enquiry deleted.');
    await loadContacts();
  } catch (err) {
    handleAuthError(err);
  }
};

/* --------------------------------------------------------------------------
   4. Food Menu, 5. Packages & 6. Gallery
   -------------------------------------------------------------------------- */
function initCrudForms() {
  document.getElementById('categoryCreateForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await BanquetAPI.createMenuCategory({
        name: document.getElementById('catName').value.trim(),
        displayOrder: Number(document.getElementById('catOrder').value || 0),
        active: true
      });
      e.currentTarget.reset();
      showToast('Menu category created.');
      await loadMenuAdmin();
    } catch (err) {
      handleAuthError(err);
    }
  });

  document.getElementById('menuItemCreateForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await BanquetAPI.createMenuItem({
        categoryId: Number(document.getElementById('itemCategory').value),
        name: document.getElementById('itemName').value.trim(),
        description: document.getElementById('itemDesc').value.trim(),
        tag: document.getElementById('itemTag').value.trim() || 'Chef Special',
        vegetarian: true,
        available: true
      });
      e.currentTarget.reset();
      showToast('Menu item added.');
      await loadMenuAdmin();
    } catch (err) {
      handleAuthError(err);
    }
  });

  document.getElementById('packageCreateForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const inclusions = document
      .getElementById('pkgInclusions')
      .value.split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    try {
      await BanquetAPI.createPackage({
        name: document.getElementById('pkgName').value.trim(),
        pricePerPlateLabel: document.getElementById('pkgPriceLabel').value.trim(),
        guestsRange: document.getElementById('pkgGuests').value.trim(),
        displayOrder: Number(document.getElementById('pkgOrder').value || 0),
        featured: document.getElementById('pkgFeatured').checked,
        active: true,
        inclusions
      });
      e.currentTarget.reset();
      showToast('Package created.');
      await loadPackagesAdmin();
    } catch (err) {
      handleAuthError(err);
    }
  });

  document.getElementById('galleryCreateForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await BanquetAPI.createGalleryItem({
        slug: document.getElementById('galSlug').value.trim(),
        category: document.getElementById('galCategory').value.trim(),
        title: document.getElementById('galTitle').value.trim(),
        imagePath: document.getElementById('galImagePath').value.trim(),
        description: document.getElementById('galDescription').value.trim(),
        displayOrder: 10,
        active: true
      });
      e.currentTarget.reset();
      showToast('Gallery item created.');
      await loadGalleryAdmin();
    } catch (err) {
      handleAuthError(err);
    }
  });
}

let adminMenuCategoriesCache = [];
let adminPackagesCache = [];
let adminGalleryCache = [];

async function loadMenuAdmin() {
  try {
    const categories = await BanquetAPI.getAdminMenuCategories();
    adminMenuCategoriesCache = categories;
    const totalItems = categories.reduce((sum, cat) => sum + (cat.items ? cat.items.length : 0), 0);
    document.getElementById('statMenu').textContent = totalItems;

    const select = document.getElementById('itemCategory');
    select.innerHTML = categories
      .map((cat) => `<option value="${cat.id}">${esc(cat.name)}</option>`)
      .join('');

    const container = document.getElementById('menuAdminList');
    if (!categories.length) {
      container.innerHTML = '<div class="empty-state">No menu categories yet.</div>';
      return;
    }

    container.innerHTML = categories
      .map(
        (cat) => `
        <div class="record-card" style="margin-bottom: 1rem;">
          <div class="record-card__top">
            <div>
              <strong>${esc(cat.name)}</strong>
              <span style="font-size: 0.82rem; color: var(--color-brown-muted);"> (${(cat.items || []).length} items)</span>
            </div>
            <button type="button" class="btn btn--danger admin-btn-sm" onclick="removeMenuCategory(${cat.id})">Delete Category</button>
          </div>
          <div style="display: grid; gap: 0.5rem;">
            ${(cat.items || [])
              .map(
                (item) => `
              <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; flex-wrap:wrap; padding:0.55rem 0.75rem; background:var(--color-cream); border-radius:6px;">
                <div>
                  <strong>${esc(item.name)}</strong> <span class="menu-item__tag">${esc(item.tag)}</span>
                  <span class="status-badge ${item.available ? 'status-badge--CONFIRMED' : 'status-badge--CANCELLED'}" style="margin-left:0.35rem;">${item.available ? 'Available' : 'Hidden'}</span>
                  <div style="font-size:0.84rem; color:var(--color-brown-muted);">${esc(item.description)}</div>
                </div>
                <div style="display:flex; gap:0.45rem;">
                  <button type="button" class="btn btn--outline admin-btn-sm" onclick="toggleMenuItemAvailability(${cat.id}, ${item.id})">${item.available ? 'Hide' : 'Show'}</button>
                  <button type="button" class="btn btn--danger admin-btn-sm" onclick="removeMenuItem(${item.id})">Remove</button>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `
      )
      .join('');
  } catch (err) {
    handleAuthError(err);
  }
}

window.toggleMenuItemAvailability = async (categoryId, itemId) => {
  const cat = adminMenuCategoriesCache.find((c) => c.id === categoryId);
  const item = cat && (cat.items || []).find((i) => i.id === itemId);
  if (!item) return;

  try {
    await BanquetAPI.updateMenuItem(item.id, {
      categoryId,
      name: item.name,
      description: item.description,
      tag: item.tag,
      vegetarian: item.vegetarian,
      available: !item.available
    });
    showToast(`"${item.name}" is now ${!item.available ? 'available' : 'hidden'}.`);
    await loadMenuAdmin();
  } catch (err) {
    handleAuthError(err);
  }
};

window.removeMenuCategory = async (id) => {
  if (!confirm('Delete this category and all its menu items?')) return;
  try {
    await BanquetAPI.deleteMenuCategory(id);
    showToast('Category deleted.');
    await loadMenuAdmin();
  } catch (err) {
    handleAuthError(err);
  }
};

window.removeMenuItem = async (id) => {
  try {
    await BanquetAPI.deleteMenuItem(id);
    showToast('Menu item deleted.');
    await loadMenuAdmin();
  } catch (err) {
    handleAuthError(err);
  }
};

async function loadPackagesAdmin() {
  try {
    const packages = await BanquetAPI.getAdminPackages();
    adminPackagesCache = packages;
    document.getElementById('statPackages').textContent = packages.length;
    const container = document.getElementById('packagesAdminList');

    if (!packages.length) {
      container.innerHTML = '<div class="empty-state">No packages configured.</div>';
      return;
    }

    container.innerHTML = packages
      .map(
        (pkg) => `
        <article class="record-card">
          <div class="record-card__top">
            <div>
              <strong>${esc(pkg.name)}</strong>
              <div style="font-size: 0.85rem; color: var(--color-gold-dark);">${esc(pkg.pricePerPlateLabel)}</div>
              <div style="font-size: 0.82rem; color: var(--color-brown-muted);">${esc(pkg.guestsRange)}</div>
            </div>
            ${pkg.featured ? '<span class="status-badge status-badge--CONFIRMED">Featured</span>' : ''}
          </div>
          <ul style="font-size: 0.84rem; color: var(--color-brown-mid); display:grid; gap:0.25rem;">
            ${(pkg.inclusions || []).map((inc) => `<li>&bull; ${esc(inc)}</li>`).join('')}
          </ul>
          <div class="record-card__actions">
            <button type="button" class="btn btn--outline admin-btn-sm" onclick="togglePackageFeatured(${pkg.id})">${pkg.featured ? 'Unfeature' : 'Make Featured'}</button>
            <button type="button" class="btn btn--outline admin-btn-sm" onclick="editPackagePriceLabel(${pkg.id})">Edit Price Label</button>
            <button type="button" class="btn btn--danger admin-btn-sm" onclick="removePackage(${pkg.id})">Delete</button>
          </div>
        </article>
      `
      )
      .join('');
  } catch (err) {
    handleAuthError(err);
  }
}

window.togglePackageFeatured = async (id) => {
  const pkg = adminPackagesCache.find((p) => p.id === id);
  if (!pkg) return;

  try {
    await BanquetAPI.updatePackage(pkg.id, {
      name: pkg.name,
      pricePerPlateLabel: pkg.pricePerPlateLabel,
      basePricePerPlate: pkg.basePricePerPlate,
      guestsRange: pkg.guestsRange,
      featured: !pkg.featured,
      active: pkg.active,
      displayOrder: pkg.displayOrder,
      inclusions: pkg.inclusions
    });
    showToast(`Package "${pkg.name}" updated.`);
    await loadPackagesAdmin();
  } catch (err) {
    handleAuthError(err);
  }
};

window.editPackagePriceLabel = async (id) => {
  const pkg = adminPackagesCache.find((p) => p.id === id);
  if (!pkg) return;

  const updatedLabel = prompt(`Update price label for "${pkg.name}":`, pkg.pricePerPlateLabel);
  if (!updatedLabel || !updatedLabel.trim()) return;

  try {
    await BanquetAPI.updatePackage(pkg.id, {
      name: pkg.name,
      pricePerPlateLabel: updatedLabel.trim(),
      basePricePerPlate: pkg.basePricePerPlate,
      guestsRange: pkg.guestsRange,
      featured: pkg.featured,
      active: pkg.active,
      displayOrder: pkg.displayOrder,
      inclusions: pkg.inclusions
    });
    showToast(`Updated price label for "${pkg.name}".`);
    await loadPackagesAdmin();
  } catch (err) {
    handleAuthError(err);
  }
};

window.removePackage = async (id) => {
  if (!confirm('Delete this package?')) return;
  try {
    await BanquetAPI.deletePackage(id);
    showToast('Package deleted.');
    await loadPackagesAdmin();
  } catch (err) {
    handleAuthError(err);
  }
};

async function loadGalleryAdmin() {
  try {
    const items = await BanquetAPI.getAdminGallery();
    adminGalleryCache = items;
    document.getElementById('statGallery').textContent = items.length;
    const container = document.getElementById('galleryAdminList');

    if (!items.length) {
      container.innerHTML = '<div class="empty-state">No gallery items configured.</div>';
      return;
    }

    container.innerHTML = items
      .map(
        (g) => `
        <article class="record-card">
          <img class="admin-gallery-thumb" src="${esc(g.imagePath)}" alt="${esc(g.title)}" />
          <div>
            <span class="gallery-card__cat">${esc(g.category)}</span>
            <span class="status-badge ${g.active ? 'status-badge--CONFIRMED' : 'status-badge--CANCELLED'}" style="margin-left:0.35rem;">${g.active ? 'Visible' : 'Hidden'}</span>
            <h3 style="font-family: var(--font-serif); font-size: 1.25rem; margin-top:0.25rem;">${esc(g.title)}</h3>
            <p style="font-size: 0.84rem; color: var(--color-brown-muted);">${esc(g.description)}</p>
            <p style="font-size: 0.78rem; color: var(--color-gold-dark); margin-top: 0.25rem;">${esc(g.imagePath)}</p>
          </div>
          <div class="record-card__actions">
            <button type="button" class="btn btn--outline admin-btn-sm" onclick="toggleGalleryVisibility(${g.id})">${g.active ? 'Hide' : 'Show'}</button>
            <button type="button" class="btn btn--outline admin-btn-sm" onclick="editGalleryTitle(${g.id})">Edit Title</button>
            <button type="button" class="btn btn--danger admin-btn-sm" onclick="removeGalleryItem(${g.id})">Delete</button>
          </div>
        </article>
      `
      )
      .join('');
  } catch (err) {
    handleAuthError(err);
  }
}

window.toggleGalleryVisibility = async (id) => {
  const g = adminGalleryCache.find((item) => item.id === id);
  if (!g) return;

  try {
    await BanquetAPI.updateGalleryItem(g.id, {
      slug: g.slug,
      category: g.category,
      title: g.title,
      description: g.description,
      imagePath: g.imagePath,
      displayOrder: g.displayOrder,
      active: !g.active
    });
    showToast(`Gallery item "${g.title}" is now ${!g.active ? 'visible' : 'hidden'}.`);
    await loadGalleryAdmin();
  } catch (err) {
    handleAuthError(err);
  }
};

window.editGalleryTitle = async (id) => {
  const g = adminGalleryCache.find((item) => item.id === id);
  if (!g) return;

  const updatedTitle = prompt(`Update title for "${g.title}":`, g.title);
  if (!updatedTitle || !updatedTitle.trim()) return;

  try {
    await BanquetAPI.updateGalleryItem(g.id, {
      slug: g.slug,
      category: g.category,
      title: updatedTitle.trim(),
      description: g.description,
      imagePath: g.imagePath,
      displayOrder: g.displayOrder,
      active: g.active
    });
    showToast('Gallery item updated.');
    await loadGalleryAdmin();
  } catch (err) {
    handleAuthError(err);
  }
};

window.removeGalleryItem = async (id) => {
  if (!confirm('Delete this gallery item?')) return;
  try {
    await BanquetAPI.deleteGalleryItem(id);
    showToast('Gallery item deleted.');
    await loadGalleryAdmin();
  } catch (err) {
    handleAuthError(err);
  }
};

function esc(str) {
  const div = document.createElement('div');
  div.textContent = str ?? '';
  return div.innerHTML;
}
