/*!
 * 잔월(janwol) · 2027 정미년 무료 맛보기 → 잠금 해제 위젯  v1.0.0
 * ------------------------------------------------------------------
 * 정적 HTML/CSS/JS 전용. 서버·외부 API·빌드 도구 없이 브라우저에서만 동작합니다.
 *   - 양력/음력 → 양력 변환 (윤달 포함, 1920~2030)
 *   - 연주 간지·띠(12지) 계산 : 입춘(立春) 기준
 *   - 연주 두 글자의 오행 기운
 *   - 2027 정미년(丁未) 지지와의 명리 관계 : 합·충·형·파·해·복음·무난
 *   - 잠금 해제 영역 + 단품/종합 신청 훅(onSelectPlan / 'janwol:selectPlan' 이벤트)
 *
 * 공개 API
 *   JanwolPreview.init(rootEl, options)        위젯 초기화(자동 초기화도 지원)
 *   JanwolPreview.configure({...})             전역 옵션(onSelectPlan 등)
 *   JanwolPreview.computeProfile(input)        계산만 수행(테스트·재사용용)
 *   JanwolPreview.lunarToSolar / solarToLunar / ipchunOf / ganjiOfYear / relationOf
 *   JanwolPreview.PLANS / VERSION / TABLES
 *
 * 달력 데이터 블록은 tools/gen_calendar_tables.py 로 생성됩니다(아래 GENERATED 구간).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.JanwolPreview = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var VERSION = '1.0.0';

  // ==== GENERATED CALENDAR DATA — tools/gen_calendar_tables.py ====
  var LUNAR_TABLE = {
    "1920": { newYear: "0220", leap: 0, months: [29,30,29,29,30,29,29,30,30,29,30,30] },
    "1921": { newYear: "0208", leap: 0, months: [30,29,30,29,29,30,29,29,30,29,30,30] },
    "1922": { newYear: "0128", leap: 5, months: [30,29,30,30,29,29,30,29,29,30,29,30,30] },
    "1923": { newYear: "0216", leap: 0, months: [29,30,30,29,30,29,30,29,30,29,29,30] },
    "1924": { newYear: "0205", leap: 0, months: [30,29,30,29,30,30,29,30,29,30,29,29] },
    "1925": { newYear: "0124", leap: 4, months: [30,29,30,30,29,30,29,30,30,29,30,29,30] },
    "1926": { newYear: "0213", leap: 0, months: [29,29,30,29,30,29,30,30,29,30,30,29] },
    "1927": { newYear: "0202", leap: 0, months: [30,29,29,30,29,30,29,30,30,29,30,30] },
    "1928": { newYear: "0123", leap: 2, months: [29,30,29,29,30,29,29,30,30,29,30,30,30] },
    "1929": { newYear: "0210", leap: 0, months: [29,30,29,29,30,29,29,30,29,30,30,30] },
    "1930": { newYear: "0130", leap: 6, months: [29,30,30,29,29,30,29,29,30,29,30,30,29] },
    "1931": { newYear: "0217", leap: 0, months: [30,30,30,29,29,30,29,29,30,29,30,29] },
    "1932": { newYear: "0206", leap: 0, months: [30,30,30,29,30,29,30,29,29,30,29,30] },
    "1933": { newYear: "0126", leap: 5, months: [29,30,30,29,30,30,29,30,29,30,29,29,30] },
    "1934": { newYear: "0214", leap: 0, months: [29,30,29,30,30,29,30,30,29,30,29,30] },
    "1935": { newYear: "0204", leap: 0, months: [29,29,30,29,30,29,30,30,29,30,30,29] },
    "1936": { newYear: "0124", leap: 3, months: [30,29,29,30,29,30,29,30,29,30,30,30,29] },
    "1937": { newYear: "0211", leap: 0, months: [30,29,29,30,29,29,30,29,30,30,30,29] },
    "1938": { newYear: "0131", leap: 7, months: [30,30,29,29,30,29,29,30,29,30,30,29,30] },
    "1939": { newYear: "0219", leap: 0, months: [30,30,29,29,30,29,29,30,29,30,29,30] },
    "1940": { newYear: "0208", leap: 0, months: [30,30,29,30,29,30,29,29,30,29,30,29] },
    "1941": { newYear: "0127", leap: 6, months: [30,30,29,30,30,29,30,29,29,30,29,30,29] },
    "1942": { newYear: "0215", leap: 0, months: [30,29,30,30,29,30,30,29,30,29,29,30] },
    "1943": { newYear: "0205", leap: 0, months: [29,30,29,30,29,30,30,29,30,30,29,30] },
    "1944": { newYear: "0126", leap: 4, months: [29,29,30,29,30,29,30,29,30,30,29,30,30] },
    "1945": { newYear: "0213", leap: 0, months: [29,29,30,29,29,30,29,30,30,30,29,30] },
    "1946": { newYear: "0202", leap: 0, months: [30,29,29,30,29,29,30,29,30,30,29,30] },
    "1947": { newYear: "0122", leap: 2, months: [30,30,29,29,30,29,29,30,29,30,29,30,30] },
    "1948": { newYear: "0210", leap: 0, months: [30,29,30,29,30,29,29,30,29,30,29,30] },
    "1949": { newYear: "0129", leap: 7, months: [30,30,29,30,29,30,29,29,30,29,30,29,30] },
    "1950": { newYear: "0217", leap: 0, months: [30,29,30,30,29,30,29,29,30,29,30,29] },
    "1951": { newYear: "0206", leap: 0, months: [30,29,30,30,29,30,29,30,29,30,29,30] },
    "1952": { newYear: "0127", leap: 5, months: [29,30,29,30,29,30,30,29,30,29,30,29,30] },
    "1953": { newYear: "0214", leap: 0, months: [29,30,29,29,30,30,29,30,30,29,30,30] },
    "1954": { newYear: "0204", leap: 0, months: [29,29,30,29,29,30,29,30,30,29,30,30] },
    "1955": { newYear: "0124", leap: 3, months: [30,29,29,30,29,29,30,29,30,29,30,30,30] },
    "1956": { newYear: "0212", leap: 0, months: [29,30,29,30,29,29,30,29,30,29,30,30] },
    "1957": { newYear: "0131", leap: 8, months: [30,29,30,29,30,29,29,30,29,30,29,30,30] },
    "1958": { newYear: "0219", leap: 0, months: [29,30,30,29,30,29,29,30,29,30,29,30] },
    "1959": { newYear: "0208", leap: 0, months: [29,30,30,29,30,29,30,29,30,29,30,29] },
    "1960": { newYear: "0128", leap: 6, months: [30,29,30,29,30,30,29,30,29,30,29,30,29] },
    "1961": { newYear: "0215", leap: 0, months: [30,29,30,29,30,29,30,30,29,30,29,30] },
    "1962": { newYear: "0205", leap: 0, months: [29,30,29,29,30,29,30,30,29,30,30,29] },
    "1963": { newYear: "0125", leap: 4, months: [30,29,30,29,29,30,29,30,29,30,30,30,29] },
    "1964": { newYear: "0213", leap: 0, months: [30,29,30,29,29,30,29,30,29,30,30,30] },
    "1965": { newYear: "0202", leap: 0, months: [29,30,29,30,29,29,30,29,29,30,30,30] },
    "1966": { newYear: "0122", leap: 3, months: [29,30,30,29,30,29,29,30,29,29,30,30,29] },
    "1967": { newYear: "0209", leap: 0, months: [30,30,29,30,30,29,29,30,29,30,29,30] },
    "1968": { newYear: "0130", leap: 7, months: [29,30,30,29,30,29,30,29,30,29,30,29,30] },
    "1969": { newYear: "0217", leap: 0, months: [29,30,29,30,29,30,30,29,30,29,30,29] },
    "1970": { newYear: "0206", leap: 0, months: [30,29,29,30,30,29,30,29,30,30,29,30] },
    "1971": { newYear: "0127", leap: 5, months: [29,30,29,29,30,29,30,29,30,30,30,29,30] },
    "1972": { newYear: "0215", leap: 0, months: [29,30,29,29,30,29,30,29,30,30,30,29] },
    "1973": { newYear: "0203", leap: 0, months: [30,29,30,29,29,30,29,29,30,30,30,29] },
    "1974": { newYear: "0123", leap: 4, months: [30,30,29,30,29,29,30,29,29,30,30,29,30] },
    "1975": { newYear: "0211", leap: 0, months: [30,30,29,30,29,29,30,29,29,30,29,30] },
    "1976": { newYear: "0131", leap: 8, months: [30,30,29,30,29,30,29,30,29,30,29,29,30] },
    "1977": { newYear: "0218", leap: 0, months: [30,29,30,30,29,30,29,30,29,30,29,29] },
    "1978": { newYear: "0207", leap: 0, months: [30,30,29,30,29,30,30,29,30,29,30,29] },
    "1979": { newYear: "0128", leap: 6, months: [30,29,29,30,29,30,30,29,30,30,29,30,29] },
    "1980": { newYear: "0216", leap: 0, months: [30,29,29,30,29,30,29,30,30,29,30,30] },
    "1981": { newYear: "0205", leap: 0, months: [29,30,29,29,30,29,29,30,30,29,30,30] },
    "1982": { newYear: "0125", leap: 4, months: [30,29,30,29,29,30,29,29,30,30,29,30,30] },
    "1983": { newYear: "0213", leap: 0, months: [30,29,30,29,29,30,29,29,30,29,30,30] },
    "1984": { newYear: "0202", leap: 10, months: [30,29,30,30,29,29,30,29,29,30,29,30,30] },
    "1985": { newYear: "0220", leap: 0, months: [29,30,30,29,30,29,30,29,29,30,29,30] },
    "1986": { newYear: "0209", leap: 0, months: [29,30,30,29,30,30,29,30,29,30,29,29] },
    "1987": { newYear: "0129", leap: 6, months: [30,29,30,30,29,30,29,30,30,29,30,29,30] },
    "1988": { newYear: "0218", leap: 0, months: [29,29,30,29,30,29,30,30,29,30,30,29] },
    "1989": { newYear: "0206", leap: 0, months: [30,29,29,30,29,30,29,30,30,29,30,30] },
    "1990": { newYear: "0127", leap: 5, months: [29,30,29,29,30,29,29,30,30,29,30,30,30] },
    "1991": { newYear: "0215", leap: 0, months: [29,30,29,29,30,29,29,30,29,30,30,30] },
    "1992": { newYear: "0204", leap: 0, months: [29,30,30,29,29,30,29,29,30,29,30,30] },
    "1993": { newYear: "0123", leap: 3, months: [29,30,30,29,30,29,30,29,29,30,29,30,29] },
    "1994": { newYear: "0210", leap: 0, months: [30,30,30,29,30,29,30,29,29,30,29,30] },
    "1995": { newYear: "0131", leap: 8, months: [29,30,30,29,30,30,29,30,29,30,29,29,30] },
    "1996": { newYear: "0219", leap: 0, months: [29,30,29,30,30,29,30,29,30,30,29,30] },
    "1997": { newYear: "0208", leap: 0, months: [29,29,30,29,30,29,30,30,29,30,30,29] },
    "1998": { newYear: "0128", leap: 5, months: [30,29,29,30,29,29,30,30,29,30,30,30,29] },
    "1999": { newYear: "0216", leap: 0, months: [30,29,29,30,29,29,30,29,30,30,30,29] },
    "2000": { newYear: "0205", leap: 0, months: [30,30,29,29,30,29,29,30,29,30,30,29] },
    "2001": { newYear: "0124", leap: 4, months: [30,30,30,29,29,30,29,29,30,29,30,29,30] },
    "2002": { newYear: "0212", leap: 0, months: [30,30,29,30,29,30,29,29,30,29,30,29] },
    "2003": { newYear: "0201", leap: 0, months: [30,30,29,30,30,29,30,29,29,30,29,30] },
    "2004": { newYear: "0122", leap: 2, months: [29,30,29,30,30,29,30,29,30,29,30,29,30] },
    "2005": { newYear: "0209", leap: 0, months: [29,30,29,30,29,30,30,29,30,30,29,29] },
    "2006": { newYear: "0129", leap: 7, months: [30,29,30,29,30,29,30,29,30,30,29,30,30] },
    "2007": { newYear: "0218", leap: 0, months: [29,29,30,29,29,30,29,30,30,30,29,30] },
    "2008": { newYear: "0207", leap: 0, months: [30,29,29,30,29,29,30,29,30,30,29,30] },
    "2009": { newYear: "0126", leap: 5, months: [30,30,29,29,30,29,29,30,29,30,29,30,30] },
    "2010": { newYear: "0214", leap: 0, months: [30,29,30,29,30,29,29,30,29,30,29,30] },
    "2011": { newYear: "0203", leap: 0, months: [30,29,30,30,29,30,29,29,30,29,30,29] },
    "2012": { newYear: "0123", leap: 3, months: [30,29,30,30,30,29,30,29,29,30,29,30,29] },
    "2013": { newYear: "0210", leap: 0, months: [30,29,30,30,29,30,29,30,29,30,29,30] },
    "2014": { newYear: "0131", leap: 9, months: [29,30,29,30,29,30,29,30,30,29,30,29,30] },
    "2015": { newYear: "0219", leap: 0, months: [29,30,29,29,30,29,30,30,30,29,30,29] },
    "2016": { newYear: "0208", leap: 0, months: [30,29,30,29,29,30,29,30,30,29,30,30] },
    "2017": { newYear: "0128", leap: 5, months: [29,30,29,30,29,29,30,29,30,29,30,30,30] },
    "2018": { newYear: "0216", leap: 0, months: [29,30,29,30,29,29,30,29,30,29,30,30] },
    "2019": { newYear: "0205", leap: 0, months: [30,29,30,29,30,29,29,30,29,30,29,30] },
    "2020": { newYear: "0125", leap: 4, months: [30,29,30,30,29,30,29,29,30,29,30,29,30] },
    "2021": { newYear: "0212", leap: 0, months: [29,30,30,29,30,29,30,29,30,29,30,29] },
    "2022": { newYear: "0201", leap: 0, months: [30,29,30,29,30,30,29,30,29,30,29,30] },
    "2023": { newYear: "0122", leap: 2, months: [29,30,29,30,29,30,29,30,30,29,30,29,30] },
    "2024": { newYear: "0210", leap: 0, months: [29,30,29,29,30,29,30,30,29,30,30,29] },
    "2025": { newYear: "0129", leap: 6, months: [30,29,30,29,29,30,29,30,29,30,30,30,29] },
    "2026": { newYear: "0217", leap: 0, months: [30,29,30,29,29,30,29,30,29,30,30,30] },
    "2027": { newYear: "0207", leap: 0, months: [29,30,29,30,29,29,30,29,29,30,30,30] },
    "2028": { newYear: "0127", leap: 5, months: [29,30,30,29,30,29,29,30,29,29,30,30,29] },
    "2029": { newYear: "0213", leap: 0, months: [30,30,29,30,30,29,29,30,29,29,30,30] },
    "2030": { newYear: "0203", leap: 0, months: [29,30,29,30,30,29,30,29,30,29,30,29] }
  };
  var IPCHUN_TABLE = {
    "1920": "02051124",
    "1921": "02041716",
    "1922": "02042300",
    "1923": "02050451",
    "1924": "02051038",
    "1925": "02041624",
    "1926": "02042224",
    "1927": "02050415",
    "1928": "02051002",
    "1929": "02041555",
    "1930": "02042139",
    "1931": "02050331",
    "1932": "02050922",
    "1933": "02041503",
    "1934": "02042100",
    "1935": "02050246",
    "1936": "02050828",
    "1937": "02041424",
    "1938": "02042013",
    "1939": "02050207",
    "1940": "02050802",
    "1941": "02041342",
    "1942": "02041939",
    "1943": "02050128",
    "1944": "02050709",
    "1945": "02041305",
    "1946": "02041849",
    "1947": "02050036",
    "1948": "02050629",
    "1949": "02041211",
    "1950": "02041812",
    "1951": "02050006",
    "1952": "02050548",
    "1953": "02041143",
    "1954": "02041729",
    "1955": "02042316",
    "1956": "02050510",
    "1957": "02041052",
    "1958": "02041645",
    "1959": "02042236",
    "1960": "02050415",
    "1961": "02041012",
    "1962": "02041605",
    "1963": "02042154",
    "1964": "02050350",
    "1965": "02040931",
    "1966": "02041524",
    "1967": "02042118",
    "1968": "02050257",
    "1969": "02040850",
    "1970": "02041440",
    "1971": "02042021",
    "1972": "02050218",
    "1973": "02040803",
    "1974": "02041359",
    "1975": "02041957",
    "1976": "02050136",
    "1977": "02040729",
    "1978": "02041320",
    "1979": "02041903",
    "1980": "02050058",
    "1981": "02040642",
    "1982": "02041231",
    "1983": "02041825",
    "1984": "02050004",
    "1985": "02040558",
    "1986": "02041156",
    "1987": "02041742",
    "1988": "02042335",
    "1989": "02040522",
    "1990": "02041110",
    "1991": "02041706",
    "1992": "02042247",
    "1993": "02040436",
    "1994": "02041029",
    "1995": "02041609",
    "1996": "02042202",
    "1997": "02040354",
    "1998": "02040947",
    "1999": "02041545",
    "2000": "02042127",
    "2001": "02040314",
    "2002": "02040909",
    "2003": "02041451",
    "2004": "02042043",
    "2005": "02040232",
    "2006": "02040818",
    "2007": "02041412",
    "2008": "02041956",
    "2009": "02040147",
    "2010": "02040746",
    "2011": "02041332",
    "2012": "02041921",
    "2013": "02040111",
    "2014": "02040659",
    "2015": "02041252",
    "2016": "02041837",
    "2017": "02040023",
    "2018": "02040616",
    "2019": "02041200",
    "2020": "02041748",
    "2021": "02032344",
    "2022": "02040537",
    "2023": "02041130",
    "2024": "02041717",
    "2025": "02032302",
    "2026": "02040456",
    "2027": "02041042",
    "2028": "02041628",
    "2029": "02032219",
    "2030": "02040407"
  };
  // ==== END GENERATED CALENDAR DATA ====

  var TABLE_MIN_YEAR = 1920;
  var TABLE_MAX_YEAR = 2030;

  var STEMS = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var STEMS_HANJA = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var BRANCHES_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ZODIAC = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];

  var ELEMENT_NAMES = ['목', '화', '토', '금', '수'];
  var ELEMENT_HANJA = { '목': '木', '화': '火', '토': '土', '금': '金', '수': '水' };
  var STEM_ELEMENT = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수'];
  var BRANCH_ELEMENT = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수'];

  var DEFAULT_TARGET_YEAR = 2027;

  // ---- 12지지 관계 데이터(명리 기본 이론) -------------------------------
  var REL = {
    liuhe: [['자', '축'], ['인', '해'], ['묘', '술'], ['진', '유'], ['사', '신'], ['오', '미']],
    banhe: [['신', '자'], ['자', '진'], ['해', '묘'], ['묘', '미'], ['인', '오'], ['오', '술'], ['사', '유'], ['유', '축']],
    sanhe: [['신', '자', '진'], ['해', '묘', '미'], ['인', '오', '술'], ['사', '유', '축']],
    fanghe: [['인', '묘', '진'], ['사', '오', '미'], ['신', '유', '술'], ['해', '자', '축']],
    chung: [['자', '오'], ['축', '미'], ['인', '신'], ['묘', '유'], ['진', '술'], ['사', '해']],
    xing3: [['인', '사', '신'], ['축', '술', '미']],
    xing2: [['자', '묘']],
    xingSelf: ['진', '오', '유', '해'],
    po: [['자', '유'], ['묘', '오'], ['진', '축'], ['미', '술'], ['인', '해'], ['사', '신']],
    hai: [['자', '미'], ['축', '오'], ['인', '사'], ['묘', '진'], ['신', '해'], ['유', '술']]
  };

  var REL_META = {
    '충': {
      order: 1, tag: '주의', tone: 'caution', title: '충(沖)', label: '충',
      short: '자리나 기준이 바뀌는 흐름',
      description: '정미년의 미(未)와 정면으로 마주 보는 자리입니다. 자리를 옮기거나 기준을 다시 세우는 일이 생기기 쉬운 흐름으로 봅니다.'
    },
    '형': {
      order: 2, tag: '주의', tone: 'caution', title: '형(刑)', label: '형',
      short: '미뤄 둔 매듭을 정리하는 흐름',
      description: '미(未)와 매듭이 되는 자리입니다. 손대지 않고 미뤄 둔 일이 드러나 정리되는 흐름으로 봅니다.'
    },
    '파': {
      order: 3, tag: '주의', tone: 'caution', title: '파(破)', label: '파',
      short: '조건이 어긋나기 쉬운 자리',
      description: '미(未)와 틈이 생기는 자리입니다. 약속과 조건을 말보다 글로 남길 때 편한 흐름으로 봅니다.'
    },
    '해': {
      order: 4, tag: '주의', tone: 'caution', title: '해(害)', label: '해',
      short: '은근히 기운을 나눠 쓰는 자리',
      description: '미(未)와 은근히 기운을 나눠 쓰는 자리입니다. 사람 사이 거리를 조절하는 것이 포인트인 흐름으로 봅니다.'
    },
    '육합': {
      order: 5, tag: '기회', tone: 'good', title: '육합(六合)', label: '육합',
      short: '사람을 통해 문이 열리는 자리',
      description: '미(未)와 서로를 채워 주는 짝입니다. 소개·추천처럼 사람을 통해 일이 들어오는 흐름으로 봅니다.'
    },
    '반합': {
      order: 6, tag: '기회', tone: 'good', title: '반합(半合)', label: '반합',
      short: '함께할 때 힘이 붙는 자리',
      description: '미(未)와 같은 계절의 기운을 나눠 쓰는 사이입니다. 혼자보다 함께할 때 진행이 붙는 흐름으로 봅니다.'
    },
    '삼합': {
      order: 7, tag: '기회', tone: 'good', title: '삼합(三合)의 한 자리', label: '삼합',
      short: '같은 무리의 기운을 나눠 쓰는 자리',
      description: '미(未)와 같은 삼합 무리(亥卯未)의 기운을 나눠 쓰는 자리입니다. 같은 방향의 사람·일과 함께할 때 힘이 붙는 흐름으로 봅니다.'
    },
    '방합': {
      order: 8, tag: '중립', tone: 'neutral', title: '방합(方合)의 한 자리', label: '방합',
      short: '같은 계절의 기운을 함께 쓰는 자리',
      description: '미(未)와 같은 여름 계절의 기운입니다. 무리하게 맞추기보다 자기 속도를 지킬 때 편한 자리로 봅니다.'
    },
    '복음': {
      order: 9, tag: '겹침', tone: 'neutral', title: '복음(伏吟)', label: '복음',
      short: '같은 기운이 겹치는 자리',
      description: '정미년과 같은 미(未)가 겹치는 자리입니다. 익숙한 방식이 그대로 반복되기 쉬운 흐름으로 봅니다.'
    },
    '자형': {
      order: 2, tag: '주의', tone: 'caution', title: '자형(自刑)', label: '자형',
      short: '스스로를 조이는 자리',
      description: '같은 지지가 겹쳐 스스로를 조이기 쉬운 자리입니다. 기준을 낮추고 쉬는 시간을 정해 두는 편이 좋은 흐름으로 봅니다.'
    },
    '무난': {
      order: 10, tag: '중립', tone: 'neutral', title: '특별한 합·충 없음', label: '무난',
      short: '특별한 합·충 없이 지나가는 자리',
      description: '미(未)와 합도 충도 없는 자리입니다. 올해 흐름은 사주 안의 다른 글자가 방향을 정합니다.'
    }
  };

  var PLANS = {
    single: {
      id: 'single',
      productId: 'janwol-2027-single',
      name: '2027 정미년 핵심 흐름',
      shortName: '단품',
      price: 9900,
      priceText: '9,900원',
      currency: 'KRW',
      contents: ['2027 정미년 총론', '월별 조심/기회 달', '개운법']
    },
    full: {
      id: 'full',
      productId: 'janwol-2027-full-39p',
      name: '정통사주 종합 리포트 (39쪽)',
      shortName: '종합 39쪽',
      price: 24900,
      priceText: '24,900원',
      currency: 'KRW',
      pages: 39,
      contents: ['원국·일간·월지 해석', '2027 세운·대운', '재물·관계·건강', '월별 흐름과 개운법']
    }
  };

  var state = {
    onSelectPlan: null,
    orderFormSelector: '[data-janwol-order-form]',
    orderUrl: '',
    targetYear: DEFAULT_TARGET_YEAR
  };

  // ---- 날짜 유틸 -------------------------------------------------------
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function utcDay(y, m, d) { return Math.floor(Date.UTC(y, m - 1, d) / 86400000); }

  function fromUtcDay(n) {
    var dt = new Date(n * 86400000);
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  }

  function daysInSolarMonth(y, m) {
    return new Date(Date.UTC(y, m, 0)).getUTCDate();
  }

  function isValidSolarDate(y, m, d) {
    if (!y || !m || !d) return false;
    if (m < 1 || m > 12 || d < 1) return false;
    return d <= daysInSolarMonth(y, m);
  }

  function parseIsoDate(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
    if (!match) return null;
    var y = +match[1], m = +match[2], d = +match[3];
    if (!isValidSolarDate(y, m, d)) return null;
    return { y: y, m: m, d: d };
  }

  function parseTime(value) {
    var match = /^(\d{1,2}):(\d{2})$/.exec(String(value || '').trim());
    if (!match) return null;
    var h = +match[1], mi = +match[2];
    if (h < 0 || h > 23 || mi < 0 || mi > 59) return null;
    return { h: h, m: mi, text: pad2(h) + ':' + pad2(mi) };
  }

  // ---- 음력 <-> 양력 ---------------------------------------------------
  function lunarYearRow(year) {
    return LUNAR_TABLE[String(year)] || null;
  }

  function lunarMonthTable(year) {
    var row = lunarYearRow(year);
    if (!row) return null;
    var newYear = row.newYear;
    var cursor = utcDay(year, +newYear.slice(0, 2), +newYear.slice(2));
    var leap = row.leap || 0;
    var months = [];
    var idx = 0;
    for (var m = 1; m <= 12; m++) {
      months.push({ month: m, leap: false, start: cursor, days: row.months[idx] });
      cursor += row.months[idx];
      idx += 1;
      if (leap === m) {
        months.push({ month: m, leap: true, start: cursor, days: row.months[idx] });
        cursor += row.months[idx];
        idx += 1;
      }
    }
    return { months: months, nextYearStart: cursor };
  }

  function leapMonthOf(year) {
    var row = lunarYearRow(year);
    return row ? (row.leap || 0) : 0;
  }

  function daysInLunarMonth(year, month, leap) {
    var table = lunarMonthTable(year);
    if (!table) return null;
    for (var i = 0; i < table.months.length; i++) {
      var item = table.months[i];
      if (item.month === month && item.leap === !!leap) return item.days;
    }
    return null;
  }

  /** 음력 -> 양력. 범위 밖이거나 없는 날짜면 null. */
  function lunarToSolar(y, m, d, leap) {
    y = Number(y); m = Number(m); d = Number(d);
    if (!lunarYearRow(y) || m < 1 || m > 12 || d < 1) return null;
    var table = lunarMonthTable(y);
    if (!table) return null;
    for (var i = 0; i < table.months.length; i++) {
      var item = table.months[i];
      if (item.month === m && item.leap === !!leap) {
        if (d > item.days) return null;
        var solar = fromUtcDay(item.start + d - 1);
        return { y: solar.y, m: solar.m, d: solar.d, leap: !!leap };
      }
    }
    return null;
  }

  /** 양력 -> 음력. 범위 밖이면 null. */
  function solarToLunar(y, m, d) {
    if (!isValidSolarDate(y, m, d)) return null;
    var day = utcDay(y, m, d);
    for (var year = Math.min(y, TABLE_MAX_YEAR); year >= TABLE_MIN_YEAR; year--) {
      var table = lunarMonthTable(year);
      if (!table) continue;
      if (day >= table.months[0].start && day < table.nextYearStart) {
        for (var i = table.months.length - 1; i >= 0; i--) {
          var item = table.months[i];
          if (day >= item.start) {
            return { y: year, m: item.month, d: day - item.start + 1, leap: item.leap };
          }
        }
      }
    }
    return null;
  }

  // ---- 입춘 · 연주 -----------------------------------------------------
  /** 해당 연도 입춘 (한국표준시). { month, day, hour, minute } */
  function ipchunOf(year) {
    var raw = IPCHUN_TABLE[String(year)];
    if (!raw) return null;
    return {
      month: +raw.slice(0, 2),
      day: +raw.slice(2, 4),
      hour: +raw.slice(4, 6),
      minute: +raw.slice(6, 8),
      text: pad2(+raw.slice(0, 2)) + '/' + pad2(+raw.slice(2, 4)) + ' ' +
        pad2(+raw.slice(4, 6)) + ':' + raw.slice(6, 8)
    };
  }

  /** 연도(입춘 후 기준) -> 60갑자 연주 */
  function ganjiOfYear(year) {
    var stemIndex = ((year - 4) % 10 + 10) % 10;
    var branchIndex = ((year - 4) % 12 + 12) % 12;
    return {
      year: year,
      stem: STEMS[stemIndex],
      stemHanja: STEMS_HANJA[stemIndex],
      stemIndex: stemIndex,
      stemElement: STEM_ELEMENT[stemIndex],
      branch: BRANCHES[branchIndex],
      branchHanja: BRANCHES_HANJA[branchIndex],
      branchIndex: branchIndex,
      branchElement: BRANCH_ELEMENT[branchIndex],
      label: STEMS[stemIndex] + BRANCHES[branchIndex],
      hanja: STEMS_HANJA[stemIndex] + BRANCHES_HANJA[branchIndex]
    };
  }

  /** 태어난 시각과 입춘 비교: -1(입춘 전), 0(당일·시각 미상), 1(입춘 후) */
  function compareWithIpchun(date, time) {
    var ip = ipchunOf(date.y);
    if (!ip) return 1;
    var birthDay = utcDay(date.y, date.m, date.d);
    var ipDay = utcDay(date.y, ip.month, ip.day);
    if (birthDay < ipDay) return -1;
    if (birthDay > ipDay) return 1;
    if (!time) return 0;
    var birthMin = time.h * 60 + time.m;
    var ipMin = ip.hour * 60 + ip.minute;
    if (birthMin < ipMin) return -1;
    return 1;
  }

  // ---- 12지지 관계 -----------------------------------------------------
  function pairMatches(list, a, b) {
    for (var i = 0; i < list.length; i++) {
      var pair = list[i];
      if (pair.length === 2 &&
        ((pair[0] === a && pair[1] === b) || (pair[0] === b && pair[1] === a))) return true;
    }
    return false;
  }

  function groupContains(groupList, a, b) {
    for (var i = 0; i < groupList.length; i++) {
      var group = groupList[i];
      if (group.indexOf(a) >= 0 && group.indexOf(b) >= 0) return true;
    }
    return false;
  }

  /** 두 지지 사이의 명리 관계 목록(복수 가능). primary 가 대표 관계. */
  function relationOf(branchA, branchB) {
    var a = branchA, b = branchB;
    var found = [];
    function add(type) {
      if (found.indexOf(type) < 0) found.push(type);
    }

    if (a === b) {
      if (REL.xingSelf.indexOf(a) >= 0) add('자형');
      else add('복음');
    } else {
      if (pairMatches(REL.chung, a, b)) add('충');
      if (groupContains(REL.xing3, a, b) || pairMatches(REL.xing2, a, b)) add('형');
      if (pairMatches(REL.po, a, b)) add('파');
      if (pairMatches(REL.hai, a, b)) add('해');
      if (pairMatches(REL.liuhe, a, b)) add('육합');
      if (pairMatches(REL.banhe, a, b)) add('반합');
      if (groupContains(REL.fanghe, a, b)) add('방합');
      if (!found.length && groupContains(REL.sanhe, a, b)) add('삼합');
    }
    if (!found.length) add('무난');

    found.sort(function (x, y) { return REL_META[x].order - REL_META[y].order; });

    var items = found.map(function (type) {
      var meta = REL_META[type];
      return {
        type: type, label: meta.label, tag: meta.tag, tone: meta.tone,
        title: meta.title, short: meta.short, description: meta.description
      };
    });
    var primary = items[0];
    var tones = items.map(function (item) { return item.tone; });
    var tone = primary.tone;
    var label = primary.tag;

    return {
      primary: primary,
      items: items,
      types: items.map(function (item) { return item.type; }),
      tone: tone,
      label: label,
      tag: primary.tag,
      isMixed: items.length > 1,
      tones: tones
    };
  }

  // ---- 프로필 계산 -----------------------------------------------------
  function countElements(ganji) {
    var counts = { '목': 0, '화': 0, '토': 0, '금': 0, '수': 0 };
    counts[ganji.stemElement] += 1;
    counts[ganji.branchElement] += 1;
    return counts;
  }

  function normalizeInput(raw) {
    var input = raw || {};
    return {
      name: String(input.name == null ? '' : input.name).trim(),
      calendar: input.calendar === 'lunar' ? 'lunar' : 'solar',
      solarDate: input.solarDate,
      lunarYear: input.lunarYear,
      lunarMonth: input.lunarMonth,
      lunarDay: input.lunarDay,
      lunarLeap: !!input.lunarLeap,
      timeUnknown: !!input.timeUnknown,
      time: input.time,
      gender: input.gender
    };
  }

  function computeProfile(rawInput) {
    var input = normalizeInput(rawInput);
    var errors = [];

    if (!input.name) {
      errors.push({ field: 'name', message: '이름을 입력해 주세요.' });
    } else if (input.name.length > 20) {
      errors.push({ field: 'name', message: '이름은 20자 이내로 입력해 주세요.' });
    }

    var solar = null;
    var lunar = null;

    if (input.calendar === 'solar') {
      var parsed = parseIsoDate(input.solarDate);
      if (!parsed) {
        errors.push({ field: 'solarDate', message: '생년월일을 선택해 주세요.' });
      } else if (parsed.y < TABLE_MIN_YEAR || parsed.y > TABLE_MAX_YEAR) {
        errors.push({
          field: 'solarDate',
          message: TABLE_MIN_YEAR + '~' + TABLE_MAX_YEAR + '년 출생까지 지원합니다.'
        });
      } else {
        solar = parsed;
      }
      if (solar) {
        // 음력 병기는 참고용이다. 데이터 시작 이전(1920년 1월 초)이면 음력 없이 진행한다.
        lunar = solarToLunar(solar.y, solar.m, solar.d);
      }
    } else {
      var ly = Number(input.lunarYear);
      var lm = Number(input.lunarMonth);
      var ld = Number(input.lunarDay);
      if (!ly || !lm || !ld) {
        errors.push({ field: 'lunarDate', message: '음력 생년월일을 선택해 주세요.' });
      } else if (ly < TABLE_MIN_YEAR || ly > TABLE_MAX_YEAR) {
        errors.push({
          field: 'lunarDate',
          message: TABLE_MIN_YEAR + '~' + TABLE_MAX_YEAR + '년 출생까지 지원합니다.'
        });
      } else {
        var converted = lunarToSolar(ly, lm, ld, input.lunarLeap);
        if (!converted) {
          errors.push({
            field: 'lunarDate',
            message: input.lunarLeap && !leapMonthOf(ly)
              ? ly + '년에는 윤달이 없습니다. 윤달 표시를 해제해 주세요.'
              : '해당 음력 날짜가 없습니다. 윤달 여부와 일수를 확인해 주세요.'
          });
        } else {
          solar = { y: converted.y, m: converted.m, d: converted.d };
          lunar = { y: ly, m: lm, d: ld, leap: !!input.lunarLeap };
        }
      }
    }

    var gender = input.gender === 'male' || input.gender === 'female' ? input.gender : null;
    if (!gender) {
      errors.push({ field: 'gender', message: '성별을 선택해 주세요.' });
    }

    var time = null;
    var timeUnknown = !!input.timeUnknown;
    if (!timeUnknown) {
      var parsedTime = parseTime(input.time);
      if (parsedTime) {
        time = parsedTime;
      } else if (String(input.time || '').trim()) {
        errors.push({ field: 'time', message: '태어난 시간을 24시간 형식으로 입력해 주세요.' });
      } else {
        timeUnknown = true;
      }
    }

    if (errors.length) return { ok: false, errors: errors };

    var ip = ipchunOf(solar.y);
    var cmp = compareWithIpchun(solar, time);
    var yearForGanji = cmp <= 0 ? solar.y - 1 : solar.y;
    var boundary = null;

    if (cmp === 0 && ip) {
      var altYear = solar.y;
      var altGanji = ganjiOfYear(altYear);
      var thisGanji = ganjiOfYear(yearForGanji);
      boundary = {
        isBoundary: true,
        ipchun: ip,
        altGanji: altGanji,
        altZodiac: ZODIAC[altGanji.branchIndex] + '띠',
        baseGanji: thisGanji,
        baseZodiac: ZODIAC[thisGanji.branchIndex] + '띠',
        note: '태어난 날이 입춘(節入) 경계일입니다. 태어난 시각에 따라 연주가 두 가지로 갈립니다 — ' +
          thisGanji.label + '(' + thisGanji.hanja + ') / ' +
          altGanji.label + '(' + altGanji.hanja + ').'
      };
    }

    var yearGanji = ganjiOfYear(yearForGanji);
    var targetYear = state.targetYear || DEFAULT_TARGET_YEAR;
    var targetGanji = ganjiOfYear(targetYear);
    var relation = relationOf(yearGanji.branch, targetGanji.branch);
    var elementCounts = countElements(yearGanji);
    var zodiac = {
      ji: yearGanji.branch,
      hanja: yearGanji.branchHanja,
      animal: ZODIAC[yearGanji.branchIndex],
      name: ZODIAC[yearGanji.branchIndex] + '띠',
      samjae: samjaeInfo(yearGanji.branch),
      alternate: null
    };
    // 설날 기준 띠(일상 표기)와 입춘 기준 연주가 다르면 함께 안내한다.
    var lunarNewYear = lunarYearRow(solar.y) ? lunarToSolar(solar.y, 1, 1, false) : null;
    if (lunarNewYear) {
      var newYearDay = utcDay(lunarNewYear.y, lunarNewYear.m, lunarNewYear.d);
      var birthDay = utcDay(solar.y, solar.m, solar.d);
      var seollalYear = birthDay >= newYearDay ? solar.y : solar.y - 1;
      var seollalGanji = ganjiOfYear(seollalYear);
      if (seollalGanji.branch !== yearGanji.branch) {
        zodiac.alternate = {
          name: ZODIAC[seollalGanji.branchIndex] + '띠',
          ganji: seollalGanji,
          note: '설날 기준으로는 ' + ZODIAC[seollalGanji.branchIndex] + '띠(' + seollalGanji.label + ')예요. ' +
            '사주에서는 입춘 전 출생이라 연주를 ' + yearGanji.label + '(' + yearGanji.hanja + ')로 봅니다.'
        };
      }
    }

    var profile = {
      name: input.name,
      gender: gender,
      genderText: gender === 'female' ? '여성' : '남성',
      calendar: input.calendar,
      solar: solar,
      solarText: solar.y + '년 ' + solar.m + '월 ' + solar.d + '일 (양력)',
      lunar: lunar,
      lunarText: lunar
        ? '음력 ' + lunar.y + '년 ' + (lunar.leap ? '윤' : '') + lunar.m + '월 ' + lunar.d + '일'
        : '',
      time: time ? time.text : null,
      timeKnown: !!time,
      timeText: time ? time.text + ' 출생' : '태어난 시간 모름',
      ipchun: ip,
      boundary: boundary,
      yearGanji: yearGanji,
      zodiac: zodiac,
      elementCounts: elementCounts,
      relation: relation,
      targetYear: targetYear,
      targetGanji: targetGanji,
      teaser: buildTeaser(yearGanji, zodiac, relation, targetGanji, targetYear)
    };
    profile.orderPayload = function (planId) { return buildOrderPayload(profile, planId); };
    return { ok: true, profile: profile };
  }

  var SAMJAE_GROUPS = [
    { branches: ['신', '자', '진'], born: ['원숭이', '쥐', '용'], years: ['인', '묘', '진'] },
    { branches: ['해', '묘', '미'], born: ['돼지', '토끼', '양'], years: ['사', '오', '미'] },
    { branches: ['인', '오', '술'], born: ['호랑이', '말', '개'], years: ['신', '유', '술'] },
    { branches: ['사', '유', '축'], born: ['뱀', '닭', '소'], years: ['해', '자', '축'] }
  ];

  /** 띠가 2027년(정미) 삼재 구간에 있으면 단계(들/눌/날)를 돌려준다. */
  function samjaeInfo(branch) {
    var targetYear = state.targetYear || DEFAULT_TARGET_YEAR;
    var targetBranch = ganjiOfYear(targetYear).branch;
    for (var i = 0; i < SAMJAE_GROUPS.length; i++) {
      var group = SAMJAE_GROUPS[i];
      if (group.branches.indexOf(branch) < 0) continue;
      var idx = group.years.indexOf(targetBranch);
      if (idx < 0) return null;
      var stage = ['들삼재', '눌삼재', '날삼재'][idx];
      var targetGanji = ganjiOfYear(targetYear);
      return {
        stage: stage,
        isLast: idx === 2,
        targetBranch: targetBranch,
        note: targetYear + '년 ' + targetGanji.label + '(' + targetGanji.hanja + ')년은 ' +
          group.born.join('·') + '띠의 ' + stage + '입니다.'
      };
    }
    return null;
  }

  function buildTeaser(ganji, zodiac, relation, targetGanji, targetYear) {
    var tone = relation.primary.tone;
    var yearLine = tone === 'good'
      ? '올해는 먼저 손 내미는 쪽이 흐름을 잡기 쉬운 해예요.'
      : tone === 'caution'
        ? '올해는 속도보다 기한을 정해 두는 쪽이 편한 해예요.'
        : '올해의 방향은 사주 안의 다른 글자가 정하는 자리예요.';
    var elementLine = '연주는 ' + ganji.stem + '(' + ELEMENT_HANJA[ganji.stemElement] + ')·' +
      ganji.branch + '(' + ELEMENT_HANJA[ganji.branchElement] + ') 조합이에요.';
    return zodiac.name + ' · ' + ganji.label + '년생 — ' + targetYear + ' ' +
      targetGanji.label + '년과는 ' + relation.primary.short + '. ' + yearLine + ' ' + elementLine;
  }

  function buildOrderPayload(profile, planId) {
    var plan = PLANS[planId];
    if (!plan) throw new Error('알 수 없는 상품입니다: ' + planId);
    return {
      source: 'janwol-preview-widget',
      version: VERSION,
      plan: plan.id,
      productId: plan.productId,
      productName: plan.name,
      price: plan.price,
      currency: plan.currency,
      createdAt: new Date().toISOString(),
      targetYear: profile.targetYear,
      customer: {
        name: profile.name,
        gender: profile.gender,
        calendar: profile.calendar,
        birthSolar: profile.solar.y + '-' + pad2(profile.solar.m) + '-' + pad2(profile.solar.d),
        birthLunar: profile.lunar
          ? profile.lunar.y + '-' + pad2(profile.lunar.m) + '-' + pad2(profile.lunar.d) + (profile.lunar.leap ? ' (윤달)' : '')
          : '',
        birthTime: profile.timeKnown ? profile.time : '',
        timeKnown: profile.timeKnown
      },
      preview: {
        ganji: profile.yearGanji.label,
        zodiac: profile.zodiac.name,
        relation: profile.relation.primary.label,
        relationTypes: profile.relation.types,
        boundary: !!profile.boundary
      }
    };
  }

  // ---- 렌더링 ----------------------------------------------------------
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function elementBars(counts) {
    var total = 0;
    ELEMENT_NAMES.forEach(function (name) { total += counts[name]; });
    if (!total) total = 1;
    return ELEMENT_NAMES.map(function (name) {
      var value = counts[name];
      var width = Math.round((value / total) * 100);
      return '<div class="jw-bar" data-element="' + name + '">' +
        '<span class="jw-bar__label">' + name + '<em>' + ELEMENT_HANJA[name] + '</em></span>' +
        '<span class="jw-bar__track"><span class="jw-bar__fill" style="width:' + width + '%"></span></span>' +
        '<span class="jw-bar__value">' + value + '</span>' +
        '</div>';
    }).join('');
  }

  function relationBadge(relation) {
    var toneClass = relation.primary.tone === 'good' ? 'jw-tag--good'
      : relation.primary.tone === 'caution' ? 'jw-tag--caution' : 'jw-tag--neutral';
    var mixed = relation.isMixed
      ? '<span class="jw-tag jw-tag--sub">' + relation.types.join(' + ') + '</span>'
      : '';
    return '<span class="jw-tag ' + toneClass + '">' + escapeHtml(relation.label) + '</span>' + mixed;
  }

  function meterHtml(relation) {
    var level = relation.primary.tone === 'good' ? 3 : relation.primary.tone === 'caution' ? 3 : 2;
    var cls = relation.primary.tone === 'good' ? 'is-good' : relation.primary.tone === 'caution' ? 'is-caution' : 'is-neutral';
    var cells = '';
    for (var i = 1; i <= 3; i++) {
      cells += '<span class="jw-meter__cell' + (i <= level ? ' is-on' : '') + '"></span>';
    }
    return '<div class="jw-meter ' + cls + '" aria-hidden="true">' + cells + '</div>';
  }

  function resultHtml(profile) {
    var ganji = profile.yearGanji;
    var relation = profile.relation;
    var boundaryNote = profile.boundary
      ? '<p class="jw-note jw-note--warn" id="jw-boundary-note">' + escapeHtml(profile.boundary.note) +
        ' 정확한 연주는 리포트에서 확정합니다.</p>'
      : '';
    var samjae = profile.zodiac.samjae
      ? '<p class="jw-note">' + escapeHtml(profile.zodiac.samjae.note) + '</p>'
      : '';
    if (profile.zodiac.alternate) {
      samjae += '<p class="jw-note" id="jw-zodiac-alternate">' + escapeHtml(profile.zodiac.alternate.note) + '</p>';
    }

    // 잠금 영역 — 방금 입력한 간지·띠로 개인화한 궁금증 문구 + 모자이크 3줄
    var lockHeadLine = escapeHtml(profile.name) + '님(' + escapeHtml(ganji.label + '년') + ')의 ' +
      profile.targetYear + '년 가장 조심할 달 · 재물 들어오는 달 핵심 3줄이 가려져 있어요';
    var lockList = [
      ['가장 조심할 달', '██월 → ██월'],
      ['재물이 들어오는 달', '██월 · ██월'],
      ['사람 사이가 흔들리는 달', '██월']
    ].map(function (row) {
      return '<li><span>' + row[0] + '</span><span class="jw-blur jw-redact">' + row[1] + '</span></li>';
    }).join('');

    return '' +
      '<div class="jw-free">' +
        '<p class="jw-eyebrow">무료 맛보기 · ' + profile.targetYear + ' ' + escapeHtml(profile.targetGanji.label) + '년</p>' +
        '<div class="jw-free__head">' +
          '<h2 class="jw-free__title">' + escapeHtml(profile.name) + ' 님의 ' + profile.targetYear + '년</h2>' +
          '<button type="button" class="jw-again" data-jw-reset>다시 입력</button>' +
        '</div>' +
        '<p class="jw-free__meta" id="jw-solar-note">' +
          escapeHtml(profile.solarText) + ' · ' + escapeHtml(profile.timeText) +
          (profile.lunarText ? '<br><span class="jw-sub">' + escapeHtml(profile.lunarText) + '</span>' : '') +
        '</p>' +
        '<div class="jw-cards">' +
          '<article class="jw-card">' +
            '<h3>내 띠</h3>' +
            '<p class="jw-card__big" id="jw-out-zodiac">' + escapeHtml(profile.zodiac.name) + '</p>' +
            '<p class="jw-card__sub" id="jw-out-zodiac-sub">' + escapeHtml(ganji.label) + '년생 · ' +
              escapeHtml(ganji.stemHanja + ganji.branchHanja) + '</p>' +
          '</article>' +
          '<article class="jw-card">' +
            '<h3>오행 기운 <span class="jw-card__unit">연주 기준</span></h3>' +
            '<div class="jw-bars" id="jw-out-elements">' + elementBars(profile.elementCounts) + '</div>' +
            '<p class="jw-card__sub">사주 여덟 글자 중 연주 두 글자만 본 값이에요.</p>' +
          '</article>' +
          '<article class="jw-card jw-card--wide">' +
            '<h3>' + profile.targetYear + ' ' + escapeHtml(profile.targetGanji.label) + '년과의 관계</h3>' +
            '<div class="jw-relation">' +
              '<p class="jw-card__big" id="jw-out-relation-title">' + escapeHtml(relation.primary.title) + '</p>' +
              relationBadge(relation) + meterHtml(relation) +
            '</div>' +
            '<p class="jw-relation__desc" id="jw-out-relation-desc">' + escapeHtml(relation.primary.description) + '</p>' +
            (relation.isMixed
              ? '<p class="jw-card__sub">겹치는 관계: ' + escapeHtml(relation.items.map(function (item) {
                  return item.title;
                }).join(' + ')) + '</p>'
              : '') +
          '</article>' +
        '</div>' +
        samjae +
        boundaryNote +
        '<p class="jw-teaser" id="jw-teaser">' + escapeHtml(profile.teaser) + '</p>' +
        '<div class="jw-lock" id="jw-lock">' +
          '<div class="jw-lock__head">' +
            '<span class="jw-lock__icon" aria-hidden="true">🔒</span>' +
            '<div>' +
              '<h3>' + lockHeadLine + '</h3>' +
              '<p>' + profile.targetYear + ' ' + escapeHtml(profile.targetGanji.label) + '년 풀이 · 이름과 이메일 두 칸만 확인하면 바로 열어 드립니다.</p>' +
            '</div>' +
          '</div>' +
          '<ul class="jw-lock__list jw-lock__list--redact" aria-hidden="true">' + lockList + '</ul>' +
          '<div class="jw-plans">' +
            '<button type="button" class="jw-plan" data-jw-plan="single">' +
              '<span class="jw-plan__name">내 ' + profile.targetYear + '년 조심할 달 확인하기' +
                '<span class="jw-plan__price-in">(' + PLANS.single.priceText + ')</span></span>' +
              '<span class="jw-plan__desc">' + escapeHtml(PLANS.single.contents.join(' · ')) + '</span>' +
            '</button>' +
            '<button type="button" class="jw-plan jw-plan--full" data-jw-plan="full">' +
              '<span class="jw-plan__name">39쪽 전체 풀이 열기' +
                '<span class="jw-plan__price-in">(' + PLANS.full.priceText + ')</span></span>' +
              '<span class="jw-plan__desc">39쪽 · ' + escapeHtml(PLANS.full.contents.join(' · ')) + '</span>' +
            '</button>' +
          '</div>' +
          '<p class="jw-lock__note">상품을 고르면 이 화면에서 이름·이메일 두 칸만 확인하고 바로 입금 계좌를 받습니다. ' +
            '생년월일·태어난 시간은 주문에 필요한 범위에서만 사용합니다.</p>' +
        '</div>' +
        '<pre class="jw-order-out" id="jw-order-out" hidden></pre>' +
      '</div>';
  }

  // ---- 주문 연결 -------------------------------------------------------
  function fillOrderForm(form, payload) {
    if (!form) return;
    var values = {
      plan: payload.plan,
      product: payload.productId,
      product_name: payload.productName,
      price: String(payload.price),
      currency: payload.currency,
      name: payload.customer.name,
      gender: payload.customer.gender,
      calendar: payload.customer.calendar,
      birth_solar: payload.customer.birthSolar,
      birth_lunar: payload.customer.birthLunar,
      birth_time: payload.customer.birthTime,
      time_known: payload.customer.timeKnown ? '1' : '0',
      target_year: String(payload.targetYear),
      ganji: payload.preview.ganji,
      zodiac: payload.preview.zodiac,
      relation: payload.preview.relation,
      source: payload.source
    };
    Object.keys(values).forEach(function (key) {
      var field = form.elements ? form.elements[key] : null;
      if (!field) return;
      if (field instanceof Array) {
        for (var i = 0; i < field.length; i++) {
          if (field[i].type === 'radio' || field[i].type === 'checkbox') {
            field[i].checked = field[i].value === values[key];
          } else if (i === 0) {
            field[i].value = values[key];
          }
        }
      } else if (field.type === 'radio' || field.type === 'checkbox') {
        field.checked = String(field.value) === String(values[key]);
      } else {
        field.value = values[key];
      }
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
    });
    form.dispatchEvent(new CustomEvent('janwol:orderFilled', { detail: payload, bubbles: true }));
  }

  function buildOrderUrl(payload, baseUrl) {
    var base = baseUrl || state.orderUrl;
    if (!base) return '';
    var query = [
      ['plan', payload.plan],
      ['product', payload.productId],
      ['price', payload.price],
      ['name', payload.customer.name],
      ['gender', payload.customer.gender],
      ['birth_solar', payload.customer.birthSolar],
      ['birth_time', payload.customer.birthTime],
      ['ganji', payload.preview.ganji],
      ['zodiac', payload.preview.zodiac],
      ['relation', payload.preview.relation],
      ['target_year', payload.targetYear]
    ].map(function (pair) {
      return encodeURIComponent(pair[0]) + '=' + encodeURIComponent(String(pair[1] == null ? '' : pair[1]));
    }).join('&');
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + query;
  }

  // ---- 위젯 초기화 -----------------------------------------------------
  function configure(options) {
    var next = options || {};
    if (typeof next.onSelectPlan === 'function') state.onSelectPlan = next.onSelectPlan;
    if (next.orderFormSelector) state.orderFormSelector = next.orderFormSelector;
    if (typeof next.orderUrl === 'string') state.orderUrl = next.orderUrl;
    if (next.targetYear) state.targetYear = Number(next.targetYear);
    return state;
  }

  function fillSelect(select, from, to, suffix, selected) {
    if (!select) return;
    var html = '';
    for (var v = from; v <= to; v++) {
      html += '<option value="' + v + '"' + (selected === v ? ' selected' : '') + '>' + v + (suffix || '') + '</option>';
    }
    select.innerHTML = html;
  }

  function init(rootEl, options) {
    var root = rootEl || (typeof document !== 'undefined' ? document.querySelector('[data-janwol-widget]') : null);
    if (!root) throw new Error('잔월 위젯 컨테이너([data-janwol-widget])를 찾지 못했습니다.');
    if (root.__janwolInit) return root.__janwolInit;

    configure(options);

    var config = {
      onSelectPlan: options && typeof options.onSelectPlan === 'function' ? options.onSelectPlan : null,
      orderFormSelector: (options && options.orderFormSelector) || state.orderFormSelector,
      orderUrl: (options && options.orderUrl) || state.orderUrl,
      targetYear: Number(root.getAttribute('data-target-year')) || state.targetYear || DEFAULT_TARGET_YEAR
    };
    state.targetYear = config.targetYear;

    var $ = function (id) { return root.querySelector('#' + id) || document.getElementById(id); };
    var form = $('jw-form');
    var errorBox = $('jw-error');
    var resultBox = $('jw-result');
    var orderOut = null;

    var solarPanel = $('jw-solar-date');
    var lunarPanel = $('jw-lunar-panel');
    var lunarYear = $('jw-lunar-year');
    var lunarMonth = $('jw-lunar-month');
    var lunarDay = $('jw-lunar-day');
    var lunarLeap = $('jw-lunar-leap');
    var leapHint = $('jw-leap-hint');
    var timeInput = $('jw-time');
    var timeUnknown = $('jw-time-unknown');

    var current = { profile: null };

    var allYears = [];
    for (var y = TABLE_MAX_YEAR; y >= TABLE_MIN_YEAR; y--) allYears.push(y);
    fillSelect(lunarYear, TABLE_MIN_YEAR, TABLE_MAX_YEAR, '년');
    lunarYear.innerHTML = allYears.map(function (v) {
      return '<option value="' + v + '">' + v + '년</option>';
    }).join('');
    if (lunarYear) lunarYear.value = '1995';
    fillSelect(lunarMonth, 1, 12, '월');
    fillSelect(lunarDay, 1, 30, '일');

    function selectedCalendar() {
      var checked = root.querySelector('input[name="jw-calendar"]:checked');
      return checked ? checked.value : 'solar';
    }

    function selectedGender() {
      var checked = root.querySelector('input[name="jw-gender"]:checked');
      return checked ? checked.value : '';
    }

    function syncCalendarPanels() {
      var isLunar = selectedCalendar() === 'lunar';
      if (solarPanel) solarPanel.closest('[data-jw-panel="solar"]').hidden = isLunar;
      if (lunarPanel) lunarPanel.hidden = !isLunar;
    }

    function syncLeap() {
      if (!lunarYear || !lunarLeap) return;
      var year = Number(lunarYear.value);
      var leap = leapMonthOf(year);
      lunarLeap.disabled = !leap;
      if (!leap) lunarLeap.checked = false;
      if (leapHint) {
        leapHint.textContent = leap
          ? year + '년에는 윤' + leap + '월이 있습니다.'
          : year + '년에는 윤달이 없습니다.';
      }
      syncLunarDays();
    }

    function syncLunarDays() {
      if (!lunarMonth || !lunarDay) return;
      var year = Number(lunarYear.value);
      var month = Number(lunarMonth.value);
      var leap = !!(lunarLeap && lunarLeap.checked);
      var days = daysInLunarMonth(year, month, leap);
      if (!days) return;
      var currentDay = Number(lunarDay.value) || 1;
      fillSelect(lunarDay, 1, days, '일');
      lunarDay.value = String(Math.min(currentDay, days));
    }

    function syncTime() {
      if (!timeInput || !timeUnknown) return;
      var unknown = !!timeUnknown.checked;
      timeInput.disabled = unknown;
      if (unknown) timeInput.value = '';
    }

    function readInput() {
      return {
        name: $('jw-name') ? $('jw-name').value : '',
        calendar: selectedCalendar(),
        solarDate: solarPanel ? solarPanel.value : '',
        lunarYear: lunarYear ? lunarYear.value : '',
        lunarMonth: lunarMonth ? lunarMonth.value : '',
        lunarDay: lunarDay ? lunarDay.value : '',
        lunarLeap: !!(lunarLeap && lunarLeap.checked),
        timeUnknown: !!(timeUnknown && timeUnknown.checked),
        time: timeInput ? timeInput.value : '',
        gender: selectedGender()
      };
    }

    function showErrors(errors) {
      if (!errorBox) return;
      var list = errors.map(function (item) { return '<li>' + escapeHtml(item.message) + '</li>'; }).join('');
      errorBox.innerHTML = '<strong>입력을 확인해 주세요.</strong><ul>' + list + '</ul>';
      errorBox.hidden = false;
    }

    function clearErrors() {
      if (!errorBox) return;
      errorBox.hidden = true;
      errorBox.textContent = '';
    }

    function render() {
      var result = computeProfile(readInput());
      if (!result.ok) {
        showErrors(result.errors);
        if (resultBox) resultBox.hidden = true;
        current.profile = null;
        return null;
      }
      clearErrors();
      current.profile = result.profile;
      if (resultBox) {
        resultBox.innerHTML = resultHtml(result.profile);
        resultBox.hidden = false;
        orderOut = resultBox.querySelector('#jw-order-out');
        try {
          if (resultBox.scrollIntoView) resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (error) { /* 구형 환경 무시 */ }
      }
      if (typeof root.dispatchEvent === 'function') {
        root.dispatchEvent(new CustomEvent('janwol:preview', { detail: result.profile, bubbles: true }));
      }
      return result.profile;
    }

    function selectPlan(planId) {
      var profile = current.profile;
      if (!profile) {
        profile = render();
        if (!profile) return null;
      }
      var payload = buildOrderPayload(profile, planId);
      var orderForm = document.querySelector(config.orderFormSelector);
      if (orderForm) fillOrderForm(orderForm, payload);

      if (orderOut) {
        orderOut.hidden = false;
        orderOut.textContent = JSON.stringify(payload, null, 2);
      }
      if (typeof root.dispatchEvent === 'function') {
        root.dispatchEvent(new CustomEvent('janwol:selectPlan', { detail: payload, bubbles: true }));
      }
      var handler = typeof state.onSelectPlan === 'function' ? state.onSelectPlan : config.onSelectPlan;
      if (typeof handler === 'function') handler(payload, profile);
      var url = buildOrderUrl(payload, config.orderUrl);
      if (url && config.orderUrl) {
        window.location.href = url;
      }
      return payload;
    }

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        render();
      });
    }
    root.addEventListener('click', function (event) {
      var trigger = event.target.closest('[data-jw-plan]');
      if (trigger) {
        event.preventDefault();
        selectPlan(trigger.getAttribute('data-jw-plan'));
        return;
      }
      var resetter = event.target.closest('[data-jw-reset]');
      if (resetter) {
        event.preventDefault();
        if (root.__janwolInit) root.__janwolInit.reset();
        try {
          if (form && form.scrollIntoView) form.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch (error) { /* ignore */ }
      }
    });
    root.addEventListener('change', function (event) {
      var target = event.target;
      if (target.name === 'jw-calendar') { syncCalendarPanels(); syncLeap(); }
      if (target.id === 'jw-lunar-year') syncLeap();
      if (target.id === 'jw-lunar-month' || target.id === 'jw-lunar-leap') syncLunarDays();
      if (target.id === 'jw-time-unknown') syncTime();
    });

    syncCalendarPanels();
    syncLeap();
    syncTime();

    var controller = {
      root: root,
      getProfile: function () { return current.profile; },
      compute: function () { return computeProfile(readInput()); },
      render: render,
      selectPlan: selectPlan,
      reset: function () {
        if (form) form.reset();
        current.profile = null;
        if (resultBox) { resultBox.hidden = true; resultBox.innerHTML = ''; }
        clearErrors();
        syncCalendarPanels();
        syncLeap();
        syncTime();
      }
    };
    root.__janwolInit = controller;
    return controller;
  }

  function autoInit() {
    if (typeof document === 'undefined') return null;
    var run = function () {
      var el = document.querySelector('[data-janwol-widget]');
      if (!el) return null;
      try {
        return init(el);
      } catch (error) {
        if (typeof console !== 'undefined' && console.warn) console.warn('[janwol]', error.message);
        return null;
      }
    };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', run);
      return null;
    }
    return run();
  }

  autoInit();

  return {
    VERSION: VERSION,
    PLANS: PLANS,
    TABLES: { LUNAR: LUNAR_TABLE, IPCHUN: IPCHUN_TABLE, MIN_YEAR: TABLE_MIN_YEAR, MAX_YEAR: TABLE_MAX_YEAR },
    configure: configure,
    init: init,
    autoInit: autoInit,
    computeProfile: computeProfile,
    lunarToSolar: lunarToSolar,
    solarToLunar: solarToLunar,
    leapMonthOf: leapMonthOf,
    daysInLunarMonth: daysInLunarMonth,
    ipchunOf: ipchunOf,
    ganjiOfYear: ganjiOfYear,
    relationOf: relationOf,
    samjaeInfo: samjaeInfo,
    buildOrderUrl: buildOrderUrl
  };
});
