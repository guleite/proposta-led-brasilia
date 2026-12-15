/* LED Brasília | base compartilhada: topo, rodapé, carrinho, formulário, lightbox */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  LED.$ = $; LED.$$ = $$;
  LED.mobile = () => matchMedia("(max-width:760px)").matches;
  LED.reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const page = document.body.dataset.page || "home";

  /* ---------- helpers ---------- */
  const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  LED.money = v => brl.format(v);
  LED.pix = v => v * 0.95;
  LED.parcelas = v => Math.max(1, Math.min(10, Math.floor(v / 30)));
  LED.stars = r => {
    const full = Math.round(r);
    return `<span class="stars" aria-label="Nota ${String(r).replace(".", ",")} de 5">${"<i class=on></i>".repeat(full)}${"<i></i>".repeat(5 - full)}</span>`;
  };
  LED.pImg = id => `assets/produtos/PROD-${id}.jpg`;
  LED.projImg = n => `assets/projetos/img-${n}.jpg`;
  LED.url = p => `produto.html?p=${p.slug}`;
  LED.kColor = k => {
    const S = [[2700, [255, 160, 80]], [3000, [255, 180, 108]], [4000, [255, 226, 190]], [5000, [236, 238, 255]], [6500, [196, 216, 255]]];
    for (let i = 0; i < S.length - 1; i++) {
      const [a, ca] = S[i], [b, cb] = S[i + 1];
      if (k <= b) { const t = (k - a) / (b - a); return ca.map((v, j) => Math.round(v + (cb[j] - v) * t)); }
    }
    return S[S.length - 1][1];
  };
  LED.kName = k => k <= 3000 ? "Aconchegante" : k <= 3500 ? "Acolhedora" : k <= 4500 ? "Neutra" : "Clara";

  /* card de produto: foto do produto e, ao passar o mouse, a aplicação no ambiente */
  LED.card = p => {
    const amb = p.ambient && p.ambient[0];
    return `<li class="pcard" data-id="${p.id}">
      <a class="pcard-media" href="${LED.url(p)}" aria-label="${p.n}">
        <img class="pcard-a${p.photo ? " is-photo" : ""}" loading="lazy" src="${LED.pImg(p.id)}" alt="${p.n}">
        ${amb ? `<img class="pcard-b" loading="lazy" src="${LED.projImg(amb)}" alt="" aria-hidden="true">` : ""}
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ""}
        ${p.old ? `<span class="badge badge-off">-${Math.round((1 - p.price / p.old) * 100)}%</span>` : ""}
      </a>
      <div class="pcard-body">
        <span class="pcard-type">${p.tl}</span>
        <h3><a href="${LED.url(p)}">${p.n}</a></h3>
        <div class="pcard-rate">${LED.stars(p.rating)}<span>${String(p.rating).replace(".", ",")} (${p.rc})</span></div>
        <div class="pcard-price">
          ${p.old ? `<s>${LED.money(p.old)}</s>` : ""}
          <b>${LED.money(p.price)}</b>
          <span>${LED.money(LED.pix(p.price))} no Pix</span>
        </div>
        <button type="button" class="pcard-add" data-add="${p.id}">Adicionar ao carrinho</button>
      </div>
    </li>`;
  };

  /* ---------- topo ---------- */
  const navItems = [
    ["index.html", "Início", "home"],
    ["catalogo.html", "Catálogo", "catalogo"],
    ["projetos.html", "Projetos", "projetos"],
    ["index.html#metodo", "Atendimento", "x"],
    ["index.html#loja", "Loja física", "y"],
  ];
  const brand = `<a href="index.html" class="brand" aria-label="LED Brasília, página inicial"><span class="brand-led">LED</span><span class="brand-city">BRASÍLIA</span><span class="brand-spectrum" aria-hidden="true"></span></a>`;
  const headerHTML = `
  <header class="top${page !== "home" ? " is-solid is-fixed-solid" : ""}" id="top">
    <button class="menu-btn" type="button" aria-label="Abrir menu" aria-expanded="false" data-menu><span></span><span></span></button>
    ${brand}
    <nav class="menu" aria-label="Principal">
      ${navItems.map(([h, t, k]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ""}>${t}</a>`).join("")}
    </nav>
    <form class="search" action="catalogo.html" role="search">
      <label class="sr-only" for="q">Buscar luminária</label>
      <input id="q" name="q" type="search" placeholder="Buscar luminária">
    </form>
    <button class="cart-pill" type="button" data-open-cart aria-label="Abrir carrinho">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.5L21 8H6.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10" cy="20.5" r="1.3" fill="currentColor"/><circle cx="17" cy="20.5" r="1.3" fill="currentColor"/></svg>
      <b data-cart-count>0</b>
    </button>
    <button class="btn btn-light top-cta" type="button" data-open-form>Falar com um consultor</button>
  </header>
  <div class="mnav" data-mnav aria-hidden="true">
    <nav aria-label="Menu">
      ${navItems.map(([h, t]) => `<a href="${h}">${t}</a>`).join("")}
      <a href="carrinho.html">Carrinho</a>
    </nav>
    <form action="catalogo.html" role="search" class="mnav-search"><label class="sr-only" for="mq">Buscar</label><input id="mq" name="q" type="search" placeholder="Buscar luminária"></form>
    <button class="btn btn-light" type="button" data-open-form>Falar com um consultor</button>
  </div>`;

  const footerHTML = `
  <footer class="foot">
    <div class="foot-grid">
      <div class="foot-brand">${brand}<p>Todo seu projeto de iluminação em um único lugar.</p></div>
      <div><h4>Comprar</h4>${LED.CATS.map(c => `<a href="catalogo.html?cat=${c.k}">${c.label}</a>`).join("")}</div>
      <div><h4>LED Brasília</h4><a href="projetos.html">Projetos</a><a href="index.html#metodo">Como atendemos</a><a href="https://ledbrasilia.com.br/e-book/" target="_blank" rel="noopener">Guia grátis</a><a href="https://www.instagram.com/ledbrasilia/" target="_blank" rel="noopener">Instagram</a></div>
      <div><h4>Atendimento</h4><p>SIA Sul, Quadra 4C, Bloco E, Lote 45, Loja 65, Guará, Brasília, DF</p><a href="tel:+556132644841">(61) 3264-4841</a><button type="button" class="linkish" data-open-form>WhatsApp</button></div>
      <div><h4>Pagamento</h4><p>Pix com 5% de desconto, cartão em até 10 vezes sem juros e boleto.</p><p>Entrega em todo o DF e retirada na loja.</p></div>
    </div>
    <p class="foot-small">LED Brasília, 2026. Proposta de e-commerce da Concept Agência. Preços, especificações e depoimentos são ilustrativos.</p>
  </footer>
  <button class="wa-float" type="button" data-open-form aria-label="Chamar no WhatsApp">
    <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.4.7 4.7 1.9 6.7L3 29l6.9-2.1c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.7 12.7-12.6C28.7 8.6 23 3 16 3Zm0 23.1c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.1 1.2 1.3-4-.3-.4c-1.1-1.7-1.6-3.6-1.6-5.6C5.5 9.8 10.2 5.2 16 5.2s10.5 4.6 10.5 10.4S21.8 26.1 16 26.1Zm5.8-7.8c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.8 5 .8.3 1.4.5 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.3.2-1.5-.1-.2-.3-.3-.6-.4Z"/></svg>
    <span>WhatsApp</span>
  </button>

  <aside class="drawer" data-drawer aria-hidden="true">
    <div class="drawer-scrim" data-close-cart></div>
    <div class="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="drawerTitle">
      <div class="drawer-head"><h2 id="drawerTitle">Seu carrinho</h2><button class="x" type="button" data-close-cart aria-label="Fechar carrinho">×</button></div>
      <ul class="drawer-items" data-drawer-items></ul>
      <p class="drawer-empty" data-drawer-empty>Seu carrinho está vazio. Explore o catálogo ou peça ajuda a um consultor.</p>
      <div class="drawer-foot" data-drawer-foot>
        <div class="drawer-total"><span>Subtotal</span><b data-drawer-total>R$ 0,00</b></div>
        <p data-drawer-pix></p>
        <a class="btn btn-light" href="carrinho.html">Finalizar compra</a>
        <button class="btn btn-ghost-dark" type="button" data-open-form data-from-list>Pedir orçamento a um consultor</button>
      </div>
    </div>
  </aside>

  <div class="toast" data-toast role="status" aria-live="polite"></div>

  <div class="lbx" data-lbx aria-hidden="true">
    <div class="lbx-scrim" data-close-lbx></div>
    <div class="lbx-body" role="dialog" aria-modal="true" aria-label="Visualização ampliada">
      <button class="x lbx-x" type="button" data-close-lbx aria-label="Fechar">×</button>
      <div class="lbx-media" data-lbx-media></div>
      <div class="lbx-cap" data-lbx-cap></div>
    </div>
  </div>

  <div class="lf" data-lf aria-hidden="true">
    <div class="lf-scrim" data-close-form></div>
    <div class="lf-box" role="dialog" aria-modal="true" aria-labelledby="lfTitle" data-lf-box>
      <div class="lf-glow" aria-hidden="true"></div>
      <button class="x lf-x" type="button" data-close-form aria-label="Fechar formulário">×</button>
      <div class="bulbs" aria-hidden="true"><span class="bulb"></span><span class="bulb"></span><span class="bulb"></span><span class="bulb"></span><span class="bulb"></span></div>
      <p class="lf-progress" data-lf-progress>Etapa 1 de 5</p>
      <form class="lf-form" data-lf-form novalidate>
        <fieldset class="lf-step is-on" data-s="1">
          <legend id="lfTitle">Quem vai acender este projeto?</legend>
          <div class="switches">
            <label class="sw"><input type="radio" name="perfil" value="Cliente final"><span class="sw-ui"></span><span class="sw-t">Sou cliente final<small>Casa ou apartamento</small></span></label>
            <label class="sw"><input type="radio" name="perfil" value="Arquiteto ou designer"><span class="sw-ui"></span><span class="sw-t">Sou arquiteto ou designer<small>Especifico para clientes</small></span></label>
            <label class="sw"><input type="radio" name="perfil" value="Construtora"><span class="sw-ui"></span><span class="sw-t">Sou de construtora<small>Obra ou empreendimento</small></span></label>
            <label class="sw"><input type="radio" name="perfil" value="Empresa ou comércio"><span class="sw-ui"></span><span class="sw-t">Tenho empresa ou comércio<small>Loja, escritório, clínica, restaurante</small></span></label>
          </div>
        </fieldset>
        <fieldset class="lf-step" data-s="2">
          <legend>Quais ambientes vamos iluminar?</legend>
          <p class="lf-help">Marque quantos quiser. Cada um acende ao ser escolhido.</p>
          <div class="rooms">
            ${["Sala", "Quarto", "Cozinha", "Banheiro", "Área externa", "Escritório", "Comércio", "Indústria", "Garagem"].map(v => `<label class="room"><input type="checkbox" name="amb" value="${v}"><span>${v}</span></label>`).join("")}
          </div>
        </fieldset>
        <fieldset class="lf-step" data-s="3">
          <legend>Que clima de luz você imagina?</legend>
          <p class="lf-help">Arraste. A caixa muda de cor junto com a sua escolha.</p>
          <div class="lf-dial">
            <span class="lf-k" data-lf-k>3000 K</span>
            <span class="lf-kname" data-lf-kname>Aconchegante</span>
            <label class="sr-only" for="lfK">Temperatura desejada</label>
            <input id="lfK" class="range range-k" type="range" min="2700" max="6500" step="100" value="3000" name="kelvin">
            <div class="range-scale" aria-hidden="true"><span>Aconchegante</span><span>Neutra</span><span>Clara</span></div>
            <label class="sw sw-inline"><input type="checkbox" name="kelvin_ajuda" value="sim"><span class="sw-ui"></span><span class="sw-t">Ainda não sei, quero ajuda para escolher</span></label>
          </div>
        </fieldset>
        <fieldset class="lf-step" data-s="4">
          <legend>Em que momento está o projeto?</legend>
          <div class="switches">
            <label class="sw"><input type="radio" name="momento" value="Trocar lâmpadas ou luminárias"><span class="sw-ui"></span><span class="sw-t">Trocar lâmpadas ou luminárias<small>Quero a peça certa para o que já existe</small></span></label>
            <label class="sw"><input type="radio" name="momento" value="Reforma"><span class="sw-ui"></span><span class="sw-t">Estou reformando<small>Um ou mais ambientes</small></span></label>
            <label class="sw"><input type="radio" name="momento" value="Obra nova"><span class="sw-ui"></span><span class="sw-t">Obra nova<small>Ainda dá para definir os pontos</small></span></label>
            <label class="sw"><input type="radio" name="momento" value="Cobrir orçamento de outra loja"><span class="sw-ui"></span><span class="sw-t">Quero cobrir um orçamento<small>Já tenho proposta de outra loja</small></span></label>
          </div>
        </fieldset>
        <fieldset class="lf-step" data-s="5">
          <legend>Para quem enviamos a proposta?</legend>
          <div class="fields">
            <label class="field"><span>Seu nome</span><input type="text" name="nome" autocomplete="name" placeholder="Como podemos te chamar"></label>
            <label class="field"><span>WhatsApp com DDD</span><input type="tel" name="fone" autocomplete="tel" inputmode="tel" placeholder="(61) 90000-0000"></label>
            <label class="field"><span>Bairro ou cidade</span><input type="text" name="local" autocomplete="address-level2" placeholder="Ex.: Asa Sul, Águas Claras"></label>
          </div>
          <p class="lf-list-note" data-lf-list hidden></p>
        </fieldset>
        <p class="lf-error" data-lf-error role="alert"></p>
        <div class="lf-nav">
          <button class="btn btn-ghost" type="button" data-lf-back>Voltar</button>
          <button class="btn btn-light" type="button" data-lf-next>Próximo</button>
          <button class="btn btn-light" type="submit" data-lf-send hidden>Acender e enviar no WhatsApp</button>
        </div>
      </form>
      <div class="lf-done" data-lf-done hidden>
        <div class="check" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29"/><path d="M19 33l9 9 17-19"/></svg></div>
        <h2>Projeto aceso!</h2>
        <p>Abrimos a conversa no WhatsApp da LED Brasília com as suas respostas. Toque em enviar e um consultor responde em horário comercial.</p>
        <div class="lf-done-actions">
          <a class="btn btn-light" data-wa-again href="#" target="_blank" rel="noopener">Ir para o WhatsApp novamente</a>
          <button class="btn btn-ghost" type="button" data-lf-redo>Refazer formulário</button>
        </div>
      </div>
    </div>
  </div>`;

  $("[data-header]")?.insertAdjacentHTML("afterbegin", headerHTML);
  document.body.insertAdjacentHTML("beforeend", footerHTML);

  /* ---------- topo: rolagem e menu mobile ---------- */
  const top = $(".top");
  const onTop = () => { if (!top.classList.contains("is-fixed-solid")) top.classList.toggle("is-solid", scrollY > 40); };
  addEventListener("scroll", onTop, { passive: true }); onTop();
  const mnav = $("[data-mnav]"), mbtn = $("[data-menu]");
  mbtn.addEventListener("click", () => {
    const open = !mnav.classList.contains("is-open");
    mnav.classList.toggle("is-open", open); mbtn.setAttribute("aria-expanded", open); mnav.setAttribute("aria-hidden", !open);
    document.body.classList.toggle("is-locked", open); top.classList.toggle("menu-open", open);
  });
  $$("a", mnav).forEach(a => a.addEventListener("click", () => mbtn.click()));
  const searchQ = new URLSearchParams(location.search).get("q");
  if (searchQ) $$("input[name=q]").forEach(i => i.value = searchQ);

  /* ---------- carrinho ---------- */
  const KEY = "ledbsb-carrinho";
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { cart = []; }
  cart = cart.filter(i => LED.byId(i.id));
  const listeners = [];
  LED.cart = {
    items: () => cart,
    count: () => cart.reduce((a, i) => a + i.qty, 0),
    subtotal: () => cart.reduce((a, i) => a + LED.byId(i.id).price * i.qty, 0),
    add(id, opt = {}) {
      const p = LED.byId(id);
      const fin = opt.fin || p.fins[0], temp = opt.temp || p.temps[0], qty = opt.qty || 1;
      const key = `${id}|${fin}|${temp}`;
      const it = cart.find(i => i.key === key);
      if (it) it.qty += qty; else cart.push({ key, id: +id, fin, temp, qty });
      save(); toast(`${p.n} no carrinho`);
    },
    setQty(key, q) { const it = cart.find(i => i.key === key); if (!it) return; it.qty = q; if (q <= 0) cart = cart.filter(i => i.key !== key); save(); },
    clear() { cart = []; save(); },
    on(fn) { listeners.push(fn); },
    lines() {
      return cart.map(i => { const p = LED.byId(i.id); const f = p.finsFull.find(x => x.k === i.fin); return `${i.qty}x ${p.n} (${f ? f.n : i.fin}, ${i.temp} K)`; });
    },
  };
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {}
    renderDrawer(); listeners.forEach(fn => fn());
  }
  const pill = $(".cart-pill");
  function renderDrawer() {
    const c = LED.cart.count();
    $$("[data-cart-count]").forEach(e => e.textContent = c);
    pill.classList.toggle("has-items", c > 0);
    pill.classList.remove("bump"); void pill.offsetWidth; if (c) pill.classList.add("bump");
    $("[data-drawer-items]").innerHTML = cart.map(i => {
      const p = LED.byId(i.id); const f = p.finsFull.find(x => x.k === i.fin);
      return `<li><img src="${LED.pImg(p.id)}" alt=""><div><a href="${LED.url(p)}"><b>${p.n}</b></a><span>${f ? f.n : ""}, ${i.temp} K</span><span class="di-price">${LED.money(p.price * i.qty)}</span></div>
        <div class="qty"><button type="button" data-q="-1" data-key="${i.key}" aria-label="Diminuir">−</button><output>${i.qty}</output><button type="button" data-q="1" data-key="${i.key}" aria-label="Aumentar">+</button></div></li>`;
    }).join("");
    const empty = !cart.length;
    $("[data-drawer-empty]").hidden = !empty; $("[data-drawer-foot]").hidden = empty;
    $("[data-drawer-total]").textContent = LED.money(LED.cart.subtotal());
    $("[data-drawer-pix]").textContent = `${LED.money(LED.pix(LED.cart.subtotal()))} no Pix, ou em até ${LED.parcelas(LED.cart.subtotal())}x sem juros no cartão.`;
  }
  $("[data-drawer-items]").addEventListener("click", e => {
    const b = e.target.closest("[data-q]"); if (!b) return;
    const it = cart.find(i => i.key === b.dataset.key); LED.cart.setQty(b.dataset.key, it.qty + +b.dataset.q);
  });
  const drawer = $("[data-drawer]");
  LED.openCart = () => { drawer.classList.add("is-open"); drawer.setAttribute("aria-hidden", "false"); document.body.classList.add("is-locked"); $(".x", drawer).focus(); };
  const closeCart = () => { drawer.classList.remove("is-open"); drawer.setAttribute("aria-hidden", "true"); document.body.classList.remove("is-locked"); };
  $$("[data-open-cart]").forEach(b => b.addEventListener("click", LED.openCart));
  $$("[data-close-cart]").forEach(b => b.addEventListener("click", closeCart));
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-add]"); if (!b || b.closest("[data-drawer]")) return;
    e.preventDefault(); LED.cart.add(b.dataset.add);
    b.classList.add("is-added"); const t = b.textContent; b.textContent = "Adicionado"; setTimeout(() => { b.textContent = t; b.classList.remove("is-added"); }, 1400);
  });
  renderDrawer();

  /* ---------- aviso ---------- */
  const toastEl = $("[data-toast]"); let tt;
  function toast(msg) {
    toastEl.innerHTML = `<span>${msg}</span><button type="button" data-open-cart-t>Ver carrinho</button>`;
    toastEl.classList.add("is-on"); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove("is-on"), 3200);
  }
  LED.toast = toast;
  toastEl.addEventListener("click", e => { if (e.target.closest("[data-open-cart-t]")) { toastEl.classList.remove("is-on"); LED.openCart(); } });

  /* ---------- lightbox ---------- */
  const lbx = $("[data-lbx]");
  LED.lightbox = ({ img, video, cap }) => {
    $("[data-lbx-media]").innerHTML = video
      ? `<video src="${video}" autoplay controls playsinline loop></video>`
      : `<img src="${img}" alt="">`;
    $("[data-lbx-cap]").innerHTML = cap || "";
    lbx.classList.add("is-open"); lbx.setAttribute("aria-hidden", "false"); document.body.classList.add("is-locked");
    $(".lbx-x", lbx).focus();
  };
  const closeLbx = () => { lbx.classList.remove("is-open"); lbx.setAttribute("aria-hidden", "true"); $("[data-lbx-media]").innerHTML = ""; document.body.classList.remove("is-locked"); };
  $$("[data-close-lbx]").forEach(b => b.addEventListener("click", closeLbx));

  /* ---------- formulário "Acenda seu projeto" ---------- */
  const lf = $("[data-lf]"), box = $("[data-lf-box]"), form = $("[data-lf-form]");
  const stepsF = $$(".lf-step", form), bulbs = $$(".bulb", lf);
  const nextB = $("[data-lf-next]"), backB = $("[data-lf-back]"), sendB = $("[data-lf-send]");
  const err = $("[data-lf-error]"), nav = $(".lf-nav"), done = $("[data-lf-done]"), lfK = $("#lfK");
  const TOTAL = stepsF.length;
  let cur = 1, lastFocus = null, preset = null;

  function setLfColor() {
    const help = form.kelvin_ajuda.checked;
    const c = help ? [255, 200, 140] : LED.kColor(+lfK.value);
    box.style.setProperty("--lfc", `rgb(${c})`);
    $("[data-lf-k]").textContent = help ? "?" : `${lfK.value} K`;
    $("[data-lf-kname]").textContent = help ? "Nosso consultor ajuda a escolher" : LED.kName(+lfK.value);
  }
  lfK.addEventListener("input", () => { form.kelvin_ajuda.checked = false; setLfColor(); });
  form.kelvin_ajuda.addEventListener("change", setLfColor);

  function show(n) {
    cur = n;
    stepsF.forEach(s => s.classList.toggle("is-on", +s.dataset.s === n));
    bulbs.forEach((b, i) => { b.classList.toggle("is-on", i < n - 1); b.classList.toggle("is-now", i === n - 1); });
    box.style.setProperty("--lit", (n - 1) / TOTAL);
    $("[data-lf-progress]").textContent = `Etapa ${n} de ${TOTAL}`;
    nav.classList.toggle("can-back", n > 1);
    nextB.hidden = n === TOTAL; sendB.hidden = n !== TOTAL; err.textContent = "";
    const f = $(".lf-step.is-on input", form);
    if (f && lf.classList.contains("is-open")) setTimeout(() => f.focus({ preventScroll: true }), 60);
  }
  function valid(n) {
    const fd = new FormData(form);
    if (n === 1 && !fd.get("perfil")) return "Escolha uma opção para continuar.";
    if (n === 2 && !fd.getAll("amb").length) return "Marque pelo menos um ambiente.";
    if (n === 4 && !fd.get("momento")) return "Escolha o momento do seu projeto.";
    if (n === 5) {
      if ((fd.get("nome") || "").trim().length < 2) return "Escreva seu nome.";
      if ((fd.get("fone") || "").replace(/\D/g, "").length < 10) return "Informe o WhatsApp com DDD, por exemplo (61) 99999-0000.";
    }
    return "";
  }
  nextB.addEventListener("click", () => { const m = valid(cur); if (m) { err.textContent = m; return; } show(cur + 1); });
  backB.addEventListener("click", () => cur > 1 && show(cur - 1));
  form.addEventListener("change", e => { if (e.target.type === "radio") setTimeout(() => { if (!valid(cur) && cur < TOTAL) show(cur + 1); }, 380); err.textContent = ""; });
  form.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.tagName === "INPUT" && cur < TOTAL) { e.preventDefault(); nextB.click(); } });
  LED.phoneMask = el => el.addEventListener("input", e => {
    const d = e.target.value.replace(/\D/g, "").slice(0, 11); let v = d;
    if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 7) v = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    e.target.value = v;
  });
  LED.phoneMask(form.fone);
  LED.waLink = text => `https://wa.me/${LED.WA}?text=${encodeURIComponent(text)}`;

  function buildMsg() {
    const fd = new FormData(form), help = fd.get("kelvin_ajuda"), k = +fd.get("kelvin");
    const L = ["Olá, LED Brasília! Vim pelo site e quero acender meu projeto.", "",
      `Nome: ${fd.get("nome").trim()}`, `WhatsApp: ${fd.get("fone")}`, `Perfil: ${fd.get("perfil")}`,
      `Ambientes: ${fd.getAll("amb").join(", ")}`,
      `Clima de luz: ${help ? "quero ajuda para escolher" : `${k} K (${LED.kName(k).toLowerCase()})`}`,
      `Momento: ${fd.get("momento")}`];
    if ((fd.get("local") || "").trim()) L.push(`Local: ${fd.get("local").trim()}`);
    if (LED.context) L.push(`Interesse: ${LED.context}`);
    const items = LED.cart.lines();
    if (items.length) { L.push("", "Itens do meu carrinho:"); items.forEach(i => L.push(`- ${i}`)); }
    return LED.waLink(L.join("\n"));
  }
  form.addEventListener("submit", e => {
    e.preventDefault();
    const m = valid(TOTAL); if (m) { err.textContent = m; return; }
    const url = buildMsg();
    $("[data-wa-again]").href = url;
    window.open(url, "_blank", "noopener");
    bulbs.forEach(b => { b.classList.add("is-on"); b.classList.remove("is-now"); });
    box.style.setProperty("--lit", 1);
    form.hidden = true; $("[data-lf-progress]").textContent = "Tudo aceso"; done.hidden = false;
    $("[data-wa-again]").focus();
  });
  function prefill() {
    if (preset === "cobrir") form.querySelector('[name="momento"][value="Cobrir orçamento de outra loja"]').checked = true;
    if (preset === "profissional") form.querySelector('[name="perfil"][value="Arquiteto ou designer"]').checked = true;
    const note = $("[data-lf-list]"), n = LED.cart.count();
    note.hidden = !n;
    if (n) note.textContent = `Os ${n} ${n > 1 ? "itens" : "item"} do seu carrinho vão junto na mensagem.`;
  }
  function resetForm() { form.reset(); lfK.value = 3000; done.hidden = true; form.hidden = false; setLfColor(); }
  $("[data-lf-redo]").addEventListener("click", () => { resetForm(); prefill(); show(1); });
  LED.openForm = btn => {
    lastFocus = btn; preset = btn?.dataset?.preset || null;
    if (drawer.classList.contains("is-open")) closeCart();
    if (mnav.classList.contains("is-open")) mbtn.click();
    if (!done.hidden) resetForm();
    prefill(); setLfColor();
    lf.classList.add("is-open"); lf.setAttribute("aria-hidden", "false"); document.body.classList.add("is-locked");
    show(1);
  };
  const closeForm = () => { lf.classList.remove("is-open"); lf.setAttribute("aria-hidden", "true"); document.body.classList.remove("is-locked"); lastFocus?.focus?.({ preventScroll: true }); };
  document.addEventListener("click", e => { const b = e.target.closest("[data-open-form]"); if (b) { e.preventDefault(); LED.openForm(b); } });
  $$("[data-close-form]").forEach(b => b.addEventListener("click", closeForm));
  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (lbx.classList.contains("is-open")) closeLbx();
    else if (lf.classList.contains("is-open")) closeForm();
    else if (drawer.classList.contains("is-open")) closeCart();
    else if (mnav.classList.contains("is-open")) mbtn.click();
  });
  setLfColor();

  /* ---------- vídeos: tocam só quando visíveis ---------- */
  LED.autoVideos = root => {
    const io = new IntersectionObserver(es => es.forEach(en => { const v = en.target; if (en.isIntersecting && !LED.reduce) v.play().catch(() => {}); else v.pause(); }), { threshold: .4 });
    $$("video[data-auto]", root).forEach(v => io.observe(v));
  };
})();
