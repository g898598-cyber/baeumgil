/* ==========================================================
   삼둥올백 — 보물상자 자료 목록 (2026-12-21 #77421)
   · 미술·색칠 / 음악·이론 / 기타 학습·활동
   · 파일은 assets/treasure/ 아래에 웹용으로 최적화해 둔 창작 자료만 수록
   ========================================================== */
window.OLTREASURE_DATA = {
  cats: [
    { key: "art", n: "미술·색칠", ic: "🎨", d: "삼둥이 색칠 도안 · 스티커" },
    { key: "music", n: "음악·이론", ic: "🎵", d: "음악 이론 한 장" },
    { key: "etc", n: "기타 학습·활동", ic: "📘", d: "달력 · 개념 학습지" }
  ],
  items: [
    {
      id: "coloring",
      cat: "art",
      t: "삼둥이 색칠 도안 4장",
      tag: "색칠공부",
      d: "삼둥이와 함께 응원하고, 공부하고, 주말 놀이와 겨울 놀이를 즐겨요. A4로 인쇄해 바로 색칠하는 흑백 선화 4장이에요.",
      files: [
        { t: "삼둥이 응원", sub: "함께 손 흔들며 화이팅", kind: "img", src: "assets/treasure/art/color-01-cheer.png", th: "assets/treasure/art/color-01-cheer_t.jpg", dl: "삼둥이색칠_1_응원" },
        { t: "공부하는 삼둥이", sub: "책상에 앉아 열공", kind: "img", src: "assets/treasure/art/color-02-study.png", th: "assets/treasure/art/color-02-study_t.jpg", dl: "삼둥이색칠_2_공부" },
        { t: "신나는 주말 놀이", sub: "연날리기 · 축구 · 소풍", kind: "img", src: "assets/treasure/art/color-03-weekend.png", th: "assets/treasure/art/color-03-weekend_t.jpg", dl: "삼둥이색칠_3_주말놀이" },
        { t: "신나는 겨울 놀이", sub: "눈사람 만들기 · 썰매", kind: "img", src: "assets/treasure/art/color-04-winter.png", th: "assets/treasure/art/color-04-winter_t.jpg", dl: "삼둥이색칠_4_겨울놀이" }
      ]
    },
    {
      id: "stickers",
      cat: "art",
      t: "스티커 도안 2장 — 칭찬·응원 / 학교·일상",
      tag: "스티커",
      d: "가위로 오려 붙이는 스티커 2장이에요. 칭찬·응원 컬러 스티커 8종과, 색칠해서 오리는 학교·일상 아이콘 스티커 8종을 담았어요.",
      files: [
        { t: "칭찬·응원 스티커 (컬러)", sub: "별·하트·엄지척·메달·왕관·무지개·꽃·트로피 8종", kind: "img", src: "assets/treasure/art/sticker-praise.png", th: "assets/treasure/art/sticker-praise_t.jpg", dl: "칭찬응원_스티커" },
        { t: "학교·일상 아이콘 스티커 (색칠)", sub: "연필·가방·책·사과·시계·우산·도시락·축구공 8종", kind: "img", src: "assets/treasure/art/sticker-school.png", th: "assets/treasure/art/sticker-school_t.jpg", dl: "학교일상_아이콘스티커" }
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
      t: "삼둥이 2027 달력",
      tag: "달력",
      d: "삼둥이와 함께하는 2027년 살림 달력(14쪽)이에요. A4로 인쇄해 벽에 걸어요.",
      files: [
        { t: "삼둥이 버전", kind: "pdf", src: "assets/treasure/etc/calendar-trio.pdf", th: "assets/treasure/etc/calendar-trio_t.jpg", dl: "2027달력_삼둥이" }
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
