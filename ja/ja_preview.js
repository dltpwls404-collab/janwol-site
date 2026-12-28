/*!
 * 残月 JANWOL — 日本語版 四柱推命おみくじプレビュー (draft 2026-12-28)
 * ------------------------------------------------------------------
 * 静的 HTML/CSS/JS のみ。サーバー・外部 API・ビルド不要。
 *  - 日柱: 2000-01-07 甲子 の六十干支を基準に算出（23時以降は翌日 = 早子時）
 *  - 年柱: 立春（節入り）基準 / 月柱: 12節気の節入り時刻（韓国標準時）基準
 *  - 時柱: 時支から算出（出生時間が空欄なら時柱なしの6文字）
 *  - 日干（10天干）・五行カウント・2027 丁未年の12節気月スコア
 *    （沖・刑・破・害・六合・半合・方合 ＋ 月干の生克）
 *  - おみくじ風のひとこと・シェアカード（Canvas 1080×1350）
 *
 * 節気テーブルは janwol-site の暦データ（1919–2031・韓国標準時）と同一。
 * 計算ロジックは韓国版 /preview/ の簡易版で、読み物は「参考ツール」のトーン。
 * ------------------------------------------------------------------
 */
(function (global) {
  'use strict';

  var TARGET_YEAR = 2027;

  // ---- 10天干 / 12地支 ------------------------------------------------
  var STEMS = [
    { han: '甲', kana: 'きのえ', el: '木', yang: true },
    { han: '乙', kana: 'きのと', el: '木', yang: false },
    { han: '丙', kana: 'ひのえ', el: '火', yang: true },
    { han: '丁', kana: 'ひのと', el: '火', yang: false },
    { han: '戊', kana: 'つちのえ', el: '土', yang: true },
    { han: '己', kana: 'つちのと', el: '土', yang: false },
    { han: '庚', kana: 'かのえ', el: '金', yang: true },
    { han: '辛', kana: 'かのと', el: '金', yang: false },
    { han: '壬', kana: 'みずのえ', el: '水', yang: true },
    { han: '癸', kana: 'みずのと', el: '水', yang: false }
  ];
  var BRANCHES = [
    { han: '子', kana: 'ね' }, { han: '丑', kana: 'うし' }, { han: '寅', kana: 'とら' },
    { han: '卯', kana: 'う' }, { han: '辰', kana: 'たつ' }, { han: '巳', kana: 'み' },
    { han: '午', kana: 'うま' }, { han: '未', kana: 'ひつじ' }, { han: '申', kana: 'さる' },
    { han: '酉', kana: 'とり' }, { han: '戌', kana: 'いぬ' }, { han: '亥', kana: 'いのしし' }
  ];
  var ZODIAC = ['ねずみ', 'うし', 'とら', 'うさぎ', 'たつ', 'へび', 'うま', 'ひつじ', 'さる', 'とり', 'いぬ', 'いのしし'];
  var ELEMENTS = ['木', '火', '土', '金', '水'];
  var STEM_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];        // 甲乙=木 丙丁=火 戊己=土 庚辛=金 壬癸=水
  var BRANCH_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4]; // 子水 丑土 寅木 卯木 辰土 巳火 午火 未土 申金 酉金 戌土 亥水
  var BRANCH_MAIN_STEM = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8]; // 本気: 子癸 丑己 寅甲 卯乙 辰戊 巳丙 午丁 未己 申庚 酉辛 戌戊 亥壬

  // ---- 12節気（節入り）-----------------------------------------------
  var JIE_NAMES = ['小寒', '立春', '啓蟄', '清明', '立夏', '芒種', '小暑', '立秋', '白露', '寒露', '立冬', '大雪'];
  var JIE_MONTH_BRANCH = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0];
  var JIE_TABLE = {
    "1919":"010617510205053903070005040605280506232106070356070814200808235809090227100917331108201112081237", "1920":"010623400205112603060551040511140506051106060950070720180808055809080826100823291108020412071830", "1921":"010605330204172003061145040517080506110406061541070802060808114309081409100905101108074512080011", "1922":"010611160204230603061733040522570506165206062130070807570808173709082006100911091108134512080610", "1923":"010617130205050003062324040604450506223806070314070813420808232409090157100917031108194012081204", "1924":"010623050205104903060512040510330506042506060901070719290808051209080745100822521108012912071752",
    "1925":"010604530204163603061059040516220506101706061456070801240808110709081340100904471108072612072352", "1926":"010610540204223803061659040522180506160806062041070807050808164409081915100910241108130712080538", "1927":"010616440205043003062250040604060506215306070224070812490808223109090105100916151108185612081126", "1928":"010622310205101603060437040509540506034306060817070718440808042709080701100822091108004912071717", "1929":"010604220204160803061031040515510506094006061410070800310808100809081239100903471108062712072256", "1930":"010610020204215103061616040521370506152606061958070806190808155609081828100909371108122012080450",
    "1931":"010615550205034003062202040603200506210906070141070812050808214409090017100915261108180912081040", "1932":"010621450205092903060349040509060506025506060727070717520808033109080602100821091107234912071618", "1933":"010603230204150903060931040514500506084106061317070723440808092509081157100903031108054212072211", "1934":"010609160204210303061526040520430506143006061901070805240808150309081736100908441108112612080356", "1935":"010615020205024803062110040602260506201206070041070811050808204709082324100914351108171712080944", "1936":"010620460205082903060249040508060506015606060630070716580808024309080520100820321107231412071542",
    "1937":"010602430204142503060844040514010506075006061222070722450808082509081059100902101108045512072126", "1938":"010608310204201403061433040519480506133506061806070804310808141209081648100908011108104812080321", "1939":"010614270205021003062026040601370506192106062351070810180808200309082242100913561108164312080916", "1940":"010620230205080703060223040507340506011606060544070716080808015109080429100819421107222612071457", "1941":"010602030204134903060810040513240506070906061139070722030808074509081023100901381108042412072055", "1942":"010608020204194803061409040519230506130606061732070803510808133009081606100907211108101112080246",
    "1943":"010613540205014003061958040601110506185306062318070809380808191809082155100913101108155812080832", "1944":"010619390205072203060140040506530506003906060510070715360808011809080355100819081107215412071427", "1945":"010601340204131903060737040512510506063606061105070721260808070509080938100900491108033412072007", "1946":"010607160204190303061324040518380506122106061648070803100808125109081527100906401108092712080200", "1947":"010613060205005003061907040600200506180206062231070808550808184009082121100912371108152412080756", "1948":"010619000205064203060057040506090505235206060420070714430808002609080304100818201107210612071337",
    "1949":"010600410204122203060639040511510506053606061006070720310808061409080854100900111108025912071933", "1950":"010606380204182003061235040517440506112406061550070802130808115509081433100905511108084312080121", "1951":"010612300205001303061826040523320506170906062132070807530808173709082018100911361108142612080702", "1952":"010618090205055203060007040505150505225406060320070713440807233009080213100817321107202112071255", "1953":"010600020204114503060602040511120506045206060916070719340808051409080752100823101108020012071836", "1954":"010605450204173003061148040516590506103806061500070801190808105909081337100904571108075012080028",
    "1955":"010611350204231703061730040522380506161706062043070807050808165009081931100910521108134512080622", "1956":"010617300205051103052324040504310505220906060235070712570807224009080118100816351107192512071202", "1957":"010523100204105403060510040510180506035806060824070718480808043209080712100822291108012012071755", "1958":"010605040204164903061104040516120506094906061412070800330808101709081258100904191108071112072349", "1959":"010610580204224203061656040522030506153806062000070806190808160409081847100910091108130212080537", "1960":"010616420205042303052236040503430505212206060148070712120807215909080045100816081107190212071137",
    "1961":"010522420204102203060434040509420506032106060745070718060808034809080629100821501108004612071725", "1962":"010604340204161703061029040515340506090906061331070723510808093309081215100903371108063412072316", "1963":"010610260204220703061617040521180506145106061914070805370808152509081811100909361108123212080512", "1964":"010616220205040403052215040503180505205106060111070711320807211609072359100815211107181512071053", "1965":"010522010204094603060400040509060506024106060702070717210808030409080547100821111108000612071645", "1966":"010603540204153703060951040514560506083006061249070723060808084809081132100902561108055512072237",
    "1967":"010609480204213003061541040520440506141706061836070804530808143409081717100908411108113712080417", "1968":"010615260205030703052117040502200505195506060019070710410807202709072311100814341107172912071008", "1969":"010521160204085803060310040508140506014906060611070716310808021409080455100820161107231112071551", "1970":"010603010204144503060858040514010506073306061152070722100808075409081037100902011108045712072137", "1971":"010608450204202503061434040519360506130806061728070803510808134009081630100907581108105612080335", "1972":"010614410205022003052028040501280505190106052321070709420807192809072215100813411107163912070918",
    "1973":"010520250204080403060212040507130506004606060506070715270808011209080359100819271107222712071510", "1974":"010602190204140003060807040513040506063306061051070721110808065709080945100901141108041712072104", "1975":"010608170204195903061405040519010506122706061642070802590808124409081533100907021108100212080246", "1976":"010613570205013903051948040500460505181406052231070708500807183809072128100812581107155812070840", "1977":"010519510204073303060144040506450506001506060432070714470808003009080315100818431107214512071430", "1978":"010601430204132603060738040512390506060806061023070720360808061709080902100900301108033412072020",
    "1979":"010607310204191203061319040518170506114706061605070802240808121009081459100906301108093212080217", "1980":"010613280205010903051916040500140505174406052203070708230807180809072053100812191107151812070801", "1981":"010519120204065503060105040506050505233406060352070714110807235709080243100818091107210812071351", "1982":"010601020204124503060654040511520506051906060935070719540808054109080831100900021108030412071948", "1983":"010606580204183903061247040517440506111006061525070801430808112909081420100905511108085212080133", "1984":"010612400205001803051824040423220505165006052108070707290807171709072009100811421107144512070728",
    "1985":"010518350204061103060016040505130505224206060259070713180807230409080153100817241107202912071316", "1986":"010600280204120703060612040511060506043006060844070719000808044509080734100823061108021212071900", "1987":"010606130204175103061153040516440506100506061418070800380808102909081324100904591108080512080052", "1988":"010612030204234203051746040422390505160106052014070706320807162009071911100810441107134812070634", "1989":"010517450204052703052334040504290505215306060205070712190807220309080053100816271107193312071220", "1990":"010523330204111403060519040510120506033506060746070718000808034509080637100822131108012312071814",
    "1991":"010605280204170803061112040516040506092606061338070723520808093709081227100904011108070712072356", "1992":"010611080204224803051652040421450505150806051922070705400807152709071818100809511107125712070544", "1993":"010516560204043703052242040503370505210106060115070711320807211709080007100815401107184512071133", "1994":"010522480204103003060437040509310506025406060704070717190808030409080555100821291108003512071722", "1995":"010604340204161203061016040515080506083006061242070723000808085109081148100903271108063512072322", "1996":"010610310204220703051609040421020505142606051840070704590807144809071742100809181107122612070514",
    "1997":"010516240204040103052204040502560505201906060032070710490807203609072328100815051107181412071104", "1998":"010522180204095603060357040508440506020306060613070716300808021909080515100820551108000812071701", "1999":"010604170204155703060957040514440506080006061209070722240808081409081109100902481108055712072247", "2000":"010610000204214003051542040420310505135006051758070704130807140209071659100808381107114812070437", "2001":"010515490204032803052132040502240505194406052353070710060807195209072246100814251107173612071028", "2002":"010521430204092403060327040508180506013706060544070715560808013909080431100820091107232112071614",
    "2003":"010603270204150503060904040513520506071006061119070721350808072409081020100902001108051312072205", "2004":"010609180204205603051455040419430505130206051713070703310807131909071612100807491107105812070348", "2005":"010515020204024303052045040501340505185206052301070709160807190309072156100813331107164212070932", "2006":"010520460204082703060228040507150506003006060436070714510808004009080339100819211107223412071526", "2007":"010602400204141803060817040513040506062006061027070720410808063109080929100901111108042412072114", "2008":"010608240204200003051358040418450505120306051611070702260807121609071514100806561107101012070302",
    "2009":"010514140204014903051947040500330505175006052159070708130807180109072057100812401107155612070852", "2010":"010520080204074703060146040506300505234406060349070714020807234909080244100818261107214212071438", "2011":"010601540204133203060729040512110506052306060927070719410808053309080834100900191108033412072028", "2012":"010607430204192203051321040418050505111906051525070701400807113009071428100806111107092512070218", "2013":"010513330204011303051914040500020505171806052123070707340807172009072016100811581107151312070808", "2014":"010519240204070303060102040505460505225906060303070713140807230209080201100817471107210612071404",
    "2015":"010601200204125803060655040511390506045206060858070719120808050109080759100823421108025812071953", "2016":"010607080204184603051243040417270505104106051448070701030807105209071351100805331107084712070141", "2017":"010512550204003403051832040423170505163006052036070706500807163909071938100811221107143712070732", "2018":"010518480204062803060028040505120505222506060229070712410807223009080129100817141107203112071325", "2019":"010600380204121403060609040510510506040206060806070718200808041209080716100823051108022412071918", "2020":"010606290204180303051156040416380505095106051358070700140807100609071307100804551107081312070109",
    "2021":"010512230203235803051753040422340505154706051951070706050807155309071852100810381107135812070656", "2022":"010518130204055003052343040504200505212506060125070711370807212809080032100816221107194512071246", "2023":"010600040204114203060536040510120506031806060718070717300808032209080626100822151108013512071832", "2024":"010605490204172603051122040416020505090906051309070623190807090909071211100803591107071912070016", "2025":"010511320203231003051707040421480505145606051856070705040807145109071751100809401107130312070604", "2026":"010517220204050103052258040503390505204806060048070710560807204209072340100815281107185112071152",
    "2027":"010523090204104503060439040509170506022406060625070716360808022609080528100821161108003812071737", "2028":"010604540204163003051024040415020505081106051215070622290807082009071121100803081107062612062324", "2029":"010510410203222003051617040420580505140706051809070704220807141109071711100808571107121612070513", "2030":"010516300204040803052202040502400505194506052344070709550807194609072252100814441107180812071107", "2031":"010522220204095703060350040508270506013406060535070715480808014209080449100820421108000512071702"
  };

  // ---- 関係（支の合・沖・刑・破・害）--------------------------------
  var SELF_XING = [4, 6, 9, 11]; // 辰午酉亥
  var REL = {
    liuhe: [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]],
    sanhe: [[8, 0, 4], [11, 3, 7], [2, 6, 10], [5, 9, 1]],
    fanghe: [[2, 3, 4], [5, 6, 7], [8, 9, 10], [11, 0, 1]],
    chung: [[0, 6], [1, 7], [2, 8], [3, 9], [4, 10], [5, 11]],
    xing3: [[2, 5, 8], [1, 10, 7]],
    xing2: [[0, 3]],
    po: [[0, 9], [3, 6], [4, 1], [7, 10], [2, 11], [5, 8]],
    hae: [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]]
  };

  function pairIn(list, a, b) {
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      if (p.length === 2 && ((p[0] === a && p[1] === b) || (p[0] === b && p[1] === a))) return true;
    }
    return false;
  }
  function groupHas(groups, a, b) {
    for (var i = 0; i < groups.length; i++) {
      var g = groups[i];
      if (g.indexOf(a) >= 0 && g.indexOf(b) >= 0) return true;
    }
    return false;
  }
  function relationKinds(a, b) {
    var kinds = {};
    if (a === b) {
      kinds[SELF_XING.indexOf(a) >= 0 ? 'hyung' : 'same'] = true;
      return kinds;
    }
    if (pairIn(REL.chung, a, b)) kinds.chung = true;
    if (groupHas(REL.xing3, a, b) || pairIn(REL.xing2, a, b)) kinds.hyung = true;
    if (pairIn(REL.po, a, b)) kinds.pa = true;
    if (pairIn(REL.hae, a, b)) kinds.hae = true;
    if (pairIn(REL.liuhe, a, b)) kinds.liuhe = true;
    if (groupHas(REL.sanhe, a, b) && !kinds.liuhe) kinds.banhe = true;
    if (groupHas(REL.fanghe, a, b)) kinds.fanghe = true;
    return kinds;
  }

  // ---- 日付ユーティリティ --------------------------------------------
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function utcDay(y, m, d) { return Math.floor(Date.UTC(y, m - 1, d) / 86400000); }
  function fromUtcDay(n) {
    var dt = new Date(n * 86400000);
    return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
  }
  function daysInSolarMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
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

  // ---- 節気 ----------------------------------------------------------
  var JIE_FLAT = null;
  function jieList() {
    if (JIE_FLAT) return JIE_FLAT;
    var list = [];
    var years = Object.keys(JIE_TABLE).map(Number).sort(function (a, b) { return a - b; });
    years.forEach(function (y) {
      var raw = JIE_TABLE[String(y)];
      for (var i = 0; i < 12; i++) {
        var s = raw.substr(i * 8, 8);
        var mo = +s.slice(0, 2), da = +s.slice(2, 4), hh = +s.slice(4, 6), mi = +s.slice(6, 8);
        list.push({
          key: utcDay(y, mo, da) * 1440 + hh * 60 + mi,
          y: y, m: mo, d: da, hh: hh, mm: mi,
          idx: i, name: JIE_NAMES[i], monthBranch: JIE_MONTH_BRANCH[i]
        });
      }
    });
    list.sort(function (a, b) { return a.key - b.key; });
    JIE_FLAT = list;
    return list;
  }
  function jieAt(date, time) {
    var list = jieList();
    var h = time ? time.h : 12, mi = time ? time.m : 0;
    var key = utcDay(date.y, date.m, date.d) * 1440 + h * 60 + mi;
    var lo = 0, hi = list.length - 1, found = null;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if (list[mid].key <= key) { found = list[mid]; lo = mid + 1; }
      else { hi = mid - 1; }
    }
    var sameDay = list.some(function (it) {
      return utcDay(it.y, it.m, it.d) === utcDay(date.y, date.m, date.d);
    });
    return { jie: found, sameDayBoundary: sameDay && !time };
  }
  function ipchunOf(year) {
    var raw = JIE_TABLE[String(year)];
    if (!raw) return null;
    var s = raw.substr(8, 8);
    return { month: +s.slice(0, 2), day: +s.slice(2, 4), hour: +s.slice(4, 6), minute: +s.slice(6, 8) };
  }
  function ganjiOfYear(year) {
    var s = ((year - 4) % 10 + 10) % 10;
    var b = ((year - 4) % 12 + 12) % 12;
    return { year: year, stemIndex: s, branchIndex: b, label: STEMS[s].han + BRANCHES[b].han, zodiac: ZODIAC[b] };
  }
  function compareWithIpchun(date, time) {
    var ip = ipchunOf(date.y);
    if (!ip) return 1;
    var birthDay = utcDay(date.y, date.m, date.d);
    var ipDay = utcDay(date.y, ip.month, ip.day);
    if (birthDay < ipDay) return -1;
    if (birthDay > ipDay) return 1;
    if (!time) return 0;
    return (time.h * 60 + time.m) < (ip.hour * 60 + ip.minute) ? -1 : 1;
  }

  // ---- 四柱 ----------------------------------------------------------
  function computeSaju(input) {
    var solar = input.solar;
    var time = input.time || null;
    var timeKnown = !!time;

    // 年柱 — 立春基準
    var cmp = compareWithIpchun(solar, time);
    var yearForGanji = cmp <= 0 ? solar.y - 1 : solar.y;
    var yearGanji = ganjiOfYear(yearForGanji);

    // 月柱 — 節入り基準
    var jieInfo = jieAt(solar, time);
    var jie = jieInfo.jie;
    var monthBranch = jie ? jie.monthBranch : 2;
    var monthBase = (yearGanji.stemIndex * 2 + 2) % 10;
    var monthOrderFromIn = (monthBranch - 2 + 12) % 12;
    var monthStemIdx = (monthBase + monthOrderFromIn) % 10;

    // 日柱 — 2000-01-07 甲子基準（23時以降は翌日 = 早子時）
    var dayShift = (timeKnown && time.h >= 23) ? 1 : 0;
    var diff = utcDay(solar.y, solar.m, solar.d) - utcDay(2000, 1, 7) + dayShift;
    var dayIdx = ((diff % 60) + 60) % 60;
    var dayStemIdx = dayIdx % 10;
    var dayBranchIdx = dayIdx % 12;

    // 時柱
    var hourStemIdx = null, hourBranchIdx = null;
    if (timeKnown) {
      hourBranchIdx = Math.floor(((time.h + 1) % 24) / 2);
      hourStemIdx = (dayStemIdx * 2 + hourBranchIdx) % 10;
    }

    var pillars = {
      year: { stemIdx: yearGanji.stemIndex, branchIdx: yearGanji.branchIndex },
      month: { stemIdx: monthStemIdx, branchIdx: monthBranch },
      day: { stemIdx: dayStemIdx, branchIdx: dayBranchIdx },
      hour: timeKnown ? { stemIdx: hourStemIdx, branchIdx: hourBranchIdx } : null
    };
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      p.hanja = STEMS[p.stemIdx].han + BRANCHES[p.branchIdx].han;
      p.kana = STEMS[p.stemIdx].kana + '・' + BRANCHES[p.branchIdx].kana;
      p.ganji = p.hanja;
    });

    var counts = { '木': 0, '火': 0, '土': 0, '金': 0, '水': 0 };
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      counts[ELEMENTS[STEM_EL[p.stemIdx]]] += 1;
      counts[ELEMENTS[BRANCH_EL[p.branchIdx]]] += 1;
    });

    // 境界の注意文
    var boundary = null;
    if (cmp === 0) {
      var alt = ganjiOfYear(solar.y);
      boundary = '立春の境界日です。生まれた時刻によって年柱が前の年（' + alt.label + '）と当年（' + yearGanji.label + '）のどちらかになります。';
    }
    if (jieInfo.sameDayBoundary) {
      boundary = (boundary ? boundary + ' ' : '') + '節入りの境界日です。生まれた時刻によって月柱が変わります。';
    }
    if (timeKnown && jie) {
      if (utcDay(jie.y, jie.m, jie.d) === utcDay(solar.y, solar.m, solar.d)) {
        var gap2 = Math.abs((time.h * 60 + time.m) - (jie.hh * 60 + jie.mm));
        if (gap2 <= 30) {
          boundary = '「' + jie.name + '」の節入り日です。生まれた時刻によって月柱が変わります（レポートでは分単位で再確認します）。';
        }
      }
    }
    if (timeKnown) {
      var ip = ipchunOf(solar.y);
      if (ip && utcDay(solar.y, ip.month, ip.day) === utcDay(solar.y, solar.m, solar.d)) {
        var gap = Math.abs((time.h * 60 + time.m) - (ip.hour * 60 + ip.minute));
        if (gap <= 30) boundary = '立春の瞬間から約' + gap + '分の境界出生です。年柱はレポートで再確認します。';
      }
    }

    return {
      yearGanji: yearGanji,
      pillars: pillars,
      elementCounts: counts,
      dayStemIdx: dayStemIdx,
      dayBranchIdx: dayBranchIdx,
      boundary: boundary,
      dayShifted: dayShift > 0,
      timeKnown: timeKnown,
      jie: jie ? { name: jie.name, m: jie.m, d: jie.d, hh: jie.hh, mm: jie.mm } : null
    };
  }

  // ---- 2027 丁未年 12節気月 -----------------------------------------
  var CARE_WEIGHTS = {
    chung: { day: 34, month: 18, year: 13, hour: 10 },
    hyung: { day: 20, month: 11, year: 8, hour: 6 },
    pa: { day: 12, month: 7, year: 5, hour: 4 },
    hae: { day: 10, month: 6, year: 4, hour: 3 }
  };
  var GO_WEIGHTS = {
    liuhe: { day: 22, month: 12, year: 8, hour: 6 },
    banhe: { day: 16, month: 9, year: 6, hour: 5 },
    fanghe: { day: 9, month: 5, year: 4, hour: 3 }
  };
  var POS_JA = { day: '日支', month: '月支', year: '年支', hour: '時支' };
  var REL_JA = { chung: '沖', hyung: '刑', pa: '破', hae: '害', liuhe: '六合', banhe: '半合', fanghe: '方合' };
  var REL_MEANING = {
    chung: '正面からぶつかる月 — 立場・人間関係・条件が同時に動きやすい',
    hyung: '手つかずの結び目が顔を出し、整える月',
    pa: '条件がずれやすい月 — 約束とお金は口約束でなく書面で',
    hae: 'じわりと消耗しやすい月 — 人との距離感を意識して',
    liuhe: '人を通じて扉が開く月 — 紹介が仕事に変わりやすい',
    banhe: '分かち合うと強まる月 — ひとりより、チームで動く',
    fanghe: '同じ季節の気がそろう月 — 自分のペースを保てば楽',
    same: '同じテーマが二度鳴る月 — 繰り返しに気づいて整理する'
  };

  function analyze2027(saju) {
    var yearGanji = ganjiOfYear(TARGET_YEAR); // 丁未
    var targetJi = yearGanji.branchIndex;     // 未 = 7
    var natal = saju.pillars;
    var dayStemIdx = natal.day.stemIdx;
    var dayEl = STEM_EL[dayStemIdx];

    var table = JIE_TABLE[String(TARGET_YEAR)];
    var nextTable = JIE_TABLE[String(TARGET_YEAR + 1)];
    var seq = [];
    for (var k = 1; k <= 11; k++) {
      var raw = table.substr(k * 8, 8);
      seq.push({ y: TARGET_YEAR, mo: +raw.slice(0, 2), da: +raw.slice(2, 4), jieIdx: k, monthBranch: JIE_MONTH_BRANCH[k] });
    }
    var raw0 = nextTable.substr(0, 8);
    seq.push({ y: TARGET_YEAR + 1, mo: +raw0.slice(0, 2), da: +raw0.slice(2, 4), jieIdx: 0, monthBranch: JIE_MONTH_BRANCH[0] });
    var rawEnd = nextTable.substr(1 * 8, 8); // 2028 立春 = 丑月の終わり
    var endBoundary = { mo: +rawEnd.slice(0, 2), da: +rawEnd.slice(2, 4) };

    var months = seq.map(function (cur, i) {
      var nxt = i < 11 ? seq[i + 1] : { y: TARGET_YEAR + 1, mo: endBoundary.mo, da: endBoundary.da };
      var endDay = utcDay(nxt.y, nxt.mo, nxt.da) - 1;
      var endDate = fromUtcDay(endDay);
      var orderFromIn = (cur.monthBranch - 2 + 12) % 12;
      var stemIdx = ((yearGanji.stemIndex * 2 + 2) % 10 + orderFromIn) % 10;
      return {
        no: i + 1,
        jieIdx: cur.jieIdx,
        name: JIE_NAMES[cur.jieIdx],
        startMonth: cur.mo,
        startText: cur.mo + '/' + cur.da,
        endText: endDate.m + '/' + endDate.d,
        branchIdx: cur.monthBranch,
        stemIdx: stemIdx,
        ganji: STEMS[stemIdx].han + BRANCHES[cur.monthBranch].han,
        care: 0, go: 0, dayCare: 0, dayGo: 0,
        careWhy: [], goWhy: [], turning: false
      };
    });

    months.forEach(function (mo) {
      var moBranch = mo.branchIdx;
      ['day', 'month', 'year', 'hour'].forEach(function (pos) {
        var p = natal[pos];
        if (!p) return;
        var nb = p.branchIdx;
        var kinds = relationKinds(nb, moBranch);
        Object.keys(kinds).forEach(function (kind) {
          if (kind === 'same') {
            if (pos === 'day') {
              mo.care += 6;
              mo.careWhy.push({
                text: '日支（' + BRANCHES[nb].han + '）と同じ支が重なる月 — 同じテーマが二度鳴る',
                weight: 6, kind: 'same'
              });
            }
            return;
          }
          var wC = CARE_WEIGHTS[kind];
          if (wC && wC[pos]) {
            mo.care += wC[pos];
            if (pos === 'day') mo.dayCare += wC[pos];
            mo.careWhy.push({
              text: POS_JA[pos] + '（' + BRANCHES[nb].han + '）と' + BRANCHES[moBranch].han + '月が「' + REL_JA[kind] + '」',
              weight: wC[pos], kind: kind
            });
          }
          var wG = GO_WEIGHTS[kind];
          if (wG && wG[pos]) {
            mo.go += wG[pos];
            if (pos === 'day') mo.dayGo += wG[pos];
            mo.goWhy.push({
              text: POS_JA[pos] + '（' + BRANCHES[nb].han + '）と' + BRANCHES[moBranch].han + '月が「' + REL_JA[kind] + '」',
              weight: wG[pos], kind: kind
            });
          }
        });
      });

      // 月干と日干の生克
      var moEl = STEM_EL[mo.stemIdx];
      var moStemHan = STEMS[mo.stemIdx].han;
      if ((moEl + 2) % 5 === dayEl) {
        mo.care += 15;
        mo.careWhy.push({ text: '月干' + moStemHan + 'が日干を抑える月 — 役割や責任が重くなりやすい', weight: 15, kind: 'chung' });
      }
      if ((dayEl + 2) % 5 === moEl) {
        mo.go += 12;
        mo.goWhy.push({ text: '月干' + moStemHan + 'は日干が押し返せる相手 — 努力が通りやすい', weight: 12, kind: 'liuhe' });
      }
      if ((moEl + 1) % 5 === dayEl) {
        mo.go += 13;
        mo.goWhy.push({ text: '月干' + moStemHan + 'が日干を生む月 — 人が助け、学びが入りやすい', weight: 13, kind: 'liuhe' });
      }
      if (moEl === dayEl) { mo.care += 4; mo.go += 4; }

      // 2027年の支・未 と 月支の沖
      if (pairIn(REL.chung, targetJi, moBranch)) {
        mo.care += 7;
        mo.careWhy.push({ text: '2027年の支・未と' + BRANCHES[moBranch].han + '月が沖 — 一年の流れが揺れやすい月', weight: 7, kind: 'chung' });
      }
      mo.careWhy.sort(function (a, b) { return b.weight - a.weight; });
      mo.goWhy.sort(function (a, b) { return b.weight - a.weight; });
      mo.tone = mo.care >= 30 ? 'caution' : (mo.go >= mo.care && mo.go > 0 ? 'good' : 'neutral');
      mo.turning = !!relationKinds(natal.day.branchIdx, moBranch).chung;
    });

    var caution = null, best = null;
    months.forEach(function (mo) {
      if (!caution) { caution = mo; return; }
      var d1 = mo.dayCare * 100 + mo.care, d0 = caution.dayCare * 100 + caution.care;
      if (d1 > d0) caution = mo;
    });
    months.forEach(function (mo) {
      if (!best) { best = mo; return; }
      var d1 = mo.dayGo * 100 + mo.go, d0 = best.dayGo * 100 + best.go;
      if (d1 > d0) best = mo;
    });
    if (best && caution && best.no === caution.no) {
      var alt = null;
      months.forEach(function (mo) {
        if (mo.no === caution.no) return;
        if (!alt) { alt = mo; return; }
        var d1 = mo.dayGo * 100 + mo.go, d0 = alt.dayGo * 100 + alt.go;
        if (d1 > d0) alt = mo;
      });
      if (alt) best = alt;
    }
    if (caution && caution.care <= 0) caution = null;
    if (best && best.go <= 0) best = null;

    if (caution) {
      var ctop = caution.careWhy[0];
      caution.why = (ctop ? ctop.text + '。' : '') + (REL_MEANING[(ctop && ctop.kind) || 'chung'] || '');
    }
    if (best) {
      var gtop = best.goWhy[0];
      best.why = (gtop ? gtop.text + '。' : '') + (REL_MEANING[(gtop && gtop.kind) || 'liuhe'] || '');
    }

    var turningMonths = months.filter(function (m) { return m.turning; });
    return {
      year: TARGET_YEAR,
      ganji: yearGanji,
      months: months,
      caution: caution,
      go: best,
      turningMonths: turningMonths
    };
  }

  // ---- 十神（通変星）-------------------------------------------------
  function tenGod(dayIdx, otherIdx) {
    var meEl = STEM_EL[dayIdx], otEl = STEM_EL[otherIdx];
    var same = (dayIdx % 2) === (otherIdx % 2);
    var d = (otEl - meEl + 5) % 5;
    if (d === 0) return same ? '比肩' : '劫財';
    if (d === 1) return same ? '食神' : '傷官';
    if (d === 2) return same ? '偏財' : '正財';
    if (d === 3) return same ? '偏官' : '正官';
    return same ? '偏印' : '正印';
  }

  // ---- おみくじ（日干10タイプ・五行・2027年の関係から）---------------
  var DAY_LINE = [
    'まっすぐ伸びる大樹のあなた。2027年は、表現と発信が形になりやすい年。言葉にしたことを磨くほど、次の芽が出ます。',
    'しなやかな蔦のあなた。2027年は、楽しく続けられることが実りやすい年。好きなことを細く長く積むほど、形になります。',
    '朝日のあなた。2027年は、仲間と競い合うほどエネルギーが回る年。ひとりで抱えず、分け合うと流れが良くなります。',
    '灯火のあなた。2027年は、自分のペースを取り戻す年。まわりに合わせすぎず、小さな灯を絶やさないことが力になります。',
    '大きな山のあなた。2027年は、学び・資格・助けが味方になる年。受け取ることを遠慮せず、支えを糧にできます。',
    '畑の土のあなた。2027年は、ひとり集中して深掘りしたことが実る年。直感と工夫を信じて、自分のやり方を磨いて。',
    '研がれた鋼のあなた。2027年は、役割と責任が評価に変わる年。約束を守り、積み上げるほど強くなります。',
    '宝石のあなた。2027年は、プレッシャーが磨きになる年。守るべきものを一つに絞ると、場での存在感が出ます。',
    '大きな川のあなた。2027年は、コツコツ積む数字が味方になる年。お金と時間の使い方を見直すと、流れが良くなります。',
    '雨露のあなた。2027年は、人との交流から思わぬチャンスが転がり込む年。心地よい縁を大切に、広げすぎないこと。'
  ];
  var KEYWORD_TEXT = {
    '転機': '転機 — 環境や役割が入れ替わりやすい年。守るものを一つ決めて動くと◎',
    '追い風': '追い風 — 人との縁と追い風月を活かして、一歩踏み出しやすい年',
    '調整': '調整 — 足りない五行を日常に足すと、流れが整う年',
    '充電': '充電 — まず自分を満たす年。焦らず、学びと休息を優先',
    '種まき': '種まき — 小さく試して、続くものを残す年'
  };
  var EL_ADVICE = { '木': '朝の散歩・緑・紙のノート', '火': '日光・湯船・発信', '土': '規則的な食事・掃除・散歩', '金': '片付け・帳簿・言葉を整える', '水': '水分・睡眠・読書' };

  function buildOmikuji(saju, target) {
    var dayStemIdx = saju.dayStemIdx;
    var dayBranchIdx = saju.dayBranchIdx;
    var dayEl = STEM_EL[dayStemIdx];
    var counts = saju.elementCounts;
    var total = 0;
    ELEMENTS.forEach(function (el) { total += counts[el]; });

    var supportEls = [ELEMENTS[dayEl], ELEMENTS[(dayEl + 4) % 5]]; // 比劫 + 印（自分を生む五行）
    var supportCount = counts[supportEls[0]] + counts[supportEls[1]];

    var tgYear = tenGod(dayStemIdx, 3);  // 2027年干 丁
    var tgBranch = tenGod(dayStemIdx, 5); // 未の本気 己

    var score = 0;
    if (supportCount * 2 >= total) score += 2;
    else if (supportCount * 3 >= total) score += 1;
    else if (supportCount <= 1) score -= 1;
    if (['正官', '正印', '正財', '食神'].indexOf(tgYear) >= 0) score += 1;

    var rel = relationKinds(dayBranchIdx, 7); // 日支と 2027年支・未
    if (rel.liuhe || rel.banhe || rel.fanghe) score += 2;
    if (rel.chung) score -= 2;
    if (rel.hyung || rel.pa || rel.hae) score -= 1;
    if (target.caution && target.go) {
      if (target.go.go > target.caution.care) score += 1;
      else if (target.caution.care > target.go.go) score -= 1;
    }

    var grade;
    if (score >= 4) grade = '大吉';
    else if (score >= 2) grade = '中吉';
    else if (score >= 0) grade = '小吉';
    else grade = '注意';

    var turning = !!rel.chung;
    var missing = ELEMENTS.filter(function (el) { return counts[el] === 0; });

    var keyword;
    if (turning || ['傷官', '偏官', '劫財'].indexOf(tgYear) >= 0) keyword = '転機';
    else if (score >= 2) keyword = '追い風';
    else if (missing.length) keyword = '調整';
    else if (supportCount <= 1) keyword = '充電';
    else keyword = '種まき';

    // 足りない五行（いちばん少ない五行）
    var weak = ELEMENTS[0];
    ELEMENTS.forEach(function (el) { if (counts[el] < counts[weak]) weak = el; });
    var strong = ELEMENTS[0];
    ELEMENTS.forEach(function (el) { if (counts[el] > counts[strong]) strong = el; });

    var elNote;
    if (missing.length) {
      elNote = '足りない五行: ' + missing.join('・') + '。いちばん少ない「' + weak + '」を日常に足すなら、' + EL_ADVICE[weak] + '。強めは「' + strong + '」です。';
    } else {
      elNote = '五行はそろっています。いちばん少ない「' + weak + '」を日常に足すなら、' + EL_ADVICE[weak] + '。いちばん多いのは「' + strong + '」です。';
    }

    return {
      grade: grade,
      keyword: keyword,
      keywordText: KEYWORD_TEXT[keyword],
      dayLine: DAY_LINE[dayStemIdx],
      elNote: elNote,
      weak: weak,
      strong: strong,
      tgYear: tgYear,
      tgBranch: tgBranch,
      supportCount: supportCount,
      totalChars: total,
      score: score,
      relWithYearBranch: rel
    };
  }

  // ---- 描画（DOM）----------------------------------------------------
  function el(id) { return document.getElementById(id); }

  function monthShort(m) { return m.startMonth + '月（' + m.name + '月・' + m.ganji + '）'; }

  function render(saju, target, omk) {
    var dateText = saju._dateText || '';
    var pillars = saju.pillars;

    // メタ
    var meta = dateText + (saju.timeKnown ? ' ' + saju._timeText : '・時間不明') + ' 生まれ · 四柱 ';
    meta += [pillars.year.hanja, pillars.month.hanja, pillars.day.hanja, pillars.hour ? pillars.hour.hanja : '—'].join(' ');
    el('ja-result-meta').textContent = meta;

    // おみくじ
    var st = el('ja-stamp');
    st.textContent = omk.grade;
    st.className = 'jw-stamp ' + (omk.grade === '注意' ? 'is-caution' : 'is-good');

    var dm = el('ja-daymaster');
    dm.innerHTML = '';
    dm.appendChild(document.createTextNode(STEMS[saju.dayStemIdx].han + '（' + STEMS[saju.dayStemIdx].kana + '）'));
    var small = document.createElement('small');
    small.textContent = '日干 · ' + ELEMENTS[STEM_EL[saju.dayStemIdx]] + 'の' + (STEMS[saju.dayStemIdx].yang ? '陽' : '陰') + ' · ' + pillars.day.hanja + '日';
    dm.appendChild(small);

    el('ja-line').textContent = omk.dayLine;
    var kw = el('ja-keyword-note');
    if (kw) kw.textContent = omk.keywordText;

    var tags = el('ja-tags');
    tags.innerHTML = '';
    function addTag(text, cls) {
      var s = document.createElement('span');
      s.className = 'jw-tag' + (cls ? ' ' + cls : '');
      s.textContent = text;
      tags.appendChild(s);
    }
    addTag('キーワード：' + omk.keyword, omk.keyword === '転機' ? 'jw-tag--turn' : '');
    addTag('補いたい五行：' + omk.weak, 'jw-tag--el');
    addTag('2027年の通変星：' + omk.tgYear, 'jw-tag--el');

    // 五行バー
    var bars = el('ja-bars');
    bars.innerHTML = '';
    var maxCount = 1;
    ELEMENTS.forEach(function (e) { if (saju.elementCounts[e] > maxCount) maxCount = saju.elementCounts[e]; });
    ELEMENTS.forEach(function (e) {
      var row = document.createElement('div');
      row.className = 'jw-bar';
      var label = document.createElement('span');
      label.className = 'jw-bar__label';
      label.innerHTML = e + '<em>' + [ 'もく', 'か', 'つち', 'こん', 'すい' ][ELEMENTS.indexOf(e)] + '</em>';
      var track = document.createElement('span');
      track.className = 'jw-bar__track';
      var fill = document.createElement('span');
      fill.className = 'jw-bar__fill el-' + ['wood', 'fire', 'earth', 'metal', 'water'][ELEMENTS.indexOf(e)];
      fill.style.width = Math.round((saju.elementCounts[e] / maxCount) * 100) + '%';
      track.appendChild(fill);
      var val = document.createElement('span');
      val.className = 'jw-bar__value';
      val.textContent = String(saju.elementCounts[e]);
      row.appendChild(label); row.appendChild(track); row.appendChild(val);
      bars.appendChild(row);
    });
    el('ja-el-note').textContent = omk.elNote;

    // 四柱
    var pw = el('ja-pillars');
    pw.innerHTML = '';
    var kinds = [['year', '年柱'], ['month', '月柱'], ['day', '日柱'], ['hour', '時柱']];
    kinds.forEach(function (pair) {
      var k = pair[0], label = pair[1];
      var p = pillars[k];
      var cell = document.createElement('div');
      cell.className = 'jw-pillar' + (k === 'day' ? ' jw-pillar--day' : '') + (!p ? ' jw-pillar--unknown' : '');
      var kindEl = document.createElement('span');
      kindEl.className = 'jw-pillar__kind';
      kindEl.textContent = label;
      var han = document.createElement('span');
      han.className = 'jw-pillar__hanja';
      han.textContent = p ? p.hanja : '不明';
      var kana = document.createElement('span');
      kana.className = 'jw-pillar__kana';
      if (p) kana.innerHTML = STEMS[p.stemIdx].kana + '<br>' + BRANCHES[p.branchIdx].kana;
      else kana.textContent = '時間なし';
      cell.appendChild(kindEl); cell.appendChild(han); cell.appendChild(kana);
      pw.appendChild(cell);
    });

    var bNote = el('ja-boundary');
    if (saju.boundary) { bNote.hidden = false; bNote.textContent = '※' + saju.boundary; }
    else { bNote.hidden = true; bNote.textContent = ''; }

    // 2027 キーマンス
    if (target.caution) {
      el('ja-caution-month').textContent = monthShort(target.caution);
      el('ja-caution-why').textContent = target.caution.why;
    } else {
      el('ja-caution-month').textContent = '目立った注意月はありません';
      el('ja-caution-why').textContent = '12節気月の範囲では、大きくぶつかる月は見つかりませんでした。穏やかな流れを活かしてください。';
    }
    if (target.go) {
      el('ja-go-month').textContent = monthShort(target.go);
      el('ja-go-why').textContent = target.go.why;
    } else {
      el('ja-go-month').textContent = 'はっきりした追い風月はありません';
      el('ja-go-why').textContent = '追い風のサインは弱め。穏やかな月の中で、小さく試すのが向いています。';
    }

    // 12か月グリッド
    var mg = el('ja-months');
    mg.innerHTML = '';
    target.months.forEach(function (m) {
      var cell = document.createElement('div');
      cell.className = 'jw-month' + (m.tone === 'caution' ? ' is-caution' : '') + (m.tone === 'good' ? ' is-good' : '') + (m.turning ? ' is-turn' : '');
      var no = document.createElement('span');
      no.className = 'jw-month__no';
      no.textContent = m.startMonth + '月';
      var gj = document.createElement('span');
      gj.className = 'jw-month__ganji';
      gj.textContent = m.ganji;
      var dt = document.createElement('span');
      dt.className = 'jw-month__date';
      dt.textContent = m.startText;
      var tg = document.createElement('span');
      tg.className = 'jw-month__tag';
      var tagText = m.turning ? '転機' : (m.tone === 'caution' ? '注意' : (m.tone === 'good' ? '追い風' : '穏やか'));
      // 沖の月は「転機」を優先表示（tone は背景色で残す）
      if (m.tone === 'caution' && m.turning) tagText = '転機・注意';
      tg.textContent = tagText;
      cell.appendChild(no); cell.appendChild(gj); cell.appendChild(dt); cell.appendChild(tg);
      mg.appendChild(cell);
    });

    var noteText = '2027 丁未年：';
    noteText += target.caution ? '注意月は' + monthShort(target.caution) + '。' : '目立った注意月はありません。';
    noteText += target.go ? ' 追い風月は' + monthShort(target.go) + '。' : ' はっきりした追い風月はありません。';
    if (target.turningMonths.length) {
      noteText += ' 転機（日支と沖）は ' + target.turningMonths.map(function (m) { return m.startMonth + '月'; }).join('・') + '。';
    }
    noteText += ' 月の境界は節入り（韓国標準時）。';
    el('ja-months-note').textContent = noteText;

    // 共有カード
    lastCard = { saju: saju, target: target, omk: omk };
    drawShareCard();
    el('ja-share-msg').textContent = '';
  }

  // ---- Canvas シェアカード 1080×1350 ---------------------------------
  var lastCard = null;
  var SERIF = '"Shippori Mincho","Noto Serif JP","Yu Mincho","Noto Serif CJK JP","Noto Serif CJK KR",serif';
  var SANS = '"Noto Sans JP","Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans CJK JP","Noto Sans CJK KR",sans-serif';
  var LATIN = '"Cormorant Garamond",Georgia,serif';

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxWidth) {
    var lines = [];
    var line = '';
    var noStart = '、。，．・：；？！）」』】〉》”’ー';
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (ch === '\n') { lines.push(line); line = ''; continue; }
      var test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line) {
        if (noStart.indexOf(ch) >= 0) {
          line = test; // 句読点・閉じ括弧は行頭に置かない（わずかにはみ出す）
        } else {
          lines.push(line);
          line = ch;
        }
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawMoon(ctx, cx, cy, r) {
    var off = document.createElement('canvas');
    off.width = r * 4; off.height = r * 4;
    var o = off.getContext('2d');
    var g = o.createRadialGradient(r * 1.2, r * 1.1, 2, r * 2, r * 2, r * 1.6);
    g.addColorStop(0, '#f6e7c4');
    g.addColorStop(0.55, '#d9b974');
    g.addColorStop(1, '#a37f3c');
    o.fillStyle = g;
    o.beginPath();
    o.arc(r * 2, r * 2, r, 0, Math.PI * 2);
    o.fill();
    o.globalCompositeOperation = 'destination-out';
    o.beginPath();
    o.arc(r * 2 + r * 0.52, r * 2 - r * 0.32, r * 0.9, 0, Math.PI * 2);
    o.fill();
    ctx.drawImage(off, cx - r * 2, cy - r * 2);
  }

  function drawShareCard() {
    if (!lastCard) return;
    var canvas = el('ja-share-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height; // 1080 x 1350
    var saju = lastCard.saju, target = lastCard.target, omk = lastCard.omk;

    // background
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#08090b';
    ctx.fillRect(0, 0, W, H);
    var glow = ctx.createRadialGradient(W / 2, -60, 10, W / 2, -60, 900);
    glow.addColorStop(0, 'rgba(200,164,92,0.22)');
    glow.addColorStop(0.55, 'rgba(200,164,92,0.05)');
    glow.addColorStop(1, 'rgba(8,9,11,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    var bottom = ctx.createRadialGradient(W / 2, H + 120, 10, W / 2, H + 120, 700);
    bottom.addColorStop(0, 'rgba(150,157,168,0.10)');
    bottom.addColorStop(1, 'rgba(8,9,11,0)');
    ctx.fillStyle = bottom;
    ctx.fillRect(0, 0, W, H);

    // borders
    roundRect(ctx, 36, 36, W - 72, H - 72, 34);
    ctx.strokeStyle = 'rgba(200,164,92,0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    roundRect(ctx, 52, 52, W - 104, H - 104, 24);
    ctx.strokeStyle = 'rgba(200,164,92,0.16)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // moon + brand
    drawMoon(ctx, W / 2, 122, 36);
    ctx.fillStyle = '#e6cf9b';
    ctx.font = '600 32px ' + SERIF;
    ctx.fillText('残 月   J A N W O L', W / 2, 196);
    ctx.fillStyle = '#b3ada2';
    ctx.font = '500 22px ' + SANS;
    ctx.fillText('2027 丁未年 · 四柱推命おみくじ', W / 2, 244);

    // birth meta
    var birth = (saju._dateText || '').replace(/-/g, '.') + (saju.timeKnown ? ' ' + saju._timeText : '');
    ctx.fillStyle = '#7d786f';
    ctx.font = '400 19px ' + SANS;
    ctx.fillText(birth + ' 生まれ · ' + saju.pillars.year.hanja + ' ' + saju.pillars.month.hanja + ' ' + saju.pillars.day.hanja + (saju.pillars.hour ? ' ' + saju.pillars.hour.hanja : ''), W / 2, 290);

    // grade stamp
    var cy = 446;
    ctx.beginPath();
    ctx.arc(W / 2, cy, 98, 0, Math.PI * 2);
    ctx.strokeStyle = omk.grade === '注意' ? '#e8a985' : '#e6cf9b';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(W / 2, cy, 86, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(200,164,92,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = omk.grade === '注意' ? '#f2c7b0' : '#e6cf9b';
    ctx.font = '700 72px ' + SERIF;
    ctx.fillText(omk.grade, W / 2, cy + 4);

    // day master
    ctx.fillStyle = '#efe9df';
    ctx.font = '600 32px ' + SERIF;
    ctx.fillText('日干  ' + STEMS[saju.dayStemIdx].han + '（' + STEMS[saju.dayStemIdx].kana + '）· ' + ELEMENTS[STEM_EL[saju.dayStemIdx]] + 'の' + (STEMS[saju.dayStemIdx].yang ? '陽' : '陰'), W / 2, 588);

    // one-line
    ctx.fillStyle = '#ded6c8';
    ctx.font = '400 30px ' + SANS;
    var lines = wrapLines(ctx, omk.dayLine, 880);
    var lineH = 52;
    var startY = 742 - (lines.length - 1) * lineH / 2;
    lines.forEach(function (ln, i) { ctx.fillText(ln, W / 2, startY + i * lineH); });

    // chips
    var chipY = 860;
    var chips = ['キーワード：' + omk.keyword, '補いたい五行：' + omk.weak];
    ctx.font = '600 22px ' + SANS;
    var widths = chips.map(function (c) { return ctx.measureText(c).width + 44; });
    var totalW = widths[0] + widths[1] + 18;
    var x0 = W / 2 - totalW / 2;
    chips.forEach(function (c, i) {
      var w = widths[i];
      roundRect(ctx, x0, chipY - 24, w, 48, 24);
      ctx.fillStyle = 'rgba(200,164,92,0.10)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(200,164,92,0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#e6cf9b';
      ctx.fillText(c, x0 + w / 2, chipY + 1);
      x0 += w + 18;
    });

    // key months box
    var bx = 86, by = 930, bw = W - 172, bh = 240;
    roundRect(ctx, bx, by, bw, bh, 22);
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,164,92,0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(W / 2, by + 34);
    ctx.lineTo(W / 2, by + bh - 34);
    ctx.strokeStyle = 'rgba(239,233,223,0.12)';
    ctx.stroke();

    var cols = [
      { x: W * 0.30, label: '注意月  CAUTION', color: '#e8a985', m: target.caution, empty: '目立った注意月なし' },
      { x: W * 0.70, label: '追い風月  TAILWIND', color: '#a9d0ae', m: target.go, empty: 'はっきりした追い風月なし' }
    ];
    cols.forEach(function (c) {
      ctx.fillStyle = c.color;
      ctx.font = '600 20px ' + SANS;
      ctx.fillText(c.label, c.x, by + 48);
      ctx.fillStyle = '#efe9df';
      ctx.font = '600 46px ' + SERIF;
      ctx.fillText(c.m ? (c.m.startMonth + '月  ' + c.m.ganji) : c.empty, c.x, by + 112);
      ctx.fillStyle = '#b3ada2';
      ctx.font = '400 20px ' + SANS;
      var sub = c.m ? (c.m.name + ' ' + c.m.startText + '〜' + c.m.endText + ' · ' + (c.m.turning ? '転機' : (c.m.tone === 'caution' ? '注意' : '追い風'))) : '';
      ctx.fillText(sub, c.x, by + 168);
    });

    // url + disclaimer
    ctx.fillStyle = '#c8a45c';
    ctx.font = '600 27px ' + LATIN;
    ctx.fillText('janwol.pages.dev/ja/preview', W / 2, 1222);
    ctx.fillStyle = '#7d786f';
    ctx.font = '400 18px ' + SANS;
    ctx.fillText('※参考ツール・結果を保証するものではありません  ·  残月 JANWOL', W / 2, 1272);
  }

  // ---- 初期化 --------------------------------------------------------
  function init() {
    var form = el('ja-form');
    if (!form) return;

    function showError(msg) {
      var e = el('ja-error');
      e.hidden = false;
      e.textContent = msg;
    }
    function clearError() {
      var e = el('ja-error');
      e.hidden = true;
      e.textContent = '';
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      clearError();
      var dateStr = el('ja-date').value;
      var timeStr = el('ja-time').value;
      var date = parseIsoDate(dateStr);
      if (!date) {
        showError('生年月日を「年-月-日」で入力してください（例: 1995-06-26）。');
        return;
      }
      if (date.y < 1920 || date.y > 2030) {
        showError('計算できるのは1920年〜2030年の生年月日です。');
        return;
      }
      var time = null;
      if (timeStr) {
        time = parseTime(timeStr);
        if (!time) {
          showError('出生時間は「時:分」で入力するか、空欄にしてください（例: 08:30）。');
          return;
        }
      }
      var saju = computeSaju({ solar: date, time: time });
      saju._dateText = dateStr;
      saju._timeText = time ? time.text : '';
      var target = analyze2027(saju);
      var omk = buildOmikuji(saju, target);

      render(saju, target, omk);

      var result = el('ja-result');
      result.hidden = false;
      var y = result.getBoundingClientRect().top + window.pageYOffset - 70;
      window.scrollTo({ top: y, behavior: 'smooth' });

      // Canvas はフォント読み込み後に再描画
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { drawShareCard(); });
      }
    });

    el('ja-again').addEventListener('click', function () {
      el('ja-result').hidden = true;
      el('ja-date').focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    el('ja-save').addEventListener('click', function () {
      var canvas = el('ja-share-canvas');
      var msg = el('ja-share-msg');
      if (!lastCard) return;
      try {
        var filename = 'janwol_2027_omikuji_' + (lastCard.saju._dateText || 'card') + '.png';
        if (canvas.toBlob) {
          canvas.toBlob(function (blob) {
            if (!blob) { msg.textContent = '画像の生成に失敗しました。'; return; }
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
            msg.textContent = '画像を保存しました（PNG・1080×1350）';
          }, 'image/png');
        } else {
          var a2 = document.createElement('a');
          a2.href = canvas.toDataURL('image/png');
          a2.download = filename;
          a2.click();
          msg.textContent = '画像を保存しました（PNG・1080×1350）';
        }
      } catch (err) {
        msg.textContent = '画像の保存に対応していない環境です。長押しで保存してください。';
      }
    });

    // おみくじ結果のプレースホルダー（フォーム return で submit）
    window.JanwolJaPreview = {
      computeSaju: computeSaju,
      analyze2027: analyze2027,
      buildOmikuji: buildOmikuji,
      drawShareCard: drawShareCard,
      version: '1.0.0-draft'
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : this);
