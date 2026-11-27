(function () {
  "use strict";
  var cfg = window.SAJU_CONFIG;

  function fmtPrice(n) { return Number(n).toLocaleString("ko-KR"); }

  function get(path) {
    return path.split(".").reduce(function (o, k) { return o && o[k]; }, cfg);
  }

  // 인스타 DM 등 외부 유입 추적 — URL 파라미터를 세션에 저장해 뒀다가 폼 제출 때 meta로 함께 보낸다.
  var META_KEYS = ["utm_source", "utm_medium", "utm_campaign", "ref"];
  function captureMeta() {
    var params = new URLSearchParams(location.search);
    var hasAny = META_KEYS.some(function (k) { return params.has(k); });
    if (hasAny) {
      var meta = {};
      META_KEYS.forEach(function (k) { meta[k] = params.get(k) || ""; });
      try { sessionStorage.setItem("saju_meta", JSON.stringify(meta)); } catch (e) { /* 저장 불가 시 무시 */ }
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

  function buildPreviewGrids() {
    var clear = document.getElementById("preview-clear");
    var locked = document.getElementById("preview-locked");
    var base = cfg.preview.imageBase;
    for (var p = 1; p <= cfg.preview.freePages; p++) {
      var n = String(p).padStart(2, "0");
      var tile = document.createElement("div");
      tile.className = "preview-tile";
      var img = document.createElement("img");
      img.src = base + "page" + n + ".jpg";
      img.alt = "리포트 " + p + "쪽 미리보기";
      img.loading = "lazy";
      img.draggable = false;
      tile.appendChild(img);
      tile.addEventListener("click", function (src, alt) {
        return function () { openLightbox(src, alt); };
      }(img.src, img.alt));
      clear.appendChild(tile);
    }
    for (var q = cfg.preview.freePages + 1; q <= cfg.preview.totalPages; q++) {
      var ln = String(q).padStart(2, "0");
      var ltile = document.createElement("div");
      ltile.className = "preview-tile locked-tile";
      ltile.style.backgroundImage = "url('" + base + "thumb" + ln + ".jpg')";
      ltile.setAttribute("aria-label", q + "쪽 — 전체 리포트에서 확인");
      ltile.draggable = false;
      var lock = document.createElement("span");
      lock.className = "lock-icon";
      lock.textContent = "🔒";
      ltile.appendChild(lock);
      ltile.addEventListener("contextmenu", function (e) { e.preventDefault(); });
      ltile.addEventListener("dragstart", function (e) { e.preventDefault(); });
      locked.appendChild(ltile);
    }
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
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    document.querySelectorAll("[data-select-product]").forEach(function (el) {
      el.addEventListener("click", function () {
        selectProduct(el.getAttribute("data-select-product"));
        var apply = document.querySelector("#apply");
        if (apply) apply.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function wireLightbox() {
    document.getElementById("lightbox-close").addEventListener("click", closeLightbox);
    document.getElementById("lightbox").addEventListener("click", function (e) {
      if (e.target.id === "lightbox") closeLightbox();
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
      var y = Number(ySel.value) || thisYear;
      var m = Number(mSel.value) || 1;
      var days = new Date(y, m, 0).getDate();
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

  function wireNoteCounter() {
    var note = document.getElementById("note");
    var count = document.getElementById("note-count");
    if (!note || !count) return;
    function sync() { count.textContent = String(note.value.length); }
    note.addEventListener("input", sync);
    sync();
  }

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
    var url = base ? base.replace(/\/+$/, "") + "/feed" : "/api/feed";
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

  function wireFadeIn() {
    var targets = document.querySelectorAll("main > section");
    targets.forEach(function (el) { el.classList.add("fade-in"); });
    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
  }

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
    require("email", form.email.value.trim() && form.email.checkValidity(), "올바른 이메일을 입력해 주세요.");
    require("depositor", form.depositor.value.trim(), "입금자명을 입력해 주세요.");
    require("agree", form.agree.checked, "개인정보 수집·이용에 동의해 주세요.");
    return ok;
  }

  function buildPayload(form) {
    var t = timeSelection();
    return {
      product: form.product.value,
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
      note: form.note.value.trim(),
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

  function renderSuccess(data) {
    var box = document.getElementById("apply-result");
    var cfgBank = cfg.bank;
    var product = cfg.products[data.product] || {};
    box.hidden = false;
    box.classList.remove("is-error");
    box.innerHTML =
      "<h3>신청이 접수되었습니다</h3>" +
      "<dl>" +
      "<div><dt>접수번호</dt><dd>" + escapeHtml(data.order_id || "-") + "</dd></div>" +
      "<div><dt>상품</dt><dd>" + escapeHtml(product.name || data.product) + "</dd></div>" +
      "<div><dt>금액</dt><dd>" + fmtPrice(product.price || 0) + "원</dd></div>" +
      "<div><dt>입금계좌</dt><dd>" + escapeHtml(cfgBank.bankName + " " + cfgBank.accountNumber + " (" + cfgBank.accountHolder + ")") + "</dd></div>" +
      "<div><dt>입금자명</dt><dd>" + escapeHtml(data.depositor || "") + "</dd></div>" +
      "<div><dt>발송 예정</dt><dd>" + escapeHtml(cfg.delivery.etaText) + "</dd></div>" +
      "</dl>";
    box.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderFailure(msg) {
    var box = document.getElementById("apply-result");
    box.hidden = false;
    box.classList.add("is-error");
    box.innerHTML = "<h3>신청에 실패했습니다</h3><p>" + escapeHtml(msg || "잠시 후 다시 시도해 주세요.") + "</p>";
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function setSubmitting(isSubmitting) {
    var btn = document.getElementById("apply-submit");
    btn.disabled = isSubmitting;
    btn.querySelector(".btn-spinner").hidden = !isSubmitting;
  }

  function resetForm(form) {
    form.reset();
    document.getElementById("time-exact").hidden = true;
    document.getElementById("birth_time").disabled = true;
    var note = document.getElementById("note");
    var count = document.getElementById("note-count");
    if (note && count) count.textContent = "0";
    document.getElementById("leap-wrap").hidden = true;
    document.getElementById("leap").disabled = true;
  }

  function wireForm() {
    var form = document.getElementById("apply-form");
    var submitting = false;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (submitting) return;
      if (!validate(form)) return;

      submitting = true;
      setSubmitting(true);
      var payload = buildPayload(form);
      var endpoint = cfg.formEndpoint || "/api/apply";

      var done = function () { submitting = false; setSubmitting(false); };

      if (cfg.endpointType === "gas") {
        fetch(endpoint, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain" },
          body: JSON.stringify(payload)
        }).then(function () {
          done();
          renderSuccess(Object.assign({ order_id: "" }, payload));
          resetForm(form);
        }).catch(function () {
          done();
          fieldError("_form", "전송에 실패했습니다. 잠시 후 다시 시도해 주세요.");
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
          renderSuccess(Object.assign({ depositor: payload.depositor }, result.data));
          resetForm(form);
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
    buildPreviewGrids();
    wireScrollCtas();
    wireLightbox();
    wireLeapCheckbox();
    wireBirthDate();
    wireTimeMode();
    wireNoteCounter();
    renderSocialProof();
    wireFadeIn();
    wireForm();
  });
})();
