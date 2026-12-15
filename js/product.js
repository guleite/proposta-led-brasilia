/* LED Brasília | página do produto */
(() => {
  const { $, $$ } = LED;
  const root = $("[data-pdp]");
  const slug = new URLSearchParams(location.search).get("p");
  const p = LED.bySlug(slug) || (slug ? null : LED.PRODUCTS[0]);
  if (!p) {
    root.innerHTML = `<section class="pdp-missing"><h1>Não encontramos essa luminária.</h1><p>Ela pode ter saído do catálogo online. Veja as peças disponíveis ou fale com um consultor.</p><p><a class="btn btn-dark" href="catalogo.html">Ver catálogo</a></p></section>`;
    return;
  }
  const cat = LED.CATS.find(c => c.k === p.cat);
  const sku = `LB-${String(p.id).padStart(4, "0")}`;
  const par = LED.parcelas(p.price);
  document.title = `${p.n} | LED Brasília`;
  LED.context = `${p.n} (${sku})`;

  // galeria: produto + aplicações em projeto
  const scenesUsing = LED.SCENES.filter(s => s.items.includes(p.id));
  const ambImgs = [...new Set([...p.ambient, ...scenesUsing.map(s => s.img)])].slice(0, 4);
  const gallery = [{ src: LED.pImg(p.id), prod: !p.photo, cap: "" }].concat(ambImgs.map(n => ({ src: LED.projImg(n), prod: false, amb: true, cap: "Inspiração em projeto LED Brasília" })));

  // avaliações deste produto (ilustrativas, escolhidas de forma estável pelo id)
  const pool = LED.REVIEWS;
  const reviews = [0, 1, 2, 3].map(i => pool[(p.id + i * 2) % pool.length]);
  const reel = LED.REELS.find(r => r.p === p.id) || LED.REELS[p.id % LED.REELS.length];
  const dist = [Math.round(p.rc * .82), Math.round(p.rc * .12), Math.round(p.rc * .04), Math.round(p.rc * .01), 0];

  const related = LED.PRODUCTS.filter(x => x.id !== p.id && (x.cat === p.cat || x.amb.some(a => p.amb.includes(a))))
    .sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat) || b.sold - a.sold).slice(0, 4);

  root.innerHTML = `
  <section class="pdp">
    <ol class="crumbs crumbs-dark"><li><a href="index.html">Início</a></li><li><a href="catalogo.html">Catálogo</a></li><li><a href="catalogo.html?cat=${p.cat}">${cat.label}</a></li><li aria-current="page">${p.n}</li></ol>

    <div class="gal">
      <div class="gal-thumbs" role="group" aria-label="Fotos do produto">
        ${gallery.map((g, i) => `<button type="button" class="${g.prod ? "is-prod" : ""}" data-g="${i}" aria-pressed="${i === 0}" aria-label="Foto ${i + 1}${g.amb ? ", aplicação em ambiente" : ""}"><img src="${g.src}" alt=""></button>`).join("")}
      </div>
      <figure class="gal-main${gallery[0].prod ? "" : " is-amb"}" data-gal-main>
        <img src="${gallery[0].src}" alt="${p.n}" data-gal-img>
        <span class="gal-tint" aria-hidden="true"></span>
        <figcaption class="gal-cap" data-gal-cap hidden></figcaption>
      </figure>
    </div>

    <div class="pinfo">
      <span class="pcard-type">${p.tl}${p.badge ? `, ${p.badge.toLowerCase()}` : ""}</span>
      <h1>${p.n}</h1>
      <div class="pinfo-meta">${LED.stars(p.rating)}<a href="#avaliacoes">${String(p.rating).replace(".", ",")} em ${p.rc} avaliações</a><span>Código ${sku}</span></div>
      <p style="margin-top:16px;color:var(--tinta-2)">${p.d}</p>

      <div class="pprice">
        ${p.old ? `<s>De ${LED.money(p.old)}</s>` : ""}
        <span class="pprice-main">${LED.money(p.price)}</span>
        <span class="pprice-pix">${LED.money(LED.pix(p.price))} no Pix, 5% de desconto</span>
        <span class="pprice-par">ou ${par}x de ${LED.money(p.price / par)} sem juros no cartão</span>
      </div>

      <div class="popt">
        <p class="popt-t">Acabamento: <b data-fin-name>${p.finsFull[0].n}</b></p>
        <div class="fin-opts" role="radiogroup" aria-label="Acabamento">
          ${p.finsFull.map((f, i) => `<label class="swatch" title="${f.n}"><input type="radio" name="fin" value="${f.k}" ${i === 0 ? "checked" : ""} aria-label="${f.n}"><span style="--c:${f.hex}"></span></label>`).join("")}
        </div>
      </div>
      <div class="popt">
        <p class="popt-t">Temperatura de cor: <b data-temp-name>${p.temps[0]} K</b></p>
        <div class="temp-opts" role="radiogroup" aria-label="Temperatura de cor">
          ${p.temps.map((t, i) => `<label class="tchip"><input type="radio" name="temp" value="${t}" ${i === 0 ? "checked" : ""}><span style="--c:rgb(${LED.kColor(t)})">${t} K, ${LED.kName(t).toLowerCase()}</span></label>`).join("")}
        </div>
        <p class="temp-note">As fotos de ambiente mudam de tom conforme a temperatura escolhida.</p>
      </div>

      <div class="pbuy">
        <div class="stepper"><button type="button" data-step="-1" aria-label="Diminuir quantidade">−</button><label class="sr-only" for="qty">Quantidade</label><input id="qty" type="number" min="1" max="99" value="1" inputmode="numeric"><button type="button" data-step="1" aria-label="Aumentar quantidade">+</button></div>
        <button class="btn btn-light" type="button" data-buy>Adicionar ao carrinho</button>
        <a class="btn btn-wa" href="#" target="_blank" rel="noopener" data-wa-buy>Comprar pelo WhatsApp</a>
      </div>

      <div class="ship">
        <p><b>Calcule o frete e o prazo</b></p>
        <form data-ship><label class="sr-only" for="cep">CEP</label><input id="cep" inputmode="numeric" placeholder="Digite seu CEP" maxlength="9" autocomplete="postal-code"><button class="btn btn-dark btn-sm" type="submit">Calcular</button></form>
        <ul class="ship-out" data-ship-out></ul>
      </div>

      <ul class="pbenefits">
        <li><span><b>Garantia de ${p.specs["Garantia"]}</b> direto com a loja</span></li>
        <li><span><b>Produto certificado</b> e com nota fiscal</span></li>
        <li><span><b>Cobrimos orçamento</b> de outra loja</span></li>
        <li><span><b>Ajuda técnica</b> para instalar e posicionar</span></li>
      </ul>
    </div>
  </section>

  <section class="psec" aria-labelledby="dTitle">
    <h2 id="dTitle">Sobre a peça</h2>
    <div class="pdesc">
      <div>
        <p>${p.long}</p>
        <div class="pdocs">
          <button class="btn btn-ghost-dark btn-sm" type="button" data-open-form data-preset="profissional">Pedir ficha técnica e fotometria</button>
        </div>
      </div>
      <div>
        <h3>Especificações técnicas</h3>
        <table class="specs"><tbody>
          ${Object.entries(p.specs).map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join("")}
          <tr><th scope="row">Temperaturas disponíveis</th><td>${p.temps.map(t => t + " K").join(", ")}</td></tr>
          <tr><th scope="row">Acabamentos</th><td>${p.finsFull.map(f => f.n).join(", ")}</td></tr>
          <tr><th scope="row">Ambientes indicados</th><td>${p.amb.map(a => LED.AMB.find(x => x.k === a).label).join(", ")}</td></tr>
        </tbody></table>
      </div>
    </div>
  </section>

  <section class="psec" aria-labelledby="aTitle">
    <h2 id="aTitle">Como fica no ambiente</h2>
    <div class="amb-grid">
      ${ambImgs.slice(0, 3).map(n => { const s = LED.SCENES.find(x => x.img === n); const pr = LED.PROJECTS.find(x => x.img === n);
        return `<figure><button type="button" data-zoom="${LED.projImg(n)}" aria-label="Ampliar foto do projeto"><img loading="lazy" src="${LED.projImg(n)}" alt="${pr ? pr.name : "Projeto"} LED Brasília"></button><figcaption>${pr ? `${pr.name}, projeto ${pr.kind.toLowerCase()}` : "Projeto LED Brasília"}${s ? `. ${s.text}` : ""}</figcaption></figure>`; }).join("")}
    </div>
  </section>

  <section class="psec" id="avaliacoes" aria-labelledby="rTitle">
    <h2 id="rTitle">Avaliações de quem comprou</h2>
    <div class="rsum">
      <div class="rsum-box">
        <span class="rsum-n">${String(p.rating).replace(".", ",")}</span>
        <div>${LED.stars(p.rating)}</div>
        <p style="margin-top:6px;color:var(--tinta-2)">${p.rc} avaliações</p>
        <ul class="rbars">${dist.map((d, i) => `<li><b>${5 - i}★</b><span><i style="width:${Math.round(d / p.rc * 100)}%"></i></span>${d}</li>`).join("")}</ul>
      </div>
      <ul class="rlist">
        ${reviews.map((r, i) => `<li class="ritem">
          <div class="ritem-top"><span><b>${r.who}</b>${r.where}</span>${LED.stars(i === 3 ? 4 : r.r)}</div>
          <p>${r.t}</p>
          <span class="ritem-tag">Compra verificada</span>
          ${i < 2 ? `<div class="rmedia">
            <button type="button" data-zoom="${LED.projImg(r.img)}" aria-label="Ampliar foto de ${r.who}"><img loading="lazy" src="${LED.projImg(r.img)}" alt=""></button>
            ${i === 0 ? `<button type="button" class="is-video" data-video="assets/videos/${reel.v}.mp4" aria-label="Assistir ao vídeo de ${r.who}"><img loading="lazy" src="assets/videos/${reel.v}.jpg" alt=""></button>` : ""}
          </div>` : ""}
        </li>`).join("")}
      </ul>
    </div>
    <p class="voices-note" style="padding-left:0;color:var(--tinta-2)">Avaliações ilustrativas para esta proposta.</p>
  </section>

  <section class="psec faq" aria-labelledby="fTitle">
    <h2 id="fTitle">Perguntas frequentes</h2>
    <details><summary>Posso retirar na loja hoje?</summary><p>Sim. Pedidos pagos até as 16h ficam prontos no mesmo dia na loja do SIA Sul, Quadra 4C, Guará. Você recebe um aviso no WhatsApp quando estiver separado.</p></details>
    <details><summary>Qual temperatura de cor devo escolher?</summary><p>3000 K deixa salas e quartos acolhedores. 4000 K é melhor para cozinhas, banheiros e áreas de trabalho. Se estiver em dúvida, um consultor indica pelo WhatsApp a partir de uma foto do ambiente.</p></details>
    <details><summary>Vocês instalam?</summary><p>Indicamos eletricistas parceiros e orientamos a instalação com o seu profissional, com altura, posição e ligação de cada ponto.</p></details>
    <details><summary>Achei mais barato em outra loja.</summary><p>Envie o orçamento. Se for o mesmo produto, cobrimos o valor.</p></details>
  </section>

  <section class="psec" aria-labelledby="relTitle">
    <h2 id="relTitle">Combina com esta peça</h2>
    <ul class="pgrid pgrid-4">${related.map(LED.card).join("")}</ul>
  </section>`;

  /* galeria */
  const main = $("[data-gal-main]"), gimg = $("[data-gal-img]"), gcap = $("[data-gal-cap]");
  let gi = 0;
  function showG(i) {
    gi = i; const g = gallery[i];
    main.classList.toggle("is-amb", !g.prod);
    gimg.src = g.src; gimg.alt = g.amb ? `${p.n} em ambiente` : p.n;
    gcap.hidden = !g.cap; gcap.textContent = g.cap;
    main.classList.toggle("show-tint", !!g.amb);
    $$(".gal-thumbs button").forEach((b, j) => b.setAttribute("aria-pressed", j === i));
  }
  $(".gal-thumbs").addEventListener("click", e => { const b = e.target.closest("[data-g]"); if (b) showG(+b.dataset.g); });
  main.addEventListener("click", () => LED.lightbox({ img: gallery[gi].src, cap: gallery[gi].cap || p.n }));
  // a foto principal só ganha tom quando é ambiente
  const tint = $(".gal-tint");
  const style = document.createElement("style");
  style.textContent = ".gal-main:not(.show-tint) .gal-tint{opacity:0 !important}";
  document.head.appendChild(style);

  /* opções */
  function setTemp(t) {
    $("[data-temp-name]").textContent = `${t} K`;
    main.style.setProperty("--kc", `rgb(${LED.kColor(t)})`);
    const amb = gallery.findIndex(g => g.amb);
    if (amb > 0 && gi === 0) showG(amb);
  }
  root.addEventListener("change", e => {
    if (e.target.name === "fin") $("[data-fin-name]").textContent = p.finsFull.find(f => f.k === e.target.value).n;
    if (e.target.name === "temp") setTemp(+e.target.value);
    updWa();
  });
  main.style.setProperty("--kc", `rgb(${LED.kColor(p.temps[0])})`);

  const qty = $("#qty");
  $$("[data-step]").forEach(b => b.addEventListener("click", () => { qty.value = Math.min(99, Math.max(1, +qty.value + +b.dataset.step)); updWa(); }));
  qty.addEventListener("input", updWa);
  const opt = () => ({ fin: $("input[name=fin]:checked").value, temp: +$("input[name=temp]:checked").value, qty: Math.max(1, +qty.value || 1) });
  $("[data-buy]").addEventListener("click", () => LED.cart.add(p.id, opt()));
  function updWa() {
    const o = opt(), f = p.finsFull.find(x => x.k === o.fin);
    $("[data-wa-buy]").href = LED.waLink(`Olá, LED Brasília! Quero comprar pelo site:\n\n${o.qty}x ${p.n} (${sku})\nAcabamento: ${f.n}\nTemperatura: ${o.temp} K\nValor: ${LED.money(p.price * o.qty)} (${LED.money(LED.pix(p.price * o.qty))} no Pix)`);
  }
  updWa();

  /* frete (simulação da proposta) */
  const cep = $("#cep");
  cep.addEventListener("input", () => { const d = cep.value.replace(/\D/g, "").slice(0, 8); cep.value = d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d; });
  $("[data-ship]").addEventListener("submit", e => {
    e.preventDefault();
    const d = cep.value.replace(/\D/g, ""), out = $("[data-ship-out]");
    if (d.length !== 8) { out.innerHTML = `<li>Digite os 8 números do CEP.</li>`; return; }
    const df = +d.slice(0, 2) >= 70 && +d.slice(0, 2) <= 73;
    const free = p.price * opt().qty >= 499;
    out.innerHTML = `<li><span>Retirar na loja do SIA</span><b>Hoje, grátis</b></li>` +
      (df ? `<li><span>Entrega expressa no DF</span><b>Amanhã, ${free ? "grátis" : "R$ 19,90"}</b></li>`
          : `<li><span>Transportadora</span><b>5 a 9 dias úteis, a partir de R$ 39,90</b></li>`);
  });

  /* mídia das avaliações e ambientes */
  root.addEventListener("click", e => {
    const z = e.target.closest("[data-zoom]"), v = e.target.closest("[data-video]");
    if (z) LED.lightbox({ img: z.dataset.zoom });
    if (v) LED.lightbox({ video: v.dataset.video, cap: `<p>“${reel.q}”</p><b>${reel.who}</b>, ${reel.role}` });
  });
})();
