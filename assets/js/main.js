/* =========================================================
   Instituto Ana Néri (INAN) — scripts do site
   ========================================================= */
document.documentElement.classList.add("js");

// ========= CONFIGURAÇÃO =========
const YOUTUBE_CHANNEL_ID = "UC_gdRoq0kpIlG5nCYI0ohiw";
const LIVE_PLAYLIST_ID = "UULV" + YOUTUBE_CHANNEL_ID.slice(2); // playlist automática de lives
const YT_STREAMS_PAGE = "https://www.youtube.com/@instituto_ananeri/streams";
const YT_LIVE_PAGE = "https://www.youtube.com/@instituto_ananeri/live";
const TIMEZONE = "America/Sao_Paulo";

/*
  PROGRAMAÇÃO SEMANAL — usada no cartão "Próxima atividade" da página inicial
  e no destaque "ao vivo" do menu.
  ⚠️ Ao alterar horários, atualize também a página atividades.html.

  d     = dia da semana (0 = domingo … 6 = sábado)
  t     = horário de início (Brasília)
  dur   = duração aproximada em minutos
  modes = "online" e/ou "presencial"
  live  = true se é transmitida no YouTube
  meet  = link do Google Meet (opcional)
  nth   = acontece só na N-ésima semana do mês (ex.: 2 = 2º sábado)
*/
const SCHEDULE = [
  { d:0, t:"10:00", dur:90,  title:"EMEJ — Estudo Minucioso do Evangelho de Jesus", modes:["online"], meet:"https://meet.google.com/cqd-jinn-thk" },
  { d:0, t:"19:30", dur:90,  title:"Palestra pública", modes:["presencial","online"], live:true },
  { d:0, t:"19:30", dur:90,  title:"Reunião da Juventude, Evangelização infantil e Passes", modes:["presencial"] },
  { d:0, t:"20:30", dur:60,  title:"Livraria e Cantina", modes:["presencial"] },
  { d:1, t:"19:30", dur:90,  title:"Palestra pública", modes:["presencial","online"], live:true },
  { d:1, t:"19:30", dur:90,  title:"Passes e Livraria", modes:["presencial"] },
  { d:2, t:"08:30", dur:120, title:"Visita aos Enfermos", modes:["presencial"] },
  { d:2, t:"19:30", dur:90,  title:"Estudo da Mediunidade (O Livro dos Médiuns)", modes:["presencial","online"], meet:"https://meet.google.com/foy-eysp-qqj" },
  { d:3, t:"19:30", dur:90,  title:"Estudo da Bíblia e do Evangelho Segundo o Espiritismo", modes:["online"], meet:"https://meet.google.com/hpe-ahqt-ufp" },
  { d:3, t:"19:30", dur:90,  title:"Implantação do Culto no Lar", modes:["online"] },
  { d:4, t:"19:30", dur:90,  title:"Tratamento espiritual, Terapia, Passe e Diálogo fraterno", modes:["presencial"] },
  { d:5, t:"19:30", dur:90,  title:"ESDE — Estudo Sistematizado da Doutrina Espírita", modes:["presencial"] },
  { d:6, t:"10:00", dur:120, title:"Promoção social", modes:["presencial"], nth:2 },
];

const WEEKDAYS = ["Domingo","Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado"];

// ========= HELPERS =========
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;" }[c]));
}

const ICONS = {
  play: '<svg class="ico ico-fill" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
  video: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/></svg>',
  pin: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  calendar: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  arrowUp: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
};

function modeTags(modes = []) {
  return `<span class="tags">${modes.map(m => m === "online"
    ? `<span class="tag tag-online">${ICONS.video}Online</span>`
    : `<span class="tag tag-presencial">${ICONS.pin}Presencial</span>`).join("")}</span>`;
}

/** Data/hora atual no fuso de Brasília. */
function nowInBrasilia() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIMEZONE, year:"numeric", month:"numeric", day:"numeric",
    hour:"numeric", minute:"numeric", hourCycle:"h23", weekday:"short",
  }).formatToParts(new Date()).reduce((o, p) => (o[p.type] = p.value, o), {});
  const dows = { Sun:0, Mon:1, Tue:2, Wed:3, Thu:4, Fri:5, Sat:6 };
  return {
    y:+parts.year, m:+parts.month, d:+parts.day,
    dow:dows[parts.weekday], minutes:(+parts.hour) * 60 + (+parts.minute),
  };
}

const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
const fmtTime = (t) => t.replace(":", "h").replace(/h00$/, "h");

// ========= MENU =========
(function initNav() {
  const btn = $("[data-nav-toggle]");
  const nav = $("[data-nav]");
  if (!btn || !nav) return;

  const setOpen = (open) => {
    nav.classList.toggle("open", open);
    document.body.classList.toggle("nav-open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.querySelector(".sr-only").textContent = open ? "Fechar menu" : "Abrir menu";
  };

  btn.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) { setOpen(false); btn.focus(); }
  });
  window.matchMedia("(min-width: 1001px)").addEventListener("change", (e) => { if (e.matches) setOpen(false); });
})();

// ========= CABEÇALHO + VOLTAR AO TOPO =========
(function initScrollUi() {
  const header = $("[data-header]");
  const toTop = document.createElement("button");
  toTop.className = "to-top";
  toTop.type = "button";
  toTop.setAttribute("aria-label", "Voltar ao topo");
  toTop.innerHTML = ICONS.arrowUp;
  toTop.addEventListener("click", () => window.scrollTo({ top:0 }));
  document.body.appendChild(toTop);

  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle("is-scrolled", y > 8);
    toTop.classList.toggle("show", y > 700);
  };
  window.addEventListener("scroll", onScroll, { passive:true });
  onScroll();
})();

// ========= ANO NO RODAPÉ =========
$$("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

// ========= COPIAR (PIX etc.) =========
$$("[data-copy]").forEach(btn => {
  const label = btn.innerHTML;
  btn.addEventListener("click", async () => {
    const text = btn.getAttribute("data-copy");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = Object.assign(document.createElement("textarea"), { value:text });
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch {}
      ta.remove();
    }
    btn.classList.add("is-copied");
    btn.textContent = "Copiado!";
    setTimeout(() => { btn.classList.remove("is-copied"); btn.innerHTML = label; }, 2200);
  });
});

// ========= ANIMAÇÃO DE ENTRADA =========
(function initReveal() {
  const els = $$(".reveal");
  if (!els.length) return;
  if (!("IntersectionObserver" in window)) { els.forEach(el => el.classList.add("in")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { rootMargin:"0px 0px -8% 0px" });
  els.forEach(el => io.observe(el));
})();

// ========= PRÓXIMA ATIVIDADE / AO VIVO =========
function findNextActivity(now) {
  const base = Date.UTC(now.y, now.m - 1, now.d);
  for (let offset = 0; offset < 15; offset++) {
    const dow = (now.dow + offset) % 7;
    const dayOfMonth = new Date(base + offset * 864e5).getUTCDate();
    const todays = SCHEDULE
      .filter(ev => ev.d === dow)
      .filter(ev => !ev.nth || Math.ceil(dayOfMonth / 7) === ev.nth)
      .filter(ev => offset > 0 || toMin(ev.t) + ev.dur > now.minutes)
      .sort((a, b) => toMin(a.t) - toMin(b.t) || (b.live ? 1 : 0) - (a.live ? 1 : 0));
    if (todays.length) {
      const first = todays[0];
      const sameTime = todays.filter(ev => ev.t === first.t && ev !== first);
      const ongoing = offset === 0 && toMin(first.t) <= now.minutes;
      return { ev:first, also:sameTime, offset, dow, ongoing };
    }
  }
  return null;
}

(function initNextActivity() {
  const now = nowInBrasilia();

  // Destaque "ao vivo" no menu durante as palestras transmitidas
  const liveNow = SCHEDULE.some(ev => ev.live && ev.d === now.dow &&
    now.minutes >= toMin(ev.t) - 5 && now.minutes < toMin(ev.t) + ev.dur);
  if (liveNow) {
    $$("[data-live-link]").forEach(a => {
      a.classList.add("is-live");
      a.href = YT_LIVE_PAGE;
      const txt = a.querySelector("[data-live-text]");
      if (txt) txt.textContent = "Ao vivo agora";
    });
  }

  const body = $("[data-next-body]");
  if (!body) return;
  const next = findNextActivity(now);
  if (!next) return;

  const { ev, also, offset, dow, ongoing } = next;
  const dayLabel = offset === 0 ? "Hoje" : offset === 1 ? "Amanhã" : WEEKDAYS[dow];

  let action = "";
  if (ev.live && ongoing) {
    action = `<a class="btn btn-primary btn-block" href="${YT_LIVE_PAGE}" target="_blank" rel="noopener">${ICONS.play} Assistir ao vivo no YouTube</a>`;
  } else if (ev.live) {
    action = `<a class="btn btn-outline btn-block" href="${YT_STREAMS_PAGE}" target="_blank" rel="noopener">${ICONS.play} Transmissão no YouTube</a>`;
  } else if (ev.meet) {
    action = `<a class="btn btn-outline btn-block" href="${ev.meet}" target="_blank" rel="noopener">${ICONS.video} Entrar no Google Meet</a>`;
  }

  body.innerHTML = `
    ${ongoing
      ? `<span class="next-live"><span class="live-dot"></span>Acontecendo agora</span>`
      : `<p class="next-when">${dayLabel}<strong>${fmtTime(ev.t)}</strong></p>`}
    <p class="next-title">${escapeHtml(ev.title)}</p>
    ${modeTags(ev.modes)}
    ${also.length ? `<p class="event-note">Também às ${fmtTime(ev.t)}: ${also.map(a => escapeHtml(a.title)).join("; ")}.</p>` : ""}
    ${action ? `<div class="mt-1">${action}</div>` : ""}
  `;
})();

// ========= PÁGINA DE ATIVIDADES: HOJE + FILTROS =========
(function initSchedulePage() {
  const week = $("[data-week]");
  if (!week) return;

  const { dow } = nowInBrasilia();
  const today = $(`.day[data-day="${dow}"]`, week);
  today?.classList.add("is-today");
  $(`.days-nav a[data-day="${dow}"]`)?.classList.add("is-today");

  const buttons = $$("[data-filter]");
  const applyFilter = (mode) => {
    buttons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.filter === mode)));
    $$(".day", week).forEach(day => {
      let visible = 0;
      $$(".event", day).forEach(evEl => {
        const show = mode === "all" || (evEl.dataset.modes || "").split(" ").includes(mode);
        evEl.hidden = !show;
        if (show) visible++;
      });
      day.classList.toggle("is-empty", visible === 0);
    });
  };
  buttons.forEach(b => b.addEventListener("click", () => applyFilter(b.dataset.filter)));
})();

// ========= ÚLTIMAS TRANSMISSÕES (YouTube) =========
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?playlist_id=${LIVE_PLAYLIST_ID}`;
const CACHE_KEY = "inan_streams_cache_v2";
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 min

const SMALL_WORDS = new Set(["a","o","e","as","os","de","da","do","das","dos","em","no","na","nos","nas","um","uma","para","por","com","que","ao","aos","à","às","se"]);
/** Títulos em CAIXA ALTA → "Título com Iniciais Maiúsculas". */
function niceTitle(t) {
  if (!t || t !== t.toUpperCase()) return t;
  return t.toLowerCase().split(/(\s+)/).map((w, i) =>
    (i > 0 && SMALL_WORDS.has(w)) ? w : w.charAt(0).toUpperCase() + w.slice(1)
  ).join("");
}

function fmtDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return "";
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString("pt-BR", { day:"numeric", month:"long", year:"numeric", timeZone:"UTC" });
}

async function fetchWithTimeout(url, ms = 6000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { signal:ctrl.signal, cache:"no-store" });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r;
  } finally {
    clearTimeout(timer);
  }
}

const validId = (id) => /^[A-Za-z0-9_-]{11}$/.test(id || "") ? id : null;

async function loadViaRss2Json(max) {
  const r = await fetchWithTimeout(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(FEED_URL)}`);
  const j = await r.json();
  if (j.status !== "ok" || !Array.isArray(j.items) || !j.items.length) throw new Error("rss2json vazio");
  return j.items.slice(0, max).map(it => {
    const id = validId((it.guid || "").replace("yt:video:", "")) || validId((it.link || "").split("v=")[1]);
    return { id, title:it.title, date:(it.pubDate || "").slice(0, 10) };
  }).filter(it => it.id);
}

async function loadViaAllOrigins(max) {
  const r = await fetchWithTimeout(`https://api.allorigins.win/raw?url=${encodeURIComponent(FEED_URL)}`);
  const xml = new DOMParser().parseFromString(await r.text(), "text/xml");
  const entries = Array.from(xml.getElementsByTagName("entry")).slice(0, max);
  if (!entries.length) throw new Error("RSS vazio");
  return entries.map(e => ({
    id: validId(e.getElementsByTagNameNS("*", "videoId")[0]?.textContent?.trim()),
    title: e.getElementsByTagName("title")[0]?.textContent?.trim(),
    date: e.getElementsByTagName("published")[0]?.textContent?.slice(0, 10),
  })).filter(it => it.id);
}

function renderStreamCards(container, items) {
  container.innerHTML = items.map(it => {
    const title = niceTitle(it.title || "Transmissão");
    return `
      <a class="yt-card" href="https://www.youtube.com/watch?v=${it.id}" target="_blank" rel="noopener">
        <span class="yt-thumb">
          <img src="https://i.ytimg.com/vi/${it.id}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360">
          <span class="yt-play">${ICONS.play}</span>
        </span>
        <span class="yt-meta">
          <strong>${escapeHtml(title)}</strong>
          <span>${ICONS.calendar}${it.date ? escapeHtml(fmtDate(it.date)) : "Assistir no YouTube"}</span>
        </span>
      </a>`;
  }).join("");
}

/** Último recurso: player do YouTube com a playlist de transmissões (não depende de serviços externos). */
function renderStreamEmbed(container) {
  container.innerHTML = `
    <div class="yt-wide">
      <div class="yt-embed">
        <iframe src="https://www.youtube-nocookie.com/embed/videoseries?list=${LIVE_PLAYLIST_ID}"
          title="Transmissões do Instituto Ana Néri no YouTube" loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      </div>
    </div>`;
}

async function loadLatestStreams(container, max = 3) {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const c = JSON.parse(raw);
      if (c && Date.now() - c.ts < CACHE_TTL_MS && Array.isArray(c.items) && c.items.length) {
        renderStreamCards(container, c.items.slice(0, max));
        return;
      }
    }
  } catch {}

  for (const loader of [loadViaRss2Json, loadViaAllOrigins]) {
    try {
      const items = await loader(max);
      if (items.length) {
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts:Date.now(), items })); } catch {}
        renderStreamCards(container, items);
        return;
      }
    } catch (e) {
      console.warn("Falha ao carregar transmissões:", loader.name, e);
    }
  }
  renderStreamEmbed(container);
}

document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("streamsGrid");
  if (grid) loadLatestStreams(grid, 3);
});
