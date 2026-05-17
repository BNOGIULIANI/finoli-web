/* ==========================================================
   FINOLI · Cart module
   Persistencia en localStorage
   ========================================================== */

const Cart = (() => {
  const STORAGE_KEY = 'finoli_cart_v1';
  let items = [];
  const listeners = new Set();
  const notify = () => listeners.forEach((cb) => cb(items));

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      items = raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('Error cargando carrito:', e);
      items = [];
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Error guardando carrito:', e);
    }
  }

  function add(product, size = null) {
    const key = size ? `${product.id}__${size}` : product.id;
    const existing = items.find((i) => i.key === key);

    if (existing) {
      existing.quantity += 1;
    } else {
      items.push({
        key,
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images?.[0] || '',
        category: product.category,
        size,
        quantity: 1,
      });
    }
    save();
    notify();
  }

  function remove(key) {
    items = items.filter((i) => i.key !== key);
    save();
    notify();
  }

  function clear() {
    items = [];
    save();
    notify();
  }

  function getItems() {
    return [...items];
  }

  function getTotal() {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  function getCount() {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }

  function subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  function buildWhatsAppMessage() {
    if (items.length === 0) return '';

    const lines = ['*¡Hola FINOLI!* 👋', '', 'Me interesa(n) esta(s) pieza(s):', ''];

    items.forEach((item) => {
      const sizeStr = item.size ? ` · Talle ${item.size}` : '';
      const qtyStr = item.quantity > 1 ? ` × ${item.quantity}` : '';
      lines.push(`▪️ *${item.name}*${sizeStr}${qtyStr}`);
      lines.push(`   $${item.price.toLocaleString('es-AR')}`);
    });

    lines.push('');
    lines.push(`*TOTAL: $${getTotal().toLocaleString('es-AR')}*`);
    lines.push('');
    lines.push('¿Está disponible? Coordino retiro en el local.');

    return lines.join('\n');
  }

  load();

  return {
    add,
    remove,
    clear,
    getItems,
    getTotal,
    getCount,
    subscribe,
    buildWhatsAppMessage,
  };
})();
