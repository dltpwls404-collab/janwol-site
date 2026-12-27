/*!
 * JANWOL · 2027 Fire Goat live saju preview v2.0.0 — English edition
 * ------------------------------------------------------------------
 * Static HTML/CSS/JS only: no server, no external API, no build step.
 *   - Solar/lunar conversion with leap months, 1920-2030
 *   - Month pillar from the 12 jie solar-term instants (SXTWL + 1h = KST)
 *   - Four pillars (year, month, day, hour); day pillar from the 2000-01-07 Jia-Zi epoch
 *   - Ten Gods, and a one-line reading of the Day Pillar
 *   - 2027 Ding-Wei monthly scoring -> the month to watch, the month to push
 *   - Three paid tiers ($19 / $29 / $49) unlocked through onSelectPlan / 'janwol:selectPlan'
 *
 * The chart maths is identical to the Korean widget (preview/saju_widget.js);
 * only the wording differs. Public API:
 *   JanwolPreview.init(rootEl, options) / configure({...}) / computeProfile(input)
 *   JanwolPreview.computeSaju({solar, time, timeKnown})
 *   JanwolPreview.PLANS / VERSION / TABLES / ILJU
 *
 * Calendar data blocks (GENERATED) come from tools/gen_calendar_tables.py · gen_jie.py.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.JanwolPreview = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var VERSION = '2.0.0';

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
  var JIE_TABLE = {
    "1919": "010617510205053903070005040605280506232106070356070814200808235809090227100917331108201112081237",
    "1920": "010623400205112603060551040511140506051106060950070720180808055809080826100823291108020412071830",
    "1921": "010605330204172003061145040517080506110406061541070802060808114309081409100905101108074512080011",
    "1922": "010611160204230603061733040522570506165206062130070807570808173709082006100911091108134512080610",
    "1923": "010617130205050003062324040604450506223806070314070813420808232409090157100917031108194012081204",
    "1924": "010623050205104903060512040510330506042506060901070719290808051209080745100822521108012912071752",
    "1925": "010604530204163603061059040516220506101706061456070801240808110709081340100904471108072612072352",
    "1926": "010610540204223803061659040522180506160806062041070807050808164409081915100910241108130712080538",
    "1927": "010616440205043003062250040604060506215306070224070812490808223109090105100916151108185612081126",
    "1928": "010622310205101603060437040509540506034306060817070718440808042709080701100822091108004912071717",
    "1929": "010604220204160803061031040515510506094006061410070800310808100809081239100903471108062712072256",
    "1930": "010610020204215103061616040521370506152606061958070806190808155609081828100909371108122012080450",
    "1931": "010615550205034003062202040603200506210906070141070812050808214409090017100915261108180912081040",
    "1932": "010621450205092903060349040509060506025506060727070717520808033109080602100821091107234912071618",
    "1933": "010603230204150903060931040514500506084106061317070723440808092509081157100903031108054212072211",
    "1934": "010609160204210303061526040520430506143006061901070805240808150309081736100908441108112612080356",
    "1935": "010615020205024803062110040602260506201206070041070811050808204709082324100914351108171712080944",
    "1936": "010620460205082903060249040508060506015606060630070716580808024309080520100820321107231412071542",
    "1937": "010602430204142503060844040514010506075006061222070722450808082509081059100902101108045512072126",
    "1938": "010608310204201403061433040519480506133506061806070804310808141209081648100908011108104812080321",
    "1939": "010614270205021003062026040601370506192106062351070810180808200309082242100913561108164312080916",
    "1940": "010620230205080703060223040507340506011606060544070716080808015109080429100819421107222612071457",
    "1941": "010602030204134903060810040513240506070906061139070722030808074509081023100901381108042412072055",
    "1942": "010608020204194803061409040519230506130606061732070803510808133009081606100907211108101112080246",
    "1943": "010613540205014003061958040601110506185306062318070809380808191809082155100913101108155812080832",
    "1944": "010619390205072203060140040506530506003906060510070715360808011809080355100819081107215412071427",
    "1945": "010601340204131903060737040512510506063606061105070721260808070509080938100900491108033412072007",
    "1946": "010607160204190303061324040518380506122106061648070803100808125109081527100906401108092712080200",
    "1947": "010613060205005003061907040600200506180206062231070808550808184009082121100912371108152412080756",
    "1948": "010619000205064203060057040506090505235206060420070714430808002609080304100818201107210612071337",
    "1949": "010600410204122203060639040511510506053606061006070720310808061409080854100900111108025912071933",
    "1950": "010606380204182003061235040517440506112406061550070802130808115509081433100905511108084312080121",
    "1951": "010612300205001303061826040523320506170906062132070807530808173709082018100911361108142612080702",
    "1952": "010618090205055203060007040505150505225406060320070713440807233009080213100817321107202112071255",
    "1953": "010600020204114503060602040511120506045206060916070719340808051409080752100823101108020012071836",
    "1954": "010605450204173003061148040516590506103806061500070801190808105909081337100904571108075012080028",
    "1955": "010611350204231703061730040522380506161706062043070807050808165009081931100910521108134512080622",
    "1956": "010617300205051103052324040504310505220906060235070712570807224009080118100816351107192512071202",
    "1957": "010523100204105403060510040510180506035806060824070718480808043209080712100822291108012012071755",
    "1958": "010605040204164903061104040516120506094906061412070800330808101709081258100904191108071112072349",
    "1959": "010610580204224203061656040522030506153806062000070806190808160409081847100910091108130212080537",
    "1960": "010616420205042303052236040503430505212206060148070712120807215909080045100816081107190212071137",
    "1961": "010522420204102203060434040509420506032106060745070718060808034809080629100821501108004612071725",
    "1962": "010604340204161703061029040515340506090906061331070723510808093309081215100903371108063412072316",
    "1963": "010610260204220703061617040521180506145106061914070805370808152509081811100909361108123212080512",
    "1964": "010616220205040403052215040503180505205106060111070711320807211609072359100815211107181512071053",
    "1965": "010522010204094603060400040509060506024106060702070717210808030409080547100821111108000612071645",
    "1966": "010603540204153703060951040514560506083006061249070723060808084809081132100902561108055512072237",
    "1967": "010609480204213003061541040520440506141706061836070804530808143409081717100908411108113712080417",
    "1968": "010615260205030703052117040502200505195506060019070710410807202709072311100814341107172912071008",
    "1969": "010521160204085803060310040508140506014906060611070716310808021409080455100820161107231112071551",
    "1970": "010603010204144503060858040514010506073306061152070722100808075409081037100902011108045712072137",
    "1971": "010608450204202503061434040519360506130806061728070803510808134009081630100907581108105612080335",
    "1972": "010614410205022003052028040501280505190106052321070709420807192809072215100813411107163912070918",
    "1973": "010520250204080403060212040507130506004606060506070715270808011209080359100819271107222712071510",
    "1974": "010602190204140003060807040513040506063306061051070721110808065709080945100901141108041712072104",
    "1975": "010608170204195903061405040519010506122706061642070802590808124409081533100907021108100212080246",
    "1976": "010613570205013903051948040500460505181406052231070708500807183809072128100812581107155812070840",
    "1977": "010519510204073303060144040506450506001506060432070714470808003009080315100818431107214512071430",
    "1978": "010601430204132603060738040512390506060806061023070720360808061709080902100900301108033412072020",
    "1979": "010607310204191203061319040518170506114706061605070802240808121009081459100906301108093212080217",
    "1980": "010613280205010903051916040500140505174406052203070708230807180809072053100812191107151812070801",
    "1981": "010519120204065503060105040506050505233406060352070714110807235709080243100818091107210812071351",
    "1982": "010601020204124503060654040511520506051906060935070719540808054109080831100900021108030412071948",
    "1983": "010606580204183903061247040517440506111006061525070801430808112909081420100905511108085212080133",
    "1984": "010612400205001803051824040423220505165006052108070707290807171709072009100811421107144512070728",
    "1985": "010518350204061103060016040505130505224206060259070713180807230409080153100817241107202912071316",
    "1986": "010600280204120703060612040511060506043006060844070719000808044509080734100823061108021212071900",
    "1987": "010606130204175103061153040516440506100506061418070800380808102909081324100904591108080512080052",
    "1988": "010612030204234203051746040422390505160106052014070706320807162009071911100810441107134812070634",
    "1989": "010517450204052703052334040504290505215306060205070712190807220309080053100816271107193312071220",
    "1990": "010523330204111403060519040510120506033506060746070718000808034509080637100822131108012312071814",
    "1991": "010605280204170803061112040516040506092606061338070723520808093709081227100904011108070712072356",
    "1992": "010611080204224803051652040421450505150806051922070705400807152709071818100809511107125712070544",
    "1993": "010516560204043703052242040503370505210106060115070711320807211709080007100815401107184512071133",
    "1994": "010522480204103003060437040509310506025406060704070717190808030409080555100821291108003512071722",
    "1995": "010604340204161203061016040515080506083006061242070723000808085109081148100903271108063512072322",
    "1996": "010610310204220703051609040421020505142606051840070704590807144809071742100809181107122612070514",
    "1997": "010516240204040103052204040502560505201906060032070710490807203609072328100815051107181412071104",
    "1998": "010522180204095603060357040508440506020306060613070716300808021909080515100820551108000812071701",
    "1999": "010604170204155703060957040514440506080006061209070722240808081409081109100902481108055712072247",
    "2000": "010610000204214003051542040420310505135006051758070704130807140209071659100808381107114812070437",
    "2001": "010515490204032803052132040502240505194406052353070710060807195209072246100814251107173612071028",
    "2002": "010521430204092403060327040508180506013706060544070715560808013909080431100820091107232112071614",
    "2003": "010603270204150503060904040513520506071006061119070721350808072409081020100902001108051312072205",
    "2004": "010609180204205603051455040419430505130206051713070703310807131909071612100807491107105812070348",
    "2005": "010515020204024303052045040501340505185206052301070709160807190309072156100813331107164212070932",
    "2006": "010520460204082703060228040507150506003006060436070714510808004009080339100819211107223412071526",
    "2007": "010602400204141803060817040513040506062006061027070720410808063109080929100901111108042412072114",
    "2008": "010608240204200003051358040418450505120306051611070702260807121609071514100806561107101012070302",
    "2009": "010514140204014903051947040500330505175006052159070708130807180109072057100812401107155612070852",
    "2010": "010520080204074703060146040506300505234406060349070714020807234909080244100818261107214212071438",
    "2011": "010601540204133203060729040512110506052306060927070719410808053309080834100900191108033412072028",
    "2012": "010607430204192203051321040418050505111906051525070701400807113009071428100806111107092512070218",
    "2013": "010513330204011303051914040500020505171806052123070707340807172009072016100811581107151312070808",
    "2014": "010519240204070303060102040505460505225906060303070713140807230209080201100817471107210612071404",
    "2015": "010601200204125803060655040511390506045206060858070719120808050109080759100823421108025812071953",
    "2016": "010607080204184603051243040417270505104106051448070701030807105209071351100805331107084712070141",
    "2017": "010512550204003403051832040423170505163006052036070706500807163909071938100811221107143712070732",
    "2018": "010518480204062803060028040505120505222506060229070712410807223009080129100817141107203112071325",
    "2019": "010600380204121403060609040510510506040206060806070718200808041209080716100823051108022412071918",
    "2020": "010606290204180303051156040416380505095106051358070700140807100609071307100804551107081312070109",
    "2021": "010512230203235803051753040422340505154706051951070706050807155309071852100810381107135812070656",
    "2022": "010518130204055003052343040504200505212506060125070711370807212809080032100816221107194512071246",
    "2023": "010600040204114203060536040510120506031806060718070717300808032209080626100822151108013512071832",
    "2024": "010605490204172603051122040416020505090906051309070623190807090909071211100803591107071912070016",
    "2025": "010511320203231003051707040421480505145606051856070705040807145109071751100809401107130312070604",
    "2026": "010517220204050103052258040503390505204806060048070710560807204209072340100815281107185112071152",
    "2027": "010523090204104503060439040509170506022406060625070716360808022609080528100821161108003812071737",
    "2028": "010604540204163003051024040415020505081106051215070622290807082009071121100803081107062612062324",
    "2029": "010510410203222003051617040420580505140706051809070704220807141109071711100808571107121612070513",
    "2030": "010516300204040803052202040502400505194506052344070709550807194609072252100814441107180812071107",
    "2031": "010522220204095703060350040508270506013406060535070715480808014209080449100820421108000512071702"
  };
  // ==== END GENERATED CALENDAR DATA ====

  var TABLE_MIN_YEAR = 1920;
  var TABLE_MAX_YEAR = 2030;

  var STEMS = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var STEMS_HANJA = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var BRANCHES_HANJA = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var ZODIAC = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];

  // ---- English display names -----------------------------------------
  var ZODIAC_EN = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  var STEM_PINYIN = ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'];
  var BRANCH_PINYIN = ['Zi', 'Chou', 'Yin', 'Mao', 'Chen', 'Si', 'Wu', 'Wei', 'Shen', 'You', 'Xu', 'Hai'];
  var ELEMENT_EN = { '목': 'Wood', '화': 'Fire', '토': 'Earth', '금': 'Metal', '수': 'Water' };
  var MONTH_EN = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  var MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function stemPin(i) { return STEM_PINYIN[i]; }
  function brPin(b) { var i = BRANCHES.indexOf(b); return i >= 0 ? BRANCH_PINYIN[i] : b; }
  function brHanPin(b) {
    var i = BRANCHES.indexOf(b);
    return i >= 0 ? BRANCHES_HANJA[i] + ' (' + BRANCH_PINYIN[i] + ')' : b;
  }
  function pillarPin(pillar) {
    return pillar ? STEM_PINYIN[pillar.stemIdx] + '-' + BRANCH_PINYIN[pillar.branchIdx] : '';
  }
  function ganjiPin(ganji) {
    return ganji ? STEM_PINYIN[ganji.stemIndex] + '-' + BRANCH_PINYIN[ganji.branchIndex] : '';
  }

  var ELEMENT_NAMES = ['목', '화', '토', '금', '수'];
  var ELEMENT_HANJA = { '목': '木', '화': '火', '토': '土', '금': '金', '수': '水' };
  var STEM_ELEMENT = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수'];
  var BRANCH_ELEMENT = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수'];
  // 지지 본기(本氣) 천간 — 십신 계산용
  var BRANCH_MAIN_STEM = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8]; // 子癸 丑己 寅甲 卯乙 辰戊 巳丙 午丁 未己 申庚 酉辛 戌戊 亥壬

  var JIE_NAMES = ['Minor Cold', 'Start of Spring', 'Awakening of Insects', 'Clear and Bright',
    'Start of Summer', 'Grain in Ear', 'Minor Heat', 'Start of Autumn', 'White Dew', 'Cold Dew',
    'Start of Winter', 'Major Snow'];
  // 12절입이 여는 월지: 소한→축, 입춘→인, 경칩→묘 … 대설→자
  var JIE_MONTH_BRANCH = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0];

  var DEFAULT_TARGET_YEAR = 2027;

  // ---- 60갑자 일주 — 성격·기질 한 줄 --------------------------------
  var ILJU = {
    '甲子': 'A tall tree standing on water — clear-headed, quick to judge, never one to delay a start.',
    '甲戌': 'A tree rooted in dry earth — soft on the outside, hard within, not easily bent.',
    '甲申': 'A tree in the crack of a rock — sharp-eyed, and out of harm\'s way before others notice.',
    '甲午': 'A tree holding fire — strong drive and heat, with a hot temper as the one flaw.',
    '甲辰': 'A tree that holds water — a large vessel, with a gift for gathering people.',
    '甲寅': 'The big tree of the forest — firm convictions; once decided, it pushes through.',
    '乙丑': 'A vine in winter soil — patient and persistent, sees work through to the end.',
    '乙亥': 'A vine floating on water — deep feeling, reads other people easily.',
    '乙酉': 'A tended flower — loves order and beauty, with demanding standards.',
    '乙未': 'A vine in summer earth — flexible in manner, quick to calculate underneath.',
    '乙巳': 'A vine fed by fire — quick-tongued and witty, expressive and vivid.',
    '乙卯': 'A vine in a spring wood — gentle but stubborn, with a pace of its own.',
    '丙寅': 'The sun at daybreak — bright, warm, happiest at the front.',
    '丙辰': 'The sun above the clouds — large ambition, and a pull that draws people in.',
    '丙午': 'The sun at noon — brilliant and forceful, with wide swings of mood.',
    '丙申': 'The sun at dusk — fast judgement, and a sharp eye for what pays.',
    '丙戌': 'The sun on a red hillside — loyal; once it trusts someone, it stays.',
    '丙子': 'The sun reflected in water — bright outside, cool and calculating within.',
    '丁卯': 'A candle in the wind — delicate, deeply considerate, easily moved.',
    '丁丑': 'Fire in a brazier — deep, patient, and firm at the finish.',
    '丁亥': 'A lantern set on water — strong intuition, a warmth that settles people.',
    '丁酉': 'A neat candlestick — tidy, courteous, insists on perfection.',
    '丁未': 'A lamp on a summer night — full of affection, endlessly generous to its own.',
    '丁巳': 'A blazing torch — many talents, quick speech, strong pride.',
    '戊辰': 'A dam built on a mountain — a large vessel that holds people calmly.',
    '戊戌': 'A rocky mountain — firm will, well suited to carrying responsibility.',
    '戊子': 'A mountain in mist — much thought and caution, shrewd underneath.',
    '戊寅': 'A tiger at the foot of a mountain — drive and presence; leads from the front.',
    '戊午': 'A volcano — large energy, open-handed, with temper control as the task.',
    '戊申': 'Wind over rock — quick to tell things apart, keeps an eye on the real gain.',
    '己丑': 'A winter field — strong endurance; stays long in the place it is given.',
    '己未': 'A summer field — affectionate, looks after people, sees the whole from behind.',
    '己卯': 'A sprout through spring soil — gentle, flexible, quick to read a room.',
    '己亥': 'Soil holding water — rich feeling, and a good read on people.',
    '己酉': 'A well-kept yard — precise, thorough, clear about its standards.',
    '己巳': 'Soil warmed by the sun — practical, with a mind that turns quickly.',
    '庚子': 'Iron on water — bright, quick to decide, plain-spoken.',
    '庚寅': 'A woodcutter with an axe — strong drive, fast decisions.',
    '庚辰': 'A sword kept in earth — large ambition, and skill at using people well.',
    '庚午': 'A blade tempered in fire — passionate, and hates to lose.',
    '庚申': 'A well-sharpened blade — fast in decision and action, no half measures.',
    '庚戌': 'Iron inside rock — strong responsibility, keeps faith.',
    '辛丑': 'A jewel in winter — patient, keeps its light to itself.',
    '辛卯': 'A jewel beaded with dew — fine senses, an excellent eye.',
    '辛巳': 'A hand cutting a gem — sharp, articulate, sure of its own standard.',
    '辛未': 'A jewel in sand — warm, a natural go-between.',
    '辛酉': 'A polished jewel — strict self-management, immaculate.',
    '辛亥': 'A jewel on water — sensuous, quick intuition, free.',
    '壬子': 'A deep sea — wise, thinking far ahead, a large vessel.',
    '壬寅': 'A great river running through a forest — high energy, loves to learn.',
    '壬辰': 'A vast reservoir — a great capacity for holding people.',
    '壬午': 'Where water meets fire — passion and calculation together; seldom shows its hand.',
    '壬申': 'A spring rising from rock — good mind, exact judgement, fine with words.',
    '壬戌': 'A lake ringed by hills — deep, loyal, hard to shake.',
    '癸丑': 'A winter stream — patient, quietly takes the real gain.',
    '癸卯': 'Spring rain — full of feeling, likes to help.',
    '癸巳': 'Warmed water — witty, many skills, quick to adapt.',
    '癸未': 'The summer rains — affectionate, soft-hearted, easily moved.',
    '癸酉': 'Clear spring water — sensitive, fine-grained, analytical.',
    '癸亥': 'The water of a great sea — wide embrace, wide emotional range.'
  };

  // ---- 12지지 관계 데이터(명리 기본 이론) ---------------------------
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
    '충': { order: 1, label: 'clash' },
    '형': { order: 2, label: 'punishment' },
    '파': { order: 3, label: 'break' },
    '해': { order: 4, label: 'harm' },
    '육합': { order: 5, label: 'six harmony' },
    '반합': { order: 6, label: 'half combination' },
    '삼합': { order: 7, label: 'three harmony' },
    '방합': { order: 8, label: 'direction' },
    '복음': { order: 9, label: 'repeat' },
    '자형': { order: 2, label: 'self punishment' },
    '무난': { order: 10, label: 'no relation' }
  };

  // ---- Three paid tiers (prices and names match the Gumroad product) ----
  var GUMROAD_STARTER = 'https://dltpwls5.gumroad.com/l/saju12?utm_source=janwol_site&utm_medium=preview';
  var GUMROAD_FULL = 'https://dltpwls5.gumroad.com/l/saju40?utm_source=janwol_site&utm_medium=preview';
  var GUMROAD_DEEP = 'https://dltpwls5.gumroad.com/l/saju40q?utm_source=janwol_site&utm_medium=preview';
  var PLANS = {
    starter: {
      id: 'starter',
      productId: 'janwol-2027-starter-12p',
      name: 'Starter — 12-Page Snapshot',
      shortName: 'Starter',
      price: 19,
      priceText: '$19',
      currency: 'USD',
      pages: '12 pages',
      contents: ['Four pillars, ten gods, hidden stems', 'Day Master portrait', 'Five Elements + the 2027 timing map'],
      url: GUMROAD_STARTER,
      cta: 'Start with the 12-page chart — $19'
    },
    full: {
      id: 'full',
      productId: 'janwol-2027-full-40p',
      name: 'Full Reading — 40 Pages',
      shortName: 'Full reading',
      price: 29,
      priceText: '$29',
      currency: 'USD',
      pages: '40 pages',
      contents: ['40 pages, fifteen chapters', 'Three 10-Year Luck Cycles, 2026–2030', '2027 month by month, three dates highlighted'],
      url: GUMROAD_FULL,
      cta: 'Open the full reading — $29'
    },
    deep: {
      id: 'deep',
      productId: 'janwol-2027-deep-question',
      name: 'Deep Reading + One Question',
      shortName: 'Deep + one question',
      price: 49,
      priceText: '$49',
      currency: 'USD',
      pages: '40 pages + 3–5',
      contents: ['Everything in the Full Reading', 'One question answered in writing', 'Delivered within 48 hours'],
      url: GUMROAD_DEEP,
      cta: 'Reading and my question — $49'
    }
  };

  var state = {
    onSelectPlan: null,
    orderFormSelector: '[data-janwol-order-form]',
    orderUrl: '',
    targetYear: DEFAULT_TARGET_YEAR
  };

  // ---- 날짜 유틸 ----------------------------------------------------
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

  // ---- 음력 <-> 양력 -------------------------------------------------
  function lunarYearRow(year) { return LUNAR_TABLE[String(year)] || null; }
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
  function leapMonthOf(year) { var row = lunarYearRow(year); return row ? (row.leap || 0) : 0; }
  function daysInLunarMonth(year, month, leap) {
    var table = lunarMonthTable(year);
    if (!table) return null;
    for (var i = 0; i < table.months.length; i++) {
      var item = table.months[i];
      if (item.month === month && item.leap === !!leap) return item.days;
    }
    return null;
  }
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
  function solarToLunar(y, m, d) {
    if (!isValidSolarDate(y, m, d)) return null;
    var day = utcDay(y, m, d);
    for (var year = Math.min(y, TABLE_MAX_YEAR); year >= TABLE_MIN_YEAR; year--) {
      var table = lunarMonthTable(year);
      if (!table) continue;
      if (day >= table.months[0].start && day < table.nextYearStart) {
        for (var i = table.months.length - 1; i >= 0; i--) {
          var item = table.months[i];
          if (day >= item.start) return { y: year, m: item.month, d: day - item.start + 1, leap: item.leap };
        }
      }
    }
    return null;
  }

  // ---- 절기(節) -----------------------------------------------------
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
          y: y, m: mo, d: da, h: hh, mi: mi,
          name: JIE_NAMES[i],
          monthBranch: JIE_MONTH_BRANCH[i],
          monthOrder: i
        });
      }
    });
    list.sort(function (a, b) { return a.key - b.key; });
    JIE_FLAT = list;
    return list;
  }

  /** 태어난 날짜·시각 → 그 시각이 속한 절입(節) */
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
    // 같은 날짜에 절입이 있으면(시각 모름) 하루 경계 주의
    var sameDay = list.some(function (it) {
      return utcDay(it.y, it.m, it.d) === utcDay(date.y, date.m, date.d);
    });
    return { jie: found, sameDayBoundary: sameDay && !time };
  }

  /** 입춘 — 해당 연도 */
  function ipchunOf(year) {
    var raw = JIE_TABLE[String(year)];
    if (!raw) return null;
    var s = raw.substr(8, 8);
    return {
      month: +s.slice(0, 2), day: +s.slice(2, 4), hour: +s.slice(4, 6), minute: +s.slice(6, 8),
      text: pad2(+s.slice(0, 2)) + '/' + pad2(+s.slice(2, 4)) + ' ' + pad2(+s.slice(4, 6)) + ':' + s.slice(6, 8)
    };
  }

  function ganjiOfYear(year) {
    var stemIndex = ((year - 4) % 10 + 10) % 10;
    var branchIndex = ((year - 4) % 12 + 12) % 12;
    return {
      year: year,
      stem: STEMS[stemIndex], stemHanja: STEMS_HANJA[stemIndex], stemIndex: stemIndex,
      stemElement: STEM_ELEMENT[stemIndex],
      branch: BRANCHES[branchIndex], branchHanja: BRANCHES_HANJA[branchIndex],
      branchIndex: branchIndex, branchElement: BRANCH_ELEMENT[branchIndex],
      label: STEMS[stemIndex] + BRANCHES[branchIndex],
      hanja: STEMS_HANJA[stemIndex] + BRANCHES_HANJA[branchIndex],
      zodiac: ZODIAC_EN[branchIndex]
    };
  }

  /** -1: 입춘 전, 0: 입춘 당일(시각 미상), 1: 입춘 후 */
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

  // ---- 관계 --------------------------------------------------------
  function pairMatches(list, a, b) {
    for (var i = 0; i < list.length; i++) {
      var pair = list[i];
      if (pair.length === 2 && ((pair[0] === a && pair[1] === b) || (pair[0] === b && pair[1] === a))) return true;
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
  function relationOf(branchA, branchB) {
    var a = branchA, b = branchB;
    var found = [];
    function add(type) { if (found.indexOf(type) < 0) found.push(type); }
    if (a === b) {
      if (REL.xingSelf.indexOf(a) >= 0) add('자형'); else add('복음');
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
      return { type: type, label: meta.label, tag: meta.tag, tone: meta.tone, title: meta.title, short: meta.short, description: meta.description };
    });
    var primary = items[0];
    return {
      primary: primary, items: items, types: items.map(function (i) { return i.type; }),
      tone: primary.tone, label: primary.tag, tag: primary.tag,
      isMixed: items.length > 1, tones: items.map(function (i) { return i.tone; })
    };
  }

  // ---- 십신 --------------------------------------------------------
  var SIPSIN = {
    sameYang: 'Friend', sameEum: 'Rob Wealth',
    outYang: 'Eating God', outEum: 'Hurting Officer',
    moneyYang: 'Indirect Wealth', moneyEum: 'Direct Wealth',
    powerYang: 'Seven Killings', powerEum: 'Direct Officer',
    inYang: 'Indirect Resource', inEum: 'Direct Resource'
  };
  function isYangStem(idx) { return idx % 2 === 0; }
  function sipsinOf(dayStemIdx, otherStemIdx) {
    var me = STEM_ELEMENT[dayStemIdx], other = STEM_ELEMENT[otherStemIdx];
    var same = isYangStem(dayStemIdx) === isYangStem(otherStemIdx);
    var meE = ELEMENT_NAMES.indexOf(me), otE = ELEMENT_NAMES.indexOf(other);
    if (meE === otE) return same ? SIPSIN.sameYang : SIPSIN.sameEum;
    if ((meE + 1) % 5 === otE) return same ? SIPSIN.outYang : SIPSIN.outEum;      // 내가 생함
    if ((meE + 2) % 5 === otE) return same ? SIPSIN.moneyYang : SIPSIN.moneyEum;   // 내가 극함
    if ((otE + 2) % 5 === meE) return same ? SIPSIN.powerYang : SIPSIN.powerEum;   // 나를 극함
    return same ? SIPSIN.inYang : SIPSIN.inEum;                                     // 나를 생함
  }

  // ---- 사주 여덟 글자 ----------------------------------------------
  /** {solar:{y,m,d}, time:{h,m}|null} → 원국 */
  function computeSaju(input) {
    var solar = input.solar;
    var time = input.time || null;
    var timeKnown = !!time;

    // 연주 — 입춘 기준
    var cmp = compareWithIpchun(solar, time);
    var yearForGanji = cmp <= 0 ? solar.y - 1 : solar.y;
    var yearGanji = ganjiOfYear(yearForGanji);

    // 월주 — 절입 기준
    var jieInfo = jieAt(solar, time);
    var jie = jieInfo.jie;
    var monthBranch = jie ? jie.monthBranch : 1;
    var monthBase = (yearGanji.stemIndex * 2 + 2) % 10;      // 인월 천간
    var monthOrderFromIn = (monthBranch - 2 + 12) % 12;      // 인=0, 묘=1 …
    var monthStemIdx = (monthBase + monthOrderFromIn) % 10;

    // 일주 — 2000-01-07 甲子 기준
    var dayShift = (timeKnown && time.h >= 23) ? 1 : 0;
    var diff = utcDay(solar.y, solar.m, solar.d) - utcDay(2000, 1, 7) + dayShift;
    var dayIdx = ((diff % 60) + 60) % 60;
    var dayStemIdx = dayIdx % 10;
    var dayBranchIdx = dayIdx % 12;

    // 시주
    var hourStemIdx = null, hourBranchIdx = null;
    if (timeKnown) {
      hourBranchIdx = Math.floor(((time.h + 1) % 24) / 2);
      hourStemIdx = (dayStemIdx * 2 + hourBranchIdx) % 10;
    }

    var pillars = {
      year: { label: STEMS[yearGanji.stemIndex] + yearGanji.branch, hanja: yearGanji.hanja, stemIdx: yearGanji.stemIndex, branchIdx: yearGanji.branchIndex },
      month: { label: STEMS[monthStemIdx] + BRANCHES[monthBranch], hanja: STEMS_HANJA[monthStemIdx] + BRANCHES_HANJA[monthBranch], stemIdx: monthStemIdx, branchIdx: monthBranch },
      day: { label: STEMS[dayStemIdx] + BRANCHES[dayBranchIdx], hanja: STEMS_HANJA[dayStemIdx] + BRANCHES_HANJA[dayBranchIdx], stemIdx: dayStemIdx, branchIdx: dayBranchIdx },
      hour: timeKnown ? { label: STEMS[hourStemIdx] + BRANCHES[hourBranchIdx], hanja: STEMS_HANJA[hourStemIdx] + BRANCHES_HANJA[hourBranchIdx], stemIdx: hourStemIdx, branchIdx: hourBranchIdx } : null
    };

    // 오행 개수
    var counts = { '목': 0, '화': 0, '토': 0, '금': 0, '수': 0 };
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      counts[STEM_ELEMENT[p.stemIdx]] += 1;
      counts[BRANCH_ELEMENT[p.branchIdx]] += 1;
    });

    // 십신
    var sipsin = {
      year: { stem: sipsinOf(dayStemIdx, pillars.year.stemIdx), branch: sipsinOf(dayStemIdx, BRANCH_MAIN_STEM[pillars.year.branchIdx]) },
      month: { stem: sipsinOf(dayStemIdx, pillars.month.stemIdx), branch: sipsinOf(dayStemIdx, BRANCH_MAIN_STEM[pillars.month.branchIdx]) },
      day: { stem: 'Day Master', branch: sipsinOf(dayStemIdx, BRANCH_MAIN_STEM[pillars.day.branchIdx]) },
      hour: pillars.hour ? { stem: sipsinOf(dayStemIdx, pillars.hour.stemIdx), branch: sipsinOf(dayStemIdx, BRANCH_MAIN_STEM[pillars.hour.branchIdx]) } : null
    };

    var iljuKey = pillars.day.label;
    var ilju = {
      key: iljuKey,
      hanja: pillars.day.hanja,
      line: ILJU[pillars.day.hanja] || ILJU[iljuKey] || '',
      stem: STEMS[dayStemIdx],
      stemElement: STEM_ELEMENT[dayStemIdx],
      branch: BRANCHES[dayBranchIdx],
      branchElement: BRANCH_ELEMENT[dayBranchIdx]
    };

    // 일간 기준 신강/약 간이 판정 (월지·시지 생조 여부만)
    var support = 0;
    var dayEl = ELEMENT_NAMES.indexOf(STEM_ELEMENT[dayStemIdx]);
    [['month', pillars.month], ['day', pillars.day], ['year', pillars.year], ['hour', pillars.hour]].forEach(function (pair) {
      var p = pair[1];
      if (!p) return;
      var el = ELEMENT_NAMES.indexOf(BRANCH_ELEMENT[p.branchIdx]);
      if (el === dayEl || (el + 1) % 5 === dayEl) support += (pair[0] === 'month' ? 2 : 1);
    });
    var strength = support >= 4 ? 'strong day master' : support >= 2 ? 'balanced day master' : 'weak day master';

    // 경계 안내
    var boundary = null;
    if (cmp === 0) {
      var alt = ganjiOfYear(solar.y);
      boundary = 'Born on the Start of Spring boundary: the year pillar can be either ' + ALT_LABEL(alt, yearGanji) + ', depending on the hour.';
    }
    if (jieInfo.sameDayBoundary) {
      boundary = (boundary ? boundary + ' ' : '') + 'Born on a solar-term boundary, so the month pillar can change with the exact hour.';
    }
    if (timeKnown) {
      var ip = ipchunOf(solar.y);
      if (ip && utcDay(solar.y, ip.month, ip.day) === utcDay(solar.y, solar.m, solar.d)) {
        var gap = Math.abs((time.h * 60 + time.m) - (ip.hour * 60 + ip.minute));
        if (gap <= 30) boundary = 'The birth hour is ' + gap + ' minutes from the Start of Spring instant — a boundary birth, so the year pillar is checked again in the report.';
      }
    }
    if (jie && timeKnown) {
      if (utcDay(jie.y, jie.m, jie.d) === utcDay(solar.y, solar.m, solar.d)) {
        var gap2 = Math.abs((time.h * 60 + time.m) - (jie.h * 60 + jie.mi));
        if (gap2 <= 30 && (!boundary || boundary.indexOf('solar term') < 0)) {
          boundary = 'Born on the ' + jie.name + ' solar-term day: the month pillar can change with the hour.';
        }
      }
    }

    return {
      yearGanji: yearGanji,
      zodiac: { name: yearGanji.zodiac, branch: yearGanji.branch, hanja: yearGanji.branchHanja },
      pillars: pillars,
      sipsin: sipsin,
      elementCounts: counts,
      ilju: ilju,
      strength: strength,
      jie: jie ? { name: jie.name, month: jie.m, day: jie.d, hour: jie.h, minute: jie.mi, monthBranch: monthBranch } : null,
      boundary: boundary,
      dayShifted: dayShift > 0,
      timeKnown: timeKnown
    };
  }
  function ALT_LABEL(a, b) { return b.hanja + ' (' + ganjiPin(b) + ') or ' + a.hanja + ' (' + ganjiPin(a) + ')'; }

  // ---- 2027 정미년 월별 흐름 ----------------------------------------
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

  function relationKinds(a, b) {
    var kinds = {};
    if (a === b) {
      kinds[REL.xingSelf.indexOf(a) >= 0 ? 'hyung' : 'same'] = true;
      return kinds;
    }
    if (pairMatches(REL.chung, a, b)) kinds.chung = true;
    if (groupContains(REL.xing3, a, b) || pairMatches(REL.xing2, a, b)) kinds.hyung = true;
    if (pairMatches(REL.po, a, b)) kinds.pa = true;
    if (pairMatches(REL.hai, a, b)) kinds.hae = true;
    if (pairMatches(REL.liuhe, a, b)) kinds.liuhe = true;
    if (groupContains(REL.sanhe, a, b) && !kinds.liuhe) kinds.banhe = true;
    if (groupContains(REL.fanghe, a, b)) kinds.fanghe = true;
    return kinds;
  }

  var REL_EN = {
    chung: 'clash (沖)', hyung: 'punishment (刑)', pa: 'break (破)', hae: 'harm (害)',
    liuhe: 'six harmony (六合)', banhe: 'half combination (半合)', fanghe: 'direction (方合)'
  };
  var REL_MEANING = {
    chung: 'A month that meets you head-on — position, relationships and standards tend to shift at once',
    hyung: 'A month where a knot you left untied comes up, and gets tidied',
    pa: 'A month where conditions slip — put promises and money in writing, not in words',
    hae: 'A month that quietly drains you — mind the distance you keep from people',
    liuhe: 'A month where a door opens through people — an introduction turns into real work',
    banhe: 'A month that strengthens when shared — move with others rather than alone',
    fanghe: 'A month sharing the same seasonal energy — keep your own pace and it sits easy'
  };
  var PILLAR_EN = { day: 'Day branch', month: 'Month branch', year: 'Year branch', hour: 'Hour branch' };

  function analyzeTargetYear(profile, targetYear) {
    targetYear = targetYear || DEFAULT_TARGET_YEAR;
    var yearGanji = ganjiOfYear(targetYear);
    var targetJi = yearGanji.branch;
    var natal = profile.saju.pillars;
    var natalBranches = {
      year: natal.year ? BRANCHES[natal.year.branchIdx] : null,
      month: BRANCHES[natal.month.branchIdx],
      day: BRANCHES[natal.day.branchIdx],
      hour: natal.hour ? BRANCHES[natal.hour.branchIdx] : null
    };
    var dayStemIdx = natal.day.stemIdx;
    var dayEl = ELEMENT_NAMES.indexOf(STEM_ELEMENT[dayStemIdx]);

    // 대상 연도의 12개월 — 입춘(인월)부터 다음 해 소한(축월)까지
    var table = JIE_TABLE[String(targetYear)];
    var nextTable = JIE_TABLE[String(targetYear + 1)];
    var seq = [];
    for (var k = 1; k <= 11; k++) {
      seq.push({ y: targetYear, raw: table.substr(k * 8, 8), name: JIE_NAMES[k], monthBranch: JIE_MONTH_BRANCH[k] });
    }
    seq.push({ y: targetYear + 1, raw: nextTable.substr(0, 8), name: JIE_NAMES[0], monthBranch: JIE_MONTH_BRANCH[0] });

    var ordered = [];
    for (var i = 0; i < 12; i++) {
      var cur = seq[i];
      var nxt = i < 11 ? seq[i + 1] : { raw: nextTable.substr(8, 8) };
      var startM = +cur.raw.slice(0, 2), startD = +cur.raw.slice(2, 4);
      var startH = +cur.raw.slice(4, 6), startMi = +cur.raw.slice(6, 8);
      var endM = +nxt.raw.slice(0, 2), endD = +nxt.raw.slice(2, 4);
      var branchIdx = cur.monthBranch;
      var orderFromIn = (branchIdx - 2 + 12) % 12;
      var stemIdx = ((yearGanji.stemIndex * 2 + 2) % 10 + orderFromIn) % 10;
      var startYear = cur.y;
      var endYear = i < 11 ? seq[i + 1].y : targetYear + 1;
      ordered.push({
        no: i + 1,
        name: cur.name,
        branch: BRANCHES[branchIdx],
        branchHanja: BRANCHES_HANJA[branchIdx],
        branchIdx: branchIdx,
        stem: STEMS[stemIdx],
        stemIdx: stemIdx,
        label: STEMS[stemIdx] + BRANCHES[branchIdx],
        hanja: STEMS_HANJA[stemIdx] + BRANCHES_HANJA[branchIdx],
        startText: MONTH_SHORT[startM - 1] + ' ' + startD + (startYear !== targetYear ? ' ' + startYear : ''),
        startMonth: startM,
        startTime: pad2(startH) + ':' + pad2(startMi),
        endText: MONTH_SHORT[endM - 1] + ' ' + endD + (endYear !== targetYear ? ' ' + endYear : ''),
        care: 0, go: 0, dayCare: 0, dayGo: 0, careWhy: [], goWhy: [],
        labelText: MONTH_EN[startM - 1] + ' ' + startYear,
        labelEn: STEM_PINYIN[stemIdx] + '-' + BRANCH_PINYIN[branchIdx]
      });
    }

    ordered.forEach(function (mo) {
      // 지지 관계 — 일지 > 월지 > 년지 > 시지
      ['day', 'month', 'year', 'hour'].forEach(function (pos) {
        var nb = natalBranches[pos];
        if (!nb) return;
        var kinds = relationKinds(nb, mo.branch);
        Object.keys(kinds).forEach(function (kind) {
          if (kind === 'same') {
            if (pos === 'day') {
              mo.care += 6;
              mo.careWhy.push({ text: 'The month repeats your day branch ' + brHanPin(mo.branch) + ' — the same note sounding twice', weight: 6, kind: 'chung' });
            }
            return;
          }
          var wC = CARE_WEIGHTS[kind];
          if (wC && wC[pos]) {
            mo.care += wC[pos];
            if (pos === 'day') mo.dayCare += wC[pos];
            mo.careWhy.push({ text: PILLAR_EN[pos] + ' ' + brHanPin(nb) + ' meets the ' + brPin(mo.branch) + ' month — ' + REL_EN[kind], weight: wC[pos], kind: kind });
          }
          var wG = GO_WEIGHTS[kind];
          if (wG && wG[pos]) {
            mo.go += wG[pos];
            if (pos === 'day') mo.dayGo += wG[pos];
            mo.goWhy.push({ text: PILLAR_EN[pos] + ' ' + brHanPin(nb) + ' meets the ' + brPin(mo.branch) + ' month — ' + REL_EN[kind], weight: wG[pos], kind: kind });
          }
        });
      });
      // 천간 — 월간이 일간을 극/생
      var moEl = ELEMENT_NAMES.indexOf(STEM_ELEMENT[mo.stemIdx]);
      if ((moEl + 2) % 5 === dayEl) { mo.care += 15; mo.careWhy.push({ text: 'The month stem ' + STEM_PINYIN[mo.stemIdx] + ' presses down on your Day Master', weight: 15, kind: 'chung' }); }
      if ((dayEl + 2) % 5 === moEl) { mo.go += 12; mo.goWhy.push({ text: 'A month stem your Day Master can press against — effort pays', weight: 12, kind: 'liuhe' }); }
      if ((moEl + 1) % 5 === dayEl) { mo.go += 13; mo.goWhy.push({ text: 'The month stem ' + STEM_PINYIN[mo.stemIdx] + ' feeds your Day Master', weight: 13, kind: 'liuhe' }); }
      if (moEl === dayEl) { mo.care += 4; mo.go += 4; }
      // 세운 지지(미)와 월지 충 — 해 전체가 흔들리는 달
      if (pairMatches(REL.chung, targetJi, mo.branch)) {
        mo.care += 7;
        mo.careWhy.push({ text: targetYear + '’s branch ' + brHanPin(targetJi) + ' clashes with the ' + brPin(mo.branch) + ' month', weight: 7, kind: 'chung' });
      }
      mo.careWhy.sort(function (a, b) { return b.weight - a.weight; });
      mo.goWhy.sort(function (a, b) { return b.weight - a.weight; });
      mo.tone = mo.care >= 30 ? 'caution' : (mo.go >= mo.care && mo.go > 0 ? 'good' : 'neutral');
    });

    var caution = null, best = null;
    ordered.forEach(function (mo) {
      if (!caution) { caution = mo; return; }
      var d1 = mo.dayCare * 100 + mo.care, d0 = caution.dayCare * 100 + caution.care;
      if (d1 > d0) caution = mo;
    });
    ordered.forEach(function (mo) {
      if (!best) { best = mo; return; }
      var d1 = mo.dayGo * 100 + mo.go, d0 = best.dayGo * 100 + best.go;
      if (d1 > d0) best = mo;
    });
    // 조심할 달과 겹치면 다음 후보
    if (best && caution && best.no === caution.no) {
      var alt = null;
      ordered.forEach(function (mo) {
        if (mo.no === caution.no) return;
        if (!alt) { alt = mo; return; }
        var d1 = mo.dayGo * 100 + mo.go, d0 = alt.dayGo * 100 + alt.go;
        if (d1 > d0) alt = mo;
      });
      if (alt) best = alt;
    }
    if (caution) {
      var top = caution.careWhy[0];
      caution.note = REL_MEANING[(top && top.kind) || 'chung'] || '';
      caution.headline = monthNoText(caution) + ' — ' + (top ? top.text : 'a month with a lot pressing at once');
    }
    if (best) {
      var gtop = best.goWhy[0];
      best.note = REL_MEANING[(gtop && gtop.kind) || 'liuhe'] || '';
      best.headline = monthNoText(best) + ' — ' + (gtop ? gtop.text : 'a month that carries you');
    }
    return {
      year: targetYear,
      ganji: yearGanji,
      months: ordered,
      caution: caution,
      go: best,
      summary: caution
        ? 'In ' + targetYear + ' (' + ganjiPin(yearGanji) + ') the month to watch is ' + monthNoText(caution) + '.'
        : 'Nothing in ' + targetYear + ' meets the chart head-on.'
    };
  }

  function monthNoText(mo) {
    return mo.labelText + ' (' + mo.name + ' month · ' + mo.labelEn + ' · ' + mo.startText + '–' + mo.endText + ')';
  }
  function hanjaOf(branch) {
    var i = BRANCHES.indexOf(branch);
    return i >= 0 ? BRANCHES_HANJA[i] : branch;
  }

  // ---- 프로필 계산 ---------------------------------------------------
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
    if (input.name.length > 20) errors.push({ field: 'name', message: 'Please keep the name under 20 characters.' });

    var solar = null, lunar = null;
    if (input.calendar === 'solar') {
      var parsed = parseIsoDate(input.solarDate);
      if (!parsed) errors.push({ field: 'solarDate', message: 'Please choose a birth date.' });
      else if (parsed.y < TABLE_MIN_YEAR || parsed.y > TABLE_MAX_YEAR) {
        errors.push({ field: 'solarDate', message: 'Birth years from ' + TABLE_MIN_YEAR + ' to ' + TABLE_MAX_YEAR + ' are supported.' });
      } else solar = parsed;
      if (solar) lunar = solarToLunar(solar.y, solar.m, solar.d);
    } else {
      var ly = Number(input.lunarYear), lm = Number(input.lunarMonth), ld = Number(input.lunarDay);
      if (!ly || !lm || !ld) errors.push({ field: 'lunarDate', message: 'Please choose a lunar birth date.' });
      else if (ly < TABLE_MIN_YEAR || ly > TABLE_MAX_YEAR) {
        errors.push({ field: 'lunarDate', message: 'Birth years from ' + TABLE_MIN_YEAR + ' to ' + TABLE_MAX_YEAR + ' are supported.' });
      } else {
        var converted = lunarToSolar(ly, lm, ld, input.lunarLeap);
        if (!converted) {
          errors.push({
            field: 'lunarDate',
            message: input.lunarLeap && !leapMonthOf(ly)
              ? 'There is no leap month in ' + ly + '. Please untick the leap-month box.'
              : 'That lunar date does not exist. Check the leap-month box and the day.'
          });
        } else {
          solar = { y: converted.y, m: converted.m, d: converted.d };
          lunar = { y: ly, m: lm, d: ld, leap: !!input.lunarLeap };
        }
      }
    }

    var gender = input.gender === 'male' || input.gender === 'female' ? input.gender : null;
    var time = null, timeUnknown = !!input.timeUnknown;
    if (!timeUnknown) {
      var parsedTime = parseTime(input.time);
      if (parsedTime) time = parsedTime;
      else if (String(input.time || '').trim()) errors.push({ field: 'time', message: 'Please enter the birth time as HH:MM (24-hour).' });
      else timeUnknown = true;
    }

    if (errors.length) return { ok: false, errors: errors };

    // 사주 계산은 성별과 무관하다(대운 방향만 달라진다). 성별은 주문 정보로만 쓴다.
    var saju = computeSaju({ solar: solar, time: time });
    var targetYear = state.targetYear || DEFAULT_TARGET_YEAR;
    var target = analyzeTargetYear({ saju: saju }, targetYear);
    var name = input.name || 'You';

    var profile = {
      name: name,
      hasName: !!input.name,
      gender: gender || '',
      genderText: gender === 'female' ? 'female' : gender === 'male' ? 'male' : '',
      calendar: input.calendar,
      solar: solar,
      solarText: solar.d + ' ' + MONTH_EN[solar.m - 1] + ' ' + solar.y + ' (solar calendar)',
      lunar: lunar,
      lunarText: lunar ? 'lunar ' + lunar.y + '-' + pad2(lunar.m) + '-' + pad2(lunar.d) + (lunar.leap ? ' (leap month)' : '') : '',
      time: time ? time.text : null,
      timeKnown: !!time,
      timeText: time ? 'born ' + time.text : 'birth time unknown',
      saju: saju,
      yearGanji: saju.yearGanji,
      zodiac: saju.zodiac,
      elementCounts: saju.elementCounts,
      relation: relationOf(saju.zodiac.branch, target.ganji.branch),
      targetYear: targetYear,
      targetGanji: target.ganji,
      target: target,
      teaser: buildTeaser(saju, target)
    };
    profile.orderPayload = function (planId) { return buildOrderPayload(profile, planId); };
    return { ok: true, profile: profile };
  }

  function buildTeaser(saju, target) {
    var line = saju.ilju.line;
    var c = target.caution;
    var mm = c ? c.startMonth : null;
    return {
      ilju: line,
      cautionText: c ? (MONTH_EN[mm - 1] + ' · ' + c.name) : '',
      headline: target.year + ' ' + ganjiPin(target.ganji) + ', for a ' + STEM_PINYIN[STEMS.indexOf(saju.ilju.stem)] + ' day master: the month that presses hardest is ' + (mm ? MONTH_EN[mm - 1] : 'none') + '.'
    };
  }

  function buildOrderPayload(profile, planId) {
    var plan = PLANS[planId];
    if (!plan) throw new Error('Unknown product: ' + planId);
    var saju = profile.saju;
    return {
      source: 'janwol-preview-widget',
      version: VERSION,
      plan: plan.id,
      productId: plan.productId,
      formProduct: plan.formProduct,
      productName: plan.name,
      price: plan.price,
      currency: plan.currency,
      createdAt: new Date().toISOString(),
      targetYear: profile.targetYear,
      customer: {
        name: profile.hasName ? profile.name : '',
        gender: profile.gender,
        calendar: profile.calendar,
        birthSolar: profile.solar.y + '-' + pad2(profile.solar.m) + '-' + pad2(profile.solar.d),
        birthLunar: profile.lunar ? profile.lunar.y + '-' + pad2(profile.lunar.m) + '-' + pad2(profile.lunar.d) + (profile.lunar.leap ? ' (leap month)' : '') : '',
        birthTime: profile.timeKnown ? profile.time : '',
        timeKnown: profile.timeKnown
      },
      preview: {
        ganji: saju.pillars.year.label,
        pillars: {
          year: saju.pillars.year.label,
          month: saju.pillars.month.label,
          day: saju.pillars.day.label,
          hour: saju.pillars.hour ? saju.pillars.hour.label : ''
        },
        ilju: saju.ilju.key,
        strength: saju.strength,
        zodiac: saju.zodiac.name,
        caution: profile.target.caution ? profile.target.caution.label + ' ' + profile.target.caution.name : '',
        go: profile.target.go ? profile.target.go.label + ' ' + profile.target.go.name : ''
      }
    };
  }

  // ---- 렌더링 -------------------------------------------------------
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  var EL_CLASS = { '목': 'el-wood', '화': 'el-fire', '토': 'el-earth', '금': 'el-metal', '수': 'el-water' };

  function elementBars(counts) {
    var total = 0;
    ELEMENT_NAMES.forEach(function (name) { total += counts[name]; });
    if (!total) total = 1;
    return ELEMENT_NAMES.map(function (name) {
      var value = counts[name];
      var width = Math.round((value / total) * 100);
      return '<div class="jw-bar" data-element="' + ELEMENT_EN[name] + '">' +
        '<span class="jw-bar__label">' + ELEMENT_EN[name] + '<em>' + ELEMENT_HANJA[name] + '</em></span>' +
        '<span class="jw-bar__track"><span class="jw-bar__fill ' + EL_CLASS[name] + '" style="width:' + width + '%"></span></span>' +
        '<span class="jw-bar__value">' + value + '</span>' +
        '</div>';
    }).join('');
  }

  function pillarCell(kind, pillar, sipsin, isDay, unknown) {
    if (unknown) {
      return '<div class="jw-pillar jw-pillar--unknown">' +
        '<span class="jw-pillar__kind">' + kind + '</span>' +
        '<span class="jw-pillar__hanja">?</span>' +
        '<span class="jw-pillar__ko">unknown</span>' +
        '</div>';
    }
    var stemEl = STEM_ELEMENT[pillar.stemIdx];
    var branchEl = BRANCH_ELEMENT[pillar.branchIdx];
    return '<div class="jw-pillar' + (isDay ? ' jw-pillar--day' : '') + '">' +
      '<span class="jw-pillar__kind">' + kind + (isDay ? ' · you' : '') + '</span>' +
      '<span class="jw-pillar__sipsin">' + escapeHtml(sipsin.stem) + '</span>' +
      '<span class="jw-pillar__hanja ' + EL_CLASS[stemEl] + '">' + STEMS_HANJA[pillar.stemIdx] + '</span>' +
      '<span class="jw-pillar__ko">' + STEM_PINYIN[pillar.stemIdx] + '<em>' + ELEMENT_EN[stemEl] + '</em></span>' +
      '<span class="jw-pillar__hanja ' + EL_CLASS[branchEl] + '">' + BRANCHES_HANJA[pillar.branchIdx] + '</span>' +
      '<span class="jw-pillar__ko">' + BRANCH_PINYIN[pillar.branchIdx] + '<em>' + ELEMENT_EN[branchEl] + '</em></span>' +
      '<span class="jw-pillar__sipsin jw-pillar__sipsin--jiji">' + escapeHtml(sipsin.branch) + '</span>' +
      '</div>';
  }

  function eightCharsHtml(saju) {
    return '<div class="jw-pillars" role="table" aria-label="Your four pillars, eight characters">' +
      pillarCell('Year', saju.pillars.year, saju.sipsin.year, false, false) +
      pillarCell('Month', saju.pillars.month, saju.sipsin.month, false, false) +
      pillarCell('Day', saju.pillars.day, saju.sipsin.day, true, false) +
      pillarCell('Hour', saju.pillars.hour, saju.sipsin.hour, false, !saju.pillars.hour) +
      '</div>';
  }

  function monthGridHtml(target, locked) {
    return '<div class="jw-months' + (locked ? ' jw-blur' : '') + '" aria-hidden="' + (locked ? 'true' : 'false') + '">' +
      target.months.map(function (mo) {
        // While locked, no good/watch colour is rendered, so the blur leaks no answer.
        var cls = locked ? '' : (mo.tone === 'caution' ? 'is-caution' : mo.tone === 'good' ? 'is-good' : '');
        var tag = locked ? '···' : (mo.tone === 'caution' ? 'watch' : mo.tone === 'good' ? 'open' : 'steady');
        return '<div class="jw-month ' + cls + '">' +
          '<span class="jw-month__no">' + MONTH_SHORT[mo.startMonth - 1] + '</span>' +
          '<span class="jw-month__ganji">' + mo.labelEn + '</span>' +
          '<span class="jw-month__tag">' + tag + '</span>' +
          '</div>';
      }).join('') + '</div>';
  }

  function resultHtml(profile) {
    var saju = profile.saju;
    var target = profile.target;
    var c = target.caution, g = target.go;

    var boundaryNote = saju.boundary
      ? '<p class="jw-note jw-note--warn" id="jw-boundary-note">' + escapeHtml(saju.boundary) + '</p>' : '';

    var lockList = [
      ['The month-by-month flow', '████ ███ ████'],
      ['Months to push · to hold', '████ · ████'],
      ['Three moves to avoid', '██████ ████'],
      ['Your own question, answered', 'money · love · work · family']
    ].map(function (row) {
      return '<li><span>' + row[0] + '</span><span class="jw-redact">' + row[1] + '</span></li>';
    }).join('');

    var elementLine = profile.elementCounts ? '' : '';

    return '' +
      '<div class="jw-free">' +
        '<p class="jw-eyebrow">Free timing chart · ' + profile.targetYear + ' ' + ganjiPin(profile.targetGanji) + ' · Fire Goat</p>' +
        '<div class="jw-free__head">' +
          '<h2 class="jw-free__title">' + (profile.hasName ? escapeHtml(profile.name) + ' — your eight characters' : 'Your eight characters') + '</h2>' +
          '<button type="button" class="jw-again" data-jw-reset>Start over</button>' +
        '</div>' +
        '<p class="jw-free__meta" id="jw-solar-note">' +
          escapeHtml(profile.solarText) + ' · ' + escapeHtml(profile.timeText) +
          (profile.lunarText ? '<br><span class="jw-sub">' + escapeHtml(profile.lunarText) + '</span>' : '') +
        '</p>' +
        eightCharsHtml(saju) +
        '<p class="jw-pillars__meta" id="jw-pillars-meta">' +
          ZODIAC_EN[BRANCHES.indexOf(saju.zodiac.branch)] + ' · Day Master ' + STEM_PINYIN[saju.pillars.day.stemIdx] +
          ' (' + ELEMENT_HANJA[saju.ilju.stemElement] + ' ' + ELEMENT_EN[saju.ilju.stemElement] + ') · ' + escapeHtml(saju.strength) +
          (saju.dayShifted ? ' · born after 23:00, so the day pillar is the next day' : '') +
        '</p>' +
        '<article class="jw-card jw-card--ilju" id="jw-ilju">' +
          '<h3>Your Day Pillar <span class="jw-ilju__hanja">' + escapeHtml(saju.ilju.hanja) + '</span> ' + escapeHtml(pillarPin(saju.pillars.day)) + '</h3>' +
          '<p class="jw-ilju__line">' + escapeHtml(saju.ilju.line) + '</p>' +
        '</article>' +
        '<article class="jw-card jw-card--caution" id="jw-caution">' +
          '<h3>' + profile.targetYear + ' ' + ganjiPin(profile.targetGanji) + ' · the month to watch</h3>' +
          (c
            ? '<p class="jw-card__big jw-caution__big">' + escapeHtml(c.labelText) + ' <span class="jw-caution__ganji">' + escapeHtml(c.labelEn) + ' · ' + escapeHtml(c.name) + '</span></p>' +
              '<p class="jw-card__sub">' + escapeHtml(c.startText) + ' – ' + escapeHtml(c.endText) + ' · ' +
              escapeHtml(c.careWhy.length ? c.careWhy[0].text : 'a month with several relations at once') + '</p>' +
              (c.note ? '<p class="jw-card__sub">' + escapeHtml(c.note) + '</p>' : '')
            : '<p class="jw-card__big">No month meets you head-on</p>') +
        '</article>' +
        '<article class="jw-card jw-card--elements">' +
          '<h3>Five Elements <span class="jw-card__unit">counted over the eight characters</span></h3>' +
          '<div class="jw-bars" id="jw-out-elements">' + elementBars(profile.elementCounts) + '</div>' +
        '</article>' +
        boundaryNote +
        '<div class="jw-lock" id="jw-lock">' +
          '<div class="jw-lock__head">' +
            '<span class="jw-lock__icon" aria-hidden="true">🔒</span>' +
            '<div>' +
              '<h3>' + (profile.hasName ? escapeHtml(profile.name) + '’s ' : 'Your ') + profile.targetYear + ', month by month</h3>' +
              '<p>A timing calendar for the whole year: the months to push, the months to hold, and what each one meets in your chart. Unlocked in the paid reading.</p>' +
            '</div>' +
          '</div>' +
          '<ul class="jw-lock__list jw-lock__list--redact" aria-hidden="true">' + lockList + '</ul>' +
          '<div class="jw-months-wrap">' + monthGridHtml(target, true) + '</div>' +
          '<div class="jw-plans">' +
            '<a class="jw-plan" data-plan-track="starter" href="' + PLANS.starter.url + '">' +
              '<span class="jw-plan__name">' + escapeHtml(PLANS.starter.name) + '<span class="jw-plan__price-in">' + PLANS.starter.priceText + '</span></span>' +
              '<span class="jw-plan__desc">' + escapeHtml(PLANS.starter.contents.join(' · ')) + '</span>' +
            '</a>' +
            '<a class="jw-plan jw-plan--full" data-plan-track="full" href="' + PLANS.full.url + '">' +
              '<span class="jw-plan__name">' + escapeHtml(PLANS.full.name) + '<span class="jw-plan__price-in">' + PLANS.full.priceText + '</span></span>' +
              '<span class="jw-plan__desc">' + escapeHtml(PLANS.full.contents.join(' · ')) + '</span>' +
            '</a>' +
            '<a class="jw-plan" data-plan-track="deep" href="' + PLANS.deep.url + '">' +
              '<span class="jw-plan__name">' + escapeHtml(PLANS.deep.name) + '<span class="jw-plan__price-in">' + PLANS.deep.priceText + '</span></span>' +
              '<span class="jw-plan__desc">' + escapeHtml(PLANS.deep.contents.join(' · ')) + '</span>' +
            '</a>' +
          '</div>' +
          '<p class="jw-lock__note">Each tier opens the same chart you just calculated. Checkout is on Gumroad; the PDF arrives by email within 24 hours, 48 with a question.</p>' +
        '</div>' +
        '<pre class="jw-order-out" id="jw-order-out" hidden></pre>' +
      '</div>';
  }

  // ---- 주문 연결 -----------------------------------------------------
  function fillOrderForm(form, payload) {
    if (!form) return;
    var values = {
      plan: payload.plan,
      product: payload.formProduct || payload.productId,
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
      relation: payload.preview.ilju,
      source: payload.source
    };
    Object.keys(values).forEach(function (key) {
      var field = form.elements ? form.elements[key] : null;
      if (!field) return;
      if (field instanceof Array) {
        for (var i = 0; i < field.length; i++) {
          if (field[i].type === 'radio' || field[i].type === 'checkbox') field[i].checked = field[i].value === values[key];
          else if (i === 0) field[i].value = values[key];
        }
      } else if (field.type === 'radio' || field.type === 'checkbox') {
        field.checked = String(field.value) === String(values[key]);
      } else field.value = values[key];
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
    });
    form.dispatchEvent(new CustomEvent('janwol:orderFilled', { detail: payload, bubbles: true }));
  }

  function buildOrderUrl(payload, baseUrl) {
    var base = baseUrl || state.orderUrl;
    if (!base) return '';
    var query = [
      ['plan', payload.plan], ['product', payload.formProduct || payload.productId], ['price', payload.price],
      ['name', payload.customer.name], ['gender', payload.customer.gender],
      ['birth_solar', payload.customer.birthSolar], ['birth_time', payload.customer.birthTime],
      ['ganji', payload.preview.ganji], ['zodiac', payload.preview.zodiac],
      ['ilju', payload.preview.ilju], ['target_year', payload.targetYear]
    ].map(function (pair) {
      return encodeURIComponent(pair[0]) + '=' + encodeURIComponent(String(pair[1] == null ? '' : pair[1]));
    }).join('&');
    return base + (base.indexOf('?') >= 0 ? '&' : '?') + query;
  }

  // ---- 위젯 초기화 ---------------------------------------------------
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
    if (!root) throw new Error('JANWOL widget container ([data-janwol-widget]) not found.');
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

    fillSelect(lunarYear, TABLE_MIN_YEAR, TABLE_MAX_YEAR, '');
    if (lunarYear) {
      var allYears = [];
      for (var y = TABLE_MAX_YEAR; y >= TABLE_MIN_YEAR; y--) allYears.push(y);
      lunarYear.innerHTML = allYears.map(function (v) { return '<option value="' + v + '">' + v + '</option>'; }).join('');
      lunarYear.value = '1995';
    }
    fillSelect(lunarMonth, 1, 12, '');
    fillSelect(lunarDay, 1, 30, '');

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
      if (solarPanel) {
        var wrap = solarPanel.closest('[data-jw-panel="solar"]');
        if (wrap) wrap.hidden = isLunar;
      }
      if (lunarPanel) lunarPanel.hidden = !isLunar;
    }
    function syncLeap() {
      if (!lunarYear || !lunarLeap) return;
      var year = Number(lunarYear.value);
      var leap = leapMonthOf(year);
      lunarLeap.disabled = !leap;
      if (!leap) lunarLeap.checked = false;
      if (leapHint) leapHint.textContent = leap ? year + ' has a leap month ' + leap + '.' : year + ' has no leap month.';
      syncLunarDays();
    }
    function syncLunarDays() {
      if (!lunarMonth || !lunarDay) return;
      var year = Number(lunarYear.value), month = Number(lunarMonth.value);
      var leap = !!(lunarLeap && lunarLeap.checked);
      var days = daysInLunarMonth(year, month, leap);
      if (!days) return;
      var currentDay = Number(lunarDay.value) || 1;
      fillSelect(lunarDay, 1, days, '');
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
      errorBox.innerHTML = '<strong>Check your details.</strong><ul>' +
        errors.map(function (item) { return '<li>' + escapeHtml(item.message) + '</li>'; }).join('') + '</ul>';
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
        try { if (resultBox.scrollIntoView) resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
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
      if (orderOut) { orderOut.hidden = false; orderOut.textContent = JSON.stringify(payload, null, 2); }
      if (typeof root.dispatchEvent === 'function') {
        root.dispatchEvent(new CustomEvent('janwol:selectPlan', { detail: payload, bubbles: true }));
      }
      var handler = typeof state.onSelectPlan === 'function' ? state.onSelectPlan : config.onSelectPlan;
      if (typeof handler === 'function') handler(payload, profile);
      var url = buildOrderUrl(payload, config.orderUrl);
      if (url && config.orderUrl) window.location.href = url;
      return payload;
    }

    if (form) form.addEventListener('submit', function (event) { event.preventDefault(); render(); });
    root.addEventListener('click', function (event) {
      var trigger = event.target.closest('[data-jw-plan]');
      if (trigger) { event.preventDefault(); selectPlan(trigger.getAttribute('data-jw-plan')); return; }
      var resetter = event.target.closest('[data-jw-reset]');
      if (resetter) {
        event.preventDefault();
        if (root.__janwolInit) root.__janwolInit.reset();
        try { if (form && form.scrollIntoView) form.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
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
      try { return init(el); } catch (error) {
        if (typeof console !== 'undefined' && console.warn) console.warn('[janwol]', error.message);
        return null;
      }
    };
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', run); return null; }
    return run();
  }

  autoInit();

  return {
    VERSION: VERSION,
    PLANS: PLANS,
    ILJU: ILJU,
    TABLES: { LUNAR: LUNAR_TABLE, JIE: JIE_TABLE, MIN_YEAR: TABLE_MIN_YEAR, MAX_YEAR: TABLE_MAX_YEAR },
    configure: configure,
    init: init,
    autoInit: autoInit,
    computeProfile: computeProfile,
    computeSaju: computeSaju,
    analyzeTargetYear: analyzeTargetYear,
    ganjiOfYear: ganjiOfYear,
    ipchunOf: ipchunOf,
    jieAt: jieAt,
    lunarToSolar: lunarToSolar,
    solarToLunar: solarToLunar,
    leapMonthOf: leapMonthOf,
    daysInLunarMonth: daysInLunarMonth,
    relationOf: relationOf,
    sipsinOf: sipsinOf,
    buildOrderUrl: buildOrderUrl
  };
});
