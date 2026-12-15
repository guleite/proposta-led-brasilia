/* LED Brasília | interações da proposta */
(() => {
  const WA = "556132644841";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const mobile = () => window.matchMedia("(max-width:760px)").matches;
  const noHover = window.matchMedia("(hover:none)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion:reduce)").matches;

  /* ---------------- Catálogo ---------------- */
  const PRODUCTS = [
    { id: 1,  n: "Perfil linear magnético",      t: "trilho",   tl: "Trilho magnético",   d: "Linha contínua de luz para sancas, salas e escritórios.", amb: ["sala","comercial","cozinha"] },
    { id: 3,  n: "Spot magnético direcionável",  t: "trilho",   tl: "Trilho magnético",   d: "Facho preciso para quadros, bancadas e vitrines.",        amb: ["sala","comercial","cozinha"] },
    { id: 4,  n: "Embutido quadrado recuado",    t: "embutido", tl: "Embutido de forro",  d: "Luz sem ofuscamento, aro discreto no gesso.",             amb: ["sala","quarto","cozinha","banheiro","comercial"] },
    { id: 20, n: "Plafon LED quadrado",          t: "embutido", tl: "Plafon de sobrepor", d: "Luz difusa e uniforme, moldura preta fina.",              amb: ["quarto","sala","comercial"] },
    { id: 2,  n: "Pendente tubo slim",           t: "pendente", tl: "Pendente",           d: "Cilindro preto para ilhas e bancadas.",                   amb: ["cozinha","sala","comercial"] },
    { id: 10, n: "Pendente cristal lapidado",    t: "pendente", tl: "Pendente",           d: "Cristal facetado que desenha brilho na mesa.",            amb: ["sala","cozinha"] },
    { id: 11, n: "Pendente anel dourado",        t: "pendente", tl: "Pendente",           d: "Aro de LED em latão escovado.",                           amb: ["quarto","sala"] },
    { id: 12, n: "Pendente oval minimal",        t: "pendente", tl: "Pendente",           d: "Traço de luz para cabeceiras e aparadores.",              amb: ["quarto","sala"] },
    { id: 15, n: "Pendente LED Infinito",        t: "pendente", tl: "Pendente",           d: "Laço contínuo de luz, peça central da sala.",             amb: ["sala","comercial"] },
    { id: 8,  n: "Pendente corda e filamento",   t: "pendente", tl: "Pendente",           d: "Corda natural com lâmpada de filamento.",                 amb: ["cozinha","externa","comercial"] },
    { id: 16, n: "Lustre anéis de cristal",      t: "lustre",   tl: "Lustre",             d: "Anéis sobrepostos para pé-direito alto.",                 amb: ["sala"] },
    { id: 9,  n: "Lustre rústico de corda",      t: "lustre",   tl: "Lustre",             d: "Cinco cúpulas de vidro em madeira e corda.",              amb: ["sala","cozinha","comercial"] },
    { id: 5,  n: "Arandela cubo up and down",    t: "arandela", tl: "Arandela",           d: "Dois fachos que desenham a parede.",                      amb: ["externa","sala","comercial"] },
    { id: 6,  n: "Arandela retangular preta",    t: "arandela", tl: "Arandela",           d: "Linhas retas para fachadas e corredores.",                amb: ["externa","comercial"] },
    { id: 7,  n: "Balizador para escada",        t: "arandela", tl: "Balizador",          d: "Luz baixa que marca cada degrau.",                        amb: ["externa","sala"], photo: true },
    { id: 13, n: "Arandela borboleta",           t: "arandela", tl: "Arandela",           d: "Asas em acrílico texturizado e base dourada.",            amb: ["quarto","sala"] },
    { id: 14, n: "Arandela orbe",                t: "arandela", tl: "Arandela",           d: "Esfera leitosa em haste preta.",                          amb: ["quarto","banheiro","sala"], photo: true },
    { id: 17, n: "Arandela losango",             t: "arandela", tl: "Arandela",           d: "Par simétrico para cabeceiras.",                          amb: ["quarto"], photo: true },
    { id: 18, n: "Arandela anel de luz",         t: "arandela", tl: "Arandela",           d: "Luz indireta em halo dourado.",                           amb: ["quarto","sala","banheiro"], photo: true },
    { id: 19, n: "Arandela de cristal",          t: "arandela", tl: "Arandela",           d: "Cristais que espalham brilho na parede.",                 amb: ["sala","banheiro","quarto"], photo: true },
  ];
  const img = (id) => `assets/produtos/PROD-${id}.jpg`;

  const grid = $("[data-products]");
  const empty = $("[data-empty]");
  const filt = { tipo: "todos", amb: "todos" };

  function renderProducts() {
    const list = PRODUCTS.filter(p =>
      (filt.tipo === "todos" || p.t === filt.tipo) &&
      (filt.amb === "todos" || p.amb.includes(filt.amb)));
    grid.innerHTML = list.map(p => `
      <li class="prod${cart[p.id] ? " in-list" : ""}" data-id="${p.id}">
        <div class="prod-img${p.photo ? " photo" : ""}"><img loading="lazy" src="${img(p.id)}" alt="${p.n}"></div>
        <div class="prod-body">
          <span class="prod-type">${p.tl}</span>
          <h3>${p.n}</h3>
          <p class="prod-desc">${p.d}</p>
          <button type="button" class="prod-btn" data-add="${p.id}" aria-pressed="${!!cart[p.id]}">${cart[p.id] ? "Na sua lista" : "Adicionar à lista"}</button>
        </div>
      </li>`).join("");
    empty.hidden = list.length > 0;
  }

  $$("[data-filter]").forEach(row => {
    row.addEventListener("click", e => {
      const b = e.target.closest(".chip"); if (!b) return;
      $$(".chip", row).forEach(c => c.classList.toggle("is-on", c === b));
      filt[row.dataset.filter] = b.dataset.v;
      renderProducts();
    });
  });

  /* ---------------- Lista de orçamento ---------------- */
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem("ledbsb-lista") || "{}"); } catch { cart = {}; }
  const save = () => { try { localStorage.setItem("ledbsb-lista", JSON.stringify(cart)); } catch {} };
  const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
  const pill = $(".list-pill");

  function syncList(bump) {
    const c = count();
    $$("[data-list-count]").forEach(el => el.textContent = c);
    pill.classList.toggle("has-items", c > 0);
    if (bump) { pill.classList.remove("bump"); void pill.offsetWidth; pill.classList.add("bump"); }
    const box = $("[data-drawer-items]");
    const ids = Object.keys(cart).filter(k => cart[k] > 0);
    box.innerHTML = ids.map(id => {
      const p = PRODUCTS.find(x => x.id == id);
      return `<li><img src="${img(p.id)}" alt=""><div><b>${p.n}</b><span>${p.tl}</span></div>
        <div class="qty"><button type="button" data-q="-1" data-id="${id}" aria-label="Diminuir ${p.n}">−</button><output>${cart[id]}</output><button type="button" data-q="1" data-id="${id}" aria-label="Aumentar ${p.n}">+</button></div></li>`;
    }).join("");
    $("[data-drawer-empty]").hidden = ids.length > 0;
    save();
  }

  grid.addEventListener("click", e => {
    const b = e.target.closest("[data-add]"); if (!b) return;
    const id = b.dataset.add;
    if (cart[id]) delete cart[id]; else cart[id] = 1;
    const li = b.closest(".prod");
    li.classList.toggle("in-list", !!cart[id]);
    b.textContent = cart[id] ? "Na sua lista" : "Adicionar à lista";
    b.setAttribute("aria-pressed", !!cart[id]);
    syncList(true);
  });

  $("[data-drawer-items]").addEventListener("click", e => {
    const b = e.target.closest("[data-q]"); if (!b) return;
    const id = b.dataset.id;
    cart[id] = (cart[id] || 0) + Number(b.dataset.q);
    if (cart[id] <= 0) delete cart[id];
    syncList(); renderProducts();
  });

  const drawer = $("[data-drawer]");
  const openList = () => { drawer.classList.add("is-open"); drawer.setAttribute("aria-hidden", "false"); document.body.classList.add("is-locked"); $(".x", drawer).focus(); };
  const closeList = () => { drawer.classList.remove("is-open"); drawer.setAttribute("aria-hidden", "true"); document.body.classList.remove("is-locked"); };
  $$("[data-open-list]").forEach(b => b.addEventListener("click", openList));
  $$("[data-close-list]").forEach(b => b.addEventListener("click", closeList));

  renderProducts(); syncList();

  /* ---------------- Topo ---------------- */
  const top = $(".top");
  const onTop = () => top.classList.toggle("is-solid", scrollY > 40);
  addEventListener("scroll", onTop, { passive: true }); onTop();

  /* ---------------- Hero: a luz segue o cursor ---------------- */
  const stage = $("[data-spot]");
  const hero = $(".hero");
  let tx = innerWidth * .7, ty = innerHeight * .45, cx = tx, cy = ty, R = 0, targetR = 0;
  let userMoved = false, lastMove = 0, t0 = performance.now();

  hero.addEventListener("pointermove", e => {
    if (e.pointerType === "touch") return;
    const r = hero.getBoundingClientRect();
    tx = e.clientX - r.left; ty = e.clientY - r.top;
    userMoved = true; lastMove = performance.now();
  });

  function powerOn() {
    targetR = mobile() ? Math.min(innerWidth * .62, 260) : Math.max(260, innerWidth * .17);
    if (reduce) { R = targetR; return; }
    // piscada de LED ligando
    const seq = [0, .45, .08, .7, .25, .9, .6, 1];
    seq.forEach((v, i) => setTimeout(() => { R = targetR * v; }, 120 + i * 110));
  }

  function loop(now) {
    const idle = !userMoved || now - lastMove > 3500 || noHover || mobile();
    if (idle) {
      const s = (now - t0) / 1000;
      const w = hero.clientWidth, h = hero.clientHeight;
      if (mobile()) {
        tx = w * (.5 + .3 * Math.sin(s * .7));
        ty = h * (.38 + .16 * Math.sin(s * 1.1 + 1));
      } else {
        tx = w * (.7 + .2 * Math.sin(s * .45));
        ty = h * (.46 + .22 * Math.sin(s * .8 + 1.3));
      }
    }
    cx += (tx - cx) * .12; cy += (ty - cy) * .12;
    stage.style.setProperty("--x", cx + "px");
    stage.style.setProperty("--y", cy + "px");
    stage.style.setProperty("--r", R + "px");
    if (hero.getBoundingClientRect().bottom > 0) requestAnimationFrame(loop);
    else heroPaused = true;
  }
  let heroPaused = false;
  addEventListener("scroll", () => { if (heroPaused && hero.getBoundingClientRect().bottom > 0) { heroPaused = false; requestAnimationFrame(loop); } }, { passive: true });
  addEventListener("resize", () => { targetR = mobile() ? Math.min(innerWidth * .62, 260) : Math.max(260, innerWidth * .17); R = targetR; });

  let started = false;
  const start = () => { if (started) return; started = true; document.documentElement.classList.add("is-ready"); powerOn(); requestAnimationFrame(loop); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(start, 80));
  setTimeout(start, 900); // não espera fonte lenta

  /* ---------------- Fatos acendem ---------------- */
  const io = (el, cls, th = .5) => new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle(cls, en.isIntersecting)), { threshold: th }).observe(el);
  io($(".facts"), "is-lit", .6);

  /* ---------------- Kelvin ---------------- */
  const STOPS = [[2700, [255, 160, 80]], [3000, [255, 180, 108]], [4000, [255, 226, 190]], [5000, [236, 238, 255]], [6500, [196, 216, 255]]];
  function kColor(k) {
    for (let i = 0; i < STOPS.length - 1; i++) {
      const [a, ca] = STOPS[i], [b, cb] = STOPS[i + 1];
      if (k <= b) { const t = (k - a) / (b - a); return ca.map((v, j) => Math.round(v + (cb[j] - v) * t)); }
    }
    return STOPS[STOPS.length - 1][1];
  }
  function kInfo(k) {
    if (k <= 3000) return ["Branco quente", "Aconchegante", "Ideal para salas, quartos e restaurantes. Aquece madeira e pedra, convida a ficar."];
    if (k <= 3500) return ["Branco quente suave", "Acolhedora", "Equilíbrio para salas de jantar, lavabos e recepções que querem calor sem perder nitidez."];
    if (k <= 4500) return ["Branco neutro", "Neutra", "Cozinhas, banheiros e escritórios. Cores fiéis e boa leitura sem cansar a vista."];
    if (k <= 5500) return ["Branco frio", "Clara", "Áreas de trabalho, lojas e consultórios que pedem atenção e precisão."];
    return ["Luz do dia", "Clara", "Galpões, garagens e indústrias. Máximo contraste para tarefas técnicas."];
  }
  const kelvin = $(".kelvin"), kR = $("#kRange"), dR = $("#dRange");
  function updK() {
    const k = +kR.value, c = kColor(k), [name, , tip] = kInfo(k);
    kelvin.style.setProperty("--kc", `rgb(${c})`);
    $("[data-k-out]").textContent = `${k} K`;
    $("[data-k-name]").textContent = name;
    $("[data-k-tip]").textContent = tip;
  }
  function updD() {
    const d = +dR.value;
    $("[data-d-out]").textContent = d + "%";
    kelvin.style.setProperty("--kb", (.25 + d / 100 * .85).toFixed(2));
  }
  kR.addEventListener("input", updK); dR.addEventListener("input", updD); updK(); updD();

  /* ---------------- Projetos: scroll horizontal ---------------- */
  const works = $("[data-works]"), track = $("[data-works-track]"), wbar = $("[data-works-bar]");
  const workItems = $$(".work", track);
  let travel = 0;
  function sizeWorks() {
    if (mobile()) { works.style.height = ""; track.style.transform = ""; return; }
    const sticky = $(".works-sticky");
    travel = Math.max(0, track.scrollWidth - (sticky.clientWidth - track.offsetLeft));
    works.style.height = (innerHeight + travel) + "px";
    scrollWorks();
  }
  function scrollWorks() {
    if (mobile()) return;
    const r = works.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight || 1)));
    track.style.transform = `translate3d(${-travel * p}px,0,0)`;
    wbar.style.transform = `scaleX(${p})`;
    const mid = innerWidth * .62;
    workItems.forEach(w => { const b = w.getBoundingClientRect(); w.classList.toggle("is-near", Math.abs(b.left + b.width / 2 - mid) < b.width * .9); });
  }
  addEventListener("scroll", scrollWorks, { passive: true });
  addEventListener("resize", sizeWorks);
  addEventListener("load", sizeWorks); sizeWorks();

  /* ---------------- Método: circuito ---------------- */
  const method = $("[data-method]"), wire = $("[data-wire]"), steps = $$("[data-step]");
  function circuit() {
    const c = $(".circuit").getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .65 - c.top) / c.height));
    wire.style.strokeDashoffset = 1000 - p * 1000;
    steps.forEach(s => { const b = s.getBoundingClientRect(); s.classList.toggle("is-on", b.top + 14 < innerHeight * .65); });
  }
  addEventListener("scroll", circuit, { passive: true }); circuit();

  /* ---------------- Formulário "Acenda seu projeto" ---------------- */
  const lf = $("[data-lf]"), box = $("[data-lf-box]"), form = $("[data-lf-form]");
  const stepsF = $$(".lf-step", form), bulbs = $$(".bulb", lf);
  const nextB = $("[data-lf-next]"), backB = $("[data-lf-back]"), sendB = $("[data-lf-send]");
  const err = $("[data-lf-error]"), nav = $(".lf-nav"), done = $("[data-lf-done]");
  const lfK = $("#lfK");
  let cur = 1, fromList = false, lastFocus = null;
  const TOTAL = stepsF.length;

  function setLfColor() {
    const help = form.kelvin_ajuda.checked;
    const c = help ? [255, 200, 140] : kColor(+lfK.value);
    box.style.setProperty("--lfc", `rgb(${c})`);
    $("[data-lf-k]").textContent = help ? "?" : `${lfK.value} K`;
    $("[data-lf-kname]").textContent = help ? "Nosso consultor ajuda a escolher" : kInfo(+lfK.value)[1];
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
    nextB.hidden = n === TOTAL; sendB.hidden = n !== TOTAL;
    err.textContent = "";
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
  // escolha única avança sozinha, como um interruptor
  form.addEventListener("change", e => {
    if (e.target.type === "radio") setTimeout(() => { if (!valid(cur)) show(cur + 1); }, 380);
    err.textContent = "";
  });
  form.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.tagName === "INPUT" && cur < TOTAL) { e.preventDefault(); nextB.click(); }
  });

  // máscara de telefone
  form.fone.addEventListener("input", e => {
    const d = e.target.value.replace(/\D/g, "").slice(0, 11);
    let v = d;
    if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 7) v = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    e.target.value = v;
  });

  function listText() {
    return Object.keys(cart).filter(k => cart[k] > 0).map(id => {
      const p = PRODUCTS.find(x => x.id == id); return `${cart[id]}x ${p.n}`;
    });
  }

  function buildMsg() {
    const fd = new FormData(form);
    const help = fd.get("kelvin_ajuda");
    const k = +fd.get("kelvin");
    const lines = [
      "Olá, LED Brasília! Vim pelo site e quero acender meu projeto.",
      "",
      `Nome: ${fd.get("nome").trim()}`,
      `WhatsApp: ${fd.get("fone")}`,
      `Perfil: ${fd.get("perfil")}`,
      `Ambientes: ${fd.getAll("amb").join(", ")}`,
      `Clima de luz: ${help ? "quero ajuda para escolher" : `${k} K (${kInfo(k)[1].toLowerCase()})`}`,
      `Momento: ${fd.get("momento")}`,
    ];
    if ((fd.get("local") || "").trim()) lines.push(`Local: ${fd.get("local").trim()}`);
    const items = listText();
    if (items.length) { lines.push("", "Minha lista do catálogo:"); items.forEach(i => lines.push(`- ${i}`)); }
    return `https://wa.me/${WA}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    const m = valid(5); if (m) { err.textContent = m; return; }
    const url = buildMsg();
    $("[data-wa-again]").href = url;
    window.open(url, "_blank", "noopener");
    bulbs.forEach(b => { b.classList.add("is-on"); b.classList.remove("is-now"); });
    box.style.setProperty("--lit", 1);
    form.hidden = true; $("[data-lf-progress]").textContent = "Tudo aceso";
    done.hidden = false;
    $("[data-wa-again]").focus();
  });

  $("[data-lf-redo]").addEventListener("click", () => {
    form.reset(); lfK.value = 3000; setLfColor();
    done.hidden = true; form.hidden = false; prefill(); show(1);
  });

  let preset = null;
  function prefill() {
    if (preset === "cobrir") form.querySelector('[name="momento"][value="Cobrir orçamento de outra loja"]').checked = true;
    if (preset === "profissional") form.querySelector('[name="perfil"][value="Arquiteto ou designer"]').checked = true;
    const note = $("[data-lf-list]"), items = listText();
    note.hidden = !items.length;
    if (items.length) note.textContent = `Sua lista com ${count()} ${count() > 1 ? "peças" : "peça"} vai junto na mensagem.`;
  }

  function openForm(btn) {
    lastFocus = btn;
    preset = btn?.dataset.preset || null;
    fromList = btn?.hasAttribute("data-from-list");
    if (drawer.classList.contains("is-open")) closeList();
    if (!done.hidden) { done.hidden = true; form.hidden = false; form.reset(); lfK.value = 3000; }
    prefill(); setLfColor();
    lf.classList.add("is-open"); lf.setAttribute("aria-hidden", "false"); document.body.classList.add("is-locked");
    show(1);
  }
  function closeForm() {
    lf.classList.remove("is-open"); lf.setAttribute("aria-hidden", "true"); document.body.classList.remove("is-locked");
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  }
  $$("[data-open-form]").forEach(b => b.addEventListener("click", () => openForm(b)));
  $$("[data-close-form]").forEach(b => b.addEventListener("click", closeForm));
  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (lf.classList.contains("is-open")) closeForm();
    else if (drawer.classList.contains("is-open")) closeList();
  });
  setLfColor();
})();
