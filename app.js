(function () {
  "use strict";
  var cfg = window.SAJU_CONFIG;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function fmtPrice(n) { return Number(n).toLocaleString("ko-KR"); }

  function get(path) {
    return path.split(".").reduce(function (o, k) { return o && o[k]; }, cfg);
  }

  /* ---------------------------------------------------------
     설정 반영 · 유입 추적
     --------------------------------------------------------- */
  var META_KEYS = ["utm_source", "utm_medium", "utm_campaign", "ref"];
  function captureMeta() {
    var params = new URLSearchParams(location.search);
    var hasAny = META_KEYS.some(function (k) { return params.has(k); });
    if (hasAny) {
      var meta = {};
      META_KEYS.forEach(function (k) { meta[k] = params.get(k) || ""; });
      try { sessionStorage.setItem("saju_meta", JSON.stringify(meta)); } catch (e) { /* 무시 */ }
    }
  }
  function readMeta() {
    try {
      var raw = sessionStorage.getItem("saju_meta");
      if (raw) return JSON.parse(raw);
    } catch (e) { /* 무시 */ }
    var meta = {};
    META_KEYS.forEach(function (k) { meta[k] = ""; });
    return meta;
  }

  function instagramHandle() {
    var url = (cfg.contact && cfg.contact.instagramUrl) || "";
    if (!url) return "";
    var last = url.replace(/\/+$/, "").split("/").pop();
    return last ? "@" + last : "";
  }

  function wireInstagram() {
    var url = (cfg.contact && cfg.contact.instagramUrl) || "";
    if (!url) return;
    var handle = instagramHandle();
    ["topbar-ig", "hero-ig", "footer-ig"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.href = url;
      if (handle) el.textContent = handle;
    });
  }

  function renderConfig() {
    document.querySelectorAll("[data-bind]").forEach(function (el) {
      var v = get(el.getAttribute("data-bind"));
      if (v === undefined || v === null) return;
      el.textContent = el.getAttribute("data-format") === "price" ? fmtPrice(v) : v;
    });
    wireInstagram();
    if (cfg.brand.name !== "[추후 입력 예정]" && document.title.indexOf(cfg.brand.name) !== 0) {
      document.title = cfg.brand.name + " — " + document.title;
    }
  }

  /* ---------------------------------------------------------
     B안 히어로 — 첫 2화면 스크롤 스크럽
     프레임 시퀀스(모바일 30장 / 데스크톱 48장) + HUD 2026→2027
     + 대형 워드(대운→세운→2027→잔월) + 진행선. CTA는 건드리지 않는다.
     --------------------------------------------------------- */
  function initHeroReel() {
    var hero = document.querySelector(".hero-reel");
    if (!hero) return;

    var canvas = hero.querySelector(".reel-canvas");
    var poster = hero.querySelector(".reel-poster img");
    var wordWrap = hero.querySelector(".reel-word");
    var wordEl = document.getElementById("reel-word");
    var hudEl = document.getElementById("reel-hud");
    var barEl = document.getElementById("reel-bar");
    var introEl = hero.querySelector(".hero-inner");
    var cueEl = hero.querySelector(".reel-cue");
    var barWrap = hero.querySelector(".reel-bar");

    // 스티키 단이 상단 바 아래에 정확히 맞도록 높이를 넘겨준다
    function syncTopbar() {
      var bar = document.querySelector(".topbar");
      var h = bar ? Math.round(bar.getBoundingClientRect().height) : 0;
      document.documentElement.style.setProperty("--topbar-h", h + "px");
    }

    // 모바일 하단 고정 바는 히어로가 화면에 남아 있는 동안만 숨긴다
    var barTick = false;
    function syncBar() {
      barTick = false;
      var bottom = hero.getBoundingClientRect().bottom;
      document.body.classList.toggle("reel-live", bottom > window.innerHeight * 0.55);
    }
    function onScrollBar() {
      if (barTick) return;
      barTick = true;
      window.requestAnimationFrame(syncBar);
    }

    syncTopbar();
    syncBar();
    window.addEventListener("scroll", onScrollBar, { passive: true });
    window.addEventListener("resize", function () { syncTopbar(); syncBar(); }, { passive: true });
    window.addEventListener("load", function () { syncTopbar(); syncBar(); });

    if (!canvas || !canvas.getContext) return;
    if (reduceMotion) return; // CSS가 정적 포스터만 보여준다

    var ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    var mqSmall = window.matchMedia("(max-width: 820px)");
    var isSmall = mqSmall.matches;

    function pickSet(small) {
      return small
        ? { dir: "assets/hero-frames/m/", count: 30, pad: 3 }
        : { dir: "assets/hero-frames/d/", count: 48, pad: 3 };
    }

    var SET = pickSet(isSmall);
    var imgs = [];
    var loaded = [];
    var imgW = 0;
    var imgH = 0;
    var drawn = -1;
    var current = 0;

    function frameSrc(i) {
      var n = String(i);
      while (n.length < SET.pad) n = "0" + n;
      return SET.dir + "f_" + n + ".webp";
    }

    function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

    /* ---------- 프레임 로드 ---------- */
    function load(i) {
      if (i < 0 || i >= SET.count || imgs[i]) return;
      var im = new Image();
      im.decoding = "async";
      im.onload = function () {
        loaded[i] = true;
        if (!imgW) {
          imgW = im.naturalWidth;
          imgH = im.naturalHeight;
          resize();
        }
        if (i === 0) { drawn = -1; draw(0); }
        if (i === current) { drawn = -1; draw(i); }
      };
      im.onerror = function () { loaded[i] = false; };
      im.src = frameSrc(i);
      imgs[i] = im;
    }

    function loadAround(i, span) {
      for (var k = -span; k <= span; k++) load(i + k);
    }

    // 첫 몇 장만 급하게, 나머지는 뒤에서 순서대로
    function dribble() {
      var i = 0;
      (function next() {
        while (i < SET.count && imgs[i]) i++;
        if (i >= SET.count) return;
        load(i);
        window.setTimeout(next, 80);
      })();
    }

    /* ---------- 캔버스 ---------- */
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.round((canvas.clientWidth || 0) * dpr);
      var h = Math.round((canvas.clientHeight || 0) * dpr);
      if (!w || !h) return;
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
      drawn = -1;
      draw(current);
    }

    function draw(i) {
      var im = imgs[i];
      if (!im || !loaded[i]) {
        var best = -1;
        var bestD = 1e9;
        for (var k = 0; k < SET.count; k++) {
          if (!loaded[k]) continue;
          var d = Math.abs(k - i);
          if (d < bestD) { bestD = d; best = k; }
        }
        if (best < 0) return;
        im = imgs[best];
      }
      if (drawn === i) return;
      if (!imgW || !imgH) return;
      drawn = i;

      var cw = canvas.width;
      var ch = canvas.height;
      var s = Math.max(cw / imgW, ch / imgH);
      var w = imgW * s;
      var h = imgH * s;
      // object-fit: cover + object-position: 50% 30% 와 같은 정렬
      ctx.drawImage(im, (cw - w) / 2, (ch - h) * 0.3, w, h);

      canvas.style.opacity = "1";
      if (poster) poster.style.opacity = "0";
    }

    /* ---------- 진행률 ---------- */
    var top = 0;
    var dist = 1;
    var smooth = 0;
    var ticking = false;
    var lastWord = "";

    var CHAPTERS = [
      { at: 0.20, text: "대운" },
      { at: 0.46, text: "세운" },
      { at: 0.68, text: "2027", num: true },
      { at: 0.87, text: "잔월" }
    ];

    function measure() {
      var r = hero.getBoundingClientRect();
      top = r.top + (window.pageYOffset || 0);
      dist = Math.max(hero.offsetHeight - (window.innerHeight || 1), 1);
    }

    function setWord(ch) {
      if (!wordEl || lastWord === ch.text) return;
      lastWord = ch.text;
      wordEl.textContent = ch.text;
      wordEl.classList.toggle("is-num", !!ch.num);
      wordEl.classList.remove("swap");
      void wordEl.offsetWidth;
      wordEl.classList.add("swap");
    }

    function render() {
      ticking = false;
      var y = window.pageYOffset || 0;
      var p = clamp01((y - top) / dist);

      // 스크롤이 멈춰도 목표값까지 수렴시킨다
      smooth += (p - smooth) * 0.2;
      if (Math.abs(p - smooth) < 0.0008) smooth = p;
      else onScroll();

      // 프레임은 원값으로 즉각 반응
      current = Math.round(p * (SET.count - 1));
      loadAround(current, 5);
      draw(current);

      // HUD 2026.00 → 2027.00 — 2027 챕터(0.68)에서 정확히 2027.00에 닿는다
      if (hudEl) {
        var t = clamp01((smooth - 0.06) / 0.62);
        var e = t * t * (3 - 2 * t);
        hudEl.textContent = (2026 + e).toFixed(2);
      }
      if (barEl) barEl.style.width = (smooth * 100).toFixed(2) + "%";

      // 첫 화면 인트로 카피가 물러난다
      if (introEl) {
        var out = clamp01((smooth - 0.05) / 0.2);
        introEl.style.opacity = (1 - out).toFixed(3);
        introEl.style.transform = "translate3d(0," + (-out * 24).toFixed(1) + "px,0)";
        introEl.style.pointerEvents = out > 0.55 ? "none" : "";
      }

      // 대형 워드 등장 + 미세 드리프트
      if (wordWrap) {
        var win = clamp01((smooth - 0.17) / 0.14);
        var sc = (1.06 - win * 0.06) * (1 + Math.max(0, smooth - 0.31) * 0.06);
        wordWrap.style.opacity = win.toFixed(3);
        wordWrap.style.transform = "scale(" + sc.toFixed(4) + ")";
      }

      // SCROLL 큐는 첫 화면에서만
      if (cueEl) cueEl.style.opacity = clamp01(1 - smooth / 0.05).toFixed(3);

      // 스테이지가 화면에서 빠져나가면 하단 진행선도 함께 사라진다
      var exitP = clamp01((window.innerHeight - hero.getBoundingClientRect().bottom) / (window.innerHeight * 0.5));
      if (barWrap) barWrap.style.opacity = (1 - exitP).toFixed(3);

      // 챕터 워드
      var ch = CHAPTERS[0];
      for (var i = 0; i < CHAPTERS.length; i++) if (smooth >= CHAPTERS[i].at) ch = CHAPTERS[i];
      setWord(ch);
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(render);
    }

    function syncSet() {
      var small = mqSmall.matches;
      if (small === isSmall) return;
      isSmall = small;
      SET = pickSet(small);
      imgs = [];
      loaded = [];
      imgW = 0;
      imgH = 0;
      drawn = -1;
      load(0);
      loadAround(0, 4);
      dribble();
      draw(current);
    }

    measure();
    resize();
    load(0);
    loadAround(0, 4);
    dribble();
    render();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () {
      syncSet();
      measure();
      resize();
      render();
    }, { passive: true });
    window.addEventListener("orientationchange", function () {
      window.setTimeout(function () { measure(); resize(); render(); }, 250);
    });
    window.addEventListener("load", function () {
      measure();
      resize();
      render();
    });
  }

  /* ---------------------------------------------------------
     스크롤 배경 — 밤하늘 → 안개 → 슬레이트 → 비네트
     --------------------------------------------------------- */
  function initScrollFx() {
    var root = document.documentElement;
    var hero = document.querySelector(".hero");
    var sections = Array.prototype.slice.call(document.querySelectorAll("[data-atmo]"));
    var keys = [];
    var last = {};
    var ticking = false;

    function measure() {
      keys = sections.map(function (s) {
        return {
          a: s.getAttribute("data-atmo"),
          y: s.offsetTop + s.offsetHeight / 2
        };
      });
      keys.sort(function (p, q) { return p.y - q.y; });
    }

    function setVar(name, value) {
      if (last[name] === value) return;
      last[name] = value;
      root.style.setProperty(name, value);
    }

    function update() {
      ticking = false;
      var vh = window.innerHeight || 1;
      var y = window.pageYOffset || 0;
      var max = Math.max((document.body.scrollHeight || 0) - vh, 1);
      var center = y + vh * 0.5;

      setVar("--scroll", (y / max).toFixed(4));

      if (hero) {
        var hp = Math.min(Math.max(y / (hero.offsetHeight * 0.85 || 1), 0), 1);
        setVar("--hero-p", hp.toFixed(4));
      }

      if (!keys.length) return;
      var w = { night: 0, mist: 0, slate: 0, vignette: 0 };
      if (center <= keys[0].y) {
        w[keys[0].a] = 1;
      } else if (center >= keys[keys.length - 1].y) {
        w[keys[keys.length - 1].a] = 1;
      } else {
        for (var i = 0; i < keys.length - 1; i++) {
          if (center >= keys[i].y && center < keys[i + 1].y) {
            var span = keys[i + 1].y - keys[i].y || 1;
            var t = (center - keys[i].y) / span;
            // 부드러운 보간
            var e = t * t * (3 - 2 * t);
            w[keys[i].a] += 1 - e;
            w[keys[i + 1].a] += e;
            break;
          }
        }
      }
      Object.keys(w).forEach(function (k) {
        setVar("--w-" + k, Math.max(0, Math.min(1, w[k])).toFixed(3));
      });
    }

    function onScroll() {
      if (ticking || reduceMotion) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    measure();
    if (!reduceMotion) {
      update();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", function () {
        measure();
        last = {};
        onScroll();
      }, { passive: true });
    }
  }

  /* ---------------------------------------------------------
     스크롤 리빌
     --------------------------------------------------------- */
  function initReveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    if (!items.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    // 같은 부모 안에서 순서대로 살짝씩 늦게 나타난다.
    var counters = new Map();
    items.forEach(function (el) {
      var parent = el.parentNode;
      var idx = counters.get(parent) || 0;
      counters.set(parent, idx + 1);
      el.style.transitionDelay = Math.min(idx * 90, 540) + "ms";
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });

    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------
     페이지 구성
     --------------------------------------------------------- */
  function buildYearGrid() {
    var grid = document.getElementById("year-grid");
    if (!grid) return;
    // 예시 배치 — 실제 계산 결과가 아니며 화면에 '예시입니다'로 표시된다.
    var good = { 3: 1, 5: 1, 9: 1, 11: 1 };
    var care = { 2: 1, 7: 1, 12: 1 };
    for (var m = 1; m <= 12; m++) {
      var cell = document.createElement("div");
      cell.className = "year-cell" + (good[m] ? " good" : care[m] ? " care" : "");
      cell.textContent = m + "월";
      cell.setAttribute("aria-label", "2027년 " + m + "월 " + (good[m] ? "기회" : care[m] ? "조심" : "보통"));
      grid.appendChild(cell);
    }
  }

  // 40쪽 미리보기는 확대 컷(정적 마크업)만 쓰고, 잠금 카드는 열리지 않는다.
  function wireFeaturePreview() {
    document.querySelectorAll(".feature-figure img").forEach(function (img) {
      img.parentNode.classList.add("is-zoomable");
      img.parentNode.addEventListener("click", function () {
        openLightbox(img.src, img.alt);
      });
    });
    // 후기 이미지(#reviews)도 눌러서 크게 본다 — 키보드(Enter/Space)도 열린다.
    document.querySelectorAll(".review-item img").forEach(function (img) {
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");
      img.addEventListener("click", function () { openLightbox(img.src, img.alt); });
      img.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(img.src, img.alt);
        }
      });
    });
  }

  function openLightbox(src, alt) {
    var box = document.getElementById("lightbox");
    var img = document.getElementById("lightbox-img");
    img.src = src;
    img.alt = alt;
    box.hidden = false;
  }
  function closeLightbox() { document.getElementById("lightbox").hidden = true; }

  function selectProduct(id) {
    var radio = document.querySelector('input[name="product"][value="' + id + '"]');
    if (radio) radio.checked = true;
    // 유입 추적: 섹션 CTA로 상품을 고른 경우 (radio change 이벤트는 여기서 발생하지 않는다)
    if (radio && window.janwolTrack) {
      window.janwolTrack("select_product", {
        product: id,
        value: (cfg.products[id] && cfg.products[id].price) || "",
        extra: "cta"
      });
    }
  }

  function wireScrollCtas() {
    document.querySelectorAll("[data-scroll]").forEach(function (el) {
      el.addEventListener("click", function (e) {
        var hash = el.getAttribute("href");
        if (!hash || hash.charAt(0) !== "#") return;
        e.preventDefault();
        var product = el.getAttribute("data-product");
        if (product) selectProduct(product);
        var target = document.querySelector(hash);
        if (target) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      });
    });
    document.querySelectorAll("[data-select-product]").forEach(function (el) {
      el.addEventListener("click", function () {
        selectProduct(el.getAttribute("data-select-product"));
        var apply = document.querySelector("#apply");
        if (apply) apply.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      });
    });
  }

  function wireLightbox() {
    document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
    document.getElementById("lightbox").addEventListener("click", function (e) {
      if (e.target.id === "lightbox") closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeLightbox();
    });
  }

  function wireLeapCheckbox() {
    var radios = document.querySelectorAll('input[name="calendar"]');
    var wrap = document.getElementById("leap-wrap");
    var leap = document.getElementById("leap");
    function sync() {
      var checked = document.querySelector('input[name="calendar"]:checked');
      var isLunar = checked && checked.value === "lunar";
      wrap.hidden = !isLunar;
      leap.disabled = !isLunar;
      if (!isLunar) leap.checked = false;
    }
    radios.forEach(function (r) { r.addEventListener("change", sync); });
    sync();
  }

  function wireBirthDate() {
    var ySel = document.getElementById("bd-year");
    var mSel = document.getElementById("bd-month");
    var dSel = document.getElementById("bd-day");
    if (!ySel || !mSel || !dSel) return;
    var thisYear = new Date().getFullYear();

    ySel.appendChild(new Option("연도", ""));
    for (var y = thisYear; y >= 1900; y--) {
      ySel.appendChild(new Option(y + "년", String(y)));
    }
    mSel.appendChild(new Option("월", ""));
    for (var m = 1; m <= 12; m++) {
      mSel.appendChild(new Option(m + "월", String(m).padStart(2, "0")));
    }
    dSel.appendChild(new Option("일", ""));

    function fillDays() {
      var yy = Number(ySel.value) || thisYear;
      var mm = Number(mSel.value) || 1;
      var days = new Date(yy, mm, 0).getDate();
      var prev = dSel.value;
      dSel.innerHTML = "";
      dSel.appendChild(new Option("일", ""));
      for (var d = 1; d <= days; d++) {
        dSel.appendChild(new Option(d + "일", String(d).padStart(2, "0")));
      }
      if (prev && Number(prev) <= days) dSel.value = prev;
    }
    [ySel, mSel].forEach(function (el) { el.addEventListener("change", fillDays); });
    fillDays();
  }

  function birthDateValue() {
    var y = document.getElementById("bd-year").value;
    var m = document.getElementById("bd-month").value;
    var d = document.getElementById("bd-day").value;
    if (!y || !m || !d) return "";
    return y + "-" + m + "-" + d;
  }

  // 12시진 드롭다운 — 시진을 고르면 그 시진 중간 시각으로 계산하고 '시주 참고'로 표기한다.
  function wireTimeMode() {
    var sel = document.getElementById("birth_time_mode");
    var exact = document.getElementById("time-exact");
    var time = document.getElementById("birth_time");
    if (!sel || !exact || !time) return;
    function sync() {
      var isExact = sel.value === "exact";
      exact.hidden = !isExact;
      time.disabled = !isExact;
      if (!isExact) time.value = "";
    }
    sel.addEventListener("change", sync);
    sync();
  }

  function timeSelection() {
    var sel = document.getElementById("birth_time_mode");
    var time = document.getElementById("birth_time");
    var opt = sel.options[sel.selectedIndex];
    var mode = sel.value; // branch | unknown | exact
    if (mode === "branch") {
      return { mode: "branch", branch: opt.getAttribute("data-branch") || "", time: "", known: true };
    }
    if (mode === "exact") {
      return { mode: "exact", branch: "", time: time.value, known: !!time.value };
    }
    return { mode: "unknown", branch: "", time: "", known: false };
  }

  // 상품별 추가 입력 — A(고민 처방전)는 고민 1개, B(종합)는 질문 2개
  function selectedProduct() {
    var r = document.querySelector('input[name="product"]:checked');
    return r ? r.value : '';
  }

  function worryValue() {
    var sel = document.getElementById("worry");
    if (!sel) return "";
    if (sel.value === "기타") {
      var custom = document.getElementById("worry_custom");
      var v = custom ? custom.value.trim() : "";
      return v ? "[기타] " + v : "";
    }
    return sel.value;
  }

  function wireProductFields() {
    var worryField = document.getElementById("worry-field");
    var questionField = document.getElementById("question-field");
    var worrySel = document.getElementById("worry");
    var customWrap = document.getElementById("worry-custom-wrap");
    function sync() {
      var p = selectedProduct();
      if (worryField) worryField.hidden = p !== "A";
      if (questionField) questionField.hidden = p !== "B";
      if (worrySel) worrySel.required = p === "A";
      if (customWrap && worrySel) customWrap.hidden = worrySel.value !== "기타";
    }
    document.querySelectorAll('input[name="product"]').forEach(function (r) {
      r.addEventListener("change", sync);
    });
    if (worrySel) worrySel.addEventListener("change", sync);
    sync();
  }

  function wireNoteCounter() {
    var note = document.getElementById("note");
    var count = document.getElementById("note-count");
    if (!note || !count) return;
    function sync() { count.textContent = String(note.value.length); }
    note.addEventListener("input", sync);
    sync();
  }

  /* ---------------------------------------------------------
     LIVE 피드
     --------------------------------------------------------- */
  function timeAgoLabel(minutes) {
    if (minutes === 0) return "방금";
    if (minutes < 60) return minutes + "분 전";
    var h = Math.floor(minutes / 60);
    if (h < 24) return h + "시간 전";
    return Math.floor(h / 24) + "일 전";
  }

  function productShort(id) {
    var p = cfg.products[id];
    if (!p) return "";
    return id === "A" ? "단품 " + p.pages : "종합 " + p.pages;
  }

  function renderFeed(items, capacity, noteText) {
    var section = document.getElementById("live");
    var list = document.getElementById("live-feed");
    if (!section || !list) return;
    if (!items || !items.length) { section.hidden = true; return; }
    list.innerHTML = "";
    items.forEach(function (it) {
      var li = document.createElement("li");
      var who = document.createElement("span");
      who.className = "live-who";
      who.textContent = it.nameMasked + (it.region ? " (" + it.region + ")" : "");
      var when = document.createElement("span");
      when.className = "live-when";
      when.textContent = it.minutesAgoLabel || timeAgoLabel(Number(it.minutesAgo) || 0);
      var what = document.createElement("span");
      what.className = "live-what";
      what.textContent = [productShort(it.product), it.status].filter(Boolean).join(" · ");
      li.appendChild(who);
      li.appendChild(when);
      li.appendChild(what);
      list.appendChild(li);
    });

    if (capacity && capacity.weekly) {
      var taken = Math.min(Number(capacity.taken) || 0, Number(capacity.weekly));
      var left = Math.max(Number(capacity.weekly) - taken, 0);
      var pct = Math.round(taken / Number(capacity.weekly) * 100);
      document.getElementById("live-cap-label").textContent = capacity.label || "이번 주 남은 자리";
      document.getElementById("live-cap-value").textContent = "남은 " + left + "명 · " + pct + "% 마감";
      document.getElementById("live-bar-fill").style.width = pct + "%";
      var capNote = document.getElementById("live-cap-note");
      capNote.textContent = noteText || "";
      capNote.hidden = !noteText;
    }
    section.hidden = false;
  }

  function renderSocialProof() {
    var sp = cfg.socialProof || {};
    var section = document.getElementById("live");
    if (!section) return;
    if (!sp.enabled) { section.hidden = true; return; }
    if (sp.mode === "live") { fetchLiveFeed(); return; }
    renderFeed(sp.feed || [], sp.capacity, sp.demoNote || "");
  }

  function fetchLiveFeed() {
    var section = document.getElementById("live");
    var base = cfg.formEndpoint || "";
    var url;
    if (!base) {
      url = "/api/feed";
    } else if (cfg.endpointType === "gas") {
      // Code.gs의 doGet은 경로가 아니라 쿼리파라미터로 액션을 구분한다(?action=feed).
      var sep = base.indexOf("?") === -1 ? "?" : "&";
      url = base + sep + "action=feed";
    } else {
      url = base.replace(/\/+$/, "") + "/feed";
    }
    fetch(url, { cache: "no-store" }).then(function (res) {
      return res.json();
    }).then(function (data) {
      var items = (data && data.feed) || [];
      if (!items.length) { section.hidden = true; return; }
      renderFeed(items, (cfg.socialProof && cfg.socialProof.capacity) || null, "");
    }).catch(function () {
      section.hidden = true;
    });
  }

  /* ---------------------------------------------------------
     폼 검증
     --------------------------------------------------------- */
  function fieldError(name, msg) {
    var el = document.querySelector('[data-error-for="' + name + '"]');
    if (el) el.textContent = msg || "";
  }

  function clearErrors() {
    document.querySelectorAll(".field-error").forEach(function (el) { el.textContent = ""; });
  }

  function validate(form) {
    clearErrors();
    var ok = true;
    function require(name, cond, msg) {
      if (!cond) { fieldError(name, msg); ok = false; }
    }
    var t = timeSelection();
    require("product", form.product.value, "상품을 선택해 주세요.");
    require("gender", form.gender.value, "성별을 선택해 주세요.");
    require("name", form.name.value.trim(), "이름을 입력해 주세요.");
    require("calendar", form.calendar.value, "양력/음력을 선택해 주세요.");
    require("birth_date", birthDateValue(), "생년월일을 선택해 주세요.");
    if (t.mode === "exact" && !t.time) {
      fieldError("birth_time", "태어난 시각을 입력하거나 '모름'을 선택해 주세요.");
      ok = false;
    }
    if (form.product.value === "A") {
      require("worry", worryValue(), "풀어 드릴 고민을 골라 주세요.");
    }
    require("email", form.email.value.trim() && form.email.checkValidity(), "올바른 이메일을 입력해 주세요.");
    require("depositor", form.depositor.value.trim(), "입금자명을 입력해 주세요.");
    require("agree", form.agree.checked, "개인정보 수집·이용에 동의해 주세요.");
    return ok;
  }

  function buildPayload(form) {
    var t = timeSelection();
    var worry = form.product.value === "A" ? worryValue() : "";
    var q1 = form.product.value === "B" && form.question1 ? form.question1.value.trim() : "";
    var q2 = form.product.value === "B" && form.question2 ? form.question2.value.trim() : "";
    var noteParts = [];
    if (worry) noteParts.push("[고민] " + worry);
    if (q1) noteParts.push("[질문1] " + q1);
    if (q2) noteParts.push("[질문2] " + q2);
    if (form.note.value.trim()) noteParts.push(form.note.value.trim());
    var priceInfo = (cfg.products && cfg.products[form.product.value]) || {};
    return {
      product: form.product.value,
      price: priceInfo.price || "",
      amount: priceInfo.price || "",
      regular_price: priceInfo.regularPrice || "",
      name: form.name.value.trim(),
      gender: form.gender.value,
      calendar: form.calendar.value,
      is_leap: form.leap.checked,
      birth_date: birthDateValue(),
      birth_time_mode: t.mode,
      birth_branch: t.branch,
      birth_time: t.time,
      time_known: t.known,
      time_precision: t.mode,
      worry: worry,
      question1: q1,
      question2: q2,
      note: noteParts.join(" | "),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      depositor: form.depositor.value.trim(),
      meta: readMeta()
    };
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------------------------------------------------------
     결제 단계 — 계좌는 여기서 처음 보인다
     --------------------------------------------------------- */
  function copyText(text, btn) {
    function done() {
      if (!btn) return;
      var original = btn.textContent;
      btn.textContent = "복사됨";
      btn.classList.add("is-done");
      setTimeout(function () {
        btn.textContent = original;
        btn.classList.remove("is-done");
      }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { legacyCopy(text); done(); });
    } else {
      legacyCopy(text);
      done();
    }
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (e) { /* 무시 */ }
  }

  function openPaymentStep(payload, data, previewOnly) {
    var box = document.getElementById("pay-step");
    var form = document.getElementById("apply-form");
    var bank = cfg.bank || {};
    var product = cfg.products[payload.product] || {};
    var orderId = data && data.order_id ? String(data.order_id) : "";
    var depositor = payload.depositor || (data && data.depositor) || "";
    var account = [bank.bankName, bank.accountNumber].filter(Boolean).join(" ");

    var html = "";
    html += '<p class="pay-kicker">PAYMENT</p>';
    html += "<h3>입금 안내</h3>";
    html += '<p class="pay-lead">아래 계좌로 입금해 주세요. 입금자명이 신청서와 다르면 확인이 늦어질 수 있습니다.</p>';

    html += '<div class="pay-amount"><span>입금 금액</span><strong>';
    html += fmtPrice(product.price || 0) + "원";
    html += "</strong></div>";
    if (product.regularPrice) {
      html += '<p class="pay-note"><strong>' + escapeHtml(product.saleLabel || "연말 첫 주문 특가") + '</strong> 적용 — 정가 ' + fmtPrice(product.regularPrice) + '원 → ' + fmtPrice(product.price || 0) + '원</p>';
    }

    html += '<dl class="pay-dl">';
    html += "<div><dt>상품</dt><dd>" + escapeHtml(product.name || payload.product) + "</dd></div>";
    html += "<div><dt>은행</dt><dd>" + escapeHtml(bank.bankName || "") + "</dd></div>";
    html += '<div><dt>계좌번호</dt><dd><b>' + escapeHtml(bank.accountNumber || "") +
            '</b><button type="button" class="copy-btn" id="copy-account" data-account="' +
            escapeHtml(bank.accountNumber || "") + '">계좌번호 복사</button></dd></div>';
    html += "<div><dt>예금주</dt><dd>" + escapeHtml(bank.accountHolder || "") + "</dd></div>";
    if (payload.worry) {
      html += "<div><dt>고민</dt><dd>" + escapeHtml(payload.worry) + "</dd></div>";
    }
    if (payload.question1) {
      html += "<div><dt>질문 1</dt><dd>" + escapeHtml(payload.question1) + "</dd></div>";
    }
    if (payload.question2) {
      html += "<div><dt>질문 2</dt><dd>" + escapeHtml(payload.question2) + "</dd></div>";
    }
    html += "<div><dt>입금자명</dt><dd>" + escapeHtml(depositor) + "</dd></div>";
    if (orderId) {
      html += "<div><dt>접수번호</dt><dd>" + escapeHtml(orderId) + "</dd></div>";
    }
    html += "</dl>";

    var links = "";
    if (bank.tossLink) {
      links += '<a class="btn btn-outline" href="' + escapeHtml(bank.tossLink) +
               '" target="_blank" rel="noopener">토스로 송금하기</a>';
    }
    if (bank.kakaoPayLink) {
      links += '<a class="btn btn-outline" href="' + escapeHtml(bank.kakaoPayLink) +
               '" target="_blank" rel="noopener">카카오페이로 송금하기</a>';
    }
    if (links) {
      html += '<div class="pay-links">' + links + "</div>";
      html += '<p class="pay-note">송금 링크가 열리지 않으면 위 계좌번호로 직접 이체해 주세요.</p>';
    }

    html += '<p class="pay-note"><strong>' +
            escapeHtml((cfg.delivery && cfg.delivery.etaText) || "입금 확인 후 평균 24시간, 접수 집중 시 최대 48시간 이내 발송") +
            "</strong></p>";
    html += '<p class="pay-note"><strong>입금 확인은 자동으로 진행됩니다.</strong> 별도 DM을 보내지 않으셔도 됩니다.</p>';
    if (previewOnly) {
      html += '<p class="pay-note">※ 미리보기 화면입니다. 실제 신청에서는 입금 확인이 자동으로 처리되며, DM을 보내지 않으셔도 됩니다.</p>';
    }
    html += '<button type="button" class="pay-again" id="pay-again">신청서 수정하기</button>';

    box.innerHTML = html;
    box.hidden = false;
    box.setAttribute("data-preview", previewOnly ? "1" : "0");

    var copyBtn = document.getElementById("copy-account");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyText(copyBtn.getAttribute("data-account") || "", copyBtn);
        if (window.janwolTrack) {
          window.janwolTrack("copy_account", {
            product: payload.product,
            value: product.price || ""
          });
        }
      });
    }
    var again = document.getElementById("pay-again");
    if (again) {
      again.addEventListener("click", function () {
        box.hidden = true;
        if (form) {
          form.hidden = false;
          form.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        }
      });
    }

    if (form) form.hidden = true;
    box.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }

  function renderFailure(msg) {
    var box = document.getElementById("apply-result");
    if (!box) return;
    box.hidden = false;
    box.classList.add("is-error");
    box.innerHTML = "<h3>신청에 실패했습니다</h3><p>" + escapeHtml(msg || "잠시 후 다시 시도해 주세요.") + "</p>";
    box.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
  }

  /* GAS 접수 실패 — "입금 안내"로 넘어가지 않고 재시도 안내 + 카카오톡 폴백을 보여 준다. */
  function renderGasFailure(err) {
    var box = document.getElementById("apply-result");
    if (!box) return;
    var reason = String((err && err.message) || "");
    if (reason === "server-flash_sold_out") {
      box.hidden = false;
      box.classList.add("is-error");
      box.innerHTML =
        "<h3>선착순 10명 특가 마감</h3>" +
        "<p>" + escapeHtml(err.serverMessage || "선착순 10명 19,900원 특가가 마감되었습니다. 곧 정상가로 재오픈됩니다.") + "</p>" +
        '<p style="margin-top:12px"><a class="btn btn-solid" href="https://open.kakao.com/o/p3gkbj1i" target="_blank" rel="noopener">정상가 재오픈·대기 문의</a></p>';
      box.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
      return;
    }
    var why;
    if (reason.indexOf("timeout") === 0) {
      why = "접수 서버 응답이 25초 안에 오지 않았습니다.";
    } else if (reason.indexOf("http-") === 0) {
      why = "접수 서버가 오류를 돌려주었습니다.";
    } else if (reason.indexOf("server-") === 0) {
      why = "접수 서버가 신청을 저장하지 못했습니다.";
    } else {
      why = "접수 서버에 연결하지 못했습니다.";
    }
    box.hidden = false;
    box.classList.add("is-error");
    box.innerHTML =
      "<h3>접수가 완료되지 않았습니다</h3>" +
      "<p>" + escapeHtml(why) + " 방금 신청은 저장되지 않았을 수 있습니다. 아래 버튼으로 한 번 더 신청해 주세요 — 같은 이름·이메일로 다시 신청해도 중복으로 접수되지 않습니다.</p>" +
      '<p style="margin-top:12px"><button type="button" class="btn btn-solid" id="apply-retry">다시 신청하기</button></p>' +
      '<p style="margin-top:10px">계속 안 되면 <a href="https://open.kakao.com/o/p3gkbj1i" target="_blank" rel="noopener">카카오톡 오픈채팅</a>에 이름·생년월일시·이메일만 남겨 주세요. 직접 접수해 드립니다.</p>';
    var retry = document.getElementById("apply-retry");
    if (retry) {
      retry.addEventListener("click", function () {
        box.hidden = true;
        var form = document.getElementById("apply-form");
        if (form) {
          form.hidden = false;
          try { form.requestSubmit(); } catch (e) { /* 구브라우저 */ }
        }
      });
    }
    box.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
  }

  /* GAS 웹앱은 script.google.com → script.googleusercontent.com 302, 두 응답 모두
     Access-Control-Allow-Origin: * (2026-12-15 실측). text/plain 은 preflight 없는 단순 요청. */
  function postGasOrder(endpoint, payload) {
    var ctrl = (typeof AbortController === "function") ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 25000);
    return fetch(endpoint, {
      method: "POST",
      mode: "cors",
      cache: "no-store",
      credentials: "omit",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) throw new Error("http-" + res.status);
      return res.text();
    }, function (err) {
      clearTimeout(timer);
      throw new Error((err && err.name === "AbortError") ? "timeout" : "network");
    }).then(function (text) {
      var data = null;
      try { data = JSON.parse(text); } catch (e) { data = null; }
      if (!data || data.ok !== true) {
        var err = new Error("server-" + ((data && data.error) ? String(data.error).slice(0, 80) : "no-json"));
        err.serverMessage = (data && data.message) ? String(data.message).slice(0, 200) : "";
        throw err;
      }
      return data;
    });
  }

  function setSubmitting(isSubmitting) {
    var btn = document.getElementById("apply-submit");
    btn.disabled = isSubmitting;
    btn.querySelector(".btn-spinner").hidden = !isSubmitting;
  }

  /* ---------------------------------------------------------
     폼 전송 → 결제 단계
     --------------------------------------------------------- */
  function wireForm() {
    var form = document.getElementById("apply-form");
    var submitting = false;

    // 유입 추적: 신청서에서 상품(단품/종합)을 직접 고른 경우
    form.querySelectorAll('input[name="product"]').forEach(function (r) {
      r.addEventListener("change", function () {
        if (window.janwolTrack) {
          window.janwolTrack("select_product", {
            product: r.value,
            value: (cfg.products[r.value] && cfg.products[r.value].price) || "",
            extra: "radio"
          });
        }
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (submitting) return;
      if (!validate(form)) {
        var firstError = form.querySelector(".field-error:not(:empty)");
        if (firstError) {
          firstError.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
        }
        return;
      }

      var payload = buildPayload(form);
      if (window.janwolTrack) {
        window.janwolTrack("submit_order", {
          product: payload.product,
          value: (cfg.products[payload.product] && cfg.products[payload.product].price) || ""
        });
      }
      var endpoint = cfg.formEndpoint || "";

      // PC 로컬 app.py 가 직접 서빙하는 경우(127.0.0.1/localhost)에는 같은 출처 /api/apply 로 접수한다.
      var localHost = /^(127\.0\.0\.1|localhost|\[::1\])$/.test(location.hostname || "");
      var useSameOriginApi = !endpoint && location.protocol.indexOf("http") === 0 && localHost;

      // 엔드포인트도 없고 로컬 앱도 아니면(정적 호스팅) 곧바로 결제 단계로 — 화면 확인용
      if (!endpoint && !useSameOriginApi) {
        openPaymentStep(payload, {}, true);
        return;
      }
      if (!endpoint) endpoint = "/api/apply";

      submitting = true;
      setSubmitting(true);
      var done = function () { submitting = false; setSubmitting(false); };

      if (cfg.endpointType === "gas") {
        /* 예전에는 mode:"no-cors" 로 보내 응답을 읽지 못했다(불투명 응답).
           저장 실패·예외든 입금 안내가 떴다. 지금은 text/plain 단순 요청으로
           보내고 GAS가 돌려준 JSON(ok:true)을 확인한 뒤에만 결제 단계로 간다. */
        postGasOrder(endpoint, payload).then(function (data) {
          done();
          if (window.janwolTrack) {
            window.janwolTrack("submit_order_ok", { product: payload.product });
          }
          openPaymentStep(payload, data, false);
        }).catch(function (err) {
          done();
          if (window.janwolTrack) {
            window.janwolTrack("submit_order_failed", {
              product: payload.product,
              extra: String((err && err.message) || err).slice(0, 120)
            });
          }
          renderGasFailure(err);
        });
        return;
      }

      fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (res) {
        return res.json().then(function (data) { return { ok: res.ok, data: data }; });
      }).then(function (result) {
        done();
        if (result.ok) {
          openPaymentStep(payload, result.data, false);
        } else {
          renderFailure(result.data && result.data.error);
        }
      }).catch(function () {
        done();
        fieldError("_form", "전송에 실패했습니다. 네트워크 상태를 확인해 주세요.");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    captureMeta();
    renderConfig();
    buildYearGrid();
    wireFeaturePreview();
    wireScrollCtas();
    wireLightbox();
    wireLeapCheckbox();
    wireBirthDate();
    wireTimeMode();
    wireProductFields();
    wireNoteCounter();
    renderSocialProof();
    initHeroReel();
    initScrollFx();
    initReveal();
    wireForm();
  });
})();
