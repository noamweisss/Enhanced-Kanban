const g = globalThis as any;

const fakeStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

// Node >= 22 exposes an experimental built-in localStorage that throws/breaks
// without --localstorage-file, so always override rather than fill-if-missing.
Object.defineProperty(g, 'localStorage', { value: fakeStorage, configurable: true });

if (!g.window) g.window = g;
Object.defineProperty(g.window, 'localStorage', { value: fakeStorage, configurable: true });

// Obsidian's runtime extends the Array/String prototypes; upstream code relies on it.
function def(proto: any, name: string, fn: (...args: any[]) => any) {
  if (!proto[name]) {
    Object.defineProperty(proto, name, { value: fn, configurable: true, writable: true });
  }
}
def(Array.prototype, 'first', function (this: any[]) {
  return this[0];
});
def(Array.prototype, 'last', function (this: any[]) {
  return this[this.length - 1];
});
def(Array.prototype, 'contains', function (this: any[], target: any) {
  return this.includes(target);
});
def(Array.prototype, 'remove', function (this: any[], target: any) {
  const idx = this.indexOf(target);
  if (idx !== -1) this.splice(idx, 1);
  return this;
});
def(Array.prototype, 'unique', function (this: any[]) {
  return [...new Set(this)];
});
def(String.prototype, 'contains', function (this: string, target: string) {
  return this.includes(target);
});

// Obsidian exposes a global `app`; upstream reads app.plugins for dataview detection.
if (!g.app) {
  g.app = {
    plugins: { enabledPlugins: new Set() },
    metadataCache: { getFirstLinkpathDest: () => null },
    vault: { getConfig: () => false },
  };
}

if (!g.activeWindow) g.activeWindow = g;
if (!g.activeDocument) g.activeDocument = {};
if (!g.createFragment) g.createFragment = () => ({});
