/* ==========================================================
   FINOLI · Store module
   Carga products.json y store.json
   ========================================================== */

const Store = (() => {
  let products = [];
  let storeInfo = null;
  let mpConfig = null;

  const listeners = new Set();
  const notify = () => listeners.forEach((cb) => cb());

  async function init() {
    try {
      const [productsRes, storeRes] = await Promise.all([
        fetch('data/products.json', { cache: 'no-store' }),
        fetch('data/store.json', { cache: 'no-store' }),
      ]);

      if (!productsRes.ok) throw new Error('No se pudo cargar products.json');
      if (!storeRes.ok) throw new Error('No se pudo cargar store.json');

      const productsData = await productsRes.json();
      const storeData = await storeRes.json();

      products = productsData.products || [];
      storeInfo = storeData.storeInfo;
      mpConfig = storeData.mercadoPago;

      notify();
      return true;
    } catch (err) {
      console.error('Error inicializando Store:', err);
      return false;
    }
  }

  function getProducts(filter = 'all') {
    if (filter === 'all') return products.filter((p) => p.available !== false);
    return products.filter((p) => p.category === filter && p.available !== false);
  }

  function getProductById(id) {
    return products.find((p) => p.id === id);
  }

  function getAllProducts() {
    return products;
  }

  function getStoreInfo() {
    return storeInfo;
  }

  function getMPConfig() {
    return mpConfig;
  }

  function isMPEnabled() {
    return !!(mpConfig && mpConfig.enabled && mpConfig.publicKey);
  }

  function subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  return {
    init,
    getProducts,
    getProductById,
    getAllProducts,
    getStoreInfo,
    getMPConfig,
    isMPEnabled,
    subscribe,
  };
})();
