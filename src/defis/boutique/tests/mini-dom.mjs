// DOM minimal pour tester le rendu de la boutique dans Node, sans dépendance ni navigateur.
// Couvre seulement ce qu'utilise index.js : éléments, attributs, dataset, événements,
// sélecteurs simples (balise, .classe, [attr], [attr="v"], descendant, listes à virgules).

class FauxNode {
  constructor() {
    this.childNodes = [];
    this.parentNode = null;
  }
  get parentElement() {
    return this.parentNode instanceof FauxElement ? this.parentNode : null;
  }
  append(...enfants) {
    for (const e of enfants) {
      const n = typeof e === "string" ? new FauxText(e) : e;
      n.parentNode?.childNodes.splice(n.parentNode.childNodes.indexOf(n), 1);
      n.parentNode = this;
      this.childNodes.push(n);
      this._insere?.(n);
    }
  }
  replaceChildren(...enfants) {
    for (const c of this.childNodes) c.parentNode = null;
    this.childNodes = [];
    this.append(...enfants.filter((e) => e !== null && e !== undefined));
  }
  replaceWith(...remplacants) {
    const p = this.parentNode;
    if (!p) return;
    const i = p.childNodes.indexOf(this);
    const nouveaux = remplacants.map((e) => (typeof e === "string" ? new FauxText(e) : e));
    for (const n of nouveaux) n.parentNode = p;
    p.childNodes.splice(i, 1, ...nouveaux);
    this.parentNode = null;
  }
  remove() {
    if (!this.parentNode) return;
    this.parentNode.childNodes.splice(this.parentNode.childNodes.indexOf(this), 1);
    this.parentNode = null;
  }
  get textContent() {
    return this.childNodes.map((c) => c.textContent).join("");
  }
  set textContent(v) {
    this.replaceChildren(new FauxText(String(v)));
  }
}

class FauxText extends FauxNode {
  constructor(data) {
    super();
    this.data = data;
  }
  get textContent() {
    return this.data;
  }
  set textContent(v) {
    this.data = String(v);
  }
  cloneNode() {
    return new FauxText(this.data);
  }
}

const PROPRIETES_BOOLEENNES = ["disabled", "hidden", "checked", "selected", "open"];

class FauxElement extends FauxNode {
  constructor(tag) {
    super();
    this.tagName = tag.toUpperCase();
    this.attributs = new Map();
    this.ecouteurs = new Map();
    this._valeur = undefined;
    const soi = this;
    this.dataset = new Proxy(
      {},
      {
        get: (_, k) => soi.getAttribute(`data-${String(k).replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`) ?? undefined,
        set: (_, k, v) => {
          soi.setAttribute(`data-${String(k).replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`, v);
          return true;
        },
      },
    );
    for (const p of PROPRIETES_BOOLEENNES) {
      Object.defineProperty(this, p, {
        get: () => this.attributs.has(p),
        set: (v) => this.toggleAttribute(p, Boolean(v)),
      });
    }
  }
  get children() {
    return this.childNodes.filter((c) => c instanceof FauxElement);
  }
  get childElementCount() {
    return this.children.length;
  }
  get id() {
    return this.getAttribute("id") ?? "";
  }
  get className() {
    return this.getAttribute("class") ?? "";
  }
  set className(v) {
    this.setAttribute("class", v);
  }
  get value() {
    return this._valeur ?? this.getAttribute("value") ?? "";
  }
  set value(v) {
    this._valeur = String(v);
  }
  set tabIndex(v) {
    this.setAttribute("tabindex", v);
  }
  set title(v) {
    this.setAttribute("title", v);
  }
  set innerHTML(v) {
    this._html = String(v);
    this.childNodes = [];
  }
  setAttribute(k, v) {
    this.attributs.set(k, String(v));
  }
  getAttribute(k) {
    return this.attributs.has(k) ? this.attributs.get(k) : null;
  }
  hasAttribute(k) {
    return this.attributs.has(k);
  }
  removeAttribute(k) {
    this.attributs.delete(k);
  }
  toggleAttribute(k, force) {
    const mettre = force ?? !this.attributs.has(k);
    if (mettre) this.attributs.set(k, "");
    else this.attributs.delete(k);
    return mettre;
  }
  addEventListener(type, fn) {
    if (!this.ecouteurs.has(type)) this.ecouteurs.set(type, []);
    this.ecouteurs.get(type).push(fn);
  }
  removeEventListener(type, fn) {
    const l = this.ecouteurs.get(type) ?? [];
    if (l.includes(fn)) l.splice(l.indexOf(fn), 1);
  }
  dispatchEvent(evt) {
    evt.target ??= this;
    evt.preventDefault ??= () => {};
    for (let n = this; n; n = n.parentNode) {
      for (const fn of [...(n.ecouteurs?.get(evt.type) ?? [])]) fn(evt);
      if (evt.bubbles === false) break;
    }
  }
  click() {
    if (this.disabled) return;
    if (this.getAttribute("type") === "checkbox") this.checked = !this.checked;
    this.dispatchEvent({ type: "click" });
    if (this.getAttribute("type") === "submit") this.closest("form")?.dispatchEvent({ type: "submit" });
  }
  focus() {
    globalThis.document.activeElement = this;
  }
  cloneNode(profond) {
    const c = new FauxElement(this.tagName);
    for (const [k, v] of this.attributs) c.attributs.set(k, v);
    if (profond) for (const e of this.childNodes) c.append(e.cloneNode(true));
    return c;
  }
  get textContent() {
    return super.textContent;
  }
  set textContent(v) {
    super.textContent = v;
  }
  *descendants() {
    for (const c of this.children) {
      yield c;
      yield* c.descendants();
    }
  }
  querySelectorAll(sel) {
    const liste = analyserSelecteur(sel);
    return [...this.descendants()].filter((e) => liste.some((chaine) => correspondChaine(e, chaine)));
  }
  querySelector(sel) {
    return this.querySelectorAll(sel)[0] ?? null;
  }
  matches(sel) {
    return analyserSelecteur(sel).some((chaine) => correspondChaine(this, chaine));
  }
  closest(sel) {
    for (let n = this; n instanceof FauxElement; n = n.parentNode) if (n.matches(sel)) return n;
    return null;
  }
}

function analyserSelecteur(sel) {
  return sel.split(",").map((partie) =>
    partie
      .trim()
      .split(/\s+(?![^[]*\])/)
      .map((compose) => {
        const tag = /^[a-z0-9]+/i.exec(compose)?.[0]?.toUpperCase() ?? null;
        const classes = [...compose.matchAll(/\.([\w-]+)/g)].map((m) => m[1]);
        const attrs = [...compose.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)].map((m) => [m[1], m[2]]);
        const id = /#([\w-]+)/.exec(compose)?.[1];
        if (id) attrs.push(["id", id]);
        return { tag, classes, attrs };
      }),
  );
}
function correspondCompose(e, c) {
  if (c.tag && e.tagName !== c.tag) return false;
  const classes = e.className.split(/\s+/);
  if (!c.classes.every((k) => classes.includes(k))) return false;
  return c.attrs.every(([k, v]) => (v === undefined ? e.hasAttribute(k) : e.getAttribute(k) === v));
}
function correspondChaine(e, chaine) {
  if (!correspondCompose(e, chaine.at(-1))) return false;
  let i = chaine.length - 2;
  for (let n = e.parentNode; n instanceof FauxElement && i >= 0; n = n.parentNode) if (correspondCompose(n, chaine[i])) i -= 1;
  return i < 0;
}

export function installerDom() {
  const head = new FauxElement("head");
  head._insere = (n) => {
    if (n.tagName === "LINK") setTimeout(() => n.dispatchEvent({ type: "load", bubbles: false }), 0);
  };
  const body = new FauxElement("body");
  const stock = new Map();
  globalThis.Node = FauxNode;
  globalThis.document = {
    head,
    body,
    activeElement: null,
    createElement: (t) => new FauxElement(t),
    createTextNode: (t) => new FauxText(t),
  };
  globalThis.localStorage = {
    getItem: (k) => (stock.has(k) ? stock.get(k) : null),
    setItem: (k, v) => stock.set(k, String(v)),
    removeItem: (k) => stock.delete(k),
  };
  globalThis.FormData = class {
    constructor(form) {
      this.valeurs = new Map();
      for (const e of form.querySelectorAll("input")) if (e.getAttribute("name")) this.valeurs.set(e.getAttribute("name"), e.value);
    }
    get(k) {
      return this.valeurs.has(k) ? this.valeurs.get(k) : null;
    }
  };
  return { head, body, stock, creer: (t) => new FauxElement(t) };
}

/** Synthèse vocale factice : enregistre les énoncés. */
export function installerVoix() {
  const enonces = [];
  globalThis.SpeechSynthesisUtterance = class {
    constructor(texte) {
      this.text = texte;
    }
  };
  globalThis.speechSynthesis = {
    getVoices: () => [{ lang: "fr-FR", localService: true, name: "Voix test" }],
    speak: (u) => enonces.push(u),
    cancel: () => {},
    addEventListener() {},
    removeEventListener() {},
  };
  return enonces;
}
