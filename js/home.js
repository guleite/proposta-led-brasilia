/* LED Brasília | interações da página inicial */
(() => {
  const { $, $$ } = LED;
  const noHover = matchMedia("(hover:none)").matches;

  /* ---------- Hero: a luz segue o cursor ---------- */
  const stage = $("[data-spot]"), hero = $(".hero");
  let tx = innerWidth * .7, ty = innerHeight * .45, cx = tx, cy = ty, R = 0, targetR = 0, moved = false, last = 0;
  const t0 = performance.now();
  const radius = () => LED.mobile() ? Math.min(innerWidth * .62, 260) : Math.max(260, innerWidth * .17);
  hero.addEventListener("pointermove", e => {
    if (e.pointerType === "touch") return;
    const r = hero.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; moved = true; last = performance.now();
  });
  function powerOn() {
    targetR = radius();
    if (LED.reduce) { R = targetR; return; }
    [0, .45, .08, .7, .25, .9, .6, 1].forEach((v, i) => setTimeout(() => { R = targetR * v; }, 120 + i * 110));
  }
  let paused = false;
  function loop(now) {
    if (!moved || now - last > 3500 || noHover || LED.mobile()) {
      const s = (now - t0) / 1000, w = hero.clientWidth, h = hero.clientHeight;
      if (LED.mobile()) { tx = w * (.5 + .3 * Math.sin(s * .7)); ty = 96 + (h * .42) * (.5 + .4 * Math.sin(s * 1.1 + 1)); }
      else { tx = w * (.7 + .2 * Math.sin(s * .45)); ty = h * (.46 + .22 * Math.sin(s * .8 + 1.3)); }
    }
    cx += (tx - cx) * .12; cy += (ty - cy) * .12;
    stage.style.setProperty("--x", cx + "px"); stage.style.setProperty("--y", cy + "px"); stage.style.setProperty("--r", R + "px");
    if (hero.getBoundingClientRect().bottom > 0) requestAnimationFrame(loop); else paused = true;
  }
  addEventListener("scroll", () => { if (paused && hero.getBoundingClientRect().bottom > 0) { paused = false; requestAnimationFrame(loop); } }, { passive: true });
  addEventListener("resize", () => { targetR = radius(); R = targetR; });
  let started = false;
  const start = () => { if (started) return; started = true; document.documentElement.classList.add("is-ready"); powerOn(); requestAnimationFrame(loop); };
  (document.fonts?.ready || Promise.resolve()).then(() => setTimeout(start, 80));
  setTimeout(start, 900);

  /* ---------- Fatos acendem ---------- */
  new IntersectionObserver(es => es.forEach(en => en.target.classList.toggle("is-lit", en.isIntersecting)), { threshold: .6 }).observe($(".facts"));

  /* ---------- Linhas: corte do ambiente, cada luz no seu lugar ---------- */
  const room = $("[data-room]");
  const RULE = {
    pendente: { t: "70 a 80 cm acima do tampo", d: "Baixo o bastante para recortar a mesa, alto o bastante para não cruzar o olhar de quem senta.", lab: "75 cm", x: 63.4, y: 63, a: "l" },
    arandela: { t: "1,60 a 1,80 m do piso", d: "Fora da linha dos olhos. Um facho para cima e outro para baixo desenham a parede.", lab: "1,70 m", x: 40.6, y: 72, a: "l" },
    trilho:   { t: "Spots a 30° do quadro", d: "O ângulo tira o reflexo da obra e evita ofuscar quem está no sofá. Os spots deslizam pelo trilho.", lab: "30°", x: 11, y: 34, a: "r" },
    embutido: { t: "60 cm da parede, 1 m entre pontos", d: "Distância que lava a parede de luz sem criar manchas. Luz limpa, sem peça aparente.", lab: "60 cm", x: 92, y: 15, a: "r" },
    lustre:   { t: "2,10 m livres abaixo da peça", d: "Para pé-direito acima de 2,70 m. A peça vira o centro do ambiente sem atrapalhar a passagem.", lab: "2,10 m", x: 76, y: 68, a: "r" },
  };
  const beam = pts => `<polygon class="beam" points="${pts}" fill="url(#gB)"/>`;
  const cotaV = (x, y1, y2) => `<g class="cota"><line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/><line x1="${x - 7}" y1="${y1}" x2="${x + 7}" y2="${y1}"/><line x1="${x - 7}" y1="${y2}" x2="${x + 7}" y2="${y2}"/></g>`;
  const pend = x => `<line class="body-l" x1="${x}" y1="120" x2="${x}" y2="285"/><path class="body" d="M${x - 15} 302 L${x - 6} 285 H${x + 6} L${x + 15} 302 Z"/>`;
  const svg = `<svg viewBox="0 0 1000 560" role="img" aria-label="Corte de um ambiente mostrando onde entra cada tipo de luminária">
    <defs>
      <linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD9A3" stop-opacity=".75"/><stop offset="1" stop-color="#FFD9A3" stop-opacity="0"/></linearGradient>
      <linearGradient id="gU" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFD9A3" stop-opacity=".75"/><stop offset="1" stop-color="#FFD9A3" stop-opacity="0"/></linearGradient>
      <radialGradient id="gP"><stop offset="0" stop-color="#FFD9A3" stop-opacity=".5"/><stop offset="1" stop-color="#FFD9A3" stop-opacity="0"/></radialGradient>
      <clipPath id="cR"><polygon points="30,120 700,120 700,30 970,30 970,520 30,520"/></clipPath>
    </defs>
    <g class="rm">
      <path d="M10 520 H990"/><path d="M30 520 V120 H700 V30 H970 V520"/>
      <path class="rm-soft" d="M30 108 H688 V18 H982 V520"/>
      <path d="M80 470 H300 V505 H80 Z M92 470 V432 H288 V470 M70 452 H90 V505 M290 452 H310 V505"/>
      <rect x="130" y="232" width="120" height="86"/><rect class="rm-soft" x="140" y="242" width="100" height="66"/>
      <path d="M430 405 H650 V413 H430 Z M448 413 V520 M632 413 V520"/>
      <path d="M402 520 V440 M402 462 H424 V520 M678 520 V440 M678 462 H656 V520"/>
      <path d="M790 452 H880 V458 H790 Z M800 458 V520 M870 458 V520 M826 452 C818 430 820 418 835 416 C850 418 852 430 844 452"/>
    </g>
    <g clip-path="url(#cR)">
      <g class="fx" data-cat="trilho">
        <ellipse class="beam" cx="190" cy="275" rx="95" ry="70" fill="url(#gP)"/>
        ${beam("124,164 140,162 222,318 146,326")}${beam("183,166 197,166 232,318 150,318")}${beam("240,162 256,164 234,326 158,318")}
        <rect class="body" x="62" y="120" width="260" height="8"/>
        <rect class="body" x="-8" y="0" width="16" height="26" rx="3" transform="translate(122 136) rotate(-27)"/>
        <rect class="body" x="-8" y="0" width="16" height="26" rx="3" transform="translate(190 138)"/>
        <rect class="body" x="-8" y="0" width="16" height="26" rx="3" transform="translate(258 136) rotate(27)"/>
        <path class="cota" d="M122 140 L122 205 M122 186 A46 46 0 0 0 143 181"/>
        <rect class="hit" x="50" y="110" width="290" height="230"/>
      </g>
      <g class="fx" data-cat="arandela">
        <polygon class="beam" points="352,280 370,280 398,190 324,190" fill="url(#gU)"/>
        ${beam("352,306 370,306 400,410 322,410")}
        <rect class="body" x="350" y="280" width="22" height="26" rx="2"/>
        ${cotaV(392, 293, 520)}
        <rect class="hit" x="320" y="180" width="80" height="240"/>
      </g>
      <g class="fx" data-cat="pendente">
        ${beam("475,302 505,302 530,405 450,405")}${beam("525,302 555,302 580,405 500,405")}${beam("575,302 605,302 630,405 550,405")}
        ${pend(490)}${pend(540)}${pend(590)}
        ${cotaV(624, 302, 405)}
        <rect class="hit" x="440" y="120" width="200" height="290"/>
      </g>
      <g class="fx" data-cat="embutido">
        ${beam("727,35 743,35 800,520 668,520")}${beam("927,35 943,35 990,520 870,520")}
        <rect class="body" x="724" y="30" width="22" height="6"/><rect class="body" x="924" y="30" width="22" height="6"/>
        <g class="cota"><line x1="935" y1="62" x2="970" y2="62"/><line x1="935" y1="55" x2="935" y2="69"/><line x1="970" y1="55" x2="970" y2="69"/></g>
        <rect class="hit" x="715" y="30" width="40" height="120"/><rect class="hit" x="915" y="30" width="55" height="120"/>
      </g>
      <g class="fx" data-cat="lustre">
        <circle class="beam" cx="835" cy="205" r="135" fill="url(#gP)"/>
        ${beam("790,228 880,228 930,520 740,520")}
        <line class="body-l" x1="835" y1="30" x2="835" y2="178"/>
        <ellipse class="body" cx="835" cy="186" rx="52" ry="10"/><ellipse class="body" cx="835" cy="207" rx="38" ry="8"/><ellipse class="body" cx="835" cy="225" rx="23" ry="6"/>
        ${cotaV(770, 231, 520)}
        <rect class="hit" x="775" y="30" width="120" height="210"/>
      </g>
    </g>
  </svg>`;
  room.innerHTML = `
    <div class="rl-tabs" role="tablist" aria-label="Linhas de luminárias">
      ${LED.CATS.map(c => `<button type="button" role="tab" class="rl-tab" data-k="${c.k}" aria-selected="false"><span class="rl-dot" aria-hidden="true"></span>${c.label}</button>`).join("")}
    </div>
    <div class="rl-dots" aria-hidden="true">${LED.CATS.map(() => "<span></span>").join("")}</div>
    <div class="rl-stage">${svg}<span class="rl-label" data-rl-label hidden></span></div>
    <div class="rl-card" data-rl-card aria-live="polite"></div>`;
  const rlStage = $(".rl-stage", room), card = $("[data-rl-card]", room), label = $("[data-rl-label]", room);
  const fxs = $$(".fx", room), tabs = $$(".rl-tab", room);
  const tabBar = $(".rl-tabs", room), dots = $$(".rl-dots span", room);
  let picked = false, current = null;
  // no celular as abas viram carrossel: a aba no centro acende a sua luz
  const isCarousel = () => getComputedStyle(tabBar).overflowX === "auto";
  const centerTab = (t, smooth = true) => {
    if (!isCarousel()) return;
    tabBar.scrollTo({ left: t.offsetLeft - (tabBar.clientWidth - t.offsetWidth) / 2, behavior: smooth && !LED.reduce ? "smooth" : "auto" });
  };
  function pick(k, user, fromSwipe) {
    if (user) picked = true;
    fxs.forEach(f => f.classList.toggle("is-on", f.dataset.cat === k));
    tabs.forEach((t, i) => { t.setAttribute("aria-selected", t.dataset.k === k); dots[i].classList.toggle("is-on", t.dataset.k === k); });
    if (!fromSwipe && user) centerTab(tabs.find(t => t.dataset.k === k));
    if (k === current) return; current = k;
    const c = LED.CATS.find(x => x.k === k), r = RULE[k];
    const ps = LED.PRODUCTS.filter(p => p.cat === k).sort((a, b) => b.sold - a.sold);
    label.hidden = false; label.textContent = r.lab;
    label.style.left = r.x + "%"; label.style.top = r.y + "%"; label.dataset.a = r.a;
    card.innerHTML = `
      <img class="rl-photo" src="${c.img}" alt="${c.label} em projeto LED Brasília" loading="lazy">
      <div class="rl-body">
        <h3>${c.label}</h3>
        <p class="rl-rule">${r.t}</p>
        <p class="rl-desc">${r.d}</p>
        <ul class="rl-prods">${ps.slice(0, 3).map(p => `<li><a href="${LED.url(p)}" title="${p.n}"><img src="${LED.pImg(p.id)}" alt="${p.n}" loading="lazy"></a></li>`).join("")}</ul>
        <a class="btn btn-light" href="catalogo.html?cat=${k}">Ver ${ps.length} ${ps.length > 1 ? "modelos" : "modelo"}</a>
      </div>`;
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => pick(t.dataset.k, true));
    t.addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
      const n = (i + d + tabs.length) % tabs.length; tabs[n].focus(); pick(tabs[n].dataset.k, true);
    });
  });
  fxs.forEach(f => f.addEventListener("click", () => pick(f.dataset.cat, true)));
  let swipeRaf = 0;
  tabBar.addEventListener("scroll", () => {
    if (!isCarousel()) return;
    cancelAnimationFrame(swipeRaf);
    swipeRaf = requestAnimationFrame(() => {
      const mid = tabBar.scrollLeft + tabBar.clientWidth / 2;
      let best = tabs[0], dist = Infinity;
      tabs.forEach(t => { const d = Math.abs(t.offsetLeft + t.offsetWidth / 2 - mid); if (d < dist) { dist = d; best = t; } });
      if (best.getAttribute("aria-selected") !== "true" || !$(".fx.is-on", room)) pick(best.dataset.k, true, true);
    });
  }, { passive: true });
  // ao entrar na tela, o ambiente acende ponto a ponto e depois foca a primeira linha
  pick("pendente"); fxs.forEach(f => f.classList.remove("is-on"));
  const order = ["embutido", "trilho", "arandela", "pendente", "lustre"];
  const ioRoom = new IntersectionObserver(es => {
    if (!es[0].isIntersecting) return; ioRoom.disconnect();
    if (LED.reduce) return pick("pendente");
    order.forEach((k, i) => setTimeout(() => { if (!picked) $(`.fx[data-cat="${k}"]`, room).classList.add("is-on"); }, 300 + i * 380));
    setTimeout(() => { if (!picked) pick("pendente"); }, 300 + order.length * 380 + 1000);
  }, { threshold: .45 });
  ioRoom.observe(rlStage);

  /* ---------- Mais vendidos ---------- */
  const best = [...LED.PRODUCTS].sort((a, b) => b.sold - a.sold).slice(0, 8);
  $("[data-best]").innerHTML = best.map(LED.card).join("");

  /* ---------- Kelvin ---------- */
  const kelvin = $(".kelvin"), kR = $("#kRange"), dR = $("#dRange");
  const tips = k => k <= 3000 ? ["Branco quente", "Ideal para salas, quartos e restaurantes. Aquece madeira e pedra, convida a ficar."]
    : k <= 3500 ? ["Branco quente suave", "Equilíbrio para salas de jantar, lavabos e recepções que querem calor sem perder nitidez."]
    : k <= 4500 ? ["Branco neutro", "Cozinhas, banheiros e escritórios. Cores fiéis e boa leitura sem cansar a vista."]
    : k <= 5500 ? ["Branco frio", "Áreas de trabalho, lojas e consultórios que pedem atenção e precisão."]
    : ["Luz do dia", "Galpões, garagens e indústrias. Máximo contraste para tarefas técnicas."];
  function updK() {
    const k = +kR.value, [name, tip] = tips(k);
    kelvin.style.setProperty("--kc", `rgb(${LED.kColor(k)})`);
    $("[data-k-out]").textContent = `${k} K`; $("[data-k-name]").textContent = name; $("[data-k-tip]").textContent = tip;
    $("[data-k-shop]").href = `catalogo.html?temp=${k <= 3000 ? 3000 : 4000}`;
  }
  function updD() { $("[data-d-out]").textContent = dR.value + "%"; kelvin.style.setProperty("--kb", (.25 + dR.value / 100 * .85).toFixed(2)); }
  kR.addEventListener("input", updK); dR.addEventListener("input", updD); updK(); updD();

  /* ---------- Depoimentos ---------- */
  $("[data-reels]").innerHTML = LED.REELS.map((r, i) => {
    const p = LED.byId(r.p);
    return `<li class="reel">
      <button type="button" class="reel-media" data-reel="${i}" aria-label="Assistir ao vídeo de ${r.who}">
        <video data-auto muted loop playsinline preload="none" poster="assets/videos/${r.v}.jpg" src="assets/videos/${r.v}.mp4"></video>
        <span class="reel-play" aria-hidden="true"></span>
      </button>
      <blockquote><p>“${r.q}”</p><footer><b>${r.who}</b>${r.role}</footer></blockquote>
      <a class="reel-prod" href="${LED.url(p)}"><img src="${LED.pImg(p.id)}" alt=""><span>${p.n}</span></a>
    </li>`;
  }).join("");
  $("[data-reels]").addEventListener("click", e => {
    const b = e.target.closest("[data-reel]"); if (!b) return;
    const r = LED.REELS[b.dataset.reel];
    LED.lightbox({ video: `assets/videos/${r.v}.mp4`, cap: `<p>“${r.q}”</p><b>${r.who}</b>, ${r.role}` });
  });
  LED.autoVideos($("[data-reels]"));

  $("[data-reviews]").innerHTML = LED.REVIEWS.slice(0, 3).map(r => `
    <li class="rv">
      <button type="button" class="rv-photo" data-img="${LED.projImg(r.img)}" aria-label="Ampliar foto enviada por ${r.who}"><img loading="lazy" src="${LED.projImg(r.img)}" alt=""></button>
      <div class="rv-body">${LED.stars(r.r)}<p>${r.t}</p><span><b>${r.who}</b>${r.where}</span></div>
    </li>`).join("");
  $("[data-reviews]").addEventListener("click", e => {
    const b = e.target.closest("[data-img]"); if (b) LED.lightbox({ img: b.dataset.img });
  });

  /* ---------- Método: circuito ---------- */
  const wire = $("[data-wire]"), steps = $$("[data-step]");
  function circuit() {
    const c = $(".circuit").getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * .65 - c.top) / c.height));
    wire.style.strokeDashoffset = 1000 - p * 1000;
    steps.forEach(s => s.classList.toggle("is-on", s.getBoundingClientRect().top + 14 < innerHeight * .65));
  }
  addEventListener("scroll", circuit, { passive: true }); circuit();
})();
