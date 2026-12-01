/* ==========================================================
   삼둥올백 — AI 교사 삼둥쌤 (규칙 기반 스마트 튜터)
   · 로그인·API 키 없이 100% 동작합니다.
   · 내 공부방(localStorage)의 실제 진도·오답·연속 학습일을 읽어 답합니다.
   · 선택: OpenAI/Gemini API 키를 넣으면 더 자세한 첨삭을 시도합니다(실패하면 기본 엔진으로).
   ========================================================== */
(function () {
  "use strict";

  const PRAISE = ["잘했어요!", "정말 좋아요!", "이 정도면 충분히 잘하고 있어요!", "끝까지 써 본 것만으로도 대단해요!"];

  const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];
  function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }

  /* ---------- 국어 첨삭 ---------- */
  const SPELL = [
    [/\b됬/g, "됬 → 돼", "'됐'은 '되었'의 줄임입니다. '되었'으로 바꿔 말이 되면 '됐'으로 씁니다."],
    [/\b됌/g, "됌 → 됨", "'됨'은 '되다'의 명사형입니다. '됌'이라는 표기는 없습니다."],
    [/안\s*되/g, "안 되 / 안 돼", "'안'은 부사, '되'는 동사입니다. '안 되다'로 띄어 쓰고, 뜻이 '되어'면 '안 돼'입니다."],
    [/않\s*되/g, "않 되 → 안 되", "'않-'은 '아니하-'의 줄임이라 '않 되다'로는 쓰지 않습니다."],
    [/(하|되|있|없|좋)ㄴ?지\s*않/g, "~지 않- 확인", "'않-'은 '아니하-'의 줄임말입니다. '먹지 않는다'처럼 씁니다."],
    [/왠일/g, "왠일 → 웬일", "'웬일'이 맞습니다. '왠'은 '왜인지'의 '왜'일 때만 씁니다."],
    [/몇일/g, "몇일 → 며칠", "'며칠'이 맞습니다."],
    [/오랫만/g, "오랫만 → 오랜만", "'오랜만'이 맞습니다."],
    [/금새/g, "금새 → 금세", "'금세'('금시에'의 줄임)가 맞습니다."],
    [/설겆이/g, "설겆이 → 설거지", "'설거지'가 맞습니다."],
    [/역활/g, "역활 → 역할", "'역할'이 맞습니다."],
    [/희안/g, "희안 → 희한", "'희한하다'가 맞습니다."],
    [/통채로/g, "통채로 → 통째로", "'통째로'가 맞습니다."],
    [/할께/g, "할께 → 할게", "된소리로 적지 않습니다. '할게'가 맞습니다."],
    [/어떻해/g, "어떻해 → 어떡해", "'어떻게 해'의 줄임은 '어떡해'입니다."],
    [/(뵈요|봬요)/g, "뵈요 → 봬요", "'뵈어요'의 줄임은 '봬요'입니다."],
    [/숫가락|숫갈/g, "숫가락 → 숟가락", "'숟가락'이 맞습니다."],
    [/갯수/g, "갯수 → 개수", "'개수'가 맞습니다."],
    [/역시나/g, "역시나 (구어체)", "글에서는 '역시'만 쓰는 편이 깔끔합니다."]
  ];
  const SPACING = [
    [/할수\s*있/g, "할수 있다 → 할 수 있다", "의존 명사 '수'는 앞말과 띄어 씁니다."],
    [/될수\s*있/g, "될수 있다 → 될 수 있다", "'수'는 띄어 씁니다."],
    [/것같/g, "것같다 → 것 같다", "'같다'는 앞말과 띄어 씁니다."],
    [/먹을때|갈때|올때/g, "'-을 때' 띄어쓰기", "'때'는 의존 명사라 '먹을 때', '갈 때'처럼 띄어 씁니다."],
    [/하는것이|하는것을|하는것은/g, "'것' 띄어쓰기", "'것'은 의존 명사라 '하는 것이'처럼 띄어 씁니다."],
    [/한번\s*(더|만)/g, "한 번 더", "횟수를 뜻하는 '번'은 '한 번'으로 띄어 씁니다."],
    [/[가-힣]수\s*(있|없)/g, "'~(하)ㄹ 수 있다' 띄어쓰기", "능력을 뜻하는 '수'는 앞말과 띄어 '볼 수 있다'처럼 씁니다."]
  ];

  function koreanReview(text) {
    const t = text.trim();
    const sentences = t.split(/(?<=[.!?])\s+/).filter(Boolean);
    const len = t.replace(/\s/g, "").length;
    const avg = sentences.length ? Math.round(len / sentences.length) : len;
    const out = [];

    out.push(`<b>${pick(PRAISE, hash(t))}</b> ${len}자, 문장 ${sentences.length}개짜리 글이네요. 한 문장이 평균 ${avg}자 정도예요.`);

    // 구조
    const hasClaim = /(생각한다|주장한다|해야 한다|필요하다|좋다고 본다|라고 생각)/.test(t);
    const hasReason = /(왜냐하면|때문이다|까닭이다|이유는|근거)/.test(t);
    const hasExample = /(예를 들어|예컨대|사례|실제로|지난번|경험)/.test(t);
    const hasEnd = /(따라서|그러므로|이처럼|이와 같이|그래서|정리하면)/.test(t);
    const structure = [];
    structure.push(`${hasClaim ? "✅" : "⬜"} 주장(내 생각)`);
    structure.push(`${hasReason ? "✅" : "⬜"} 근거(왜 그런지)`);
    structure.push(`${hasExample ? "✅" : "⬜"} 사례(예를 들어)`);
    structure.push(`${hasEnd ? "✅" : "⬜"} 정리(그래서 결론)`);
    out.push(`<b>주장-근거-사례 구조 점검</b><br>${structure.join(" · ")}`);
    if (!hasClaim) out.push("👉 첫 문단에 '나는 ~라고 생각한다'처럼 내 주장을 한 문장으로 먼저 써 보세요.");
    if (!hasReason) out.push("👉 주장 뒤에 '왜냐하면 ~기 때문이다'로 이유를 붙이면 글이 단단해집니다.");
    if (!hasExample) out.push("👉 '예를 들어'로 내 경험이나 실제 사례를 하나 넣어 보세요.");
    if (!hasEnd) out.push("👉 마지막에 '따라서 ~해야 한다'로 결론을 한 번 더 정리해 보세요.");

    // 맞춤법
    const spellHits = [];
    SPELL.forEach(([re, label, why]) => { if (re.test(t)) spellHits.push(`· ${label} — ${why}`); });
    const spaceHits = [];
    SPACING.forEach(([re, label, why]) => { if (re.test(t)) spaceHits.push(`· ${label} — ${why}`); });
    if (spellHits.length) out.push(`<b>맞춤법 · 표기 점검</b><br>${spellHits.slice(0, 4).join("<br>")}`);
    if (spaceHits.length) out.push(`<b>띄어쓰기 점검</b><br>${spaceHits.slice(0, 3).join("<br>")}`);
    if (!spellHits.length && !spaceHits.length) out.push("✅ 자주 틀리는 맞춤법·띄어쓰기 패턴은 찾지 못했어요. 아주 좋아요!");

    // 문장 길이
    if (avg > 45) out.push("👉 문장이 조금 길어요. 한 문장이 40자를 넘으면 마침표로 끊어 주면 읽기 쉽습니다.");
    if (sentences.length < 2) out.push("👉 문단은 3문장 이상으로 만들어 보세요. 주장 → 근거 → 정리 순서면 충분합니다.");

    out.push("<b>다음 글쓰기 목표</b> 이번 글에서 지적한 것 중 <b>한 가지만</b> 골라 고쳐 써 보고, 고친 부분을 표시해 보세요.");
    return out.join("<br><br>");
  }

  /* ---------- 영어 첨삭 ---------- */
  const V3 = { go: "goes", like: "likes", play: "plays", have: "has", do: "does", want: "wants", need: "needs", love: "loves", study: "studies", watch: "watches", read: "reads", make: "makes", take: "takes", eat: "eats", run: "runs", help: "helps", work: "works", live: "lives" };
  const VPAST = { go: "went", have: "had", do: "did", make: "made", take: "took", come: "came", see: "saw", eat: "ate", get: "got", buy: "bought", like: "liked", play: "played", study: "studied", watch: "watched", read: "read", run: "ran", want: "wanted", need: "needed", love: "loved", help: "helped", work: "worked", live: "lived" };

  function englishReview(text) {
    const t = text.trim();
    let fixed = t;
    const notes = [];
    const sentences = t.split(/(?<=[.!?])\s+/).filter(Boolean);

    // 대문자
    const capBad = sentences.filter((s) => /^[a-z]/.test(s));
    if (capBad.length) {
      notes.push(`· 문장 첫 글자는 대문자로 — <i>${capBad[0].slice(0, 22)}…</i>`);
      fixed = fixed.replace(/(^|[.!?]\s+)([a-z])/g, (m, p, c) => p + c.toUpperCase());
    }
    // 마침표
    if (!/[.!?]$/.test(t)) { notes.push("· 문장 끝에 마침표(.)를 넣어 주세요."); fixed = fixed.replace(/\s*$/, "."); }
    // i → I
    if (/(^|\s)i(\s|'|$)/.test(t)) { notes.push("· 1인칭 대명사는 항상 대문자 <b>I</b> — 'i' → 'I'"); fixed = fixed.replace(/(^|\s)i(\s|'|$)/g, "$1I$2"); }
    // be동사 수일치
    if (/\b(i|you|we|they)\s+(is|was)\b/i.test(t)) { notes.push("· 주어와 be동사 일치 — I/you/we/they 뒤에는 am/are/were를 씁니다."); fixed = fixed.replace(/\b(i)\s+(is)\b/gi, "I am").replace(/\b(you|we|they)\s+(is)\b/gi, "$1 are"); }
    if (/\b(he|she|it)\s+(are|were)\b/i.test(t)) { notes.push("· 주어와 be동사 일치 — he/she/it 뒤에는 is/was를 씁니다."); fixed = fixed.replace(/\b(he|she|it)\s+(are)\b/gi, "$1 is").replace(/\b(he|she|it)\s+(were)\b/gi, "$1 was"); }
    // 3인칭 단수 -s
    const svm = t.match(/\b(he|she|it|my (?:brother|sister|friend|mom|dad|father|mother))\s+(go|like|play|have|do|want|need|love|study|watch|read|make|take|eat|run|help|work|live)\b/i);
    if (svm) {
      const subj = svm[1], verb = svm[2].toLowerCase();
      notes.push(`· 3인칭 단수 주어(${subj}) 뒤 동사에는 -s — <b>${verb} → ${V3[verb]}</b>`);
      fixed = fixed.replace(new RegExp(`\\b(${svm[1]})\\s+(${svm[2]})\\b`, "i"), (m, a, b) => `${a} ${V3[b.toLowerCase()] || b}`);
    }
    // doesn't + s
    if (/\b(doesn't|does not)\s+(goes|likes|plays|has|does|wants|needs|loves|studies|watches|reads|makes|takes|eats)\b/i.test(t)) {
      notes.push("· doesn't 뒤 동사는 원형 — 'doesn't goes' ✗ → 'doesn't go'");
      fixed = fixed.replace(/\b(doesn't|does not)\s+(\w+)/gi, (m, a, b) => { const base = Object.keys(V3).find((k) => V3[k] === b.toLowerCase()); return `${a} ${base || b}`; });
    }
    // don't + 3rd person verb
    if (/\bi\s+doesn't\b/i.test(t)) { notes.push("· I 뒤에는 don't를 씁니다."); fixed = fixed.replace(/\bi\s+doesn't\b/gi, "I don't"); }
    // a / an
    const anBad = t.match(/\ba\s+([aeiouAEIOU]\w+)/);
    if (anBad) { notes.push(`· 모음 소리 앞에는 <b>an</b> — 'a ${anBad[1]}' → 'an ${anBad[1]}'`); fixed = fixed.replace(/\ba\s+([aeiouAEIOU]\w+)/g, "an $1"); }
    const aBad = t.match(/\ban\s+([bcdfgjklmnpqrstvwxyz]\w+)/i);
    if (aBad) { notes.push(`· 자음 소리 앞에는 <b>a</b> — 'an ${aBad[1]}' → 'a ${aBad[1]}'`); fixed = fixed.replace(/\ban\s+([bcdfgjklmnpqrstvwxyz]\w+)/gi, "a $1"); }
    // yesterday + 현재동사
    if (/yesterday|last (night|week|month|year)/i.test(t)) {
      const pastBad = /\b(i|you|he|she|we|they)\s+(go|have|do|make|take|come|see|eat|get|buy|run|like|play|study|watch|want|need|love|help|work|live)\b/i;
      const m = t.match(pastBad);
      if (m) {
        notes.push(`· 과거를 나타내는 말(yesterday·last ~)이 있으면 동사를 과거형으로 — <b>${m[2]} → ${VPAST[m[2].toLowerCase()]}</b>`);
        fixed = fixed.replace(pastBad, (mm, s, v) => `${s} ${VPAST[v.toLowerCase()] || v}`);
      }
    }
    // tomorrow + 과거동사
    if (/tomorrow|next (week|month|year)/i.test(t) && /\b(went|had|did|made|took|came|saw|ate|got|bought)\b/i.test(t)) {
      notes.push("· 앞으로의 일(tomorrow·next ~)에는 will + 동사원형 또는 be going to를 씁니다.");
    }
    // 관사 빠짐
    if (/\b(go to|went to)\s+(school|bed|the)\b/i.test(t) === false && /\b(go to|went to)\s+[a-z]+/i.test(t)) {
      const m2 = t.match(/\b(go|went)\s+to\s+(?!the|school|bed|home)([a-z]+)/i);
      if (m2) notes.push(`· 장소 앞에는 보통 the를 붙입니다 — '<b>${m2[1]} to the ${m2[2]}</b>'처럼 확인해 보세요.`);
    }
    // 띄어쓰기 · 중복
    if (/\s{2,}/.test(t)) { notes.push("· 띄어쓰기가 두 칸인 곳이 있어요."); fixed = fixed.replace(/\s{2,}/g, " "); }
    if (/,\S/.test(t)) { notes.push("· 쉼표 뒤에는 한 칸 띄어 씁니다."); fixed = fixed.replace(/,(\S)/g, ", $1"); }

    const out = [];
    out.push(`<b>${pick(PRAISE, hash(t))}</b> ${sentences.length}문장을 썼네요. 함께 살펴봤어요.`);
    if (notes.length) out.push(`<b>첨삭 포인트 ${notes.length}가지</b><br>${notes.slice(0, 6).join("<br>")}`);
    else out.push("✅ 시제·수일치·관사에서 큰 문제를 찾지 못했어요. 아주 좋아요!");
    out.push(`<b>고친 문장 제안</b><br><span style="color:#0B8A76;font-weight:800">${escapeHtml(fixed)}</span>`);
    out.push("👉 오늘의 미션: 고친 문장을 <b>소리 내어 3번</b> 읽고, 같은 문장을 주어만 바꿔 한 번 더 써 보세요.");
    return out.join("<br><br>");
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ---------- 학습 상담 ---------- */
  function consult(kind, ctx) {
    const st = ctx || {};
    const grade = st.grade || "우리 아이";
    const weak = (st.weak && st.weak[0]) || null;
    const recomm = st.recommend || null;
    const pct = st.pct == null ? 0 : st.pct;
    const wrongN = st.wrongCount || 0;
    const streak = st.streak || 0;
    const subjLine = (st.subjects || []).slice(0, 4).map((s) => `${s.name} ${s.done}/${s.total}`).join(" · ");

    if (kind === "math") {
      return [
        `<b>수학이 어렵게 느껴질 때는 '개념 1개 → 문제 3개'로 쪼개는 게 가장 빠릅니다.</b>`,
        `지금 ${grade} 기준으로 <b>${subjLine || "수학 단원"}</b>을 보고 있어요.`,
        weak ? `가장 먼저 볼 곳은 <b>${weak.name}</b>이에요. 오답이 ${weak.count}건 쌓였어요.` : `아직 오답이 적어요. 단원 하나를 골라 3문항 확인 퀴즈부터 풀어 보세요.`,
        `순서: 1) 단원 카드에서 <b>교재·요약</b>으로 개념 확인 → 2) <b>강의 영상</b>으로 5~10분만 듣기 → 3) <b>3문항 확인 퀴즈</b>로 바로 확인`,
        `틀린 문제는 자동으로 <b>내 공부방 오답 노트</b>에 쌓여요. 하루 10분, 같은 단원을 3일 반복하면 확실히 달라집니다.`,
        `오늘 바로 시작할 단원: <b>${recomm ? recomm.name : "추천 단원"}</b>`
      ].join("<br><br>");
    }
    if (kind === "english") {
      return [
        `<b>영어는 '어디부터'가 제일 어렵죠. 순서는 딱 세 단계예요.</b>`,
        `1) <b>레벨테스트</b>(15문항·약 7분)로 지금 위치 확인 → 2) 약한 영역 하나만 보완 → 3) 매일 짧게 반복`,
        st.lastTest ? `최근 결과는 <b>${st.lastTest.score}점</b>(${st.lastTest.at})이에요.` : `아직 레벨테스트 기록이 없어요. 3분이면 끝나니 먼저 해 보세요.`,
        `파닉스가 약하면 <b>EBS English 펀리딩</b>, 문장이 약하면 <b>초등 영문법 한 장</b>, 독해가 약하면 <b>영어 도서관</b>에서 수준별 책을 고르세요.`,
        `영어 문장을 하나 써서 저에게 붙여 넣으면 <b>문법 첨삭</b>을 바로 해 드려요. (예: "i go to school yesterday")`
      ].join("<br><br>");
    }
    if (kind === "routine") {
      return [
        `<b>${grade} 추천 학습 루틴 (하루 40분)</b>`,
        `· 10분 — 오늘의 추천 단원 개념 보기 (📖 교재·요약)`,
        `· 10분 — 강의 영상 1개만 집중해서 보기 (▶)`,
        `· 10분 — 3문항 확인 퀴즈 + 틀린 것 오답 노트 확인 (✏️)`,
        `· 10분 — 어제 틀린 문제 다시 풀기 (오답 노트 → 다시 풀기)`,
        `지금 <b>${streak}일 연속</b> 학습 중이에요. 오늘 한 단원만 더 하면 기록이 이어집니다!`,
        `Tip: 주간 시간표(내 공부방)에 과목을 넣어 두면 무엇을 할지 고민하는 시간이 줄어요.`
      ].join("<br><br>");
    }
    if (kind === "progress") {
      return [
        `<b>지금 ${st.name || grade}의 기록이에요.</b>`,
        `· 전체 학습 진도 <b>${pct}%</b> (완료 ${st.done || 0} / 전체 ${st.total || 0}단원)`,
        `· 오답 노트 <b>${wrongN}건</b>${wrongN ? " — 다시 풀기로 하나씩 지워 봐요" : " — 아주 깨끗해요!"}`,
        `· 연속 학습 <b>${streak}일</b>`,
        st.lastTest ? `· 최근 레벨테스트 <b>${st.lastTest.score}점</b> (${st.lastTest.at})` : `· 레벨테스트 기록 없음`,
        subjLine ? `과목별: ${subjLine}` : "",
        weak ? `가장 취약한 단원은 <b>${weak.name}</b>(${weak.count}건)이에요. 오늘 여기부터 가볼까요?` : `취약 단원이 아직 없어요. 좋은 출발이에요!`,
        recomm ? `오늘의 추천: <b>${recomm.subject} · ${recomm.name}</b>` : ""
      ].filter(Boolean).join("<br><br>");
    }
    if (kind === "encourage") {
      return [
        `<b>${pick(["오늘도 왔다는 게 제일 대단해요.", "포기하지 않고 묻는 순간 이미 이기고 있어요.", "천천히 가도 괜찮아요. 멈추지 않는 게 중요해요."], hash(String(Date.now() / 1000 | 0)))}</b>`,
        streak ? `지금 <b>${streak}일 연속</b>! 이 기록을 깨고 싶지 않죠? 오늘은 <b>한 단원</b>만 해요.` : `오늘 한 단원만 완료해도 연속 학습이 시작돼요.`,
        recomm ? `추천: <b>${recomm.subject} · ${recomm.name}</b> — 10분이면 끝나요.` : "",
        `잘하고 있어요. 저는 옆에 있을게요. 🎓`
      ].filter(Boolean).join("<br><br>");
    }
    // 기본 메뉴
    return [
      `<b>안녕하세요, 삼둥쌤이에요. 무엇을 도와드릴까요?</b>`,
      `· <b>학습 상담</b> — "수학이 어려워요", "영어 어디부터 할까요?"`,
      `· <b>첨삭</b> — 국어 문단이나 영어 문장을 그대로 붙여 넣어 주세요.`,
      `· <b>진도 코칭</b> — "내 진도 어때?", "오답 몇 개야?"`,
      `· <b>응원</b> — "힘들어", "잘하고 있어?"`,
      pct ? `지금 전체 진도는 <b>${pct}%</b>, 오답은 <b>${wrongN}건</b>이에요.` : `먼저 레벨테스트나 단원 하나를 완료하면 진도 코칭이 더 정확해져요.`
    ].join("<br><br>");
  }

  /* ---------- 입력 분류 ---------- */
  function classify(text) {
    const t = text.trim();
    const ko = (t.match(/[가-힣]/g) || []).length;
    const en = (t.match(/[A-Za-z]/g) || []).length;
    if (en > 0 && ko === 0) return "english";
    if (en >= 6 && en > ko) return "english";
    if (ko >= 20 || /[.!?]$/.test(t) && ko >= 12) return "korean";
    return "intent";
  }

  function intentOf(t) {
    if (/(수학|계산|연산|도형|분수)/.test(t)) return "math";
    if (/(영어|파닉스|영문법|리스닝|듣기)/.test(t)) return "english";
    if (/(계획|루틴|시간표|어떻게 공부|공부법|몇 분)/.test(t)) return "routine";
    if (/(진도|오답|몇 개|얼마나|통계|현황|리포트)/.test(t)) return "progress";
    if (/(힘들|지친|포기|슬퍼|화나|불안|걱정|응원|칭찬|잘하고)/.test(t)) return "encourage";
    if (/(안녕|반가|누구|뭐 할|무엇을 도|도와)/.test(t)) return "hello";
    return "hello";
  }

  /* ---------- 공개 API ---------- */
  window.TUTOR = {
    review(text, ctx) {
      const kind = classify(text);
      if (kind === "english") return { kind, html: englishReview(text) };
      if (kind === "korean") return { kind, html: koreanReview(text) };
      const it = intentOf(text);
      return { kind: it, html: consult(it, ctx) };
    },
    greeting(ctx) { return consult("hello", ctx); },
    suggest(ctx) {
      const st = ctx || {};
      const chips = ["수학이 어려워요", "영어 어디부터 할까요?", "내 진도 어때?", "오늘 뭐 하지?", "힘들어요", "국어 첨삭 받기"];
      if (st.recommend) chips.unshift(st.recommend.name + " 어떻게 공부해?");
      return chips.slice(0, 6);
    },
    /* 선택: API 키가 있으면 더 자세한 첨삭 시도 (실패하면 null) */
    async deep(text, ctx, key, provider) {
      if (!key) return null;
      const sys = "너는 한국 초·중·고 학생을 돕는 친절한 학습 튜터다. 학생 글을 짧고 구체적으로 첨삭하고, 잘한 점을 먼저 칭찬한 뒤 고칠 점을 2~3가지 예시와 함께 제시한다. 한국어로 답한다.";
      const user = `학생 정보: ${JSON.stringify({ grade: ctx && ctx.grade, pct: ctx && ctx.pct, wrong: ctx && ctx.wrongCount })}\n학생 글:\n${text}`;
      try {
        if (provider === "gemini") {
          const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + encodeURIComponent(key);
          const r = await fetch(url, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ parts: [{ text: user }] }] })
          });
          if (!r.ok) return null;
          const j = await r.json();
          const cand = j && j.candidates && j.candidates[0];
          const part = cand && cand.content && cand.content.parts && cand.content.parts[0];
          return (part && part.text) || null;
        }
        const r = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
          body: JSON.stringify({ model: "gpt-4o-mini", messages: [{ role: "system", content: sys }, { role: "user", content: user }], max_tokens: 500 })
        });
        if (!r.ok) return null;
        const j = await r.json();
        const ch = j && j.choices && j.choices[0];
        return (ch && ch.message && ch.message.content) || null;
      } catch (e) { return null; }
    }
  };
})();
