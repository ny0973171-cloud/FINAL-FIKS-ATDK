(function () {
  'use strict';

  const NS = (window.SILANSIA = window.SILANSIA || {});
  const DB_NAME = 'silansia_db';
  const DB_VERSION = 2;

  const STORES = [
    { name: 'users_petugas', keyPath: 'id', indexes: [{ name: 'username', keyPath: 'username', unique: true }] },
    { name: 'lansia_profiles', keyPath: 'id', indexes: [{ name: 'nik', keyPath: 'nik', unique: false }, { name: 'posbindu', keyPath: 'posbindu', unique: false }] },
    { name: 'pemeriksaan', keyPath: 'id', indexes: [{ name: 'lansiaId', keyPath: 'lansiaId', unique: false }, { name: 'tanggal', keyPath: 'tanggal', unique: false }] },
    { name: 'jadwal_posbindu', keyPath: 'id', indexes: [{ name: 'tanggal', keyPath: 'tanggal', unique: false }] },
    { name: 'tindak_lanjut', keyPath: 'id', indexes: [{ name: 'lansiaId', keyPath: 'lansiaId', unique: false }, { name: 'status', keyPath: 'status', unique: false }] },
    { name: 'self_care_logs', keyPath: 'id', indexes: [{ name: 'lansiaId', keyPath: 'lansiaId', unique: false }, { name: 'tanggal', keyPath: 'tanggal', unique: false }] },
    { name: 'medications', keyPath: 'id', indexes: [{ name: 'lansiaId', keyPath: 'lansiaId', unique: false }] },
    { name: 'edukasi_media', keyPath: 'id', indexes: [{ name: 'tipe', keyPath: 'tipe', unique: false }] },
    { name: 'cognitive_scores', keyPath: 'id', indexes: [{ name: 'lansiaId', keyPath: 'lansiaId', unique: false }] },
    { name: 'food_logs', keyPath: 'id', indexes: [{ name: 'lansiaId', keyPath: 'lansiaId', unique: false }, { name: 'tanggal', keyPath: 'tanggal', unique: false }] },
    { name: 'home_safety', keyPath: 'id', indexes: [{ name: 'lansiaId', keyPath: 'lansiaId', unique: false }, { name: 'tanggal', keyPath: 'tanggal', unique: false }] },
    { name: 'voice_notes', keyPath: 'id', indexes: [{ name: 'lansiaId', keyPath: 'lansiaId', unique: false }, { name: 'tanggal', keyPath: 'tanggal', unique: false }] }
  ];

  let dbInstance = null;

  function open() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (event) => {
        const db = event.target.result;
        STORES.forEach((def) => {
          if (!db.objectStoreNames.contains(def.name)) {
            const store = db.createObjectStore(def.name, { keyPath: def.keyPath });
            def.indexes.forEach((idx) => {
              store.createIndex(idx.name, idx.keyPath, { unique: idx.unique });
            });
          }
        });
      };
      req.onsuccess = (event) => {
        dbInstance = event.target.result;
        resolve(dbInstance);
      };
      req.onerror = () => reject(req.error || new Error('Gagal membuka IndexedDB'));
    });
  }

  async function withStore(storeName, mode, fn) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      const req = fn(store);
      tx.oncomplete = () => resolve(req ? req.result : undefined);
      tx.onerror = () => reject(tx.error || new Error(`Transaksi ${storeName} gagal`));
    });
  }

  async function getAll(storeName) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function getById(storeName, id) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function getByIndex(storeName, indexName, value) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const idx = tx.objectStore(storeName).index(indexName);
      const req = idx.getAll(value);
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  async function put(storeName, item) {
    await withStore(storeName, 'readwrite', (store) => store.put(item));
    return item;
  }

  async function putMany(storeName, items) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      items.forEach((item) => store.put(item));
      tx.oncomplete = () => resolve(items.length);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function remove(storeName, id) {
    return withStore(storeName, 'readwrite', (store) => store.delete(id));
  }

  async function clearStore(storeName) {
    return withStore(storeName, 'readwrite', (store) => store.clear());
  }

  async function clearAll() {
    for (const s of STORES) {
      await clearStore(s.name);
    }
  }

  async function exportAllJson() {
    const payload = {
      app: 'SILANSIA',
      version: DB_VERSION,
      exportedAt: new Date().toISOString(),
      stores: {}
    };
    for (const s of STORES) {
      payload.stores[s.name] = await getAll(s.name);
    }
    return payload;
  }

  async function importAllJson(payload) {
    if (!payload || !payload.stores || typeof payload.stores !== 'object') {
      throw new Error('Format file cadangan JSON tidak valid.');
    }
    await clearAll();
    for (const s of STORES) {
      const rows = payload.stores[s.name];
      if (Array.isArray(rows) && rows.length > 0) {
        await putMany(s.name, rows);
      }
    }
  }

  NS.db = {
    STORES,
    open,
    getAll,
    getById,
    getByIndex,
    put,
    putMany,
    remove,
    clearStore,
    clearAll,
    exportAllJson,
    importAllJson
  };
})();
