// ATELIER NŌR — Storefront State, Rendering & Interactions

(function () {
  'use strict';

  const STORAGE_KEY = 'atelier_nor_state_v3';

  const state = {
    category: 'all',
    sort: 'featured',
    saleOnly: false,
    searchQuery: '',
    currency: 'MAD',
    cart: [],        // { productId, color, size, qty }
    wishlist: [],    // [productId]
    promoCode: null,
    activeColors: {} // productId -> colorIndex
  };

  // Load persisted data
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved) {
      if (Array.isArray(saved.cart)) state.cart = saved.cart;
      if (Array.isArray(saved.wishlist)) state.wishlist = saved.wishlist;
      if (saved.currency && CURRENCIES[saved.currency]) state.currency = saved.currency;
      if (saved.promoCode && PROMO_CODES[saved.promoCode]) state.promoCode = saved.promoCode;
    }
  } catch (_) {
    // ignore corrupted local storage
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        cart: state.cart,
        wishlist: state.wishlist,
        currency: state.currency,
        promoCode: state.promoCode
      }));
    } catch (_) {
      // ignore storage quota errors
    }
  }

  // Currency formatting helper (supports suffix currencies like MAD and prefix symbols like €, £, $)
  function formatMoney(madAmount) {
    const curr = CURRENCIES[state.currency];
    const converted = madAmount * curr.rate;
    const isWhole = Math.abs(converted - Math.round(converted)) < 0.005;
    const formatted = converted.toLocaleString('en-US', {
      minimumFractionDigits: isWhole ? 0 : 2,
      maximumFractionDigits: isWhole ? 0 : 2
    });
    return curr.position === 'suffix' ? `${formatted} ${curr.symbol}` : `${curr.symbol}${formatted}`;
  }

  function formatMoneyExact(madAmount) {
    const curr = CURRENCIES[state.currency];
    const converted = madAmount * curr.rate;
    const formatted = converted.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    return curr.position === 'suffix' ? `${formatted} ${curr.symbol}` : `${curr.symbol}${formatted}`;
  }

  function getColorImage(product, colorRef) {
    if (!product) return '';
    if (typeof colorRef === 'number') {
      const c = product.colors[colorRef];
      return (c && c.image) ? c.image : product.image;
    }
    if (typeof colorRef === 'string') {
      const c = product.colors.find((col) => col.name === colorRef);
      return (c && c.image) ? c.image : product.image;
    }
    return product.image;
  }

  function swapImageSmooth(imgEl, nextSrc, nextAlt) {
    if (!imgEl || !nextSrc || imgEl.getAttribute('src') === nextSrc) return;
    imgEl.classList.add('is-switching');
    const preloader = new Image();
    preloader.onload = () => {
      imgEl.src = nextSrc;
      if (nextAlt) imgEl.alt = nextAlt;
      requestAnimationFrame(() => imgEl.classList.remove('is-switching'));
    };
    preloader.onerror = () => {
      imgEl.src = nextSrc;
      if (nextAlt) imgEl.alt = nextAlt;
      imgEl.classList.remove('is-switching');
    };
    preloader.src = nextSrc;
  }

  function getProductById(id) {
    return PRODUCTS.find((p) => p.id === id);
  }

  // DOM Cache
  const els = {
    header: document.getElementById('site-header'),
    announcementThreshold: document.getElementById('announcement-threshold'),
    productGrid: document.getElementById('product-grid'),
    collectionCount: document.getElementById('collection-count'),
    emptyState: document.getElementById('empty-state'),
    emptyResetBtn: document.getElementById('empty-reset-btn'),
    activeFilterBar: document.getElementById('active-filter-bar'),
    activeFilterText: document.getElementById('active-filter-text'),
    clearFiltersBtn: document.getElementById('clear-filters-btn'),
    filterTabs: document.querySelectorAll('.filter-tab'),
    saleToggle: document.getElementById('sale-toggle'),
    sortSelect: document.getElementById('sort-select'),
    currencySelect: document.getElementById('currency-select'),

    // Search & Nav
    searchToggle: document.getElementById('search-toggle'),
    searchOverlay: document.getElementById('search-overlay'),
    searchInput: document.getElementById('search-input'),
    searchClose: document.getElementById('search-close'),
    searchResults: document.getElementById('search-results'),
    mobileMenuToggle: document.getElementById('mobile-menu-toggle'),
    mobileNav: document.getElementById('mobile-nav'),

    // Badges
    cartCount: document.getElementById('cart-count'),
    wishlistCount: document.getElementById('wishlist-count'),
    drawerCartCount: document.getElementById('drawer-cart-count'),
    drawerWishlistCount: document.getElementById('drawer-wishlist-count'),

    // Drawers & Backdrop
    backdrop: document.getElementById('backdrop'),
    cartToggle: document.getElementById('cart-toggle'),
    cartDrawer: document.getElementById('cart-drawer'),
    cartClose: document.getElementById('cart-close'),
    cartItems: document.getElementById('cart-items'),
    cartFooter: document.getElementById('cart-footer'),
    shippingMessage: document.getElementById('shipping-message'),
    shippingFill: document.getElementById('shipping-fill'),
    promoForm: document.getElementById('promo-form'),
    promoInput: document.getElementById('promo-input'),
    promoFeedback: document.getElementById('promo-feedback'),
    cartSubtotal: document.getElementById('cart-subtotal'),
    discountRow: document.getElementById('discount-row'),
    discountLabel: document.getElementById('discount-label'),
    cartDiscount: document.getElementById('cart-discount'),
    cartShipping: document.getElementById('cart-shipping'),
    cartTotal: document.getElementById('cart-total'),
    checkoutOpenBtn: document.getElementById('checkout-open-btn'),

    wishlistToggle: document.getElementById('wishlist-toggle'),
    wishlistDrawer: document.getElementById('wishlist-drawer'),
    wishlistClose: document.getElementById('wishlist-close'),
    wishlistItems: document.getElementById('wishlist-items'),

    // Quick View Modal
    qvModal: document.getElementById('quickview-modal'),
    qvClose: document.getElementById('qv-close'),
    qvImage: document.getElementById('qv-image'),
    qvBadge: document.getElementById('qv-badge'),
    qvCategory: document.getElementById('qv-category'),
    qvTitle: document.getElementById('qv-title'),
    qvMaterial: document.getElementById('qv-material'),
    qvPrice: document.getElementById('qv-price'),
    qvOriginal: document.getElementById('qv-original'),
    qvDescription: document.getElementById('qv-description'),
    qvColorName: document.getElementById('qv-color-name'),
    qvSwatches: document.getElementById('qv-swatches'),
    qvSizeName: document.getElementById('qv-size-name'),
    qvSizes: document.getElementById('qv-sizes'),
    qvSizeGuideToggle: document.getElementById('qv-size-guide-toggle'),
    qvSizeGuide: document.getElementById('qv-size-guide'),
    qvStock: document.getElementById('qv-stock'),
    qvQtyMinus: document.getElementById('qv-qty-minus'),
    qvQtyPlus: document.getElementById('qv-qty-plus'),
    qvQtyVal: document.getElementById('qv-qty-val'),
    qvAddBtn: document.getElementById('qv-add-btn'),
    qvWishlistBtn: document.getElementById('qv-wishlist-btn'),
    qvDetailsList: document.getElementById('qv-details-list'),

    // Checkout Modal
    checkoutModal: document.getElementById('checkout-modal'),
    checkoutClose: document.getElementById('checkout-close'),
    checkoutFormView: document.getElementById('checkout-form-view'),
    checkoutForm: document.getElementById('checkout-form'),
    cardFields: document.getElementById('card-fields'),
    coItems: document.getElementById('co-items'),
    coSubtotal: document.getElementById('co-subtotal'),
    coDiscountRow: document.getElementById('co-discount-row'),
    coDiscount: document.getElementById('co-discount'),
    coShipping: document.getElementById('co-shipping'),
    coTotal: document.getElementById('co-total'),
    checkoutConfirmation: document.getElementById('checkout-confirmation'),
    confirmOrderNum: document.getElementById('confirm-order-num'),
    confirmEmail: document.getElementById('confirm-email'),
    confirmContinueBtn: document.getElementById('confirm-continue-btn'),

    // Newsletter & Toasts
    newsletterForm: document.getElementById('newsletter-form'),
    newsletterEmail: document.getElementById('newsletter-email'),
    newsletterFeedback: document.getElementById('newsletter-feedback'),
    toastStack: document.getElementById('toast-stack'),
    footerSizeGuide: document.getElementById('footer-size-guide')
  };

  let qvState = { productId: null, colorIdx: 0, size: 'M', qty: 1 };

  // ---------- Toast ----------
  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-dot"></span><span>${message}</span>`;
    els.toastStack.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 2800);
  }

  // ---------- Overlays Management ----------
  function closeAllOverlays() {
    els.cartDrawer.hidden = true;
    els.cartDrawer.setAttribute('aria-hidden', 'true');
    els.wishlistDrawer.hidden = true;
    els.wishlistDrawer.setAttribute('aria-hidden', 'true');
    els.qvModal.hidden = true;
    els.checkoutModal.hidden = true;
    els.backdrop.hidden = true;
    document.body.classList.remove('no-scroll');
  }

  function openCart() {
    closeAllOverlays();
    renderCart();
    els.backdrop.hidden = false;
    els.cartDrawer.hidden = false;
    els.cartDrawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }

  function openWishlist() {
    closeAllOverlays();
    renderWishlist();
    els.backdrop.hidden = false;
    els.wishlistDrawer.hidden = false;
    els.wishlistDrawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }

  // ---------- Product Filtering & Rendering ----------
  function getFilteredProducts() {
    const q = state.searchQuery.trim().toLowerCase();
    let list = PRODUCTS.filter((p) => {
      if (state.category !== 'all' && p.category !== state.category) return false;
      if (state.saleOnly && !p.originalPrice) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.material} ${p.description} ${p.colors.map((c) => c.name).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.sort === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (state.sort === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (state.sort === 'newest') {
      list = [...list].sort((a, b) => Number(b.isNew) - Number(a.isNew) || a.featured - b.featured);
    } else {
      list = [...list].sort((a, b) => a.featured - b.featured);
    }

    return list;
  }

  function renderProducts() {
    const list = getFilteredProducts();
    els.collectionCount.textContent = `Showing ${list.length} ${list.length === 1 ? 'piece' : 'pieces'}`;

    // Active filter banner
    const activeNotes = [];
    if (state.searchQuery.trim()) activeNotes.push(`Search: "${state.searchQuery.trim()}"`);
    if (state.saleOnly) activeNotes.push('On Sale');
    if (activeNotes.length > 0) {
      els.activeFilterBar.hidden = false;
      els.activeFilterText.textContent = activeNotes.join(' · ');
    } else {
      els.activeFilterBar.hidden = true;
    }

    // Update tabs
    els.filterTabs.forEach((tab) => {
      const isActive = tab.dataset.filter === state.category;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', String(isActive));
    });

    if (list.length === 0) {
      els.productGrid.innerHTML = '';
      els.emptyState.hidden = false;
      return;
    }

    els.emptyState.hidden = true;
    els.productGrid.innerHTML = list.map((p, idx) => {
      const activeIdx = state.activeColors[p.id] ?? 0;
      const activeColor = p.colors[activeIdx] || p.colors[0];
      const activeImage = getColorImage(p, activeIdx);
      const isWished = state.wishlist.includes(p.id);
      const badgeClass = p.originalPrice ? 'sale' : p.badge === 'LIMITED' ? 'limited' : '';
      const badgeHtml = p.badge ? `<span class="badge ${badgeClass}">${p.badge}</span>` : '';
      const priceHtml = p.originalPrice
        ? `<span class="product-price-sale">${formatMoney(p.price)}</span><span class="product-price-original">${formatMoney(p.originalPrice)}</span>`
        : `<span>${formatMoney(p.price)}</span>`;

      const swatchesHtml = p.colors.map((c, ci) => `
        <button type="button" class="swatch ${ci === activeIdx ? 'active' : ''}"
          style="background-color:${c.hex}"
          title="${c.name}"
          aria-label="Select ${c.name} for ${p.name}"
          data-action="swatch" data-id="${p.id}" data-color-idx="${ci}"></button>
      `).join('');

      return `
        <article class="product-card" style="animation-delay:${idx * 35}ms">
          <div class="product-media" data-action="quickview" data-id="${p.id}">
            <img src="${activeImage}" alt="${p.name} in ${activeColor.name}" loading="lazy" />
            ${badgeHtml}
            <button type="button" class="wishlist-btn ${isWished ? 'active' : ''}"
              aria-label="${isWished ? 'Remove from' : 'Add to'} saved pieces"
              data-action="wishlist" data-id="${p.id}">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
            </button>
            <div class="card-quick-bar">
              <button type="button" class="card-quick-btn primary" data-action="quickadd" data-id="${p.id}">Quick Add</button>
              <button type="button" class="card-quick-btn secondary" data-action="quickview" data-id="${p.id}">Quick View</button>
            </div>
          </div>
          <div class="product-info">
            <div class="product-row-top">
              <h3 class="product-title" data-action="quickview" data-id="${p.id}">${p.name}</h3>
              <div class="product-price-group">${priceHtml}</div>
            </div>
            <p class="product-material">${p.material}</p>
            <div class="swatch-row">
              ${swatchesHtml}
              <span class="swatch-label">${activeColor.name}</span>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // ---------- Cart Calculations & Actions ----------
  function computeTotals() {
    const subtotal = state.cart.reduce((sum, item) => {
      const p = getProductById(item.productId);
      return p ? sum + p.price * item.qty : sum;
    }, 0);
    const promo = state.promoCode ? PROMO_CODES[state.promoCode] : null;
    const discount = promo ? subtotal * promo.discount : 0;
    const discountedSubtotal = subtotal - discount;
    const shipping = subtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
    const total = discountedSubtotal + shipping;
    return { subtotal, discount, discountedSubtotal, shipping, total, promo };
  }

  function addToCart(productId, color, size, qty = 1) {
    const p = getProductById(productId);
    if (!p) return;
    const existing = state.cart.find((i) => i.productId === productId && i.color === color && i.size === size);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({ productId, color, size, qty });
    }
    persist();
    updateBadges();
    showToast(`Added ${p.name} (${size}) to bag`);
  }

  function updateBadges() {
    const totalQty = state.cart.reduce((sum, i) => sum + i.qty, 0);
    els.cartCount.textContent = String(totalQty);
    els.drawerCartCount.textContent = `(${totalQty})`;

    const wishCount = state.wishlist.length;
    els.wishlistCount.textContent = String(wishCount);
    els.wishlistCount.hidden = wishCount === 0;
    els.drawerWishlistCount.textContent = `(${wishCount})`;
    els.announcementThreshold.textContent = formatMoney(FREE_SHIPPING_THRESHOLD);
  }

  function renderCart() {
    updateBadges();
    const { subtotal, discount, discountedSubtotal, shipping, total, promo } = computeTotals();

    // Shipping progress bar
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);
    const pct = Math.min(100, (discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100);
    els.shippingFill.style.width = `${pct}%`;
    if (subtotal === 0) {
      els.shippingMessage.textContent = `Complimentary express shipping on orders over ${formatMoney(FREE_SHIPPING_THRESHOLD)}`;
    } else if (remaining === 0) {
      els.shippingMessage.textContent = 'You unlocked complimentary express shipping.';
    } else {
      els.shippingMessage.textContent = `Add ${formatMoneyExact(remaining)} more for complimentary express shipping`;
    }

    if (state.cart.length === 0) {
      els.cartItems.innerHTML = `
        <div class="drawer-empty">
          <p>Your shopping bag is currently empty.</p>
          <button type="button" class="btn btn-dark" id="empty-cart-shop">Explore Collection</button>
        </div>
      `;
      els.cartFooter.hidden = true;
      const btn = document.getElementById('empty-cart-shop');
      if (btn) btn.addEventListener('click', () => { closeAllOverlays(); scrollToCollection(); });
      return;
    }

    els.cartFooter.hidden = false;
    els.cartItems.innerHTML = state.cart.map((item, idx) => {
      const p = getProductById(item.productId);
      if (!p) return '';
      return `
        <div class="cart-item">
          <img src="${getColorImage(p, item.color)}" alt="${p.name} in ${item.color}" />
          <div class="cart-item-info">
            <div>
              <div class="cart-item-head">
                <h4>${p.name}</h4>
                <button type="button" class="text-btn" data-cart-remove="${idx}" aria-label="Remove ${p.name}">Remove</button>
              </div>
              <p class="cart-item-meta">${item.color} · Size ${item.size}</p>
            </div>
            <div class="cart-item-bottom">
              <div class="qty-control">
                <button type="button" data-cart-dec="${idx}" aria-label="Decrease quantity">−</button>
                <span>${item.qty}</span>
                <button type="button" data-cart-inc="${idx}" aria-label="Increase quantity">+</button>
              </div>
              <strong>${formatMoneyExact(p.price * item.qty)}</strong>
            </div>
          </div>
        </div>
      `;
    }).join('');

    els.cartSubtotal.textContent = formatMoneyExact(subtotal);
    if (promo) {
      els.discountRow.hidden = false;
      els.discountLabel.textContent = `Promo (${state.promoCode})`;
      els.cartDiscount.textContent = `-${formatMoneyExact(discount)}`;
      els.promoFeedback.textContent = `${promo.label} applied.`;
      els.promoFeedback.className = 'promo-feedback success';
    } else {
      els.discountRow.hidden = true;
      els.promoFeedback.textContent = '';
    }
    els.cartShipping.textContent = shipping === 0 ? 'Complimentary' : formatMoneyExact(shipping);
    els.cartTotal.textContent = formatMoneyExact(total);
  }

  // ---------- Wishlist ----------
  function toggleWishlist(productId) {
    const p = getProductById(productId);
    if (!p) return;
    const idx = state.wishlist.indexOf(productId);
    if (idx === -1) {
      state.wishlist.push(productId);
      showToast(`Saved ${p.name}`);
    } else {
      state.wishlist.splice(idx, 1);
      showToast(`Removed ${p.name} from saved`);
    }
    persist();
    updateBadges();
    renderProducts();
    if (!els.wishlistDrawer.hidden) renderWishlist();
    if (!els.qvModal.hidden && qvState.productId === productId) syncQvWishlistBtn();
  }

  function renderWishlist() {
    if (state.wishlist.length === 0) {
      els.wishlistItems.innerHTML = `
        <div class="drawer-empty">
          <p>No saved pieces yet. Tap the heart on any garment to bookmark it here.</p>
          <button type="button" class="btn btn-dark" id="empty-wish-shop">Browse Collection</button>
        </div>
      `;
      const btn = document.getElementById('empty-wish-shop');
      if (btn) btn.addEventListener('click', () => { closeAllOverlays(); scrollToCollection(); });
      return;
    }

    els.wishlistItems.innerHTML = state.wishlist.map((id) => {
      const p = getProductById(id);
      if (!p) return '';
      return `
        <div class="cart-item">
          <img src="${getColorImage(p, item.color)}" alt="${p.name} in ${item.color}" />
          <div class="cart-item-info">
            <div>
              <div class="cart-item-head">
                <h4>${p.name}</h4>
                <button type="button" class="text-btn" data-wish-remove="${p.id}">Remove</button>
              </div>
              <p class="cart-item-meta">${formatMoney(p.price)} · ${p.colors[0].name}</p>
            </div>
            <div class="cart-item-bottom">
              <button type="button" class="btn btn-dark btn-sm" data-wish-move="${p.id}">Add to Bag</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // ---------- Quick View Modal ----------
  function buildSizeGuideTable() {
    return `
      <table class="size-table">
        <thead><tr><th>Size</th><th>EU</th><th>Chest</th><th>Waist</th><th>Hip</th></tr></thead>
        <tbody>
          ${SIZE_GUIDE.map((r) => `<tr><td><strong>${r.size}</strong></td><td>${r.eu}</td><td>${r.chest}</td><td>${r.waist}</td><td>${r.hip}</td></tr>`).join('')}
        </tbody>
      </table>
    `;
  }

  function syncQvWishlistBtn() {
    const active = state.wishlist.includes(qvState.productId);
    els.qvWishlistBtn.classList.toggle('active', active);
    els.qvWishlistBtn.setAttribute('aria-label', active ? 'Remove from saved pieces' : 'Save to wishlist');
  }

  function openQuickView(productId, openGuide = false) {
    const p = getProductById(productId);
    if (!p) return;

    closeAllOverlays();
    qvState = {
      productId: p.id,
      colorIdx: state.activeColors[p.id] ?? 0,
      size: p.sizes.includes('M') ? 'M' : p.sizes[0],
      qty: 1
    };

    const activeColor = p.colors[qvState.colorIdx] || p.colors[0];
    els.qvImage.src = getColorImage(p, qvState.colorIdx);
    els.qvImage.alt = `${p.name} in ${activeColor.name}`;
    if (p.badge) {
      els.qvBadge.hidden = false;
      els.qvBadge.textContent = p.badge;
      els.qvBadge.className = `badge ${p.originalPrice ? 'sale' : p.badge === 'LIMITED' ? 'limited' : ''}`;
    } else {
      els.qvBadge.hidden = true;
    }

    els.qvCategory.textContent = p.category;
    els.qvTitle.textContent = p.name;
    els.qvMaterial.textContent = p.material;
    els.qvPrice.textContent = formatMoney(p.price);
    if (p.originalPrice) {
      els.qvOriginal.hidden = false;
      els.qvOriginal.textContent = formatMoney(p.originalPrice);
    } else {
      els.qvOriginal.hidden = true;
    }
    els.qvDescription.textContent = p.description;
    els.qvQtyVal.textContent = '1';

    // Stock message
    if (p.stock <= 6) {
      els.qvStock.textContent = `Low stock — only ${p.stock} left in the atelier`;
      els.qvStock.className = 'stock-note';
    } else {
      els.qvStock.textContent = 'In stock · Ships within 24 hours';
      els.qvStock.className = 'stock-note healthy';
    }

    renderQvSelectors(p);
    els.qvSizeGuide.innerHTML = buildSizeGuideTable();
    els.qvSizeGuide.hidden = !openGuide;
    els.qvDetailsList.innerHTML = p.details.map((d) => `<li>${d}</li>`).join('');
    syncQvWishlistBtn();

    els.backdrop.hidden = false;
    els.qvModal.hidden = false;
    document.body.classList.add('no-scroll');
  }

  function renderQvSelectors(p) {
    const activeColor = p.colors[qvState.colorIdx] || p.colors[0];
    els.qvColorName.textContent = activeColor.name;
    swapImageSmooth(els.qvImage, getColorImage(p, qvState.colorIdx), `${p.name} in ${activeColor.name}`);
    els.qvSwatches.innerHTML = p.colors.map((c, ci) => `
      <button type="button" class="swatch ${ci === qvState.colorIdx ? 'active' : ''}"
        style="background-color:${c.hex}"
        aria-label="${c.name}"
        data-qv-color="${ci}"></button>
    `).join('');

    els.qvSizeName.textContent = qvState.size;
    els.qvSizes.innerHTML = p.sizes.map((s) => `
      <button type="button" class="size-btn ${s === qvState.size ? 'active' : ''}" data-qv-size="${s}">${s}</button>
    `).join('');
  }

  // ---------- Checkout ----------
  function openCheckout() {
    if (state.cart.length === 0) return;
    closeAllOverlays();
    const { subtotal, discount, shipping, total, promo } = computeTotals();

    els.coItems.innerHTML = state.cart.map((item) => {
      const p = getProductById(item.productId);
      if (!p) return '';
      return `
        <div class="co-item">
          <img src="${getColorImage(p, item.color)}" alt="${p.name} in ${item.color}" />
          <div class="co-item-meta">
            <strong>${p.name} × ${item.qty}</strong>
            <span>${item.color} · ${item.size}</span>
          </div>
          <span>${formatMoneyExact(p.price * item.qty)}</span>
        </div>
      `;
    }).join('');

    els.coSubtotal.textContent = formatMoneyExact(subtotal);
    if (promo) {
      els.coDiscountRow.hidden = false;
      els.coDiscount.textContent = `-${formatMoneyExact(discount)}`;
    } else {
      els.coDiscountRow.hidden = true;
    }
    els.coShipping.textContent = shipping === 0 ? 'Complimentary' : formatMoneyExact(shipping);
    els.coTotal.textContent = formatMoneyExact(total);

    els.checkoutFormView.hidden = false;
    els.checkoutConfirmation.hidden = true;
    els.backdrop.hidden = false;
    els.checkoutModal.hidden = false;
    document.body.classList.add('no-scroll');
  }

  // ---------- Live Search ----------
  function renderSearchResults(query) {
    const q = query.trim().toLowerCase();
    const matches = q
      ? PRODUCTS.filter((p) => `${p.name} ${p.category} ${p.material} ${p.colors.map((c) => c.name).join(' ')}`.toLowerCase().includes(q))
      : PRODUCTS.slice(0, 4);

    if (matches.length === 0) {
      els.searchResults.innerHTML = `<p class="search-empty">No garments found for "${query}". Try "djellaba", "caftan", or "sage".</p>`;
      return;
    }

    els.searchResults.innerHTML = matches.map((p) => `
      <button type="button" class="search-result-item" data-search-pick="${p.id}">
        <img src="${p.image}" alt="${p.name}" />
        <div class="search-result-meta">
          <h4>${p.name}</h4>
          <p>${formatMoney(p.price)} · ${p.category}</p>
        </div>
      </button>
    `).join('');
  }

  function toggleSearch(forceState) {
    const open = forceState !== undefined ? forceState : els.searchOverlay.hidden;
    els.searchOverlay.hidden = !open;
    els.searchToggle.setAttribute('aria-expanded', String(open));
    if (open) {
      els.searchInput.focus();
      renderSearchResults(els.searchInput.value);
    }
  }

  function scrollToCollection() {
    document.getElementById('collection').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function setCategory(cat, scroll = false) {
    state.category = cat;
    renderProducts();
    if (scroll) scrollToCollection();
  }

  // ---------- Event Listeners ----------
  window.addEventListener('scroll', () => {
    els.header.classList.toggle('scrolled', window.scrollY > 24);
  });

  // Nav & Category Jumps
  document.querySelectorAll('[data-nav-category]').forEach((el) => {
    el.addEventListener('click', () => {
      setCategory(el.dataset.navCategory);
      els.mobileNav.hidden = true;
      els.mobileMenuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  document.querySelectorAll('[data-category-jump]').forEach((btn) => {
    btn.addEventListener('click', () => setCategory(btn.dataset.categoryJump, true));
  });

  // Mobile Menu
  els.mobileMenuToggle.addEventListener('click', () => {
    const open = els.mobileNav.hidden;
    els.mobileNav.hidden = !open;
    els.mobileMenuToggle.setAttribute('aria-expanded', String(open));
  });

  // Search
  els.searchToggle.addEventListener('click', () => toggleSearch());
  els.searchClose.addEventListener('click', () => toggleSearch(false));
  els.searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderSearchResults(e.target.value);
    renderProducts();
  });
  els.searchResults.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-search-pick]');
    if (!btn) return;
    toggleSearch(false);
    openQuickView(btn.dataset.searchPick);
  });

  // Filter Tabs, Sale Toggle, Sort, Currency
  els.filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => setCategory(tab.dataset.filter));
  });

  els.saleToggle.addEventListener('click', () => {
    state.saleOnly = !state.saleOnly;
    els.saleToggle.classList.toggle('active', state.saleOnly);
    els.saleToggle.setAttribute('aria-pressed', String(state.saleOnly));
    renderProducts();
  });

  els.sortSelect.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderProducts();
  });

  function resetAllFilters() {
    state.category = 'all';
    state.saleOnly = false;
    state.searchQuery = '';
    els.searchInput.value = '';
    els.saleToggle.classList.remove('active');
    els.saleToggle.setAttribute('aria-pressed', 'false');
    renderProducts();
  }

  els.clearFiltersBtn.addEventListener('click', resetAllFilters);
  els.emptyResetBtn.addEventListener('click', resetAllFilters);

  els.currencySelect.value = state.currency;
  els.currencySelect.addEventListener('change', (e) => {
    state.currency = e.target.value;
    persist();
    updateBadges();
    renderProducts();
    if (!els.cartDrawer.hidden) renderCart();
    if (!els.wishlistDrawer.hidden) renderWishlist();
    showToast(`Currency updated to ${CURRENCIES[state.currency].label}`);
  });

  // Product Grid Delegation
  els.productGrid.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const { action, id } = target.dataset;
    const p = getProductById(id);
    if (!p) return;

    if (action === 'swatch') {
      e.stopPropagation();
      const colorIdx = Number(target.dataset.colorIdx);
      state.activeColors[id] = colorIdx;
      const card = target.closest('.product-card');
      const selectedColor = p.colors[colorIdx] || p.colors[0];
      if (card) {
        const img = card.querySelector('.product-media img');
        swapImageSmooth(img, getColorImage(p, colorIdx), `${p.name} in ${selectedColor.name}`);
        card.querySelectorAll('.swatch').forEach((sw, idx) => {
          sw.classList.toggle('active', idx === colorIdx);
        });
        const label = card.querySelector('.swatch-label');
        if (label) label.textContent = selectedColor.name;
      } else {
        renderProducts();
      }
    } else if (action === 'wishlist') {
      e.stopPropagation();
      toggleWishlist(id);
    } else if (action === 'quickadd') {
      e.stopPropagation();
      const colorIdx = state.activeColors[id] ?? 0;
      const color = p.colors[colorIdx].name;
      const defaultSize = p.sizes.includes('M') ? 'M' : p.sizes[0];
      addToCart(id, color, defaultSize, 1);
      openCart();
    } else if (action === 'quickview') {
      openQuickView(id);
    }
  });

  // Drawers & Backdrop
  els.cartToggle.addEventListener('click', openCart);
  els.cartClose.addEventListener('click', closeAllOverlays);
  els.wishlistToggle.addEventListener('click', openWishlist);
  els.wishlistClose.addEventListener('click', closeAllOverlays);
  els.backdrop.addEventListener('click', closeAllOverlays);

  // Cart Item Actions
  els.cartItems.addEventListener('click', (e) => {
    const inc = e.target.closest('[data-cart-inc]');
    const dec = e.target.closest('[data-cart-dec]');
    const rem = e.target.closest('[data-cart-remove]');
    if (inc) {
      state.cart[Number(inc.dataset.cartInc)].qty += 1;
    } else if (dec) {
      const idx = Number(dec.dataset.cartDec);
      state.cart[idx].qty -= 1;
      if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
    } else if (rem) {
      state.cart.splice(Number(rem.dataset.cartRemove), 1);
    } else {
      return;
    }
    persist();
    renderCart();
  });

  // Promo Code
  els.promoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = els.promoInput.value.trim().toUpperCase();
    if (!code) return;
    if (PROMO_CODES[code]) {
      state.promoCode = code;
      persist();
      renderCart();
      showToast(`Code ${code} applied`);
    } else {
      els.promoFeedback.textContent = 'Invalid code. Try WELCOME10 or WINTER20.';
      els.promoFeedback.className = 'promo-feedback error';
    }
  });

  // Wishlist Item Actions
  els.wishlistItems.addEventListener('click', (e) => {
    const rem = e.target.closest('[data-wish-remove]');
    const move = e.target.closest('[data-wish-move]');
    if (rem) {
      toggleWishlist(rem.dataset.wishRemove);
    } else if (move) {
      const p = getProductById(move.dataset.wishMove);
      if (!p) return;
      const defaultSize = p.sizes.includes('M') ? 'M' : p.sizes[0];
      addToCart(p.id, p.colors[0].name, defaultSize, 1);
      openCart();
    }
  });

  // Quick View Controls
  els.qvClose.addEventListener('click', closeAllOverlays);
  els.qvSwatches.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qv-color]');
    if (!btn) return;
    qvState.colorIdx = Number(btn.dataset.qvColor);
    const p = getProductById(qvState.productId);
    if (p) renderQvSelectors(p);
  });
  els.qvSizes.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qv-size]');
    if (!btn) return;
    qvState.size = btn.dataset.qvSize;
    const p = getProductById(qvState.productId);
    if (p) renderQvSelectors(p);
  });
  els.qvSizeGuideToggle.addEventListener('click', () => {
    els.qvSizeGuide.hidden = !els.qvSizeGuide.hidden;
  });
  els.qvQtyMinus.addEventListener('click', () => {
    if (qvState.qty > 1) {
      qvState.qty -= 1;
      els.qvQtyVal.textContent = String(qvState.qty);
    }
  });
  els.qvQtyPlus.addEventListener('click', () => {
    qvState.qty += 1;
    els.qvQtyVal.textContent = String(qvState.qty);
  });
  els.qvAddBtn.addEventListener('click', () => {
    const p = getProductById(qvState.productId);
    if (!p) return;
    addToCart(p.id, p.colors[qvState.colorIdx].name, qvState.size, qvState.qty);
    openCart();
  });
  els.qvWishlistBtn.addEventListener('click', () => {
    if (qvState.productId) toggleWishlist(qvState.productId);
  });

  // Footer size guide link opens first product quick view with size guide expanded
  els.footerSizeGuide.addEventListener('click', (e) => {
    e.preventDefault();
    openQuickView(PRODUCTS[0].id, true);
  });

  // Checkout
  els.checkoutOpenBtn.addEventListener('click', openCheckout);
  els.checkoutClose.addEventListener('click', closeAllOverlays);

  document.querySelectorAll('input[name="payment"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      document.querySelectorAll('.payment-option').forEach((lbl) => lbl.classList.remove('selected'));
      e.target.closest('.payment-option').classList.add('selected');
      els.cardFields.hidden = e.target.value !== 'card';
    });
  });

  els.checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const orderNum = `#NOR-${Math.floor(1000 + Math.random() * 9000)}`;
    const email = document.getElementById('co-email').value.trim();
    els.confirmOrderNum.textContent = orderNum;
    els.confirmEmail.textContent = email;

    state.cart = [];
    state.promoCode = null;
    persist();
    updateBadges();

    els.checkoutFormView.hidden = true;
    els.checkoutConfirmation.hidden = false;
    showToast(`Order ${orderNum} confirmed`);
  });

  els.confirmContinueBtn.addEventListener('click', () => {
    closeAllOverlays();
    els.checkoutForm.reset();
    scrollToCollection();
  });

  // Newsletter
  els.newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = els.newsletterEmail.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      els.newsletterFeedback.textContent = 'Please enter a valid email address.';
      els.newsletterFeedback.className = 'form-feedback error';
      return;
    }
    els.newsletterFeedback.textContent = 'Welcome to the Atelier List. Use WELCOME10 at checkout for 10% off.';
    els.newsletterFeedback.className = 'form-feedback success';
    els.newsletterEmail.value = '';
    showToast('Subscribed to the Atelier List');
  });

  // Escape Key closes modals/drawers/search
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllOverlays();
      if (!els.searchOverlay.hidden) toggleSearch(false);
    }
  });

  // Initial Render
  updateBadges();
  renderProducts();
})();
