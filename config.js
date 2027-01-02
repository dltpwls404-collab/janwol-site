// ★ 설정 단일 지점 — 이 파일만 고치면 페이지 전체(완료 화면 포함)에 반영됩니다.
window.SAJU_CONFIG = {
  brand: {
    // brand.json(단일 출처)에서 자동 반영됨 — 이 파일을 직접 고치지 말고
    // ../brand.json을 고친 뒤 python tools/sync_brand.py 를 실행할 것.
    name: "잔월",
    tagline: "2027 신년운세 · 5대 고전 정통사주"
  },

  // 상품 사다리 — C(2,900 · 정가 4,900) → A(9,900 · 특가 기간 숨김) → B(19,900 · 정가 24,900)
  // 2026-12-24 연말 첫 주문 특가: C 4,900→2,900, B(40쪽 종합 PDF 업그레이드) 24,900→14,900
  // 2026-12-26 선착순 10명 한정 특가: B(40쪽 종합) 14,900→9,900 — A(고민 처방전 9,900)는 가격이 겹쳐 특가 기간 숨김(hidden:true)
  // 2027-01-01 주력 승격: B(40쪽 종합) 9,900→19,900 (정가 24,900) — /preview/ 1순위 주인공·주력 가격 · GAS v9 FLASH_PRICE=19900 과 일치
  //   복구: flashSale.enabled=false · products.A.hidden 제거 · products.B 14900 / 연말 첫 주문 특가 · preview 쪽 SHOW_SINGLE=true
  flashSale: {
    enabled: true,
    label: "선착순 10명 중 9자리 남음",
    limit: 10,
    remaining: 9 // 2026-12-27 기준 B(40쪽) 1건 판매 → 9자리 남음 — /preview/ 고민별 목차 버튼 문구에 사용, 판매 시 갱신
  },
  products: {
    C: {
      id: "C",
      name: "2027 타이밍 시그널 카드",
      price: 2900,
      regularPrice: 4900,
      saleLabel: "신년 첫 주문 특가",
      pages: "카드 1장",
      desc: "치고 나갈 달 · 조심할 달 · 피할 행동 3줄"
    },
    A: {
      id: "A",
      name: "고민 1개 + 고전 원문 처방전",
      price: 9900,
      hidden: true, // 2026-12-26 특가 기간 숨김(B 9,900과 겹침 방지) — 삭제 아님, 이 줄을 지우면 복구
      pages: "8~10쪽",
      desc: "연애·재회·이직·금전 중 1개 고민 풀이"
    },
    B: {
      id: "B",
      name: "40쪽 종합 + 내 질문 Q1·Q2 전용 풀이",
      price: 19900,
      regularPrice: 24900,
      saleLabel: "선착순 10명 중 9자리 남음",
      pages: "40쪽",
      desc: "5대 고전 40쪽 리포트 + 2027 월별 흐름 별첨 + 질문 Q1·Q2 전용 풀이"
    }
  },

  // 입금 계좌 — 화면에는 신청서를 보낸 뒤 '결제 단계'에서만 나온다(랜딩에는 노출하지 않음).
  bank: {
    bankName: "신한은행",
    accountNumber: "110-654-274368",
    accountHolder: "이@진",
    // 송금 링크(0원 우회) — 값을 넣으면 결제 단계에 '토스로 송금하기' /
    // '카카오페이로 송금하기' 버튼이 그대로 나타난다. 비어 있으면 버튼 없이 계좌 안내만.
    // 토스 앱 → 송금 → 링크 만들기, 카카오페이 → 송금 → 링크 복사 로 만든 URL을 붙여넣으면 된다.
    tossLink: "",
    kakaoPayLink: "https://qr.kakaopay.com/281006011000030970672038"
  },

  // 40쪽 미리보기 — 화면은 web/index.html 의 확대 컷 카드(zoom-*.jpg)를 쓴다.
  preview: {
    totalPages: 40          // 리포트 전체 쪽수(안내 문구용, 월별 흐름 별첨 1쪽 포함)
  },

  delivery: {
    etaText: "입금 확인 후 평균 24시간, 접수 집중 시 최대 48시간 이내 발송."
  },

  // LIVE 접수 피드 + 마감 카운터 (WEB_SHOP_SPEC §9.4)
  // enabled:false → 두 섹션 모두 숨김 / mode:"live" → 실제 접수 API(/api/feed)에서 채움(없으면 숨김)
  // 성함은 '김○○' 마스킹 규칙 고정 — 원문·접수번호는 노출하지 않는다.
  socialProof: {
    enabled: true,
    mode: "demo",             // "demo" | "live"
    demoNote: "※ 예시 화면입니다. 실제 접수가 쌓이면 실제 현황으로 바뀝니다.",
    feed: [
      { nameMasked: "김○○", region: "서울", minutesAgo: 0, product: "B", status: "접수완료" },
      { nameMasked: "이○○", region: "부산", minutesAgo: 3, product: "A", status: "접수완료" },
      { nameMasked: "박○○", region: "경기", minutesAgo: 11, product: "B", status: "처리중" },
      { nameMasked: "정○○", region: "대구", minutesAgo: 26, product: "B", status: "접수완료" },
      { nameMasked: "최○○", region: "인천", minutesAgo: 48, product: "A", status: "접수완료" }
    ],
    capacity: { weekly: 20, taken: 15, label: "이번 주 남은 자리" }
  },

  // 문의처 — /link/ 페이지와 동일한 카카오톡 채널
  contact: {
    kakaoUrl: "https://pf.kakao.com/_zgleX",
    instagramUrl: "https://instagram.com/janwol.saju"
  },

  // 비워두면 같은 출처의 /api/apply 로 전송(PC 로컬 app.py).
  // Google Apps Script 등 외부 엔드포인트를 쓰면 전체 URL과 "gas"를 지정.
  formEndpoint: "https://script.google.com/macros/s/AKfycbyMPO2xngpmCvzGWOB_8JFs_B7k_7j-0Fbrg5oD1i1QVRxI4JqdDKJgkRq4qB5MSXp8yQ/exec",
  endpointType: "gas" // "gas" | "app" | ""
};
