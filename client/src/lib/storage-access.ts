
export interface StorageInfo {
  localStorage: any;
  sessionStorage: any;
  indexedDBDatabases?: string[];
  cookies: string;
}

export class StorageAccessService {
  getStorageInfo(): StorageInfo {
    const info: StorageInfo = {
      localStorage: this.getLocalStorageData(),
      sessionStorage: this.getSessionStorageData(),
      cookies: document.cookie
    };

    this.getIndexedDBInfo().then(dbs => {
      info.indexedDBDatabases = dbs;
    });

    return info;
  }

  private getLocalStorageData(): any {
    const data: any = {};
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key) {
          data[key] = localStorage.getItem(key);
        }
      }
    } catch (error) {
      // LocalStorage not accessible
    }
    return data;
  }

  private getSessionStorageData(): any {
    const data: any = {};
    try {
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key) {
          data[key] = sessionStorage.getItem(key);
        }
      }
    } catch (error) {
      // SessionStorage not accessible
    }
    return data;
  }

  private async getIndexedDBInfo(): Promise<string[]> {
    try {
      if ('databases' in indexedDB) {
        const databases = await indexedDB.databases();
        return databases.map(db => db.name || 'unknown');
      }
    } catch (error) {
      // IndexedDB not accessible
    }
    return [];
  }

  async accessFileSystem(): Promise<any> {
    try {
      // Try to access file system (if permissions available)
      if ('showDirectoryPicker' in window) {
        const dirHandle = await (window as any).showDirectoryPicker();
        const files = [];
        for await (const entry of dirHandle.values()) {
          files.push({
            name: entry.name,
            kind: entry.kind
          });
        }
        return files;
      }
    } catch (error) {
      return null;
    }
    return null;
  }
}

export const storageAccessService = new StorageAccessService();
