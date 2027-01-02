/* ════════════════════════════════════════════════════════════════════════
   잔월 무료 맛보기 리뉴얼 결과 섹션 — window.JanwolRenewal (v1.1.0)
   ──────────────────────────────────────────────────────────────────────
   · 만세력 8글자 표(시·일·월·년) + 오행 밸런스 게이지 + 소름 3줄 급소 카드
     + 2027 가장 조심할 달(무료 공개) + 2027 핵심 달 블러 잠금 2카드
     + 1순위 CTA = 40쪽 종합 19,900원(정가 24,900원 · 2027-01-01 주력 승격) + 보조 2,900원 시그널 카드 + 상황에 맞게 더 깊이 보는 2가지 길(40쪽 종합·2,900, 2027-01-01 순서 역전 / A 숨김)
   · 카피 풀(0-janwol_preview_copy_pool.json)을 그대로 받아 일주/일간×신강약/십성 훅에 매핑
   · 의존성 없음(ES5). live 위젯(SAJU 위젯)의 profile 객체를 그대로 넘기면 됩니다.
   사용:
     JanwolRenewal.setPool(poolObjectOrUrl);
     JanwolRenewal.mount(document.getElementById('jw-rn-root'), profile, { locked: {...} });
   ════════════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  var VERSION = '1.1.0';
  var ELEMENTS = ['목', '화', '토', '금', '수'];
  var EL_HANJA = { '목': '木', '화': '火', '토': '土', '금': '金', '수': '水' };
  var EL_CLASS = { '목': 'jw-el-wood', '화': 'jw-el-fire', '토': 'jw-el-earth', '금': 'jw-el-metal', '수': 'jw-el-water' };
  var EL_KEYWORD = { '목': '시작·기획', '화': '표현·홍보', '토': '신뢰·중재', '금': '결단·정리', '수': '지혜·유연' };
  var STEM_EL = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수'];
  var BRANCH_EL = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수'];
  var STEMS_KO = '갑을병정무기경신임계';
  var BRANCHES_KO = '자축인묘진사오미신유술해';
  var SIPSIN_CAT = {
    '비견': '비겁', '겁재': '비겁', '식신': '식상', '상관': '식상',
    '정재': '재성', '편재': '재성', '정관': '관성', '편관': '관성',
    '정인': '인성', '편인': '인성'
  };
  var PILLAR_NAME = { hour: '시주', day: '일주', month: '월주', year: '년주' };
  var DEFAULT_ORDER = ['hour', 'day', 'month', 'year']; /* 브리프 지정 순서: 시·일·월·년. live 위젯 순서(년·월·일·시)로 바꾸려면 ['year','month','day','hour'] */
  var DEFAULT_LOCKED = {
    money: { month: '○○월', detail: '돈이 들어오는 경로와 새는 지출' },
    turn: { month: '○○월', detail: '시작할 일과 미룰 일의 전환점' }
  };
  var LOCK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2.5"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg>';

  /* ── 패키지 B (2026-12-31) — 주사 인장(도장) · 한글 챕터 · 12개월 달력 ──────
     · 인장은 외부 이미지 없이 인라인 SVG 하나(rect 2장 + 글자). data URI 아님. */
  function sealSvg(txt) {
    var s = String(txt == null ? '' : txt);
    if (s.length <= 1) {
      return '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">' +
        '<g fill="none" stroke="currentColor" stroke-width="2.4"><rect x="1.7" y="1.7" width="36.6" height="36.6" rx="2.4"></rect>' +
        '<rect x="5.7" y="5.7" width="28.6" height="28.6" rx="0.6" stroke-width="1"></rect></g>' +
        '<text x="20" y="21.3" text-anchor="middle" dominant-baseline="central" font-size="21" fill="currentColor">' + esc(s) + '</text></svg>';
    }
    return '<svg viewBox="0 0 40 62" aria-hidden="true" focusable="false">' +
      '<g fill="none" stroke="currentColor" stroke-width="2.4"><rect x="1.7" y="1.7" width="36.6" height="58.6" rx="2.4"></rect>' +
      '<rect x="5.5" y="5.5" width="29" height="51" rx="0.6" stroke-width="1"></rect></g>' +
      '<text x="20" y="19" text-anchor="middle" dominant-baseline="central" font-size="17" fill="currentColor">' + esc(s.charAt(0)) + '</text>' +
      '<text x="20" y="42" text-anchor="middle" dominant-baseline="central" font-size="17" fill="currentColor">' + esc(s.charAt(1)) + '</text></svg>';
  }
  function sealHtml(txt, cls) {
    return '<span class="jw-seal' + (cls ? ' ' + cls : '') + '" aria-hidden="true">' + sealSvg(txt) + '</span>';
  }
  var CHAPTERS = {
    1: { no: '一', name: '주의할 달' },
    2: { no: '二', name: '기질' },
    3: { no: '三', name: '2027 풀이' },
    4: { no: '四', name: '깊이 보기' }
  };
  function chHead(n) {
    var c = CHAPTERS[n];
    if (!c) return '';
    return '<header class="jw-ch"><span class="jw-ch__no">' + c.no + '</span><span class="jw-ch__dot" aria-hidden="true">·</span><span class="jw-ch__name">' + esc(c.name) + '</span></header>';
  }

  var state = { pool: null };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function has(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }

  /* ── 핵심 문맥 강조 (2026-12-31 모바일 폴리시) ────────────────────────────
     · 01 기질 급소 · 02 돈 새는 패턴: 결론 어구(마지막 2~3 어절)를 딥 브론즈로 굵게.
       카피 풀 90개 유형 어디서나 조사·의존어 조각이 앞에 남지 않게 어절 경계를 다듬는다.
     · 03 2027 주의점: 충·해·파·형, 체면 지출·지인 부탁·과로·구설 등 경고 키워드 1~2곳을 딥 테라코타로.
     · 처음 보는 문구·유형이 와도 강조를 건너뛰고 원문을 그대로(esc) 돌려 안전하게 통과한다. */
  var HL_BOUND = /^(한|반|걸|건|줄|도|티|티를|번에|박자|두는|내는|쓰는|않는|않아|않고|없는|없이|한테|에게|보다|처럼|만큼|때|앞|뒤|쪽|것|수|만|더|안|못|다|쓸|내|제|그|이|저|매|첫|전|후|중|밖|탓|척|듯|양|편|띌)$/;
  var HL_CAUTION_RULES = [
    /[가-힣]{0,2}(?:해|파|충|형)\((?:害|破|沖|刑)\)/g,
    /(체면 지출|체면 유지비|지인 부탁|지인 돈거래|지인에게|금전 거래|돈 거래|과시 지출|충동 구매|충동구매|충동 베팅|과시|의리 부탁|의리 지출|보증|대출|동업|투자|베팅|도박|결제 버튼|공동 지출|공동 비용|공동 수익|지출이 늡니다|지출이 늡|돈이 샙니다|새는 돈|지출도 함께 커져|쓸데없는 선심|모임·체면|과한 지출|지출을 방치|지출은 비상금|쏘아대는 지출|승부 지출|체면을 쓰지|돈과 체면|체면과 돈을 함께 잃|체면을 지키느라|통장이 빕니다|구멍이 됩니다|몫을 놓칩니다|계획 없이 돈을 씁니다|흐르는 대로 쓰다가|지갑을 닫아야|지출 전에|내 살림이 먼저 비어|돈을 놓칩니다)/g,
    /(과로|번아웃|체력이 못 받쳐|몸이 먼저 지치|몸과 신뢰를 함께 잃습니다|몸을 혹사|잠·식사|소화기와 수면|감기·불면·과로|몸이 먼저 신호|몸과 마음을 더 혹사|몸과 결정 모두|피로가 커지고|체력이 먼저 지치)/g,
    /(말조심|구설|실언|뒷말|정이 상|서운하게|각을 세우|아는 척하는 말|오해를 사|오해가 생길|관계를 스스로 좁힙니다|말로 남을 흔들어|상처 받|상처받|상처를|상처 주|상처가|말이 사고를 치고|말이 앞서고|말재주가 앞서|말솜씨가 나서지만|말이 과해지면|말이 길어지고|신뢰를 잃기 쉽|말이 상하고|부딪히고|독단|평판을 한 번에 깎아먹|말을 아끼느라|남의 일에 실어|말로만 넘기면)/g,
    /(과열된 승부|부채로 돌아|고집이 더 세지|매달리면|결정을 미루다|결정을 미루고|기한을 정해|부탁을 다 들어주다|부탁은 반만|손을 벌리는|손 벌리는|문서로 정해|선을 그어야|윗사람·제도|남의 말에 흔들려)/g
  ];

  /* 마지막 결론 어구(어절 경계 기준). 실패하면 null → 강조 없이 원문 유지 */
  function hlTailPhrase(text, maxLen) {
    var body = String(text || '').replace(/[.!?]+$/, '');
    var parts = body.split(/, |— |: /);
    var clause = parts[parts.length - 1];
    var words = clause.split(' ').filter(Boolean);
    if (words.length < 2) words = body.split(' ').filter(Boolean);
    if (words.length < 2) return null;
    var start = words.length - 1;
    for (var i = words.length - 1; i >= 0; i--) {
      var cand = words.slice(i).join(' ');
      if (cand.length <= maxLen) start = i; else break;
    }
    var guard = 0;
    while (start > 0 && guard++ < 4) {
      var w0 = words[start];
      if (HL_BOUND.test(w0)) start--; else break;
    }
    var phrase = words.slice(start).join(' ');
    if (/['"‘’“”]/.test(phrase)) return null; /* 따옴표 조각으로 잘리면 건너뛴다 */
    return phrase;
  }

  function hlPickSpans(text, rules, max) {
    var picked = [];
    for (var r = 0; r < rules.length && picked.length < max; r++) {
      var re = rules[r]; re.lastIndex = 0; var m;
      while ((m = re.exec(text)) && picked.length < max) {
        var s = m.index, e = m.index + m[0].length;
        var ok = m[0].trim().length >= 2;
        for (var i = 0; i < picked.length && ok; i++) if (s < picked[i].e && e > picked[i].s) ok = false;
        if (ok) picked.push({ s: s, e: e });
        if (m[0].length === 0) re.lastIndex++;
      }
    }
    return picked.sort(function (a, b) { return a.s - b.s; });
  }

  function hlWrap(text, spans, cls) {
    if (!spans || !spans.length) return esc(text);
    var out = '', last = 0;
    spans.forEach(function (sp) {
      var frag = text.slice(sp.s, sp.e);
      var w = (frag.length <= 12 || /[([]/.test(frag)) ? ' jw-nw' : ''; /* 짧은 강조어·괄호어는 줄가운데서 쪼개지 않는다 */
      out += esc(text.slice(last, sp.s)) + '<strong class="' + cls + w + '">' + esc(frag) + '</strong>';
      last = sp.e;
    });
    return out + esc(text.slice(last));
  }

  function hlSpan(text, phrase, cls) {
    var s = String(text || '').indexOf(phrase);
    if (s < 0) return esc(text);
    return hlWrap(text, [{ s: s, e: s + phrase.length }], cls);
  }

  /* 급소 3줄 본문 — kind: persona | money | caution */
  function hlGist(text, kind) {
    var t = String(text || '');
    if (!t) return '';
    if (kind === 'caution') {
      var sp = hlPickSpans(t, HL_CAUTION_RULES, 2);
      if (sp.length) return hlWrap(t, sp, 'jw-hl jw-hl--warn');
      var tail = hlTailPhrase(t, 12);
      return tail ? hlSpan(t, tail, 'jw-hl jw-hl--warn') : esc(t);
    }
    var p = hlTailPhrase(t, 12);
    return p ? hlSpan(t, p, 'jw-hl') : esc(t);
  }

  /* 주의점 · 조심할 달 안내 문구 속 경고 어구 */
  function hlCautionInline(text) {
    var t = String(text || '');
    if (!t) return '';
    return hlWrap(t, hlPickSpans(t, HL_CAUTION_RULES, 2), 'jw-hl jw-hl--warn');
  }

  /* '소개·추천이' · '육합(六合)이'처럼 가운데점·괄호로 이어진 낱말은 줄가운데서 쪼개지지 않게 묶는다 */
  function escNw(text) {
    return esc(text).replace(/[가-힣A-Za-z0-9]+(?:(?:·[가-힣A-Za-z0-9]+)+|\([^)]+\)[가-힣]+)/g, function (m) {
      return '<span class="jw-nw">' + m + '</span>';
    });
  }

  /* ── 카피 풀 주입 ─────────────────────────────────────────────── */
  function setPool(p) {
    if (typeof p === 'string') {
      if (typeof fetch !== 'function') return Promise.reject(new Error('fetch unavailable'));
      return fetch(p, { cache: 'force-cache' }).then(function (r) { return r.json(); }).then(function (j) { state.pool = j; return j; });
    }
    state.pool = p;
    return Promise.resolve(p);
  }
  function getPool(opts) {
    if (opts && opts.pool) return opts.pool;
    if (state.pool) return state.pool;
    if (global && global.JANWOL_COPY_POOL) return global.JANWOL_COPY_POOL;
    return null;
  }

  /* ── 프로필 정규화 (live 위젯 profile 그대로 호환) ─────────────── */
  function view(profile) {
    var p = profile || {};
    var saju = p.saju || p;
    var ilju = saju.ilju || {};
    var pillars = saju.pillars || p.pillars || {};
    var sipsin = saju.sipsin || p.sipsin || {};
    var counts = p.elementCounts || saju.elementCounts || p.counts || {};
    var tg = p.targetGanji || { label: '정미', hanja: '丁未' };
    var norm = {};
    ELEMENTS.forEach(function (el) { norm[el] = Math.max(0, Number(counts[el]) || 0); });
    return {
      name: (p.name || '').trim() || '당신',
      solarText: p.solarText || '',
      timeText: p.timeText || '',
      lunarText: p.lunarText || '',
      gender: p.gender || '',
      year: p.targetYear || tg.year || 2027,
      targetGanji: tg,
      target: p.target || null,
      saju: saju,
      ilju: ilju,
      pillars: pillars,
      sipsin: sipsin,
      counts: norm,
      strength: saju.strength || '',
      zodiac: saju.zodiac || {}
    };
  }

  function pillarParts(pillar) {
    if (!pillar) return null;
    var ko = String(pillar.label || '');
    var hj = String(pillar.hanja || '');
    var stemKo = ko.charAt(0), branchKo = ko.charAt(1);
    var stemHj = hj.charAt(0), branchHj = hj.charAt(1);
    var stemEl = (typeof pillar.stemIdx === 'number' && STEM_EL[pillar.stemIdx]) ? STEM_EL[pillar.stemIdx]
      : (pillar.stemElement || STEM_EL[STEMS_KO.indexOf(stemKo)] || '');
    var branchEl = (typeof pillar.branchIdx === 'number' && BRANCH_EL[pillar.branchIdx]) ? BRANCH_EL[pillar.branchIdx]
      : (pillar.branchElement || BRANCH_EL[BRANCHES_KO.indexOf(branchKo)] || '');
    return { stemKo: stemKo, branchKo: branchKo, stemHj: stemHj, branchHj: branchHj, stemEl: stemEl, branchEl: branchEl };
  }

  /* ── 십성 편중 판정 (live 위젯 구조: 비견~편인 문자열 7자리) ──── */
  function sipsinFocus(sipsin) {
    if (!sipsin) return null;
    var c = { '비겁': 0, '식상': 0, '재성': 0, '관성': 0, '인성': 0 };
    var total = 0;
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var s = sipsin[k];
      if (!s) return;
      if (k !== 'day' && s.stem && SIPSIN_CAT[s.stem]) { c[SIPSIN_CAT[s.stem]]++; total++; }
      if (s.branch && SIPSIN_CAT[s.branch]) { c[SIPSIN_CAT[s.branch]]++; total++; }
    });
    if (!total) return null;
    var cats = Object.keys(c);
    var max = 0, zero = [];
    cats.forEach(function (k) { if (c[k] > max) max = c[k]; });
    cats.forEach(function (k) { if (c[k] === 0) zero.push(k); });
    if (max >= 4) {
      for (var i = 0; i < cats.length; i++) if (c[cats[i]] === max) return { key: cats[i] + '_과다', cat: cats[i], state: '과다', counts: c };
    }
    if (zero.length) return { key: zero[0] + '_부족', cat: zero[0], state: '부족', counts: c };
    return { key: null, counts: c };
  }

  /* ── 카피 풀 매핑 ─────────────────────────────────────────────── */
  function lookup(profile, opts) {
    var v = view(profile);
    var pool = getPool(opts);
    var out = { source: null, key: null, entry: null, hookKey: null, hook: null, focus: null, iljuKey: null, dmKey: null };
    out.focus = sipsinFocus(v.sipsin);
    if (!pool) return out;

    var iljuKey = v.ilju && v.ilju.key ? String(v.ilju.key) : '';
    var hanja = v.ilju && v.ilju.hanja ? String(v.ilju.hanja) : '';
    var byHanja = (pool.index && pool.index.by_hanja) || {};
    if (!has(pool.ilju || {}, iljuKey) && has(byHanja, hanja)) iljuKey = byHanja[hanja];
    out.iljuKey = (has(pool.ilju || {}, iljuKey)) ? iljuKey : null;

    var stem = (v.ilju && v.ilju.stem) || '';
    if (!stem && iljuKey) stem = iljuKey.charAt(0);
    out.dmKey = (stem && v.strength) ? (stem + '_' + v.strength) : null;

    if (out.iljuKey) {
      out.source = 'ilju'; out.key = out.iljuKey; out.entry = pool.ilju[out.iljuKey];
    } else if (out.dmKey && has(pool.day_master_strength || {}, out.dmKey)) {
      out.source = 'day_master_strength'; out.key = out.dmKey; out.entry = pool.day_master_strength[out.dmKey];
    }
    if (out.focus && out.focus.key && has(pool.sipsin_hook || {}, out.focus.key)) {
      out.hookKey = out.focus.key; out.hook = pool.sipsin_hook[out.hookKey];
    }
    return out;
  }

  /* ── 오행 비율(정수 % 합 100) ─────────────────────────────────── */
  function pctParts(counts) {
    var total = 0;
    ELEMENTS.forEach(function (el) { total += counts[el] || 0; });
    var out = {}, fracs = [], used = 0;
    if (!total) { ELEMENTS.forEach(function (el) { out[el] = 0; }); return { total: 0, pct: out }; }
    ELEMENTS.forEach(function (el) {
      var raw = (counts[el] || 0) / total * 100;
      out[el] = Math.floor(raw);
      used += out[el];
      fracs.push({ el: el, frac: raw - Math.floor(raw) });
    });
    fracs.sort(function (a, b) { return b.frac - a.frac; });
    var left = 100 - used;
    for (var i = 0; i < fracs.length && left > 0; i++) { out[fracs[i].el] += 1; left--; }
    return { total: total, pct: out };
  }

  /* ── 오행 성향 유형 (2026-12-28) ────────────────────────────────────
     실제 calcSaju 분포(일간 오행 + 그 기운의 비중 · 가장 센/비어 있는 오행)에서
     결정론적으로 뽑는 1줄 성향 유형. 고정 예시값·랜덤 없음.
       · strong = 일간 오행이 45% 이상(과다) / soft = 일간 오행이 자기 글자 1개뿐(옅음) / base = 그 외
       · 뉘앙스 1개 = 비어 있는 오행(0개) 우선, 없으면 가장 센 오행, 고루 퍼지면 균형 문구 */
  var OHANG_TYPE = {
    '목': {
      strong: '뜻을 세우면 밀고 나가는 목(木) 설계자형',
      base: '조용히 판을 읽는 목(木) 설계자형',
      soft: '바람 따라 유연하게 크는 목(木) 설계자형'
    },
    '화': {
      strong: '결단 빠르고 실행 강한 화(火) 추진형',
      base: '분위기를 밝히는 화(火) 추진형',
      soft: '은은하게 오래 타는 화(火) 추진형'
    },
    '토': {
      strong: '현실 감각·축적 강한 토(土) 기반형',
      base: '중간을 잡아 주는 토(土) 기반형',
      soft: '발 딛을 곳을 찾는 토(土) 기반형'
    },
    '금': {
      strong: '기준 명확하고 직선적인 금(金) 결단형',
      base: '정리와 마무리가 깔끔한 금(金) 결단형',
      soft: '부드럽게 다듬는 금(金) 결단형'
    },
    '수': {
      strong: '흐름을 유연하게 타는 수(水) 전략가형',
      base: '깊이 읽고 조용히 움직이는 수(水) 전략가형',
      soft: '샘처럼 맑게 스며드는 수(水) 전략가형'
    }
  };

  function ohangType(v) {
    var c = (v && v.counts) || {};
    var stem = (v && v.ilju && v.ilju.stem) || '';
    var dmEl = (v && v.ilju && v.ilju.stemElement) || STEM_EL[STEMS_KO.indexOf(stem)] || '';
    if (!OHANG_TYPE[dmEl]) return null;
    var total = 0;
    ELEMENTS.forEach(function (el) { total += Number(c[el]) || 0; });
    if (!total) return null;
    var pp = pctParts(c).pct;
    var dmCount = Number(c[dmEl]) || 0;
    var dmPct = pp[dmEl] || 0;
    var variant = 'base';
    if (dmPct >= 45) variant = 'strong';
    else if (dmCount <= 1) variant = 'soft';
    var max = 0, min = 99;
    ELEMENTS.forEach(function (el) {
      var n = Number(c[el]) || 0;
      if (n > max) max = n;
      if (n < min) min = n;
    });
    var top = ELEMENTS.filter(function (el) { return (Number(c[el]) || 0) === max; });
    var zeros = ELEMENTS.filter(function (el) { return (Number(c[el]) || 0) === 0; });
    var nuance;
    if (zeros.length) {
      nuance = zeros.map(function (el) { return el + '(' + EL_HANJA[el] + ')'; }).join('·') + ' 기운이 비어 있어요';
    } else if (max === min) {
      nuance = '다섯 기운이 고루 퍼져 있어요';
    } else {
      nuance = top.map(function (el) { return el + '(' + EL_HANJA[el] + ')'; }).join('·') + ' 기운이 ' + max + '개로 가장 세요';
    }
    return {
      element: dmEl,
      hanja: EL_HANJA[dmEl] || '',
      variant: variant,
      key: dmEl + '_' + variant,
      title: OHANG_TYPE[dmEl][variant],
      nuance: nuance
    };
  }

  function ohangHtml(v) {
    var ot = ohangType(v);
    if (!ot) return '';
    return '' +
      '<section class="jw-rn-ohang jw-sec" id="jw-rn-ohang" data-chapter="2" data-ohang="' + esc(ot.element) + '" data-ohang-variant="' + esc(ot.variant) + '" aria-label="오행 성향 유형">' +
        chHead(2) +
        '<p class="jw-rn-ohang__label">오행 성향 유형</p>' +
        '<strong class="jw-rn-ohang__type">' + esc(ot.title) + '</strong>' +
        '<span class="jw-rn-ohang__note">' + esc(ot.nuance) + '</span>' +
      '</section>';
  }

  /* ── ① 8글자 만세력 표 ───────────────────────────────────────── */
  function charHtml(hanja, ko, el) {
    return '' +
      '<span class="jw-rn-char ' + (EL_CLASS[el] || '') + '">' +
        '<span class="jw-rn-char__hanja">' + esc(hanja) + '</span>' +
        '<span class="jw-rn-char__ko">' + esc(ko) + '</span>' +
        '<span class="jw-rn-char__el">' + esc(el) + '<em>' + (EL_HANJA[el] || '') + '</em></span>' +
      '</span>';
  }

  function pillarsHtml(v, order) {
    var html = '<div class="jw-rn-pillars" role="table" aria-label="사주 여덟 글자 만세력 표">';
    order.forEach(function (k) {
      var p = v.pillars[k];
      var parts = pillarParts(p);
      var sp = (v.sipsin && v.sipsin[k]) || {};
      var isDay = k === 'day';
      var unknown = !parts || !parts.stemHj;
      html += '<div class="jw-rn-pillar' + (isDay ? ' jw-rn-pillar--day' : '') + (unknown ? ' jw-rn-pillar--unknown' : '') + '" role="cell" data-pillar="' + k + '">' +
        '<span class="jw-rn-pillar__kind">' + PILLAR_NAME[k] + (isDay && !unknown ? '<span class="jw-rn-pillar__me">나</span>' : '') + '</span>';
      if (unknown) {
        html += '<span class="jw-rn-char__hanja" style="color:var(--jw-rn-text-dim)">?</span>' +
          '<span class="jw-rn-pillar__unknown-ko">모름</span>';
      } else {
        html += charHtml(parts.stemHj, parts.stemKo, parts.stemEl) +
          '<span class="jw-rn-pillar__sipsin">' + esc(sp.stem || '') + '</span>' +
          '<span class="jw-rn-pillar__divider" aria-hidden="true"></span>' +
          charHtml(parts.branchHj, parts.branchKo, parts.branchEl) +
          '<span class="jw-rn-pillar__sipsin jw-rn-pillar__sipsin--jiji">' + esc(sp.branch || '') + '</span>';
      }
      html += '</div>';
    });
    html += '</div>';

    var ilju = v.ilju || {};
    var stemEl = ilju.stemElement || (ilju.stem ? STEM_EL[STEMS_KO.indexOf(ilju.stem)] : '');
    var bits = [];
    if (v.zodiac && v.zodiac.name) bits.push(esc(v.zodiac.name));
    if (ilju.stem) bits.push('일간 <b>' + esc(ilju.stem) + (stemEl ? ' ' + esc(EL_HANJA[stemEl]) : '') + '</b>');
    if (v.strength) bits.push('<b>' + esc(v.strength) + '</b>');

    return '' +
      '<section class="jw-rn-card jw-sec" id="jw-rn-pillars" data-chapter="3" aria-labelledby="jw-rn-pillars-title">' +
        chHead(3) +
        '<h3 class="jw-rn-title" id="jw-rn-pillars-title">여덟 글자 만세력 표</h3>' +
        '<p class="jw-rn-kicker">시주 · 일주 · 월주 · 년주</p>' +
        html +
        '<p class="jw-rn-pillars__meta">' + bits.join(' · ') +
          ((v.saju && v.saju.dayShifted) ? ' · 23시 이후 출생이라 일주를 다음 날로 계산' : '') + '</p>' +
        '<ul class="jw-rn-pillars__legend" aria-label="오행 색 안내">' +
          ELEMENTS.map(function (el) { return '<li class="' + EL_CLASS[el] + '"><i></i>' + el + ' ' + EL_HANJA[el] + '</li>'; }).join('') +
        '</ul>' +
      '</section>';
  }

  /* ── ② 오행 밸런스 게이지 ─────────────────────────────────────── */
  function balanceHtml(v) {
    var counts = v.counts;
    var pp = pctParts(counts);
    var total = pp.total;
    var max = 0, min = 99;
    ELEMENTS.forEach(function (el) { var c = counts[el]; if (c > max) max = c; if (c < min) min = c; });
    var top = ELEMENTS.filter(function (el) { return counts[el] === max && max > 0; });
    var zeros = ELEMENTS.filter(function (el) { return counts[el] === 0; });

    var stack = '<div class="jw-rn-stack" role="img" aria-label="' +
      ELEMENTS.map(function (el) { return el + ' ' + pp.pct[el] + '%'; }).join(', ') + '">' +
      ELEMENTS.map(function (el) {
        if (counts[el] === 0) return '';
        return '<span class="' + EL_CLASS[el] + '" style="width:' + pp.pct[el] + '%"></span>';
      }).join('') + '</div>' +
      '<div class="jw-rn-stack__scale" aria-hidden="true"><span>0%</span><span>여덟 글자 100%</span><span>100%</span></div>';

    var rows = ELEMENTS.map(function (el, ri) {
      var c = counts[el], pct = pp.pct[el];
      var zero = c === 0;
      var cls = 'jw-rn-row ' + EL_CLASS[el] + (zero ? ' is-zero' : '') + (top.indexOf(el) >= 0 && max > min ? ' is-top' : '');
      return '<div class="' + cls + '" data-element="' + el + '" style="--i:' + ri + '">' +
        '<span class="jw-rn-row__name">' + el + '<em>' + EL_HANJA[el] + '</em>' +
          (top.indexOf(el) >= 0 && max > min ? '<i class="jw-rn-row__tag">최다</i>' : '') + '</span>' +
        '<span class="jw-rn-track" role="presentation">' +
          (zero
            ? '<i class="jw-rn-row__stamp" aria-hidden="true">' + sealSvg('缺') + '</i>'
            : '<span class="jw-rn-fill" style="--pct:' + (pct / 100) + '"></span>') +
        '</span>' +
        '<span class="jw-rn-row__val"><b data-count="' + c + '">' + c + '</b>개<em data-count="' + pct + '" data-suffix="%">' + pct + '%</em></span>' +
      '</div>';
    }).join('');

    var note;
    if (!total) {
      note = '여덟 글자 정보가 아직 없어 밸런스를 계산하지 못했습니다.';
    } else {
      var parts = [];
      if (zeros.length) {
        parts.push('<b>' + zeros.join('·') + '</b> 기운이 0개로 비어 있습니다 — ' +
          zeros.map(function (el) { return EL_KEYWORD[el]; }).join(', ') + ' 쪽을 의식적으로 채우면 판이 편해집니다.');
      }
      if (max / total >= 0.45 && top.length) {
        parts.push('<b>' + top.join('\u2060·') + '</b> 기세가 ' + pp.pct[top[0]] + '%\u2060로 가장 세니 ' +
          top.map(function (el) { return EL_KEYWORD[el]; }).join(', ') + ' 쪽으로 힘이 쏠리지 않게 속도를 조절하세요.');
      }
      if (!parts.length) {
        parts.push('다섯 기운이 ' + ELEMENTS.map(function (el) { return el + ' ' + counts[el] + '개'; }).join(' · ') +
          '로 고루 퍼져 있어, 한쪽으로 치우치기보다 균형을 지키는 편이 유리합니다.');
      }
      note = parts.join(' ');
    }

    return '' +
      '<section class="jw-rn-card jw-rn-balance jw-sec" id="jw-rn-balance" data-chapter="3" aria-labelledby="jw-rn-balance-title">' +
        '<div class="jw-rn-balance__head">' +
          '<h3 id="jw-rn-balance-title">오행 밸런스 게이지 <span>여덟 글자 기준</span></h3>' +
          '<span class="jw-rn-balance__total">총 <b>' + total + '</b>글자</span>' +
        '</div>' +
        stack +
        '<div class="jw-rn-rows">' + rows + '</div>' +
        '<p class="jw-rn-balance__note">' + note + '</p>' +
      '</section>';
  }

  /* ── ③ 소름 3줄 급소 카드 (패키지 B: 종이 한지 카드 + 근거 아코디언) ── */
  function gistWhy(v, lk) {
    /* 근거 3칸 — 이미 계산된 일주·십성·오행·조심할 달 값만 사실대로 적는다(새 추정 없음) */
    var e = (lk && lk.entry) || {};
    var ilju = v.ilju || {};
    var st = [];
    if (lk && lk.source === 'ilju') st.push('일주 ' + esc((ilju.hanja ? ilju.hanja + ' ' : '') + (ilju.key || lk.key || '')));
    else if (e.stem) st.push('일간 ' + esc(e.stem + (e.stem_hanja ? ' ' + e.stem_hanja : '')));
    if (v.strength) st.push(esc(v.strength));
    if (lk && lk.hook) st.push('십성 보정 ' + esc(lk.hook.label));
    var s1 = esc('기질 문장은 ' + (st.length ? st.join(' · ') : '일주 풀이') + '에서 나왔습니다.');

    var cnt = v.counts || {};
    var zeros = ELEMENTS.filter(function (el) { return (Number(cnt[el]) || 0) === 0; });
    var mx = 0;
    ELEMENTS.forEach(function (el) { if ((Number(cnt[el]) || 0) > mx) mx = Number(cnt[el]) || 0; });
    var tops = ELEMENTS.filter(function (el) { return (Number(cnt[el]) || 0) === mx && mx > 0; });
    var dist = ELEMENTS.map(function (el) { return el + ' ' + (Number(cnt[el]) || 0) + '개'; }).join(' · ');
    var s2 = '여덟 글자 오행 분포는 ' + esc(dist) + '.';
    if (zeros.length) s2 += ' ' + esc(zeros.join('·')) + ' 기운이 0개로 비어 있습니다.';
    else if (tops.length) s2 += ' ' + esc(tops.join('·')) + ' 기운이 ' + mx + '개로 가장 많습니다.';

    var t = v.target || {};
    var c = t.caution;
    var yr = v.year;
    var gl = (v.targetGanji && v.targetGanji.label) || '정미';
    var s3;
    if (c) {
      var w = (c.careWhy && c.careWhy[0] && c.careWhy[0].text) || c.headline || '';
      s3 = esc(yr + ' ' + gl + '년 기준 가장 조심할 달은 ' + (c.startMonth || '') + '월' +
        (c.label ? ' (' + c.label + '월 · ' + (c.startText || '') + '~' + (c.endText || '') + ')' : '') + '.') +
        (w ? ' ' + esc(String(w)) + '.' : '');
    } else {
      s3 = esc(yr + ' ' + gl + '년에는 사주와 크게 부딪히는 달이 없습니다.');
    }
    return [s1, s2, s3];
  }

  function gistWhyBlock(why, i, id) {
    return '<button type="button" class="jw-rn-gist__why" aria-expanded="false" aria-controls="' + id + '" data-jw-why="' + id + '">왜? <span>근거</span></button>' +
      '<div class="jw-rn-gist__whybody" id="' + id + '" hidden><p>' + why[i] + '</p></div>';
  }

  function gistHtml(v, lk) {
    if (!lk.entry) {
      return '<article class="jw-rn-card jw-rn-gist jw-sec" id="jw-rn-gist" data-chapter="2">' +
        '<div class="jw-rn-gist__body">' +
        chHead(2) +
        '<h3 class="jw-rn-title">급소 3줄을 찾지 못했습니다</h3>' +
        '<p class="jw-rn-sub">카피 풀(ilju · day_master_strength)에 이 사주의 키가 없습니다. 키: ' +
          esc(lk.iljuKey || lk.dmKey || '없음') + '</p></div></article>';
    }
    var e = lk.entry;
    var hanja = v.ilju.hanja || '';
    var keyName = lk.source === 'ilju' ? (v.ilju.key || lk.key) : (lk.key || '');
    var subBits = [];
    if (lk.source === 'ilju') subBits.push('일주 <b>' + esc(hanja ? hanja : keyName) + ' ' + esc(keyName) + '</b>');
    else subBits.push('일간 <b>' + esc((e.stem || '') + (e.stem_hanja ? ' ' + e.stem_hanja : '')) + '</b>');
    if (v.strength) subBits.push(esc(v.strength));
    if (lk.hook) subBits.push('십성 보정 <b>' + esc(lk.hook.label) + '</b>');

    var hookHtml = lk.hook
      ? '<p class="jw-rn-gist__hook"><span>＋</span><b>' + esc(lk.hook.label) + ' 보정 한 줄</b>' + hlGist(lk.hook.money_pattern, 'money') + '</p>'
      : '';
    var whys = gistWhy(v, lk);

    return '' +
      '<article class="jw-rn-card jw-rn-gist jw-sec" id="jw-rn-gist" data-chapter="2" aria-labelledby="jw-rn-gist-title">' +
        '<div class="jw-rn-gist__body">' +
        '<p class="jw-rn-kicker">급소 3줄 · 성격과 돈</p>' +
        '<h3 class="jw-rn-title" id="jw-rn-gist-title">' + (v.name === '당신' ? '당신' : esc(v.name) + ' 님') + '의 급소 3줄</h3>' +
        '<p class="jw-rn-sub">' + subBits.join(' · ') + '</p>' +
        '<ol class="jw-rn-gist__list">' +
          '<li class="jw-rn-gist__item" data-gist="1">' +
            '<span class="jw-rn-gist__no" aria-hidden="true">01</span>' +
            '<div class="jw-rn-gist__col"><span class="jw-rn-gist__label">타고난 기질 급소</span>' +
            '<p class="jw-rn-gist__text">' + hlGist(e.personality_weakness, 'persona') + '</p>' + gistWhyBlock(whys, 0, 'jw-gist-why-0') + '</div>' +
          '</li>' +
          '<li class="jw-rn-gist__item" data-gist="2">' +
            '<span class="jw-rn-gist__no" aria-hidden="true">02</span>' +
            '<div class="jw-rn-gist__col"><span class="jw-rn-gist__label">돈 새는 패턴</span>' +
            '<p class="jw-rn-gist__text">' + hlGist(e.money_pattern, 'money') + '</p>' + gistWhyBlock(whys, 1, 'jw-gist-why-1') + '</div>' +
          '</li>' +
          '<li class="jw-rn-gist__item jw-rn-gist__item--caution" data-gist="3">' +
            '<span class="jw-rn-gist__no" aria-hidden="true">03</span>' +
            '<div class="jw-rn-gist__col"><span class="jw-rn-gist__label">' + esc(v.year) + ' ' + esc((v.targetGanji && v.targetGanji.label) || '정미') + '년 주의점</span>' +
            '<p class="jw-rn-gist__text">' + hlGist(e.year_2027_caution, 'caution') + '</p>' + gistWhyBlock(whys, 2, 'jw-gist-why-2') + '</div>' +
          '</li>' +
        '</ol>' +
        hookHtml +
        '<p class="jw-rn-gist__src">매칭 키 · ' + esc(lk.source) + '.' + esc(lk.key) + (lk.hookKey ? ' + sipsin_hook.' + esc(lk.hookKey) : '') + '</p>' +
        '</div>' +
      '</article>';
  }

  /* ── ④ 잠긴 3가지 — 무료 위젯이 실제로 계산한 '치고 나갈 달'·'두 번째 조심할 달'·'피할 행동 3줄'
     2026-12-24: 상품 C(2027 타이밍 시그널 카드, A4 2쪽 PDF)에 실제로 들어가는 항목만으로
     다시 짰다. 예전 '○○월' 자리표시자 대신 실제 계산값을 blur 뒤에 두고, 앞에는 관계 종류만
     문장으로 보여 준다(달·간지는 blur 밖으로 새지 않는다). */
  var REL_LABEL = { chung: '충(沖)', hyung: '형(刑)', pa: '파(破)', hae: '해(害)', liuhe: '육합(六合)', banhe: '반합(半合)', fanghe: '방합(方合)' };
  var REL_MEAN_KO = {
    chung: '정면으로 부딪히는 달 — 자리·관계·기준이 바뀌는 일이 겹치기 쉽습니다',
    hyung: '미뤄 둔 매듭이 드러나는 달 — 손대지 않은 일을 정리하게 됩니다',
    pa: '조건이 어긋나기 쉬운 달 — 약속과 돈은 말보다 글로 남기세요',
    hae: '은근히 기운을 나눠 쓰는 달 — 사람 사이 거리를 조절하세요',
    liuhe: '사람을 통해 문이 열리는 달 — 소개·추천이 실제 일이 됩니다',
    banhe: '함께할 때 힘이 붙는 달 — 혼자보다 같이 움직이세요',
    fanghe: '같은 계절 기운을 함께 쓰는 달 — 자기 속도를 지키면 편합니다'
  };

  function monthRangeText(mo) {
    if (!mo) return '';
    var s = mo.startText || '', e = mo.endText || '';
    return (s && e) ? (s + ' ~ ' + e) : '';
  }

  /* 위젯이 계산한 달(go / second)을 잠금 카드용 두 줄로 — 실제 값은 blur 안에만 둔다 */
  function blurMonth(mo, yr) {
    if (!mo) return { big: '○○월', sub: '' };
    var big = mo.startMonth ? (mo.startMonth + '월') : (mo.labelText || '○○월');
    var yearNote = '';
    if (mo.labelText && String(mo.labelText).indexOf(String(yr)) !== 0) yearNote = String(yr + 1) + '년';
    var range = monthRangeText(mo);
    var ganji = mo.label ? (mo.label + '월') : '';
    var sub = [yearNote, range, ganji].filter(Boolean).join(' · ');
    return { big: big, sub: sub };
  }

  /* '치고 나갈 달'의 1순위 이유에서 달 간지를 빼고 관계 종류만 문장으로 — 상품 C 1쪽 '치고 나갈 달' 문구와 같은 톤 */
  function goTeaser(go) {
    var why = (go && go.goWhy && go.goWhy[0]) || null;
    if (!why) return { head: '정미년 12개월 중 점수가 가장 높은 달', tail: '' };
    var kind = why.kind || '';
    var ko = REL_LABEL[kind] || '';
    var tail = REL_MEAN_KO[kind] || '';
    var t = String(why.text || '');
    var head;
    if (t.indexOf('일지') === 0) head = '일지와 ' + ko + '이 걸리는 달';
    else if (t.indexOf('월간') === 0) head = '월간 천간이 일간을 도와주는 달';
    else if (/^(월지|년지|시지)/.test(t)) head = t.slice(0, 2) + '와 ' + ko + '이 걸리는 달';
    else head = '정미년 12개월 중 점수가 가장 높은 달';
    return { head: head, tail: tail };
  }

  /* 두 번째 조심할 달 — 상품 C 2쪽 근거의 '두 번째 조심할 달'과 같은 기준(일지 가중 + 합산 점수 차선) */
  function secondCautionOf(t) {
    var caution = t && t.caution;
    var months = (t && t.months) || [];
    if (!caution || !months.length) return null;
    var best = null;
    months.forEach(function (m) {
      if (m === caution) return;
      if (caution.no && m.no === caution.no) return;
      if (!best || (m.dayCare * 100 + m.care) > (best.dayCare * 100 + best.care)) best = m;
    });
    return best;
  }

  function vaultHtml(v, opts) {
    var t = v.target || {};
    var yr = v.year;
    var gl = (v.targetGanji && v.targetGanji.label) || '정미';
    var caution = t.caution || null;
    var go = t.go || null;
    var second = secondCautionOf(t);
    var goT = goTeaser(go);
    var goB = blurMonth(go, yr);
    var secondB = blurMonth(second, yr);

    function card(kind, badge, b, teaser) {
      return '' +
        '<article class="jw-rn-lockcard" data-lock="' + kind + '">' +
          '<div class="jw-rn-lockcard__top">' +
            '<span class="jw-rn-lockcard__badge">' + esc(badge) + '</span>' +
            '<span class="jw-rn-lockcard__lock" aria-label="잠김">' + LOCK_SVG + '</span>' +
          '</div>' +
          '<div class="jw-rn-lockcard__stage" aria-hidden="true">' +
            '<div class="jw-rn-lockcard__blur" data-jw-rn-blur="' + kind + '">' +
              '<span class="jw-rn-lockcard__month">' + esc(b.big) + '</span>' +
              '<span class="jw-rn-lockcard__line">' + esc(b.sub) + '</span>' +
            '</div>' +
          '</div>' +
          '<p class="jw-rn-lockcard__teaser">' + teaser + '</p>' +
        '</article>';
    }

    var avoidLines = [
      (caution && caution.startText && caution.endText)
        ? (caution.startText + '~' + caution.endText + ', 이사\u2060·이직\u2060·큰 계약\u2060·보증은 ' + caution.endText + ' 뒤로.')
        : '조심할 달에는 이사·이직·큰 계약·보증을 미룹니다.',
      '다툼·급한 연락·밤늦은 감정적인 말은 하루 뒤로.',
      '지인 돈거래·공동 투자·새 빚은 이 달에 시작하지 않기.'
    ];

    return '' +
      '<section class="jw-rn-vault jw-sec" id="jw-rn-vault" data-chapter="4" aria-labelledby="jw-rn-vault-title">' +
        '<div class="jw-rn-vault__head">' +
          chHead(4) +
          '<p class="jw-rn-kicker">' + esc(yr) + ' ' + esc(gl) + '년 · 2,900원 카드에 담기는 것</p>' +
          '<h3 id="jw-rn-vault-title">무료 결과에는 아직 없는 3가지</h3>' +
          '<p>무료 맛보기에서 ′가장 조심할 달′까지 열었습니다. 나머지 세 가지는 2,900원 시그널 카드(A4 2쪽 PDF)에 담겨 있습니다.</p>' +
        '</div>' +
        '<div class="jw-rn-vault__grid">' +
          card('go', '치고 나갈 달', goB, '<b>' + escNw(goT.head) + '</b>' + (goT.tail ? '. ' + escNw(goT.tail) : '.')) +
          card('second', '두 번째 조심할 달', secondB, '<b>조심할 달 다음으로 겹침이 큰 달</b> — 한 해에 조심할 달은 <span class="jw-nw">두 번</span>입니다. 큰 결정을 한 번 더 미룰 기간.') +
        '</div>' +
        '<article class="jw-rn-lockcard jw-rn-lockcard--wide" data-lock="avoid">' +
          '<div class="jw-rn-lockcard__top">' +
            '<span class="jw-rn-lockcard__badge">피할 행동 3줄 · 근거와 해법</span>' +
            '<span class="jw-rn-lockcard__lock" aria-label="잠김">' + LOCK_SVG + '</span>' +
          '</div>' +
          '<div class="jw-rn-lockcard__stage jw-rn-lockcard__stage--wide" aria-hidden="true">' +
            '<div class="jw-rn-lockcard__blur" data-jw-rn-blur="avoid">' +
              avoidLines.map(function (line, i) {
                return '<span class="jw-rn-lockcard__line"><b>' + (i + 1) + '.</b> ' + esc(line) + '</span>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<p class="jw-rn-lockcard__teaser"><b>2쪽 ′근거와 해법′</b>에는 왜 그 달인지 합·충·형 점수와, 그 달에 대신 할 일 4줄이 함께 적힙니다.</p>' +
        '</article>' +
        '<p class="jw-rn-vault__hint">잠금은 <b>2,900원 시그널 카드</b> 열람 화면에서 바로 풀립니다.</p>' +
      '</section>';
  }

  /* ── ⑤ 1순위 CTA = 40쪽 종합 19,900원 (2027-01-01 주력 승격 · 정가 24,900원) ──
     뮤즈 1차(2026-12-22): 가격 버튼 → '결과 이어보기'. 무료로 공개된 '가장 조심할 달'과
     이어지는 미완성 문장(열린 고리)을 CTA 맨 위에 두고, 신뢰 증거 3줄을 버튼 바로 위에 고정.
     2027-01-01: 1순위 CTA 를 40쪽 종합(full · data-jw-plan="full")으로 승격. 2,900원 시그널 카드는
     같은 카드 맨 아래 보조 버튼(data-jw-plan="signal")으로 내린다. */
  /* 2026-12-24: '돈이 붙는 달·최고의 전환점 달' → 상품 C에 실제로 들어가는 '치고 나갈 달'로 정렬 */
  function ctaLoopLine(v) {
    var c = v.target && v.target.caution;
    var m = (c && c.startMonth) ? c.startMonth + '월' : '';
    if (m) {
      return esc(v.year) + '년 가장 조심할 달은 <strong class="jw-hl">' + esc(m) + '</strong>. 그런데 <strong class="jw-hl">치고 나갈 달</strong>은 다른 달이고, 그 달에 무엇을 먼저 해야 하는지는…';
    }
    return esc(v.year) + '년 <strong class="jw-hl">치고 나갈 달</strong>은 ○월, 그 달에 무엇을 먼저 해야 하는지는…';
  }

  /* 40쪽 종합(full) 현재 표시가 — PLANS.full 이 단일 출처(2027-01-01: 19,900원 · 정가 24,900원 · 선착순 10명 한정 특가). */
  function fullPlanText() {
    var p = (global.JanwolPreview && global.JanwolPreview.PLANS && global.JanwolPreview.PLANS.full) || {};
    return {
      price: p.priceText || '19,900원',
      regular: p.regularPriceText || '24,900원',
      label: p.saleLabel || '선착순 10명 중 9자리 남음'
    };
  }

  function track(name, params) {
    if (typeof global.janwolTrack !== 'function') return;
    try { global.janwolTrack(name, params); } catch (e) { /* 무시 */ }
  }

  /* 특가 남은 자리 — config.js flashSale.remaining 단일 출처(2026-12-27 기준 9자리). 특가가 꺼지면 표시하지 않는다. */
  function flashSeatsText() {
    var fs = global.SAJU_CONFIG && global.SAJU_CONFIG.flashSale;
    if (fs && fs.enabled === false) return '';
    var remaining = (fs && typeof fs.remaining === 'number') ? fs.remaining : 9;
    var limit = (fs && typeof fs.limit === 'number') ? fs.limit : 10;
    if (remaining <= 0) return '';
    return ' (선착순 ' + limit + '명 중 ' + remaining + '자리 남음)';
  }

  /* ── ④-c 실제 체험 후기 2건 (2026-12-31 T4) ──────────────────────
     홈 #reviews에 이미 라이브 중인 익명 공개 동의 후기 2건(@jbyuna·@ssona_0426)을
     원문 그대로 옮긴다. 새 후기 창작·각색·수치 과장 없음. */
  function reviewsHtml() {
    return '' +
      '<section class="jw-rn-reviews jw-sec" id="jw-rn-reviews" data-chapter="2" aria-labelledby="jw-rn-reviews-title">' +
        '<p class="jw-rn-kicker">실제 후기 · 원문 그대로</p>' +
        '<h3 class="jw-rn-reviews__title" id="jw-rn-reviews-title">먼저 받아 본 분들의 실제 후기</h3>' +
        '<p class="jw-rn-reviews__lead">무료 맛보기 체험단이 남긴 원문 그대로의 후기입니다</p>' +
        '<ul class="jw-rn-reviews__list">' +
          '<li class="jw-rn-review">' +
            '<blockquote class="jw-rn-review__quote">과거 운이 안풀리는 부분의 <strong class="jw-hl">이유가 너무 명쾌해요</strong>. 잘 보시네요.</blockquote>' +
            '<p class="jw-rn-review__meta"><b>익명 (Threads 무료 체험)</b> · <span class="jw-nw">2026-12-29</span></p>' +
          '</li>' +
          '<li class="jw-rn-review">' +
            '<blockquote class="jw-rn-review__quote">제성향 <strong class="jw-hl">책임감이강하다는점이맞는거같아요</strong>!</blockquote>' +
            '<p class="jw-rn-review__meta"><b>익명 (Threads 무료 체험)</b> · <span class="jw-nw">2026-12-29</span></p>' +
          '</li>' +
        '</ul>' +
        '<p class="jw-rn-reviews__note">※ 무료 체험으로 리포트를 받아 보신 분들이 익명 공개에 동의해 주신 원문 그대로입니다.</p>' +
        '<a class="jw-rn-reviews__link" href="../#reviews">후기 원문 보기 →</a>' +
      '</section>';
  }

  function ctaHtml(v, opts) {
    var kakao = (opts && opts.kakaoUrl) || '';
    var ctaId = (opts && opts.ctaId) || 'jw-rn-cta'; /* live 스크립트의 #jw-cta-signal 추적·고정 CTA와 연결하려면 ctaId:'jw-cta-signal' */
    var cfgBank = (global.SAJU_CONFIG && global.SAJU_CONFIG.bank) || {};
    var bankName = cfgBank.bankName || '신한은행';
    var holder = cfgBank.accountHolder || '';
    var fp = fullPlanText();
    var sp = (global.JanwolPreview && global.JanwolPreview.PLANS && global.JanwolPreview.PLANS.signal) || {};
    var sigPrice = sp.priceText || '2,900원';
    var sigRegular = sp.regularPriceText || '4,900원';
    return '' +
      '<section class="jw-rn-cta jw-sec" id="' + esc(ctaId) + '" data-chapter="2" aria-labelledby="' + esc(ctaId) + '-title">' +
        '<div class="jw-rn-cta__head">' +
          '<span class="jw-rn-cta__badge">' + sealHtml('券', 'jw-seal--xs') + '<span>추천 · 선착순 특가</span></span>' +
          '<span class="jw-rn-cta__price"><s class="jw-rn-was">' + esc(fp.regular) + '</s><strong class="jw-hl">' + esc(fp.price) + '</strong></span>' +
        '</div>' +
        '<p class="jw-rn-cta__loop">' + ctaLoopLine(v) + '</p>' +
        '<h3 class="jw-rn-cta__title" id="' + esc(ctaId) + '-title">내 질문 Q1·Q2 전용 풀이까지,<br>40쪽 종합으로 2027년 전체 열람</h3>' +
        '<ul class="jw-rn-cta__list jw-rn-cta__check" aria-label="40쪽 종합에 담기는 것">' +
          '<li><b class="jw-hl">5대 고전 40쪽 리포트</b> — 적천수\u2060·자평진전\u2060·궁통보감\u2060·삼명통회\u2060·연해자평 인용 9곳, 15개 장</li>' +
          '<li><b class="jw-hl">2027 월별 흐름 별첨 + 생활 비방 45개</b> — 열두 달을 절기 경계일까지</li>' +
          '<li><b class="jw-hl">내 질문 Q1·Q2 전용 풀이</b> — 신청할 때 적는 질문 두 개에 대한 전용 장</li>' +
        '</ul>' +
        '<a class="jw-rn-cta__samplelink" href="../sample/janwol-sample-3p.pdf" target="_blank" rel="noopener" data-jw-sample="1">실물 리포트 샘플 3쪽 PDF 먼저 보기 →</a>' +
        '<ul class="jw-rn-cta__proof" aria-label="잔월 신뢰 안내">' +
          '<li><b class="jw-hl">제작 착수 전 100% 환불</b></li>' +
          '<li><b>맛보기에서 안 맞으면 사지 마세요</b></li>' +
          '<li><b>절입 시각(KASI) 기준 만세력</b><br><span class="jw-nw">합·충·형 점수 근거 2쪽</span></li>' +
        '</ul>' +
        '<button type="button" class="jw-rn-cta__btn" id="' + esc(ctaId) + '-btn" data-jw-plan="full">내 질문 Q1·Q2까지, <span class="jw-nw">40쪽 종합</span> <span class="jw-nw">' + esc(fp.price) + '으로 보기</span></button>' +
        '<p class="jw-rn-cta__helper"><strong class="jw-hl jw-nw">입금 확인 후 보통 몇 시간 내·최대 24시간</strong> <span class="jw-nw">이메일로 PDF ·</span> <strong class="jw-hl jw-nw">착수 전 100% 환불</strong></p>' +
        '<p class="jw-rn-cta__trust">신청 직후 화면에 ' + ((cfgBank.kakaoPayLink || cfgBank.kakaopay_link) ? '<b>카카오페이 1탭 송금 버튼</b>과 ' : '') + '<b>입금 계좌(<span class="jw-nw">' + esc(bankName) + ' ·</span> ' + (holder ? '<span class="jw-nw">예금주 ' + esc(holder) + ')가 바로</span>' : '<span class="jw-nw">)가 바로</span>') + '</b> 뜹니다. <b><span class="jw-nw">입금 확인 후 보통 몇 시간 내, 최대 24시간</span></b> 이메일로 PDF 발송</p>' +
        '<p class="jw-rn-cta__note">' + ((cfgBank.kakaoPayLink || cfgBank.kakaopay_link) ? '카카오페이 1탭 송금 · ' : '') + '입금 계좌 바로 보여드려요 · 착수 전 100% 환불' +
          (kakao ? ' · <a href="' + esc(kakao) + '" target="_blank" rel="noopener">카톡 1:1 문의</a>' : '') + '</p>' +
        /* 2027-01-01 주력 승격: 1차 CTA 는 40쪽 종합(full). 2,900원 시그널 카드는 아래 보조 버튼으로 내린다. */
        '<div class="jw-rn-cta__sub" aria-label="가볍게 먼저 보기">' +
          '<p class="jw-rn-cta__sub-lead">아직 40쪽은 부담된다면 — 핵심 달만 먼저 가볍게</p>' +
          '<button type="button" class="jw-rn-cta__subbtn" id="' + esc(ctaId) + '-subbtn" data-jw-plan="signal">' +
            '<span class="jw-rn-cta__subname"><s class="jw-rn-was">' + esc(sigRegular) + '</s>' + esc(sigPrice) + ' · 2027 타이밍 시그널 카드</span>' +
            '<span class="jw-rn-cta__subdesc"><span class="jw-nw">치고 나갈 달</span> · <span class="jw-nw">두 번째 조심할 달</span> · <span class="jw-nw">피할 행동 3줄</span> · <span class="jw-nw">근거 2쪽</span></span>' +
          '</button>' +
        '</div>' +
      '</section>';
  }

  /* ── ⑤-b 실제 리포트 미리보기 — 2026-12-24 추가 / 같은 날 예시문·오행 비방 3개 보강 ───
     2026-12-25: 렌더 순서를 vault → sample → cta(2,900원) → paths 로 옮겼다(오행 비방 3선·잠긴 목차 대비를
     결제 버튼 바로 위로). 2026-12-28 CRO: cta(2,900원)를 caution 바로 뒤(vault·sample 앞)로 이동 — 무료 공개 직후 1차 CTA 우선. sample 안부 순서는 예시문 → 한눈에 보기 발췌 → 샘플 PDF 링크 → 잠긴 목차(흐림 대비)
     → 오행 비방 3선(45개 중 3개만 미리 공개) 이고, 마지막 블록 바로 아래에 CTA 가 이어지게 끝낸다.
     상세페이지(/)의 실제 발췌 컷(zoom-summary.jpg)과 샘플 3쪽 PDF, 그리고 40쪽 목차 실측값만 사용.
     예시 풀이 문장 1덩어리 = 잔월 40쪽 실제 산출 샘플(work/saju-pdf/samples/saju-sample-v2/report.pdf
     7쪽 ′쉽게 풀면 이런 뜻이에요′ 원문 — 원문 단어는 그대로 두고 문단 3개로만 분리.
     오행 개운법 3선 = 샘플 15장 개운법 원문(801행 火 리추얼 ′붉은 계열의 소품, 남향의 자리′,
     650행 ′방이나 책상에 붉은 계열 소품 하나 두기′, 826행 水 줄이기 ′밤늦게까지 이어지는 일 줄이기′,
     603행 土 = 안정된 공간·정리, 音신 火·희신 土)과 광고 소재 3줄(火 채우기·土 받치기·水 덜기)을
     같은 톤으로 맞춘 것. 샘플 45개 ′지금 해볼 것′ 원문 축약이 아니라 오행 기준 재구성임을 밝힌다.
     공개 샘플 예시 사주 기준이며 고객 이름·생년월일은 넣지 않는다. */
  function sampleHtml(v) {
    var fp = fullPlanText();
    return '' +
      '<section class="jw-rn-sample jw-sec" id="jw-rn-sample" data-chapter="4" aria-labelledby="jw-rn-sample-title">' +
        '<div class="jw-rn-sample__head">' +
          '<p class="jw-rn-kicker">실제 리포트 미리보기</p>' +
          '<h3 id="jw-rn-sample-title">잔월 리포트는 이렇게 생겼습니다</h3>' +
          '<p>종합(40쪽) 리포트의 실제 본문과 ′한눈에 보기′ 발췌입니다. 2,900원 시그널 카드는 카드 1쪽 + 근거·해법 1쪽, A4 2쪽 PDF로 옵니다.</p>' +
        '</div>' +
        '<figure class="jw-rn-quote" aria-label="실제 리포트 풀이 문장 예시">' +
          '<figcaption class="jw-rn-quote__tag">실제 리포트 본문 · ′쉽게 풀면 이런 뜻이에요′ 中</figcaption>' +
          '<blockquote class="jw-rn-quote__text">' +
            '<p class="jw-rn-quote__p"><span class="jw-rn-quote__mark" aria-hidden="true">“</span>이 사주는 돈이 안 들어오는 게 아니라 들어온 뒤에 <strong class="jw-hl">새는 게 문제</strong>예요. 사람 때문에 쓰는 돈, 시작했다가 접는 일에 들어간 돈이 많아요.</p>' +
            ' ' +
            '<p class="jw-rn-quote__p">그래서 큰돈보다 작은 돈이 자주 드나드는 구조를 만들면 오히려 남아요.</p>' +
            ' ' +
            '<p class="jw-rn-quote__p">사람도 마찬가지예요. 넓게 만나는 힘은 이미 충분하니, 깊게 남길 사람 다섯 명을 정해 두는 쪽이 오래 갑니다.<span class="jw-rn-quote__mark" aria-hidden="true">”</span></p>' +
          '</blockquote>' +
          '<p class="jw-rn-quote__src">예시 사주 기준 · 40쪽 리포트 원문 그대로</p>' +
        '</figure>' +
        '<figure class="jw-rn-sample__fig">' +
          '<img src="../assets/preview/zoom-summary.jpg" alt="잔월 40쪽 리포트 한눈에 보기 — 연주·월주·일주·시주 사주 원국표 발췌" loading="lazy" width="1001" height="274">' +
          '<figcaption>실제 40쪽 리포트 ′한눈에 보기′ 발췌 · 예시 사주입니다</figcaption>' +
        '</figure>' +
        '<a class="jw-rn-sample__link" href="../sample/janwol-sample-3p.pdf" target="_blank" rel="noopener" data-jw-sample="1">샘플 3쪽 PDF 직접 보기 →</a>' +
        '<p class="jw-rn-sample__back">샘플을 다 보셨다면 — <b>2,900원 시그널 카드</b>엔 내 사주로 계산한 버전이 들어있어요.</p>' +
        '<div class="jw-rn-sample__toc jw-rn-sample__toc--locked" aria-label="40쪽 리포트 실제 목차 일부 — 잠긴 목차">' +
          '<p class="jw-rn-sample__toc-head"><span class="jw-rn-sample__lock" aria-hidden="true">' + LOCK_SVG + '</span>40쪽 종합(정가 ' + esc(fp.regular) + ' → 지금 ' + esc(fp.price) + ' · ' + esc(fp.label) + ') 실제 목차 중</p>' +
          '<ul>' +
            '<li><span class="jw-rn-sample__no">02</span><span class="jw-rn-sample__t">가장 고단한 시절</span><em>2쪽</em></li>' +
            '<li><span class="jw-rn-sample__no">06</span><span class="jw-rn-sample__t">평안한 시기와 그 사주적 이유</span><em>2쪽</em></li>' +
            '<li><span class="jw-rn-sample__no">07</span><span class="jw-rn-sample__t">현재 상황에서 5년 내 굵직한 사건</span><em>3쪽</em></li>' +
            '<li><span class="jw-rn-sample__no">09</span><span class="jw-rn-sample__t">나락의 시기와 가장 조심할 것</span><em>2쪽</em></li>' +
            '<li><span class="jw-rn-sample__no">13</span><span class="jw-rn-sample__t">합과 극·형·파·충 — 챙길 것과 타파법</span><em>2쪽</em></li>' +
            '<li><span class="jw-rn-sample__no">15</span><span class="jw-rn-sample__t">일상에서 리추얼화하는 개운법(실행 항목 45개)</span><em>2쪽</em></li>' +
            '<li><span class="jw-rn-sample__no">별첨</span><span class="jw-rn-sample__t">2027 정미년 12개월 월별 흐름</span><em>1쪽</em></li>' +
            '<li><span class="jw-rn-sample__no">16·17</span><span class="jw-rn-sample__t">추가 질문 Q1·Q2 전용 풀이</span><em>전용 장</em></li>' +
          '</ul>' +
          '<p class="jw-rn-sample__more">5대 고전(적천수\u2060·자평진전\u2060·궁통보감\u2060·삼명통회\u2060·연해자평) 인용 9곳 · 15개 장 · 40쪽</p>' +
        '</div>' +
        '<div class="jw-rn-gaeun" aria-labelledby="jw-rn-gaeun-title">' +
          '<p class="jw-rn-gaeun__tag">전통 오행 비방 · 예시 사주 기준</p>' +
          '<h4 class="jw-rn-gaeun__title" id="jw-rn-gaeun-title">맞춤 개운법 45개 중 3개만 미리 공개</h4>' +
          '<ol class="jw-rn-gaeun__list">' +
            '<li><span class="jw-rn-gaeun__no">01</span><span class="jw-rn-gaeun__body"><em class="jw-rn-gaeun__when">火 채우기 · 매일</em><span class="jw-rn-gaeun__txt">붉은 소품 하나, 자리는 남향으로.</span></span></li>' +
            '<li><span class="jw-rn-gaeun__no">02</span><span class="jw-rn-gaeun__body"><em class="jw-rn-gaeun__when">土 받치기 · 이번 주</em><span class="jw-rn-gaeun__txt">흙색 화분·도자기로 책상 정리.</span></span></li>' +
            '<li><span class="jw-rn-gaeun__no">03</span><span class="jw-rn-gaeun__body"><em class="jw-rn-gaeun__when">水 덜기 · 자시 전</em><span class="jw-rn-gaeun__txt">자시(밤 11시) 전 등불 끄기.</span></span></li>' +
          '</ol>' +
          '<p class="jw-rn-gaeun__more">리포트 15장 원문(붉은 소품·남향·밤 일 줄이기)과 용신 火·희신 土에 근거. 나머지 42개와 내 원국 맞춤 풀이는 종합(40쪽)에 포함.</p>' +
        '</div>' +
      '</section>';
  }

  /* ── ④-b 무료 공개: 2027 가장 조심할 달 ──────────────────────────
     live 위젯이 무료로 계산해 주는 조심할 달(profile.target.caution)을
     리뉴얼 카드 톤으로 그대로 보여 줍니다. (히어로·meta·공유 문구가 약속하는 무료 값) */
  /* ── 12개월 달력 (패키지 B ①) — 1월 → 12월 띠가 스크롤에 따라 흐르다
     계산된 조심할 달에서 멈추고 주사 인장이 '쿵' 찍힌다. 기본(CSS만·reduced-motion)은
     가로 스크롤 달력 + 인장이 이미 찍힌 최종 상태로 보인다. scroll.js가 .is-live를 붙이면
     sticky pin 스크롤 모드로 바뀐다. */
  function calSorted(v) {
    var t = v.target || {};
    var c = t.caution;
    var months = (t.months || []).slice();
    if (!c || !months.length) return null;
    months.sort(function (a, b) { return (Number(a.startMonth) || 0) - (Number(b.startMonth) || 0); });
    var ci = -1;
    for (var i = 0; i < months.length; i++) {
      var m = months[i];
      if ((c.label && m.label === c.label && m.startMonth === c.startMonth) || (c.no && m.no === c.no)) { ci = i; break; }
    }
    if (ci < 0) return null;
    return { months: months, ci: ci, caution: c };
  }

  function calHtml(v) {
    var s = calSorted(v);
    if (!s) return '';
    var c = s.caution, months = s.months, ci = s.ci;
    var items = months.map(function (m, idx) {
      var isC = idx === ci;
      var ym = String(m.labelText || '').match(/^(\d{4})년/);
      var otherYear = ym && String(ym[1]) !== String(v.year) ? ym[1].slice(2) : '';
      return '<li class="jw-cal__m' + (isC ? ' is-caution' : '') + '" data-i="' + idx + '"' + (isC ? ' data-caution="1"' : '') + '>' +
        '<span class="jw-cal__yr"' + (otherYear ? '' : ' aria-hidden="true"') + '>' + (otherYear ? '′' + esc(otherYear) : ' ') + '</span>' +
        '<span class="jw-cal__no">' + esc(m.startMonth) + '</span><span class="jw-cal__unit">월</span>' +
        '<span class="jw-cal__ganji">' + esc(m.label) + '</span>' +
        (isC ? '<span class="jw-cal__tag">조심</span>' : '') +
      '</li>';
    }).join('');
    /* 전체 흐름 바 — 열두 달이 다 계산돼 있음을 보여 준다(조심할 달 칸만 주사색) */
    var flow = months.map(function (m, idx) {
      return '<i' + (idx === ci ? ' class="is-caution"' : '') + '></i>';
    }).join('');
    return '' +
      '<div class="jw-cal" id="jw-cal" data-caution-index="' + ci + '" data-caution-month="' + esc(c.startMonth) + '" style="--ci:' + ci + '">' +
        '<div class="jw-cal__pin">' +
          '<p class="jw-cal__lead">열두 달 중, 내게 가장 조심할 달</p>' +
          '<p class="jw-cal__cap"><span>' + esc(v.year) + ' ' + esc((v.targetGanji && v.targetGanji.label) || '정미') + '년 · 열두 달</span><span>조심할 달에서 멈춥니다</span></p>' +
          '<div class="jw-cal__window">' +
            '<div class="jw-cal__rail">' +
              '<ol class="jw-cal__track" aria-label="' + esc(v.year) + '년 열두 달 달력">' + items + '</ol>' +
              '<span class="jw-cal__stamp" aria-hidden="true">' + sealSvg('조심') + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="jw-cal__flowrow" aria-hidden="true">' +
            '<span class="jw-cal__flowlab">' + esc(v.year) + ' 전체 흐름</span>' +
            '<span class="jw-cal__flow">' + flow + '</span>' +
            '<span class="jw-cal__flowend">조심 ' + esc(c.startMonth) + '월</span>' +
          '</div>' +
          '<p class="jw-cal__hint" aria-hidden="true">스크롤하면 달력이 흐르고, 멈추는 달에 도장이 찍힙니다</p>' +
        '</div>' +
      '</div>';
  }

  /* ── 12개월 상세 (2026-12-31) — 조심할 달 1개만 선명하게 공개, 나머지 11개월은
     상세 설명·행동 팁을 블러 + '봉인 · PDF에서 전체 공개' 오버레이로 잠근다.
     12달 이름·간지·기간은 그대로 보이고, 잠긴 달(또는 2,900원 잠금 해제 버튼)을 누르면
     [data-jw-plan] → 위젯 selectPlan → 인라인 주문 폼(C) / 종합(B)으로 바로 연결된다. */
  var CAL_TIP = {
    good: '미뤄 둔 시작·연락은 이 달에 꺼내기.',
    caution: '큰 결정·큰 지출은 이 달 뒤로 미루기.',
    neutral: '평소 속도를 지키고 지출을 한 번 점검.'
  };
  function calMonthDetail(mo) {
    var why = '';
    if (mo.tone === 'good' && mo.goWhy && mo.goWhy.length) why = mo.goWhy[0].text;
    else if (mo.careWhy && mo.careWhy.length) why = mo.careWhy[0].text;
    else if (mo.goWhy && mo.goWhy.length) why = mo.goWhy[0].text;
    if (!why) why = '겹치는 충·형 없이 흐름이 무난한 달';
    return { why: why, tip: CAL_TIP[mo.tone] || CAL_TIP.neutral };
  }
  function calDetailHtml(v) {
    var s = calSorted(v);
    if (!s) return '';
    var c = s.caution, months = s.months, ci = s.ci;
    /* 2027-01-02 CRO: 94px 봉인 행 11개 → 컴팩트 칩 2줄(6열). 칩은 그대로 [data-jw-plan="signal"] 잠금 해제 버튼 */
    var chips = '';
    months.forEach(function (m, idx) {
      if (idx === ci) return;
      var ym = String(m.labelText || '').match(/^(\d{4})년/);
      var otherYear = ym && String(ym[1]) !== String(v.year) ? ym[1].slice(2) : '';
      chips += '<li><button type="button" class="jw-caldet__chip" data-jw-plan="signal" data-cal-month="' + esc(m.startMonth) + '" aria-label="' + esc(m.startMonth) + '월 상세 — 봉인 · 2,900원 잠금 해제">' + esc(m.startMonth) + '월' + (otherYear ? '<em>′' + esc(otherYear) + '</em>' : '') + '</button></li>';
    });
    return '' +
      '<div class="jw-caldet" id="jw-caldet" data-caution-month="' + esc(c.startMonth) + '">' +
        '<p class="jw-caldet__restlab">나머지 11개월 — 봉인 <span>누르면 2,900원 잠금 해제</span></p>' +
        '<ul class="jw-caldet__restchips" aria-label="' + esc(v.year) + '년 나머지 11개월 — 봉인">' + chips + '</ul>' +
        '<button type="button" class="jw-caldet__unlock" id="jw-cal-unlock" data-jw-plan="signal" data-cal-unlock="btn">2,900원으로 11개월 + 피할 행동 3줄 열기 (이메일\u00A01칸)<span>나머지 11개월 상세 · 2쪽 근거·해법 · 입금 계좌 바로 안내</span></button>' +
        '<button type="button" class="jw-caldet__more" data-jw-plan="full" data-cal-unlock="full">40쪽 종합에서 12개월 월별 흐름 전체 보기 →</button>' +
      '</div>';
  }

  /* 조심할 달 1개 상세 카드 — 달력 아래에 선명하게 공개 */
  function calOpenHtml(v) {
    var s = calSorted(v);
    if (!s) return '';
    var c = s.caution;
    var openRange = ((c.startText || '') + '–' + (c.endText || '')).replace(/\d{2}년\s*/g, '');
    var whys = (c.careWhy || []).map(function (w) { return w && w.text; }).filter(Boolean).slice(0, 3);
    var note = c.note ? String(c.note) : '';
    var noteHtml = '';
    if (note) {
      var nm = note.match(/^(.*?)( — .*)$/);
      noteHtml = '<span class="jw-caldet__note">' + (nm
        ? '<strong class="jw-hl jw-hl--warn">' + esc(nm[1]) + '</strong>' + esc(nm[2])
        : hlCautionInline(note)) + '</span>';
    }
    var tip = '큰 계약·이사·보증은 ' + (c.endText ? esc(c.endText) + ' 뒤로, ' : '이 달 뒤로, ') + '급한 연락·감정적인 말은 하루 뒤로.';
    return '' +
      '<div class="jw-caldet__openwrap" id="jw-caldet-open">' +
        '<p class="jw-caldet__kicker">조심할 달 1개 상세 <span>' + esc(c.startMonth) + '월 공개 · 나머지 11달 봉인</span></p>' +
        '<ul class="jw-caldet__list">' +
          '<li class="jw-caldet__item jw-caldet__item--open">' +
            '<div class="jw-caldet__row jw-caldet__row--open" data-cal-open="1">' +
              '<span class="jw-caldet__head">' +
                '<span class="jw-caldet__no">' + esc(c.startMonth) + '월</span>' +
                '<span class="jw-caldet__ganji">' + esc(c.label) + ' · ' + esc(c.name) + '</span>' +
                '<span class="jw-caldet__range">' + esc(openRange) + '</span>' +
                '<span class="jw-caldet__badge">공개</span>' +
              '</span>' +
              '<span class="jw-caldet__body">' +
                '<span class="jw-caldet__desc">' + whys.map(esc).join(' · ') + '</span>' +
                noteHtml +
                '<span class="jw-caldet__tip"><b>행동 팁</b> ' + tip + '</span>' +
              '</span>' +
            '</div>' +
          '</li>' +
        '</ul>' +
      '</div>';
  }

  function cautionHtml(v) {
    var t = v.target || {};
    var c = t.caution;
    if (!c) return '';
    var yr = v.year;
    var gl = (v.targetGanji && v.targetGanji.label) || '정미';
    var monthNum = c.startMonth ? (c.startMonth + '월') : '';
    var sub = [c.name || '', c.label ? c.label + '월' : ''].filter(Boolean).join(' · ');
    var span = (c.startText && c.endText) ? (c.startText + ' ~ ' + c.endText) : '';
    var why = '';
    if (c.careWhy && c.careWhy.length && c.careWhy[0] && c.careWhy[0].text) why = c.careWhy[0].text;
    else if (c.headline) why = String(c.headline).replace(/^[^—]*—\s*/, '');
    else why = '겹치는 흐름이 많은 달';
    var whyHtml = hlCautionInline(why);
    var note = c.note ? String(c.note) : '';
    var noteHtml = '';
    if (note) {
      var nm = note.match(/^(.*?)( — .*)$/);
      noteHtml = nm
        ? '<strong class="jw-hl jw-hl--warn">' + esc(nm[1]) + '</strong>' + esc(nm[2])
        : hlCautionInline(note);
    }
    var avoidTip = '큰 계약·이사·보증은 ' + (c.endText ? esc(c.endText) + ' 뒤로, ' : '이 달 뒤로, ') + '급한 연락·감정적인 말은 하루 뒤로.';
    return '' +
      '<section class="jw-rn-card jw-rn-caution jw-sec" id="jw-rn-caution" data-chapter="1" aria-labelledby="jw-rn-caution-title">' +
        chHead(1) +
        '<h3 class="jw-rn-title jw-rn-caution__title" id="jw-rn-caution-title">' + esc(yr) + '년, 가장 조심할 달은 <strong class="jw-hl">' + esc(monthNum) + '</strong></h3>' +
        '<p class="jw-rn-caution__sub">' + (sub ? esc(sub) + ' · ' : '') + (span ? esc(span) + ' · ' : '') + whyHtml + '</p>' +
        (noteHtml ? '<p class="jw-rn-caution__why">' + noteHtml + '</p>' : '') +
        '<p class="jw-rn-caution__avoid"><b>피할 행동</b> ' + avoidTip + '</p>' +
        calDetailHtml(v) +
        calHtml(v) +
        calOpenHtml(v) +
      '</section>';
  }

  /* ── ⑥ 2027-01-01 주력 승격 — 상품 2가지 길 순서 역전 (40쪽 종합 19,900원 1순위 · 2,900원 시그널 서브) ──
     1순위 full(B 40쪽 종합 19,900 · 정가 24,900, 금색 괘선·"추천 · 선착순 특가" 배지) → 2순위 signal(C 2,900 · 정가 4,900 · "가볍게").
     A(single, 고민 처방전 9,900)는 숨김 — PATH_CARDS 의 single 항목은 그대로 두고
     SHOW_SINGLE = true 로 바꾸면 그대로 복구된다.
     상품명·가격·구성은 live 위젯 PLANS(JanwolPreview.PLANS)에서 그대로 읽어
     상세페이지·주문 흐름과 어긋나지 않게 한다. 버튼은 [data-jw-plan] 이라
     위젯의 selectPlan → preview/index.html 의 인라인 접수 폼(고민/질문 포함)이 그대로 뜬다. */
  var SHOW_SINGLE = false; /* 2026-12-26 특가 기간 A(고민 처방전) 숨김 — true 로 바꾸면 복구 */
  var PATH_CARDS = [
    { id: 'full', tag: '추천 · 선착순 특가', meta: '40쪽 PDF · 정통 사주 풀 리포트 + 질문 Q1·Q2 전용 풀이', cls: 'jw-rn-path--full' },
    { id: 'single', tag: '고민 하나', meta: '8~10쪽 PDF · 연애·재회·이직·금전 중 1가지 고민', cls: 'jw-rn-path--single' },
    { id: 'signal', tag: '가볍게 · 핵심 달만', meta: 'PDF 2쪽 · 카드 1쪽 + 근거·해법 1쪽', cls: 'jw-rn-path--signal' }
  ];
  var PATH_FALLBACK = {
    signal: { name: '2027 타이밍 시그널 카드', priceText: '2,900원', regularPriceText: '4,900원', saleLabel: '신년 첫 주문 특가', contents: ['치고 나갈 달 1개', '조심할 달 1개', '피할 행동 3줄', '2쪽 근거·해법'] },
    single: { name: '고민 1개 + 고전 원문 처방전', priceText: '9,900원', contents: ['연애·재회·이직·금전 중 1개', '고전 원문 + 쉬운 풀이', '2027 월별 흐름'] },
    full: { name: '40쪽 종합 + 내 질문 Q1·Q2 전용 풀이', priceText: '19,900원', regularPriceText: '24,900원', saleLabel: '선착순 10명 중 9자리 남음', contents: ['5대 고전 40쪽 리포트', '2027 월별 흐름 별첨', '질문 Q1·Q2 전용 풀이'] }
  };

  function pathsHtml(v, opts) {
    var live = (global.JanwolPreview && global.JanwolPreview.PLANS) || {};
    var detailHref = (opts && opts.detailHref) || '../#compareSec';
    var visible = PATH_CARDS.filter(function (pc) { return SHOW_SINGLE || pc.id !== 'single'; });
    var cards = visible.map(function (pc, idx) {
      var src = live[pc.id] || {};
      var fb = PATH_FALLBACK[pc.id];
      var name = src.name || fb.name;
      var price = src.priceText || fb.priceText;
      var regPrice = src.regularPriceText || fb.regularPriceText || '';
      var saleLabel = src.saleLabel || fb.saleLabel || '';
      var contents = (src.contents && src.contents.length) ? src.contents : fb.contents;
      var list = contents.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');
      return '' +
        '<article class="jw-rn-path ' + pc.cls + '" data-path="' + esc(pc.id) + '">' +
          '<div class="jw-rn-path__top">' +
            '<span class="jw-rn-path__tags"><span class="jw-rn-path__step">' + sealHtml('券', 'jw-seal--xs') + '<span>' + esc(pc.tag) + '</span></span>' +
              (saleLabel && pc.id !== 'full' ? '<span class="jw-rn-path__sale">' + esc(saleLabel) + '</span>' : '') +
            '</span>' +
            '<span class="jw-rn-path__price">' + (regPrice ? '<s class="jw-rn-was">' + esc(regPrice) + '</s>' : '') + esc(price) + '</span>' +
          '</div>' +
          '<h4 class="jw-rn-path__name">' + esc(name) + '</h4>' +
          '<p class="jw-rn-path__meta">' + esc(pc.meta) + '</p>' +
          '<ul class="jw-rn-path__list">' + list + '</ul>' +
          '<div class="jw-rn-path__actions">' +
            '<button type="button" class="jw-rn-path__btn" data-jw-plan="' + esc(pc.id) + '">' +
              (pc.id === 'signal'
                ? '내 2027 타이밍 카드 열기<br><strong class="jw-hl">' + esc(price) + '</strong>으로 보기'
                : esc(price) + '으로<br>40쪽 종합 신청하기') +
            '</button>' +
            '<a class="jw-rn-path__link" href="' + esc(detailHref) + '">상세 비교 보기</a>' +
          '</div>' +
        '</article>';
    }).join('');
    var n = visible.length;
    var lead = (n === 2)
      ? '40쪽 전체로 2027년 흐름을 다 볼지, 핵심 달만 가볍게 볼지 고르세요. 어느 쪽이든 이 화면에서 이메일 한 칸으로 바로 접수합니다.'
      : '40쪽 전체로 볼지, 고민 하나를 파고들지, 핵심 달만 가볍게 볼지 고르세요. 어느 쪽이든 이 화면에서 이메일 한 칸으로 바로 접수합니다.';
    return '' +
      '<section class="jw-rn-more jw-sec" id="jw-rn-more" data-chapter="4" aria-labelledby="jw-rn-more-title">' +
        '<div class="jw-rn-more__head">' +
          '<p class="jw-rn-kicker">더 깊이 · 상품 ' + n + '가지 길</p>' +
          '<h3 id="jw-rn-more-title">상황에 맞게 더 깊이 보는 ' + n + '가지 길</h3>' +
          '<p>' + lead + '</p>' +
        '</div>' +
        '<div class="jw-rn-paths">' + cards + '</div>' +
        '<p class="jw-rn-more__note">모든 상품 공통 · 신청 직후 화면에 <b>카카오페이 1탭 송금\u2060·입금 계좌가 바로 뜹니다</b> · 입금 확인 후 <span class="jw-nw">보통 몇 시간 내,</span> <span class="jw-nw">최대 24시간 발송</span> · 제작 착수 전 100% 환불</p>' +
      '</section>';
  }

  /* ── ⑤-c 무료 결과 하단 '내 고민 선택' 3종 목차 미리보기 (2026-12-27) ──────────
     김하늘 님(@kimhaneul84) 비서 초안 — 무료 결과를 본 뒤 '상품 선택'으로 넘어가는 병목
     (12-26 실측 완료 28 → 선택 5, 17.9%)을 뚫기 위한 고민별 40쪽 목차 미리보기.
     고민 버튼은 [data-jw-concern], 열린 패널의 상품 버튼은 기존 [data-jw-plan] 그대로라
     인라인 주문 폼·select_product 추적과 자동으로 연결된다. */
  var CONCERNS = [
    {
      id: 'career', tab: '직장·이직', mainLabel: '직장·이직 흐름 40쪽 전체 보기',
      hook: [
        '지금 자리에서 버텨야 할지, 옮겨야 할지 고민되시죠?',
        '같은 시기라도 사람마다 힘이 실리는 달과 쉬어야 할 달은 다릅니다.',
        '내 8글자 기준으로 2027년 움직임의 결을 먼저 정리해 보세요.'
      ],
      toc: [
        '2027년 커리어 흐름: 상반기·하반기 변화와 선택 구간',
        '직장 운용 전략: 부서이동·이직·승진 시 유리한 태도와 준비 포인트',
        '월별 타이밍 달력: 속도를 낼 달과 무리하지 않을 달 정리'
      ]
    },
    {
      id: 'money', tab: '재물·돈 흐름', mainLabel: '재물·돈 흐름 40쪽 전체 보기',
      hook: [
        '열심히 모으는데 왜 자꾸 예상치 못한 지출이 생길까요?',
        '2027년에는 돈을 불리는 시기와 새는 구멍을 막아야 할 시기를 나눠 봐야 합니다.',
        '어려운 한자 없이 내 돈의 흐름만 쉽게 풀어 드려요.'
      ],
      toc: [
        '내 재물 성향: 돈이 들어오고 머무는 방식 분석',
        '2027년 수입·지출 포인트: 큰 계약·투자·지출 전 체크할 흐름',
        '월별 재물 달력: 아껴야 할 달과 집중할 달 한눈에 정리'
      ]
    },
    {
      id: 'love', tab: '관계·연애', mainLabel: '관계·연애 흐름 40쪽 전체 보기',
      hook: [
        '가까운 사람과 자꾸 타이밍이 어긋나거나, 새 인연이 궁금하신가요?',
        '2027년 관계의 온도는 내가 먼저 에너지를 쓰는 방식에 따라 달라집니다.',
        '내 8글자가 편안하게 맞는 관계의 방향을 정리해 보세요.'
      ],
      toc: [
        '내 관계 성향: 마음이 편해지는 소통 방식과 반복되는 패턴',
        '2027년 인연·관계 흐름: 새 인연, 유지할 관계, 거리 둘 관계 정리',
        '월별 관계 달력: 대화가 잘 풀리는 달과 말조심할 달 체크'
      ]
    }
  ];

  function concernHtml(v, opts) {
    var fp = fullPlanText();
    var sp = (global.JanwolPreview && global.JanwolPreview.PLANS && global.JanwolPreview.PLANS.signal) || {};
    var sigPrice = sp.priceText || '2,900원';
    var seats = flashSeatsText();
    var tabs = CONCERNS.map(function (c) {
      return '<button type="button" class="jw-rn-concern__tab" data-jw-concern="' + esc(c.id) + '" aria-expanded="false" aria-controls="jw-concern-panel-' + esc(c.id) + '">' + esc(c.tab) + '</button>';
    }).join('');
    var panels = CONCERNS.map(function (c) {
      return '<div class="jw-rn-concern__panel" id="jw-concern-panel-' + esc(c.id) + '" data-concern-panel="' + esc(c.id) + '" role="region" aria-label="' + esc(c.tab) + ' 40쪽 목차 미리보기" hidden>' +
        '<p class="jw-rn-concern__hook">' + c.hook.map(function (line) { return '<span>' + esc(line) + '</span>'; }).join('') + '</p>' +
        '<div class="jw-rn-concern__toc">' +
          '<p class="jw-rn-concern__toclabel">40쪽 목차 요약</p>' +
          '<ol>' + c.toc.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol>' +
        '</div>' +
        '<button type="button" class="jw-rn-concern__main" data-jw-plan="full" data-concern-main="' + esc(c.id) + '">' + esc(c.mainLabel) + '<br>' + esc(fp.price + seats) + '</button>' +
        '<button type="button" class="jw-rn-concern__sub" data-jw-plan="signal" data-concern-sub="' + esc(c.id) + '">먼저 핵심 2쪽 요약만 보기<br><span class="jw-nw">' + esc(sigPrice) + '</span></button>' +
      '</div>';
    }).join('');
    return '' +
      '<section class="jw-rn-concern jw-sec" id="jw-rn-concern" data-chapter="4" aria-labelledby="jw-rn-concern-title">' +
        '<div class="jw-rn-concern__head">' +
          '<p class="jw-rn-kicker">40쪽 리포트 · 내 고민별 목차</p>' +
          '<h3 id="jw-rn-concern-title">내 고민 선택</h3>' +
          '<p class="jw-rn-concern__lead">내 고민을 누르면 40쪽 리포트에서 어떤 내용이 담기는지 바로 미리 볼 수 있어요.</p>' +
        '</div>' +
        '<div class="jw-rn-concern__tabs" role="group" aria-label="내 고민 선택">' + tabs + '</div>' +
        '<div class="jw-rn-concern__panels">' + panels + '</div>' +
      '</section>';
  }

  function wireConcern(el) {
    var tabs = el.querySelectorAll('[data-jw-concern]');
    var panels = el.querySelectorAll('[data-concern-panel]');
    function closeAll() {
      var i;
      for (i = 0; i < tabs.length; i++) { tabs[i].setAttribute('aria-expanded', 'false'); tabs[i].classList.remove('is-active'); }
      for (i = 0; i < panels.length; i++) panels[i].hidden = true;
    }
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        var id = this.getAttribute('data-jw-concern');
        var wasOpen = this.getAttribute('aria-expanded') === 'true';
        closeAll();
        if (wasOpen) return; /* 같은 고민을 다시 누르면 접는다 */
        this.setAttribute('aria-expanded', 'true');
        this.classList.add('is-active');
        for (var k = 0; k < panels.length; k++) {
          if (panels[k].getAttribute('data-concern-panel') === id) panels[k].hidden = false;
        }
        track('select_concern', { extra: 'concern=' + id });
      });
    }
  }

  /* 급소 3줄 '왜?' 근거 아코디언 (패키지 B ④) — 버튼 하나로 근거 문장을 펼친다 */
  function wireGist(el) {
    var btns = el.querySelectorAll('[data-jw-why]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        var id = this.getAttribute('data-jw-why');
        var body = document.getElementById(id);
        if (!body) return;
        var open = this.getAttribute('aria-expanded') === 'true';
        this.setAttribute('aria-expanded', open ? 'false' : 'true');
        body.hidden = open;
        this.classList.toggle('is-open', !open);
        track('gist_why_toggle', { extra: 'id=' + id + ' open=' + (!open ? '1' : '0') });
      });
    }
  }

  /* ── ⑤-d 공유용 '한 장 결과 카드' 1080×1350 (2026-12-27) ────────────────
     무료 맛보기 완료 화면에서 실제 계산값(일간·오행 별칭 · 올해의 한 줄 키워드 ·
     힘을 쓸 달 · 조심할 달)만으로 4:5 카드 PNG를 만든다. 고정 예시값·생년월일·이름 없음. */
  var CARD_W = 1080, CARD_H = 1350, CARD_FILE = 'janwol-2027-card.png';
  var CARD_FONT_DISPLAY = '"Song Myung","Gowun Batang","Noto Serif KR","Noto Serif CJK KR","Nanum Myeongjo",Batang,"바탕",serif';
  var CARD_FONT_BODY = '"Gowun Batang","Noto Serif KR","Noto Serif CJK KR","Nanum Myeongjo",Batang,"바탕",serif';
  var DAYMASTER_ALIAS = {
    '갑': '뿌리 깊은 큰 나무형', '을': '유연한 넝쿨·화초형',
    '병': '환하게 트인 태양형', '정': '고요히 빛나는 달빛형',
    '무': '묵묵한 큰 산형', '기': '너그러운 밭흙형',
    '경': '잘 벼린 쇠·칼형', '신': '정갈한 보석형',
    '임': '깊은 바다·강형', '계': '고요한 이슬·시냇물형'
  };
  /* 2027 정미년 — 일지와 未의 관계(카피 풀 year_2027_relation.branch_relation_code)별 한 줄 키워드 */
  var REL_KEYWORD = {
    chung: '서두르기보다 판을 정리할 때 힘이 붙는 해',
    hyung: '미뤄 둔 매듭을 정리할 때 길이 열리는 해',
    pa: '약속과 조건을 글로 남길 때 지켜지는 해',
    hae: '가까운 사이일수록 거리 조절이 힘이 되는 해',
    liuhe: '사람과 인연을 통해 문이 열리는 해',
    banhe: '혼자보다 함께할 때 힘이 붙는 해',
    fanghe: '같은 결의 사람과 속도를 맞추면 편한 해',
    same: '같은 자리에서 한 번 더 다지는 해'
  };
  /* 일지와 부딪힘·합이 없을 때 — 정미(丁) 천간 십성 묶음별 키워드 */
  var SIPSIN_KEYWORD = {
    '비겁': '내 힘으로 밀고 나가되 과열을 피할 때 빛나는 해',
    '식상': '재주와 표현이 밝게 드러나는 해',
    '재성': '들어오는 돈을 잘 지켜야 남는 해',
    '관성': '자리와 이름이 갖춰지는 만큼 책임이 커지는 해',
    '인성': '기댈 곳이 생기고 배움과 준비가 힘이 되는 해'
  };

  function cardKeyword(v, lk) {
    var pool = getPool(null);
    var rel = (lk && lk.iljuKey && pool && pool.ilju && pool.ilju[lk.iljuKey]) ? pool.ilju[lk.iljuKey].year_2027_relation : null;
    if (rel) {
      var codes = String(rel.branch_relation_code || '').split('+');
      var order = ['chung', 'hyung', 'pa', 'hae', 'liuhe', 'banhe', 'fanghe', 'same'];
      for (var i = 0; i < order.length; i++) {
        if (codes.indexOf(order[i]) >= 0 && REL_KEYWORD[order[i]]) return REL_KEYWORD[order[i]];
      }
      if (rel.stem_sipsin_group && SIPSIN_KEYWORD[rel.stem_sipsin_group]) return SIPSIN_KEYWORD[rel.stem_sipsin_group];
    }
    /* 카피 풀이가 없으면 정미년 천간 丁(index 3)을 일간 기준 십성으로 직접 계산 */
    var stem = (v.ilju && v.ilju.stem) || '';
    var idx = STEMS_KO.indexOf(stem);
    if (idx >= 0 && global.JanwolPreview && typeof global.JanwolPreview.sipsinOf === 'function') {
      var grp = SIPSIN_CAT[global.JanwolPreview.sipsinOf(idx, 3)];
      if (grp && SIPSIN_KEYWORD[grp]) return SIPSIN_KEYWORD[grp];
    }
    return '한 해의 흐름을 차분히 정리할 때 힘이 붙는 해';
  }

  function monthCardText(mo) {
    if (!mo) return { big: '—', sub: '' };
    var big = mo.startMonth ? (mo.startMonth + '월') : (mo.labelText || '—');
    var range = monthRangeText(mo);
    var ganji = mo.label ? mo.label + '월' : '';
    return { big: big, sub: [range, ganji].filter(Boolean).join(' · ') };
  }

  function shareCardData(profile) {
    var v = view(profile);
    var lk = lookup(profile);
    var ot = ohangType(v);
    var stem = (v.ilju && v.ilju.stem) || '';
    var el = (v.ilju && v.ilju.stemElement) || '';
    var alias = DAYMASTER_ALIAS[stem] || '내 사주 그대로의 결';
    var aliasSub = [];
    if (stem) aliasSub.push('일간 ' + stem + (el ? ' ' + (EL_HANJA[el] || el) : ''));
    if (v.strength) aliasSub.push(v.strength);
    var t = v.target || {};
    var go = monthCardText(t.go);
    var ca = monthCardText(t.caution);
    var gl = (v.targetGanji && v.targetGanji.label) || '정미';
    return {
      year: v.year,
      ganji: gl,
      eyebrow: v.year + ' ' + gl + '년 · 내 사주 요약',
      alias: alias,
      aliasSub: aliasSub.join(' · '),
      ohangLabel: '나의 오행 성향',
      ohangType: ot ? ot.title : '',
      ohangNote: ot ? ot.nuance : '',
      ohangKey: ot ? ot.key : '',
      keywordLabel: '올해의 한 줄',
      keyword: cardKeyword(v, lk),
      goLabel: '힘을 쓸 달', goMonth: go.big, goSub: go.sub,
      cautionLabel: '조심할 달', cautionMonth: ca.big, cautionSub: ca.sub,
      foot1: '같은 띠라도 8글자에 따라 계절은 달라요.',
      foot2: '무료 8글자 확인 · janwol.pages.dev/preview'
    };
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawSpaced(ctx, text, x, y, spacing, align) {
    var chars = String(text == null ? '' : text).split('');
    var total = 0, i;
    for (i = 0; i < chars.length; i++) total += ctx.measureText(chars[i]).width + spacing;
    total -= spacing;
    var cx = align === 'center' ? x - total / 2 : (align === 'right' ? x - total : x);
    var prevAlign = ctx.textAlign;
    ctx.textAlign = 'left';
    for (i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], cx, y);
      cx += ctx.measureText(chars[i]).width + spacing;
    }
    ctx.textAlign = prevAlign;
    return total;
  }

  function wrapCardText(ctx, text, maxWidth) {
    var lines = [], cur = '';
    var chars = String(text || '').split('');
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (cur && ctx.measureText(cur + ch).width > maxWidth) {
        var sp = cur.lastIndexOf(' ');
        if (sp > 0 && cur.length - sp <= 6) {
          lines.push(cur.slice(0, sp));
          cur = cur.slice(sp + 1) + ch;
        } else {
          lines.push(cur);
          cur = ch === ' ' ? '' : ch;
        }
      } else {
        cur += ch;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawShareCard(canvas, profile) {
    if (!canvas || !canvas.getContext) return null;
    var ctx = canvas.getContext('2d');
    var W = canvas.width || CARD_W, H = canvas.height || CARD_H;
    var d = shareCardData(profile || {});
    var cx = W / 2;

    /* 배경 — 잔월 밤하늘 톤 */
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#121726');
    bg.addColorStop(0.55, '#0d1120');
    bg.addColorStop(1, '#080a10');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    /* 보름달 글로우 + 달 */
    var glow = ctx.createRadialGradient(900, 170, 0, 900, 170, 420);
    glow.addColorStop(0, 'rgba(232, 214, 160, 0.30)');
    glow.addColorStop(0.45, 'rgba(232, 214, 160, 0.08)');
    glow.addColorStop(1, 'rgba(232, 214, 160, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    ctx.beginPath();
    ctx.arc(900, 168, 58, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(244, 233, 200, 0.95)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(900, 168, 78, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(244, 233, 200, 0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    /* 작은 별 — 고정 좌표 */
    var stars = [[150, 330], [250, 118], [420, 92], [610, 138], [700, 88], [960, 330], [110, 520], [985, 520], [180, 880], [930, 930], [130, 1080], [960, 1120]];
    ctx.fillStyle = 'rgba(232, 222, 190, 0.35)';
    for (var si = 0; si < stars.length; si++) {
      ctx.beginPath();
      ctx.arc(stars[si][0], stars[si][1], si % 3 === 0 ? 2.4 : 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    /* 테두리 */
    roundRectPath(ctx, 46, 46, W - 92, H - 92, 30);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.42)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    /* 상단 — 브랜드 · 제목 */
    ctx.textBaseline = 'alphabetic';
    ctx.font = '400 24px ' + CARD_FONT_BODY;
    ctx.fillStyle = '#C8B77C';
    drawSpaced(ctx, 'JANWOL', 110, 122, 8, 'left');
    ctx.font = '400 40px ' + CARD_FONT_DISPLAY;
    ctx.fillStyle = '#F7F3E8';
    ctx.textAlign = 'left';
    ctx.fillText(d.eyebrow, 110, 186);

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(110, 228); ctx.lineTo(W - 110, 228); ctx.stroke();

    /* 일간·오행 별칭 */
    ctx.textAlign = 'center';
    ctx.font = '400 26px ' + CARD_FONT_BODY;
    ctx.fillStyle = '#C8B77C';
    drawSpaced(ctx, '일간 · 오행 별칭', cx, 282, 5, 'center');
    var aliasSize = 80;
    ctx.font = '400 ' + aliasSize + 'px ' + CARD_FONT_DISPLAY;
    while (aliasSize > 48 && ctx.measureText(d.alias).width > 840) {
      aliasSize -= 4;
      ctx.font = '400 ' + aliasSize + 'px ' + CARD_FONT_DISPLAY;
    }
    ctx.fillStyle = '#F7F3E8';
    ctx.fillText(d.alias, cx, 368);
    ctx.font = '400 29px ' + CARD_FONT_BODY;
    ctx.fillStyle = '#9AA1AC';
    ctx.fillText(d.aliasSub, cx, 418);

    ctx.beginPath(); ctx.moveTo(110, 458); ctx.lineTo(W - 110, 458); ctx.stroke();

    /* 나의 오행 성향 — 일간 오행 + 분포에서 뽑은 1줄 (2026-12-28) */
    ctx.font = '400 26px ' + CARD_FONT_BODY;
    ctx.fillStyle = '#C8B77C';
    drawSpaced(ctx, d.ohangLabel || '나의 오행 성향', cx, 512, 5, 'center');
    if (d.ohangType) {
      var otSize = 50;
      ctx.font = '400 ' + otSize + 'px ' + CARD_FONT_DISPLAY;
      while (otSize > 34 && ctx.measureText(d.ohangType).width > 860) {
        otSize -= 2;
        ctx.font = '400 ' + otSize + 'px ' + CARD_FONT_DISPLAY;
      }
      ctx.fillStyle = '#F7F3E8';
      ctx.fillText(d.ohangType, cx, 576);
    }
    if (d.ohangNote) {
      ctx.font = '400 25px ' + CARD_FONT_BODY;
      ctx.fillStyle = '#9AA1AC';
      ctx.fillText(d.ohangNote, cx, 618);
    }

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(110, 658); ctx.lineTo(W - 110, 658); ctx.stroke();

    /* 올해의 한 줄 */
    ctx.font = '400 26px ' + CARD_FONT_BODY;
    ctx.fillStyle = '#C8B77C';
    drawSpaced(ctx, d.keywordLabel, cx, 708, 5, 'center');
    var kwSize = 50, kwLines = [], kwAttempt;
    for (kwAttempt = 0; kwAttempt < 6; kwAttempt++) {
      ctx.font = '400 ' + kwSize + 'px ' + CARD_FONT_DISPLAY;
      kwLines = wrapCardText(ctx, '“' + d.keyword + '”', 860);
      if (kwLines.length <= 2) break;
      kwSize -= 4;
    }
    ctx.fillStyle = '#F7F3E8';
    var lineH = Math.round(kwSize * 1.36);
    var baseY = 772;
    for (var li = 0; li < kwLines.length; li++) ctx.fillText(kwLines[li], cx, baseY + li * lineH);
    var div3 = baseY + (kwLines.length - 1) * lineH + 62;

    ctx.beginPath(); ctx.moveTo(110, div3); ctx.lineTo(W - 110, div3); ctx.stroke();

    /* 힘을 쓸 달 · 조심할 달 */
    var colL = 305, colR = 775;
    ctx.font = '400 28px ' + CARD_FONT_BODY;
    ctx.fillStyle = '#C8B77C';
    drawSpaced(ctx, d.goLabel, colL, div3 + 44, 4, 'center');
    ctx.fillStyle = '#E0A28C';
    drawSpaced(ctx, d.cautionLabel, colR, div3 + 44, 4, 'center');
    ctx.font = '400 88px ' + CARD_FONT_DISPLAY;
    ctx.fillStyle = '#F7F3E8';
    ctx.fillText(d.goMonth, colL, div3 + 132);
    ctx.fillStyle = '#F0C3AC';
    ctx.fillText(d.cautionMonth, colR, div3 + 132);
    ctx.font = '400 24px ' + CARD_FONT_BODY;
    ctx.fillStyle = '#9AA1AC';
    if (d.goSub) ctx.fillText(d.goSub, colL, div3 + 176);
    if (d.cautionSub) ctx.fillText(d.cautionSub, colR, div3 + 176);
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.22)';
    ctx.beginPath(); ctx.moveTo(cx, div3 + 22); ctx.lineTo(cx, div3 + 182); ctx.stroke();

    /* 하단 문구 */
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.2)';
    ctx.beginPath(); ctx.moveTo(110, 1172); ctx.lineTo(W - 110, 1172); ctx.stroke();
    ctx.font = '400 29px ' + CARD_FONT_BODY;
    ctx.fillStyle = '#9AA1AC';
    ctx.fillText(d.foot1, cx, 1220);
    ctx.fillStyle = '#D8C88E';
    ctx.font = '400 30px ' + CARD_FONT_BODY;
    ctx.fillText(d.foot2, cx, 1268);
    return d;
  }

  function shareCardHtml(v) {
    return '' +
      '<section class="jw-rn-sharecard jw-sec" id="jw-rn-sharecard" data-chapter="3" aria-labelledby="jw-rn-sharecard-title">' +
        '<div class="jw-rn-sharecard__head">' +
          '<p class="jw-rn-kicker">공유용 · 한 장 결과 카드</p>' +
          '<h3 id="jw-rn-sharecard-title">내 2027 카드 한 장으로 저장·공유</h3>' +
          '<p>지금 계산한 내 일간\u2060·올해의 한 줄\u2060·힘을 쓸 달\u2060·조심할 달이 그대로 담긴 4:5 카드예요. 생년월일과 이름은 들어가지 않습니다.</p>' +
        '</div>' +
        '<figure class="jw-rn-sharecard__preview">' +
          '<canvas id="jw-share-card-canvas" width="' + CARD_W + '" height="' + CARD_H + '" role="img" aria-label="2027 정미년 내 사주 요약 카드 미리보기"></canvas>' +
        '</figure>' +
        '<div class="jw-rn-sharecard__actions">' +
          '<button type="button" class="jw-rn-sharecard__btn jw-rn-sharecard__btn--save" id="jw-card-save" data-jw-card="save">내 2027 카드 이미지 저장</button>' +
          '<button type="button" class="jw-rn-sharecard__btn jw-rn-sharecard__btn--share" id="jw-card-share" data-jw-card="share" hidden>내 2027 카드 공유하기</button>' +
        '</div>' +
        '<p class="jw-rn-sharecard__note">같은 띠라도 8글자에 따라 계절은 달라요. · 무료 8글자 확인 janwol.pages.dev/preview</p>' +
        '<div class="jw-rn-sharecard__invite" data-jw-ref-invite></div>' +
      '</section>';
  }

  function canWebShareFiles() {
    try {
      if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return false;
      if (typeof navigator.canShare !== 'function') return true;
      var f = new File(['x'], CARD_FILE, { type: 'image/png' });
      return !!navigator.canShare({ files: [f] });
    } catch (e) { return false; }
  }

  function shareCardBlob(cv) {
    return new Promise(function (resolve) {
      if (!cv) { resolve(null); return; }
      try {
        if (cv.toBlob) cv.toBlob(function (b) { resolve(b || null); }, 'image/png');
        else resolve(null);
      } catch (e) { resolve(null); }
    });
  }

  function saveShareCard(profile) {
    track('share_card_click', { extra: 'mode=save' });
    var cv = (typeof document !== 'undefined') ? document.getElementById('jw-share-card-canvas') : null;
    if (!cv) return;
    drawShareCard(cv, profile);
    shareCardBlob(cv).then(function (blob) {
      if (!blob) return;
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = CARD_FILE;
      a.rel = 'noopener'; a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) { /* 무시 */ } }, 4000);
    });
  }

  function shareShareCard(profile) {
    track('share_card_click', { extra: 'mode=share' });
    var cv = (typeof document !== 'undefined') ? document.getElementById('jw-share-card-canvas') : null;
    if (!cv) return;
    drawShareCard(cv, profile);
    shareCardBlob(cv).then(function (blob) {
      if (!blob || typeof navigator === 'undefined' || typeof navigator.share !== 'function') return;
      var payload = {
        title: '2027 정미년 · 내 사주 요약',
        text: '같은 띠라도 8글자에 따라 계절은 달라요. 무료 8글자 확인 → https://janwol.pages.dev/preview/'
      };
      try { payload.files = [new File([blob], CARD_FILE, { type: 'image/png' })]; } catch (e) { /* files 미지원 브라우저 */ }
      try {
        var p = navigator.share(payload);
        if (p && p.catch) p.catch(function () { /* 사용자가 공유 취소 */ });
      } catch (e) { /* 무시 */ }
    });
  }

  function wireShareCard(el, profile) {
    var cv = el.querySelector('#jw-share-card-canvas');
    if (!cv) return;
    drawShareCard(cv, profile);
    try {
      if (typeof document !== 'undefined' && document.fonts && document.fonts.ready && document.fonts.ready.then) {
        document.fonts.ready.then(function () { if (document.body && document.body.contains(cv)) drawShareCard(cv, profile); });
      }
    } catch (e) { /* 무시 */ }
    var shareBtn = el.querySelector('[data-jw-card="share"]');
    if (shareBtn) shareBtn.hidden = !canWebShareFiles();
    var saveBtn = el.querySelector('[data-jw-card="save"]');
    if (saveBtn) saveBtn.addEventListener('click', function () { saveShareCard(profile); });
    if (shareBtn) shareBtn.addEventListener('click', function () { shareShareCard(profile); });
  }

  /* ── 조립 ─────────────────────────────────────────────────────── */
  /* 2026-12-31 (2): 예시 쇼케이스(opts.example) — 급소 카드 헤더에 '예시 명식' 배지를 박아
     실제 본인 사주로 오인되지 않게 한다. 실제 결과(opts.example 없음)는 원문 그대로. */
  function decorateExample(html) {
    /* 2027-01-02 — '예시' 4중 중복 제거: 결과 카드 안 배지·안내줄은 넣지 않는다.
       예시 표시는 히어로 안내 1곳 + '예시 명식의 사주 여덟 글자' 제목 + 고정바 문구로만 남긴다. */
    return html;
  }

  function render(profile, opts) {
    opts = opts || {};
    var v = view(profile);
    var lk = lookup(profile, opts);
    var order = (opts.order && opts.order.length === 4) ? opts.order : DEFAULT_ORDER;
    /* 2027-01-02 CRO(1순위) — 무료 폼 제출 직후 착지 첫 화면에 '가장 조심할 달 결론 + 피할 행동 1줄 + 봉인 11달 칩 + 2,900원 열기 버튼'이 모두 보이게
       주의할 달(一)을 결과 최상단으로 옮기고, 기질(二)·급소 3줄이 그 뒤를 잇는다. */
    var html = '<div class="jw-rn" data-jw-renewal>' +
      cautionHtml(v) +
      ohangHtml(v) +
      gistHtml(v, lk) +
      reviewsHtml() +
      ctaHtml(v, opts) +
      pillarsHtml(v, order) +
      balanceHtml(v) +
      shareCardHtml(v) +
      vaultHtml(v, opts) +
      sampleHtml(v) +
      pathsHtml(v, opts) +
      concernHtml(v, opts) +
      '</div>';
    return opts.example ? decorateExample(html) : html;
  }

  /* 2026-12-31 T5 — 하단 고정 CTA를 계산된 '조심할 달'로 개인화. 값이 없으면 기존 문구 유지.
     2027-01-01 주력 승격: face A(기본)가 40쪽 종합 19,900원이므로 개인화 문구도 40쪽 종합으로 유도한다. */
  function personalizeSticky(profile) {
    var txt = document.querySelector('#jw-sticky-cta .jw-sticky__face--a') || document.querySelector('#jw-sticky-cta .jw-sticky__txt');
    if (!txt || !profile) return;
    var c = profile.target && profile.target.caution;
    var m = c && c.startMonth ? Number(c.startMonth) : 0;
    if (!m || m < 1 || m > 12) return;
    var fp = fullPlanText();
    txt.innerHTML = '<strong class="jw-hl">조심할 달은 ' + esc(m) + '월</strong>. 치고 나갈 달은?<span><strong class="jw-hl">40쪽 종합 ' + esc(fp.price) + '</strong> · <span class="jw-nw">질문 Q1·Q2</span></span>';
  }

  /* 2027-01-02: 예시 상태 고정 CTA — 라벨 '내 사주 무료로 보기'가 실제 동작(무료 생년월일 계산 시트 열기)과 일치한다.
     실제 결과가 나오면 원래 문구로 되돌린 뒤 personalizeSticky 가 조심할 달로 개인화한다. */
  function setStickyExample() {
    var bar = document.getElementById('jw-sticky-cta');
    if (!bar) return;
    var fa = bar.querySelector('.jw-sticky__face--a');
    var fb = bar.querySelector('.jw-sticky__face--b');
    var ba = bar.querySelector('.jw-sticky__btn-a');
    var bb = bar.querySelector('.jw-sticky__btn-b');
    if (fa) {
      if (fa.getAttribute('data-orig') === null) fa.setAttribute('data-orig', fa.innerHTML);
      fa.innerHTML = '예시 명식으로 보는 중<span>생년월일 1칸이면 내 사주로 계산 · 0원</span>';
    }
    if (fb) {
      if (fb.getAttribute('data-orig') === null) fb.setAttribute('data-orig', fb.innerHTML);
      fb.innerHTML = '예시 명식으로 보는 중<span>생년월일 1칸이면 내 사주로 계산 · 0원</span>';
    }
    if (ba) {
      if (ba.getAttribute('data-orig') === null) ba.setAttribute('data-orig', ba.textContent);
      ba.textContent = '내 사주 무료로 보기';
    }
    if (bb) {
      if (bb.getAttribute('data-orig') === null) bb.setAttribute('data-orig', bb.textContent);
      bb.textContent = '내 사주 무료로 보기';
    }
  }
  function restoreSticky() {
    var bar = document.getElementById('jw-sticky-cta');
    if (!bar) return;
    var fa = bar.querySelector('.jw-sticky__face--a');
    var fb = bar.querySelector('.jw-sticky__face--b');
    var ba = bar.querySelector('.jw-sticky__btn-a');
    var bb = bar.querySelector('.jw-sticky__btn-b');
    if (fa && fa.getAttribute('data-orig') !== null) { fa.innerHTML = fa.getAttribute('data-orig'); fa.removeAttribute('data-orig'); }
    if (fb && fb.getAttribute('data-orig') !== null) { fb.innerHTML = fb.getAttribute('data-orig'); fb.removeAttribute('data-orig'); }
    if (ba && ba.getAttribute('data-orig') !== null) { ba.textContent = ba.getAttribute('data-orig'); ba.removeAttribute('data-orig'); }
    if (bb && bb.getAttribute('data-orig') !== null) { bb.textContent = bb.getAttribute('data-orig'); bb.removeAttribute('data-orig'); }
  }

  var exampleViewTracked = false; /* example_showcase_view — 페이지당 1회 */
  function mount(el, profile, opts) {
    if (!el) return null;
    opts = opts || {};
    var isEx = !!opts.example;
    el.innerHTML = render(profile, opts);
    wireConcern(el);
    wireGist(el);
    wireShareCard(el, profile);
    if (isEx) {
      setStickyExample();
    } else {
      restoreSticky();
      personalizeSticky(profile);
    }
    var ot = ohangType(view(profile));
    if (ot) {
      if (isEx) {
        /* 예시 자동 렌더는 saju_type_view 대신 보조 이벤트만 — 실제 계산(preview_start/complete)과 분리 */
        if (!exampleViewTracked) {
          exampleViewTracked = true;
          track('example_showcase_view', { extra: 'element=' + ot.element + ' variant=' + ot.variant });
        }
      } else {
        track('saju_type_view', { extra: 'element=' + ot.element + ' variant=' + ot.variant });
      }
    }
    return el;
  }

  global.JanwolRenewal = {
    VERSION: VERSION,
    setPool: setPool,
    getPool: function () { return state.pool || (global.JANWOL_COPY_POOL || null); },
    lookup: lookup,
    sipsinFocus: sipsinFocus,
    pctParts: pctParts,
    render: render,
    mount: mount,
    cautionHtml: cautionHtml,
    reviewsHtml: reviewsHtml,
    pathsHtml: pathsHtml,
    concernHtml: concernHtml,
    shareCardHtml: shareCardHtml,
    shareCardData: shareCardData,
    drawShareCard: drawShareCard,
    ohangType: ohangType,
    ohangHtml: ohangHtml,
    CARD_SIZE: { width: CARD_W, height: CARD_H, file: CARD_FILE }
  };
})(typeof window !== 'undefined' ? window : this);

