const PRODUCTS = [
  {
    id: "serum",
    name: "Rose Petal Serum",
    price: 42,
    kind: "serum",
    rating: 4.9,
    reviews: 128,
    blurb: "A watery petal serum that sinks in and leaves the skin looking softly lit.",
    notes: [
      { t: "Texture", d: "Weightless, closer to rosewater than cream." },
      { t: "Ritual", d: "Press over damp skin, morning or night." },
      { t: "Finish", d: "A quiet glow, never a film." }
    ],
    scents: ["Rosewater", "Neroli", "Unscented"],
    sizes: ["20 ml", "50 ml"],
    sizeExtra: [0, 14]
  },
  {
    id: "balm",
    name: "Soft Melt Balm",
    price: 28,
    kind: "tube",
    rating: 4.8,
    reviews: 86,
    blurb: "A cushion balm that melts on contact and settles cheeks, lips, and dry corners.",
    notes: [
      { t: "Texture", d: "Soft wax that melts to a veil." },
      { t: "Ritual", d: "Warm between fingers, then press." },
      { t: "Finish", d: "Comfortable sheen, not grease." }
    ],
    scents: ["Bare", "Vanilla petal", "Green tea"],
    sizes: ["15 ml", "40 ml"],
    sizeExtra: [0, 10]
  },
  {
    id: "cream",
    name: "Cloud Milk Cream",
    price: 36,
    kind: "jar",
    rating: 5,
    reviews: 204,
    blurb: "A milk cream with a clouded finish. Enough cushion for dry air, light enough for day.",
    notes: [
      { t: "Texture", d: "Whipped, then it disappears." },
      { t: "Ritual", d: "Last step, before the sun." },
      { t: "Finish", d: "Soft-focus, never mask-like." }
    ],
    scents: ["Clean milk", "Almond", "Unscented"],
    sizes: ["30 ml", "60 ml"],
    sizeExtra: [0, 16]
  },
  {
    id: "tint",
    name: "Petal Lip Tint",
    price: 22,
    kind: "tint",
    rating: 4.7,
    reviews: 73,
    blurb: "A stained-petal tint that looks found, not painted. One swipe or three.",
    notes: [
      { t: "Texture", d: "A slip of oil, then a stain." },
      { t: "Ritual", d: "Tap on with a finger." },
      { t: "Finish", d: "Bitten fruit, softly blurred." }
    ],
    scents: ["Bare fruit"],
    sizes: ["6 ml"],
    sizeExtra: [0]
  },
  {
    id: "rouge",
    name: "Velvet Rouge",
    price: 26,
    kind: "lipstick",
    rating: 4.8,
    reviews: 151,
    blurb: "A velvet bullet in a deep rose. It stays where you put it and blurs at the edge.",
    notes: [
      { t: "Texture", d: "Creamy, then velvety." },
      { t: "Ritual", d: "Straight from the bullet." },
      { t: "Finish", d: "Satin, not flat matte." }
    ],
    scents: ["Unscented"],
    sizes: ["3.5 g"],
    sizeExtra: [0]
  },
  {
    id: "blush",
    name: "Bloom Compact",
    price: 32,
    kind: "compact",
    rating: 4.9,
    reviews: 97,
    blurb: "A pressed petal powder. Sweep it high on the cheek so the shelf light follows you.",
    notes: [
      { t: "Texture", d: "Finely milled, barely there." },
      { t: "Ritual", d: "Smile, then sweep upward." },
      { t: "Finish", d: "A warm bloom, not a stripe." }
    ],
    scents: ["Bare"],
    sizes: ["8 g"],
    sizeExtra: [0]
  },
  {
    id: "amber",
    name: "Amber Glow Oil",
    price: 38,
    kind: "amber",
    rating: 4.6,
    reviews: 64,
    blurb: "Three drops in the palms. Press over the cream when the air is dry or the hour is late.",
    notes: [
      { t: "Texture", d: "A dry oil, not a slick." },
      { t: "Ritual", d: "Last, over cream." },
      { t: "Finish", d: "Glass-skin, quietly." }
    ],
    scents: ["Amber", "Sandalwood", "Unscented"],
    sizes: ["30 ml"],
    sizeExtra: [0]
  },
  {
    id: "cleanse",
    name: "Silk Cleanse",
    price: 30,
    kind: "pump",
    rating: 4.8,
    reviews: 119,
    blurb: "A silk cleanser that slips makeup away and leaves the skin feeling rinsed, not stripped.",
    notes: [
      { t: "Texture", d: "Lotion that turns to milk." },
      { t: "Ritual", d: "First step, with warm water." },
      { t: "Finish", d: "Soft, never tight." }
    ],
    scents: ["Cotton", "Citrus peel"],
    sizes: ["120 ml", "240 ml"],
    sizeExtra: [0, 12]
  }
];

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const cart = new Map();
let drag = null;
let suppressClick = false;
let active = null;
let seconds = 180;

const belt = document.getElementById("belt");
const nest = document.getElementById("nest");
const subtotalEl = document.getElementById("subtotal");
const countEl = document.getElementById("count");
const dropHint = document.getElementById("dropHint");
const basket = document.getElementById("basket");
const basketBody = document.getElementById("basketBody");
const live = document.getElementById("live");
const clockEl = document.getElementById("clock");
const addAllBtn = document.getElementById("addAll");
const productDialog = document.getElementById("productDialog");
const receipt = document.getElementById("receipt");

function money(n) {
  return "$" + n.toFixed(2);
}

function unitPrice(product, size) {
  const i = Math.max(0, product.sizes.indexOf(size));
  return product.price + (product.sizeExtra[i] || 0);
}

function cartLines() {
  return [...cart.values()];
}

function totalUnits() {
  return cartLines().reduce((sum, line) => sum + line.qty, 0);
}

function subtotal() {
  return cartLines().reduce((sum, line) => sum + unitPrice(line.product, line.size) * line.qty, 0);
}

function productFigure(product) {
  return `<img class="product-photo" src="images/${product.id}.png?v=2" alt="" draggable="false">`;
}

const ROLL_SPEED = 78;
let rollOffset = 0;
let rollPausedUntil = 0;
let rollLast = 0;

function rollSetWidth() {
  const set = document.querySelector(".set");
  return set ? set.getBoundingClientRect().width : 0;
}

function applyRoll() {
  const track = document.querySelector(".track");
  const width = rollSetWidth();
  if (!track || width < 1) return;
  rollOffset = ((rollOffset % width) + width) % width;
  track.style.transform = `translate3d(${-rollOffset}px,0,0)`;
}

function holdRoll(ms) {
  rollPausedUntil = performance.now() + ms;
}

function stepShelf(direction) {
  const card = document.querySelector(".platter");
  const set = document.querySelector(".set");
  const gap = set ? parseFloat(getComputedStyle(set).columnGap || getComputedStyle(set).gap) || 0 : 0;
  const step = (card ? card.getBoundingClientRect().width : 132) + gap;
  rollOffset += direction * step;
  applyRoll();
  holdRoll(7000);
}

function rollFrame(now) {
  if (!rollLast) rollLast = now;
  const dt = Math.min(0.05, (now - rollLast) / 1000);
  rollLast = now;
  const track = document.querySelector(".track");
  const shelf = document.querySelector(".shelf-controls");
  const hovering = shelf && shelf.matches(":hover");
  const hardPause = track && track.classList.contains("paused");
  if (!reduceMotion && !hardPause && !hovering && !drag && now >= rollPausedUntil) {
    rollOffset += ROLL_SPEED * dt;
    applyRoll();
  }
  requestAnimationFrame(rollFrame);
}

function renderBelt() {
  const makeSet = (copy) => {
    const set = document.createElement("div");
    set.className = "set";
    if (copy === "b") set.dataset.copy = "loop";
    PRODUCTS.forEach((product, index) => {
      const card = document.createElement("article");
      card.className = "platter";
      const art = document.createElement("button");
      art.type = "button";
      art.className = "art";
      art.dataset.id = product.id;
      art.setAttribute("aria-label", `Add ${product.name} to the basket`);
      art.innerHTML = productFigure(product);
      const meta = document.createElement("button");
      meta.type = "button";
      meta.className = "meta";
      meta.dataset.id = product.id;
      meta.innerHTML = `<span class="name"></span><span class="price"></span>`;
      meta.querySelector(".name").textContent = product.name;
      meta.querySelector(".price").textContent = money(product.price);
      card.append(art, meta);
      set.append(card);
    });
    return set;
  };

  const track = document.createElement("div");
  track.className = "track";
  const first = makeSet("a");
  const second = makeSet("b");
  track.append(first, second);
  belt.replaceChildren(track);
  bindSet(first);
  bindSet(second);
}

function bindSet(set) {
  set.querySelectorAll(".art").forEach((art) => {
    const product = PRODUCTS.find((item) => item.id === art.dataset.id);
    art.addEventListener("pointerdown", (event) => onPointerDown(event, art, product), { passive: false });
    art.addEventListener("pointermove", onPointerMove);
    art.addEventListener("pointerup", onPointerUp);
    art.addEventListener("pointercancel", onPointerCancel);
    art.addEventListener("click", (event) => onArtClick(event, art, product));
  });
  set.querySelectorAll(".meta").forEach((button) => {
    button.addEventListener("click", () => openProduct(button.dataset.id));
  });
}

function makeFlyer(rect, html) {
  const flyer = document.createElement("div");
  flyer.className = "flyer";
  flyer.innerHTML = html;
  flyer.style.left = rect.left + "px";
  flyer.style.top = rect.top + "px";
  flyer.style.width = rect.width + "px";
  flyer.style.height = rect.height + "px";
  document.body.appendChild(flyer);
  return flyer;
}

function basketTarget() {
  const rect = nest.getBoundingClientRect();
  if (rect.width < 2) return basket.getBoundingClientRect();
  return rect;
}

function flyElement(flyer, onDone) {
  if (reduceMotion) {
    flyer.remove();
    onDone();
    return;
  }
  const from = flyer.getBoundingClientRect();
  const to = basketTarget();
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const arc = Math.min(-70, -40 - Math.abs(dx) * 0.08);
  const animation = flyer.animate(
    [
      { transform: "translate(0px, 0px) rotate(0deg) scale(1)" },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.25 + arc}px) rotate(-14deg) scale(.78)`, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) rotate(8deg) scale(.32)` }
    ],
    { duration: 700, easing: "cubic-bezier(.2,.75,.2,1)", fill: "forwards" }
  );
  animation.onfinish = () => {
    flyer.remove();
    onDone();
  };
}

function flyBack(flyer, origin) {
  const now = flyer.getBoundingClientRect();
  const dx = origin.left - now.left;
  const dy = origin.top - now.top;
  flyer.animate(
    [
      { transform: "translate(0px, 0px) scale(1)", opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(1)`, opacity: 0 }
    ],
    { duration: 280, easing: "ease-out", fill: "forwards" }
  ).onfinish = () => flyer.remove();
}

function flyFrom(source, product, qty = 1, scent, size) {
  const rect = source.getBoundingClientRect();
  const flyer = makeFlyer(rect, source.querySelector("img") ? source.innerHTML : productFigure(product));
  flyElement(flyer, () => addLine(product, scent || product.scents[0], size || product.sizes[0], qty));
}

function overBasket(x, y) {
  const rect = basket.getBoundingClientRect();
  const pad = 28;
  return x >= rect.left - pad && x <= rect.right + pad && y >= rect.top - pad && y <= rect.bottom + pad;
}

function onPointerDown(event, art, product) {
  if (drag || event.button !== 0) return;
  event.preventDefault();
  const rect = art.getBoundingClientRect();
  drag = {
    pointerId: event.pointerId,
    art,
    product,
    origin: rect,
    offsetX: event.clientX - rect.left,
    offsetY: event.clientY - rect.top,
    moved: false,
    flyer: null,
    html: art.innerHTML
  };
  art.setPointerCapture(event.pointerId);
  holdRoll(2500);
}

function onPointerMove(event) {
  if (!drag || event.pointerId !== drag.pointerId) return;
  const dist = Math.hypot(event.clientX - (drag.origin.left + drag.offsetX), event.clientY - (drag.origin.top + drag.offsetY));
  if (!drag.moved && dist < 8) return;
  if (!drag.moved) {
    drag.moved = true;
    document.querySelector(".track").classList.add("paused");
    drag.flyer = makeFlyer(drag.origin, drag.html);
    drag.art.style.opacity = "0.28";
  }
  drag.flyer.style.left = event.clientX - drag.offsetX + "px";
  drag.flyer.style.top = event.clientY - drag.offsetY + "px";
  basket.classList.toggle("hot", overBasket(event.clientX, event.clientY));
}

function finishDrag(event, cancel) {
  if (!drag || (event && event.pointerId !== drag.pointerId)) return;
  const current = drag;
  drag = null;
  suppressClick = true;
  window.setTimeout(() => {
    suppressClick = false;
  }, 0);
  document.querySelector(".track").classList.remove("paused");
  basket.classList.remove("hot");
  current.art.style.opacity = "";
  if (cancel || !current.moved) {
    if (current.flyer) current.flyer.remove();
    if (!cancel && !current.moved) flyFrom(current.art, current.product);
    return;
  }
  if (overBasket(event.clientX, event.clientY)) {
    flyElement(current.flyer, () => addLine(current.product, current.product.scents[0], current.product.sizes[0], 1));
  } else {
    flyBack(current.flyer, current.origin);
  }
}

function onPointerUp(event) { finishDrag(event, false); }
function onPointerCancel(event) { finishDrag(event, true); }

function onArtClick(event, art, product) {
  if (suppressClick) {
    suppressClick = false;
    event.preventDefault();
    return;
  }
  flyFrom(art, product);
}

function addLine(product, scent, size, qty) {
  const key = `${product.id}__${scent}__${size}`;
  const existing = cart.get(key);
  if (existing) existing.qty += qty;
  else cart.set(key, { key, product, scent, size, qty });
  renderCart();
  squat();
  live.textContent = `${product.name} is in the basket. Subtotal ${money(subtotal())}.`;
}

function renderCart() {
  const units = totalUnits();
  const sum = subtotal();
  countEl.hidden = units === 0;
  countEl.textContent = String(units);
  subtotalEl.textContent = money(sum);
  subtotalEl.classList.toggle("empty", units === 0);
  dropHint.hidden = units > 0;
  document.querySelector(".bag-btn").setAttribute("aria-label", units ? `Open basket, ${units} items` : "Open basket");

  nest.replaceChildren();
  const sprites = [];
  cartLines().forEach((line) => {
    for (let i = 0; i < line.qty && sprites.length < 6; i += 1) sprites.push(line.product);
  });
  const slots = [
    [4, 8, -8],
    [42, 0, 7],
    [78, 6, -3],
    [16, 28, 5],
    [52, 24, -6],
    [84, 26, 3]
  ];
  sprites.forEach((product, index) => {
    const [x, y, r] = slots[index];
    const sprite = document.createElement("div");
    sprite.className = "sprite";
    sprite.style.left = x + "px";
    sprite.style.top = y + "px";
    sprite.style.transform = `rotate(${r}deg)`;
    sprite.innerHTML = productFigure(product);
    nest.append(sprite);
  });
  const extra = units - sprites.length;
  if (extra > 0) {
    const more = document.createElement("span");
    more.className = "more-pill";
    more.textContent = `+${extra}`;
    nest.append(more);
  }
  if (receipt.open) renderReceipt();
}

function squat() {
  basketBody.classList.remove("squat");
  void basketBody.offsetWidth;
  basketBody.classList.add("squat");
}

function openProduct(id) {
  const product = PRODUCTS.find((item) => item.id === id);
  active = { product, qty: 1, scent: product.scents[0], size: product.sizes[0] };
  document.getElementById("detailArt").innerHTML = productFigure(product);
  document.getElementById("detailName").textContent = product.name;
  document.getElementById("detailRating").textContent = `★★★★★  ${product.rating}  ·  ${product.reviews} reviews`;
  document.getElementById("detailBlurb").textContent = product.blurb;
  const select = document.getElementById("scentSelect");
  select.replaceChildren();
  product.scents.forEach((scent) => {
    const option = document.createElement("option");
    option.value = scent;
    option.textContent = scent;
    select.append(option);
  });
  renderSizes();
  renderDetailPrice();
  const notes = document.getElementById("noteRow");
  notes.replaceChildren();
  product.notes.forEach((note) => {
    const card = document.createElement("article");
    const title = document.createElement("h3");
    const copy = document.createElement("p");
    title.textContent = note.t;
    copy.textContent = note.d;
    card.append(title, copy);
    notes.append(card);
  });
  if (!productDialog.open) productDialog.showModal();
}

function renderSizes() {
  const row = document.getElementById("sizeRow");
  row.replaceChildren();
  active.product.sizes.forEach((size) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "size-pill";
    button.textContent = size;
    button.setAttribute("aria-pressed", String(size === active.size));
    button.addEventListener("click", () => {
      active.size = size;
      renderSizes();
      renderDetailPrice();
    });
    row.append(button);
  });
  document.getElementById("qtyVal").textContent = String(active.qty);
}

function renderDetailPrice() {
  const total = unitPrice(active.product, active.size) * active.qty;
  document.getElementById("detailPrice").textContent = money(unitPrice(active.product, active.size));
  document.getElementById("addDetail").textContent = `Add to basket  ·  ${money(total)}`;
}

function renderReceipt() {
  const lines = document.getElementById("lines");
  const empty = document.getElementById("emptyReceipt");
  const totalRow = document.getElementById("receiptTotal");
  const pay = document.getElementById("payBtn");
  lines.replaceChildren();
  const items = cartLines();
  empty.hidden = items.length > 0;
  totalRow.hidden = items.length === 0;
  pay.disabled = items.length === 0;
  document.getElementById("receiptSum").textContent = money(subtotal());
  items.forEach((line) => {
    const row = document.createElement("div");
    row.className = "line";
    const thumb = document.createElement("div");
    thumb.className = "line-art";
    thumb.innerHTML = productFigure(line.product);
    const info = document.createElement("div");
    const name = document.createElement("div");
    name.className = "name";
    name.textContent = line.product.name;
    const meta = document.createElement("div");
    meta.className = "meta-line";
    meta.textContent = `${line.scent} · ${line.size}`;
    const qty = document.createElement("div");
    qty.className = "line-qty";
    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", `Decrease ${line.product.name}`);
    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", `Increase ${line.product.name}`);
    const num = document.createElement("span");
    num.textContent = String(line.qty);
    minus.addEventListener("click", () => changeQty(line.key, -1));
    plus.addEventListener("click", () => changeQty(line.key, 1));
    qty.append(minus, num, plus);
    info.append(name, meta, qty);
    const price = document.createElement("div");
    price.className = "line-price";
    price.textContent = money(unitPrice(line.product, line.size) * line.qty);
    row.append(thumb, info, price);
    lines.append(row);
  });
}

function changeQty(key, delta) {
  const line = cart.get(key);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) cart.delete(key);
  renderCart();
}

function showReceiptPanel(which) {
  document.getElementById("receiptList").hidden = which !== "list";
  document.getElementById("payPanel").hidden = which !== "pay";
  document.getElementById("thanksPanel").hidden = which !== "thanks";
}

function openReceipt() {
  showReceiptPanel("list");
  renderReceipt();
  if (!receipt.open) receipt.showModal();
}

addAllBtn.addEventListener("click", () => {
  const track = document.querySelector(".track");
  const arts = [...document.querySelectorAll(".set:not([data-copy='loop']) .art")];
  addAllBtn.disabled = true;
  addAllBtn.textContent = "Adding…";
  track.classList.add("paused");
  arts.forEach((art, index) => {
    const product = PRODUCTS.find((item) => item.id === art.dataset.id);
    window.setTimeout(() => flyFrom(art, product), reduceMotion ? 0 : index * 140);
  });
  window.setTimeout(() => {
    addAllBtn.disabled = false;
    addAllBtn.textContent = "Add all to bag";
    track.classList.remove("paused");
  }, reduceMotion ? 0 : arts.length * 140 + 200);
});

document.getElementById("openBag").addEventListener("click", openReceipt);
basket.addEventListener("click", openReceipt);

document.getElementById("closeProduct").addEventListener("click", () => productDialog.close());
document.getElementById("closeReceipt").addEventListener("click", () => receipt.close());
document.getElementById("scentSelect").addEventListener("change", (event) => {
  active.scent = event.target.value;
});
document.getElementById("qtyMinus").addEventListener("click", () => {
  active.qty = Math.max(1, active.qty - 1);
  renderDetailPrice();
  document.getElementById("qtyVal").textContent = String(active.qty);
});
document.getElementById("qtyPlus").addEventListener("click", () => {
  active.qty = Math.min(8, active.qty + 1);
  renderDetailPrice();
  document.getElementById("qtyVal").textContent = String(active.qty);
});
document.getElementById("addDetail").addEventListener("click", () => {
  const product = active.product;
  const qty = active.qty;
  const scent = active.scent;
  const size = active.size;
  const source = document.getElementById("detailArt").querySelector("img");
  const rect = source.getBoundingClientRect();
  productDialog.close();
  const flyer = makeFlyer(rect, productFigure(product));
  flyElement(flyer, () => addLine(product, scent, size, qty));
});

document.getElementById("payBtn").addEventListener("click", () => showReceiptPanel("pay"));
document.getElementById("backToReceipt").addEventListener("click", () => showReceiptPanel("list"));
document.getElementById("markPaid").addEventListener("click", () => {
  document.getElementById("thanksCopy").textContent = `Demo paid for ${totalUnits()} ${totalUnits() === 1 ? "formula" : "formulas"}, ${money(subtotal())}. Nothing was charged.`;
  cart.clear();
  renderCart();
  showReceiptPanel("thanks");
});
document.getElementById("closeThanks").addEventListener("click", () => receipt.close());
document.getElementById("clearBtn").addEventListener("click", () => {
  cart.clear();
  renderCart();
});
receipt.addEventListener("close", () => showReceiptPanel("list"));

function tick() {
  seconds -= 1;
  if (seconds < 0) seconds = 180;
  const min = String(Math.floor(seconds / 60)).padStart(2, "0");
  const sec = String(seconds % 60).padStart(2, "0");
  clockEl.textContent = `${min}:${sec}`;
}

renderBelt();
renderCart();
requestAnimationFrame(rollFrame);
document.getElementById("shelfPrev").addEventListener("click", () => stepShelf(-1));
document.getElementById("shelfNext").addEventListener("click", () => stepShelf(1));
window.setInterval(tick, 1000);
