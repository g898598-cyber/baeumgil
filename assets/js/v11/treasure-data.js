/* ==========================================================
   삼둥올백 — 보물상자 자료 목록 (2026-12-21 #77325 / #77365)
   · 미술·색칠 / 음악·이론 / 기타 학습·활동
   · 파일은 assets/treasure/ 아래에 웹용으로 최적화해 둔 창작 자료만 수록
   ========================================================== */
window.OLTREASURE_DATA = {
  cats: [
    { key: "art", n: "미술·색칠", ic: "🎨", d: "색칠공부 · 스티커 · 엽서 · 카드" },
    { key: "music", n: "음악·이론", ic: "🎵", d: "악보 · 음악 이론" },
    { key: "etc", n: "기타 학습·활동", ic: "📘", d: "달력 · 개념 학습지" }
  ],
  items: [
    {
      id: "coloring",
      cat: "art",
      t: "성탄 성경 컬러링북 — 맛보기 6장",
      tag: "색칠공부",
      d: "구유의 아기, 하늘의 천사, 별을 따라온 동방박사…… 성탄 이야기 선화 6장을 골라 담았어요. A4로 인쇄해 바로 색칠해요.",
      note: "전체 24쪽 컬러링북(선화 18장 + 스티커·엽서·오너먼트)은 리틀리에서 판매해요.",
      link: { label: "전체 컬러링북 보러 가기", href: "https://litt.ly/bitdeungang/sale/6vbrDVi" },
      files: [
        { t: "구유의 아기", sub: "누가복음 2:7", kind: "img", src: "assets/treasure/art/color-03-cradle.png", th: "assets/treasure/art/color-03-cradle_t.jpg", dl: "성탄컬러링_1_구유의아기" },
        { t: "하늘의 천사 무리 찬양", sub: "누가복음 2:14", kind: "img", src: "assets/treasure/art/color-05-angels.png", th: "assets/treasure/art/color-05-angels_t.jpg", dl: "성탄컬러링_2_천사들의찬양" },
        { t: "구유 앞에 모인 목자들", sub: "누가복음 2:17", kind: "img", src: "assets/treasure/art/color-07-shepherds.png", th: "assets/treasure/art/color-07-shepherds_t.jpg", dl: "성탄컬러링_3_목자들" },
        { t: "별을 따라온 동방박사", sub: "마태복음 2:11", kind: "img", src: "assets/treasure/art/color-08-magi.png", th: "assets/treasure/art/color-08-magi_t.jpg", dl: "성탄컬러링_4_동방박사" },
        { t: "천사 가브리엘의 마리아 방문", sub: "누가복음 1:30", kind: "img", src: "assets/treasure/art/color-09-gabriel.png", th: "assets/treasure/art/color-09-gabriel_t.jpg", dl: "성탄컬러링_5_가브리엘" },
        { t: "애굽으로 피난", sub: "마태복음 2:14", kind: "img", src: "assets/treasure/art/color-14-egypt.png", th: "assets/treasure/art/color-14-egypt_t.jpg", dl: "성탄컬러링_6_애굽으로피난" }
      ]
    },
    {
      id: "appendix",
      cat: "art",
      t: "오려 쓰는 성탄 부록 4장",
      tag: "만들기",
      d: "나만의 성탄 스티커 2장, 성탄 감사 엽서, 트리 장식 오너먼트. 가위로 오려 스티커로 붙이고, 색칠해 나무에 달아요.",
      files: [
        { t: "나만의 성탄 스티커 ①", sub: "아기 예수·별·양·동방박사·천사·비둘기", kind: "img", src: "assets/treasure/art/sticker-1.png", th: "assets/treasure/art/sticker-1_t.jpg", dl: "성탄스티커1" },
        { t: "나만의 성탄 스티커 ②", sub: "동방박사·낙타·트리·종·촛대·선물", kind: "img", src: "assets/treasure/art/sticker-2.png", th: "assets/treasure/art/sticker-2_t.jpg", dl: "성탄스티커2" },
        { t: "성탄 감사 엽서", sub: "오려 쓰는 감사 편지", kind: "img", src: "assets/treasure/art/postcard.png", th: "assets/treasure/art/postcard_t.jpg", dl: "성탄감사엽서" },
        { t: "트리 장식 오너먼트 8종", sub: "별·종·공·하트·트리·천사·눈송이·달", kind: "img", src: "assets/treasure/art/ornament.png", th: "assets/treasure/art/ornament_t.jpg", dl: "트리장식오너먼트" }
      ]
    },
    {
      id: "cards",
      cat: "art",
      t: "성탄 카드 3종",
      tag: "카드",
      d: "오려서 접는 성탄 카드 3종(앞·뒤 2쪽). A5 크기로 인쇄해 손편지를 써 보내요.",
      files: [
        { t: "성탄 카드 ①", kind: "pdf", src: "assets/treasure/art/card-1.pdf", th: "assets/treasure/art/card-1_t.jpg", dl: "성탄카드1" },
        { t: "성탄 카드 ②", kind: "pdf", src: "assets/treasure/art/card-2.pdf", th: "assets/treasure/art/card-2_t.jpg", dl: "성탄카드2" },
        { t: "성탄 카드 ③", kind: "pdf", src: "assets/treasure/art/card-3.pdf", th: "assets/treasure/art/card-3_t.jpg", dl: "성탄카드3" }
      ]
    },
    {
      id: "score",
      cat: "music",
      t: "아기예수오셨네 — 악보",
      tag: "악보",
      d: "빛든강 자작 성탄 찬양 「아기예수오셨네」 리드시트 악보예요. A4 PDF로 인쇄하거나 이미지로 바로 봐요.",
      files: [
        { t: "악보 A4 PDF", sub: "인쇄용", kind: "pdf", src: "assets/treasure/music/score-ajiseu.pdf", th: "assets/treasure/music/score-ajiseu_t.jpg", dl: "아기예수오셨네_악보_A4" },
        { t: "악보 이미지", sub: "빠르게 보기", kind: "img", src: "assets/treasure/music/score-ajiseu.jpg", th: "assets/treasure/music/score-ajiseu_t.jpg", dl: "아기예수오셨네_악보" }
      ]
    },
    {
      id: "theory",
      cat: "music",
      t: "음악 이론 한 장 — 음표·쉼표·박자·조표",
      tag: "음악 이론",
      d: "악보를 읽는 데 꼭 필요한 음표·쉼표의 길이, 박자표, 조표 붙이는 순서, 셈여림과 빠르기말을 한 장에 모았어요.",
      sheet: "theory",
      files: []
    },
    {
      id: "calendar",
      cat: "etc",
      t: "2027 달력 3종",
      tag: "달력",
      d: "가족 캐릭터 · 삼둥이 · 호야 세 가지 표지의 2027년 달력(14쪽). A4로 인쇄해 벽에 걸어요.",
      files: [
        { t: "가족 캐릭터 버전", kind: "pdf", src: "assets/treasure/etc/calendar-family.pdf", th: "assets/treasure/etc/calendar-family_t.jpg", dl: "2027달력_가족캐릭터" },
        { t: "삼둥이 버전", kind: "pdf", src: "assets/treasure/etc/calendar-trio.pdf", th: "assets/treasure/etc/calendar-trio_t.jpg", dl: "2027달력_삼둥이" },
        { t: "호야 버전", kind: "pdf", src: "assets/treasure/etc/calendar-hoya.pdf", th: "assets/treasure/etc/calendar-hoya_t.jpg", dl: "2027달력_호야" }
      ]
    },
    {
      id: "sheets",
      cat: "etc",
      t: "개념 한 장 학습지 모음",
      tag: "학습지",
      d: "한 장으로 단원 핵심을 정리한 학습지 7장 — 한자 따라쓰기, 초3 국어·사회·영어, 초4 수학, 다각형, 중1 국어.",
      files: [
        { t: "한자 따라쓰기", sub: "삼둥올백", kind: "img", src: "assets/treasure/etc/sheet-hanja.jpg", th: "assets/treasure/etc/sheet-hanja_t.jpg", dl: "삼둥올백_한자_따라쓰기" },
        { t: "초3 국어 1~3단원", kind: "img", src: "assets/treasure/etc/sheet-kor-g3.jpg", th: "assets/treasure/etc/sheet-kor-g3_t.jpg", dl: "초3국어_1-3단원_개념정리" },
        { t: "초3 사회", kind: "img", src: "assets/treasure/etc/sheet-soc-g3.jpg", th: "assets/treasure/etc/sheet-soc-g3_t.jpg", dl: "초3사회_개념정리" },
        { t: "초3 영어 핵심 표현", kind: "img", src: "assets/treasure/etc/sheet-eng-g3.jpg", th: "assets/treasure/etc/sheet-eng-g3_t.jpg", dl: "초3영어_핵심표현" },
        { t: "초4 수학", kind: "img", src: "assets/treasure/etc/sheet-math-g4.jpg", th: "assets/treasure/etc/sheet-math-g4_t.jpg", dl: "초4수학_개념정리" },
        { t: "다각형 핵심 정리", kind: "img", src: "assets/treasure/etc/sheet-polygon.jpg", th: "assets/treasure/etc/sheet-polygon_t.jpg", dl: "다각형_핵심정리" },
        { t: "중1 국어 문학의 즐거움", kind: "img", src: "assets/treasure/etc/sheet-kor-m1.jpg", th: "assets/treasure/etc/sheet-kor-m1_t.jpg", dl: "중1국어_문학의즐거움" }
      ]
    }
  ]
};
