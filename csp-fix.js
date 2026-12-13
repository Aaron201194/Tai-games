(function () {
  function dataToBlobUrl(dataUrl) {
    const comma = dataUrl.indexOf(',');
    if (comma === -1) return dataUrl;
    const raw = dataUrl.slice(comma + 1);
    const code = dataUrl.includes(';base64,') ? atob(raw) : decodeURIComponent(raw);
    const blob = new Blob([code], { type: 'application/javascript' });
    return URL.createObjectURL(blob);
  }

  // Rewrite <script src="data:..."> to <script src="blob:...">
  const origSetAttribute = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (name, value) {
    if (
      this.tagName === 'SCRIPT' &&
      name.toLowerCase() === 'src' &&
      typeof value === 'string' &&
      value.startsWith('data:application/javascript')
    ) {
      value = dataToBlobUrl(value);
    }
    return origSetAttribute.call(this, name, value);
  };

  const srcDesc = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src');
  if (srcDesc && srcDesc.set) {
    Object.defineProperty(HTMLScriptElement.prototype, 'src', {
      get: srcDesc.get,
      set: function (value) {
        if (typeof value === 'string' && value.startsWith('data:application/javascript')) {
          value = dataToBlobUrl(value);
        }
        return srcDesc.set.call(this, value);
      }
    });
  }
})();