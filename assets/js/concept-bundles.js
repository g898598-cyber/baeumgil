/* 삼둥올백 — 저학년(초1~초4) 단원 묶음 개념장
   한 장에 3~5단원씩 묶은 개념장(1024×1536 + 2배 해상도) 목록.
   원본: work/olbaek_render(engine.py·specs.py) · 2022 개정 교육과정 대조 검증
   이미지: assets/concept/*.webp — 학년·과목마다 여러 장을 두고 학기·단원 묶음으로 고릅니다. */
window.CONCEPT_BUNDLES = {
  meta: {
    version: "2026-12-07.1",
    note: "단원 묶음 개념장. 학년+과목 카드가 2장 이상이면 과목 화면과 개념장 화면에 단원 묶음 버튼이 나옵니다.",
    canvas: { w: 1024, h: 1536 }
  },
  cards: [
    /* ---------------- 초1 국어 ---------------- */
    {
      id: "e1-kor-s1a", grade: "e1", grade_label: "초1", subject: "국어",
      semester: "1학기", range: "1~4단원", order: 1, unit_count: 4,
      img: "assets/concept/e1_kor.webp", img2x: "assets/concept/e1_kor@2x.webp",
      units: ["글자를 만들어요", "받침이 있는 글자를 읽어요", "낱말과 친해져요", "여러 가지 낱말을 익혀요"]
    },
    {
      id: "e1-kor-s1b", grade: "e1", grade_label: "초1", subject: "국어",
      semester: "1학기", range: "5~7단원", order: 2, unit_count: 3,
      img: "assets/concept/e1_kor_4.webp", img2x: "assets/concept/e1_kor_4@2x.webp",
      units: ["반갑게 인사해요", "또박또박 읽어요", "알맞은 낱말을 찾아요"]
    },
    {
      id: "e1-kor-s2a", grade: "e1", grade_label: "초1", subject: "국어",
      semester: "2학기", range: "1~4단원", order: 3, unit_count: 4,
      img: "assets/concept/e1_kor_2.webp", img2x: "assets/concept/e1_kor_2@2x.webp",
      units: ["기분을 말해요", "낱말을 정확하게 읽어요", "그림일기를 써요", "감동을 나누어요"]
    },
    {
      id: "e1-kor-s2b", grade: "e1", grade_label: "초1", subject: "국어",
      semester: "2학기", range: "5~8단원", order: 4, unit_count: 4,
      img: "assets/concept/e1_kor_3.webp", img2x: "assets/concept/e1_kor_3@2x.webp",
      units: ["생각을 키워요", "문장을 읽고 써요", "무엇이 중요할까요", "느끼고 표현해요"]
    },

    /* ---------------- 초1 수학 ---------------- */
    {
      id: "e1-math-s1", grade: "e1", grade_label: "초1", subject: "수학",
      semester: "1학기", range: "1~5단원", order: 1, unit_count: 5,
      img: "assets/concept/e1_math.webp", img2x: "assets/concept/e1_math@2x.webp",
      units: ["9까지의 수", "여러 가지 모양", "덧셈과 뺄셈", "비교하기", "50까지의 수"]
    },
    {
      id: "e1-math-s2", grade: "e1", grade_label: "초1", subject: "수학",
      semester: "2학기", range: "1~6단원", order: 2, unit_count: 6,
      img: "assets/concept/e1_math_2.webp", img2x: "assets/concept/e1_math_2@2x.webp",
      units: ["100까지의 수", "덧셈과 뺄셈(1)", "모양과 시각", "덧셈과 뺄셈(2)", "규칙 찾기", "덧셈과 뺄셈(3)"]
    },

    /* ---------------- 초1 통합교과 ---------------- */
    {
      id: "e1-int-s1", grade: "e1", grade_label: "초1", subject: "통합교과",
      semester: "1학기", range: "학교·사람들", order: 1, unit_count: 2,
      img: "assets/concept/e1_int.webp", img2x: "assets/concept/e1_int@2x.webp",
      units: ["학교", "사람들"]
    }
  ]
};
