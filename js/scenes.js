/* Painel de cenas: cada projeto é uma cena de um painel de automação.
   Aperta a tecla, o ambiente acende; os pontos de luz levam às peças usadas. */
(() => {
  const root = document.querySelector("[data-scenes]");
  if (!root) return;
  const { $, $$ } = LED;

  root.innerHTML = `
  <div class="sc-panel">
    <div class="sc-keypad" role="tablist" aria-label="Escolha uma cena de projeto">
      ${LED.SCENES.map((s, i) => `
        <button type="button" class="sc-key" role="tab" aria-selected="${i === 0}" data-scene="${i}">
          <span class="sc-led" aria-hidden="true"></span>
          <span class="sc-name">${s.name}</span>
          <span class="sc-kind">${s.kind}</span>
        </button>`).join("")}
    </div>
    <div class="sc-dimmer">
      <label for="scDim">Dimmer da cena</label>
      <input id="scDim" class="range range-d" type="range" min="0" max="100" value="100">
      <output data-sc-dim>100%</output>
    </div>
  </div>
  <div class="sc-stage">
    <figure class="sc-photo" data-sc-photo>
      <img data-sc-img src="" alt="">
      <span class="sc-black" aria-hidden="true"></span>
      <div class="sc-spots" data-sc-spots></div>
      <div class="sc-pop" data-sc-pop hidden></div>
    </figure>
    <div class="sc-info">
      <div>
        <h3 data-sc-title></h3>
        <p data-sc-text></p>
        <p class="sc-temp"><span class="sc-swatch" data-sc-sw aria-hidden="true"></span><span data-sc-temp></span></p>
      </div>
      <div class="sc-shop">
        <p class="sc-shop-t">Peças desta cena</p>
        <ul class="sc-items" data-sc-items></ul>
        <button type="button" class="btn btn-light" data-sc-all>Adicionar a cena ao carrinho</button>
      </div>
    </div>
  </div>`;

  const keys = $$(".sc-key", root), img = $("[data-sc-img]", root), photo = $("[data-sc-photo]", root);
  const pop = $("[data-sc-pop]", root), spots = $("[data-sc-spots]", root), dim = $("#scDim", root);
  let cur = -1;

  function setScene(i, first) {
    if (i === cur) return;
    cur = i;
    const s = LED.SCENES[i];
    keys.forEach((k, j) => { k.classList.toggle("is-on", j === i); k.setAttribute("aria-selected", j === i); });
    pop.hidden = true;
    photo.classList.remove("is-power"); void photo.offsetWidth;
    const swap = () => {
      img.src = LED.projImg(s.img); img.alt = `${s.name}, projeto LED Brasília`;
      spots.innerHTML = s.spots.map((sp, n) => {
        const p = LED.byId(sp.p);
        return `<button type="button" class="sc-spot" style="left:${sp.x}%;top:${sp.y}%;--d:${n * .25}s" data-pid="${p.id}" aria-label="Ver ${p.n}"><span></span></button>`;
      }).join("");
      $("[data-sc-title]", root).textContent = s.name;
      $("[data-sc-text]", root).textContent = s.text;
      $("[data-sc-temp]", root).textContent = `Temperatura da cena: ${s.temp} K, luz ${LED.kName(s.temp).toLowerCase()}`;
      $("[data-sc-sw]", root).style.background = `rgb(${LED.kColor(s.temp)})`;
      $("[data-sc-items]", root).innerHTML = s.items.map(id => {
        const p = LED.byId(id);
        return `<li><a href="${LED.url(p)}"><img src="${LED.pImg(p.id)}" alt=""><span><b>${p.n}</b>${LED.money(p.price)}</span></a></li>`;
      }).join("");
      photo.classList.add("is-power");
    };
    if (first || LED.reduce) swap(); else { photo.classList.add("is-off"); setTimeout(() => { photo.classList.remove("is-off"); swap(); }, 260); }
  }

  keys.forEach((k, i) => k.addEventListener("click", () => setScene(i)));
  root.querySelector(".sc-keypad").addEventListener("keydown", e => {
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const n = (cur + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1) + keys.length) % keys.length;
    setScene(n); keys[n].focus();
  });

  dim.addEventListener("input", () => {
    photo.style.setProperty("--dim", (0.06 + dim.value / 100 * 0.94).toFixed(2));
    $("[data-sc-dim]", root).textContent = dim.value + "%";
  });

  spots.addEventListener("click", e => {
    const b = e.target.closest(".sc-spot"); if (!b) return;
    const p = LED.byId(b.dataset.pid);
    pop.innerHTML = `<button type="button" class="x sc-pop-x" aria-label="Fechar">×</button>
      <img src="${LED.pImg(p.id)}" alt="">
      <div><span class="pcard-type">${p.tl}</span><b>${p.n}</b><span class="sc-pop-price">${LED.money(p.price)}</span>
      <div class="sc-pop-act"><a class="btn btn-dark btn-sm" href="${LED.url(p)}">Ver produto</a><button type="button" class="btn btn-ghost-dark btn-sm" data-add="${p.id}">Adicionar</button></div></div>`;
    const x = parseFloat(b.style.left), y = parseFloat(b.style.top);
    pop.style.left = Math.min(Math.max(x, 22), 78) + "%";
    pop.style.top = (y > 55 ? y - 4 : y + 6) + "%";
    pop.classList.toggle("is-up", y > 55);
    pop.hidden = false;
  });
  pop.addEventListener("click", e => { if (e.target.closest(".sc-pop-x")) pop.hidden = true; });

  $("[data-sc-all]", root).addEventListener("click", () => {
    LED.SCENES[cur].items.forEach(id => LED.cart.add(id));
    LED.toast(`Peças da cena ${LED.SCENES[cur].name} no carrinho`);
  });

  setScene(0, true);
})();
