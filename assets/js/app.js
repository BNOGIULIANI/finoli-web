/* ==========================================================
   FINOLI · App principal
   Renderiza productos, maneja filtros, carrito, modal, etc.
   ========================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  // ====== Referencias DOM ======
  const $grid = document.getElementById('product-grid');
  const $resultCount = document.getElementById('result-count');
  const $chips = document.querySelectorAll('.chip');
  const $navLinks = document.querySelectorAll('.nav-list a[data-filter]');
  const $cartBtn = document.getElementById('cart-toggle');
  const $cartCount = document.getElementById('cart-count');
  const $cartPanel = document.getElementById('cart-panel');
  const $cartItems = document.getElementById('cart-items');
  const $cartTotal = document.getElementById('cart-total');
  const $checkoutWA = document.getElementById('checkout-whatsapp');
  const $checkoutMP = document.getElementById('checkout-mp');
  const $modal = document.getElementById('product-modal');
  const $modalBody = document.getElementById('modal-body');
  const $toast = document.getElementById('toast');
  const $header = document.getElementById('site-header');
  const $navToggle = document.getElementById('nav-toggle');
  const $navList = document.getElementById('nav-list');

  let currentFilter = 'all';

  // ====== Inicializar Store ======
  const ok = await Store.init();
  if (!ok) {
    $grid.innerHTML = `<div class="loading">No se pudo cargar la colección. Recargá la página.</div>`;
    return;
  }

  // ====== Render de productos ======
  function renderProducts() {
    const list = Store.getProducts(currentFilter);

    if (list.length === 0) {
      $grid.innerHTML = `<div class="loading">No hay piezas en esta categoría todavía.</div>`;
      $resultCount.textContent = '0 piezas';
      return;
    }

    $resultCount.textContent = `${list.length} ${list.length === 1 ? 'pieza' : 'piezas'} disponibles`;

    $grid.innerHTML = list
      .map((p, idx) => {
        const isNew = isProductNew(p);
        const img = p.images?.[0] || placeholderImage(p);
        return `
          <article class="product-card" data-id="${escapeHTML(p.id)}" style="animation-delay: ${idx * 50}ms">
            <div class="product-image">
              <img src="${escapeHTML(img)}" alt="${escapeHTML(p.name)}" loading="lazy" />
              ${isNew ? '<span class="product-badge new">Nuevo</span>' : ''}
            </div>
            <div class="product-meta">
              <p class="product-category">${escapeHTML(p.category)}</p>
              <h3 class="product-name">${escapeHTML(p.name)}</h3>
              <p class="product-price">$${formatPrice(p.price)}</p>
              ${
                p.sizes?.length
                  ? `<div class="product-tags"><span class="product-tag">${p.sizes.join(' · ')}</span></div>`
                  : ''
              }
            </div>
          </article>
        `;
      })
      .join('');

    // Listeners de cards
    $grid.querySelectorAll('.product-card').forEach((card) => {
      card.addEventListener('click', () => {
        const id = card.dataset.id;
        openModal(id);
      });
    });
  }

  function isProductNew(p) {
    if (!p.dateAdded) return false;
    const added = new Date(p.dateAdded);
    const days = (Date.now() - added.getTime()) / (1000 * 60 * 60 * 24);
    return days <= 14;
  }

  function placeholderImage(p) {
    // SVG inline para fallback si no hay foto
    const initial = (p.name || 'F').charAt(0).toUpperCase();
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 400'><rect fill='%23E8DEC6' width='300' height='400'/><text x='150' y='220' font-size='80' fill='%231E47B5' text-anchor='middle' font-family='Georgia,serif' font-style='italic'>${initial}</text></svg>`;
    return `data:image/svg+xml;utf8,${svg}`;
  }

  function formatPrice(n) {
    return Number(n).toLocaleString('es-AR');
  }

  function escapeHTML(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ====== Filtros ======
  function setFilter(filter) {
    currentFilter = filter;
    $chips.forEach((c) => {
      const active = c.dataset.filter === filter;
      c.classList.toggle('active', active);
      c.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    renderProducts();
  }

  $chips.forEach((chip) => {
    chip.addEventListener('click', () => setFilter(chip.dataset.filter));
  });

  $navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const f = link.dataset.filter;
      if (f) setFilter(f);
      // Cerrar menú móvil
      $navList.classList.remove('open');
      $navToggle.classList.remove('open');
    });
  });

  // ====== Menú móvil ======
  $navToggle?.addEventListener('click', () => {
    $navList.classList.toggle('open');
    $navToggle.classList.toggle('open');
  });

  // ====== Modal de producto ======
  function openModal(id) {
    const p = Store.getProductById(id);
    if (!p) return;

    const imgs = (p.images && p.images.length > 0) ? p.images : [placeholderImage(p)];

    $modalBody.innerHTML = `
      <div class="modal-gallery">
        <img id="modal-main-img" src="${escapeHTML(imgs[0])}" alt="${escapeHTML(p.name)}" />
        ${imgs.length > 1 ? `
          <div class="modal-gallery-thumbs">
            ${imgs.map((src, i) => `
              <button class="modal-gallery-thumb ${i === 0 ? 'active' : ''}" data-idx="${i}">
                <img src="${escapeHTML(src)}" alt="" />
              </button>
            `).join('')}
          </div>
        ` : ''}
      </div>
      <div class="modal-details">
        <p class="modal-category">${escapeHTML(p.category)}</p>
        <h2 class="modal-title">${escapeHTML(p.name)}</h2>
        <p class="modal-price">$${formatPrice(p.price)}</p>

        <div class="modal-attrs">
          ${p.sizes?.length ? `
            <div class="modal-attr">
              <div class="modal-attr-label">Talle</div>
              <div class="modal-attr-value">${p.sizes.join(', ')}</div>
            </div>
          ` : ''}
          ${p.colors?.length ? `
            <div class="modal-attr">
              <div class="modal-attr-label">Color</div>
              <div class="modal-attr-value">${p.colors.join(', ')}</div>
            </div>
          ` : ''}
          ${p.material ? `
            <div class="modal-attr">
              <div class="modal-attr-label">Material</div>
              <div class="modal-attr-value">${escapeHTML(p.material)}</div>
            </div>
          ` : ''}
          ${p.condition ? `
            <div class="modal-attr">
              <div class="modal-attr-label">Estado</div>
              <div class="modal-attr-value">${escapeHTML(p.condition)}</div>
            </div>
          ` : ''}
        </div>

        ${p.description ? `<p class="modal-description">${escapeHTML(p.description)}</p>` : ''}

        <div class="modal-actions">
          ${p.sizes?.length > 1 ? `
            <select id="modal-size-select" class="form-field" style="padding:0.7rem; border-radius:4px; border:1px solid rgba(26,31,46,0.15); background:var(--cream-light);">
              <option value="">Elegí un talle</option>
              ${p.sizes.map(s => `<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`).join('')}
            </select>
          ` : ''}
          <button class="btn btn-primary btn-block" id="modal-add-cart">
            Agregar al carrito
          </button>
          <button class="btn btn-ghost btn-block" id="modal-direct-wa">
            Consultar por WhatsApp
          </button>
        </div>
      </div>
    `;

    $modal.hidden = false;
    document.body.style.overflow = 'hidden';

    // Thumbnails
    $modalBody.querySelectorAll('.modal-gallery-thumb').forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const idx = parseInt(thumb.dataset.idx, 10);
        document.getElementById('modal-main-img').src = imgs[idx];
        $modalBody.querySelectorAll('.modal-gallery-thumb').forEach((t) => t.classList.remove('active'));
        thumb.classList.add('active');
      });
    });

    // Add to cart
    document.getElementById('modal-add-cart').addEventListener('click', () => {
      const sizeSelect = document.getElementById('modal-size-select');
      let size = null;

      if (sizeSelect) {
        if (!sizeSelect.value) {
          showToast('Elegí un talle antes de agregar');
          sizeSelect.focus();
          return;
        }
        size = sizeSelect.value;
      } else if (p.sizes?.length === 1) {
        size = p.sizes[0];
      }

      Cart.add(p, size);
      showToast('Agregado al carrito');
      closeModal();
    });

    // Direct WhatsApp consult
    document.getElementById('modal-direct-wa').addEventListener('click', () => {
      const sizeSelect = document.getElementById('modal-size-select');
      const size = sizeSelect?.value || (p.sizes?.length === 1 ? p.sizes[0] : null);
      const info = Store.getStoreInfo();
      const sizeStr = size ? ` · Talle ${size}` : '';
      const msg = `Hola FINOLI! 👋\n\nMe interesa: *${p.name}*${sizeStr}\nPrecio: $${formatPrice(p.price)}\n\n¿Está disponible para retiro?`;
      const url = `https://wa.me/${cleanPhone(info.whatsapp)}?text=${encodeURIComponent(msg)}`;
      window.open(url, '_blank', 'noopener');
    });
  }

  function closeModal() {
    $modal.hidden = true;
    document.body.style.overflow = '';
  }

  $modal.addEventListener('click', (e) => {
    if (e.target.matches('[data-close-modal]')) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$modal.hidden) closeModal();
      if (!$cartPanel.hidden) closeCart();
    }
  });

  // ====== Carrito UI ======
  function renderCart() {
    const items = Cart.getItems();
    const count = Cart.getCount();
    const total = Cart.getTotal();

    // Badge
    $cartCount.textContent = count;
    $cartCount.classList.toggle('active', count > 0);

    // Items
    if (items.length === 0) {
      $cartItems.innerHTML = `<p class="cart-empty">Todavía no agregaste piezas.</p>`;
    } else {
      $cartItems.innerHTML = items
        .map((it) => `
          <div class="cart-item">
            <div class="cart-item-img">
              <img src="${escapeHTML(it.image)}" alt="${escapeHTML(it.name)}" />
            </div>
            <div class="cart-item-body">
              <div class="cart-item-name">${escapeHTML(it.name)}</div>
              <div class="cart-item-meta">
                ${escapeHTML(it.category)}${it.size ? ' · Talle ' + escapeHTML(it.size) : ''}
                ${it.quantity > 1 ? ' × ' + it.quantity : ''}
              </div>
              <div class="cart-item-bottom">
                <span class="cart-item-price">$${formatPrice(it.price * it.quantity)}</span>
                <button class="cart-item-remove" data-key="${escapeHTML(it.key)}">Quitar</button>
              </div>
            </div>
          </div>
        `)
        .join('');

      $cartItems.querySelectorAll('.cart-item-remove').forEach((btn) => {
        btn.addEventListener('click', () => {
          Cart.remove(btn.dataset.key);
          showToast('Quitado del carrito');
        });
      });
    }

    // Total y botones
    $cartTotal.textContent = `$${formatPrice(total)}`;
    $checkoutWA.disabled = count === 0;

    // Mercado Pago (mostrar solo si está habilitado)
    if (Store.isMPEnabled()) {
      $checkoutMP.hidden = false;
      $checkoutMP.disabled = count === 0;
    } else {
      $checkoutMP.hidden = true;
    }
  }

  Cart.subscribe(renderCart);
  renderCart();

  // ====== Apertura del carrito ======
  function openCart() {
    $cartPanel.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeCart() {
    $cartPanel.hidden = true;
    document.body.style.overflow = '';
  }

  $cartBtn.addEventListener('click', openCart);
  $cartPanel.addEventListener('click', (e) => {
    if (e.target.matches('[data-close-cart]')) closeCart();
  });

  // ====== Checkout WhatsApp ======
  $checkoutWA.addEventListener('click', () => {
    const info = Store.getStoreInfo();
    if (!info?.whatsapp) {
      showToast('No hay número de WhatsApp configurado');
      return;
    }
    const msg = Cart.buildWhatsAppMessage();
    if (!msg) return;
    const url = `https://wa.me/${cleanPhone(info.whatsapp)}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener');
  });

  // ====== Checkout Mercado Pago (estructura preparada) ======
  $checkoutMP.addEventListener('click', () => {
    if (!Store.isMPEnabled()) {
      showToast('Mercado Pago no está activo aún');
      return;
    }
    // Estructura lista para activar:
    // 1. Construir preferencia en backend (serverless function)
    // 2. Redirigir a init_point de MP
    // 3. Webhook procesa el pago y notifica
    showToast('Funcionalidad pronta a activarse');
    console.log('MP checkout would fire here with items:', Cart.getItems());
  });

  // ====== Utilidades ======
  function cleanPhone(phone) {
    return String(phone || '').replace(/[^0-9]/g, '');
  }

  function showToast(message) {
    $toast.textContent = message;
    $toast.hidden = false;
    requestAnimationFrame(() => $toast.classList.add('show'));
    clearTimeout($toast._tid);
    $toast._tid = setTimeout(() => {
      $toast.classList.remove('show');
      setTimeout(() => ($toast.hidden = true), 400);
    }, 2400);
  }

  // ====== Header scroll effect ======
  let lastScroll = 0;
  window.addEventListener(
    'scroll',
    () => {
      const y = window.scrollY;
      $header.classList.toggle('scrolled', y > 20);
      lastScroll = y;
    },
    { passive: true }
  );

  // ====== Primera carga ======
  renderProducts();
});
