/* ==========================================================
   삼둥올백 — 인포그래픽 개념정리 (prints2.js)
   참고: 8품사 한 장 정리(60227) · 5형식 목적격보어(60228) 구성
   ========================================================== */
(function () {
  const POS8 = [
    { no: 1, name: "명사", en: "Noun", desc: "사람·사물·장소·이름을 나타냅니다.", ex: "book, student, Seoul, Alice" },
    { no: 2, name: "대명사", en: "Pronoun", desc: "명사를 대신해서 사용해요.", ex: "I, you, he, she, it, we, they" },
    { no: 3, name: "동사", en: "Verb", desc: "동작이나 상태를 나타내요.", ex: "run, eat, study, is, are" },
    { no: 4, name: "형용사", en: "Adjective", desc: "명사를 꾸며주고 동작을 설명해요.", ex: "big, happy, beautiful, cute" },
    { no: 5, name: "부사", en: "Adverb", desc: "동사, 형용사, 다른 부사를 꾸며주고 시제를 설명해요.", ex: "always, well, very, fast" },
    { no: 6, name: "전치사", en: "Preposition", desc: "명사 앞에 와서 위치, 방향, 시간 등을 나타내요.", ex: "in, on, under, next to, between" },
    { no: 7, name: "접속사", en: "Conjunction", desc: "단어, 구, 절, 문장을 이어줘요.", ex: "and, but, or, because, so" },
    { no: 8, name: "감탄사", en: "Interjection", desc: "놀람, 기쁨, 슬픔 등의 감정을 표현해요.", ex: "Wow!, Oh!, Oops!, Yay!" }
  ];

  const FORMS5 = [
    { no: 1, name: "상태 유지 동사", verbs: "keep, leave, hold 등", color: "#2F7FD4",
      role: "목적격보어가 목적어의 상태, 상태를 유지하거나 그대로 두는 역할을 합니다.",
      usage: "keep, leave, hold 등 동사 뒤에 목적어 + 목적격보어 형태로 사용하며 ‘~을 ~한 상태로 두다 / 유지하다’의 의미를 나타냅니다.",
      ex: ["Keep your room clean. — 네 방을 깨끗하게 유지해라.", "She left the door open. — 그녀는 문을 열린 상태로 두었다.", "Hold the door closed. — 문을 닫은 상태로 잡고 있어라."] },
    { no: 2, name: "감정·판단 동사", verbs: "find, consider, think, believe, deem 등", color: "#E85D4A",
      role: "목적격보어가 목적어에 대한 감정, 생각, 판단, 인식을 나타냅니다.",
      usage: "find, consider, think, believe, deem 등 동사 뒤에 목적어 + 목적격보어 형태로 사용하며 ‘~을 ~라고 생각하다 / 판단하다 / 믿다’의 의미를 나타냅니다.",
      ex: ["I find him honest. — 나는 그를 정직하다고 생각한다.", "She considers him reliable. — 그녀는 그를 신뢰할 만하다고 여긴다.", "We believe her kind. — 우리는 그녀가 친절하다고 믿는다."] },
    { no: 3, name: "결과·변화 동사", verbs: "make, drive, render, turn 등", color: "#5EA23B",
      role: "목적격보어가 목적어의 결과나 변화를 나타냅니다.",
      usage: "make, drive, render, turn 등 동사 뒤에 목적어 + 목적격보어 형태로 사용하며 ‘~을 ~하게 만들다 / ~로 변하게 하다’의 의미를 나타냅니다.",
      ex: ["Make him happy. — 그를 행복하게 만들어라.", "The news drove her crazy. — 그 소식은 그녀를 미치게 했다.", "They turned the house into a cafe. — 그들은 그 집을 카페로 만들었다."] }
  ];

  if (typeof PRINTS !== "undefined") {
    PRINTS.push({
      id: "eng_pos8", subject: "영어", stage: "elem", grade: "초·중등", tone: "#2B5CE6",
      title: "영어 8품사 한 장 정리", sub: "품사별 역할 · 쓰임 · 예문을 색과 번호로 한눈에",
      sections: [
        { t: "infohero", title: "왜 8품사를 학습해야 할까요?", sub: "8품사를 알면 영어 실력이 쑥쑥 자라요! — 문장이 보이고, 영작이 쉬워집니다." },
        { t: "info", title: "8품사는 문장을 만드는 8명의 주인공이에요!", items: POS8 },
        { t: "table", title: "8품사로 한 문장 만들기",
          head: ["The", "happy", "student", "studies", "English", "very", "hard", "at", "school", "."],
          rows: [["관사", "형용사", "명사", "동사", "명사", "부사", "부사", "전치사", "명사", "마침표"]] },
        { t: "concept", title: "8품사를 안단면?", items: [
          "새로운 단어를 만나면 품사부터 확인할 수 있어요.",
          "긴 문장도 품사별로 끊어 읽으면 문장의 뼈대가 보여요.",
          "어휘가 늘어나면 문장을 직접 만들어 볼 수 있어요.",
          "문장의 형태를 파악하는 힘이 길러져요."
        ] },
        { t: "concept", title: "기억하세요!", items: [
          "품사는 단어가 아니라 ‘문장 속에서 하는 일’로 정해집니다.",
          "같은 단어도 쓰임이 달라지면 품사가 바뀔 수 있어요.",
          "8품사는 영어 문법의 기초이자 뼈대입니다.",
          "기초가 튼튼해야 실력이 쑥쑥 자라요!"
        ] }
      ]
    });

    PRINTS.push({
      id: "eng_form5", subject: "영어", stage: "mid", grade: "중등", tone: "#D9532A",
      title: "5형식 목적격보어 한 장 정리", sub: "목적격보어의 역할 · 쓰임 · 예문 — 상태·감정·결과로 나눠 정리",
      sections: [
        { t: "infohero", title: "한 장으로 정리한 5형식 목적격보어", sub: "5형식에서 목적격보어는 목적어의 상태·감정·판단·결과·변화를 자세히 설명합니다." },
        { t: "roles", title: "목적격보어, 무엇을 설명하나요?", items: FORMS5 },
        { t: "concept", title: "5형식 문장의 뼈대", items: [
          "5형식: 주어 + 동사 + 목적어 + 목적격보어 (S + V + O + OC)",
          "목적격보어 자리에는 명사·형용사·to부정사·동사원형·분사가 올 수 있습니다.",
          "목적어와 목적격보어의 관계를 먼저 확인하면 해석이 정확해집니다."
        ] },
        { t: "table", title: "동사별 목적격보어 형태",
          head: ["동사", "목적격보어 형태", "예문"],
          rows: [
            ["keep / leave / hold", "형용사 · 분사", "Keep the window closed."],
            ["find / consider / believe", "형용사 · 명사", "I consider him a friend."],
            ["make / drive / turn", "형용사 · 명사", "The movie made me sad."],
            ["let / make / have", "동사원형", "Let me go."],
            ["ask / want / tell", "to부정사", "She asked me to wait."]
          ] }
      ]
    });
  }

  window.OLPrints2 = { POS8, FORMS5 };
})();
