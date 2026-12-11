// Storage API for saving projects and other data in a single IndexedDB database
const DB_NAME = "GameLibPlaygroundDB";
const DB_VERSION = 1;

const STORES = Object.freeze({
  PROJECTS: "projects",
  ASSETS: "assets",
  APPDATA: "appdata"
});

function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("IndexedDB request failed"));
  });
}

function transactionToPromise(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error("IndexedDB transaction failed"));
    transaction.onabort = () => reject(transaction.error || new Error("IndexedDB transaction aborted"));
  });
}

class Storage {
  static DB_NAME = DB_NAME;
  static DB_VERSION = DB_VERSION;
  static STORES = STORES;

  static #db = null;
  static #openPromise = null;

  constructor() {}

  static makeAssetKey(projectId, assetId) {
    return `${projectId}:${assetId}`;
  }

  static async init() {
    if (this.#db) {
      return this.#db;
    }

    if (this.#openPromise) {
      return this.#openPromise;
    }

    if (typeof indexedDB === "undefined") {
      throw new Error("IndexedDB is not supported in this browser environment.");
    }

    this.#openPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;

        if (!db.objectStoreNames.contains(STORES.PROJECTS)) {
          const projectStore = db.createObjectStore(STORES.PROJECTS, { keyPath: "id" });
          projectStore.createIndex("updatedAt", "metadata.updatedAt", { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.ASSETS)) {
          const assetStore = db.createObjectStore(STORES.ASSETS, { keyPath: "key" });
          assetStore.createIndex("projectId", "projectId", { unique: false });
        }

        if (!db.objectStoreNames.contains(STORES.APPDATA)) {
          db.createObjectStore(STORES.APPDATA, { keyPath: "key" });
        }
      };

      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          if (this.#db === db) {
            this.#db = null;
          }
        };
        this.#db = db;
        this.#openPromise = null;
        resolve(db);
      };

      request.onerror = () => {
        this.#openPromise = null;
        reject(request.error || new Error(`Failed to open IndexedDB database "${DB_NAME}"`));
      };

      request.onblocked = () => {
        this.#openPromise = null;
        reject(new Error(`Opening IndexedDB database "${DB_NAME}" was blocked by another tab.`));
      };
    });

    return this.#openPromise;
  }

  static async getDB() {
    if (this.#db) {
      return this.#db;
    }
    return this.init();
  }

  static async saveProject(projectRecord, assetBlobs = null, deletedAssetIds = []) {
    if (!projectRecord || !projectRecord.id) {
      throw new Error("Cannot save project without a valid project id.");
    }

    const db = await this.getDB();
    const tx = db.transaction([STORES.PROJECTS, STORES.ASSETS], "readwrite");
    const projectStore = tx.objectStore(STORES.PROJECTS);
    const assetStore = tx.objectStore(STORES.ASSETS);

    projectStore.put(projectRecord);

    if (assetBlobs) {
      const entries = assetBlobs instanceof Map
        ? assetBlobs.entries()
        : Object.entries(assetBlobs);

      for (const [assetId, blob] of entries) {
        if (blob instanceof Blob) {
          assetStore.put({
            key: this.makeAssetKey(projectRecord.id, assetId),
            projectId: projectRecord.id,
            assetId,
            blob,
            updatedAt: Date.now()
          });
        }
      }
    }

    if (Array.isArray(deletedAssetIds)) {
      for (const assetId of deletedAssetIds) {
        assetStore.delete(this.makeAssetKey(projectRecord.id, assetId));
      }
    }

    await transactionToPromise(tx);
    return projectRecord.id;
  }

  static async loadProject(projectId) {
    if (!projectId) {
      return null;
    }

    const db = await this.getDB();
    const tx = db.transaction([STORES.PROJECTS, STORES.ASSETS], "readonly");
    const projectStore = tx.objectStore(STORES.PROJECTS);
    const assetStore = tx.objectStore(STORES.ASSETS);

    const projectRecord = await requestToPromise(projectStore.get(projectId));
    if (!projectRecord) {
      await transactionToPromise(tx);
      return null;
    }

    const assetRecords = await requestToPromise(
      assetStore.index("projectId").getAll(projectId)
    );

    await transactionToPromise(tx);

    const blobs = new Map();
    for (const record of assetRecords) {
      if (record && record.assetId && record.blob instanceof Blob) {
        blobs.set(record.assetId, record.blob);
      }
    }

    return {
      project: projectRecord,
      blobs
    };
  }

  static async listProjects() {
    const db = await this.getDB();
    const tx = db.transaction([STORES.PROJECTS], "readonly");
    const projectStore = tx.objectStore(STORES.PROJECTS);
    const records = await requestToPromise(projectStore.getAll());
    await transactionToPromise(tx);

    return records
      .map((record) => ({
        id: record.id,
        engineType: record.engineType || "3d",
        scriptingMode: record.scriptingMode || "visual",
        metadata: record.metadata || {},
        config: record.config || {}
      }))
      .sort((a, b) => (b.metadata.updatedAt || 0) - (a.metadata.updatedAt || 0));
  }

  static async deleteProject(projectId) {
    if (!projectId) {
      return;
    }

    const db = await this.getDB();
    const tx = db.transaction([STORES.PROJECTS, STORES.ASSETS], "readwrite");
    const projectStore = tx.objectStore(STORES.PROJECTS);
    const assetStore = tx.objectStore(STORES.ASSETS);

    projectStore.delete(projectId);

    const assetKeys = await requestToPromise(
      assetStore.index("projectId").getAllKeys(projectId)
    );
    for (const key of assetKeys) {
      assetStore.delete(key);
    }

    await transactionToPromise(tx);
  }

  static async saveAsset(projectId, assetId, blob) {
    if (!projectId || !assetId || !(blob instanceof Blob)) {
      throw new Error("saveAsset requires projectId, assetId, and a valid Blob.");
    }

    const db = await this.getDB();
    const tx = db.transaction([STORES.ASSETS], "readwrite");
    const assetStore = tx.objectStore(STORES.ASSETS);

    assetStore.put({
      key: this.makeAssetKey(projectId, assetId),
      projectId,
      assetId,
      blob,
      updatedAt: Date.now()
    });

    await transactionToPromise(tx);
  }

  static async getAsset(projectId, assetId) {
    if (!projectId || !assetId) {
      return null;
    }

    const db = await this.getDB();
    const tx = db.transaction([STORES.ASSETS], "readonly");
    const assetStore = tx.objectStore(STORES.ASSETS);

    const record = await requestToPromise(
      assetStore.get(this.makeAssetKey(projectId, assetId))
    );
    await transactionToPromise(tx);

    return record && record.blob instanceof Blob ? record.blob : null;
  }

  static async deleteAsset(projectId, assetId) {
    if (!projectId || !assetId) {
      return;
    }

    const db = await this.getDB();
    const tx = db.transaction([STORES.ASSETS], "readwrite");
    const assetStore = tx.objectStore(STORES.ASSETS);

    assetStore.delete(this.makeAssetKey(projectId, assetId));
    await transactionToPromise(tx);
  }

  static async setItem(key, value) {
    const normalizedKey = String(key);
    const db = await this.getDB();
    const tx = db.transaction([STORES.APPDATA], "readwrite");
    const appDataStore = tx.objectStore(STORES.APPDATA);

    appDataStore.put({
      key: normalizedKey,
      value,
      updatedAt: Date.now()
    });

    await transactionToPromise(tx);
  }

  static async getItem(key, defaultValue = null) {
    const normalizedKey = String(key);
    const db = await this.getDB();
    const tx = db.transaction([STORES.APPDATA], "readonly");
    const appDataStore = tx.objectStore(STORES.APPDATA);

    const record = await requestToPromise(appDataStore.get(normalizedKey));
    await transactionToPromise(tx);

    return record !== undefined ? record.value : defaultValue;
  }

  static async removeItem(key) {
    const normalizedKey = String(key);
    const db = await this.getDB();
    const tx = db.transaction([STORES.APPDATA], "readwrite");
    const appDataStore = tx.objectStore(STORES.APPDATA);

    appDataStore.delete(normalizedKey);
    await transactionToPromise(tx);
  }
}

export { Storage };
