/* ════════════════════════════════════════════════════════════════════════
   잔월 무료 맛보기 리뉴얼 결과 섹션 — window.JanwolRenewal (v1.1.0)
   ──────────────────────────────────────────────────────────────────────
   · 만세력 8글자 표(시·일·월·년) + 오행 밸런스 게이지 + 소름 3줄 급소 카드
     + 2027 가장 조심할 달(무료 공개) + 2027 핵심 달 블러 잠금 2카드
     + 4,900원 시그널 카드 CTA + 상황에 맞게 더 깊이 보는 3가지 길(4,900·9,900·24,900)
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

  var state = { pool: null };

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function has(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }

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
      '<section class="jw-rn-card" id="jw-rn-pillars" aria-labelledby="jw-rn-pillars-title">' +
        '<span class="jw-rn-eyebrow">만세력 · 시·일·월·년</span>' +
        '<h3 class="jw-rn-title" id="jw-rn-pillars-title">여덟 글자 만세력 표</h3>' +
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

    var rows = ELEMENTS.map(function (el) {
      var c = counts[el], pct = pp.pct[el];
      var cls = 'jw-rn-row ' + EL_CLASS[el] + (c === 0 ? ' is-zero' : '') + (top.indexOf(el) >= 0 && max > min ? ' is-top' : '');
      return '<div class="' + cls + '" data-element="' + el + '">' +
        '<span class="jw-rn-row__name">' + el + '<em>' + EL_HANJA[el] + '</em>' +
          (top.indexOf(el) >= 0 && max > min ? '<i class="jw-rn-row__tag">최다</i>' : '') + '</span>' +
        '<span class="jw-rn-track" role="presentation"><span class="jw-rn-fill" style="width:' + pct + '%"></span></span>' +
        '<span class="jw-rn-row__val"><b>' + c + '</b>개<em>' + pct + '%</em></span>' +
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
        parts.push('<b>' + top.join('·') + '</b> 기세가 ' + pp.pct[top[0]] + '%로 가장 세니 ' +
          top.map(function (el) { return EL_KEYWORD[el]; }).join(', ') + ' 쪽으로 힘이 쏠리지 않게 속도를 조절하세요.');
      }
      if (!parts.length) {
        parts.push('다섯 기운이 ' + ELEMENTS.map(function (el) { return el + ' ' + counts[el] + '개'; }).join(' · ') +
          '로 고루 퍼져 있어, 한쪽으로 치우치기보다 균형을 지키는 편이 유리합니다.');
      }
      note = parts.join(' ');
    }

    return '' +
      '<section class="jw-rn-card jw-rn-balance" id="jw-rn-balance" aria-labelledby="jw-rn-balance-title">' +
        '<div class="jw-rn-balance__head">' +
          '<h3 id="jw-rn-balance-title">오행 밸런스 게이지 <span>여덟 글자 기준</span></h3>' +
          '<span class="jw-rn-balance__total">총 <b>' + total + '</b>글자</span>' +
        '</div>' +
        stack +
        '<div class="jw-rn-rows">' + rows + '</div>' +
        '<p class="jw-rn-balance__note">' + note + '</p>' +
      '</section>';
  }

  /* ── ③ 소름 3줄 급소 카드 ─────────────────────────────────────── */
  function gistHtml(v, lk) {
    if (!lk.entry) {
      return '<article class="jw-rn-card jw-rn-gist" id="jw-rn-gist">' +
        '<div class="jw-rn-gist__body">' +
        '<span class="jw-rn-eyebrow">소름 3줄 · 성격·돈 급소</span>' +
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
      ? '<p class="jw-rn-gist__hook"><span>＋</span><b>' + esc(lk.hook.label) + ' 보정 한 줄</b>' + esc(lk.hook.money_pattern) + '</p>'
      : '';

    return '' +
      '<article class="jw-rn-card jw-rn-gist" id="jw-rn-gist" aria-labelledby="jw-rn-gist-title">' +
        '<div class="jw-rn-gist__body">' +
        '<span class="jw-rn-eyebrow">소름 3줄 · 성격·돈 급소</span>' +
        '<h3 class="jw-rn-title" id="jw-rn-gist-title">' + esc(v.name) + ' 님의 급소 3줄</h3>' +
        '<p class="jw-rn-sub">' + subBits.join(' · ') + '</p>' +
        '<ol class="jw-rn-gist__list">' +
          '<li class="jw-rn-gist__item">' +
            '<span class="jw-rn-gist__no" aria-hidden="true">01</span>' +
            '<div><span class="jw-rn-gist__label">타고난 기질 급소</span>' +
            '<p class="jw-rn-gist__text">' + esc(e.personality_weakness) + '</p></div>' +
          '</li>' +
          '<li class="jw-rn-gist__item">' +
            '<span class="jw-rn-gist__no" aria-hidden="true">02</span>' +
            '<div><span class="jw-rn-gist__label">돈 새는 패턴</span>' +
            '<p class="jw-rn-gist__text">' + esc(e.money_pattern) + '</p></div>' +
          '</li>' +
          '<li class="jw-rn-gist__item jw-rn-gist__item--caution">' +
            '<span class="jw-rn-gist__no" aria-hidden="true">03</span>' +
            '<div><span class="jw-rn-gist__label">' + esc(v.year) + ' ' + esc((v.targetGanji && v.targetGanji.label) || '정미') + '년 주의점</span>' +
            '<p class="jw-rn-gist__text">' + esc(e.year_2027_caution) + '</p></div>' +
          '</li>' +
        '</ol>' +
        hookHtml +
        '<p class="jw-rn-gist__src">매칭 키 · ' + esc(lk.source) + '.' + esc(lk.key) + (lk.hookKey ? ' + sipsin_hook.' + esc(lk.hookKey) : '') + '</p>' +
        '</div>' +
      '</article>';
  }

  /* ── ④ 2027 핵심 달 블러 잠금 2카드 ───────────────────────────── */
  function vaultHtml(v, opts) {
    var locked = (opts && opts.locked) || {};
    var money = locked.money || DEFAULT_LOCKED.money;
    var turn = locked.turn || DEFAULT_LOCKED.turn;
    var yr = v.year;
    function card(kind, title, data, teaser) {
      return '' +
        '<article class="jw-rn-lockcard" data-lock="' + kind + '">' +
          '<div class="jw-rn-lockcard__top">' +
            '<span class="jw-rn-lockcard__badge">' + esc(title) + '</span>' +
            '<span class="jw-rn-lockcard__lock" aria-label="잠김">' + LOCK_SVG + '</span>' +
          '</div>' +
          '<div class="jw-rn-lockcard__stage" aria-hidden="true">' +
            '<div class="jw-rn-lockcard__blur" data-jw-rn-blur="' + kind + '">' +
              '<span class="jw-rn-lockcard__month">' + esc(data.month || '○○월') + '</span>' +
              '<span class="jw-rn-lockcard__line">' + esc(data.detail || '') + '</span>' +
            '</div>' +
          '</div>' +
          '<p class="jw-rn-lockcard__teaser">' + teaser + '</p>' +
        '</article>';
    }
    return '' +
      '<section class="jw-rn-vault" id="jw-rn-vault" aria-labelledby="jw-rn-vault-title">' +
        '<div class="jw-rn-vault__head">' +
          '<span class="jw-rn-eyebrow">' + esc(yr) + ' ' + esc((v.targetGanji && v.targetGanji.label) || '정미') + '년 · 잠긴 2가지</span>' +
          '<h3 id="jw-rn-vault-title">돈이 들어오는 달, 최고의 전환점 달</h3>' +
          '<p>무료 결과에서 이 두 가지만 잠겨 있습니다. 4,900원 시그널 카드로 바로 열립니다.</p>' +
        '</div>' +
        '<div class="jw-rn-vault__grid">' +
          card('money', yr + '년 돈 들어오는 달', money, '<b>돈이 들어오는 문</b>이 열리는 달 — 어디서 들어오고 어디로 새는지까지.') +
          card('turn', '최고의 전환점 달', turn, '<b>한 해의 판이 바뀌는 달</b> — 그 달에 시작할 일과 미룰 일을 짚어 드립니다.') +
        '</div>' +
        '<p class="jw-rn-vault__hint">잠금은 <b>4,900원 시그널 카드</b> 열람 화면에서 바로 풀립니다.</p>' +
      '</section>';
  }

  /* ── ⑤ 4,900원 시그널 카드 CTA ─────────────────────────────────
     뮤즈 1차(2026-12-22): 가격 버튼 → '결과 이어보기'. 무료로 공개된 '가장 조심할 달'과
     이어지는 미완성 문장(열린 고리)을 CTA 맨 위에 두고, 신뢰 증거 3줄을 버튼 바로 위에 고정. */
  function ctaLoopLine(v) {
    var c = v.target && v.target.caution;
    var m = (c && c.startMonth) ? c.startMonth + '월' : '';
    if (m) {
      return esc(v.year) + '년 가장 조심할 달은 <b>' + esc(m) + '</b>. 그런데 <b>돈이 붙는 달</b>은 다른 달이고, 그 달에 조심할 한 가지는…';
    }
    return esc(v.year) + '년 <b>돈이 붙는 달</b>은 ○월, 그 달에 조심할 한 가지는…';
  }

  function ctaHtml(v, opts) {
    var yr = v.year;
    var kakao = (opts && opts.kakaoUrl) || '';
    var ctaId = (opts && opts.ctaId) || 'jw-rn-cta'; /* live 스크립트의 #jw-cta-signal 추적·고정 CTA와 연결하려면 ctaId:'jw-cta-signal' */
    return '' +
      '<section class="jw-rn-cta" id="' + esc(ctaId) + '" aria-labelledby="' + esc(ctaId) + '-title">' +
        '<div class="jw-rn-cta__head">' +
          '<span class="jw-rn-cta__badge">STEP 1 · 2027 타이밍 시그널 카드</span>' +
          '<span class="jw-rn-cta__price">4,900원</span>' +
        '</div>' +
        '<p class="jw-rn-cta__loop">' + ctaLoopLine(v) + '</p>' +
        '<h3 class="jw-rn-cta__title" id="' + esc(ctaId) + '-title">4,900원 시그널 카드에서<br>내 12개월 타이밍 바로 열람</h3>' +
        '<ul class="jw-rn-cta__list">' +
          '<li><b>' + esc(yr) + '년 돈 들어오는 달</b> — 언제 들어오고 어디로 새는지</li>' +
          '<li><b>최고의 전환점 달</b> — 그 달에 시작할 일과 미룰 일</li>' +
          '<li><b>피할 행동 3줄</b> — 그 달에 어긋나기 쉬운 선택</li>' +
        '</ul>' +
        '<ul class="jw-rn-cta__proof" aria-label="잔월 신뢰 안내">' +
          '<li><b>전체 풀이 40쪽</b> · 질문 Q1·Q2 전용 풀이 장 포함 <span>(상위 리포트)</span></li>' +
          '<li><b>제작 착수 전 전액 환불</b></li>' +
          '<li><b>맛보기에서 안 맞으면 사지 마세요</b></li>' +
        '</ul>' +
        '<button type="button" class="jw-rn-cta__btn" id="' + esc(ctaId) + '-btn" data-jw-plan="signal">내 ' + esc(yr) + ' 타이밍 카드 열기 · 4,900원</button>' +
        '<p class="jw-rn-cta__helper">생년월일만으로 바로 확인 · 태어난 시간 몰라도 됩니다</p>' +
        '<p class="jw-rn-cta__trust">신청 직후 화면에 <b>입금 계좌가 바로</b> 뜹니다 · 평균 24시간 발송</p>' +
        '<p class="jw-rn-cta__note">이름·이메일 두 칸이면 끝 · 카드 결제 없이 계좌이체로 접수' +
          (kakao ? ' · <a href="' + esc(kakao) + '" target="_blank" rel="noopener">카톡 1:1 문의</a>' : '') + '</p>' +
      '</section>';
  }

  /* ── ④-b 무료 공개: 2027 가장 조심할 달 ──────────────────────────
     live 위젯이 무료로 계산해 주는 조심할 달(profile.target.caution)을
     리뉴얼 카드 톤으로 그대로 보여 줍니다. (히어로·meta·공유 문구가 약속하는 무료 값) */
  function cautionHtml(v) {
    var t = v.target || {};
    var c = t.caution;
    if (!c) return '';
    var yr = v.year;
    var gl = (v.targetGanji && v.targetGanji.label) || '정미';
    var why = '';
    if (c.careWhy && c.careWhy.length && c.careWhy[0] && c.careWhy[0].text) why = c.careWhy[0].text;
    else if (c.headline) why = String(c.headline).replace(/^[^—]*—\s*/, '');
    else why = '겹치는 흐름이 많은 달';
    var month = c.labelText || (yr + '년 ' + (c.startMonth ? c.startMonth + '월' : ''));
    var sub = [c.name || '', c.label ? c.label + '월' : ''].filter(Boolean).join(' · ');
    var span = (c.startText && c.endText) ? (c.startText + ' ~ ' + c.endText) : '';
    return '' +
      '<section class="jw-rn-card jw-rn-caution" id="jw-rn-caution" aria-labelledby="jw-rn-caution-title">' +
        '<span class="jw-rn-eyebrow">' + esc(yr) + ' ' + esc(gl) + '년 · 무료 공개</span>' +
        '<h3 class="jw-rn-title" id="jw-rn-caution-title">가장 조심할 달</h3>' +
        '<p class="jw-rn-caution__month">' + esc(month) + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</p>' +
        '<p class="jw-rn-caution__sub">' + (span ? esc(span) + ' · ' : '') + esc(why) + '</p>' +
        (c.note ? '<p class="jw-rn-caution__note">' + esc(c.note) + '</p>' : '') +
      '</section>';
  }

  /* ── ⑥ 상황에 맞게 더 깊이 보는 3가지 길 (4,900 · 9,900 · 24,900) ──
     상품명·가격·구성은 live 위젯 PLANS(JanwolPreview.PLANS)에서 그대로 읽어
     상세페이지·주문 흐름과 어긋나지 않게 한다. 버튼은 [data-jw-plan] 이라
     위젯의 selectPlan → preview/index.html 의 인라인 접수 폼(고민/질문 포함)이 그대로 뜬다. */
  var PATH_CARDS = [
    { id: 'signal', step: 'STEP 1 · 가볍게', meta: '카드 1장 · 지금 위에서 고른 카드', btn: '4,900원으로 신청하기', cls: 'jw-rn-path--signal' },
    { id: 'single', step: 'STEP 2 · 고민 하나', meta: '8~10쪽 PDF · 연애·재회·이직·금전 중 1가지 고민', btn: '9,900원으로 신청하기', cls: 'jw-rn-path--single' },
    { id: 'full', step: 'STEP 3 · 40쪽 전체 · 추천', meta: '40쪽 PDF · 정통 사주 풀 리포트 + 질문 Q1·Q2 전용 풀이', btn: '24,900원으로 신청하기', cls: 'jw-rn-path--full' }
  ];
  var PATH_FALLBACK = {
    signal: { name: '2027 타이밍 시그널 카드', priceText: '4,900원', contents: ['치고 나갈 달 1개', '조심할 달 1개', '피할 행동 3줄'] },
    single: { name: '고민 1개 + 고전 원문 처방전', priceText: '9,900원', contents: ['연애·재회·이직·금전 중 1개', '고전 원문 + 쉬운 풀이', '2027 월별 흐름'] },
    full: { name: '40쪽 종합 + 내 질문 Q1·Q2 전용 풀이', priceText: '24,900원', contents: ['5대 고전 40쪽 리포트', '2027 월별 흐름 별첨', '질문 Q1·Q2 전용 풀이'] }
  };

  function pathsHtml(v, opts) {
    var live = (global.JanwolPreview && global.JanwolPreview.PLANS) || {};
    var detailHref = (opts && opts.detailHref) || '../#compareSec';
    var cards = PATH_CARDS.map(function (pc) {
      var src = live[pc.id] || {};
      var fb = PATH_FALLBACK[pc.id];
      var name = src.name || fb.name;
      var price = src.priceText || fb.priceText;
      var contents = (src.contents && src.contents.length) ? src.contents : fb.contents;
      var list = contents.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('');
      return '' +
        '<article class="jw-rn-path ' + pc.cls + '" data-path="' + esc(pc.id) + '">' +
          '<div class="jw-rn-path__top">' +
            '<span class="jw-rn-path__step">' + esc(pc.step) + '</span>' +
            '<span class="jw-rn-path__price">' + esc(price) + '</span>' +
          '</div>' +
          '<h4 class="jw-rn-path__name">' + esc(name) + '</h4>' +
          '<p class="jw-rn-path__meta">' + esc(pc.meta) + '</p>' +
          '<ul class="jw-rn-path__list">' + list + '</ul>' +
          '<div class="jw-rn-path__actions">' +
            '<button type="button" class="jw-rn-path__btn" data-jw-plan="' + esc(pc.id) + '">' + esc(pc.btn) + '</button>' +
            '<a class="jw-rn-path__link" href="' + esc(detailHref) + '">상세 비교 보기</a>' +
          '</div>' +
        '</article>';
    }).join('');
    return '' +
      '<section class="jw-rn-more" id="jw-rn-more" aria-labelledby="jw-rn-more-title">' +
        '<div class="jw-rn-more__head">' +
          '<span class="jw-rn-eyebrow">더 깊이 · 상품 3가지 길</span>' +
          '<h3 id="jw-rn-more-title">상황에 맞게 더 깊이 보는 3가지 길</h3>' +
          '<p>가볍게 타이밍만 볼지, 고민 하나를 파고들지, 40쪽 전체를 볼지 고르세요. 어느 쪽이든 이 화면에서 이름·이메일 두 칸으로 바로 접수합니다.</p>' +
        '</div>' +
        '<div class="jw-rn-paths">' + cards + '</div>' +
        '<p class="jw-rn-more__note">모든 상품 공통 · 신청 직후 화면에 <b>입금 계좌가 바로</b> · 평균 24시간 발송 · 제작 착수 전 100% 환불</p>' +
      '</section>';
  }

  /* ── 조립 ─────────────────────────────────────────────────────── */
  function render(profile, opts) {
    opts = opts || {};
    var v = view(profile);
    var lk = lookup(profile, opts);
    var order = (opts.order && opts.order.length === 4) ? opts.order : DEFAULT_ORDER;
    return '<div class="jw-rn" data-jw-renewal>' +
      pillarsHtml(v, order) +
      balanceHtml(v) +
      gistHtml(v, lk) +
      cautionHtml(v) +
      vaultHtml(v, opts) +
      ctaHtml(v, opts) +
      pathsHtml(v, opts) +
      '</div>';
  }

  function mount(el, profile, opts) {
    if (!el) return null;
    el.innerHTML = render(profile, opts);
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
    pathsHtml: pathsHtml
  };
})(typeof window !== 'undefined' ? window : this);

