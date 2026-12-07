/* 삼둥올백 — 저학년(초1~초4) 단원 묶음 개념장
   한 장에 3~5단원씩 묶은 개념장(1024×1536 + 2배 해상도) 목록.
   원본: work/olbaek_render(engine.py·specs.py) · 2022 개정 교육과정 대조 검증
   이미지: assets/concept/*.webp — 학년·과목마다 여러 장을 두고 학기·단원 묶음으로 고릅니다. */
window.CONCEPT_BUNDLES = {
  meta: {
    version: "2026-12-07.5",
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
    },

    /* ---------------- 초2 국어 ---------------- */
    {
      id: "e2-kor-s1a", grade: "e2", grade_label: "초2", subject: "국어",
      semester: "1학기", range: "1~4단원", order: 1, unit_count: 4,
      img: "assets/concept/e2_kor.webp", img2x: "assets/concept/e2_kor@2x.webp",
      units: ["만나서 반가워요", "말의 재미가 솔솔", "겪은 일을 나타내요", "분위기를 살려 읽어요"]
    },
    {
      id: "e2-kor-s1b", grade: "e2", grade_label: "초2", subject: "국어",
      semester: "1학기", range: "5~8단원", order: 2, unit_count: 4,
      img: "assets/concept/e2_kor_2.webp", img2x: "assets/concept/e2_kor_2@2x.webp",
      units: ["마음을 짐작해요", "자신의 생각을 표현해요", "마음을 담아서 말해요", "다양한 작품을 감상해요"]
    },
    {
      id: "e2-kor-s2a", grade: "e2", grade_label: "초2", subject: "국어",
      semester: "2학기", range: "1~4단원", order: 3, unit_count: 4,
      img: "assets/concept/e2_kor_3.webp", img2x: "assets/concept/e2_kor_3@2x.webp",
      units: ["장면을 상상하며", "서로 존중해요", "내용을 살펴요", "마음을 전해요"]
    },
    {
      id: "e2-kor-s2b", grade: "e2", grade_label: "초2", subject: "국어",
      semester: "2학기", range: "5~8단원", order: 4, unit_count: 4,
      img: "assets/concept/e2_kor_4.webp", img2x: "assets/concept/e2_kor_4@2x.webp",
      units: ["바른 말로 이야기 나누어요", "매체를 경험해요", "내 생각은 이래요", "나도 작가"]
    },

    /* ---------------- 초2 수학 ---------------- */
    {
      id: "e2-math-s1a", grade: "e2", grade_label: "초2", subject: "수학",
      semester: "1학기", range: "1~3단원", order: 1, unit_count: 3,
      img: "assets/concept/e2_math.webp", img2x: "assets/concept/e2_math@2x.webp",
      units: ["세 자리 수", "여러 가지 도형", "덧셈과 뺄셈"]
    },
    {
      id: "e2-math-s1b", grade: "e2", grade_label: "초2", subject: "수학",
      semester: "1학기", range: "4~6단원", order: 2, unit_count: 3,
      img: "assets/concept/e2_math_2.webp", img2x: "assets/concept/e2_math_2@2x.webp",
      units: ["길이 재기", "분류하기", "곱셈"]
    },
    {
      id: "e2-math-s2a", grade: "e2", grade_label: "초2", subject: "수학",
      semester: "2학기", range: "1~3단원", order: 3, unit_count: 3,
      img: "assets/concept/e2_math_3.webp", img2x: "assets/concept/e2_math_3@2x.webp",
      units: ["네 자리 수", "곱셈구구", "길이 재기"]
    },
    {
      id: "e2-math-s2b", grade: "e2", grade_label: "초2", subject: "수학",
      semester: "2학기", range: "4~6단원", order: 4, unit_count: 3,
      img: "assets/concept/e2_math_4.webp", img2x: "assets/concept/e2_math_4@2x.webp",
      units: ["시각과 시간", "표와 그래프", "규칙 찾기"]
    },

    /* ---------------- 초2 통합교과 ---------------- */
    {
      id: "e2-int-s1", grade: "e2", grade_label: "초2", subject: "통합교과",
      semester: "1학기", range: "4개 주제", order: 1, unit_count: 4,
      img: "assets/concept/e2_int.webp", img2x: "assets/concept/e2_int@2x.webp",
      units: ["나", "자연", "마을", "세계"]
    },

    /* ---------------- 초3 국어 ---------------- */
    {
      id: "e3-kor-s1a", grade: "e3", grade_label: "초3", subject: "국어",
      semester: "1학기", range: "1~3단원", order: 1, unit_count: 3,
      img: "assets/concept/e3_kor.webp", img2x: "assets/concept/e3_kor@2x.webp",
      units: ["생생하게 표현해요", "분명하고 유창하게", "짜임새 있는 글, 재미와 감동이 있는 글"]
    },
    {
      id: "e3-kor-s1b", grade: "e3", grade_label: "초3", subject: "국어",
      semester: "1학기", range: "4~6단원", order: 2, unit_count: 3,
      img: "assets/concept/e3_kor_2.webp", img2x: "assets/concept/e3_kor_2@2x.webp",
      units: ["중요한 내용을 찾아요", "인물에게 마음을 전해요", "자신 있게 읽고 써요"]
    },
    {
      id: "e3-kor-s2a", grade: "e3", grade_label: "초3", subject: "국어",
      semester: "2학기", range: "1~3단원", order: 3, unit_count: 3,
      img: "assets/concept/e3_kor_3.webp", img2x: "assets/concept/e3_kor_3@2x.webp",
      units: ["경험과 관련지으며 이해해요", "유창하게 읽고 발표해요", "정확하게 글을 써요"]
    },
    {
      id: "e3-kor-s2b", grade: "e3", grade_label: "초3", subject: "국어",
      semester: "2학기", range: "4~6단원", order: 4, unit_count: 3,
      img: "assets/concept/e3_kor_4.webp", img2x: "assets/concept/e3_kor_4@2x.webp",
      units: ["서로 존중하며 대화해요", "사전으로 여는 세상", "감상과 표현의 즐거움"]
    },

    /* ---------------- 초3 수학 ---------------- */
    {
      id: "e3-math-s1a", grade: "e3", grade_label: "초3", subject: "수학",
      semester: "1학기", range: "1~3단원", order: 1, unit_count: 3,
      img: "assets/concept/e3_math.webp", img2x: "assets/concept/e3_math@2x.webp",
      units: ["덧셈과 뺄셈", "평면도형", "나눗셈"]
    },
    {
      id: "e3-math-s1b", grade: "e3", grade_label: "초3", subject: "수학",
      semester: "1학기", range: "4~6단원", order: 2, unit_count: 3,
      img: "assets/concept/e3_math_2.webp", img2x: "assets/concept/e3_math_2@2x.webp",
      units: ["곱셈", "길이와 시간", "분수와 소수"]
    },
    {
      id: "e3-math-s2a", grade: "e3", grade_label: "초3", subject: "수학",
      semester: "2학기", range: "1~3단원", order: 3, unit_count: 3,
      img: "assets/concept/e3_math_3.webp", img2x: "assets/concept/e3_math_3@2x.webp",
      units: ["곱셈", "나눗셈", "원"]
    },
    {
      id: "e3-math-s2b", grade: "e3", grade_label: "초3", subject: "수학",
      semester: "2학기", range: "4~6단원", order: 4, unit_count: 3,
      img: "assets/concept/e3_math_4.webp", img2x: "assets/concept/e3_math_4@2x.webp",
      units: ["분수", "들이와 무게", "그림그래프"]
    },

    /* ---------------- 초3 사회 ---------------- */
    {
      id: "e3-soc-s1", grade: "e3", grade_label: "초3", subject: "사회",
      semester: "1학기", range: "1~2단원", order: 1, unit_count: 2,
      img: "assets/concept/e3_soc.webp", img2x: "assets/concept/e3_soc@2x.webp",
      units: ["우리가 사는 곳", "일상에서 만나는 과거"]
    },
    {
      id: "e3-soc-s2", grade: "e3", grade_label: "초3", subject: "사회",
      semester: "2학기", range: "1~2단원", order: 2, unit_count: 2,
      img: "assets/concept/e3_soc_2.webp", img2x: "assets/concept/e3_soc_2@2x.webp",
      units: ["사회 변화와 다양한 문화", "옛날과 오늘날의 생활 모습"]
    },

    /* ---------------- 초3 과학 ---------------- */
    {
      id: "e3-sci-s1", grade: "e3", grade_label: "초3", subject: "과학",
      semester: "1학기", range: "1~4단원", order: 1, unit_count: 4,
      img: "assets/concept/e3_sci.webp", img2x: "assets/concept/e3_sci@2x.webp",
      units: ["힘과 우리 생활", "동물의 생활", "식물의 생활", "생물의 한살이"]
    },
    {
      id: "e3-sci-s2", grade: "e3", grade_label: "초3", subject: "과학",
      semester: "2학기", range: "1~4단원", order: 2, unit_count: 4,
      img: "assets/concept/e3_sci_2.webp", img2x: "assets/concept/e3_sci_2@2x.webp",
      units: ["물체와 물질", "지구와 바다", "소리의 성질", "감염병과 건강한 생활"]
    },

    /* ---------------- 초3 영어 ---------------- */
    {
      id: "e3-eng-s1", grade: "e3", grade_label: "초3", subject: "영어",
      semester: "1학기", range: "핵심 표현", order: 1, unit_count: 4,
      img: "assets/concept/e3_eng.webp", img2x: "assets/concept/e3_eng@2x.webp",
      units: ["인사하기", "이름 말하기", "물건 말하기", "좋아하는 것 말하기"]
    },
    {
      id: "e3-eng-s2", grade: "e3", grade_label: "초3", subject: "영어",
      semester: "2학기", range: "핵심 표현", order: 2, unit_count: 4,
      img: "assets/concept/e3_eng_2.webp", img2x: "assets/concept/e3_eng_2@2x.webp",
      units: ["색깔과 모양", "가족과 사람", "기분과 상태", "시간과 날씨"]
    },

    /* ---------------- 초4 국어 ---------------- */
    {
      id: "e4-kor-s1a", grade: "e4", grade_label: "초4", subject: "국어",
      semester: "1학기", range: "1~3단원", order: 1, unit_count: 3,
      img: "assets/concept/e4_kor.webp", img2x: "assets/concept/e4_kor@2x.webp",
      units: ["깊이 있게 읽어요", "서로 다른 의견", "자세하게 살펴요"]
    },
    {
      id: "e4-kor-s1b", grade: "e4", grade_label: "초4", subject: "국어",
      semester: "1학기", range: "4~6단원", order: 2, unit_count: 3,
      img: "assets/concept/e4_kor_2.webp", img2x: "assets/concept/e4_kor_2@2x.webp",
      units: ["뜻을 파악하며 읽어요", "말과 글로 전하는 생각", "경험을 표현해요"]
    },
    {
      id: "e4-kor-s2a", grade: "e4", grade_label: "초4", subject: "국어",
      semester: "2학기", range: "1~3단원", order: 3, unit_count: 3,
      img: "assets/concept/e4_kor_3.webp", img2x: "assets/concept/e4_kor_3@2x.webp",
      units: ["비교하며 읽어요", "우리말 우리글", "의견을 모아서"]
    },
    {
      id: "e4-kor-s2b", grade: "e4", grade_label: "초4", subject: "국어",
      semester: "2학기", range: "4~6단원", order: 4, unit_count: 3,
      img: "assets/concept/e4_kor_4.webp", img2x: "assets/concept/e4_kor_4@2x.webp",
      units: ["책 속의 길을 따라", "오가는 마음", "상상의 날개"]
    },

    /* ---------------- 초4 수학 ---------------- */
    {
      id: "e4-math-s1a", grade: "e4", grade_label: "초4", subject: "수학",
      semester: "1학기", range: "1~3단원", order: 1, unit_count: 3,
      img: "assets/concept/e4_math.webp", img2x: "assets/concept/e4_math@2x.webp",
      units: ["큰 수", "각도", "곱셈과 나눗셈"]
    },
    {
      id: "e4-math-s1b", grade: "e4", grade_label: "초4", subject: "수학",
      semester: "1학기", range: "4~6단원", order: 2, unit_count: 3,
      img: "assets/concept/e4_math_2.webp", img2x: "assets/concept/e4_math_2@2x.webp",
      units: ["평면도형의 이동", "막대그래프", "규칙과 대응"]
    },
    {
      id: "e4-math-s2a", grade: "e4", grade_label: "초4", subject: "수학",
      semester: "2학기", range: "1~3단원", order: 3, unit_count: 3,
      img: "assets/concept/e4_math_3.webp", img2x: "assets/concept/e4_math_3@2x.webp",
      units: ["분수의 덧셈과 뺄셈", "삼각형", "소수의 덧셈과 뺄셈"]
    },
    {
      id: "e4-math-s2b", grade: "e4", grade_label: "초4", subject: "수학",
      semester: "2학기", range: "4~6단원", order: 4, unit_count: 3,
      img: "assets/concept/e4_math_4.webp", img2x: "assets/concept/e4_math_4@2x.webp",
      units: ["사각형", "꺾은선그래프", "다각형"]
    },

    /* ---------------- 초4 사회 ---------------- */
    {
      id: "e4-soc-s1", grade: "e4", grade_label: "초4", subject: "사회",
      semester: "1학기", range: "1~3단원", order: 1, unit_count: 3,
      img: "assets/concept/e4_soc.webp", img2x: "assets/concept/e4_soc@2x.webp",
      units: ["지도로 만나는 우리 지역", "우리 지역의 국가유산", "경제활동과 지역 간 교류"]
    },
    {
      id: "e4-soc-s2", grade: "e4", grade_label: "초4", subject: "사회",
      semester: "2학기", range: "1~3단원", order: 2, unit_count: 3,
      img: "assets/concept/e4_soc_2.webp", img2x: "assets/concept/e4_soc_2@2x.webp",
      units: ["민주주의와 자치", "지역문제를 해결하고 알리는 노력", "다양한 환경과 삶의 모습"]
    },

    /* ---------------- 초4 과학 ---------------- */
    {
      id: "e4-sci-s1", grade: "e4", grade_label: "초4", subject: "과학",
      semester: "1학기", range: "1~4단원", order: 1, unit_count: 4,
      img: "assets/concept/e4_sci.webp", img2x: "assets/concept/e4_sci@2x.webp",
      units: ["자석의 이용", "물의 상태 변화", "땅의 변화", "다양한 생물과 우리 생활"]
    },
    {
      id: "e4-sci-s2", grade: "e4", grade_label: "초4", subject: "과학",
      semester: "2학기", range: "1~4단원", order: 2, unit_count: 4,
      img: "assets/concept/e4_sci_2.webp", img2x: "assets/concept/e4_sci_2@2x.webp",
      units: ["밤하늘 관찰", "생물과 환경", "여러 가지 기체", "기후 변화와 우리 생활"]
    },

    /* ---------------- 초4 영어 ---------------- */
    {
      id: "e4-eng-s1", grade: "e4", grade_label: "초4", subject: "영어",
      semester: "1학기", range: "핵심 표현", order: 1, unit_count: 4,
      img: "assets/concept/e4_eng.webp", img2x: "assets/concept/e4_eng@2x.webp",
      units: ["좋아하는 것·잘하는 것", "위치 묻기", "가격 묻기", "제안하고 답하기"]
    },
    {
      id: "e4-eng-s2", grade: "e4", grade_label: "초4", subject: "영어",
      semester: "2학기", range: "핵심 표현", order: 2, unit_count: 4,
      img: "assets/concept/e4_eng_2.webp", img2x: "assets/concept/e4_eng_2@2x.webp",
      units: ["하루 일과", "부탁과 허락", "길 묻기", "장래 희망"]
    }    ,{
      id: "e5-kor-s1a", grade: "e5", grade_label: "초5", subject: "국어",
      semester: "1학기", range: "1~3단원", order: 1, unit_count: 3,
      img: "assets/concept/e5_kor_1a.webp", img2x: "assets/concept/e5_kor_1a@2x.webp",
      units: ["대화를 나누어요", "체험한 일을 글로 써요", "발표하고 질문해요"]
    }
    ,{
      id: "e5-kor-s1b", grade: "e5", grade_label: "초5", subject: "국어",
      semester: "1학기", range: "4~6단원", order: 2, unit_count: 3,
      img: "assets/concept/e5_kor_1b.webp", img2x: "assets/concept/e5_kor_1b@2x.webp",
      units: ["대상을 설명해요", "의논하며 토의해요", "작품을 즐겨요"]
    }
    ,{
      id: "e5-kor-s2a", grade: "e5", grade_label: "초5", subject: "국어",
      semester: "2학기", range: "1~3단원", order: 1, unit_count: 3,
      img: "assets/concept/e5_kor_2a.webp", img2x: "assets/concept/e5_kor_2a@2x.webp",
      units: ["작품에 대한 의견을 나누어요", "올바른 문장으로 글을 써요", "표준어와 방언을 알아봐요"]
    }
    ,{
      id: "e5-kor-s2b", grade: "e5", grade_label: "초5", subject: "국어",
      semester: "2학기", range: "4~6단원", order: 2, unit_count: 3,
      img: "assets/concept/e5_kor_2b.webp", img2x: "assets/concept/e5_kor_2b@2x.webp",
      units: ["의견을 조정해요", "추론하며 읽어요", "작품을 감상해요"]
    }
    ,{
      id: "e5-math-s1a", grade: "e5", grade_label: "초5", subject: "수학",
      semester: "1학기", range: "1~3단원", order: 1, unit_count: 3,
      img: "assets/concept/e5_math_1a.webp", img2x: "assets/concept/e5_math_1a@2x.webp",
      units: ["자연수의 혼합 계산", "약수와 배수", "규칙과 대응"]
    }
    ,{
      id: "e5-math-s1b", grade: "e5", grade_label: "초5", subject: "수학",
      semester: "1학기", range: "4~6단원", order: 2, unit_count: 3,
      img: "assets/concept/e5_math_1b.webp", img2x: "assets/concept/e5_math_1b@2x.webp",
      units: ["약분과 통분", "분수의 덧셈과 뺄셈", "다각형의 둘레와 넓이"]
    }
    ,{
      id: "e5-math-s2a", grade: "e5", grade_label: "초5", subject: "수학",
      semester: "2학기", range: "1~3단원", order: 1, unit_count: 3,
      img: "assets/concept/e5_math_2a.webp", img2x: "assets/concept/e5_math_2a@2x.webp",
      units: ["수의 범위와 어림하기", "분수의 곱셈", "합동과 대칭"]
    }
    ,{
      id: "e5-math-s2b", grade: "e5", grade_label: "초5", subject: "수학",
      semester: "2학기", range: "4~6단원", order: 2, unit_count: 3,
      img: "assets/concept/e5_math_2b.webp", img2x: "assets/concept/e5_math_2b@2x.webp",
      units: ["소수의 곱셈", "직육면체", "평균과 가능성"]
    }
    ,{
      id: "e5-soc-s1", grade: "e5", grade_label: "초5", subject: "사회",
      semester: "1학기", range: "1~2단원", order: 1, unit_count: 2,
      img: "assets/concept/e5_soc_1.webp", img2x: "assets/concept/e5_soc_1@2x.webp",
      units: ["국토와 우리 생활", "인권 존중과 정의로운 사회"]
    }
    ,{
      id: "e5-soc-s2", grade: "e5", grade_label: "초5", subject: "사회",
      semester: "2학기", range: "1~3단원", order: 2, unit_count: 3,
      img: "assets/concept/e5_soc_2.webp", img2x: "assets/concept/e5_soc_2@2x.webp",
      units: ["유적과 유물로 살펴본 옛 사람들의 생활", "달라지는 시대, 변화하는 생활 모습", "식민 통치와 저항, 전쟁이 바꾼 사회와 생활"]
    }
    ,{
      id: "e5-sci-s1", grade: "e5", grade_label: "초5", subject: "과학",
      semester: "1학기", range: "1~4단원", order: 1, unit_count: 4,
      img: "assets/concept/e5_sci_1.webp", img2x: "assets/concept/e5_sci_1@2x.webp",
      units: ["지층과 화석", "빛의 성질", "용해와 용액", "우리 몸의 구조와 기능"]
    }
    ,{
      id: "e5-sci-s2", grade: "e5", grade_label: "초5", subject: "과학",
      semester: "2학기", range: "1~4단원", order: 2, unit_count: 4,
      img: "assets/concept/e5_sci_2.webp", img2x: "assets/concept/e5_sci_2@2x.webp",
      units: ["혼합물의 분리", "날씨와 우리 생활", "열과 우리 생활", "자원과 에너지"]
    }
    ,{
      id: "e5-eng-s1", grade: "e5", grade_label: "초5", subject: "영어",
      semester: "1학기", range: "핵심 표현", order: 1, unit_count: 6,
      img: "assets/concept/e5_eng_1.webp", img2x: "assets/concept/e5_eng_1@2x.webp",
      units: ["출신과 소개", "허락과 부탁", "장소와 위치", "소유 묻기", "시각과 하루 일과", "여름 계획"]
    }
    ,{
      id: "e5-eng-s2", grade: "e5", grade_label: "초5", subject: "영어",
      semester: "2학기", range: "핵심 표현", order: 2, unit_count: 6,
      img: "assets/concept/e5_eng_2.webp", img2x: "assets/concept/e5_eng_2@2x.webp",
      units: ["경험 말하기", "좋아하는 과목", "가격 묻기", "길 묻기", "아픈 곳 말하기", "하고 싶은 일"]
    }
    ,{
      id: "e6-kor-s1a", grade: "e6", grade_label: "초6", subject: "국어",
      semester: "1학기", range: "1~3단원", order: 1, unit_count: 3,
      img: "assets/concept/e6_kor_1a.webp", img2x: "assets/concept/e6_kor_1a@2x.webp",
      units: ["자신의 삶과 관련지어 읽어요", "바르게 고쳐 써요", "절차를 지키며 토론해요"]
    }
    ,{
      id: "e6-kor-s1b", grade: "e6", grade_label: "초6", subject: "국어",
      semester: "1학기", range: "4~6단원", order: 2, unit_count: 3,
      img: "assets/concept/e6_kor_1b.webp", img2x: "assets/concept/e6_kor_1b@2x.webp",
      units: ["상황에 맞게 표현해요", "자신의 글쓰기 과정을 살펴봐요", "비판적으로 읽어요"]
    }
    ,{
      id: "e6-kor-s2a", grade: "e6", grade_label: "초6", subject: "국어",
      semester: "2학기", range: "1~3단원", order: 1, unit_count: 3,
      img: "assets/concept/e6_kor_2a.webp", img2x: "assets/concept/e6_kor_2a@2x.webp",
      units: ["깊이 있게 감상해요", "궁금한 점을 해결해요", "보거나 듣고 판단해요"]
    }
    ,{
      id: "e6-kor-s2b", grade: "e6", grade_label: "초6", subject: "국어",
      semester: "2학기", range: "4~6단원", order: 2, unit_count: 3,
      img: "assets/concept/e6_kor_2b.webp", img2x: "assets/concept/e6_kor_2b@2x.webp",
      units: ["소중한 우리말", "언어와 소통", "시와 이야기로 표현해요"]
    }
    ,{
      id: "e6-math-s1a", grade: "e6", grade_label: "초6", subject: "수학",
      semester: "1학기", range: "1~3단원", order: 1, unit_count: 3,
      img: "assets/concept/e6_math_1a.webp", img2x: "assets/concept/e6_math_1a@2x.webp",
      units: ["분수의 나눗셈", "각기둥과 각뿔", "소수의 나눗셈"]
    }
    ,{
      id: "e6-math-s1b", grade: "e6", grade_label: "초6", subject: "수학",
      semester: "1학기", range: "4~6단원", order: 2, unit_count: 3,
      img: "assets/concept/e6_math_1b.webp", img2x: "assets/concept/e6_math_1b@2x.webp",
      units: ["비와 비율", "여러 가지 그래프", "직육면체의 겉넓이와 부피"]
    }
    ,{
      id: "e6-math-s2a", grade: "e6", grade_label: "초6", subject: "수학",
      semester: "2학기", range: "1~3단원", order: 1, unit_count: 3,
      img: "assets/concept/e6_math_2a.webp", img2x: "assets/concept/e6_math_2a@2x.webp",
      units: ["분수의 나눗셈", "공간과 입체", "소수의 나눗셈"]
    }
    ,{
      id: "e6-math-s2b", grade: "e6", grade_label: "초6", subject: "수학",
      semester: "2학기", range: "4~6단원", order: 2, unit_count: 3,
      img: "assets/concept/e6_math_2b.webp", img2x: "assets/concept/e6_math_2b@2x.webp",
      units: ["비례식과 비례배분", "원의 둘레와 넓이", "원기둥, 원뿔, 구"]
    }
    ,{
      id: "e6-soc-s1", grade: "e6", grade_label: "초6", subject: "사회",
      semester: "1학기", range: "1~3단원", order: 1, unit_count: 3,
      img: "assets/concept/e6_soc_1.webp", img2x: "assets/concept/e6_soc_1@2x.webp",
      units: ["평화 통일을 위한 노력, 민주화와 산업화", "민주주의와 시민 참여", "지구, 대륙, 그리고 국가들"]
    }
    ,{
      id: "e6-soc-s2", grade: "e6", grade_label: "초6", subject: "사회",
      semester: "2학기", range: "1~3단원", order: 2, unit_count: 3,
      img: "assets/concept/e6_soc_2.webp", img2x: "assets/concept/e6_soc_2@2x.webp",
      units: ["세계의 자연환경", "시장경제와 국가 간 거래", "지구촌 사람들"]
    }
    ,{
      id: "e6-sci-s1", grade: "e6", grade_label: "초6", subject: "과학",
      semester: "1학기", range: "1~4단원", order: 1, unit_count: 4,
      img: "assets/concept/e6_sci_1.webp", img2x: "assets/concept/e6_sci_1@2x.webp",
      units: ["산과 염기", "물체의 운동", "식물의 구조와 기능", "지구의 운동"]
    }
    ,{
      id: "e6-sci-s2", grade: "e6", grade_label: "초6", subject: "과학",
      semester: "2학기", range: "1~4단원", order: 2, unit_count: 4,
      img: "assets/concept/e6_sci_2.webp", img2x: "assets/concept/e6_sci_2@2x.webp",
      units: ["계절의 변화", "물질의 연소", "전기의 이용", "과학과 나의 진로"]
    }
    ,{
      id: "e6-eng-s1", grade: "e6", grade_label: "초6", subject: "영어",
      semester: "1학기", range: "핵심 표현", order: 1, unit_count: 6,
      img: "assets/concept/e6_eng_1.webp", img2x: "assets/concept/e6_eng_1@2x.webp",
      units: ["학년과 철자", "장래 희망", "날짜와 행사", "외모 묘사", "빈도 묻기", "여행 계획"]
    }
    ,{
      id: "e6-eng-s2", grade: "e6", grade_label: "초6", subject: "영어",
      semester: "2학기", range: "핵심 표현", order: 2, unit_count: 6,
      img: "assets/concept/e6_eng_2.webp", img2x: "assets/concept/e6_eng_2@2x.webp",
      units: ["비교하기", "감정과 이유", "경험 묻기", "의견 말하기", "제안과 의무", "초대와 축하"]
    }
  ]
};
