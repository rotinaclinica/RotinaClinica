"use client";

import { useEffect } from "react";

/** Animações e interações da home (portadas do protótipo home-2027). */
export default function HomeFx() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".h27");
    if (!root) return;
    const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s);
    const $$ = <T extends HTMLElement = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
    const off: (() => void)[] = [];
    const on = (el: EventTarget, ev: string, fn: EventListener, opt?: AddEventListenerOptions) => {
      el.addEventListener(ev, fn, opt);
      off.push(() => el.removeEventListener(ev, fn, opt));
    };
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => { const id = window.setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    let raf = 0;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.classList.toggle("rm", reduce);
    const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const mobile = () => innerWidth <= 980;
    const NAV = 64; // altura do menu fixo do site

    /* ── cliques dos botões do topo (anual x teste), para comparar os dois.
       Grava em PageView como "/oferta/home-topo?o=<anual|teste>-<slide>", 1 por pessoa a cada 5 s. ── */
    on(root, "click", (e) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-clique]");
      if (!el) return;
      let visitorId = "";
      try {
        visitorId = localStorage.getItem("rc_vid") || crypto.randomUUID().replace(/-/g, "");
        localStorage.setItem("rc_vid", visitorId);
      } catch { return; }
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: "/oferta/home-topo", visitorId, origem: el.dataset.clique }),
        keepalive: true,
      }).catch(() => {});
    });

    /* ── conduta que se monta ── */
    const monta = $("#monta")!;
    const steps = $$("#steps .step");
    const bigword = $("#bigword")!;
    const typed = $("#typed")!, search = $("#search")!, result = $("#result")!;
    const openLayer = $("#openLayer")!;
    const blocks = [...openLayer.querySelectorAll<HTMLElement>(".reveal-b")];
    const copyBtn = $("#copyBtn")!;
    const WORDS = ["busque", "abra", "prescreva"], QUERY = "anafilaxia";
    let curStep = -1;

    /* ── camadas ── */
    const camadas = $("#camadas")!, stack = $("#stack")!, stage = $("#stage")!, tagMore = $("#tagMore")!;
    const layers = [...stack.querySelectorAll<HTMLElement>(".layer")];
    const tags = [0, 1, 2].map((i) => $("#tag" + i)!);

    /* ── contagem do número de condutas ── */
    const num = $("#num")!;
    const TOTAL = Number(num.dataset.total) || 0;
    if (!reduce) num.textContent = "0";
    const io = new IntersectionObserver(([en], ob) => {
      if (!en.isIntersecting) return;
      ob.disconnect();
      if (reduce) { num.textContent = String(TOTAL); return; }
      const t0 = performance.now();
      const up = (t: number) => { const k = Math.min(1, (t - t0) / 1400); num.textContent = String(Math.round(ease(k) * TOTAL)); if (k < 1) raf = requestAnimationFrame(up); };
      raf = requestAnimationFrame(up);
    }, { threshold: 0.5 });
    io.observe(num);

    const prog = (sec: HTMLElement) => {
      const r = sec.getBoundingClientRect();
      const span = r.height - (innerHeight - NAV);
      return span > 0 ? clamp(-(r.top - NAV) / span) : r.top < innerHeight * 0.5 ? 1 : 0;
    };

    /* Busque → abra → prescreva: roda sozinho enquanto o trecho está na tela,
       sem prender a rolagem (pedido do Yan). Repete com uma pausa no "Copiado". */
    const RODA = 8000, PAUSA = 2600;
    let montaVis = false, montaT0 = 0, montaRaf = 0;
    function montaLoop(t: number) {
      if (!montaVis) return;
      if (!montaT0) montaT0 = t;
      montaFrame(Math.min(1, ((t - montaT0) % (RODA + PAUSA)) / RODA));
      montaRaf = requestAnimationFrame(montaLoop);
    }
    const ioMonta = new IntersectionObserver(([en]) => {
      montaVis = en.isIntersecting;
      cancelAnimationFrame(montaRaf);
      if (montaVis) { montaT0 = 0; montaRaf = requestAnimationFrame(montaLoop); }
    }, { threshold: 0.35 });
    ioMonta.observe(monta);
    // clicar num passo pula para ele
    const INICIO_PASSO = [0, 0.3, 0.72];
    steps.forEach((st, i) => on(st, "click", () => { montaT0 = performance.now() - INICIO_PASSO[i] * RODA; }));

    function montaFrame(p2: number) {
      const step = p2 < 0.3 ? 0 : p2 < 0.72 ? 1 : 2;
      if (step !== curStep) {
        curStep = step;
        steps.forEach((s, i) => s.classList.toggle("on", i === step));
        bigword.classList.add("off");
        later(() => { bigword.textContent = WORDS[step]; bigword.classList.remove("off"); }, reduce ? 0 : 220);
      }
      steps[0].style.setProperty("--sp", String(seg(p2, 0, 0.3)));
      steps[1].style.setProperty("--sp", String(seg(p2, 0.3, 0.72)));
      steps[2].style.setProperty("--sp", String(seg(p2, 0.72, 0.95)));
      typed.textContent = QUERY.slice(0, Math.round(seg(p2, 0.04, 0.2) * QUERY.length));
      search.classList.toggle("focus", p2 > 0.03);
      result.classList.toggle("on", p2 > 0.2);
      openLayer.classList.toggle("on", p2 > 0.3);
      const shown = Math.floor(seg(p2, 0.34, 0.74) * blocks.length + 0.0001);
      blocks.forEach((b, i) => b.classList.toggle("on", i < shown));
      copyBtn.classList.toggle("on", p2 > 0.76);
      const done = p2 > 0.86;
      copyBtn.classList.toggle("done", done);
      copyBtn.querySelector("span")!.textContent = done ? "Copiado ✓" : "Copiar";
    }

    function frame() {

      const p3 = prog(camadas);
      const m = mobile();
      const tilt = ease(seg(p3, 0, 0.35));
      const open = ease(seg(p3, 0.2, 0.7));
      const G = m ? 90 : 130, gap = G * open;
      const rad = (d: number) => (d * Math.PI) / 180;
      const W = stack.offsetWidth, H = stack.offsetHeight;
      const needH = Math.max(H, (H * Math.cos(rad(34)) + W * Math.sin(rad(34))) * Math.cos(rad(56)) + 2 * G * Math.sin(rad(56))) * 1.2 + 40;
      const needW = W * Math.cos(rad(34)) + H * Math.sin(rad(34)) + 30;
      const sc = Math.min(1, stage.clientHeight / needH, stage.clientWidth / needW);
      stack.style.setProperty("--rx", 56 * tilt + "deg");
      stack.style.setProperty("--rz", -34 * tilt + "deg");
      stack.style.setProperty("--sc", String(sc));
      stack.style.setProperty("--sy", gap * Math.sin(rad(56 * tilt)) * sc * 0.45 + "px");
      layers.forEach((l, i) => l.style.setProperty("--z", String(i * gap)));
      tags.forEach((t, i) => t.classList.toggle("on", open > 0.5 + i * 0.14));
      tagMore.classList.toggle("on", open > 0.95);

      updFloat();
    }

    /* ── botão de teste que acompanha a rolagem ── */
    const hero = $("#hero")!;
    const ctaF = $("#ctaFloat")!;
    const evitar = [$("#planos")!, $("#final")!, ...$$(".cta-band")];
    function updFloat() {
      const pastHero = hero.getBoundingClientRect().bottom < innerHeight * 0.3;
      const perto = evitar.some((el) => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
      const rodape = (document.querySelector("footer")?.getBoundingClientRect().top ?? 1e9) < innerHeight;
      ctaF.classList.toggle("show", pastHero && !perto && !rodape);
    }

    let ticking = false;
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { frame(); ticking = false; }); } };
    on(window, "scroll", onScroll, { passive: true });
    on(window, "resize", onScroll);
    frame();

    /* ── HERO: carrossel ── */
    const slides = $$(".hero .slide");
    const tabsEl = $$(".hero .tab");
    const DUR = 7000;
    let cur = 0, t0 = performance.now(), paused = false, visible = true, userTouched = false;
    const sv = $("#searchVis")!, svT = $("#svTyped")!;
    let svTok = 0;
    function runSearch() {
      const tok = ++svTok, Q = "cefaleia";
      if (reduce) { svT.textContent = Q; sv.classList.add("done"); return; }
      sv.classList.remove("done"); svT.textContent = "";
      [...Q].forEach((ch, k) => later(() => { if (tok === svTok) svT.textContent += ch; }, 500 + k * 110));
      later(() => { if (tok === svTok) sv.classList.add("done"); }, 500 + Q.length * 110 + 200);
    }
    function show(i: number) {
      const n = slides.length;
      i = (i + n) % n;
      if (i === cur) return;
      hero.classList.remove("first");
      slides.forEach((s, k) => {
        s.classList.toggle("on", k === i);
        s.classList.toggle("prev", k < i);
        s.classList.toggle("next", k > i);
        s.toggleAttribute("inert", k !== i);
        s.setAttribute("aria-hidden", String(k !== i));
      });
      tabsEl.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.style.setProperty("--t", k === i ? "0" : "1"); });
      hero.dataset.s = String(i);
      if (i === 0) runSearch();
      cur = i; t0 = performance.now();
    }
    runSearch();
    tabsEl.forEach((t, k) => on(t, "click", () => { userTouched = true; show(k); }));
    $$<HTMLButtonElement>(".hero [data-go]").forEach((b) => on(b, "click", () => { userTouched = true; show(cur + Number(b.dataset.go)); }));
    on(hero, "keydown", (e) => {
      const k = (e as KeyboardEvent).key;
      if (k === "ArrowRight") { userTouched = true; show(cur + 1); }
      if (k === "ArrowLeft") { userTouched = true; show(cur - 1); }
    });
    let sx: number | null = null, sy = 0;
    on(hero, "pointerdown", (e) => { const pe = e as PointerEvent; if ((pe.target as HTMLElement).closest("button,a")) return; sx = pe.clientX; sy = pe.clientY; });
    on(hero, "pointerup", (e) => {
      const pe = e as PointerEvent;
      if (sx === null) return;
      const dx = pe.clientX - sx, dy = pe.clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { userTouched = true; show(cur + (dx < 0 ? 1 : -1)); }
    });
    on(hero, "mouseenter", () => { paused = true; });
    on(hero, "mouseleave", () => { paused = false; });
    on(hero, "focusin", () => { paused = true; });
    on(hero, "focusout", () => { paused = false; });
    const ioHero = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0.4 });
    ioHero.observe(hero);
    let last = performance.now();
    let tickRaf = 0;
    const tick = (now: number) => {
      const dt = now - last; last = now;
      if (paused || !visible || reduce || userTouched || document.hidden) t0 += dt;
      const p = Math.min(1, (now - t0) / DUR);
      tabsEl[cur].style.setProperty("--t", String(userTouched || reduce ? 1 : p));
      if (p >= 1 && !userTouched && !reduce) show(cur + 1);
      tickRaf = requestAnimationFrame(tick);
    };
    tickRaf = requestAnimationFrame(tick);

    /* ── CURB-65 (mesmas faixas da calculadora da plataforma) ── */
    $$("[data-curb]").forEach((card) => {
      const crits = [...card.querySelectorAll<HTMLElement>("[data-k]")];
      const score = card.querySelector<HTMLElement>(".score")!;
      const R = [
        { max: 1, label: "Baixo Risco", conduta: "Considerar tratamento ambulatorial.", cls: "lo" },
        { max: 2, label: "Risco Moderado", conduta: "Considerar internação em enfermaria.", cls: "" },
        { max: 5, label: "Alto Risco", conduta: "Internação (incluindo até UTI, se maior gravidade).", cls: "hi" },
      ];
      const calc = () => {
        const total = crits.filter((c) => c.classList.contains("on")).length;
        const r = R.find((x) => total <= x.max)!;
        card.querySelector("[data-total]")!.textContent = String(total);
        card.querySelector("[data-label]")!.textContent = r.label;
        card.querySelector("[data-conduta]")!.textContent = r.conduta;
        score.classList.remove("lo", "hi");
        if (r.cls) score.classList.add(r.cls);
        crits.forEach((c) => c.setAttribute("aria-pressed", String(c.classList.contains("on"))));
      };
      crits.forEach((c) => on(c, "click", () => { c.classList.toggle("on"); calc(); }));
      calc();
    });

    /* ── copiar modelo de evolução ── */
    $$<HTMLButtonElement>("[data-copy]").forEach((b) => on(b, "click", async () => {
      try { await navigator.clipboard.writeText(document.getElementById(b.dataset.copy || "evText")?.textContent ?? ""); } catch {}
      b.textContent = "Copiado ✓"; b.classList.add("done");
      later(() => { b.textContent = "Copiar"; b.classList.remove("done"); }, 1800);
    }));

    /* ── depoimentos: setas ── */
    const quotes = $("#quotes")!;
    $$<HTMLButtonElement>(".q-nav button").forEach((b) => on(b, "click", () => {
      const w = (quotes.firstElementChild as HTMLElement | null)?.offsetWidth ?? 300;
      quotes.scrollBy({ left: Number(b.dataset.dir) * (w + 16), behavior: reduce ? "auto" : "smooth" });
    }));

    return () => {
      off.forEach((f) => f());
      timers.forEach((id) => clearTimeout(id));
      cancelAnimationFrame(raf);
      cancelAnimationFrame(tickRaf);
      io.disconnect();
      ioMonta.disconnect();
      cancelAnimationFrame(montaRaf);
      ioHero.disconnect();
    };
  }, []);

  return null;
}
