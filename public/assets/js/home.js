/* முகப்பு — hero = "சிறப்பு நேர்காணல்"; கீழே 3 நேர்காணல் அட்டைகள் */
Y.boot((ctx) => {
  const { site, list, featured, cats } = ctx;
  const { esc, icons } = Y;
  const app = document.getElementById("app");

  function heroLines(iv) {
    const given = (iv.heroLines || []).map((s) => s.trim()).filter(Boolean);
    if (given.length) return given.slice(0, 3);
    const qa = iv.qa || [];
    const words = ((qa[0] && (qa[0].hl || qa[0].q)) || iv.title || iv.name).split(/\s+/);
    if (words.length >= 3) {
      const k = Math.ceil(words.length / 3);
      return [words.slice(0, k).join(" "), words.slice(k, 2 * k).join(" "), words.slice(2 * k).join(" ")].filter(Boolean);
    }
    return words;
  }
  let ci = 0;
  const bounce = (text) =>
    text.split(/\s+/).map((w) =>
      `<span class="w">${Y.graphemes(w).map((g) => `<span class="ch" aria-hidden="true" style="--i:${ci++}">${esc(g)}</span>`).join("")}</span>`
    ).join(" ");

  const lines = heroLines(featured);
  const cardSource = list.length ? list : [featured];
  const cards = Array.from({ length: 3 }, (_, i) => cardSource[i % cardSource.length]);
  const firstQ = featured.qa && featured.qa[0] ? featured.qa[0].q : featured.summary || "";
  const quoteSource = (featured.qa || [])
    .filter((x) => String(x.hl || "").trim())
    .map((x) => ({ text: x.hl, number: (featured.qa || []).indexOf(x) + 1 }))
    .slice(0, 2);
  while (quoteSource.length < 2) {
    quoteSource.push({ text: featured.summary || featured.title || featured.name, number: quoteSource.length + 1 });
  }

  const quoteCard = (quote, index) => {
    const words = quote.text.split(/\s+/).filter(Boolean);
    const q = words.map((word, k) => `<span class="qw" style="--k:${k}">${esc(word)}</span>`).join(" ");
    return `<article class="today half cream${index === 1 ? " alt" : ""}" data-k="${index}">
      <span class="t-circle"></span><span class="t-bar b1"></span><span class="t-bar b2"></span>
      <div class="t-head"><span class="label">இன்றைய வரி</span><i></i>
        <button class="shuffle" type="button" data-quote-shuffle="${index}" aria-label="இன்றைய வரியை மாற்று">${icons.search("sm")}<span>மாற்று</span></button>
      </div>
      <div class="t-body">
        <a class="today-link" href="${Y.ivUrl(featured.id, quote.number)}">
          <span class="mark" aria-hidden="true">“</span>
          <span class="tq">${q}</span>
          <span class="who"><img src="${esc(featured.photo)}" ${Y.srcset(featured.photo, "48px")} alt="" loading="lazy" width="48" height="48"><span><b>${esc(featured.name)}</b><small>${esc(featured.period || featured.category || "")}</small></span></span>
          <span class="go">இடத்தைப் படி${icons.arrow("sm")}</span>
        </a>
      </div>
    </article>`;
  };

  document.title = `${site.title} — ${site.tagline || "நேர்காணல் இதழ்"}`;
  app.innerHTML = `${Y.topbar(ctx, "")}<div class="page-grid solo">
    <main>
      <section class="hero" id="main" tabindex="-1">
        <div class="hero-text">
          <p class="label hero-kicker">${esc(site.heroKicker || "")}</p>
          <span class="rule" style="margin-top:.6rem"></span>
          <h1 aria-label="${esc(lines.join(" "))}">${lines.map((l, i) => `<span class="ln l${i + 1}">${bounce(l)}</span>`).join("")}</h1>
          <div class="cats label">${cats.map((c) => `<a href="/collection.html?cat=${encodeURIComponent(c)}">${esc(c)}</a>`).join("")}<a class="all" href="/collection.html">அனைத்தும் →</a></div>
          <div class="hero-lower">
            <div><p class="label" style="line-height:1.7">${esc(site.tagline || "")}</p><span class="rule" style="margin-top:.6rem"></span></div>
            <div>
              <p class="bracket">[ ${esc(featured.name)} · ${esc(featured.period || "")} ]</p>
              <p class="firstq muted">${esc(firstQ)}</p>
              <a class="cta" href="${Y.ivUrl(featured.id)}"><span class="circ">${icons.arrow("sm")}</span><span class="label">நேர்காணலைப் படிக்க</span></a>
            </div>
          </div>
        </div>
        <div class="hero-img"><img src="${esc(featured.photo)}" ${Y.srcset(featured.photo, "(min-width:1024px) 46vw, 100vw")} alt="${esc(featured.name)}" width="1024" height="1024"></div>
      </section>
      <section class="cards3" aria-labelledby="more-h"><h2 class="sr-only" id="more-h">மேலும் நேர்காணல்கள்</h2>
        ${cards.map((c, i) => `<a class="card3" href="${Y.ivUrl(c.id)}">
          <img src="${esc(c.photo)}" ${Y.srcset(c.photo, "(min-width:768px) 30vw, 100vw")} alt="${esc(c.name)}" loading="lazy" width="1024" height="640">
          <div class="no">0${i + 1}<i></i><span class="muted">${esc(c.category)}</span></div>
          <div class="story"><div><h3>${esc(c.title)}</h3><p>${esc(c.name)}</p></div>${icons.arrow("lg")}</div></a>`).join("")}
        <a class="more" href="/collection.html">எல்லா நேர்காணல்களும்${icons.arrow()}</a>
      </section>
    </main>
    <aside class="aside quotes" aria-label="இன்றைய வரிகள்">
      ${quoteSource.map(quoteCard).join("")}
    </aside>
  </div>${Y.footer(ctx)}`;

  const quotePool = (featured.qa || [])
    .filter((x) => String(x.hl || "").trim())
    .map((x) => ({ text: x.hl, number: (featured.qa || []).indexOf(x) + 1 }));
  if (quotePool.length < 2) quotePool.push({ text: featured.summary || featured.title || featured.name, number: 1 });

  document.querySelectorAll("[data-quote-shuffle]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      const index = Number(button.dataset.quoteShuffle);
      const card = button.closest(".today");
      const body = card.querySelector(".t-body");
      const current = quotePool.findIndex((q) => body.querySelector(".tq")?.textContent === q.text);
      const next = quotePool[(current + 1 + index) % quotePool.length];
      body.classList.add("leaving");
      setTimeout(() => {
        body.innerHTML = `<a class="today-link" href="${Y.ivUrl(featured.id, next.number)}">
          <span class="mark" aria-hidden="true">“</span>
          <span class="tq">${next.text.split(/\s+/).filter(Boolean).map((word, k) => `<span class="qw" style="--k:${k}">${esc(word)}</span>`).join(" ")}</span>
          <span class="who"><img src="${esc(featured.photo)}" ${Y.srcset(featured.photo, "48px")} alt="" loading="lazy" width="48" height="48"><span><b>${esc(featured.name)}</b><small>${esc(featured.period || featured.category || "")}</small></span></span>
          <span class="go">இடத்தைப் படி${icons.arrow("sm")}</span>
        </a>`;
        body.classList.remove("leaving");
      }, 550);
    });
  });
});
