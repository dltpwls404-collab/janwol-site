/* 무료 맛보기(/preview/) → 신청 폼 이월
 * ------------------------------------------------------------------
 * /preview/ 에서 '단품 9,900원 / 종합 39쪽 24,900원'을 누르면 위젯이
 * sessionStorage('janwol:previewOrder')에 신청 정보를 남기고 이 페이지(#apply)로 옵니다.
 * 여기서 그 값을 읽어 상품·성별·이름·생년월일·태어난 시간을 채웁니다.
 * 생년월일은 URL에 남기지 않습니다(쿼리스트링 사용 안 함).
 */
(function () {
  "use strict";

  var KEY = "janwol:previewOrder";

  function setRadio(name, value) {
    var el = document.querySelector('input[name="' + name + '"][value="' + value + '"]');
    if (!el) return false;
    el.checked = true;
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  function run() {
    var raw = null;
    try { raw = sessionStorage.getItem(KEY); } catch (e) { return; }
    if (!raw) return;
    try { sessionStorage.removeItem(KEY); } catch (e) { /* 무시 */ }

    var d = null;
    try { d = JSON.parse(raw); } catch (e) { return; }
    if (!d) return;

    var form = document.getElementById("apply-form");
    if (!form) return;

    // 1) 상품 — 위젯의 signal/single/full 을 신청서의 C/A/B 로 옮긴다.
    var productMap = { signal: "C", single: "A", full: "B" };
    if (productMap[d.plan]) setRadio("product", productMap[d.plan]);

    // 2) 성별
    if (d.gender === "female") setRadio("gender", "여");
    else if (d.gender === "male") setRadio("gender", "남");

    // 3) 이름
    var nameEl = document.getElementById("name");
    if (nameEl && d.name && !nameEl.value) {
      nameEl.value = d.name;
      nameEl.dispatchEvent(new Event("input", { bubbles: true }));
    }

    // 4) 생년월일 — 위젯이 양력으로 환산한 값을 넣는다(달력 구분도 양력으로).
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.birthSolar || "");
    if (m) {
      var ySel = document.getElementById("bd-year");
      var mSel = document.getElementById("bd-month");
      var dSel = document.getElementById("bd-day");
      if (ySel && mSel && dSel) {
        ySel.value = m[1];
        mSel.value = m[2];
        ySel.dispatchEvent(new Event("change", { bubbles: true }));
        mSel.dispatchEvent(new Event("change", { bubbles: true }));
        dSel.value = m[3];
      }
      setRadio("calendar", "solar");
    }

    // 5) 태어난 시간 — 정확히 아는 경우만 '정확히 입력'으로 채운다.
    if (d.timeKnown && /^\d{2}:\d{2}$/.test(String(d.birthTime || ""))) {
      var mode = document.getElementById("birth_time_mode");
      var timeEl = document.getElementById("birth_time");
      if (mode && timeEl) {
        mode.value = "exact";
        mode.dispatchEvent(new Event("change", { bubbles: true }));
        timeEl.value = d.birthTime;
        timeEl.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }

    // 5-1) 고민 · 질문
    if (d.worry) {
      var worrySel = document.getElementById("worry");
      if (worrySel) {
        if (String(d.worry).indexOf("[기타]") === 0) {
          worrySel.value = "기타";
          var custom = document.getElementById("worry_custom");
          if (custom) custom.value = String(d.worry).replace("[기타]", "").trim();
        } else {
          worrySel.value = d.worry;
        }
        worrySel.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    ["question1", "question2"].forEach(function (key) {
      var el = document.getElementById(key);
      if (el && d[key]) el.value = d[key];
    });

    // 6) 안내 문구 + 신청 폼으로 이동
    var note = document.createElement("p");
    note.className = "preview-prefill-note";
    note.textContent = "무료 맛보기에서 입력한 내용으로 채웠어요. 생년월일은 양력으로 환산해 넣었으니 확인하고 신청서를 보내 주세요.";
    form.parentNode.insertBefore(note, form);

    var apply = document.getElementById("apply");
    if (apply) {
      requestAnimationFrame(function () {
        apply.scrollIntoView({ behavior: "auto", block: "start" });
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
