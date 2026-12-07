/* Renderizador mínimo do site: preenche {{campos}}, repete <sc-for>, mostra <sc-if>
   e atualiza a página sem recriar o que não mudou (vídeos e mapa continuam onde estavam). */
(function () {
  'use strict';

  class Base {
    constructor(props) { this.props = props || {}; this.state = {}; this.__queued = false; }
    setState(patch) {
      const next = typeof patch === 'function' ? patch(this.state) : patch;
      this.state = Object.assign({}, this.state, next);
      if (!this.__queued) {
        this.__queued = true;
        requestAnimationFrame(() => { this.__queued = false; this.__render && this.__render(); });
      }
    }
  }

  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  const WHOLE = /^\{\{\s*([^}]+?)\s*\}\}$/;

  function lookup(path, scope) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    let v = scope;
    for (const key of path.split('.')) {
      if (v == null) return undefined;
      v = v[key];
    }
    return v;
  }

  function fill(text, scope) {
    return text.replace(HOLE, (_, p) => { const v = lookup(p, scope); return v == null || v === false ? '' : String(v); });
  }

  // Turns the template node into real nodes for the current values.
  function build(node, scope, out) {
    if (node.nodeType === 3) { out.push(document.createTextNode(fill(node.data, scope))); return; }
    if (node.nodeType !== 1) return;
    const tag = node.localName;
    if (tag === 'sc-for') {
      const list = lookup((node.getAttribute('list') || '').replace(WHOLE, '$1'), scope) || [];
      const as = node.getAttribute('as') || 'item';
      list.forEach((item, i) => {
        const inner = Object.assign(Object.create(scope), { [as]: item, index: i });
        node.childNodes.forEach((c) => build(c, inner, out));
      });
      return;
    }
    if (tag === 'sc-if') {
      const v = lookup((node.getAttribute('value') || '').replace(WHOLE, '$1'), scope);
      if (v) node.childNodes.forEach((c) => build(c, scope, out));
      return;
    }
    const el = node.namespaceURI === 'http://www.w3.org/2000/svg'
      ? document.createElementNS(node.namespaceURI, node.localName)
      : document.createElement(node.localName);
    el.__ev = {};
    for (const a of Array.from(node.attributes)) {
      if (a.name.startsWith('hint-')) continue;
      const m = a.value.match(WHOLE);
      if (/^on[a-z]/i.test(a.name) && m) {
        const fn = lookup(m[1], scope);
        if (typeof fn === 'function') el.__ev[a.name.slice(2).toLowerCase()] = fn;
        continue;
      }
      el.setAttribute(a.name, fill(a.value, scope));
    }
    const kids = [];
    (node.content || node).childNodes.forEach((c) => build(c, scope, kids));
    kids.forEach((k) => el.appendChild(k));
    out.push(el);
  }

  function bindEvents(target, events) {
    target.__ev = events || {};
    target.__bound = target.__bound || {};
    for (const type of Object.keys(target.__ev)) {
      if (target.__bound[type]) continue;
      target.__bound[type] = true;
      target.addEventListener(type, (e) => { const fn = target.__ev[type]; if (fn) fn(e); });
    }
  }

  function syncAttrs(oldEl, newEl) {
    for (const a of Array.from(oldEl.attributes)) if (!newEl.hasAttribute(a.name)) oldEl.removeAttribute(a.name);
    for (const a of Array.from(newEl.attributes)) if (oldEl.getAttribute(a.name) !== a.value) oldEl.setAttribute(a.name, a.value);
  }

  function prepare(node) { // binds events on freshly inserted nodes
    if (node.nodeType !== 1) return;
    bindEvents(node, node.__ev);
    node.childNodes.forEach(prepare);
  }

  function morph(parent, fresh) {
    const old = Array.from(parent.childNodes);
    fresh.forEach((n, i) => {
      const o = old[i];
      if (!o) { parent.appendChild(n); prepare(n); return; }
      const same = o.nodeType === n.nodeType && o.nodeName === n.nodeName && (o.nodeType !== 1 || (o.id || '') === (n.id || ''));
      if (!same) { parent.replaceChild(n, o); prepare(n); return; }
      if (o.nodeType === 3) { if (o.data !== n.data) o.data = n.data; return; }
      if (o.nodeType === 1 && o.getAttribute('data-static') === 'true') return; // subtree owned by other JS (e.g. an embedded 3D widget); never diff into it
      syncAttrs(o, n);
      bindEvents(o, n.__ev);
      if (o.localName === 'video') return; // never touch a playing video's sources
      morph(o, Array.from(n.childNodes));
    });
    for (let i = old.length - 1; i >= fresh.length; i--) parent.removeChild(old[i]);
  }

  function mount(Component, root, tpl) {
    const c = new Component({});
    const render = () => {
      const vals = c.renderVals();
      const out = [];
      tpl.content.childNodes.forEach((n) => build(n, vals, out));
      morph(root, out);
    };
    c.__render = render;
    render();
    if (c.componentDidMount) c.componentDidMount();
    window.addEventListener('pagehide', () => c.componentWillUnmount && c.componentWillUnmount());
    return c;
  }

  window.SiteRuntime = { Base, mount };
})();
