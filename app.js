/**
 * FindIt — School Lost & Found
 * app.js · Main Application Module
 * FBLA Website Coding & Development 2025–2026
 *
 * Modules:
 *  1. Data Store       — Mock backend array & seed data
 *  2. Navigation       — View switching, mobile menu
 *  3. AI Engine        — TensorFlow.js / MobileNet integration
 *  4. Submit Form      — Dropzone, metadata fill, map interaction, form submit
 *  5. Floor Map        — SVG map interaction, floor toggle
 *  6. Browse Page      — Render cards, search, filter
 *  7. Claim Modal      — Open, close, claim form submit
 *  8. Metrics          — Animated counter, activity table
 *  9. Toast            — Notification helper
 * 10. Init             — Bootstrap everything on DOMContentLoaded
 */

'use strict';

/* ============================================================
   1. DATA STORE — Mock Backend
   ============================================================ */

/**
 * Seed found-item records used to pre-populate the browse page.
 * In a real system this would be replaced by API calls.
 * Each record added via the submit form is pushed into this array.
 */
const itemsStore = [
  {
    id: 'item-001',
    name: 'Blue JanSport Backpack',
    category: 'Accessories',
    date: '2025-09-04',
    time: '08:35',
    location: 'Classroom 102 · 1st Floor',
    description: 'Navy blue JanSport backpack with a red zipper pull. Has a keychain attached to the main compartment.',
    contact: 'mrjohnson@school.edu',
    emoji: '🎒',
    status: 'available',
  },
  {
    id: 'item-002',
    name: 'Black iPhone (Cracked Screen)',
    category: 'Electronics',
    date: '2025-09-05',
    time: '11:12',
    location: 'Cafeteria · 1st Floor',
    description: 'Black smartphone with a cracked screen protector. Locked. Found near Table 7.',
    contact: 'staff@school.edu',
    emoji: '📱',
    status: 'available',
  },
  {
    id: 'item-003',
    name: 'Grey Hydro Flask 32oz',
    category: 'Water Bottles',
    date: '2025-09-05',
    time: '14:20',
    location: 'Gymnasium · 1st Floor',
    description: 'Grey Hydro Flask with stickers on the side. Initials "A.M." scratched on the bottom.',
    contact: 'pecoteacher@school.edu',
    emoji: '💧',
    status: 'available',
  },
  {
    id: 'item-004',
    name: 'Sony Headphones (White)',
    category: 'Electronics',
    date: '2025-09-06',
    time: '09:45',
    location: 'Library · 2nd Floor',
    description: 'White Sony over-ear headphones. Cable included. Left in a study carrel.',
    contact: 'library@school.edu',
    emoji: '🎧',
    status: 'claimed',
  },
  {
    id: 'item-005',
    name: 'Red Hoodie (Size M)',
    category: 'Clothing',
    date: '2025-09-06',
    time: '12:55',
    location: 'Hallway B · 2nd Floor',
    description: 'Red zip-up hoodie, size Medium, with "Eastview Eagles" printed on the back.',
    contact: 'staff@school.edu',
    emoji: '🧥',
    status: 'available',
  },
  {
    id: 'item-006',
    name: 'AP Chemistry Textbook',
    category: 'Books & Supplies',
    date: '2025-09-07',
    time: '15:05',
    location: 'Classroom 201 · 2nd Floor',
    description: 'AP Chemistry textbook, 8th edition. Name written inside cover is partially erased.',
    contact: 'mrsgarcia@school.edu',
    emoji: '📚',
    status: 'available',
  },
  {
    id: 'item-007',
    name: 'Basketball Knee Brace',
    category: 'Sports & Gym',
    date: '2025-09-08',
    time: '16:30',
    location: 'Gymnasium · 1st Floor',
    description: 'Black neoprene knee brace, size Large. Found on the bleachers after practice.',
    contact: 'coach@school.edu',
    emoji: '🏀',
    status: 'available',
  },
  {
    id: 'item-008',
    name: 'Ray-Ban Sunglasses',
    category: 'Accessories',
    date: '2025-09-09',
    time: '10:10',
    location: 'Main Office · 1st Floor',
    description: 'Black Ray-Ban Wayfarers in a brown case. Minor scratch on left lens.',
    contact: 'office@school.edu',
    emoji: '🕶️',
    status: 'available',
  },
];

/** Pending claim requests (mock backend array) */
const claimsStore = [];

/** Admin metrics (live-updated when items are added or claimed) */
const metrics = {
  reported: 8,
  reclaimed: 14,
  active: 6,
  claims: 3,
};

/* ============================================================
   2. NAVIGATION
   ============================================================ */

/**
 * Switches the active view and updates nav button states.
 * @param {string} viewId - 'home' | 'submit' | 'browse'
 */
function switchView(viewId) {
  // Hide all views
  document.querySelectorAll('.view').forEach(view => {
    view.hidden = true;
    view.classList.remove('active');
  });

  // Show target view
  const target = document.getElementById(`view-${viewId}`);
  if (target) {
    target.hidden = false;
    target.classList.add('active');
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Update nav button states
  document.querySelectorAll('.nav-btn, .mobile-nav-btn').forEach(btn => {
    const isActive = btn.dataset.view === viewId;
    btn.classList.toggle('active', isActive);
    if (btn.tagName === 'BUTTON' && btn.hasAttribute('aria-current')) {
      btn.setAttribute('aria-current', isActive ? 'page' : 'false');
    }
  });

  // If switching to browse, re-render grid
  if (viewId === 'browse') renderItemGrid();

  // Close mobile menu
  closeMobileMenu();
}

/** Initialises navigation button click listeners. */
function initNavigation() {
  document.querySelectorAll('[data-view]').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  // Hero CTA buttons
  document.querySelectorAll('.btn[data-view]').forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  // Brand click → home
  document.querySelector('.nav-brand')?.addEventListener('click', () => switchView('home'));

  // Hamburger menu
  const hamburger = document.getElementById('hamburgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  hamburger?.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
    mobileMenu.hidden = !isOpen;
  });
}

/** Closes the mobile menu programmatically. */
function closeMobileMenu() {
  const hamburger = document.getElementById('hamburgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (hamburger) {
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }
  if (mobileMenu) mobileMenu.hidden = true;
}

/* ============================================================
   3. AI ENGINE — TensorFlow.js / MobileNet
   ============================================================ */

/** Holds the loaded MobileNet model instance once ready. */
let mobilenetModel = null;

/**
 * Loads the MobileNet model asynchronously.
 * Updates the AI status indicator during the process.
 */
async function loadAIModel() {
  const dot  = document.querySelector('.ai-dot');
  const text = document.querySelector('.ai-text');

  try {
    // MobileNet is loaded globally via CDN script tags
    // We wait for the tfjs & mobilenet globals to be available
    if (typeof mobilenet === 'undefined') {
      throw new Error('MobileNet library not loaded');
    }

    mobilenetModel = await mobilenet.load();

    // Update UI: ready
    if (dot)  { dot.className = 'ai-dot ready'; }
    if (text) { text.textContent = 'AI Engine Ready ✓'; }

    console.info('[FindIt] MobileNet model loaded successfully.');
  } catch (err) {
    // Update UI: error
    if (dot)  { dot.className = 'ai-dot error'; }
    if (text) { text.textContent = 'AI Engine Unavailable'; }
    console.warn('[FindIt] Could not load MobileNet model:', err.message);
  }
}

/**
 * Runs MobileNet classification on an image element.
 * @param {HTMLImageElement} imgElement
 * @returns {Promise<string>} The top prediction label (title-cased)
 */
async function classifyImage(imgElement) {
  if (!mobilenetModel) return '';

  try {
    const predictions = await mobilenetModel.classify(imgElement);
    if (!predictions || predictions.length === 0) return '';

    // Take the highest probability class name and clean it up
    const rawLabel = predictions[0].className;
    // MobileNet returns comma-separated synset labels; use the first one
    const firstLabel = rawLabel.split(',')[0].trim();
    // Title-case the label
    return firstLabel.replace(/\b\w/g, c => c.toUpperCase());
  } catch (err) {
    console.warn('[FindIt] Classification error:', err.message);
    return '';
  }
}

/* ============================================================
   4. SUBMIT FORM
   ============================================================ */

/**
 * Auto-fills the Date Found and Time Found fields
 * with the current date/time from the user's device.
 */
function autoFillDateTime() {
  const now = new Date();

  // Format date: YYYY-MM-DD
  const year  = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day   = String(now.getDate()).padStart(2, '0');
  const dateStr = `${year}-${month}-${day}`;

  // Format time: HH:MM
  const hours   = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const timeStr = `${hours}:${minutes}`;

  const dateInput = document.getElementById('dateFound');
  const timeInput = document.getElementById('timeFound');

  if (dateInput) dateInput.value = dateStr;
  if (timeInput) timeInput.value = timeStr;
}

/**
 * Handles file selection (via input or dropzone drag).
 * - Shows preview
 * - Auto-fills date/time
 * - Runs AI classification
 * @param {File} file
 */
async function handleFileSelect(file) {
  if (!file || !file.type.startsWith('image/')) {
    showToast('Please upload an image file (JPG, PNG, WEBP).', 'error');
    return;
  }

  const reader = new FileReader();
  reader.onload = async (e) => {
    const previewImg     = document.getElementById('previewImg');
    const dropzoneIdle   = document.getElementById('dropzoneIdle');
    const dropzonePreview = document.getElementById('dropzonePreview');
    const aiOverlay      = document.getElementById('aiOverlay');

    // Show preview
    previewImg.src = e.target.result;
    dropzoneIdle.hidden    = true;
    dropzonePreview.hidden = false;

    // Auto-fill date/time immediately
    autoFillDateTime();

    // Show AI overlay while processing
    aiOverlay.hidden = false;

    // Wait for the image to fully load before passing to TF
    await new Promise(resolve => {
      if (previewImg.complete) resolve();
      else previewImg.onload = resolve;
    });

    // Run classification
    const label = await classifyImage(previewImg);

    // Hide overlay
    aiOverlay.hidden = true;

    // Populate Item Name field
    const itemNameInput = document.getElementById('itemName');
    if (itemNameInput && label) {
      itemNameInput.value = label;
      itemNameInput.classList.add('ai-filled');
      showToast(`AI detected: "${label}"`, 'success');
    } else if (itemNameInput) {
      showToast('AI could not identify the item. Please enter a name manually.', 'info');
    }
  };

  reader.readAsDataURL(file);
}

/** Initialises the dropzone: drag-and-drop, file input, remove button. */
function initDropzone() {
  const dropzone    = document.getElementById('dropzone');
  const photoInput  = document.getElementById('photoInput');
  const removeBtn   = document.getElementById('removePhoto');

  if (!dropzone || !photoInput) return;

  // Click dropzone → trigger file input
  dropzone.addEventListener('click', (e) => {
    if (e.target === removeBtn || removeBtn?.contains(e.target)) return;
    photoInput.click();
  });

  // Keyboard: Enter/Space on dropzone → trigger input
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      photoInput.click();
    }
  });

  // File input change
  photoInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  });

  // Drag events
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });

  dropzone.addEventListener('dragleave', () => {
    dropzone.classList.remove('dragover');
  });

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  });

  // Remove photo button
  removeBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    resetDropzone();
  });
}

/** Resets the dropzone to its idle state. */
function resetDropzone() {
  const photoInput      = document.getElementById('photoInput');
  const previewImg      = document.getElementById('previewImg');
  const dropzoneIdle    = document.getElementById('dropzoneIdle');
  const dropzonePreview = document.getElementById('dropzonePreview');

  if (photoInput)      photoInput.value = '';
  if (previewImg)      previewImg.src = '';
  if (dropzoneIdle)    dropzoneIdle.hidden = false;
  if (dropzonePreview) dropzonePreview.hidden = true;

  const itemNameInput = document.getElementById('itemName');
  if (itemNameInput) {
    itemNameInput.value = '';
    itemNameInput.classList.remove('ai-filled');
  }
}

/**
 * Handles submit-form submission.
 * Validates, adds item to store, shows toast, resets form.
 */
function initSubmitForm() {
  const form = document.getElementById('submitForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Basic validation
    const required = form.querySelectorAll('[required]');
    let valid = true;
    required.forEach(field => {
      const group = field.closest('.form-group');
      const existing = group?.querySelector('.input-error');
      if (existing) existing.remove();
      field.classList.remove('invalid');

      if (!field.value.trim()) {
        valid = false;
        field.classList.add('invalid');
        if (group) {
          const err = document.createElement('span');
          err.className = 'input-error';
          err.textContent = 'This field is required.';
          group.appendChild(err);
        }
      }
    });

    if (!valid) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    // Build new item record
    const previewImg = document.getElementById('previewImg');
    const newItem = {
      id:          `item-${Date.now()}`,
      name:        document.getElementById('itemName')?.value || 'Unknown Item',
      category:    document.getElementById('category')?.value || 'Other',
      date:        document.getElementById('dateFound')?.value || '',
      time:        document.getElementById('timeFound')?.value || '',
      location:    document.getElementById('locationFound')?.value || 'Not specified',
      description: document.getElementById('description')?.value || '',
      contact:     document.getElementById('contactEmail')?.value || '',
      emoji:       getCategoryEmoji(document.getElementById('category')?.value),
      imgSrc:      previewImg?.src && previewImg.src !== window.location.href ? previewImg.src : null,
      status:      'available',
    };

    // Push to mock store
    itemsStore.unshift(newItem);

    // Update metrics
    metrics.reported++;
    metrics.active++;
    updateMetricDisplay();

    // Add to activity table
    prependActivityRow(newItem);

    // Show success
    showToast('✓ Found item submitted successfully!', 'success');

    // Reset form + dropzone
    form.reset();
    resetDropzone();
    document.getElementById('locationFound').value = '';
    clearMapSelection();

    // Switch to browse view after a short delay
    setTimeout(() => switchView('browse'), 1200);
  });

  // Reset button
  document.getElementById('resetFormBtn')?.addEventListener('click', () => {
    resetDropzone();
    clearMapSelection();
    document.getElementById('locationFound').value = '';
  });
}

/** Maps a category string to an emoji fallback. */
function getCategoryEmoji(category) {
  const map = {
    'Electronics':       '📱',
    'Clothing':          '🧥',
    'Accessories':       '🎒',
    'Books & Supplies':  '📚',
    'Water Bottles':     '💧',
    'Sports & Gym':      '⚽',
    'Other':             '📦',
  };
  return map[category] || '📦';
}

/* ============================================================
   5. FLOOR MAP — SVG Interaction
   ============================================================ */

/** The currently-selected map zone element (if any). */
let selectedZone = null;

/** Initialises floor map zone clicks and floor toggle. */
function initFloorMap() {
  // Floor toggle buttons
  const floor1Btn = document.getElementById('floor1Btn');
  const floor2Btn = document.getElementById('floor2Btn');
  const map1      = document.getElementById('map-floor-1');
  const map2      = document.getElementById('map-floor-2');

  floor1Btn?.addEventListener('click', () => {
    floor1Btn.classList.add('active');
    floor1Btn.setAttribute('aria-pressed', 'true');
    floor2Btn.classList.remove('active');
    floor2Btn.setAttribute('aria-pressed', 'false');
    map1.hidden = false;
    map2.hidden = true;
    clearMapSelection();
  });

  floor2Btn?.addEventListener('click', () => {
    floor2Btn.classList.add('active');
    floor2Btn.setAttribute('aria-pressed', 'true');
    floor1Btn.classList.remove('active');
    floor1Btn.setAttribute('aria-pressed', 'false');
    map2.hidden = false;
    map1.hidden = true;
    clearMapSelection();
  });

  // Bind zone click/keyboard for both maps
  document.querySelectorAll('.map-zone').forEach(zone => {
    zone.addEventListener('click', () => selectZone(zone));
    zone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectZone(zone);
      }
    });
  });
}

/**
 * Selects a map zone and populates the Location Found input.
 * @param {Element} zone
 */
function selectZone(zone) {
  // Clear previous
  clearMapSelection();

  // Highlight new selection
  zone.classList.add('selected');
  selectedZone = zone;

  // Populate location field
  const location = zone.dataset.location || '';
  const locationInput = document.getElementById('locationFound');
  if (locationInput) locationInput.value = location;

  // Update map hint
  const mapHint = document.getElementById('mapHint');
  if (mapHint) mapHint.textContent = `📍 Selected: ${location}`;
}

/** Clears the currently-selected map zone. */
function clearMapSelection() {
  if (selectedZone) {
    selectedZone.classList.remove('selected');
    selectedZone = null;
  }
  const mapHint = document.getElementById('mapHint');
  if (mapHint) mapHint.textContent = 'Click any room to set the found location.';
}

/* ============================================================
   6. BROWSE PAGE — Render, Search, Filter
   ============================================================ */

/** Current active filter category. */
let activeFilter = 'All';

/** Current search query. */
let searchQuery = '';

/**
 * Returns the filtered & searched subset of itemsStore.
 * @returns {Array}
 */
function getFilteredItems() {
  return itemsStore.filter(item => {
    const matchesFilter = activeFilter === 'All' || item.category === activeFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.location.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });
}

/**
 * Renders the items grid from the filtered item list.
 * Shows the empty state if no items match.
 */
function renderItemGrid() {
  const grid       = document.getElementById('itemsGrid');
  const emptyState = document.getElementById('emptyState');
  const countEl    = document.getElementById('resultsCount');

  if (!grid) return;

  const items = getFilteredItems();

  // Update count label
  if (countEl) {
    countEl.textContent =
      items.length === itemsStore.length
        ? `Showing all ${items.length} items`
        : `Showing ${items.length} of ${itemsStore.length} items`;
  }

  // Show/hide empty state
  if (emptyState) emptyState.hidden = items.length > 0;

  // Clear existing cards
  grid.innerHTML = '';

  items.forEach(item => {
    const card = createItemCard(item);
    grid.appendChild(card);
  });
}

/**
 * Creates an item card DOM element.
 * @param {Object} item
 * @returns {HTMLElement}
 */
function createItemCard(item) {
  const card = document.createElement('article');
  card.className = 'item-card';
  card.setAttribute('role', 'listitem');
  card.setAttribute('tabindex', '0');
  card.setAttribute('aria-label', `Found item: ${item.name} — Click to view details or submit a claim`);
  card.dataset.itemId = item.id;

  // Image / emoji fallback
  const imgHtml = item.imgSrc
    ? `<img src="${item.imgSrc}" alt="${escapeHtml(item.name)}" class="card-img" loading="lazy" />`
    : `<div class="card-emoji-fallback" aria-hidden="true">${item.emoji}</div>`;

  card.innerHTML = `
    <div class="card-img-wrap">
      ${imgHtml}
      <div class="card-category" aria-label="Category: ${escapeHtml(item.category)}">${escapeHtml(item.category)}</div>
    </div>
    <div class="card-body">
      <h3 class="card-name">${escapeHtml(item.name)}</h3>
      <p class="card-desc">${escapeHtml(item.description)}</p>
      <div class="card-meta">
        <span class="card-meta-item" aria-label="Date found: ${item.date}">📅 ${item.date}</span>
        <span class="card-meta-item" aria-label="Time found: ${item.time}">⏱ ${item.time}</span>
        <span class="card-meta-item" aria-label="Location: ${escapeHtml(item.location)}">📍 ${escapeHtml(item.location)}</span>
      </div>
    </div>
    <div class="claim-btn" aria-hidden="true">View &amp; Claim →</div>
  `;

  // Click + keyboard to open modal
  const openModal = () => openClaimModal(item.id);
  card.addEventListener('click', openModal);
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal();
    }
  });

  return card;
}

/** Initialises search input and category filter chips. */
function initBrowseControls() {
  const searchInput = document.getElementById('searchInput');
  searchInput?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderItemGrid();
  });

  document.querySelectorAll('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      activeFilter = chip.dataset.filter;
      renderItemGrid();
    });
  });
}

/* ============================================================
   7. CLAIM MODAL
   ============================================================ */

/** Currently viewed item ID in the modal. */
let currentModalItemId = null;

/**
 * Opens the claim modal for the given item.
 * @param {string} itemId
 */
function openClaimModal(itemId) {
  const item = itemsStore.find(i => i.id === itemId);
  if (!item) return;

  currentModalItemId = itemId;

  // Populate modal fields
  document.getElementById('modalTitle').textContent    = item.name;
  document.getElementById('modalDesc').textContent     = item.description;
  document.getElementById('modalCategory').textContent = item.category;
  document.getElementById('modalDate').textContent     = item.date;
  document.getElementById('modalTime').textContent     = item.time;
  document.getElementById('modalLocation').textContent = item.location;

  // Image
  const modalImg = document.getElementById('modalImg');
  if (item.imgSrc) {
    modalImg.src = item.imgSrc;
    modalImg.alt = item.name;
    modalImg.style.display = 'block';
  } else {
    // Use emoji as a CSS background via a data-url–style inline placeholder
    modalImg.src = createEmojiPlaceholder(item.emoji);
    modalImg.alt = item.name;
    modalImg.style.display = 'block';
  }

  // Reset claim form
  document.getElementById('claimForm')?.reset();

  // Show modal — explicitly remove hidden so [hidden] rule doesn't block it
  const modal = document.getElementById('claimModal');
  modal.hidden = false;
  document.body.style.overflow = 'hidden';

  // Focus the modal close button for accessibility
  document.getElementById('modalClose')?.focus();

  // Trap focus inside modal
  trapFocus(modal);
}

/** Closes the claim modal. */
function closeClaimModal() {
  const modal = document.getElementById('claimModal');
  if (modal) {
    modal.hidden = true;
  }
  document.body.style.overflow = '';
  currentModalItemId = null;
}

/**
 * Creates a simple emoji placeholder image via canvas.
 * @param {string} emoji
 * @returns {string} Data URL
 */
function createEmojiPlaceholder(emoji) {
  try {
    const canvas = document.createElement('canvas');
    canvas.width  = 400;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f0f2f7';
    ctx.fillRect(0, 0, 400, 240);
    ctx.font = '80px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(emoji, 200, 120);
    return canvas.toDataURL();
  } catch {
    return '';
  }
}

/** Initialises claim modal open/close and form submission. */
function initClaimModal() {
  const modal    = document.getElementById('claimModal');
  const closeBtn = document.getElementById('modalClose');

  // Close button
  closeBtn?.addEventListener('click', closeClaimModal);

  // Click overlay background to close
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeClaimModal();
  });

  // Escape key to close
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeClaimModal();
  });

  // Claim form submission
  document.getElementById('claimForm')?.addEventListener('submit', (e) => {
    e.preventDefault();

    const name      = document.getElementById('claimName')?.value.trim();
    const studentId = document.getElementById('claimStudentId')?.value.trim();
    const email     = document.getElementById('claimEmail')?.value.trim();
    const verify    = document.getElementById('claimVerify')?.value.trim();

    if (!name || !studentId || !email || !verify) {
      showToast('Please fill in all claim fields.', 'error');
      return;
    }

    // Push claim to mock backend array
    const claim = {
      claimId:   `claim-${Date.now()}`,
      itemId:    currentModalItemId,
      name,
      studentId,
      email,
      verify,
      timestamp: new Date().toISOString(),
      status:    'pending',
    };
    claimsStore.push(claim);

    // Update metrics
    metrics.claims++;
    updateMetricDisplay();

    // Show success toast
    showToast('✓ Claim request submitted! Staff will contact you soon.', 'success');

    // Close modal
    closeClaimModal();

    console.info('[FindIt] New claim submitted:', claim);
  });
}

/**
 * Basic focus-trap for modal accessibility.
 * @param {Element} modal
 */
function trapFocus(modal) {
  const focusable = modal.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const first = focusable[0];
  const last  = focusable[focusable.length - 1];

  function handleKey(e) {
    if (e.key !== 'Tab') return;
    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    // Remove listener once modal is closed
    if (modal.hidden) modal.removeEventListener('keydown', handleKey);
  }

  modal.addEventListener('keydown', handleKey);
}

/* ============================================================
   8. METRICS DASHBOARD
   ============================================================ */

/**
 * Animates a numeric counter from 0 to the target value.
 * @param {HTMLElement} el
 * @param {number} target
 * @param {number} duration
 */
function animateCounter(el, target, duration = 1200) {
  if (!el) return;
  const start     = performance.now();
  const startVal  = 0;

  function update(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const eased    = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(startVal + (target - startVal) * eased);
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

/** Updates all metric display elements from the metrics object. */
function updateMetricDisplay() {
  const el = (id) => document.getElementById(id);
  if (el('metric-reported'))  el('metric-reported').textContent  = metrics.reported;
  if (el('metric-reclaimed')) el('metric-reclaimed').textContent = metrics.reclaimed;
  if (el('metric-active'))    el('metric-active').textContent    = metrics.active;
  if (el('metric-claims'))    el('metric-claims').textContent    = metrics.claims;
}

/** Runs the entrance animation for all metric counters. */
function animateMetrics() {
  animateCounter(document.getElementById('metric-reported'),  metrics.reported);
  animateCounter(document.getElementById('metric-reclaimed'), metrics.reclaimed);
  animateCounter(document.getElementById('metric-active'),    metrics.active);
  animateCounter(document.getElementById('metric-claims'),    metrics.claims);
}

/** Seed data for the activity table */
const activitySeed = [
  { name: 'Blue JanSport Backpack',    cat: 'Accessories', loc: 'Room 102 · F1',       date: '2025-09-04', status: 'available' },
  { name: 'Black iPhone',              cat: 'Electronics', loc: 'Cafeteria · F1',        date: '2025-09-05', status: 'claimed'   },
  { name: 'Grey Hydro Flask',          cat: 'Water Bottles', loc: 'Gymnasium · F1',     date: '2025-09-05', status: 'available' },
  { name: 'Sony Headphones',           cat: 'Electronics', loc: 'Library · F2',          date: '2025-09-06', status: 'returned'  },
  { name: 'Red Hoodie',                cat: 'Clothing',    loc: 'Hallway B · F2',        date: '2025-09-06', status: 'available' },
];

/** Renders the seed activity rows into the table. */
function renderActivityTable() {
  const tbody = document.getElementById('activity-tbody');
  if (!tbody) return;
  activitySeed.forEach(row => {
    tbody.appendChild(buildActivityRow(row.name, row.cat, row.loc, row.date, row.status));
  });
}

/**
 * Builds a single activity table row element.
 */
function buildActivityRow(name, cat, loc, date, status) {
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td>${escapeHtml(name)}</td>
    <td>${escapeHtml(cat)}</td>
    <td>${escapeHtml(loc)}</td>
    <td><span style="font-family:var(--font-mono);font-size:12px">${escapeHtml(date)}</span></td>
    <td><span class="status-badge status-${escapeHtml(status)}">${escapeHtml(status)}</span></td>
  `;
  return tr;
}

/**
 * Prepends a newly-submitted item as a row in the activity table.
 * @param {Object} item
 */
function prependActivityRow(item) {
  const tbody = document.getElementById('activity-tbody');
  if (!tbody) return;
  const row = buildActivityRow(item.name, item.category, item.location, item.date, 'available');
  tbody.prepend(row);
}

/* ============================================================
   9. TOAST NOTIFICATIONS
   ============================================================ */

/** Active toast timeout ID. */
let toastTimeout = null;

/**
 * Shows a brief notification toast.
 * @param {string} message
 * @param {'success'|'error'|'info'} type
 * @param {number} duration  — milliseconds before auto-hide
 */
function showToast(message, type = 'info', duration = 3500) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  // Clear any pending auto-hide
  if (toastTimeout) clearTimeout(toastTimeout);

  // Set content and type
  toast.textContent = message;
  toast.className = `toast ${type}`;

  // Trigger show
  requestAnimationFrame(() => toast.classList.add('show'));

  // Auto-hide
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, duration);
}

/* ============================================================
   10. UTILITIES
   ============================================================ */

/**
 * Escapes HTML special characters to prevent XSS.
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  if (typeof str !== 'string') return String(str ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Uses IntersectionObserver to trigger metric counter animation
 * only when the metrics section enters the viewport.
 */
function observeMetrics() {
  const metricsSection = document.querySelector('.metrics-section');
  if (!metricsSection || !('IntersectionObserver' in window)) {
    animateMetrics();
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        animateMetrics();
        observer.disconnect();
      }
    },
    { threshold: 0.3 }
  );

  observer.observe(metricsSection);
}

/* ============================================================
   INIT — Bootstrap everything after DOM is ready
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  console.info('[FindIt] Initialising application…');

  // --- Force a clean initial state ---
  // Always start on the home view regardless of any stale HTML state
  document.querySelectorAll('.view').forEach(v => {
    v.hidden = true;
    v.classList.remove('active');
  });
  const homeView = document.getElementById('view-home');
  if (homeView) {
    homeView.hidden = false;
    homeView.classList.add('active');
  }

  // Ensure modal is always fully closed on load
  const modalEl = document.getElementById('claimModal');
  if (modalEl) {
    modalEl.hidden = true;
  }
  document.body.style.overflow = '';

  // Navigation
  initNavigation();

  // Dropzone & Submit Form
  initDropzone();
  initSubmitForm();

  // Floor Map
  initFloorMap();

  // Browse Controls
  initBrowseControls();
  renderItemGrid();

  // Claim Modal
  initClaimModal();

  // Metrics Dashboard
  renderActivityTable();
  observeMetrics();

  // Load AI Model (non-blocking — runs asynchronously)
  // TF scripts loaded with defer so we wait for window.load
  if (document.readyState === 'complete') {
    loadAIModel();
  } else {
    window.addEventListener('load', loadAIModel);
  }

  console.info('[FindIt] Application ready.');
});