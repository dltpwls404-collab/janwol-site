/* ════════════════════════════════════════════════════════════════════════
   잔월 /preview/ · 패키지 B 시네마틱 스크롤 인터랙션 (2026-12-31)
   ────────────────────────────────────────────────────────────────────────
   ① 12개월 달력 sticky 스크롤 — 1월→12월 띠가 흐르다 '조심할 달'에서 멈추고 인장 '쿵'
   ② 챕터 전환 + 배경 온도 시프트 — body[data-chapter] → 고정 레이어 opacity (먹→한지→쪽빛)
   ③ 오행 게이지 카운트업 + 缺 인장 — .jw-rn-fill scaleX + 숫자 rAF
   ④ 급소 3줄 밑줄 긋기 + 근거 아코디언 — 밑줄 바 transform:scaleX (아코디언은 renewal.js)
   ⑤ 2단 sticky 챕터 헤더 + 진행 바 — 2px scaleX + 현재 챕터(一·기질 …)
   ⑥ 카드 스택 + 하단 CTA 모프 — CSS sticky(2,900→9,900) / 모프는 index.html
   ────────────────────────────────────────────────────────────────────────
   · transform / opacity 만 사용 · 스크롤 잭 없음(scroll-behavior 강제·wheel 가로채기 없음)
   · prefers-reduced-motion: reduce → 모션 0, 정적인 최종 상태만(내용 누락 0)
   · 의존성 0 · 0원 (순수 JS)
   ════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var DOC = document.documentElement;
  var MOTION = true;
  try { MOTION = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { MOTION = true; }

  var CH = { '1': ['一', '주의할 달'], '2': ['二', '기질'], '3': ['三', '2027 풀이'], '4': ['四', '깊이 보기'] };

  var S = {
    ioChapter: null, ioGist: null, ioBal: null,
    bars: [], countItems: [], counted: false,
    cal: null, calPassed: -1, calStamped: false,
    raf: 0, resizeRaf: 0, bound: false
  };

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function onScroll() {
    if (S.raf) return;
    S.raf = requestAnimationFrame(function () { S.raf = 0; tick(); });
  }
  function onResize() {
    if (S.resizeRaf) return;
    S.resizeRaf = requestAnimationFrame(function () {
      S.resizeRaf = 0;
      if (S.cal && S.cal.live) measureCal(S.cal); else if (S.cal) centerCalStatic(S.cal);
      if (MOTION) buildGistBars();
      tick();
    });
  }

  /* ── ⑤ 진행 바 + 챕터 헤더 + ② 배경 온도 ─────────────────────────── */
  var chromeEl, progressEl, noEl, nameEl;
  function setChapter(n) {
    n = String(n || '');
    if (!n || !CH[n]) return;
    if (document.body.getAttribute('data-chapter') === n) return;
    document.body.setAttribute('data-chapter', n);
    if (noEl && nameEl) { noEl.textContent = CH[n][0]; nameEl.textContent = CH[n][1]; }
  }

  function tick() {
    var sy = window.scrollY || window.pageYOffset || 0;
    var max = Math.max(1, DOC.scrollHeight - window.innerHeight);
    if (progressEl) progressEl.style.transform = 'scaleX(' + clamp(sy / max, 0, 1).toFixed(4) + ')';
    var root = document.getElementById('jw-rn-root');
    var rt = root ? root.getBoundingClientRect().top : 9999;
    var on = !!root && rt < 44;   /* 2027-01-02: 착지(섹션 top 40px)에서도 챕터 바가 보이게 */
    document.body.classList.toggle('jw-chrome-on', on);
    /* 결과 구역 위로 돌아가면 배경을 다시 먹빛으로(랜딩에 온도가 남지 않게) */
    if (root && rt > 40 && document.body.getAttribute('data-chapter')) {
      document.body.removeAttribute('data-chapter');
      if (noEl && nameEl) { noEl.textContent = CH['1'][0]; nameEl.textContent = CH['1'][1]; }
    }
    if (S.cal && S.cal.live) updateCal(S.cal, sy);
  }

  /* ── ① 12개월 달력 sticky 스크롤 ─────────────────────────────────── */
  function centerCalStatic(cal) {
    var win = $('.jw-cal__window', cal);
    var item = $('.jw-cal__m.is-caution', cal);
    if (!win || !item) return;
    var w = win.clientWidth;
    var left = item.offsetLeft - (w - item.offsetWidth) / 2;
    win.scrollLeft = Math.max(0, left);
  }

  function measureCal(cal) {
    var rail = $('.jw-cal__rail', cal);
    var win = $('.jw-cal__window', cal);
    var item = $('.jw-cal__m.is-caution', cal);
    if (!rail || !win || !item) { cal.live = false; return; }
    var winW = win.clientWidth;
    var railW = rail.scrollWidth;
    var maxX = Math.max(0, railW - winW);
    var centerOff = item.offsetLeft + item.offsetWidth / 2 - winW / 2;
    cal._target = clamp(centerOff, 0, maxX);
    cal._ci = parseInt(cal.getAttribute('data-caution-index'), 10) || 0;
    cal._items = $all('.jw-cal__m', cal);
    cal._rail = rail;
  }

  function updateCal(cal, sy) {
    var r = cal.getBoundingClientRect();
    var total = cal.offsetHeight - window.innerHeight;
    if (total <= 0) return;
    var p = clamp(-r.top / total, 0, 1);
    /* 이동은 pin 구간의 0→72% 내내 이어지다 끝에서 감속 정지하고, 72%→100%는 인장을 보여 주며 머무른다 */
    var q = clamp(p / 0.72, 0, 1);
    var e = easeInOutCubic(q);
    var x = -(cal._target || 0) * e;
    var rail = cal._rail || $('.jw-cal__rail', cal);
    if (rail) rail.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
    var stamped = q >= 0.999;
    if (stamped !== S.calStamped) {
      S.calStamped = stamped;
      cal.classList.toggle('is-stamped', stamped);
    }
    /* 지나간 달은 살짝 가라앉힘 (수업 중에만) */
    var passed = Math.floor(q * (cal._ci || 0) + 0.0001);
    if (passed !== S.calPassed && cal._items) {
      S.calPassed = passed;
      for (var i = 0; i < cal._items.length; i++) {
        var it = cal._items[i];
        if (i < cal._ci) it.classList.toggle('is-past', i < passed);
      }
    }
  }

  function setupCal(cal) {
    cal.classList.add('is-live');
    cal.live = true;
    measureCal(cal);
    S.cal = cal;
    S.calStamped = false;
    S.calPassed = -1;
    cal.classList.remove('is-stamped');
    try { if (document.fonts && document.fonts.ready && document.fonts.ready.then) document.fonts.ready.then(function () { if (cal.live) measureCal(cal); }); } catch (e) { /* 무시 */ }
  }

  /* ── ④ 급소 3줄 밑줄 긋기 ─────────────────────────────────────────── */
  function clearBars() {
    S.bars.forEach(function (b) { if (b.parentNode) b.parentNode.removeChild(b); });
    S.bars = [];
  }

  function buildGistBars() {
    clearBars();
    var gist = document.getElementById('jw-rn-gist');
    if (!gist) return;
    gist.classList.remove('jw-ul');
    var marks = $all('.jw-rn-gist__text .jw-hl', gist);
    if (!marks.length) return;
    var frag = document.createDocumentFragment();
    var idx = 0;
    marks.forEach(function (m) {
      var item = m.closest ? m.closest('.jw-rn-gist__item') : null;
      if (!item) return;
      var base = item.getBoundingClientRect();
      var range = document.createRange();
      range.selectNodeContents(m);
      var rects = range.getClientRects();
      for (var i = 0; i < rects.length; i++) {
        var rc = rects[i];
        if (!rc || rc.width < 6 || rc.height < 4) continue;
        var bar = document.createElement('i');
        bar.className = 'jw-uline';
        bar.setAttribute('aria-hidden', 'true');
        bar.style.left = (rc.left - base.left).toFixed(1) + 'px';
        bar.style.top = (rc.bottom - base.top + 2).toFixed(1) + 'px';
        bar.style.width = rc.width.toFixed(1) + 'px';
        bar.style.transitionDelay = (0.06 + idx * 0.11).toFixed(2) + 's';
        frag.appendChild(bar);
        S.bars.push(bar);
        idx++;
      }
      item.appendChild(frag); /* frag 는 비워진다 */
    });
    gist.classList.add('jw-ul');
  }

  /* ── ③ 오행 게이지 카운트업 ───────────────────────────────────────── */
  function countUp() {
    if (S.counted || !S.countItems.length) return;
    S.counted = true;
    var items = S.countItems;
    var dur = 900;
    var t0 = 0;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = clamp((ts - t0) / dur, 0, 1);
      var e = easeOutCubic(p);
      for (var i = 0; i < items.length; i++) {
        var el = items[i];
        var to = Number(el.getAttribute('data-count')) || 0;
        var suf = el.getAttribute('data-suffix') || '';
        el.textContent = Math.round(to * e) + suf;
      }
      if (p < 1) requestAnimationFrame(step);
      else for (var k = 0; k < items.length; k++) items[k].textContent = (Number(items[k].getAttribute('data-count')) || 0) + (items[k].getAttribute('data-suffix') || '');
    }
    requestAnimationFrame(step);
  }

  /* ── 초기화 ──────────────────────────────────────────────────────── */
  function teardown() {
    if (S.ioChapter) { S.ioChapter.disconnect(); S.ioChapter = null; }
    if (S.ioGist) { S.ioGist.disconnect(); S.ioGist = null; }
    if (S.ioBal) { S.ioBal.disconnect(); S.ioBal = null; }
    clearBars();
    S.countItems = [];
    S.counted = false;
    S.cal = null; S.calStamped = false; S.calPassed = -1;
    DOC.classList.remove('jw-motion');
    document.body.classList.remove('jw-chrome-on');
    var r = document.getElementById('jw-rn-root');
    if (r) {
      $all('.jw-cal', r).forEach(function (c) { c.classList.remove('is-live', 'is-stamped'); c.live = false; var ra = $('.jw-cal__rail', c); if (ra) ra.style.transform = ''; });
      $all('.jw-rn-gist', r).forEach(function (g) { g.classList.remove('is-in', 'jw-ul'); });
      $all('.jw-rn-balance', r).forEach(function (b) { b.classList.remove('is-in'); });
    }
  }

  function bindOnce() {
    if (S.bound) return;
    S.bound = true;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });
  }

  function init() {
    teardown();
    initChromeRefs();
    bindOnce();
    var root = document.getElementById('jw-rn-root');
    if (!root) return;

    var cal = document.getElementById('jw-cal');
    var gist = document.getElementById('jw-rn-gist');
    var bal = document.getElementById('jw-rn-balance');

    if (!MOTION) {
      /* 모션 최소화 — 달력은 조심할 달이 가운데 오도록 즉시 정렬(최종 상태), 모션·관찰자 없음 */
      if (cal) { cal.live = false; S.cal = { el: cal, live: false }; centerCalStatic(cal); }
      return;
    }

    DOC.classList.add('jw-motion');

    /* ① 달력 */
    if (cal) setupCal(cal);

    /* ② 챕터 전환 */
    var secs = $all('#jw-rn-root [data-chapter]');
    if (secs.length && 'IntersectionObserver' in window) {
      setChapter(secs[0].getAttribute('data-chapter'));
      S.ioChapter = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) setChapter(en.target.getAttribute('data-chapter')); });
      }, { rootMargin: '-30% 0px -60% 0px', threshold: 0 });
      secs.forEach(function (s) { S.ioChapter.observe(s); });
    } else if (secs.length) {
      setChapter(secs[0].getAttribute('data-chapter'));
    }

    /* ④ 급소 3줄 */
    if (gist) {
      buildGistBars();
      try { if (document.fonts && document.fonts.ready && document.fonts.ready.then) document.fonts.ready.then(function () { if (document.body.contains(gist)) buildGistBars(); }); } catch (e) { /* 무시 */ }
      if ('IntersectionObserver' in window) {
        S.ioGist = new IntersectionObserver(function (es, o) {
          es.forEach(function (en) { if (en.isIntersecting) { gist.classList.add('is-in'); o.disconnect(); S.ioGist = null; } });
        }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
        S.ioGist.observe(gist);
      } else { gist.classList.add('is-in'); }
    }

    /* ③ 게이지 */
    if (bal) {
      S.countItems = $all('[data-count]', bal);
      S.counted = false;
      if ('IntersectionObserver' in window) {
        S.ioBal = new IntersectionObserver(function (es, o) {
          es.forEach(function (en) {
            if (!en.isIntersecting) return;
            bal.classList.add('is-in');
            countUp();
            o.disconnect(); S.ioBal = null;
          });
        }, { threshold: 0.3, rootMargin: '0px 0px -10% 0px' });
        S.ioBal.observe(bal);
      } else { bal.classList.add('is-in'); }
    }

    requestAnimationFrame(tick);
  }

  function initChromeRefs() {
    chromeEl = document.getElementById('jw-chrome');
    progressEl = document.getElementById('jw-progress');
    noEl = document.getElementById('jw-chapter-no');
    nameEl = document.getElementById('jw-chapter-name');
  }

  /* 결과가 mount된 뒤(janwol:preview) 매번 재초기화. index.html 인라인 스크립트보다 늦게 등록되므로
     같은 이벤트 턴에서 #jw-rn-root 가 이미 채워진 뒤에 실행된다. */
  var widget = document.getElementById('janwol-preview');
  if (widget) {
    widget.addEventListener('janwol:preview', function () { setTimeout(init, 0); });
    /* 2026-12-31 (2): 진입 즉시 예시 쇼케이스(janwol:showcase)도 같은 인터랙션으로 초기화 */
    widget.addEventListener('janwol:showcase', function () { setTimeout(init, 0); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.addEventListener('load', function () { if (document.getElementById('jw-cal') || document.getElementById('jw-rn-root')) onResize(); });

  window.JanwolScroll = { refresh: init, isMotion: function () { return MOTION; } };
})();
