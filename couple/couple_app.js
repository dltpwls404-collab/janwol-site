/*!
 * 잔월 2027 궁합 · 커플 타이밍 리포트 — /couple/ 판매 랜딩 (라이브)
 *  - 무료 맛보기: 두 사람 양력 생년월일 → 일간(日干) 오행 상생/상극/비화 1줄 요약
 *  - Canvas 공유용 커플 카드 1080×1350 PNG 저장 (브라우저 안에서만 계산·생성)
 *  - 2인 주문 접수 폼: 검증 · 첫 오류로 스크롤+포커스 · GAS 연결 전 placeholder
 *
 *  GAS 접수 연결: CFG.endpoint = 잔월 접수 GAS v8 /exec · product='COUPLE'
 *  (GAS_COUPLE_SPEC.md)
 */
(function () {
  'use strict';

  /* 2026-12-30 CRO 감사: /couple/ 는 tracking.js 의 page_view 1건만 남았다(tracking.js 의 wirePreview 는 PAGE==='preview' 전용).
     무료 궁합 → 신청 섹션 → 접수까지 어디서 멈추는지 funnel_events 에 남기도록 /preview/ 와 같은 이름으로 직접 호출한다. */
  function jwTrack(ev, params) {
    try { if (typeof window.janwolTrack === 'function') window.janwolTrack(ev, params); } catch (e) { /* 무시 */ }
  }
  var JW_VALUE = 14900;

  var CFG = window.COUPLE_CONFIG = {
    endpoint: 'https://script.google.com/macros/s/AKfycbyMPO2xngpmCvzGWOB_8JFs_B7k_7j-0Fbrg5oD1i1QVRxI4JqdDKJgkRq4qB5MSXp8yQ/exec',
    endpointType: 'gas',
    price: 14900,
    regularPrice: 19900,
    limit: 10,
    bank: { bankName: '신한은행', accountNumber: '110-654-274368', accountHolder: '이세진' },
    formPath: '/couple/'
  };

  /* ------------------------------------------------------------------ *
   *  1. 만세력 최소 계산 — 일간(일주)만
   *     기준: 2000-01-07 = 甲子日 (라이브 무료 맛보기 saju_widget.js 와 같은 식)
   *     출생 시각 미입력 기준(23시 이후 보정 없음) — 화면에도 그렇게 안내한다.
   * ------------------------------------------------------------------ */
  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var STEMS_KO = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var STEM_IMG = ['큰 나무', '화초·덩굴', '하늘의 해', '등불·별', '큰 산·제방', '밭의 흙', '원석·칼', '보석', '바다·강', '빗물·이슬'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var BRANCHES_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var EL_KEYS = ['wood', 'fire', 'earth', 'metal', 'water'];
  var EL_KO = ['목', '화', '토', '금', '수'];
  var EL_HANJA = ['木', '火', '土', '金', '水'];
  var GENERATES = [1, 2, 3, 4, 0];   // 목→화→토→금→수→목
  var CONTROLS = [2, 3, 4, 0, 1];    // 목→토, 화→금, 토→수, 금→목, 수→화
  var TEN_GOD_KO = {
    peer: '비견', rob_wealth: '겁재', eating_god: '식신', hurting_officer: '상관',
    indirect_wealth: '편재', direct_wealth: '정재', direct_officer: '정관',
    seven_killings: '편관', direct_resource: '정인', indirect_resource: '편인'
  };
  var TEN_GOD_HANJA = {
    peer: '比肩', rob_wealth: '劫財', eating_god: '食神', hurting_officer: '傷官',
    indirect_wealth: '偏財', direct_wealth: '正財', direct_officer: '正官',
    seven_killings: '偏官', direct_resource: '正印', indirect_resource: '偏印'
  };

  function utcDay(y, m, d) { return Math.floor(Date.UTC(y, m - 1, d) / 86400000); }

  function computeDayPillar(y, m, d) {
    var diff = utcDay(y, m, d) - utcDay(2000, 1, 7);
    var idx = ((diff % 60) + 60) % 60;
    var stemIdx = idx % 10;
    var branchIdx = idx % 12;
    var el = Math.floor(stemIdx / 2);
    return {
      dayIndex: idx, stemIdx: stemIdx, branchIdx: branchIdx,
      stem: STEMS[stemIdx], branch: BRANCHES[branchIdx],
      stemKo: STEMS_KO[stemIdx], branchKo: BRANCHES_KO[branchIdx],
      label: STEMS[stemIdx] + BRANCHES[branchIdx],
      el: el, elKey: EL_KEYS[el], elKo: EL_KO[el], elHanja: EL_HANJA[el],
      img: STEM_IMG[stemIdx]
    };
  }

  /** dayIdx(일간)가 본 otherIdx(상대 천간)의 십신 */
  function tenGod(dayStemIdx, otherStemIdx) {
    var de = Math.floor(dayStemIdx / 2);
    var oe = Math.floor(otherStemIdx / 2);
    var same = (dayStemIdx % 2) === (otherStemIdx % 2);
    var key;
    if (oe === de) key = same ? 'peer' : 'rob_wealth';
    else if (GENERATES[de] === oe) key = same ? 'eating_god' : 'hurting_officer';
    else if (CONTROLS[de] === oe) key = same ? 'indirect_wealth' : 'direct_wealth';
    else if (CONTROLS[oe] === de) key = same ? 'seven_killings' : 'direct_officer';
    else key = same ? 'indirect_resource' : 'direct_resource';
    return { key: key, ko: TEN_GOD_KO[key], hanja: TEN_GOD_HANJA[key] };
  }

  function relationOf(aEl, bEl) {
    if (aEl === bEl) return { kind: 'same', label: '비화', mark: '同', hanja: EL_HANJA[aEl] + '同' + EL_HANJA[bEl] };
    if (GENERATES[aEl] === bEl) return { kind: 'a_generates_b', label: '상생', mark: '生', hanja: EL_HANJA[aEl] + '生' + EL_HANJA[bEl] };
    if (GENERATES[bEl] === aEl) return { kind: 'b_generates_a', label: '상생', mark: '生', hanja: EL_HANJA[bEl] + '生' + EL_HANJA[aEl] };
    if (CONTROLS[aEl] === bEl) return { kind: 'a_controls_b', label: '상극', mark: '克', hanja: EL_HANJA[aEl] + '克' + EL_HANJA[bEl] };
    return { kind: 'b_controls_a', label: '상극', mark: '克', hanja: EL_HANJA[bEl] + '克' + EL_HANJA[aEl] };
  }

  function shortLabel(name, fallback) {
    var s = String(name || '').trim();
    return s ? s : fallback;
  }

  /* 관계 한 줄 — 라벨(nA·nB)만 바꿔 끼우면 그대로 재사용한다(공유카드 비식별 라벨용). */
  function relationLine(nA, nB, a, b, rel) {
    var A = nA + '(' + a.stem + a.elHanja + ')';
    var B = nB + '(' + b.stem + b.elHanja + ')';
    if (rel.kind === 'same') {
      return '두 일간이 같은 ' + EL_KO[a.el] + '(' + EL_HANJA[a.el] + ') — 닮은 결이라 통하는 게 많고, 고집도 같이 커지기 쉬운 비화 관계입니다.';
    } else if (rel.kind === 'a_generates_b') {
      return A + '가 ' + B + '를 낳는 상생 — ' + nA + '가 먼저 건네고 ' + nB + '가 받아 키우는 결입니다.';
    } else if (rel.kind === 'b_generates_a') {
      return B + '가 ' + A + '를 낳는 상생 — ' + nB + '가 먼저 건네고 ' + nA + '가 받아 키우는 결입니다.';
    } else if (rel.kind === 'a_controls_b') {
      return A + '가 ' + B + '를 누르는 상극 — ' + nA + '는 속도를, ' + nB + '는 자기 페이스를 지키면 편해집니다.';
    }
    return B + '가 ' + A + '를 누르는 상극 — ' + nB + '는 속도를, ' + nA + '는 자기 페이스를 지키면 편해집니다.';
  }

  function buildFreeSummary(a, b, rawA, rawB) {
    var nA = shortLabel(rawA, 'A');
    var nB = shortLabel(rawB, 'B');
    var rel = relationOf(a.el, b.el);
    var tgA = tenGod(a.stemIdx, b.stemIdx); // A가 본 B
    var tgB = tenGod(b.stemIdx, a.stemIdx); // B가 본 A
    var line = relationLine(nA, nB, a, b, rel);
    return {
      a: a, b: b, rel: rel, tgA: tgA, tgB: tgB,
      nameA: nA, nameB: nB,
      badge: rel.label, relHanja: rel.hanja, mark: rel.mark,
      line: line,
      /* 2026-12-30: 공유카드 PNG(공개 저장·재공유)에는 두 표시 이름을 박지 않는다 — A·B 라벨 전용 문장. */
      lineAB: relationLine('A', 'B', a, b, rel),
      detail: 'A가 본 B: ' + tgA.hanja + '(' + tgA.ko + ') · B가 본 A: ' + tgB.hanja + '(' + tgB.ko + ') · 일주 ' + a.label + ' ↔ ' + b.label,
      detailShort: 'A가 본 B ' + tgA.hanja + ' · B가 본 A ' + tgB.hanja
    };
  }

  /* ------------------------------------------------------------------ *
   *  2. 날짜 검증 유틸
   * ------------------------------------------------------------------ */
  function parseIsoDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
    var dt = new Date(Date.UTC(y, mo - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
    return { y: y, m: mo, d: d };
  }

  function validateBirthDate(s) {
    var p = parseIsoDate(s);
    if (!p) return '생년월일을 입력해 주세요.';
    if (p.y < 1900) return '1900년 이후 출생만 계산할 수 있습니다.';
    var now = new Date();
    var todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    if (Date.UTC(p.y, p.m - 1, p.d) > todayUtc) return '오늘 이전 생년월일을 입력해 주세요.';
    return '';
  }

  function isValidTime(s) {
    if (!s) return true;
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(s).trim());
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function prefersReduced() {
    try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
  }

  function scrollToEl(el, block) {
    if (!el || !el.scrollIntoView) return;
    try { el.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: block || 'center' }); }
    catch (e) { el.scrollIntoView(); }
  }

  function focusEl(el) {
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) {} }
    scrollToEl(el, 'center');
  }

  function captureMeta() {
    var out = { utm_source: '', utm_medium: '', utm_campaign: '', ref: '' };
    try {
      var q = new URLSearchParams(window.location.search);
      out.utm_source = (q.get('utm_source') || '').slice(0, 100);
      out.utm_medium = (q.get('utm_medium') || '').slice(0, 100);
      out.utm_campaign = (q.get('utm_campaign') || '').slice(0, 100);
      out.ref = (q.get('ref') || document.referrer || '').slice(0, 200);
    } catch (e) {}
    return out;
  }
  var META = captureMeta();

  /* ------------------------------------------------------------------ *
   *  3. Canvas 공유용 커플 카드 (1080×1350)
   * ------------------------------------------------------------------ */
  var SERIF = '"Noto Serif KR", "Noto Serif CJK KR", "Nanum Myeongjo", serif';
  var SANS = '"Noto Sans KR", "Noto Sans CJK KR", sans-serif';

  function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var list = [
      '700 40px "Noto Serif KR"', '900 120px "Noto Serif KR"', '600 38px "Noto Serif KR"',
      '700 28px "Noto Sans KR"', '500 28px "Noto Sans KR"', '400 24px "Noto Sans KR"'
    ];
    var jobs = list.map(function (f) { try { return document.fonts.load(f, '戊丙土火2027'); } catch (e) { return Promise.resolve(); } });
    return Promise.all(jobs).then(function () { return document.fonts.ready; }).catch(function () {});
  }

  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function spacedText(ctx, text, cx, y, gap) {
    var chars = String(text).split('');
    var widths = chars.map(function (c) { return ctx.measureText(c).width; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + gap * (chars.length - 1);
    var x = cx - total / 2;
    var prev = ctx.textAlign;
    ctx.textAlign = 'left';
    for (var i = 0; i < chars.length; i++) { ctx.fillText(chars[i], x, y); x += widths[i] + gap; }
    ctx.textAlign = prev;
  }

  function wrapChars(ctx, text, maxWidth) {
    var lines = [], cur = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      var t = cur + ch;
      if (ctx.measureText(t).width > maxWidth && cur) {
        if (ch === ' ') { lines.push(cur); cur = ''; continue; }
        lines.push(cur); cur = ch;
      } else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function fitFont(ctx, text, weight, maxPx, minPx, family, maxWidth) {
    var px = maxPx;
    while (px > minPx) {
      ctx.font = weight + ' ' + px + 'px ' + family;
      if (ctx.measureText(text).width <= maxWidth) break;
      px -= 2;
    }
    return px;
  }

  function drawCrescent(ctx, cx, cy, r) {
    // 오프스크린 캔버스에서 큰 원 − 어긋난 원(지움) → 조각달. 본 캔버스 배경은 지우지 않는다.
    var size = Math.ceil(r * 2.4);
    var off = document.createElement('canvas');
    off.width = size; off.height = size;
    var o = off.getContext('2d');
    var c = size / 2;
    o.beginPath(); o.arc(c, c, r, 0, Math.PI * 2);
    o.fillStyle = '#e2bc60'; o.fill();
    o.globalCompositeOperation = 'destination-out';
    o.beginPath(); o.arc(c + r * 0.46, c - r * 0.24, r * 0.84, 0, Math.PI * 2); o.fill();
    ctx.drawImage(off, cx - c, cy - c);
  }

  function drawDiamond(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = color; ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.restore();
  }

  function drawShareCard(info) {
    var cv = document.getElementById('share-canvas');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var W = 1080, H = 1350;

    // 배경 — 다크 한지
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#191922'); g.addColorStop(.5, '#111119'); g.addColorStop(1, '#09090f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var rg = ctx.createRadialGradient(880, 130, 10, 880, 130, 560);
    rg.addColorStop(0, 'rgba(226,188,96,0.20)'); rg.addColorStop(1, 'rgba(226,188,96,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.globalAlpha = .045; ctx.strokeStyle = '#e2bc60'; ctx.lineWidth = 1;
    for (var yy = 0; yy < H; yy += 6) { ctx.beginPath(); ctx.moveTo(0, yy + .5); ctx.lineTo(W, yy + .5); ctx.stroke(); }
    ctx.restore();

    // 프레임
    ctx.strokeStyle = 'rgba(226,188,96,0.78)'; ctx.lineWidth = 2.5; ctx.strokeRect(44, 44, W - 88, H - 88);
    ctx.strokeStyle = 'rgba(226,188,96,0.24)'; ctx.lineWidth = 1; ctx.strokeRect(60, 60, W - 120, H - 120);
    drawDiamond(ctx, 44, 44, 7, '#e2bc60'); drawDiamond(ctx, W - 44, 44, 7, '#e2bc60');
    drawDiamond(ctx, 44, H - 44, 7, '#e2bc60'); drawDiamond(ctx, W - 44, H - 44, 7, '#e2bc60');

    // 조각달
    drawCrescent(ctx, 918, 168, 54);

    ctx.textBaseline = 'alphabetic';

    // 상단 킥커
    ctx.fillStyle = '#d9b65c';
    ctx.font = '700 26px ' + SANS;
    spacedText(ctx, 'JANWOL · 2027 COUPLE TIMING', 540, 152, 4.5);

    // 타이틀
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f6f1e8';
    ctx.font = '900 44px ' + SERIF;
    ctx.fillText('2027 정미년 · 우리 둘의 일간', 540, 246);

    // 두 사람 라벨 — 2026-12-30: 공유카드 PNG는 저장·재공유되는 이미지라 실명을 박지 않고 A · B 비식별 라벨만 쓴다(결과 화면은 표시 이름 유지).
    var nameText = 'A 님 · B 님';
    fitFont(ctx, nameText, '700', 60, 34, SERIF, 760);
    ctx.fillStyle = '#fbf8f1';
    ctx.fillText(nameText, 540, 344);

    // A / B 일간
    var colL = 306, colR = 774, stemY = 566;
    ctx.font = '500 28px ' + SANS; ctx.fillStyle = '#a9a091';
    fitFont(ctx, 'A 님', '500', 28, 18, SANS, 300);
    ctx.fillText('A 님', colL, 424);
    ctx.font = '500 28px ' + SANS;
    ctx.fillText('B 님', colR, 424);

    ctx.font = '900 164px ' + SERIF;
    ctx.fillStyle = '#e6c169';
    ctx.shadowColor = 'rgba(226,188,96,0.35)'; ctx.shadowBlur = 30;
    ctx.fillText(info.a.stem, colL, stemY);
    ctx.fillText(info.b.stem, colR, stemY);
    ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';

    ctx.font = '700 34px ' + SANS;
    ctx.fillStyle = '#d2cbba';
    fitFont(ctx, info.a.elKo + ' · ' + info.a.img, '700', 34, 22, SANS, 360);
    ctx.fillText(info.a.elKo + ' · ' + info.a.img, colL, 640);
    ctx.font = '700 34px ' + SANS;
    fitFont(ctx, info.b.elKo + ' · ' + info.b.img, '700', 34, 22, SANS, 360);
    ctx.fillText(info.b.elKo + ' · ' + info.b.img, colR, 640);

    // 가운데 관계 글자
    ctx.beginPath(); ctx.arc(540, 522, 54, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(226,188,96,0.08)'; ctx.fill();
    ctx.strokeStyle = 'rgba(226,188,96,0.7)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#e2bc60'; ctx.font = '700 54px ' + SERIF;
    ctx.textBaseline = 'middle';
    ctx.fillText(info.mark, 540, 524);
    ctx.textBaseline = 'alphabetic';

    // 관계 배지
    var badgeText = info.badge + ' · ' + info.relHanja;
    ctx.font = '700 34px ' + SANS;
    var bw = Math.min(860, ctx.measureText(badgeText).width + 76);
    roundRect(ctx, 540 - bw / 2, 742, bw, 68, 34);
    ctx.fillStyle = 'rgba(226,188,96,0.10)'; ctx.fill();
    ctx.strokeStyle = 'rgba(226,188,96,0.85)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#f0d183';
    ctx.fillText(badgeText, 540, 787);

    // 한 줄 요약 (최대 3줄) — 공유카드는 A·B 라벨 문장(lineAB)만 쓴다
    var summaryLine = info.lineAB || info.line;
    var fontPx = 38, lh = 56, lines;
    ctx.font = '600 ' + fontPx + 'px ' + SERIF;
    lines = wrapChars(ctx, summaryLine, 840);
    if (lines.length > 3) {
      fontPx = 33; lh = 49;
      ctx.font = '600 ' + fontPx + 'px ' + SERIF;
      lines = wrapChars(ctx, summaryLine, 860);
    }
    var lineY = 886;
    ctx.fillStyle = '#f4efe4';
    for (var i = 0; i < lines.length && i < 4; i++) {
      ctx.fillText(lines[i], 540, lineY + i * lh);
    }
    var afterY = lineY + (Math.min(lines.length, 4) - 1) * lh + 62;

    // 십신 한 줄
    ctx.font = '500 27px ' + SANS;
    ctx.fillStyle = '#b3a890';
    fitFont(ctx, info.detailShort, '500', 27, 20, SANS, 820);
    ctx.fillText(info.detailShort, 540, afterY);

    // 구분선
    ctx.strokeStyle = 'rgba(226,188,96,0.28)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(140, 1172); ctx.lineTo(940, 1172); ctx.stroke();

    // 하단
    ctx.textAlign = 'left';
    ctx.font = '700 28px ' + SERIF; ctx.fillStyle = '#d8c79b';
    ctx.fillText('잔월 · @janwol.saju', 140, 1226);
    ctx.textAlign = 'right';
    ctx.font = '400 24px ' + SANS; ctx.fillStyle = '#968c79';
    ctx.fillText('janwol.pages.dev/couple', 940, 1226);

    ctx.textAlign = 'center';
    ctx.font = '400 20px ' + SANS; ctx.fillStyle = '#7f7768';
    var isSample = /예시/.test(info.nameA + info.nameB);
    ctx.fillText(isSample ? '샘플 카드 · 가상의 예시 커플 · 전통 명리 참고 자료'
      : '전통 명리 참고 자료 · 두 사람의 선택을 대신하지 않습니다', 540, 1270);
  }

  function downloadShareCard() {
    var cv = document.getElementById('share-canvas');
    if (!cv) return;
    /* 2026-12-30: 파일명에 두 사람 표시 이름을 넣지 않는다 — 고정 파일명. */
    var fname = 'janwol_couple_2027.png';
    function clickData(url) {
      var a = document.createElement('a');
      a.href = url; a.download = fname; a.rel = 'noopener';
      document.body.appendChild(a); a.click();
      setTimeout(function () { document.body.removeChild(a); }, 300);
    }
    if (cv.toBlob) {
      cv.toBlob(function (blob) {
        if (!blob) { clickData(cv.toDataURL('image/png')); return; }
        var url = URL.createObjectURL(blob);
        clickData(url);
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      }, 'image/png');
    } else {
      clickData(cv.toDataURL('image/png'));
    }
  }

  /* ------------------------------------------------------------------ *
   *  4. 상태 + 무료 맛보기 폼
   * ------------------------------------------------------------------ */
  var state = { lastInfo: null, freeBound: false, orderBound: false, submitting: false };

  function setFreeError(key, msg) {
    var el = document.querySelector('[data-free-err="' + key + '"]');
    if (el) el.textContent = msg || '';
    var input = document.getElementById(key === 'a_date' ? 'free-a-date' : 'free-b-date');
    if (input) {
      if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      input.classList.toggle('invalid', !!msg);
    }
  }

  function handleFreeSubmit(e) {
    if (e) e.preventDefault();
    jwTrack('preview_start', { extra: 'couple_free' });
    var aDateEl = document.getElementById('free-a-date');
    var bDateEl = document.getElementById('free-b-date');
    var aNameEl = document.getElementById('free-a-name');
    var bNameEl = document.getElementById('free-b-name');
    var sum = document.getElementById('free-summary');
    if (!aDateEl || !bDateEl) return;

    var errA = validateBirthDate(aDateEl.value);
    var errB = validateBirthDate(bDateEl.value);
    setFreeError('a_date', errA);
    setFreeError('b_date', errB);

    if (errA || errB) {
      if (sum) {
        sum.textContent = '생년월일을 확인해 주세요. 두 사람의 양력 생년월일을 넣어야 일간을 계산할 수 있습니다.';
        sum.hidden = false;
      }
      focusEl(errA ? aDateEl : bDateEl);
      jwTrack('validation_error', { extra: 'couple_free' });
      return;
    }
    if (sum) { sum.hidden = true; sum.textContent = ''; }

    var pA = parseIsoDate(aDateEl.value);
    var pB = parseIsoDate(bDateEl.value);
    var a = computeDayPillar(pA.y, pA.m, pA.d);
    var b = computeDayPillar(pB.y, pB.m, pB.d);
    var info = buildFreeSummary(a, b, aNameEl ? aNameEl.value : '', bNameEl ? bNameEl.value : '');
    state.lastInfo = info;

    // 결과 DOM
    document.getElementById('free-badge').textContent = info.badge;
    document.getElementById('free-rel').textContent = info.relHanja;
    document.getElementById('free-line').textContent = info.line;
    document.getElementById('free-dm-a-name').textContent = info.nameA;
    document.getElementById('free-dm-b-name').textContent = info.nameB;
    document.getElementById('free-dm-a-hanja').textContent = a.stem;
    document.getElementById('free-dm-b-hanja').textContent = b.stem;
    document.getElementById('free-dm-a-el').textContent = a.elHanja + ' · ' + a.img;
    document.getElementById('free-dm-b-el').textContent = b.elHanja + ' · ' + b.img;
    document.getElementById('free-dm-mid').textContent = info.mark;
    document.getElementById('free-detail').textContent = info.detail;

    var result = document.getElementById('free-result');
    result.hidden = false;

    var draw = function () { try { drawShareCard(info); } catch (err) { if (window.console) console.warn('card draw failed', err); } };
    if (ensureFonts && ensureFonts().then) ensureFonts().then(draw, draw); else draw();

    scrollToEl(result, 'start');
    jwTrack('preview_complete', { extra: 'couple_free' });
  }

  /* ------------------------------------------------------------------ *
   *  5. 2인 주문 접수 폼
   * ------------------------------------------------------------------ */
  var ORDER_FIELDS = ['a_name', 'a_birth_date', 'a_birth_time', 'b_name', 'b_birth_date', 'b_birth_time', 'email', 'depositor', 'agree'];

  function setOrderError(name, msg) {
    var el = document.querySelector('[data-error-for="' + name + '"]');
    if (el) el.textContent = msg || '';
    var input = document.getElementById(name);
    if (input) {
      if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      input.classList.toggle('invalid', !!msg && name !== 'agree');
    }
  }

  function clearOrderErrors() {
    ORDER_FIELDS.forEach(function (n) { setOrderError(n, ''); });
    var sum = document.getElementById('order-summary');
    if (sum) { sum.hidden = true; sum.textContent = ''; }
  }

  function val(id) {
    var el = document.getElementById(id);
    return el ? String(el.value || '').trim() : '';
  }

  function collectOrder() {
    var aUnknown = !!(document.getElementById('a_time_unknown') || {}).checked;
    var bUnknown = !!(document.getElementById('b_time_unknown') || {}).checked;
    var aTime = aUnknown ? '' : val('a_birth_time');
    var bTime = bUnknown ? '' : val('b_birth_time');
    return {
      a: {
        name: val('a_name'), birth_date: val('a_birth_date'), birth_time: aTime,
        birth_time_mode: aTime ? 'known' : 'unknown', gender: val('a_gender')
      },
      b: {
        name: val('b_name'), birth_date: val('b_birth_date'), birth_time: bTime,
        birth_time_mode: bTime ? 'known' : 'unknown', gender: val('b_gender')
      },
      email: val('email'), depositor: val('depositor'), question: val('question'),
      agree: !!(document.getElementById('agree') || {}).checked,
      hp: val('website')
    };
  }

  function validateOrder(o) {
    var errs = [];
    function add(name, msg) { errs.push({ name: name, msg: msg }); }
    if (!o.a.name) add('a_name', '첫 번째 사람의 이름(표시용)을 적어 주세요.');
    var ea = validateBirthDate(o.a.birth_date); if (ea) add('a_birth_date', ea);
    if (o.a.birth_time_mode === 'known' && !isValidTime(o.a.birth_time)) add('a_birth_time', '출생 시각은 시:분 형식으로 넣어 주세요.');
    if (!o.b.name) add('b_name', '두 번째 사람의 이름(표시용)을 적어 주세요.');
    var eb = validateBirthDate(o.b.birth_date); if (eb) add('b_birth_date', eb);
    if (o.b.birth_time_mode === 'known' && !isValidTime(o.b.birth_time)) add('b_birth_time', '출생 시각은 시:분 형식으로 넣어 주세요.');
    if (!o.email) add('email', 'PDF를 받을 이메일을 적어 주세요.');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(o.email)) add('email', '이메일 형식을 확인해 주세요. 예: name@example.com');
    if (!o.depositor) add('depositor', '입금하실 분의 성함을 적어 주세요.');
    if (!o.agree) add('agree', '개인정보 처리 동의에 체크해 주세요.');
    return errs;
  }

  function buildOrderPayload(o) {
    return {
      product: 'COUPLE',
      name: o.a.name,
      email: o.email,
      depositor: o.depositor,
      question1: o.question,
      // 기존 v7 코드와 호환되는 대표(A) 필드
      gender: o.a.gender,
      calendar: 'solar',
      birth_date: o.a.birth_date,
      birth_time_mode: o.a.birth_time_mode,
      birth_time: o.a.birth_time,
      couple: o,
      hp: o.hp,
      meta: META
    };
  }

  function fmtTimeLabel(mode, time) {
    return mode === 'known' ? time : '시간 미상';
  }

  function renderDraftResult(o, payload) {
    var box = document.getElementById('order-result');
    if (!box) return;
    var q = o.question ? escapeHtml(o.question) : '없음';
    box.innerHTML =
      '<p class="or-flag">접수 연결 대기</p>' +
      '<h3>신청서 내용이 확인되었습니다</h3>' +
      '<p>접수 서버에 연결되지 않아 지금은 실제 접수가 완료되지 않았습니다. 잠시 후 다시 시도해 주세요.</p>' +
      '<ul class="or-list">' +
      '<li><b>A</b>' + escapeHtml(o.a.name) + ' · ' + escapeHtml(o.a.birth_date) + ' · ' + escapeHtml(fmtTimeLabel(o.a.birth_time_mode, o.a.birth_time)) + (o.a.gender ? ' · ' + escapeHtml(o.a.gender) : '') + '</li>' +
      '<li><b>B</b>' + escapeHtml(o.b.name) + ' · ' + escapeHtml(o.b.birth_date) + ' · ' + escapeHtml(fmtTimeLabel(o.b.birth_time_mode, o.b.birth_time)) + (o.b.gender ? ' · ' + escapeHtml(o.b.gender) : '') + '</li>' +
      '<li><b>이메일</b>' + escapeHtml(o.email) + '</li>' +
      '<li><b>입금자명</b>' + escapeHtml(o.depositor) + '</li>' +
      '<li><b>질문</b>' + q + '</li>' +
      '<li><b>금액</b>오픈 선착순 ' + CFG.price.toLocaleString('ko-KR') + '원 (정가 ' + CFG.regularPrice.toLocaleString('ko-KR') + '원)</li>' +
      '</ul>' +
      '<p class="mini-note">전송된 데이터 없음 · 이 화면은 브라우저 안에서만 만들어졌습니다.</p>';
    box.hidden = false;
    scrollToEl(box, 'start');
  }

  function renderPaidResult(res, o) {
    var box = document.getElementById('order-result');
    if (!box) return;
    var amount = typeof res.amount === 'number' ? res.amount : CFG.price;
    /* 2026-12-30: 입금 안내 금액이 "14900원"(콤마 없음)으로 찍혔다 — 다른 금액 표기(toLocaleString)와 맞춘다 */
    var amountText = Number(amount).toLocaleString('ko-KR');
    box.innerHTML =
      '<p class="or-flag" style="background:rgba(226,188,96,.12);border-color:rgba(226,188,96,.5);color:#f0d183">접수 완료 · 입금 대기</p>' +
      '<h3>신청이 접수되었습니다</h3>' +
      '<p>아래 계좌로 <b>' + escapeHtml(amountText) + '원</b>을 입금해 주세요. 입금자명은 신청서의 입금자명(' + escapeHtml(o.depositor) + ')과 같게 해 주세요.</p>' +
      '<div class="or-bank"><b>' + escapeHtml(CFG.bank.bankName) + ' ' + escapeHtml(CFG.bank.accountNumber) + '</b><br>예금주 ' + escapeHtml(CFG.bank.accountHolder) +
      '<br>접수번호 <b>' + escapeHtml(res.order_id || '') + '</b></div>' +
      '<p class="mini-note">입금이 확인되면 24시간 이내에 ' + escapeHtml(o.email) + '로 15쪽 PDF를 보내드립니다.</p>';
    box.hidden = false;
    scrollToEl(box, 'start');
  }

  function renderOrderFailure(msg) {
    var box = document.getElementById('order-result');
    if (!box) return;
    box.innerHTML =
      '<p class="or-flag">접수하지 못했습니다</p>' +
      '<h3>다시 확인해 주세요</h3>' +
      '<p>' + escapeHtml(msg || '잠시 후 다시 시도해 주세요.') + '</p>';
    box.hidden = false;
    scrollToEl(box, 'start');
  }

  function handleOrderSubmit(e) {
    if (e) e.preventDefault();
    if (state.submitting) return;
    clearOrderErrors();
    var o = collectOrder();

    // 허니팟 — 사람에게 보이지 않는 칸에 값이 있으면 조용히 끝낸다.
    if (o.hp) { return; }

    var errs = validateOrder(o);
    if (errs.length) {
      errs.forEach(function (it) { setOrderError(it.name, it.msg); });
      var sum = document.getElementById('order-summary');
      if (sum) {
        sum.textContent = '아직 ' + errs.length + '곳을 확인해야 합니다 — ' + errs[0].msg;
        sum.hidden = false;
      }
      var first = document.getElementById(errs[0].name) || document.querySelector('[data-error-for="' + errs[0].name + '"]');
      var firstInput = document.getElementById(errs[0].name);
      if (firstInput) focusEl(firstInput); else if (first) scrollToEl(first, 'center');
      jwTrack('validation_error', { extra: 'couple_order' });
      return;
    }

    var payload = buildOrderPayload(o);
    state.lastPayload = payload;

    // 연결 전 — 네트워크로 아무것도 보내지 않는다.
    if (!CFG.endpoint) {
      renderDraftResult(o, payload);
      return;
    }

    // GAS 웹앱은 script.google.com → script.googleusercontent.com 302 — 두 응답 모두 Access-Control-Allow-Origin: *.
    // text/plain 은 CORS preflight(OPTIONS) 없는 단순 요청 — 라이브 웹샵(app.js)·preview 와 같은 방식.
    var ctrl = (typeof AbortController === 'function') ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 25000);
    state.submitting = true;
    var btn = document.getElementById('order-submit');
    var oldText = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = '접수 중…'; }
    jwTrack('submit_order', { product: 'couple', value: JW_VALUE });
    function finish() {
      clearTimeout(timer);
      state.submitting = false;
      if (btn) { btn.disabled = false; btn.textContent = oldText; }
    }
    fetch(CFG.endpoint, {
      method: 'POST',
      mode: 'cors',
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      if (!res.ok) throw new Error('http-' + res.status);
      return res.text();
    }).then(function (text) {
      finish();
      var d = null;
      try { d = JSON.parse(text); } catch (err) { d = null; }
      if (d && d.ok) {
        jwTrack('submit_order_ok', { product: 'couple', value: JW_VALUE });
        jwTrack('inline_pay_view', { product: 'couple', value: JW_VALUE });
        renderPaidResult(d, o);
      } else {
        var e = d || {};
        var msg = e.message || ({
          couple_sold_out: '선착순 10쌍 14,900원 오픈 특가가 마감되었습니다. 곧 정가 19,900원으로 다시 열립니다.',
          flash_sold_out: '선착순 특가가 마감되었습니다.'
        }[e.error] || e.error || '접수하지 못했습니다. 잠시 후 다시 시도해 주세요.');
        jwTrack('submit_order_failed', { product: 'couple', extra: String(e.error || msg).slice(0, 60) });
        renderOrderFailure(msg);
      }
    }).catch(function () {
      finish();
      jwTrack('submit_order_failed', { product: 'couple', extra: 'network' });
      renderOrderFailure('전송에 실패했습니다. 네트워크 상태를 확인해 주세요.');
    });
  }

  /* ------------------------------------------------------------------ *
   *  6. 바인딩
   * ------------------------------------------------------------------ */
  function bindTimeUnknown(timeId, checkId) {
    var t = document.getElementById(timeId), c = document.getElementById(checkId);
    if (!t || !c) return;
    var sync = function () {
      if (c.checked) { t.value = ''; t.disabled = true; }
      else { t.disabled = false; }
    };
    c.addEventListener('change', sync);
    sync();
  }

  function bindQuestionCount() {
    var q = document.getElementById('question'), c = document.getElementById('question-count');
    if (!q || !c) return;
    var upd = function () { c.textContent = String(q.value.length); };
    q.addEventListener('input', upd);
    upd();
  }

  function init() {
    var ff = document.getElementById('couple-free-form');
    if (ff) ff.addEventListener('submit', handleFreeSubmit);
    var dl = document.getElementById('share-download');
    if (dl) dl.addEventListener('click', downloadShareCard);

    var of = document.getElementById('couple-order-form');
    if (of) of.addEventListener('submit', handleOrderSubmit);

    bindTimeUnknown('a_birth_time', 'a_time_unknown');
    bindTimeUnknown('b_birth_time', 'b_time_unknown');
    bindQuestionCount();

    // 입력을 고치면 그 칸의 오류를 지운다
    ORDER_FIELDS.forEach(function (n) {
      var el = document.getElementById(n);
      if (!el) return;
      var ev = (el.type === 'checkbox' || el.tagName === 'SELECT' || el.type === 'date' || el.type === 'time') ? 'change' : 'input';
      el.addEventListener(ev, function () { setOrderError(n, ''); });
    });
    ['free-a-date', 'free-b-date'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('change', function () { setFreeError(id === 'free-a-date' ? 'a_date' : 'b_date', ''); });
    });

    // 2026-12-30: 신청 섹션(#order)으로 가는 링크 클릭 = 상품 선택(select_product) 이벤트
    Array.prototype.forEach.call(document.querySelectorAll('a[href="#order"]'), function (a) {
      a.addEventListener('click', function () {
        jwTrack('select_product', { product: 'couple', value: JW_VALUE, extra: (a.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 60) });
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /* 공개 API — QA·재사용용 */
  window.JanwolCouple = {
    config: CFG,
    computeDayPillar: computeDayPillar,
    tenGod: tenGod,
    relationOf: relationOf,
    buildFreeSummary: buildFreeSummary,
    drawShareCard: drawShareCard,
    validateBirthDate: validateBirthDate,
    state: state
  };
})();
