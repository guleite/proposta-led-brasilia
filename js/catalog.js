/* LED Brasília | catálogo com filtros */
(() => {
  const { $, $$ } = LED;
  const P = LED.PRODUCTS;
  const qs = new URLSearchParams(location.search);
  const PRICES = [["ate150", "Até R$ 150", 0, 150], ["150a400", "R$ 150 a R$ 400", 150, 400], ["400a1000", "R$ 400 a R$ 1.000", 400, 1000], ["1000", "Acima de R$ 1.000", 1000, 1e9]];
  const FINS = {};
  P.forEach(p => p.finsFull.forEach(f => FINS[f.k] = f));
  const TEMPS = [[2700, "2700 K, bem quente"], [3000, "3000 K, quente"], [4000, "4000 K, neutra"]];

  const st = {
    cat: new Set(qs.get("cat") ? [qs.get("cat")] : []),
    amb: new Set(qs.get("amb") ? [qs.get("amb")] : []),
    fin: new Set(), temp: new Set(qs.get("temp") ? [+qs.get("temp")] : []),
    price: null, dim: false, sale: false, q: (qs.get("q") || "").trim().toLowerCase(), sort: "rel",
  };
  const count = fn => P.filter(fn).length;
  const chk = (group, v, label, n, type = "checkbox") =>
    `<label class="fchk"><input type="${type}" name="${group}" value="${v}"><span class="fbox"></span>${label}${n != null ? `<em>${n}</em>` : ""}</label>`;

  $('[data-f="cat"]').innerHTML = LED.CATS.map(c => chk("cat", c.k, c.label, count(p => p.cat === c.k))).join("");
  $('[data-f="amb"]').innerHTML = LED.AMB.map(a => chk("amb", a.k, a.label, count(p => p.amb.includes(a.k)))).join("");
  $('[data-f="fin"]').innerHTML = Object.values(FINS).map(f => `<label class="swatch" title="${f.n}"><input type="checkbox" name="fin" value="${f.k}" aria-label="${f.n}"><span style="--c:${f.hex}"></span></label>`).join("");
  $('[data-f="temp"]').innerHTML = TEMPS.map(([k, l]) => chk("temp", k, l, count(p => p.temps.includes(k)))).join("");
  $('[data-f="price"]').innerHTML = chk("price", "", "Qualquer preço", null, "radio") + PRICES.map(([k, l]) => chk("price", k, l, null, "radio")).join("");

  // estado inicial nos controles
  $$("input[name=cat]").forEach(i => i.checked = st.cat.has(i.value));
  $$("input[name=amb]").forEach(i => i.checked = st.amb.has(i.value));
  $$("input[name=temp]").forEach(i => i.checked = st.temp.has(+i.value));
  $('input[name=price][value=""]').checked = true;

  const side = $("[data-side]");
  side.addEventListener("change", e => {
    const i = e.target;
    if (["cat", "amb", "fin"].includes(i.name)) i.checked ? st[i.name].add(i.value) : st[i.name].delete(i.value);
    if (i.name === "temp") i.checked ? st.temp.add(+i.value) : st.temp.delete(+i.value);
    if (i.name === "price") st.price = i.value || null;
    if (i.hasAttribute("data-dim")) st.dim = i.checked;
    if (i.hasAttribute("data-sale")) st.sale = i.checked;
    render();
  });
  $("[data-sort]").addEventListener("change", e => { st.sort = e.target.value; render(); });
  $$("[data-side-open]").forEach(b => b.addEventListener("click", () => { side.classList.add("is-open"); document.body.classList.add("is-locked"); }));
  $$("[data-side-close]").forEach(b => b.addEventListener("click", () => { side.classList.remove("is-open"); document.body.classList.remove("is-locked"); }));

  function list() {
    let r = P.filter(p =>
      (!st.cat.size || st.cat.has(p.cat)) &&
      (!st.amb.size || p.amb.some(a => st.amb.has(a))) &&
      (!st.fin.size || p.fins.some(f => st.fin.has(f))) &&
      (!st.temp.size || p.temps.some(t => st.temp.has(t))) &&
      (!st.dim || p.dim) && (!st.sale || p.old) &&
      (!st.price || (() => { const [, , a, b] = PRICES.find(x => x[0] === st.price); return p.price >= a && p.price < b; })()) &&
      (!st.q || (p.n + " " + p.tl + " " + p.d).toLowerCase().includes(st.q)));
    const s = { sold: (a, b) => b.sold - a.sold, asc: (a, b) => a.price - b.price, desc: (a, b) => b.price - a.price, rate: (a, b) => b.rating - a.rating || b.rc - a.rc }[st.sort];
    return s ? [...r].sort(s) : r;
  }

  function chips() {
    const c = [];
    st.cat.forEach(v => c.push(["cat", v, LED.CATS.find(x => x.k === v).label]));
    st.amb.forEach(v => c.push(["amb", v, LED.AMB.find(x => x.k === v).label]));
    st.fin.forEach(v => c.push(["fin", v, FINS[v].n]));
    st.temp.forEach(v => c.push(["temp", v, v + " K"]));
    if (st.price) c.push(["price", st.price, PRICES.find(x => x[0] === st.price)[1]]);
    if (st.dim) c.push(["dim", 1, "Dimerizável"]);
    if (st.sale) c.push(["sale", 1, "Em oferta"]);
    if (st.q) c.push(["q", st.q, `Busca: ${st.q}`]);
    $("[data-chips]").innerHTML = c.map(([g, v, l]) => `<button type="button" class="achip" data-g="${g}" data-v="${v}" aria-label="Remover filtro ${l}">${l}</button>`).join("")
      + (c.length > 1 ? `<button type="button" class="achip achip-clear" data-g="all">Limpar filtros</button>` : "");
  }
  $("[data-chips]").addEventListener("click", e => {
    const b = e.target.closest(".achip"); if (!b) return;
    const g = b.dataset.g, v = b.dataset.v;
    if (g === "all") { ["cat", "amb", "fin", "temp"].forEach(k => st[k].clear()); st.price = null; st.dim = st.sale = false; st.q = ""; }
    else if (g === "temp") st.temp.delete(+v);
    else if (["cat", "amb", "fin"].includes(g)) st[g].delete(v);
    else if (g === "price") st.price = null;
    else if (g === "q") { st.q = ""; $$("input[name=q]").forEach(i => i.value = ""); }
    else st[g] = false;
    syncInputs(); render();
  });
  function syncInputs() {
    $$("input[name=cat]").forEach(i => i.checked = st.cat.has(i.value));
    $$("input[name=amb]").forEach(i => i.checked = st.amb.has(i.value));
    $$("input[name=fin]").forEach(i => i.checked = st.fin.has(i.value));
    $$("input[name=temp]").forEach(i => i.checked = st.temp.has(+i.value));
    $$("input[name=price]").forEach(i => i.checked = (i.value || null) === st.price);
    $("[data-dim]").checked = st.dim; $("[data-sale]").checked = st.sale;
  }

  function render() {
    const r = list();
    $("[data-grid]").innerHTML = r.map(LED.card).join("");
    $("[data-empty]").hidden = r.length > 0;
    $("[data-count]").textContent = `${r.length} ${r.length === 1 ? "peça encontrada" : "peças encontradas"}`;
    $$("[data-side-close].cat-filter-btn").forEach(b => b.textContent = `Ver ${r.length} ${r.length === 1 ? "resultado" : "resultados"}`);
    chips();
    const one = st.cat.size === 1 ? LED.CATS.find(c => c.k === [...st.cat][0]) : null;
    $("[data-cat-title]").textContent = one ? one.label : st.q ? `Resultados para “${st.q}”` : "Catálogo de luminárias";
    $("[data-crumb]").textContent = one ? one.label : "Catálogo";
    if (one) $("[data-cat-desc]").textContent = `${one.line}. Peças certificadas, com Pix com desconto e retirada na loja do SIA.`;
    document.title = `${one ? one.label : "Catálogo de luminárias"} | LED Brasília`;
  }
  render();
})();
