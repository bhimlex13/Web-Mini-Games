export class Router {
  constructor() {
    this._routes = new Map();
    this._onChange = null;
    this._handleHashChange = this._handleHashChange.bind(this);
  }

  register(pattern, handler) {
    this._routes.set(pattern, handler);
  }

  start() {
    window.addEventListener('hashchange', this._handleHashChange);
    this._handleHashChange();
  }

  stop() {
    window.removeEventListener('hashchange', this._handleHashChange);
  }

  navigateTo(hash) {
    if (location.hash !== hash) {
      location.hash = hash;
    } else {
      this._handleHashChange();
    }
  }

  get currentHash() {
    return location.hash || '#menu';
  }

  _handleHashChange() {
    const hash = location.hash || '#menu';
    for (const [pattern, handler] of this._routes) {
      if (pattern instanceof RegExp) {
        const match = hash.match(pattern);
        if (match) {
          handler(match);
          return;
        }
      } else if (pattern === hash) {
        handler(null);
        return;
      }
    }
    const defaultHandler = this._routes.get('#menu');
    if (defaultHandler) defaultHandler(null);
  }
}
