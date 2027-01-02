/* 잔월 퍼널 추적 — 0원 자체 로깅 + GA4 / Meta 픽셀 슬롯
 * ---------------------------------------------------------------------------
 * janwol.pages.dev 의 /, /preview/, /link/ 에서 페이지뷰와 핵심 버튼 클릭을
 * UTM(source·medium·campaign·content·term)·리퍼러·세션ID와 함께 구글 시트
 * '잔월 퍼널 로그'의 funnel_events 탭에 남긴다. (주문 접수 시트와는 무관)
 *
 * ▸ 켜고 끄기·ID 넣기: 아래 window.JANWOL_TRACKING_CONFIG 만 고치면 된다.
 *   - ga4: "G-XXXXXXXXXX" 를 넣으면 GA4로도 함께 전송 (비우면 GA4 꺼짐)
 *   - metaPixel: "123456789012345" 를 넣으면 Meta 픽셀로도 전송 (비우면 꺼짐)
 *   - endpoint: 자체 수신기 주소. 비우면 자체 로깅은 하지 않는다.
 *   - debug: true 로 두면 브라우저 콘솔에 전송 내용을 찍는다.
 * ▸ 쿠키는 쓰지 않는다. localStorage/sessionStorage 에 방문자·세션 ID와
 *   유입 정보만 두고, 이름·생년월일 같은 개인 입력값은 절대 보내지 않는다.
 * ▸ 유입(UTM)은 sessionStorage(janwol:attr_sess)에 이번 세션 값으로 보관해
 *   /preview/ → /#apply 같은 내부 이동에서도 유실되지 않는다.
 *   같은 값을 주문 폼이 읽는 sessionStorage 'saju_meta' 에도 남긴다.
 * ▸ UTM이 없는 방문은 document.referrer(도메인)와 인앱 브라우저 UA
 *   (Instagram·Threads·Daangn·Naver·KakaoTalk·TikTok 등)로 inferred_source를 채운다.
 * ▸ ?track_test=1 로 들어오면 그 세션의 모든 이벤트에 TEST 표시가 붙는다.
 *
 * ▸ Meta 픽셀(2026-12-26 안전 가드) — metaPixelEnabled === true 일 때만 동작한다(스위치).
 *   · 허용 이벤트 3종: PageView(쿼리 뺀 origin+pathname) · PreviewComplete(파라미터 없음) ·
 *     SelectProduct({ product_code: "C" | "B" }) 뿐. 다른 자사 이벤트는 Meta로 보내지 않는다.
 *   · 생년월일·이름·이메일·입금자명·주문번호·전화번호·사주 결과·URL 쿼리는 전송하지 않는다.
 *   · autoConfig=false(자동 버튼클릭·메타데이터 수집 OFF), 수동 고급 매칭 없음,
 *     track_test=1/CFG.test 세션은 전송 제외, PageView 전에 주소창 쿼리를 지운다.
 *   · KR 페이지(/, /preview/, /link/)에서만 로드한다 — EN 페이지는 "쿠키 미사용" 영문 고지라 제외.
 */
window.JANWOL_TRACKING_CONFIG = {
  endpoint: "https://script.google.com/macros/s/AKfycbw0IvwYojQpt9iRUFph4ZLbKFQ7e76dPeSsnv9jpaZ2ds3VVcGo95bI1rqSJFINZY9lKA/exec",
  ga4: "",          // 예: "G-ABC1234567"
  metaPixel: "4885102891776274",    // janwol-media-web Meta 픽셀 ID — 4885102891776274 (2027-01-01 생성 · 아래 플래그가 true일 때만 사용)
  metaPixelEnabled: true,  // [고지·동의 스위치] 개인정보 처리방침 고지 반영(2026-12-26) + 세진 님 승인 완료
  debug: false,
  test: false
};

(function () {
  "use strict";
  var CFG = window.JANWOL_TRACKING_CONFIG;
  if (!CFG || !CFG.endpoint) return;

  var K_ATTR = "janwol:attr";       // localStorage — 유입(최초 · 최근)
  var K_ATTR_SESS = "janwol:attr_sess"; // sessionStorage — 이번 세션 유입(페이지 이동 간 유지)
  var K_META = "saju_meta";         // sessionStorage — 주문 폼(app.js · /preview/)이 읽는 유입 메타
  var K_SID = "janwol:sid";         // sessionStorage — 세션 ID
  var K_VID = "janwol:vid";         // localStorage — 방문자 ID
  var K_Q = "janwol:queue";         // localStorage — 전송 실패분
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var CLICK_KEYS = ["gclid", "fbclid", "ref"];
  var ATTR_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "referrer", "inferred_source"];
  var MAX_QUEUE = 20;

  /* ---------- Meta 픽셀 안전 가드 ---------- */
  var META_PIXEL_ID_RE = /^\d{15,16}$/;
  var META_PRODUCT_CODES = { signal: "C", full: "B" };
  var META_PIXEL_PAGES = { home: true, preview: true, link: true };   // KR 3개 페이지에서만 (EN 은 영문 "쿠키 미사용" 고지라 제외)
  var metaSent = {};
  var ORIG_SEARCH = location.search;   // 주소창 쿼리 제거 전 원래 값 — 자사 퍼널 로그 url 에만 쓴다

  /* ---------- 저장소 (막혀 있어도 조용히 넘어간다) ---------- */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 무시 */ } }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* 무시 */ } }

  function rid(prefix) {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
  function sessionId() {
    var s = ssGet(K_SID);
    if (!s) { s = rid("s_"); ssSet(K_SID, s); }
    return s;
  }
  function visitorId() {
    var v = lsGet(K_VID);
    if (!v) { v = rid("v_"); lsSet(K_VID, v); }
    return v;
  }

  /* ---------------------------------------------------------------
     유입 정보 — 광고·링크의 UTM을 최초/최근 두 벌로 보관한다.
     --------------------------------------------------------------- */
  function readParams() {
    var out = {};
    var q = new URLSearchParams(location.search);
    UTM_KEYS.concat(CLICK_KEYS).forEach(function (k) {
      var v = q.get(k);
      if (v) out[k] = String(v).slice(0, 120);
    });
    return out;
  }
  function hasAny(obj) {
    return Object.keys(obj).length > 0;
  }
  function loadAttr() {
    try { return JSON.parse(lsGet(K_ATTR) || "{}") || {}; } catch (e) { return {}; }
  }
  function saveAttr(o) { lsSet(K_ATTR, JSON.stringify(o)); }
  function loadSessAttr() {
    try { return JSON.parse(ssGet(K_ATTR_SESS) || "{}") || {}; } catch (e) { return {}; }
  }
  function saveSessAttr(o) { ssSet(K_ATTR_SESS, JSON.stringify(o)); }

  /* ---------------------------------------------------------------
     UTM이 없을 때 유입 추정 — document.referrer 도메인 + 인앱 브라우저 UA
     --------------------------------------------------------------- */
  var SOURCE_RULES = [
    { re: /threads/i, src: "threads" },
    { re: /instagram|instagr\.am/i, src: "instagram" },
    { re: /tiktok|musical_ly|bytedancewebview|trill/i, src: "tiktok" },
    { re: /daangn|karrot|당근/i, src: "daangn" },
    { re: /kakaotalk|pf\.kakao|kakao\.com/i, src: "kakaotalk" },
    { re: /naver/i, src: "naver" },
    { re: /daum\.net/i, src: "daum" },
    { re: /youtube|youtu\.be/i, src: "youtube" },
    { re: /facebook|l\.fb\.me|fbclid|FBAN|FBAV|FB_IAB/i, src: "facebook" },
    { re: /(^|[^a-z])(x\.com|twitter\.com|t\.co)([^a-z]|$)/i, src: "x" },
    { re: /band\.us/i, src: "band" },
    { re: /linktr\.ee/i, src: "linktree" },
    { re: /google|\bgsa\//i, src: "google" }
  ];
  var SOURCE_TOKENS = {
    ig: "instagram", insta: "instagram", instagram: "instagram", "인스타": "instagram", "인스타그램": "instagram",
    th: "threads", threads: "threads", "스레드": "threads",
    tt: "tiktok", tiktok: "tiktok", "틱톡": "tiktok",
    daangn: "daangn", karrot: "daangn", "당근": "daangn",
    naver: "naver", "네이버": "naver",
    kakao: "kakaotalk", kakaotalk: "kakaotalk", "카톡": "kakaotalk", "카카오톡": "kakaotalk",
    x: "x", twitter: "x", "트위터": "x",
    meta: "facebook", fb: "facebook", facebook: "facebook", "페이스북": "facebook",
    google: "google", "구글": "google", youtube: "youtube", "유튜브": "youtube",
    band: "band", linktree: "linktree", link: "link"
  };
  function hostOf(url) {
    var m = /^[a-z][a-z0-9+.-]*:\/\/([^\/?#]+)/i.exec(String(url || ""));
    return m ? m[1].toLowerCase().replace(/^www\./, "") : "";
  }
  function isOwnHost(host) {
    if (!host) return false;
    var me = (location.hostname || "").toLowerCase();
    return host === me || host === "janwol.pages.dev";
  }
  function sourceFromText(text) {
    var s = String(text || "");
    if (!s) return "";
    for (var i = 0; i < SOURCE_RULES.length; i++) {
      if (SOURCE_RULES[i].re.test(s)) return SOURCE_RULES[i].src;
    }
    return "";
  }
  function sourceFromToken(tok) {
    var raw = String(tok || "").trim();
    if (!raw) return "";
    return SOURCE_TOKENS[raw.toLowerCase()] || raw.slice(0, 60);
  }
  // 우선순위: ref 파라미터 → referrer의 알려진 채널 도메인 → 인앱 브라우저 UA → 기타 외부 referrer 호스트 → direct
  function inferSource(referrer, refHint) {
    if (refHint) return sourceFromToken(refHint);
    var host = hostOf(referrer);
    if (host && !isOwnHost(host)) {
      var hs = sourceFromText(host);
      if (hs) return hs;
    }
    var us = sourceFromText(navigator.userAgent || "");
    if (us) return us;
    if (host && !isOwnHost(host)) return host.slice(0, 60);
    return "direct";
  }

  // 테스트 표시: 이 세션에서 ?track_test=1 로 한 번이라도 들어오면 이후 페이지도 TEST
  function isTest() {
    if (CFG.test) return true;
    try {
      if (/[?&]track_test=1/.test(location.search)) {
        sessionStorage.setItem("janwol:test", "1");
        return true;
      }
      return sessionStorage.getItem("janwol:test") === "1";
    } catch (e) {
      return /[?&]track_test=1/.test(location.search);
    }
  }

  function pageName() {
    var p = (location.pathname || "/").replace(/index\.html$/, "");
    if (p === "" || p === "/") return "home";
    if (/^\/preview\/?$/.test(p)) return "preview";
    if (/^\/link\/?$/.test(p)) return "link";
    if (/^\/en\/?$/.test(p)) return "en_home";
    if (/^\/en\/preview\/?$/.test(p)) return "en_preview";
    return p.replace(/^\/|\/$/g, "") || "home";
  }

  var PAGE = pageName();

  function pickAttr(src) {
    var out = {};
    ATTR_KEYS.forEach(function (k) { out[k] = (src && src[k]) ? String(src[k]) : ""; });
    return out;
  }

  // 주문 폼(app.js · /preview/ 인라인 주문)이 읽는 sessionStorage 'saju_meta' 에도 같은 유입을 남긴다.
  // /preview/?utm_source=... 에서 /#apply 로 넘어가 주문해도 주문서 meta 에 유입이 붙는다.
  function syncOrderMeta(a, refParam) {
    if (!a) return;
    var hasUtm = !!(a.utm_source || a.utm_medium || a.utm_campaign);
    if (!hasUtm && !refParam) return;
    var cur = {};
    try { cur = JSON.parse(ssGet(K_META) || "null") || {}; } catch (e) { cur = {}; }
    var changed = false;
    ["utm_source", "utm_medium", "utm_campaign"].forEach(function (k) {
      if (a[k] && cur[k] !== a[k]) { cur[k] = a[k]; changed = true; }
    });
    if (refParam && cur.ref !== refParam) { cur.ref = refParam; changed = true; }
    if (!changed && ssGet(K_META)) return;
    ssSet(K_META, JSON.stringify({
      utm_source: cur.utm_source || "",
      utm_medium: cur.utm_medium || "",
      utm_campaign: cur.utm_campaign || "",
      ref: cur.ref || ""
    }));
  }

  // 이번 방문의 유입을 기록하고, 실제로 쓸 유입값을 고른다.
  //  1) URL에 UTM/클릭ID가 들어오면 세션(sessionStorage)·로컬(localStorage) 모두 갱신
  //  2) 세션 첫 페이지면 UTM이 없어도 referrer·UA 추정 유입을 세션에 고정
  //  3) 이후 내부 이동(/preview/ → / 등)에서는 세션 값을 그대로 쓰고, 없으면 로컬 최근/최초 유입으로 보완
  function attribution() {
    var attr = loadAttr();
    var now = readParams();
    var stamp = new Date().toISOString();
    var ref = document.referrer || "";
    var sess = loadSessAttr();

    if (hasAny(now)) {
      var cur = { when: stamp, referrer: ref };
      UTM_KEYS.forEach(function (k) { cur[k] = now[k] || ""; });
      Object.keys(now).forEach(function (k) { cur[k] = now[k]; });
      cur.inferred_source = cur.utm_source ? "" : inferSource(ref, cur.ref || "");
      if (!attr.first || !attr.first.when) attr.first = cur;
      attr.last = cur;
      saveAttr(attr);
      saveSessAttr(cur);
      sess = cur;
    } else if (!sess.when) {
      // 이번 세션 첫 진입(파라미터 없음) — referrer·인앱 UA로 추정한 유입을 세션에 고정
      sess = { when: stamp, referrer: ref };
      UTM_KEYS.forEach(function (k) { sess[k] = ""; });
      sess.inferred_source = inferSource(ref, "");
      saveSessAttr(sess);
    }

    var src = (sess && sess.when) ? sess : (attr.last || attr.first || {});
    var out = pickAttr(src);
    if (!out.utm_source && !out.inferred_source) {
      out.inferred_source = inferSource(out.referrer || ref, "");
    }
    if (out.utm_source) out.inferred_source = "";
    syncOrderMeta(out, now.ref || "");
    return out;
  }

  /* ---------------------------------------------------------------
     전송 — sendBeacon 우선(페이지를 떠나도 살아남는다), 실패분은 보관 후 재전송
     --------------------------------------------------------------- */
  function queue(payload) {
    try {
      var q = JSON.parse(lsGet(K_Q) || "[]");
      if (!q || typeof q.length !== "number") q = [];
      q.push(payload);
      while (q.length > MAX_QUEUE) q.shift();
      lsSet(K_Q, JSON.stringify(q));
    } catch (e) { /* 무시 */ }
  }
  function beacon(payload) {
    var body = JSON.stringify(payload);
    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
        if (navigator.sendBeacon(CFG.endpoint, blob)) return true;
      }
    } catch (e) { /* 아래 fetch로 */ }
    try {
      fetch(CFG.endpoint, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: body,
        keepalive: true
      }).catch(function () { queue(payload); });
      return true;
    } catch (e) {
      queue(payload);
      return false;
    }
  }
  function flushQueue() {
    var q = [];
    try { q = JSON.parse(lsGet(K_Q) || "[]") || []; } catch (e) { q = []; }
    if (!q.length) return;
    lsSet(K_Q, "[]");
    q.forEach(function (p) { beacon(p); });
  }

  /* ---------------------------------------------------------------
     GA4 · Meta 픽셀 (ID를 넣었을 때만 동작)
     --------------------------------------------------------------- */
  function loadGa4() {
    if (!CFG.ga4 || window.gtag) return;
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(CFG.ga4);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", CFG.ga4, { send_page_view: false });
  }
  function metaPixelActive() {
    if (CFG.metaPixelEnabled !== true) return false;          // 기본 false — 고지·승인 전에는 절대 로드하지 않는다
    if (!META_PIXEL_ID_RE.test(String(CFG.metaPixel || ""))) return false;
    if (!META_PIXEL_PAGES[PAGE]) return false;                // EN 페이지 등은 제외 — KR 3개 페이지에서만
    if (isTest()) return false;                               // track_test=1 · CFG.test 세션은 전송 제외
    return true;
  }
  function metaProductCode(plan) {
    var k = String(plan || "");
    if (META_PRODUCT_CODES[k]) return META_PRODUCT_CODES[k];  // signal → C, full → B
    if (k === "C" || k === "B") return k;                     // 메인 웹샵은 상품 코드를 직접 넘긴다
    return "";                                                // single(A) · 알 수 없는 값은 전송하지 않는다
  }
  function loadPixel() {
    if (!metaPixelActive() || window.fbq) return;
    // 픽셀은 지금 주소창(location)을 그대로 Meta로 보낸다 → 쿼리(?utm_…·fbclid 등)를 먼저 지운다.
    // 유입 UTM은 앞서 janwolTrack("page_view") 의 attribution() 이 sessionStorage·localStorage 에 이미 저장했다.
    try {
      if (location.search) window.history.replaceState(null, "", location.origin + location.pathname + location.hash);
    } catch (e) {
      return;   // 주소창 정리를 못 하면 픽셀을 켜지 않는다(쿼리 유출 방지)
    }
    (function (f, b, e, v) {
      var n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      var t = b.createElement(e);
      t.async = true;
      t.src = v;
      b.head.appendChild(t);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq.disablePushState = true;                       // replaceState·pushState 자동 PageView 금지
    window.fbq("set", "autoConfig", false, CFG.metaPixel);    // 자동 버튼클릭·페이지 메타데이터 수집 OFF (init 전에)
    window.fbq("init", CFG.metaPixel);                        // 고급 매칭 값(3번째 인자) 없음 — 수동 고급 매칭 OFF
    window.fbq("track", "PageView");                          // 쿼리 없는 origin+pathname 기준 1회
  }
  function pixelEvent(p) {
    if (CFG.ga4 && window.gtag) {
      window.gtag("event", p.event, {
        page_path: p.path,
        product: p.product || "",
        value: p.value ? Number(p.value) : 0,
        utm_source: p.utm_source,
        utm_medium: p.utm_medium,
        utm_campaign: p.utm_campaign,
        inferred_source: p.inferred_source
      });
    }
    /* Meta 픽셀 — 허용 이벤트 3종(PageView·PreviewComplete·SelectProduct) 외에는 아무것도 보내지 않는다 */
    if (!metaPixelActive() || !window.fbq) return;
    var ev = String(p.event || "");
    if (ev === "page_view") return;                           // PageView 는 loadPixel() 에서 1회
    if (ev === "preview_complete") {
      if (metaSent.preview_complete) return;                  // 페이지당 1회
      metaSent.preview_complete = true;
      window.fbq("trackCustom", "PreviewComplete");           // 파라미터 없음
      return;
    }
    if (ev === "select_product") {
      var code = metaProductCode(p.product);
      if (!code || metaSent["select_product_" + code]) return;
      metaSent["select_product_" + code] = true;
      window.fbq("trackCustom", "SelectProduct", { product_code: code });   // 상품 코드 C/B 하나만
    }
    // 그 밖의 이벤트(preview_start·cta_view·scroll_50·submit_order·click_*·validation_error 등)는 Meta로 보내지 않는다.
  }

  /* ---------------------------------------------------------------
     공통 바디
     --------------------------------------------------------------- */
  function body() {
    var a = attribution();
    return {
      ts: new Date().toISOString(),
      page: PAGE,
      path: location.pathname,
      product: "",
      value: "",
      utm_source: a.utm_source,
      utm_medium: a.utm_medium,
      utm_campaign: a.utm_campaign,
      utm_content: a.utm_content,
      utm_term: a.utm_term,
      referrer: a.referrer,
      inferred_source: a.inferred_source,
      session_id: sessionId(),
      visitor_id: visitorId(),
      ref_url: document.referrer || "",
      url: location.origin + location.pathname + ORIG_SEARCH,
      screen: window.screen ? (window.screen.width + "x" + window.screen.height) : "",
      lang: document.documentElement.lang || navigator.language || "",
      test: isTest() ? "1" : "",
      ua: navigator.userAgent || "",
      extra: ""
    };
  }

  /* ---------------------------------------------------------------
     공개 API — janwolTrack("이벤트명", { product, value, extra })
     --------------------------------------------------------------- */
  function janwolTrack(event, params) {
    if (!event) return null;
    var p = body();
    p.event = String(event);
    if (params) {
      if (params.product !== undefined) p.product = String(params.product);
      if (params.value !== undefined) p.value = String(params.value);
      if (params.extra !== undefined) p.extra = String(params.extra).slice(0, 200);
    }
    beacon(p);
    pixelEvent(p);
    if (CFG.debug && window.console) window.console.log("[janwol:track]", p.event, p);
    return p;
  }
  window.janwolTrack = janwolTrack;

  /* ---------------------------------------------------------------
     주문 폼 내부 이탈 계측(2027-01-02) — /preview/ 인라인 주문 폼 전용
     · 기존 이벤트(inline_order_open·submit_click·validation_error·submit_order…)는
       그대로 통과시키고, 아래 7개 이벤트만 추가로 보낸다(자사 퍼널 로그 = 구글 시트).
       order_email_focus · order_depositor_focus · order_agree_check ·
       order_question_focus · order_submit_blocked · order_form_close · order_form_abandon
     · 이름·이메일·입금자명·질문 등 입력값은 절대 읽지 않는다. 필드 이름(id)과
       검증 사유 코드(비민감)만 extra 에 담는다.
     · 같은 세션에서 한 번만(sessionStorage janwol:oe:<event>) — 중복 집계 방지.
     · Meta 픽셀 허용 목록(PageView·PreviewComplete·SelectProduct)은 건드리지 않는다.
       새 이벤트명은 fbq trackCustom 규격([A-Za-z0-9_])에 맞춰 두어 필요 시 그대로 쓸 수 있다.
     --------------------------------------------------------------- */
  function wireOrderDropoff() {
    if (PAGE !== "preview") return;

    var ORD_CODE = { full: "B", signal: "C", single: "A" };
    var ORD_FIELD = {
      "jw-order-email": "email", "jw-order-name": "depositor",
      "jw-order-q1": "question1", "jw-order-q2": "question2",
      "jw-order-ref": "ref", "jw-order-worry": "worry", "jw-order-worry-custom": "worry",
      "jw-order-birth": "birth", "jw-order-lunar-y": "birth", "jw-order-lunar-m": "birth",
      "jw-order-lunar-d": "birth", "jw-order-lunar-leap": "birth",
      "jw-order-cal-solar": "calendar", "jw-order-cal-lunar": "calendar",
      "jw-order-time": "time", "jw-order-time-unknown": "time_mode", "jw-order-time-known": "time_mode"
    };
    var ORD_REASON = {
      empty_email: "email", invalid_email: "email", invalid_ref: "ref", self_ref: "ref",
      missing_birth: "birth", missing_worry: "worry"
    };

    var st = { open: false, submitted: false, plan: "", price: "", lastField: "" };
    var fired = {};
    var SKEY = "janwol:oe:";

    function once(name) {
      if (fired[name]) return false;
      try {
        if (sessionStorage.getItem(SKEY + name) === "1") { fired[name] = true; return false; }
        sessionStorage.setItem(SKEY + name, "1");
      } catch (e) { /* 저장소가 막혀도 메모리로 1회 */ }
      fired[name] = true;
      return true;
    }
    function codeOf(plan) { return ORD_CODE[String(plan || "")] || ""; }
    function params(extra) {
      return { product: codeOf(st.plan), value: st.price, extra: extra || "" };
    }
    function note(ev, extra) {
      try { janwolTrack(ev, params(extra)); } catch (e) { /* 무시 */ }
    }
    function fieldOf(el) {
      if (!el) return "";
      var id = String(el.id || "");
      if (ORD_FIELD[id]) return ORD_FIELD[id];
      return (el.closest && el.closest("#jw-order")) ? "other" : "";
    }

    /* ① 입력칸 첫 포커스 — 폼은 나중에 동적으로 그려지므로 문서 위임으로 잡는다. */
    document.addEventListener("focusin", function (e) {
      var t = e.target;
      if (!t || !t.closest || !t.closest("#jw-order")) return;
      var f = fieldOf(t);
      if (!f) return;
      if (st.open) st.lastField = f;
      if (f === "email") {
        if (once("order_email_focus")) note("order_email_focus", "field=email");
      } else if (f === "depositor") {
        if (once("order_depositor_focus")) note("order_depositor_focus", "field=depositor");
      } else if (f === "question1" || f === "question2") {
        if (once("order_question_focus")) note("order_question_focus", "field=" + f);
      }
    }, true);

    /* ② 동의 — /preview/ 폼은 별도 체크박스 없이 '동의하고 … 신청' 버튼이 묵시 동의다.
       (체크박스가 생기면 change 를 value=true|false 로 잡고, 없으면 submit_click 에서 true 1회.) */
    document.addEventListener("change", function (e) {
      var t = e.target;
      if (!t || t.type !== "checkbox" || !t.closest || !t.closest("#jw-order")) return;
      var key = String((t.id || "") + " " + (t.name || "")).toLowerCase();
      if (key.indexOf("agree") === -1 && key.indexOf("consent") === -1) return;
      if (once("order_agree_check")) note("order_agree_check", "value=" + (t.checked ? "true" : "false") + " kind=checkbox");
    }, true);

    function blockedExtra(raw) {
      var s = String(raw || "");
      var m = /(?:^| )reason=([^ ]*)/.exec(s);
      var picked = [], fields = [];
      (m && m[1] ? m[1].split(",") : []).forEach(function (r) {
        if (!ORD_REASON[r]) return;
        picked.push(r);
        if (fields.indexOf(ORD_REASON[r]) === -1) fields.push(ORD_REASON[r]);
      });
      var out = "reason=" + (picked.join(",") || "unknown") + " blocked_field=" + (fields.join(",") || "other");
      var he = /(?:^| )has_email=([01])/.exec(s);
      var hd = /(?:^| )has_depositor=([01])/.exec(s);
      if (he) out += " has_email=" + he[1];
      if (hd) out += " has_depositor=" + hd[1];
      return out;
    }

    /* ③ 기존 이벤트는 그대로 통과시키고, 필요한 지점만 관찰해 새 이벤트를 파생한다. */
    var prevTrack = window.janwolTrack;
    window.janwolTrack = function (event, p) {
      var ret = prevTrack ? prevTrack.apply(this, arguments) : null;
      try {
        var ev = String(event || "");
        var d = p || {};
        if (ev === "inline_order_open") {
          st.open = true; st.submitted = false; st.lastField = "";
          st.plan = String(d.product || "");
          st.price = (d.value === undefined || d.value === null) ? "" : String(d.value);
        } else if (ev === "submit_click") {
          if (once("order_agree_check")) note("order_agree_check", "value=true kind=implicit_submit");
        } else if (ev === "validation_error") {
          if (once("order_submit_blocked")) {
            janwolTrack("order_submit_blocked", {
              product: d.product || codeOf(st.plan),
              value: (d.value === undefined || d.value === null) ? st.price : d.value,
              extra: blockedExtra(d.extra)
            });
          }
        } else if (ev === "submit_order" || ev === "submit_order_ok" || ev === "inline_pay_view") {
          if (ev === "submit_order") st.submitted = true;
          st.open = false;
        }
      } catch (e) { /* 계측 오류가 주문을 막지 않는다 */ }
      return ret;
    };

    /* ④ 제출 없이 폼이 사라지면 order_form_close(다른 상품 선택·다시 입력 등),
       페이지를 떠나면 order_form_abandon. 마지막 포커스 필드 코드만 담는다. */
    function leave(kind) {
      if (!st.open || st.submitted) return;
      st.open = false;
      if (!once(kind)) return;
      note(kind, "field=" + (st.lastField || "none"));
    }
    function watchResult() {
      var box = document.getElementById("jw-result");
      if (!box || !window.MutationObserver) return false;
      new MutationObserver(function () {
        var el = document.getElementById("jw-order");
        if (!el || (el.classList && el.classList.contains("jw-paid"))) {
          if (st.open) leave("order_form_close");
        }
      }).observe(box, { childList: true, subtree: true });
      return true;
    }
    if (!watchResult() && document.addEventListener) {
      document.addEventListener("DOMContentLoaded", watchResult);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") leave("order_form_abandon");
    });
    window.addEventListener("pagehide", function () { leave("order_form_abandon"); });
  }
  wireOrderDropoff();

  /* ---------------------------------------------------------------
     페이지별 자동 연결 — HTML/앱 코드를 건드리지 않아도 되는 것들
     --------------------------------------------------------------- */
  function trackClick(a, name, extra) {
    var label = "";
    var l = a.querySelector ? (a.querySelector(".label") || a.querySelector("strong")) : null;
    if (l) label = (l.textContent || "").trim();
    else label = (a.textContent || "").trim();
    janwolTrack(name, { extra: (extra ? extra + " " : "") + label.slice(0, 60) });
  }

  function wireLink() {
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("a") : null;
      if (!a) return;
      var href = a.getAttribute("href") || "";
      if (href.indexOf("../preview/") === 0) { trackClick(a, "click_preview", "link"); return; }
      if (href.indexOf("../sample/") === 0) { trackClick(a, "click_sample", "link"); return; }
      if (href === "../" || href === "/") { trackClick(a, "click_webshop", "link"); return; }
    }, true);
  }

  function wirePreview() {
    // 무료 맛보기 시작: 위젯 폼 전송
    document.addEventListener("submit", function (e) {
      if (e.target && e.target.id === "jw-form") janwolTrack("preview_start");
    }, true);
    // 맛보기 결과 노출 — 위젯이 janwol:preview 를 쏘고 아래로 버블된다
    document.addEventListener("janwol:preview", function () {
      janwolTrack("preview_complete");
    });
    // 상품(단품/종합) 선택 → 웹샵 신청 폼으로 이동
    document.addEventListener("janwol:selectPlan", function (e) {
      var d = (e && e.detail) || {};
      janwolTrack("select_product", {
        product: d.plan || "",
        value: d.price || "",
        extra: (d.productName || "").slice(0, 60)
      });
      janwolTrack("click_webshop", { product: d.plan || "", extra: "preview→order" });
    });
  }

  // EN 랜딩/프리뷰 공통: Gumroad 클릭 + (en_home만) 미리보기 링크 클릭
  function wireEnClicks() {
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("a") : null;
      if (!a) return;
      var href = a.getAttribute("href") || "";
      if (href.indexOf("gumroad.com") !== -1) { trackClick(a, "click_gumroad"); return; }
      if (PAGE === "en_home" && href.indexOf("preview/") === 0) { trackClick(a, "click_preview"); return; }
    }, true);
  }

  // 스크롤 50% 도달 1회 기록 (KR 쪽 app.js initScrollFx 의 scrollHeight/innerHeight 비율 계산을 재사용)
  function wireScroll50() {
    var fired = false;
    function onScroll() {
      if (fired) return;
      var max = Math.max(document.body.scrollHeight - window.innerHeight, 1);
      if ((window.scrollY || 0) / max >= 0.5) {
        fired = true;
        janwolTrack("scroll_50");
        window.removeEventListener("scroll", onScroll);
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // CTA 섹션이 뷰포트에 처음 들어올 때 1회 기록 (KR 쪽 app.js initReveal 의 IntersectionObserver 패턴 재사용)
  function wireCtaView(selector) {
    var el = document.querySelector(selector);
    if (!el || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        janwolTrack("cta_view");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.3 });
    io.observe(el);
  }

  function init() {
    loadGa4();
    flushQueue();
    if (PAGE === "link") wireLink();
    if (PAGE === "preview") wirePreview();
    if (PAGE === "en_home" || PAGE === "en_preview") {
      wireEnClicks();
      wireScroll50();
      wireCtaView(PAGE === "en_home" ? "#pricing" : ".locked");
    }
    janwolTrack("page_view");   // ① 자사 로그 + 유입(UTM) 저장을 먼저 끝내고
    loadPixel();                // ② 주소창 쿼리를 지운 뒤 Meta 픽셀을 로드한다(metaPixelEnabled === true 일 때만)
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
