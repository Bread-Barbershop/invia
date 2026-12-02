const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

function decodeEntities(text = '') {
  return String(text)
    .replace(/&#13;/g, '\r')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');
}

function parseAttributes(attrText = '') {
  const attrs = new Map();
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let match;
  while ((match = re.exec(attrText))) {
    const key = match[1].toLowerCase();
    const rawVal = match[2] ?? match[3] ?? match[4] ?? '';
    attrs.set(key, decodeEntities(rawVal));
  }
  return attrs;
}

class TextNode {
  constructor(text, parent = null) {
    this.text = decodeEntities(text);
    this.parentNode = parent;
    this.nodeType = 3;
  }
  get textContent() {
    return this.text;
  }
}

function toCamel(name) {
  return name.replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
}

export class MiniElement {
  constructor(tagName, attrs = new Map(), ownerDocument = null) {
    this.tagName = tagName.toUpperCase();
    this.nodeType = 1;
    this.attrs = attrs;
    this.children = [];
    this.childNodes = [];
    this.parentNode = null;
    this.ownerDocument = ownerDocument;
    this.listeners = new Map();
    this.type = attrs.get('type') || '';
    this.onclick = null;
    this._value = attrs.has('value') ? attrs.get('value') : '';
    this._textContent = null;
  }

  get id() {
    return this.attrs.get('id') || '';
  }

  set id(v) {
    this.attrs.set('id', String(v));
  }

  get name() {
    return this.attrs.get('name') || '';
  }

  get disabled() {
    return this.attrs.has('disabled');
  }

  set disabled(val) {
    if (val) this.attrs.set('disabled', '');
    else this.attrs.delete('disabled');
  }

  get value() {
    if (this.tagName === 'SELECT') {
      if (this._explicitValue !== undefined) return this._explicitValue;
      const opts = this.querySelectorAll('option');
      const selectedOpt = opts.find(o => o.attrs.has('selected')) || opts[0];
      if (!selectedOpt) return '';
      return selectedOpt.attrs.has('value')
        ? selectedOpt.attrs.get('value')
        : selectedOpt.textContent;
    }
    if (this.tagName === 'TEXTAREA' && !this._hasExplicitValue) {
      return this.textContent;
    }
    return this._value;
  }

  set value(v) {
    if (this.tagName === 'SELECT') {
      this._explicitValue = String(v);
      return;
    }
    this._hasExplicitValue = true;
    this._value = String(v);
  }

  get dataset() {
    const target = this.attrs;
    return new Proxy(
      {},
      {
        get(_, prop) {
          const kebab =
            'data-' + String(prop).replace(/[A-Z]/g, ch => '-' + ch.toLowerCase());
          return target.get(kebab);
        },
        set(_, prop, val) {
          const kebab =
            'data-' + String(prop).replace(/[A-Z]/g, ch => '-' + ch.toLowerCase());
          target.set(kebab, String(val));
          return true;
        },
      }
    );
  }

  get classList() {
    const classes = () =>
      (this.attrs.get('class') || '').split(/\s+/).filter(Boolean);
    return {
      contains: cls => classes().includes(cls),
    };
  }

  get textContent() {
    if (this._textContent !== null) return this._textContent;
    return this.childNodes.map(n => n.textContent).join('');
  }

  set textContent(val) {
    const text = String(val ?? '');
    this.children = [];
    this.childNodes = [new TextNode(text, this)];
    this._textContent = text;
  }

  set innerHTML(html) {
    this._textContent = null;
    this.children = [];
    this.childNodes = [];
    parseHtmlInto(String(html ?? ''), this, this.ownerDocument);
  }

  getAttribute(name) {
    const key = String(name).toLowerCase();
    return this.attrs.has(key) ? this.attrs.get(key) : null;
  }

  hasAttribute(name) {
    return this.attrs.has(String(name).toLowerCase());
  }

  append(...nodes) {
    this._textContent = null;
    for (const node of nodes) {
      if (typeof node === 'string') {
        this.childNodes.push(new TextNode(node, this));
      } else if (node) {
        node.parentNode = this;
        this.childNodes.push(node);
        if (node.nodeType === 1) this.children.push(node);
      }
    }
  }

  appendChildNode(node) {
    node.parentNode = this;
    this.childNodes.push(node);
    if (node.nodeType === 1) this.children.push(node);
  }

  replaceWith(node) {
    const parent = this.parentNode;
    if (!parent) return;
    parent.childNodes[parent.childNodes.indexOf(this)] = node;
    parent.children[parent.children.indexOf(this)] = node;
    node.parentNode = parent;
    this.parentNode = null;
  }

  addEventListener(type, fn) {
    const list = this.listeners.get(type) || [];
    list.push(fn);
    this.listeners.set(type, list);
  }

  async dispatchEvent(event) {
    event.target = event.target || this;
    event.preventDefault = event.preventDefault || (() => {});
    if (event.type === 'click' && typeof this.onclick === 'function') {
      await this.onclick(event);
    }
    let cur = this;
    while (cur) {
      const fns = cur.listeners.get(event.type) || [];
      for (const fn of fns) {
        await fn(event);
      }
      cur = cur.parentNode;
    }
  }

  matchesSingle(part) {
    let rest = part.trim();
    if (!rest) return false;
    const tagMatch = rest.match(/^[a-z0-9-]+/i);
    if (tagMatch) {
      if (this.tagName !== tagMatch[0].toUpperCase()) return false;
      rest = rest.slice(tagMatch[0].length);
    }
    while (rest.length > 0) {
      if (rest.startsWith('#')) {
        const m = rest.match(/^#([a-z0-9_:-]+)/i);
        if (!m || this.id !== m[1]) return false;
        rest = rest.slice(m[0].length);
      } else if (rest.startsWith('.')) {
        const m = rest.match(/^\.([a-z0-9_-]+)/i);
        if (!m || !this.classList.contains(m[1])) return false;
        rest = rest.slice(m[0].length);
      } else if (rest.startsWith('[')) {
        const m = rest.match(/^\[([^\]=]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\]]*)))?\]/);
        if (!m) return false;
        const attrKey = m[1].trim().toLowerCase();
        const expected = m[2] ?? m[3] ?? m[4];
        if (!this.attrs.has(attrKey)) return false;
        if (expected !== undefined && this.attrs.get(attrKey) !== expected) {
          return false;
        }
        rest = rest.slice(m[0].length);
      } else {
        return false;
      }
    }
    return true;
  }

  matches(selector) {
    return selector
      .split(',')
      .some(branch => {
        const parts = branch.trim().split(/\s+/);
        if (parts.length === 1) return this.matchesSingle(parts[0]);
        const last = parts[parts.length - 1];
        if (!this.matchesSingle(last)) return false;
        let cur = this.parentNode;
        for (let i = parts.length - 2; i >= 0; i -= 1) {
          while (cur && !cur.matchesSingle(parts[i])) cur = cur.parentNode;
          if (!cur) return false;
          cur = cur.parentNode;
        }
        return true;
      });
  }

  closest(selector) {
    let cur = this;
    while (cur && cur.nodeType === 1) {
      if (cur.matches(selector)) return cur;
      cur = cur.parentNode;
    }
    return null;
  }

  querySelectorAll(selector) {
    const out = [];
    const visit = node => {
      for (const child of node.children) {
        if (child.matches(selector)) out.push(child);
        visit(child);
      }
    };
    visit(this);
    return out;
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }
}

function parseHtmlInto(html, rootEl, doc) {
  const stack = [rootEl];
  const tokenRe = /<(\/?)([a-zA-Z0-9-]+)([^>]*)>|([^<]+)/g;
  let match;
  while ((match = tokenRe.exec(html))) {
    const parent = stack[stack.length - 1];
    if (match[4] !== undefined) {
      parent.childNodes.push(new TextNode(match[4], parent));
      continue;
    }
    const isClosing = match[1] === '/';
    const tag = match[2].toLowerCase();
    const rest = match[3] || '';
    if (isClosing) {
      for (let i = stack.length - 1; i > 0; i -= 1) {
        if (stack[i].tagName === tag.toUpperCase()) {
          stack.length = i;
          break;
        }
      }
      continue;
    }
    const selfClosing = rest.endsWith('/') || VOID_TAGS.has(tag);
    const cleanedAttrText = rest.endsWith('/') ? rest.slice(0, -1) : rest;
    const el = new MiniElement(tag, parseAttributes(cleanedAttrText), doc);
    parent.appendChildNode(el);
    if (!selfClosing) stack.push(el);
  }
}

export function createMiniDocument() {
  const doc = {
    title: '',
    createElement(tag) {
      return new MiniElement(tag, new Map(), doc);
    },
  };
  const root = new MiniElement('div', new Map([['id', 'app']]), doc);
  return { doc, root };
}

export function readMiniFormData(form) {
  const map = new Map();
  for (const field of form.querySelectorAll('input, textarea, select')) {
    const name = field.name;
    if (!name || field.disabled) continue;
    map.set(name, field.value ?? '');
  }
  return {
    get: key => (map.has(key) ? map.get(key) : null),
  };
}

export { toCamel };
