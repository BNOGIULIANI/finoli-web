/* ==========================================================
   FINOLI · Admin Panel
   Gestión de productos con LocalStorage + export JSON
   ========================================================== */

// ============ Configuración ============
const ADMIN_PASSWORD = 'finoli2025'; // ⚠️ Cambiar en producción
const STORAGE_KEY = 'finoli_admin_products_v1';
const AUTH_KEY = 'finoli_admin_auth_v1';

// ============ State ============
let products = [];
let editingId = null;

// ============ DOM ============
const $loginScreen = document.getElementById('login-screen');
const $adminPanel = document.getElementById('admin-panel');
const $loginBtn = document.getElementById('login-btn');
const $logoutBtn = document.getElementById('logout-btn');
const $passwordInput = document.getElementById('password');
const $form = document.getElementById('product-form');
const $formTitle = document.getElementById('form-title');
const $cancelBtn = document.getElementById('cancel-btn');
const $saveBtn = document.getElementById('save-btn');
const $list = document.getElementById('admin-list');
const $productCount = document.getElementById('product-count');
const $search = document.getElementById('search');
const $exportBtn = document.getElementById('export-btn');

// ============ Auth ============
function isAuthenticated() {
  return sessionStorage.getItem(AUTH_KEY) === 'true';
}

function login() {
  const pwd = $passwordInput.value;
  if (pwd === ADMIN_PASSWORD) {
    sessionStorage.setItem(AUTH_KEY, 'true');
    showPanel();
  } else {
    alert('Contraseña incorrecta');
    $passwordInput.value = '';
    $passwordInput.focus();
  }
}

function logout() {
  sessionStorage.removeItem(AUTH_KEY);
  $loginScreen.hidden = false;
  $adminPanel.hidden = true;
  $passwordInput.value = '';
}

function showPanel() {
  $loginScreen.hidden = true;
  $adminPanel.hidden = false;
  loadProducts();
}

$loginBtn?.addEventListener('click', login);
$passwordInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') login();
});
$logoutBtn?.addEventListener('click', logout);

// ============ Productos ============
async function loadProducts() {
  // Intenta primero LocalStorage (cambios sin guardar), si no, fetch products.json
  const local = localStorage.getItem(STORAGE_KEY);
  if (local) {
    try {
      products = JSON.parse(local);
      renderList();
      return;
    } catch (e) {
      console.error('Local storage corrupto, recargando del JSON', e);
    }
  }

  // Cargar desde JSON
  try {
    const res = await fetch('data/products.json', { cache: 'no-store' });
    const data = await res.json();
    products = data.products || [];
    saveLocal();
    renderList();
  } catch (e) {
    console.error('Error cargando productos:', e);
    products = [];
    renderList();
  }
}

function saveLocal() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function generateId(name, category) {
  const cleanName = (name || 'producto')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .substring(0, 30);
  const timestamp = Date.now().toString(36);
  return `${cleanName}-${timestamp}`;
}

function todayString() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

// ============ Render ============
function renderList(filter = '') {
  const term = filter.toLowerCase().trim();
  const filtered = term
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          (p.category || '').toLowerCase().includes(term)
      )
    : products;

  $productCount.textContent = products.length;

  if (filtered.length === 0) {
    $list.innerHTML = `<p style="color: var(--warm); font-style: italic; padding: 1rem 0;">No hay piezas ${term ? 'que coincidan' : 'todavía'}.</p>`;
    return;
  }

  $list.innerHTML = filtered
    .map((p) => {
      const img = p.images?.[0] || placeholder(p);
      return `
        <div class="admin-list-item">
          <img src="${escapeHTML(img)}" alt="" />
          <div class="info">
            <div class="name">
              ${escapeHTML(p.name)}
              ${p.available === false ? '<span style="color: var(--accent); font-size: 0.75rem; margin-left: 0.5rem;">VENDIDO</span>' : ''}
            </div>
            <div class="meta">
              ${escapeHTML(p.category || '—')} · $${formatPrice(p.price)}
              ${p.sizes?.length ? ' · ' + p.sizes.join(', ') : ''}
            </div>
          </div>
          <div class="actions">
            <button class="btn btn-ghost btn-sm" data-edit="${escapeHTML(p.id)}">Editar</button>
            <button class="btn btn-danger btn-sm" data-delete="${escapeHTML(p.id)}">Borrar</button>
          </div>
        </div>
      `;
    })
    .join('');

  $list.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => editProduct(btn.dataset.edit));
  });
  $list.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => deleteProduct(btn.dataset.delete));
  });
}

function placeholder(p) {
  const initial = (p.name || 'F').charAt(0).toUpperCase();
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 130'><rect fill='%23E8DEC6' width='100' height='130'/><text x='50' y='80' font-size='40' fill='%231E47B5' text-anchor='middle' font-family='Georgia,serif' font-style='italic'>${initial}</text></svg>`;
  return `data:image/svg+xml;utf8,${svg}`;
}

function formatPrice(n) {
  return Number(n || 0).toLocaleString('es-AR');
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

// ============ CRUD ============
function clearForm() {
  $form.reset();
  document.getElementById('product-id').value = '';
  document.getElementById('dateAdded').value = todayString();
  editingId = null;
  $formTitle.textContent = 'Agregar nueva pieza';
  $cancelBtn.hidden = true;
  $saveBtn.textContent = 'Guardar pieza';
}

function editProduct(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;

  editingId = id;
  $formTitle.textContent = `Editar: ${p.name}`;
  $cancelBtn.hidden = false;
  $saveBtn.textContent = 'Actualizar pieza';

  document.getElementById('product-id').value = p.id;
  document.getElementById('name').value = p.name || '';
  document.getElementById('category').value = p.category || '';
  document.getElementById('price').value = p.price || '';
  document.getElementById('sizes').value = (p.sizes || []).join(', ');
  document.getElementById('colors').value = (p.colors || []).join(', ');
  document.getElementById('material').value = p.material || '';
  document.getElementById('condition').value = p.condition || '';
  document.getElementById('description').value = p.description || '';
  document.getElementById('images').value = (p.images || []).join('\n');
  document.getElementById('available').value = p.available === false ? 'false' : 'true';
  document.getElementById('dateAdded').value = p.dateAdded || todayString();

  // Scroll arriba
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteProduct(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  if (!confirm(`¿Borrar "${p.name}"? Esta acción no se puede deshacer.`)) return;
  products = products.filter((x) => x.id !== id);
  saveLocal();
  renderList($search.value);
  if (editingId === id) clearForm();
}

$cancelBtn?.addEventListener('click', clearForm);

$form?.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const category = document.getElementById('category').value;
  const price = parseFloat(document.getElementById('price').value);
  const sizesRaw = document.getElementById('sizes').value.trim();
  const colorsRaw = document.getElementById('colors').value.trim();
  const material = document.getElementById('material').value.trim();
  const condition = document.getElementById('condition').value;
  const description = document.getElementById('description').value.trim();
  const imagesRaw = document.getElementById('images').value.trim();
  const available = document.getElementById('available').value === 'true';
  const dateAdded = document.getElementById('dateAdded').value || todayString();

  if (!name || !category || !price) {
    alert('Faltan campos obligatorios: nombre, categoría y precio.');
    return;
  }

  const id = editingId || generateId(name, category);

  const product = {
    id,
    name,
    category,
    price,
    sizes: sizesRaw ? sizesRaw.split(',').map((s) => s.trim()).filter(Boolean) : [],
    colors: colorsRaw ? colorsRaw.split(',').map((s) => s.trim()).filter(Boolean) : [],
    material,
    condition,
    description,
    images: imagesRaw ? imagesRaw.split('\n').map((s) => s.trim()).filter(Boolean) : [],
    available,
    stock: 1,
    dateAdded,
    paymentMethods: ['whatsapp', 'mercadoPago'],
  };

  if (editingId) {
    const idx = products.findIndex((p) => p.id === editingId);
    if (idx !== -1) products[idx] = product;
  } else {
    products.unshift(product);
  }

  saveLocal();
  renderList($search.value);
  clearForm();

  // Feedback
  showFlash(editingId ? 'Pieza actualizada ✓' : 'Pieza agregada ✓');
});

// ============ Búsqueda ============
$search?.addEventListener('input', (e) => renderList(e.target.value));

// ============ Export JSON ============
$exportBtn?.addEventListener('click', () => {
  const data = {
    _instructions: 'Para agregar/editar productos: usar el panel admin en /admin.html',
    products,
  };
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'products.json';
  a.click();
  URL.revokeObjectURL(url);
  showFlash('Archivo descargado. Subilo a GitHub en data/products.json');
});

// ============ Flash messages ============
function showFlash(msg) {
  const flash = document.createElement('div');
  flash.textContent = msg;
  flash.style.cssText = `
    position: fixed;
    top: 1rem;
    right: 1rem;
    background: var(--ink);
    color: var(--cream);
    padding: 0.85rem 1.5rem;
    border-radius: 4px;
    font-size: 0.9rem;
    z-index: 1000;
    box-shadow: var(--shadow-md);
    animation: slideIn 0.3s ease;
  `;
  document.body.appendChild(flash);
  setTimeout(() => {
    flash.style.opacity = '0';
    flash.style.transition = 'opacity 0.3s';
    setTimeout(() => flash.remove(), 300);
  }, 3000);
}

// ============ Init ============
if (isAuthenticated()) {
  showPanel();
}

// Inicializar fecha
document.getElementById('dateAdded').value = todayString();
