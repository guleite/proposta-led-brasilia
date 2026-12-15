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

  /* ---------- Linhas (categorias) com foto que segue o cursor ---------- */
  const lines = $("[data-lines]"), float = $("[data-lines-float]");
  lines.innerHTML = LED.CATS.map(c => {
    const n = LED.PRODUCTS.filter(p => p.cat === c.k).length;
    return `<li><a href="catalogo.html?cat=${c.k}" data-img="${c.img}">
      <img class="line-thumb" src="${c.img}" alt="" loading="lazy">
      <span class="line-name">${c.label}</span>
      <span class="line-meta">${c.line}<em>${n} ${n > 1 ? "modelos" : "modelo"}</em></span>
    </a></li>`;
  }).join("");
  const fimg = $("img", float);
  $$("a", lines).forEach(a => {
    a.addEventListener("pointerenter", () => { fimg.src = a.dataset.img; float.classList.add("is-on"); });
    a.addEventListener("pointerleave", () => float.classList.remove("is-on"));
  });
  lines.addEventListener("pointermove", e => {
    float.style.transform = `translate3d(${e.clientX + 24}px,${e.clientY - 140}px,0)`;
  });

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
