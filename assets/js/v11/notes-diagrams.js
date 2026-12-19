/* ==========================================================
   삼둥올백 — 요점정리 공식 도식 (인라인 SVG + 가로 2단 핵심 정리)
   · notes.js가 단원 id에 맞는 도식을 '자료로 이해하기' 첫머리에 넣습니다.
   · 왼쪽 = 도식(또는 공식) / 오른쪽 = 공식·핵심 포인트·단위·예·함정
   · 2026-12-19 #71648 1차 → #71915 대표님 지시: 세모 옆 가로 공간을 알차게
   ========================================================== */
window.OLBAEK_DIAGRAMS = {
 "e6-math-1-3-p1": {
  "t": "거리 · 속력 · 시간 세모 공식",
  "fig": "<svg viewBox=\"0 0 132 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><path d=\"M66 6 L8 86 L124 86 Z\" stroke=\"#9CCBF5\" stroke-width=\"2.8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><line x1=\"31.2\" y1=\"54.0\" x2=\"100.8\" y2=\"54.0\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><line x1=\"66\" y1=\"54.0\" x2=\"66\" y2=\"86\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><text x=\"66\" y=\"43\" text-anchor=\"middle\" font-size=\"13.5\" font-weight=\"800\" fill=\"#111827\" >거리</text><text x=\"41\" y=\"74\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >속력</text><text x=\"91\" y=\"74\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >시간</text></svg>",
  "side": "<div class=\"nt-df\">거리 = 속력 × 시간</div><div class=\"nt-df\">속력 = 거리 ÷ 시간</div><div class=\"nt-df\">시간 = 거리 ÷ 속력</div><div class=\"nt-dl bl\">손으로 가리면 나머지가 계산법!</div><div class=\"nt-dl bl\">단위 먼저 맞추기 — 시↔분, km↔m</div><div class=\"nt-dl pk\"><b>예)</b> 60 km를 2시간 → 속력 30 km/h</div>"
 },
 "m1-math-2-5-p1": {
  "t": "n각형의 내각의 합",
  "fig": "<svg viewBox=\"0 0 132 118\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><polygon points=\"66.0,14.0 109.7,45.8 93.0,97.2\" fill=\"#DCEBFB\" stroke=\"none\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><polygon points=\"66.0,14.0 93.0,97.2 39.0,97.2\" fill=\"#FFF3BF\" stroke=\"none\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><polygon points=\"66.0,14.0 39.0,97.2 22.3,45.8\" fill=\"#E6F1FB\" stroke=\"none\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><line x1=\"66.0\" y1=\"14.0\" x2=\"109.7\" y2=\"45.8\" stroke=\"#111827\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><line x1=\"109.7\" y1=\"45.8\" x2=\"93.0\" y2=\"97.2\" stroke=\"#111827\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><line x1=\"93.0\" y1=\"97.2\" x2=\"39.0\" y2=\"97.2\" stroke=\"#111827\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><line x1=\"39.0\" y1=\"97.2\" x2=\"22.3\" y2=\"45.8\" stroke=\"#111827\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><line x1=\"22.3\" y1=\"45.8\" x2=\"66.0\" y2=\"14.0\" stroke=\"#111827\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><line x1=\"66.0\" y1=\"14.0\" x2=\"93.0\" y2=\"97.2\" stroke=\"#4B5563\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-dasharray=\"3.5 2.5\"/><line x1=\"66.0\" y1=\"14.0\" x2=\"39.0\" y2=\"97.2\" stroke=\"#4B5563\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-dasharray=\"3.5 2.5\"/><circle cx=\"66.0\" cy=\"14.0\" r=\"2.2\" fill=\"#111827\"/><circle cx=\"109.7\" cy=\"45.8\" r=\"2.2\" fill=\"#111827\"/><circle cx=\"93.0\" cy=\"97.2\" r=\"2.2\" fill=\"#111827\"/><circle cx=\"39.0\" cy=\"97.2\" r=\"2.2\" fill=\"#111827\"/><circle cx=\"22.3\" cy=\"45.8\" r=\"2.2\" fill=\"#111827\"/><text x=\"66\" y=\"73\" text-anchor=\"middle\" font-size=\"9.5\" font-weight=\"800\" fill=\"#374151\" >삼각형</text><text x=\"66\" y=\"85\" text-anchor=\"middle\" font-size=\"9.5\" font-weight=\"800\" fill=\"#374151\" >3개</text></svg>",
  "side": "<div class=\"nt-df\">내각의 합 = (n − 2) × 180°</div><div class=\"nt-dl\">n각형은 삼각형 (n − 2)개로 나뉜다</div><div class=\"nt-dl gr\">외각의 합 = 360° (항상!)</div><div class=\"nt-dl\">대각선 수 = n(n − 3) ÷ 2</div><div class=\"nt-dl\">정n각형 한 내각 = (n − 2) × 180° ÷ n</div><div class=\"nt-dl pk\"><b>예)</b> 오각형 → 3 × 180° = 540°</div>"
 },
 "m1-sci-2-1-p1": {
  "t": "거리 · 속력 · 시간 세모 공식",
  "fig": "<svg viewBox=\"0 0 132 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><path d=\"M66 6 L8 86 L124 86 Z\" stroke=\"#9CCBF5\" stroke-width=\"2.8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><line x1=\"31.2\" y1=\"54.0\" x2=\"100.8\" y2=\"54.0\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><line x1=\"66\" y1=\"54.0\" x2=\"66\" y2=\"86\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><text x=\"66\" y=\"43\" text-anchor=\"middle\" font-size=\"13.5\" font-weight=\"800\" fill=\"#111827\" >거리</text><text x=\"41\" y=\"74\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >속력</text><text x=\"91\" y=\"74\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >시간</text></svg>",
  "side": "<div class=\"nt-df\">거리 = 속력 × 시간</div><div class=\"nt-df\">속력 = 거리 ÷ 시간</div><div class=\"nt-df\">시간 = 거리 ÷ 속력</div><div class=\"nt-dl bl\">속력의 단위 — m/s, km/h</div><div class=\"nt-dl\">방향까지 나타내면 속도!</div><div class=\"nt-dl pk\"><b>예)</b> 100 m를 20초 → 100 ÷ 20 = 5 m/s</div>"
 },
 "m1-sci-2-4-p1": {
  "t": "질량 · 밀도 · 부피 세모 공식",
  "fig": "<svg viewBox=\"0 0 132 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><path d=\"M66 6 L8 86 L124 86 Z\" stroke=\"#9CCBF5\" stroke-width=\"2.8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><line x1=\"31.2\" y1=\"54.0\" x2=\"100.8\" y2=\"54.0\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><line x1=\"66\" y1=\"54.0\" x2=\"66\" y2=\"86\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><text x=\"66\" y=\"43\" text-anchor=\"middle\" font-size=\"13.5\" font-weight=\"800\" fill=\"#111827\" >질량</text><text x=\"41\" y=\"74\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >밀도</text><text x=\"91\" y=\"74\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >부피</text></svg>",
  "side": "<div class=\"nt-df\">질량 = 밀도 × 부피</div><div class=\"nt-df\">밀도 = 질량 ÷ 부피</div><div class=\"nt-df\">부피 = 질량 ÷ 밀도</div><div class=\"nt-dl\">같은 물질이면 밀도는 항상 같다</div><div class=\"nt-dl bl\">단위 — g/cm³, kg/m³</div><div class=\"nt-dl pk\"><b>예)</b> 질량 54 g, 부피 20 cm³ → 2.7 g/cm³</div>"
 },
 "m2-math-1-2-p1": {
  "t": "지수법칙 — 지수끼리 어떻게?",
  "k": "x",
  "fig": "<div class=\"nt-df\">a<sup>m</sup> × a<sup>n</sup> = a<sup>m+n</sup></div><div class=\"nt-df\">a<sup>m</sup> ÷ a<sup>n</sup> = a<sup>m−n</sup></div><div class=\"nt-df\">(a<sup>m</sup>)<sup>n</sup> = a<sup>mn</sup></div><div class=\"nt-df\">a<sup>0</sup> = 1   (a ≠ 0)</div>",
  "side": "<div class=\"nt-dl bl\">곱하면 → 지수를 더한다</div><div class=\"nt-dl bl\">나누면 → 지수를 뺀다</div><div class=\"nt-dl gr\">거듭제곱 → 지수를 곱한다</div><div class=\"nt-dl\">0제곱은 1! (밑이 0이 아닐 때)</div><div class=\"nt-dl am\">밑이 다르면 지수법칙 못 쓴다</div><div class=\"nt-dl pk\"><b>예)</b> 2³ × 2² = 2⁵,  (2³)² = 2⁶</div>"
 },
 "m2-math-2-4-p1": {
  "t": "닮음비 → 넓이·부피의 비",
  "k": "x",
  "fig": "<div class=\"nt-df\">닮음비   a : b</div><div class=\"nt-df\">넓이의 비   a² : b²</div><div class=\"nt-df\">부피의 비   a³ : b³</div>",
  "side": "<div class=\"nt-dl bl\">대응각은 같고 대응변 비는 일정</div><div class=\"nt-dl bl\">2 : 3 → 넓이 4 : 9 · 부피 8 : 27</div><div class=\"nt-dl\">무게중심은 중선을 2 : 1로 나눈다</div><div class=\"nt-dl pk\">넓이는 k²배, 부피는 k³배</div>"
 },
 "m2-math-2-5-p1": {
  "t": "피타고라스 정리 — 직각삼각형",
  "fig": "<svg viewBox=\"0 0 132 110\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><polygon points=\"22,14 116,94 22,94\" fill=\"#E6F1FB\" stroke=\"none\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M22 14 L116 94 L22 94 Z\" stroke=\"#111827\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M22 80 L34 80 L34 94\" stroke=\"#111827\" stroke-width=\"1.3\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"13\" y=\"58\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"850\" fill=\"#2563EB\" >a</text><text x=\"69\" y=\"106\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"850\" fill=\"#1E8A4C\" >b</text><text x=\"80\" y=\"40\" text-anchor=\"middle\" font-size=\"11.2\" font-weight=\"800\" fill=\"#5B3FA6\" >c (빗변)</text><text x=\"14\" y=\"21\" text-anchor=\"middle\" font-size=\"8.5\" font-weight=\"700\" fill=\"#6B7280\" >A</text><text x=\"122\" y=\"102\" text-anchor=\"middle\" font-size=\"8.5\" font-weight=\"700\" fill=\"#6B7280\" >B</text><text x=\"12\" y=\"104\" text-anchor=\"middle\" font-size=\"8.5\" font-weight=\"700\" fill=\"#6B7280\" >C</text></svg>",
  "side": "<div class=\"nt-df\">a² + b² = c²</div><div class=\"nt-dl\">c는 가장 긴 변 — 빗변</div><div class=\"nt-dl bl\">빗변 c = √(a² + b²)</div><div class=\"nt-dl bl\">다른 변 = √(c² − a²)</div><div class=\"nt-dl pk\">자주 나오는 짝 3 : 4 : 5, 5 : 12 : 13</div><div class=\"nt-dl pk\"><b>예)</b> 3² + 4² = 25 → c = 5</div>"
 },
 "m2-sci-1-2-p1": {
  "t": "옴의 법칙 — 전압 · 전류 · 저항 세모 공식",
  "fig": "<svg viewBox=\"0 0 132 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><path d=\"M66 6 L8 86 L124 86 Z\" stroke=\"#9CCBF5\" stroke-width=\"2.8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><line x1=\"31.2\" y1=\"54.0\" x2=\"100.8\" y2=\"54.0\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><line x1=\"66\" y1=\"54.0\" x2=\"66\" y2=\"86\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><text x=\"66\" y=\"43\" text-anchor=\"middle\" font-size=\"13.5\" font-weight=\"800\" fill=\"#111827\" >전압 V</text><text x=\"41\" y=\"74\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >전류 I</text><text x=\"91\" y=\"74\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >저항 R</text></svg>",
  "side": "<div class=\"nt-df\">전압 V = 전류 I × 저항 R</div><div class=\"nt-df\">전류 I = 전압 V ÷ 저항 R</div><div class=\"nt-df\">저항 R = 전압 V ÷ 전류 I</div><div class=\"nt-dl bl\">단위 — V(볼트) · A(암페어) · Ω(옴)</div><div class=\"nt-dl\">저항이 같을 때 전압 ↑ → 전류 ↑</div><div class=\"nt-dl pk\"><b>예)</b> 6 V ÷ 2 A = 3 Ω</div>"
 },
 "m2-sci-1-3-p1": {
  "t": "소금물 농도 공식",
  "fig": "<svg viewBox=\"0 0 100 104\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><text x=\"50\" y=\"11\" text-anchor=\"middle\" font-size=\"9.4\" font-weight=\"800\" fill=\"#1F2937\" >소금물 100 g</text><path d=\"M22 38 L22 88 Q22 92 28 92 L72 92 Q78 92 78 88 L78 38 Z\" fill=\"#CFE7FB\"/><path d=\"M22 74 L22 88 Q22 92 28 92 L72 92 Q78 92 78 88 L78 74 Z\" fill=\"#FFE08A\"/><path d=\"M20 14 L20 86 Q20 94 29 94 L71 94 Q80 94 80 86 L80 14\" stroke=\"#374151\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"50\" y=\"56\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"750\" fill=\"#1F5A8C\" >물 80 g</text><text x=\"50\" y=\"86\" text-anchor=\"middle\" font-size=\"10.4\" font-weight=\"800\" fill=\"#7A4B00\" >소금 20 g</text></svg>",
  "side": "<div class=\"nt-df\">농도(%) = 용질 ÷ 용액 × 100</div><div class=\"nt-df\">용질 = 용액 × 농도 ÷ 100</div><div class=\"nt-dl\">용액 = 용질 + 용매</div><div class=\"nt-dl bl\">소금물 100 g = 소금 20 g + 물 80 g</div><div class=\"nt-dl pk\"><b>예)</b> 20 ÷ 100 × 100 = 20%</div>"
 },
 "m2-sci-2-4-p1": {
  "t": "전력 · 전압 · 전류 세모 공식",
  "fig": "<svg viewBox=\"0 0 132 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><path d=\"M66 6 L8 86 L124 86 Z\" stroke=\"#9CCBF5\" stroke-width=\"2.8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><line x1=\"31.2\" y1=\"54.0\" x2=\"100.8\" y2=\"54.0\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><line x1=\"66\" y1=\"54.0\" x2=\"66\" y2=\"86\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><text x=\"66\" y=\"43\" text-anchor=\"middle\" font-size=\"13.5\" font-weight=\"800\" fill=\"#111827\" >전력 P</text><text x=\"41\" y=\"74\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >전압 V</text><text x=\"91\" y=\"74\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >전류 I</text></svg>",
  "side": "<div class=\"nt-df\">전력 P = 전압 V × 전류 I</div><div class=\"nt-df\">전압 V = 전력 P ÷ 전류 I</div><div class=\"nt-df\">전류 I = 전력 P ÷ 전압 V</div><div class=\"nt-dl bl\">단위 — W(와트), 1 kW = 1000 W</div><div class=\"nt-dl\">전력량 = 전력 × 시간 (Wh)</div><div class=\"nt-dl pk\"><b>예)</b> 220 V × 0.5 A = 110 W</div>"
 },
 "m3-math-1-3-p1": {
  "t": "근의 공식 · 판별식",
  "fig": "<svg viewBox=\"0 0 132 84\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><text x=\"25\" y=\"41\" text-anchor=\"end\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >x =</text><text x=\"79\" y=\"27\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"800\" fill=\"#111827\" >−b ± √(b² − 4ac)</text><line x1=\"29\" y1=\"33\" x2=\"130\" y2=\"33\" stroke=\"#111827\" stroke-width=\"1.5\" stroke-linecap=\"butt\"/><text x=\"79\" y=\"51\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >2a</text><text x=\"79\" y=\"67\" text-anchor=\"middle\" font-size=\"8.0\" font-weight=\"650\" fill=\"#6B7280\" >a: x²의 계수 · b: x의 계수</text><text x=\"79\" y=\"78\" text-anchor=\"middle\" font-size=\"8.0\" font-weight=\"650\" fill=\"#6B7280\" >c: 상수항 · a ≠ 0</text></svg>",
  "side": "<div class=\"nt-df\">판별식  D = b² − 4ac</div><div class=\"nt-dl gr\">D &gt; 0 → 서로 다른 두 실근</div><div class=\"nt-dl am\">D = 0 → 중근 (한 개)</div><div class=\"nt-dl rd\">D &lt; 0 → 실근 없음</div><div class=\"nt-dl pk\"><b>예)</b> x² − 3x + 2 = 0 → D = 1 → x = 1, 2</div>"
 },
 "m3-math-1-4-p1": {
  "t": "이차함수 y = a(x − p)² + q",
  "fig": "<svg viewBox=\"0 0 132 104\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><line x1=\"6\" y1=\"84\" x2=\"126\" y2=\"84\" stroke=\"#4B5563\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><line x1=\"14\" y1=\"8\" x2=\"14\" y2=\"96\" stroke=\"#4B5563\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><path d=\"M36 88 Q70 -28 104 88\" stroke=\"#2563EB\" stroke-width=\"2.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><line x1=\"70\" y1=\"12\" x2=\"70\" y2=\"92\" stroke=\"#9CA3AF\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-dasharray=\"4 3\"/><circle cx=\"70\" cy=\"30\" r=\"3.2\" fill=\"#D14343\"/><text x=\"18\" y=\"52\" text-anchor=\"start\" font-size=\"10.5\" font-weight=\"800\" fill=\"#D14343\" >(p, q)</text><text x=\"65\" y=\"18\" text-anchor=\"end\" font-size=\"9.2\" font-weight=\"750\" fill=\"#6B7280\" >x = p</text><text x=\"118\" y=\"97\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"650\" fill=\"#6B7280\" >x</text><text x=\"20\" y=\"13\" text-anchor=\"middle\" font-size=\"9\" font-weight=\"650\" fill=\"#6B7280\" >y</text></svg>",
  "side": "<div class=\"nt-df\">꼭짓점 (p, q) · 축 x = p</div><div class=\"nt-dl bl\">a &gt; 0 → 아래로 볼록, 최솟값</div><div class=\"nt-dl am\">a &lt; 0 → 위로 볼록, 최댓값</div><div class=\"nt-dl\">|a|가 클수록 폭은 좁다</div><div class=\"nt-dl pk\"><b>예)</b> y = (x − 2)² + 3 → 꼭짓점 (2, 3)</div>"
 },
 "m3-math-2-1-p1": {
  "t": "삼각비 — 직각삼각형의 세 가지 비",
  "fig": "<svg viewBox=\"0 0 132 106\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><polygon points=\"8,90 100,90 100,14\" fill=\"#E6F1FB\" stroke=\"none\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M8 90 L100 90 L100 14 Z\" stroke=\"#111827\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M100 78 L88 78 L88 90\" stroke=\"#111827\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M34 90 A26 26 0 0 0 28 73.4\" stroke=\"#D14343\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"39\" y=\"86\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"850\" fill=\"#D14343\" >A</text><text x=\"104\" y=\"54\" text-anchor=\"start\" font-size=\"10.2\" font-weight=\"800\" fill=\"#2563EB\" >높이</text><text x=\"54\" y=\"102\" text-anchor=\"middle\" font-size=\"10.2\" font-weight=\"800\" fill=\"#1E8A4C\" >밑변</text><text x=\"48\" y=\"44\" text-anchor=\"middle\" font-size=\"10.2\" font-weight=\"800\" fill=\"#5B3FA6\" >빗변</text></svg>",
  "side": "<div class=\"nt-df\">sin A = 높이 ÷ 빗변</div><div class=\"nt-df\">cos A = 밑변 ÷ 빗변</div><div class=\"nt-df\">tan A = 높이 ÷ 밑변</div><div class=\"nt-dl\">tan A = sin A ÷ cos A</div><div class=\"nt-dl pk\">sin 30° = 1/2 · tan 45° = 1</div>"
 },
 "m3-math-2-2-p1": {
  "t": "원주각 = 중심각의 ½",
  "fig": "<svg viewBox=\"0 0 132 116\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><circle cx=\"66\" cy=\"62\" r=\"46\" fill=\"#FFFFFF\" stroke=\"#9CA3AF\" stroke-width=\"1.4\"/><line x1=\"66\" y1=\"16\" x2=\"26.2\" y2=\"85.0\" stroke=\"#5B3FA6\" stroke-width=\"1.7\" stroke-linecap=\"round\"/><line x1=\"66\" y1=\"16\" x2=\"105.8\" y2=\"85.0\" stroke=\"#5B3FA6\" stroke-width=\"1.7\" stroke-linecap=\"round\"/><line x1=\"66\" y1=\"62\" x2=\"26.2\" y2=\"85.0\" stroke=\"#D97706\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><line x1=\"66\" y1=\"62\" x2=\"105.8\" y2=\"85.0\" stroke=\"#D97706\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><circle cx=\"66\" cy=\"62\" r=\"2.8\" fill=\"#111827\"/><circle cx=\"66\" cy=\"16\" r=\"2.6\" fill=\"#5B3FA6\"/><circle cx=\"26.2\" cy=\"85.0\" r=\"2.4\" fill=\"#111827\"/><circle cx=\"105.8\" cy=\"85.0\" r=\"2.4\" fill=\"#111827\"/><text x=\"66\" y=\"10\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"800\" fill=\"#111827\" >P</text><text x=\"17.2\" y=\"98.0\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"800\" fill=\"#111827\" >A</text><text x=\"114.8\" y=\"98.0\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"800\" fill=\"#111827\" >B</text><text x=\"56\" y=\"67\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"800\" fill=\"#111827\" >O</text><text x=\"66\" y=\"47\" text-anchor=\"middle\" font-size=\"9.2\" font-weight=\"750\" fill=\"#5B3FA6\" >원주각</text><text x=\"66\" y=\"80\" text-anchor=\"middle\" font-size=\"9.2\" font-weight=\"750\" fill=\"#B45309\" >중심각</text></svg>",
  "side": "<div class=\"nt-df\">원주각 = ½ × 중심각</div><div class=\"nt-dl\">같은 호에 대한 원주각은 크기가 같다</div><div class=\"nt-dl gr\">지름에 대한 원주각 = 90°</div><div class=\"nt-dl\">중심각 = 2 × 원주각</div><div class=\"nt-dl\">접선은 접점에서 반지름과 수직</div>"
 },
 "m3-sci-1-2-p1": {
  "t": "일 · 힘 · 이동 거리 세모 공식",
  "fig": "<svg viewBox=\"0 0 132 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><path d=\"M66 6 L8 86 L124 86 Z\" stroke=\"#9CCBF5\" stroke-width=\"2.8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><line x1=\"31.2\" y1=\"54.0\" x2=\"100.8\" y2=\"54.0\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><line x1=\"66\" y1=\"54.0\" x2=\"66\" y2=\"86\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><text x=\"66\" y=\"43\" text-anchor=\"middle\" font-size=\"13.5\" font-weight=\"800\" fill=\"#111827\" >일 W</text><text x=\"41\" y=\"74\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >힘 F</text><text x=\"91\" y=\"74\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >거리 s</text></svg>",
  "side": "<div class=\"nt-df\">일 W = 힘 F × 이동 거리 s</div><div class=\"nt-df\">힘 F = 일 W ÷ 이동 거리 s</div><div class=\"nt-df\">이동 거리 s = 일 W ÷ 힘 F</div><div class=\"nt-dl\">힘의 방향으로 이동해야 일!</div><div class=\"nt-dl bl\">단위 J(줄) · 일률 P = 일 W ÷ 시간 t</div><div class=\"nt-dl pk\"><b>예)</b> 10 N으로 3 m → 30 J</div>"
 },
 "m3-sci-1-4-p1": {
  "t": "위치 에너지 · 운동 에너지 공식",
  "k": "x",
  "fig": "<div class=\"nt-df\">위치 에너지  E = m g h</div><div class=\"nt-df\">운동 에너지  E = ½ m v²</div><div class=\"nt-df\">일  W = 힘 F × 이동 거리 s</div>",
  "side": "<div class=\"nt-dl\">m: 질량 · g: 중력가속도 · h: 높이</div><div class=\"nt-dl bl\">운동 에너지는 속력²에 비례</div><div class=\"nt-dl\">위치 ↔ 운동, 에너지 총량은 일정</div><div class=\"nt-dl am\">마찰이 있으면 일부는 열로 손실</div>"
 },
 "h1-math-1-1-p1": {
  "t": "곱셈공식 — 한눈에",
  "k": "x",
  "fig": "<div class=\"nt-df\">(a + b)² = a² + 2ab + b²</div><div class=\"nt-df\">(a − b)² = a² − 2ab + b²</div><div class=\"nt-df\">(a + b)(a − b) = a² − b²</div><div class=\"nt-df\">(x + a)(x + b)<br>= x² + (a + b)x + ab</div><div class=\"nt-df\">(a + b + c)² = a² + b² + c²<br>+ 2ab + 2bc + 2ca</div>",
  "side": "<div class=\"nt-dl am\">가운데 항 2ab와 부호를 꼭 확인!</div><div class=\"nt-dl am\">(a+b)² ≠ a²+b² 주의!</div><div class=\"nt-dl pk\"><b>예)</b> (x + 3)² = x² + 6x + 9</div><div class=\"nt-dl pk\"><b>예)</b> (x + 2)(x + 5) = x² + 7x + 10</div>"
 },
 "h1-math-1-3-p1": {
  "t": "인수분해 — 곱셈공식의 거꾸로",
  "k": "x",
  "fig": "<div class=\"nt-df\">a² − b² = (a + b)(a − b)</div><div class=\"nt-df\">a² + 2ab + b² = (a + b)²</div><div class=\"nt-df\">a² − 2ab + b² = (a − b)²</div><div class=\"nt-df\">x² + (a + b)x + ab<br>= (x + a)(x + b)</div><div class=\"nt-df\">a³ + b³ = (a + b)(a² − ab + b²)</div><div class=\"nt-df\">a³ − b³ = (a − b)(a² + ab + b²)</div>",
  "side": "<div class=\"nt-dl bl\">공통인수 먼저 묶기!</div><div class=\"nt-dl\">항이 4개 → 두 개씩 묶어서</div><div class=\"nt-dl\">복이차식 → 다른 문자로 치환</div><div class=\"nt-dl pk\"><b>예)</b> x² − 9 = (x + 3)(x − 3)</div>"
 },
 "h1-math-1-5-p1": {
  "t": "판별식 · 근과 계수의 관계",
  "k": "x",
  "fig": "<div class=\"nt-df\">판별식  D = b² − 4ac</div><div class=\"nt-df\">D &gt; 0 → 서로 다른 두 실근</div><div class=\"nt-df\">D = 0 → 중근</div><div class=\"nt-df\">D &lt; 0 → 실근 없음</div>",
  "side": "<div class=\"nt-dl\">두 근을 α, β라 하면</div><div class=\"nt-df\">α + β = −b/a</div><div class=\"nt-df\">αβ = c/a</div><div class=\"nt-df\">x² − (α + β)x + αβ = 0</div><div class=\"nt-dl pk\"><b>예)</b> 두 근 2, 3 → x² − 5x + 6 = 0</div>"
 },
 "h1-math-1-6-p1": {
  "t": "원의 방정식 · 두 점 사이의 거리",
  "fig": "<svg viewBox=\"0 0 132 98\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><line x1=\"6\" y1=\"86\" x2=\"126\" y2=\"86\" stroke=\"#4B5563\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><line x1=\"18\" y1=\"8\" x2=\"18\" y2=\"96\" stroke=\"#4B5563\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><circle cx=\"70\" cy=\"52\" r=\"27\" fill=\"#E6F1FB\" stroke=\"#2563EB\" stroke-width=\"1.8\"/><line x1=\"70\" y1=\"52\" x2=\"89.1\" y2=\"32.9\" stroke=\"#D14343\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-dasharray=\"3.5 2.8\"/><circle cx=\"70\" cy=\"52\" r=\"2.8\" fill=\"#D14343\"/><text x=\"70\" y=\"66\" text-anchor=\"middle\" font-size=\"9.4\" font-weight=\"750\" fill=\"#1F2937\" >(a, b)</text><text x=\"85\" y=\"41\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"850\" fill=\"#D14343\" >r</text></svg>",
  "side": "<div class=\"nt-df\">(x − a)² + (y − b)² = r²</div><div class=\"nt-dl\">중심 (a, b) · 반지름 r</div><div class=\"nt-df\">거리 = √{(x₂ − x₁)² + (y₂ − y₁)²}</div><div class=\"nt-dl bl\">두 점 사이의 거리는 피타고라스 정리로!</div><div class=\"nt-dl pk\"><b>예)</b> (0, 0)과 (3, 4) → 5</div>"
 },
 "h1-math-2-1-p1": {
  "t": "이차함수 — 표준형과 일반형",
  "k": "x",
  "fig": "<div class=\"nt-df\">표준형 y = a(x − p)² + q</div><div class=\"nt-df\">꼭짓점 (p, q) · 축 x = p</div><div class=\"nt-df\">일반형 y = ax² + bx + c</div><div class=\"nt-df\">축  x = −b ÷ 2a</div><div class=\"nt-df\">꼭짓점 (−b/2a, c − b²/4a)</div>",
  "side": "<div class=\"nt-dl bl\">a &gt; 0 → 최솟값 / a &lt; 0 → 최댓값</div><div class=\"nt-dl\">평행이동 x → x − p (오른쪽 p)</div><div class=\"nt-dl\">y → y + q (위로 q)</div><div class=\"nt-dl pk\"><b>예)</b> y = (x − 2)² + 3 → 꼭짓점 (2, 3)</div>"
 },
 "h1-math-2-4-p1": {
  "t": "순열 · 조합 공식",
  "k": "x",
  "fig": "<div class=\"nt-df\">순열  nPr = n! ÷ (n − r)!</div><div class=\"nt-df\">조합  nCr = nPr ÷ r!</div><div class=\"nt-df\">중복순열 nΠr = n<sup>r</sup></div><div class=\"nt-df\">n! = n(n−1)⋯1, 0! = 1</div>",
  "side": "<div class=\"nt-dl bl\">순서 O → 순열 · 순서 X → 조합</div><div class=\"nt-dl\">같은 것이 있는 순열은 나눠 준다</div><div class=\"nt-dl pk\"><b>예)</b> 5명 중 2명 줄 세우기 = 20</div><div class=\"nt-dl pk\"><b>예)</b> 5명 중 2명 뽑기 = 10</div>"
 },
 "h1-sci-2-1-p1": {
  "t": "힘 · 질량 · 가속도 세모 공식",
  "fig": "<svg viewBox=\"0 0 132 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><path d=\"M66 6 L8 86 L124 86 Z\" stroke=\"#9CCBF5\" stroke-width=\"2.8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><line x1=\"31.2\" y1=\"54.0\" x2=\"100.8\" y2=\"54.0\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><line x1=\"66\" y1=\"54.0\" x2=\"66\" y2=\"86\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><text x=\"66\" y=\"43\" text-anchor=\"middle\" font-size=\"13.5\" font-weight=\"800\" fill=\"#111827\" >힘 F</text><text x=\"41\" y=\"74\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >질량 m</text><text x=\"91\" y=\"69.25\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >가속도</text><text x=\"91\" y=\"82.5\" text-anchor=\"middle\" font-size=\"10.8\" font-weight=\"800\" fill=\"#111827\" >a</text></svg>",
  "side": "<div class=\"nt-df\">힘 F = 질량 m × 가속도 a</div><div class=\"nt-df\">질량 m = 힘 F ÷ 가속도 a</div><div class=\"nt-df\">가속도 a = 힘 F ÷ 질량 m</div><div class=\"nt-dl bl\">단위 — 힘 N · 질량 kg · 가속도 m/s²</div><div class=\"nt-dl\">운동량 p = 질량 m × 속도 v</div><div class=\"nt-dl pk\"><b>예)</b> 2 kg × 3 m/s² = 6 N</div>"
 },
 "h2-math-1-1-p1": {
  "t": "지수 ↔ 로그 변환",
  "k": "x",
  "fig": "<div class=\"nt-df\">a<sup>n</sup> = b  ⇔  log<sub>a</sub> b = n</div><div class=\"nt-df\">log<sub>a</sub> MN = log<sub>a</sub> M + log<sub>a</sub> N</div><div class=\"nt-df\">log<sub>a</sub> (M ÷ N)<br>= log<sub>a</sub> M − log<sub>a</sub> N</div><div class=\"nt-df\">log<sub>a</sub> M<sup>k</sup> = k log<sub>a</sub> M</div>",
  "side": "<div class=\"nt-dl\">밑 a는 0보다 크고 1이 아니다</div><div class=\"nt-dl\">log<sub>a</sub> 1 = 0,  log<sub>a</sub> a = 1</div><div class=\"nt-dl bl\">밑 그대로, 지수는 로그값!</div><div class=\"nt-dl pk\"><b>예)</b> 2³ = 8 ⇔ log₂ 8 = 3</div>"
 },
 "h2-math-1-3-p1": {
  "t": "단위원으로 보는 삼각함수",
  "fig": "<svg viewBox=\"0 0 132 118\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><line x1=\"10\" y1=\"58\" x2=\"122\" y2=\"58\" stroke=\"#4B5563\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><line x1=\"66\" y1=\"6\" x2=\"66\" y2=\"112\" stroke=\"#4B5563\" stroke-width=\"1.1\" stroke-linecap=\"round\"/><circle cx=\"66\" cy=\"58\" r=\"44\" fill=\"#FFFFFF\" stroke=\"#2563EB\" stroke-width=\"1.8\"/><line x1=\"66\" y1=\"58\" x2=\"99.7\" y2=\"29.7\" stroke=\"#D14343\" stroke-width=\"2.0\" stroke-linecap=\"round\"/><line x1=\"99.7\" y1=\"29.7\" x2=\"99.7\" y2=\"58\" stroke=\"#2563EB\" stroke-width=\"1.6\" stroke-linecap=\"round\" stroke-dasharray=\"3.5 2.8\"/><line x1=\"66\" y1=\"58\" x2=\"99.7\" y2=\"58\" stroke=\"#1E8A4C\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle cx=\"99.7\" cy=\"29.7\" r=\"2.8\" fill=\"#D14343\"/><circle cx=\"66\" cy=\"58\" r=\"2.4\" fill=\"#111827\"/><text x=\"105.7\" y=\"24.7\" text-anchor=\"start\" font-size=\"10\" font-weight=\"800\" fill=\"#111827\" >P</text><text x=\"82\" y=\"71\" text-anchor=\"middle\" font-size=\"9.2\" font-weight=\"800\" fill=\"#1E8A4C\" >cos θ</text><text x=\"102.7\" y=\"44.7\" text-anchor=\"start\" font-size=\"9\" font-weight=\"800\" fill=\"#2563EB\" >sin θ</text><path d=\"M86 58 A20 20 0 0 0 81.3 45.1\" stroke=\"#D14343\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"91\" y=\"52\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"800\" fill=\"#D14343\" >θ</text></svg>",
  "side": "<div class=\"nt-df\">sin θ = y좌표 · cos θ = x좌표</div><div class=\"nt-df\">tan θ = y ÷ x = sin θ ÷ cos θ</div><div class=\"nt-df\">sin²θ + cos²θ = 1</div><div class=\"nt-dl bl\">180° = π 라디안,  90° = π/2</div><div class=\"nt-dl\">주기: sin·cos 2π, tan π</div>"
 },
 "h2-math-1-4-p1": {
  "t": "등차수열 · 등비수열 일반항",
  "k": "x",
  "fig": "<div class=\"nt-df\">등차  a<sub>n</sub> = a + (n − 1)d</div><div class=\"nt-df\">등비  a<sub>n</sub> = a · r<sup>n−1</sup></div>",
  "side": "<div class=\"nt-dl\">d: 공차 · r: 공비</div><div class=\"nt-df\">등차중항 = (a + c) ÷ 2</div><div class=\"nt-df\">등비중항 = √(ac) (양수)</div><div class=\"nt-dl pk\"><b>예)</b> 2, 5, 8, … → 공차 d = 3</div>"
 },
 "h2-math-2-1-p1": {
  "t": "등차수열 · 등비수열의 합",
  "k": "x",
  "fig": "<div class=\"nt-df\">등차 S<sub>n</sub> = n(a + l) ÷ 2</div><div class=\"nt-df\">등차 S<sub>n</sub> = n{2a + (n − 1)d} ÷ 2</div><div class=\"nt-df\">등비 S<sub>n</sub> = a(r<sup>n</sup> − 1) ÷ (r − 1)</div><div class=\"nt-df\">r = 1이면  S<sub>n</sub> = n a</div>",
  "side": "<div class=\"nt-dl\">Σ — 합의 기호</div><div class=\"nt-dl bl\">(첫째 항 + 끝 항) × 항수 ÷ 2</div><div class=\"nt-dl am\">등비 합은 r = 1일 때 따로!</div><div class=\"nt-dl pk\"><b>예)</b> 1 + 2 + … + 10 = 55</div>"
 },
 "h2-math-2-3-p1": {
  "t": "미분계수와 도함수",
  "k": "x",
  "fig": "<div class=\"nt-df\">평균변화율 = Δy ÷ Δx</div><div class=\"nt-df\">f′(a) = 접선의 기울기</div><div class=\"nt-df\">(x<sup>n</sup>)′ = n x<sup>n−1</sup></div><div class=\"nt-df\">(상수)′ = 0</div>",
  "side": "<div class=\"nt-dl\">Δy = y 변화량, Δx = x 변화량</div><div class=\"nt-dl\">순간변화율 = 접선의 기울기</div><div class=\"nt-dl\">합의 도함수 = 도함수의 합</div><div class=\"nt-dl am\">상수를 미분하면 1이 아니라 0</div><div class=\"nt-dl pk\"><b>예)</b> f(x) = x³ → f′(x) = 3x²</div>"
 },
 "h2-math-2-5-p1": {
  "t": "정적분 = 그래프 아래의 넓이",
  "fig": "<svg viewBox=\"0 0 132 106\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><line x1=\"8\" y1=\"84\" x2=\"126\" y2=\"84\" stroke=\"#4B5563\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><line x1=\"18\" y1=\"8\" x2=\"18\" y2=\"96\" stroke=\"#4B5563\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><path d=\"M26.0 84.0 L30.6 71.1 L35.2 59.5 L39.8 49.3 L44.4 40.5 L49.0 33.0 L53.6 26.9 L58.2 22.1 L62.8 18.7 L67.4 16.7 L72.0 16.0 L76.6 16.7 L81.2 18.7 L85.8 22.1 L90.4 26.9 L95.0 33.0 L99.6 40.5 L104.2 49.3 L108.8 59.5 L113.4 71.1 L118.0 84.0\" stroke=\"#2563EB\" stroke-width=\"2.3\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M44 84 L44.0 41.2 L46.8 36.4 L49.6 32.1 L52.4 28.3 L55.2 25.1 L58.0 22.3 L60.8 20.0 L63.6 18.3 L66.4 17.0 L69.2 16.3 L72.0 16.0 L74.8 16.3 L77.6 17.0 L80.4 18.3 L83.2 20.0 L86.0 22.3 L88.8 25.1 L91.6 28.3 L94.4 32.1 L97.2 36.4 L100.0 41.2 L100 84 Z\" stroke=\"none\" stroke-width=\"0\" fill=\"#BFDDFB\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><line x1=\"44\" y1=\"84\" x2=\"44\" y2=\"41.2\" stroke=\"#60A5FA\" stroke-width=\"1.1\" stroke-linecap=\"round\" stroke-dasharray=\"3 2.5\"/><line x1=\"100\" y1=\"84\" x2=\"100\" y2=\"41.2\" stroke=\"#60A5FA\" stroke-width=\"1.1\" stroke-linecap=\"round\" stroke-dasharray=\"3 2.5\"/><text x=\"44\" y=\"98\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"800\" fill=\"#111827\" >a</text><text x=\"100\" y=\"98\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"800\" fill=\"#111827\" >b</text><text x=\"126\" y=\"20\" text-anchor=\"end\" font-size=\"9.4\" font-weight=\"750\" fill=\"#2563EB\" >y = f(x)</text></svg>",
  "side": "<div class=\"nt-df\">∫<sub>a</sub><sup>b</sup> f(x) dx = F(b) − F(a)</div><div class=\"nt-dl\">미적분의 기본정리 — 미분과 적분은 역관계</div><div class=\"nt-dl am\">x축 아래의 넓이는 부호를 바꿔 더한다</div><div class=\"nt-dl\">부정적분에는 적분 상수 +C</div>"
 },
 "h2-sci-1-1-p1": {
  "t": "힘과 운동 공식 카드",
  "k": "x",
  "fig": "<div class=\"nt-df\">속도 v = 변위 ÷ 시간</div><div class=\"nt-df\">가속도 a = 속도변화 ÷ 시간</div><div class=\"nt-df\">힘 F = 질량 m × 가속도 a</div><div class=\"nt-df\">충격량 = 힘 × 시간 = Δp</div>",
  "side": "<div class=\"nt-dl bl\">속도는 크기 + 방향!</div><div class=\"nt-dl\">방향만 바뀌어도 가속도!</div><div class=\"nt-dl\">질량 클수록 가속도 작다</div><div class=\"nt-dl pk\"><b>예)</b> 10 N ÷ 2 kg = 5 m/s²</div>"
 },
 "h2-sci-1-2-p1": {
  "t": "질량 · 몰수 · 몰질량 세모 공식",
  "fig": "<svg viewBox=\"0 0 132 100\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><path d=\"M66 6 L8 86 L124 86 Z\" stroke=\"#9CCBF5\" stroke-width=\"2.8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><line x1=\"31.2\" y1=\"54.0\" x2=\"100.8\" y2=\"54.0\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><line x1=\"66\" y1=\"54.0\" x2=\"66\" y2=\"86\" stroke=\"#9CCBF5\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><text x=\"66\" y=\"43\" text-anchor=\"middle\" font-size=\"13.5\" font-weight=\"800\" fill=\"#111827\" >질량 g</text><text x=\"41\" y=\"69.25\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >몰수</text><text x=\"41\" y=\"82.5\" text-anchor=\"middle\" font-size=\"10.8\" font-weight=\"800\" fill=\"#111827\" >mol</text><text x=\"91\" y=\"69.25\" text-anchor=\"middle\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >몰질량</text><text x=\"91\" y=\"82.5\" text-anchor=\"middle\" font-size=\"10.8\" font-weight=\"800\" fill=\"#111827\" >g/mol</text></svg>",
  "side": "<div class=\"nt-df\">질량 = 몰수 × 몰질량</div><div class=\"nt-df\">몰수 = 질량 ÷ 몰질량</div><div class=\"nt-df\">몰질량 = 질량 ÷ 몰수</div><div class=\"nt-dl bl\">입자 수 = 몰수 × 6.02 × 10²³</div><div class=\"nt-dl\">1몰 = 입자 6.02 × 10²³개 (아보가드로 수)</div><div class=\"nt-dl pk\"><b>예)</b> 36 g ÷ 18 g/mol = 2몰</div>"
 },
 "h2-sci-1-4-p1": {
  "t": "운동량 · 충격량 · 운동량 보존",
  "k": "x",
  "fig": "<div class=\"nt-df\">운동량 p = 질량 m × 속도 v</div><div class=\"nt-df\">충격량 I = 힘 × 시간 = Δp</div><div class=\"nt-df\">운동량 보존<br>m₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′</div>",
  "side": "<div class=\"nt-dl\">시간이 길면 힘이 작아진다</div><div class=\"nt-dl\">에어백의 원리!</div><div class=\"nt-dl\">운동량은 방향을 가진다</div><div class=\"nt-dl am\">충돌에서 운동 에너지는 보존 X</div>"
 },
 "h2-sci-2-3-p1": {
  "t": "열역학 제1법칙 · 열효율",
  "k": "x",
  "fig": "<div class=\"nt-df\">ΔU = Q + W</div><div class=\"nt-df\">열효율 = 한 일 ÷ 공급한 열</div>",
  "side": "<div class=\"nt-dl\">백분율(%)로: × 100</div><div class=\"nt-dl\">ΔU: 내부 에너지 변화</div><div class=\"nt-dl\">Q: 받은 열 · W: 받은 일</div><div class=\"nt-dl\">열은 높은 온도 → 낮은 온도</div><div class=\"nt-dl am\">열효율은 100%가 될 수 없다</div><div class=\"nt-dl\">엔트로피 ↑ = 무질서 ↑</div>"
 },
 "h2-sci-2-4-p1": {
  "t": "전자기 유도 — 유도 전류가 생기는 순서",
  "fig": "<svg viewBox=\"0 0 132 98\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><rect x=\"8\" y=\"3\" width=\"116\" height=\"24\" rx=\"6\" fill=\"#FFFFFF\" stroke=\"#DCE2EB\" stroke-width=\"1.1\"/><text x=\"66\" y=\"19.3\" text-anchor=\"middle\" font-size=\"11.3\" font-weight=\"800\" fill=\"#1F3350\" >자석·코일 운동</text><rect x=\"8\" y=\"37\" width=\"116\" height=\"24\" rx=\"6\" fill=\"#FFFFFF\" stroke=\"#DCE2EB\" stroke-width=\"1.1\"/><text x=\"66\" y=\"53.3\" text-anchor=\"middle\" font-size=\"11.3\" font-weight=\"800\" fill=\"#1F3350\" >자기장 변화</text><rect x=\"8\" y=\"71\" width=\"116\" height=\"24\" rx=\"6\" fill=\"#E6F1FB\" stroke=\"#BEDCF2\" stroke-width=\"1.1\"/><text x=\"66\" y=\"87.3\" text-anchor=\"middle\" font-size=\"11.3\" font-weight=\"800\" fill=\"#1F3350\" >유도 전류</text><line x1=\"66\" y1=\"28\" x2=\"66\" y2=\"33.5\" stroke=\"#111827\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><polygon points=\"66,37 62,32 70,32\" fill=\"#111827\" stroke=\"none\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><line x1=\"66\" y1=\"62\" x2=\"66\" y2=\"67.5\" stroke=\"#111827\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><polygon points=\"66,71 62,66 70,66\" fill=\"#111827\" stroke=\"none\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/></svg>",
  "side": "<div class=\"nt-df\">패러데이: 자기장 변화 ↑ → 유도 전류 ↑</div><div class=\"nt-df\">감은 수 ↑ → 유도 전류 ↑</div><div class=\"nt-df\">렌츠 — 자기장 변화를 방해하는 방향</div><div class=\"nt-dl\">발전기의 원리: 자기장 변화 → 유도 전류</div>"
 },
 "h3-math-1-2-p1": {
  "t": "확률의 기본 공식",
  "k": "x",
  "fig": "<div class=\"nt-df\">P(A) = A의 경우의 수<br>÷ 전체 경우의 수</div><div class=\"nt-df\">여사건:  1 − P(A)</div><div class=\"nt-df\">덧셈정리: P(A∪B)<br>= P(A) + P(B) − P(A∩B)</div><div class=\"nt-df\">독립:  P(A∩B) = P(A) × P(B)</div>",
  "side": "<div class=\"nt-dl\">배반사건이면 P(A∩B) = 0</div><div class=\"nt-dl\">확률은 항상 0 이상 1 이하</div><div class=\"nt-dl gr\">독립이면 곱한다! (더하기 X)</div><div class=\"nt-dl pk\"><b>예)</b> 주사위 3의 배수 → 2 ÷ 6 = 1/3</div>"
 },
 "h3-math-1-3-p1": {
  "t": "조건부확률 · 확률의 곱셈정리",
  "fig": "<svg viewBox=\"0 0 132 62\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><text x=\"2\" y=\"38\" text-anchor=\"start\" font-size=\"12.5\" font-weight=\"800\" fill=\"#111827\" >P(B | A) =</text><text x=\"93\" y=\"22\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"800\" fill=\"#2563EB\" >P(A ∩ B)</text><line x1=\"64\" y1=\"28\" x2=\"122\" y2=\"28\" stroke=\"#111827\" stroke-width=\"1.4\" stroke-linecap=\"butt\"/><text x=\"93\" y=\"46\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"800\" fill=\"#2563EB\" >P(A)</text></svg>",
  "side": "<div class=\"nt-df\">곱셈정리  P(A∩B) = P(A) × P(B|A)</div><div class=\"nt-dl\">A가 일어나면 표본공간이 A로 줄어든다</div><div class=\"nt-dl gr\">독립이면 P(B|A) = P(B) 그대로</div><div class=\"nt-dl\">종속이면 조건에 따라 확률이 달라진다</div>"
 },
 "h3-math-1-4-p1": {
  "t": "기댓값 · 분산 · 이항분포",
  "k": "x",
  "fig": "<div class=\"nt-df\">기댓값  E(X) = Σ x P(X = x)</div><div class=\"nt-df\">분산  V(X) = E(X²) − {E(X)}²</div><div class=\"nt-df\">표준편차  σ(X) = √V(X)</div><div class=\"nt-df\">이항분포 B(n, p)<br>평균 np · 분산 np(1 − p)</div>",
  "side": "<div class=\"nt-dl\">기댓값 = (값 × 확률)의 합</div><div class=\"nt-dl\">표준편차 = 분산의 양의 제곱근</div><div class=\"nt-dl am\">평균은 np! (p가 아님)</div>"
 },
 "h3-math-2-2-p1": {
  "t": "이차곡선 — 세 곡선의 방정식",
  "fig": "<svg viewBox=\"0 0 132 76\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><line x1=\"2\" y1=\"30\" x2=\"42\" y2=\"30\" stroke=\"#9CA3AF\" stroke-width=\"1.0\" stroke-linecap=\"round\" stroke-dasharray=\"3 2.5\"/><line x1=\"9\" y1=\"5\" x2=\"9\" y2=\"55\" stroke=\"#9CA3AF\" stroke-width=\"1.0\" stroke-linecap=\"round\" stroke-dasharray=\"3 2.5\"/><path d=\"M40 9 Q11 16 15 30 Q11 44 40 51\" stroke=\"#2563EB\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"22\" cy=\"30\" r=\"2.4\" fill=\"#D14343\"/><line x1=\"44\" y1=\"30\" x2=\"88\" y2=\"30\" stroke=\"#9CA3AF\" stroke-width=\"1.0\" stroke-linecap=\"round\" stroke-dasharray=\"3 2.5\"/><line x1=\"66\" y1=\"5\" x2=\"66\" y2=\"55\" stroke=\"#9CA3AF\" stroke-width=\"1.0\" stroke-linecap=\"round\" stroke-dasharray=\"3 2.5\"/><ellipse cx=\"66\" cy=\"30\" rx=\"18\" ry=\"11.5\" fill=\"none\" stroke=\"#2563EB\" stroke-width=\"2.2\"/><circle cx=\"59\" cy=\"30\" r=\"2.4\" fill=\"#D14343\"/><circle cx=\"73\" cy=\"30\" r=\"2.4\" fill=\"#D14343\"/><line x1=\"90\" y1=\"30\" x2=\"132\" y2=\"30\" stroke=\"#9CA3AF\" stroke-width=\"1.0\" stroke-linecap=\"round\" stroke-dasharray=\"3 2.5\"/><line x1=\"111\" y1=\"5\" x2=\"111\" y2=\"55\" stroke=\"#9CA3AF\" stroke-width=\"1.0\" stroke-linecap=\"round\" stroke-dasharray=\"3 2.5\"/><line x1=\"95\" y1=\"9\" x2=\"127\" y2=\"51\" stroke=\"#9CA3AF\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-dasharray=\"2 2.5\"/><line x1=\"95\" y1=\"51\" x2=\"127\" y2=\"9\" stroke=\"#9CA3AF\" stroke-width=\"0.9\" stroke-linecap=\"round\" stroke-dasharray=\"2 2.5\"/><path d=\"M96 10 Q102 30 96 50\" stroke=\"#2563EB\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M126 10 Q120 30 126 50\" stroke=\"#2563EB\" stroke-width=\"2.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"22\" y=\"70\" text-anchor=\"middle\" font-size=\"10.2\" font-weight=\"800\" fill=\"#1F2937\" >포물선</text><text x=\"66\" y=\"70\" text-anchor=\"middle\" font-size=\"10.2\" font-weight=\"800\" fill=\"#1F2937\" >타원</text><text x=\"110\" y=\"70\" text-anchor=\"middle\" font-size=\"10.2\" font-weight=\"800\" fill=\"#1F2937\" >쌍곡선</text></svg>",
  "side": "<div class=\"nt-df\">포물선  y² = 4px</div><div class=\"nt-df\">타원  x²/a² + y²/b² = 1</div><div class=\"nt-df\">쌍곡선  x²/a² − y²/b² = 1</div><div class=\"nt-dl\">포물선 — 초점과 준선까지 거리가 같다</div><div class=\"nt-dl\">타원 — 두 초점까지 거리의 합이 일정</div><div class=\"nt-dl\">쌍곡선 — 두 초점까지 거리의 차가 일정</div>"
 },
 "h3-math-2-3-p1": {
  "t": "내적 — 두 벡터의 곱",
  "fig": "<svg viewBox=\"0 0 132 104\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><line x1=\"10\" y1=\"84\" x2=\"114\" y2=\"84\" stroke=\"#2563EB\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><polygon points=\"122,84 111,79.4 111,88.6\" fill=\"#2563EB\" stroke=\"none\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><line x1=\"10\" y1=\"84\" x2=\"84.9\" y2=\"25.5\" stroke=\"#1E8A4C\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><polygon points=\"92,20 87.6,29.0 82.2,22.1\" fill=\"#1E8A4C\" stroke=\"none\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><text x=\"113\" y=\"99\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"850\" fill=\"#2563EB\" >a</text><text x=\"102\" y=\"32\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"850\" fill=\"#1E8A4C\" >b</text><text x=\"5\" y=\"99\" text-anchor=\"middle\" font-size=\"10.5\" font-weight=\"800\" fill=\"#111827\" >O</text><path d=\"M37 84 A27 27 0 0 0 31.3 67.4\" stroke=\"#D14343\" stroke-width=\"1.6\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"50\" y=\"76\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"850\" fill=\"#D14343\" >θ</text></svg>",
  "side": "<div class=\"nt-df\">a · b = |a| |b| cos θ</div><div class=\"nt-df\">a · b = a₁b₁ + a₂b₂</div><div class=\"nt-dl gr\">수직이면 a · b = 0  (cos 90° = 0)</div><div class=\"nt-dl\">|a|² = a · a</div><div class=\"nt-dl\">결과는 벡터가 아니라 수!</div>"
 },
 "h3-math-2-4-p1": {
  "t": "정사영 — 그림자의 넓이",
  "fig": "<svg viewBox=\"0 0 132 102\" xmlns=\"http://www.w3.org/2000/svg\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><polygon points=\"8,80 124,80 96,16\" fill=\"#E6F1FB\" stroke=\"none\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M8 80 L124 80 L96 16 Z\" stroke=\"#111827\" stroke-width=\"1.8\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M124 69 L113 69 L113 80\" stroke=\"#111827\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M38 80 A30 30 0 0 0 32.3 62.4\" stroke=\"#D14343\" stroke-width=\"1.5\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><text x=\"44\" y=\"75\" text-anchor=\"middle\" font-size=\"11.5\" font-weight=\"850\" fill=\"#D14343\" >θ</text><text x=\"66\" y=\"59\" text-anchor=\"middle\" font-size=\"11.2\" font-weight=\"800\" fill=\"#5B3FA6\" >도형 S</text><text x=\"66\" y=\"96\" text-anchor=\"middle\" font-size=\"10.2\" font-weight=\"800\" fill=\"#1E8A4C\" >정사영 S cos θ</text><line x1=\"8\" y1=\"84\" x2=\"126\" y2=\"84\" stroke=\"#4B5563\" stroke-width=\"1.3\" stroke-linecap=\"round\"/></svg>",
  "side": "<div class=\"nt-df\">정사영의 넓이 = (원래 넓이) × cos θ</div><div class=\"nt-dl\">θ는 두 평면이 이루는 각 (0° ~ 90°)</div><div class=\"nt-dl\">정사영의 넓이는 원래보다 작거나 같다</div>"
 }
};
