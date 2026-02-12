import { AsyncLocalStorage } from 'async_hooks';

/**
 * @publicApi
 */
export class RequestContextStorage {
  private static readonly storage = new AsyncLocalStorage<Map<string, any>>();

  static getStore(): Map<string, any> | undefined {
    return this.storage.getStore();
  }

  static run<T>(callback: () => T): T {
    return this.storage.run(new Map<string, any>(), callback);
  }

  static get<T>(key: string): T | undefined {
    const store = this.getStore();
    return store ? store.get(key) : undefined;
  }

  static set<T>(key: string, value: T): void {
    const store = this.getStore();
    if (store) {
      store.set(key, value);
    }
  }
}
