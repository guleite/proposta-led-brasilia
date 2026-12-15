/* LED Brasília | carrinho e fechamento do pedido pelo WhatsApp */
(() => {
  const { $ } = LED;
  const root = $("[data-cart-root]");
  const st = { ship: "retirada", pay: "pix", coupon: 0, couponCode: "" };
  let sentUrl = null;

  const shipCost = sub => st.ship === "retirada" ? 0 : st.ship === "df" ? (sub >= 499 ? 0 : 19.9) : 39.9;
  const shipLabel = { retirada: "Retirar na loja do SIA (hoje)", df: "Entrega no DF (amanhã)", br: "Outros estados (5 a 9 dias úteis)" };
  const payLabel = { pix: "Pix com 5% de desconto", cartao: "Cartão em até 10x sem juros", boleto: "Boleto à vista" };

  function totals() {
    const sub = LED.cart.subtotal();
    const pixOff = st.pay === "pix" ? sub * .05 : 0;
    const cup = sub * st.coupon;
    const ship = shipCost(sub);
    return { sub, pixOff, cup, ship, total: sub - pixOff - cup + ship };
  }

  function render() {
    const items = LED.cart.items();
    if (sentUrl) return;
    if (!items.length) {
      root.innerHTML = `<div class="cempty"><h2>Seu carrinho está vazio</h2><p>Explore o catálogo ou acenda um projeto na página inicial para levar a cena inteira.</p><a class="btn btn-dark" href="catalogo.html">Ver catálogo</a></div>`;
      return;
    }
    const t = totals();
    root.innerHTML = `<div class="cart-wrap">
      <section aria-label="Itens do carrinho">
        <ul class="cart-list">${items.map(i => {
          const p = LED.byId(i.id), f = p.finsFull.find(x => x.k === i.fin);
          return `<li class="citem">
            <a href="${LED.url(p)}"><img src="${LED.pImg(p.id)}" alt="${p.n}"></a>
            <div><h3><a href="${LED.url(p)}">${p.n}</a></h3><p class="citem-opt">${f ? f.n : ""}, ${i.temp} K. ${LED.money(p.price)} cada</p><button type="button" class="citem-rm" data-rm="${i.key}">Remover</button></div>
            <div class="stepper"><button type="button" data-q="-1" data-key="${i.key}" aria-label="Diminuir">−</button><input type="number" value="${i.qty}" min="1" max="99" data-qin="${i.key}" aria-label="Quantidade de ${p.n}"><button type="button" data-q="1" data-key="${i.key}" aria-label="Aumentar">+</button></div>
            <b class="citem-price">${LED.money(p.price * i.qty)}</b>
          </li>`;
        }).join("")}</ul>
        <p style="margin-top:22px"><a href="catalogo.html">Continuar comprando</a></p>
      </section>

      <form class="csum" data-checkout novalidate>
        <h2>Resumo do pedido</h2>
        <div class="crow"><span>Subtotal (${LED.cart.count()} ${LED.cart.count() > 1 ? "itens" : "item"})</span><b>${LED.money(t.sub)}</b></div>
        ${t.pixOff ? `<div class="crow crow-pix"><span>Desconto Pix</span><span>− ${LED.money(t.pixOff)}</span></div>` : ""}
        ${t.cup ? `<div class="crow crow-pix"><span>Cupom ${st.couponCode}</span><span>− ${LED.money(t.cup)}</span></div>` : ""}
        <div class="crow"><span>Entrega</span><span>${t.ship ? LED.money(t.ship) : "Grátis"}</span></div>
        <div class="crow crow-total"><span>Total</span><span>${LED.money(t.total)}</span></div>

        <div class="cfield"><span>Entrega</span><div class="cradio">
          ${Object.entries(shipLabel).map(([k, l]) => `<label class="fchk"><input type="radio" name="ship" value="${k}" ${st.ship === k ? "checked" : ""}><span class="fbox"></span>${l}</label>`).join("")}
        </div></div>
        <div class="cfield"><span>Pagamento</span><div class="cradio">
          ${Object.entries(payLabel).map(([k, l]) => `<label class="fchk"><input type="radio" name="pay" value="${k}" ${st.pay === k ? "checked" : ""}><span class="fbox"></span>${l}</label>`).join("")}
        </div></div>
        <label class="cfield"><span>Cupom de desconto</span><span class="coupon"><input name="cupom" placeholder="Ex.: ACENDA10" value="${st.couponCode}"><button class="btn btn-ghost-dark btn-sm" type="button" data-coupon>Aplicar</button></span></label>
        <label class="cfield"><span>Seu nome</span><input name="nome" autocomplete="name" required></label>
        <label class="cfield"><span>WhatsApp com DDD</span><input name="fone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(61) 90000-0000" required></label>
        ${st.ship !== "retirada" ? `<label class="cfield"><span>Endereço de entrega com CEP</span><input name="end" autocomplete="street-address" required></label>` : ""}
        <p class="cerr" data-cerr role="alert"></p>
        <button class="btn btn-light" type="submit">Enviar pedido pelo WhatsApp</button>
        <p style="font-size:var(--fs-xs);color:var(--tinta-2)">Nenhum valor é cobrado agora. O consultor confirma estoque e envia o link de pagamento.</p>
      </form>
    </div>`;
    LED.phoneMask($("input[name=fone]", root));
  }

  root.addEventListener("click", e => {
    const q = e.target.closest("[data-q]"), rm = e.target.closest("[data-rm]");
    if (q) { const it = LED.cart.items().find(i => i.key === q.dataset.key); LED.cart.setQty(q.dataset.key, it.qty + +q.dataset.q); }
    if (rm) LED.cart.setQty(rm.dataset.rm, 0);
    if (e.target.closest("[data-coupon]")) {
      const v = $("input[name=cupom]", root).value.trim().toUpperCase();
      if (v === "ACENDA10") { st.coupon = .1; st.couponCode = v; keep(render); }
      else $("[data-cerr]", root).textContent = v ? "Cupom não encontrado. Confira o código e tente de novo." : "Digite o código do cupom.";
    }
  });
  root.addEventListener("change", e => {
    if (e.target.name === "ship" || e.target.name === "pay") { st[e.target.name] = e.target.value; keep(render); }
    if (e.target.dataset.qin) LED.cart.setQty(e.target.dataset.qin, Math.max(1, Math.min(99, +e.target.value || 1)));
  });

  // preserva o que a pessoa já digitou ao redesenhar
  function keep(fn) {
    const vals = {};
    ["nome", "fone", "end"].forEach(n => { const i = $(`input[name=${n}]`, root); if (i) vals[n] = i.value; });
    fn();
    Object.entries(vals).forEach(([n, v]) => { const i = $(`input[name=${n}]`, root); if (i) i.value = v; });
  }
  LED.cart.on(() => keep(render));

  root.addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, err = $("[data-cerr]", root);
    if (f.nome.value.trim().length < 2) { err.textContent = "Escreva seu nome."; f.nome.focus(); return; }
    if (f.fone.value.replace(/\D/g, "").length < 10) { err.textContent = "Informe o WhatsApp com DDD."; f.fone.focus(); return; }
    if (f.end && f.end.value.trim().length < 8) { err.textContent = "Informe o endereço de entrega com CEP."; f.end.focus(); return; }
    const t = totals();
    const L = ["Olá, LED Brasília! Quero fechar este pedido do site:", "", ...LED.cart.lines().map(l => `- ${l}`), "",
      `Subtotal: ${LED.money(t.sub)}`];
    if (t.pixOff) L.push(`Desconto Pix: -${LED.money(t.pixOff)}`);
    if (t.cup) L.push(`Cupom ${st.couponCode}: -${LED.money(t.cup)}`);
    L.push(`Entrega: ${shipLabel[st.ship]}, ${t.ship ? LED.money(t.ship) : "grátis"}`, `Total: ${LED.money(t.total)}`, `Pagamento: ${payLabel[st.pay]}`, "",
      `Nome: ${f.nome.value.trim()}`, `WhatsApp: ${f.fone.value}`);
    if (f.end) L.push(`Endereço: ${f.end.value.trim()}`);
    sentUrl = LED.waLink(L.join("\n"));
    window.open(sentUrl, "_blank", "noopener");
    const sum = $(".csum", root);
    sum.innerHTML = `<div class="cdone">
      <div class="check" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29"/><path d="M19 33l9 9 17-19"/></svg></div>
      <h2>Pedido enviado!</h2>
      <p>Abrimos o WhatsApp da LED Brasília com o seu pedido de ${LED.money(t.total)}. Toque em enviar e o consultor confirma estoque e pagamento.</p>
      <div class="cdone-actions">
        <a class="btn btn-light" href="${sentUrl}" target="_blank" rel="noopener">Ir para o WhatsApp novamente</a>
        <button class="btn btn-ghost-dark" type="button" data-edit>Editar pedido</button>
      </div></div>`;
    $("[data-edit]", root).addEventListener("click", () => { sentUrl = null; render(); });
  });

  render();
})();
