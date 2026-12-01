/* ==========================================================
   삼둥올백 — 봇교사 (규칙 기반 스마트 튜터)  v2 · 2026-12-02
   · 로그인·API 키 없이 100% 동작합니다. 외부로 아무것도 보내지 않습니다.
   · 내 공부방(localStorage)의 실제 진도·오답·연속 학습일을 읽어 답합니다.
   · 2026-12-02 전면 수정:
     1) 과목·단원·개념 질문에는 개념·풀이법·예시로 답합니다.
        (예: "분수의 나눗셈 어떻게 공부해?" → 개념 설명, 논술 첨삭 아님)
     2) 인물·상식 질문은 상식 답변으로 (예: "가장 수학잘하는 한국인" → 진도 안내 아님)
     3) 논술·국어 첨삭은 (a) 첨삭·글쓰기를 명시적으로 요청했거나
        (b) 40자 이상의 '글'을 보냈고 물음표가 없는 경우에만 동작합니다.
   ========================================================== */
(function () {
  "use strict";

  const PRAISE = ["잘했어요!", "정말 좋아요!", "이 정도면 충분히 잘하고 있어요!", "끝까지 써 본 것만으로도 대단해요!"];

  const pick = (arr, seed) => arr[Math.abs(seed) % arr.length];
  function hash(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }
  const isHangul = (c) => c >= "가" && c <= "힣";

  /* ---------- 국어 첨삭 ---------- */
  const SPELL = [
    [/됬/g, "됬 → 돼", "'됐'은 '되었'의 줄임입니다. '되었'으로 바꿔 말이 되면 '됐'으로 씁니다."],
    [/됌/g, "됌 → 됨", "'됨'은 '되다'의 명사형입니다. '됌'이라는 표기는 없습니다."],
    [/안\s*되/g, "안 되 / 안 돼", "'안'은 부사, '되'는 동사입니다. '안 되다'로 띄어 쓰고, 뜻이 '되어'면 '안 돼'입니다."],
    [/않\s*되/g, "않 되 → 안 되", "'않-'은 '아니하-'의 줄임이라 '않 되다'로는 쓰지 않습니다."],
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
    [/(했|됐)읍니다/g, "~읍니다 → ~습니다", "'-(으)ㅂ니다'는 '습니다'로 적습니다."],
    [/(할|갈|올)려고/g, "~려고 → ~려고 확인", "'-(으)려고'가 맞습니다. '할려고'는 '하려고'로 씁니다."]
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

  const sentenceCount = (t) => t.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 1).length;

  function koreanReview(text) {
    const t = text.trim();
    const sentences = t.split(/(?<=[.!?])\s+/).filter(Boolean);
    const len = t.replace(/\s/g, "").length;
    const avg = sentences.length ? Math.round(len / sentences.length) : len;
    const out = [];

    out.push(`<b>${pick(PRAISE, hash(t))}</b> ${len}자, 문장 ${sentences.length}개짜리 글이네요. 한 문장이 평균 ${avg}자 정도예요.`);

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

    const spellHits = [];
    SPELL.forEach(([re, label, why]) => { if (re.test(t)) spellHits.push(`· ${label} — ${why}`); });
    const spaceHits = [];
    SPACING.forEach(([re, label, why]) => { if (re.test(t)) spaceHits.push(`· ${label} — ${why}`); });
    if (spellHits.length) out.push(`<b>맞춤법 · 표기 점검</b><br>${spellHits.slice(0, 4).join("<br>")}`);
    if (spaceHits.length) out.push(`<b>띄어쓰기 점검</b><br>${spaceHits.slice(0, 3).join("<br>")}`);
    if (!spellHits.length && !spaceHits.length) out.push("✅ 자주 틀리는 맞춤법·띄어쓰기 패턴은 찾지 못했어요. 아주 좋아요!");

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

    const capBad = sentences.filter((s) => /^[a-z]/.test(s));
    if (capBad.length) {
      notes.push(`· 문장 첫 글자는 대문자로 — <i>${capBad[0].slice(0, 22)}…</i>`);
      fixed = fixed.replace(/(^|[.!?]\s+)([a-z])/g, (m, p, c) => p + c.toUpperCase());
    }
    if (!/[.!?]$/.test(t)) { notes.push("· 문장 끝에 마침표(.)를 넣어 주세요."); fixed = fixed.replace(/\s*$/, "."); }
    if (/(^|\s)i(\s|'|$)/.test(t)) { notes.push("· 1인칭 대명사는 항상 대문자 <b>I</b> — 'i' → 'I'"); fixed = fixed.replace(/(^|\s)i(\s|'|$)/g, "$1I$2"); }
    if (/\b(i|you|we|they)\s+(is|was)\b/i.test(t)) { notes.push("· 주어와 be동사 일치 — I/you/we/they 뒤에는 am/are/were를 씁니다."); fixed = fixed.replace(/\b(i)\s+(is)\b/gi, "I am").replace(/\b(you|we|they)\s+(is)\b/gi, "$1 are"); }
    if (/\b(he|she|it)\s+(are|were)\b/i.test(t)) { notes.push("· 주어와 be동사 일치 — he/she/it 뒤에는 is/was를 씁니다."); fixed = fixed.replace(/\b(he|she|it)\s+(are)\b/gi, "$1 is").replace(/\b(he|she|it)\s+(were)\b/gi, "$1 was"); }
    const svm = t.match(/\b(he|she|it|my (?:brother|sister|friend|mom|dad|father|mother))\s+(go|like|play|have|do|want|need|love|study|watch|read|make|take|eat|run|help|work|live)\b/i);
    if (svm) {
      const subj = svm[1], verb = svm[2].toLowerCase();
      notes.push(`· 3인칭 단수 주어(${subj}) 뒤 동사에는 -s — <b>${verb} → ${V3[verb]}</b>`);
      fixed = fixed.replace(new RegExp(`\\b(${svm[1]})\\s+(${svm[2]})\\b`, "i"), (m, a, b) => `${a} ${V3[b.toLowerCase()] || b}`);
    }
    if (/\b(doesn't|does not)\s+(goes|likes|plays|has|does|wants|needs|loves|studies|watches|reads|makes|takes|eats)\b/i.test(t)) {
      notes.push("· doesn't 뒤 동사는 원형 — 'doesn't goes' ✗ → 'doesn't go'");
      fixed = fixed.replace(/\b(doesn't|does not)\s+(\w+)/gi, (m, a, b) => { const base = Object.keys(V3).find((k) => V3[k] === b.toLowerCase()); return `${a} ${base || b}`; });
    }
    if (/\bi\s+doesn't\b/i.test(t)) { notes.push("· I 뒤에는 don't를 씁니다."); fixed = fixed.replace(/\bi\s+doesn't\b/gi, "I don't"); }
    const anBad = t.match(/\ba\s+([aeiouAEIOU]\w+)/);
    if (anBad) { notes.push(`· 모음 소리 앞에는 <b>an</b> — 'a ${anBad[1]}' → 'an ${anBad[1]}'`); fixed = fixed.replace(/\ba\s+([aeiouAEIOU]\w+)/g, "an $1"); }
    const aBad = t.match(/\ban\s+([bcdfgjklmnpqrstvwxyz]\w+)/i);
    if (aBad) { notes.push(`· 자음 소리 앞에는 <b>a</b> — 'an ${aBad[1]}' → 'a ${aBad[1]}'`); fixed = fixed.replace(/\ban\s+([bcdfgjklmnpqrstvwxyz]\w+)/gi, "a $1"); }
    if (/yesterday|last (night|week|month|year)/i.test(t)) {
      const pastBad = /\b(i|you|he|she|we|they)\s+(go|have|do|make|take|come|see|eat|get|buy|run|like|play|study|watch|want|need|love|help|work|live)\b/i;
      const m = t.match(pastBad);
      if (m) {
        notes.push(`· 과거를 나타내는 말(yesterday·last ~)이 있으면 동사를 과거형으로 — <b>${m[2]} → ${VPAST[m[2].toLowerCase()]}</b>`);
        fixed = fixed.replace(pastBad, (mm, s, v) => `${s} ${VPAST[v.toLowerCase()] || v}`);
      }
    }
    if (/tomorrow|next (week|month|year)/i.test(t) && /\b(went|had|did|made|took|came|saw|ate|got|bought)\b/i.test(t)) {
      notes.push("· 앞으로의 일(tomorrow·next ~)에는 will + 동사원형 또는 be going to를 씁니다.");
    }
    if (/\b(go to|went to)\s+(school|bed|the)\b/i.test(t) === false && /\b(go to|went to)\s+[a-z]+/i.test(t)) {
      const m2 = t.match(/\b(go|went)\s+to\s+(?!the|school|bed|home)([a-z]+)/i);
      if (m2) notes.push(`· 장소 앞에는 보통 the를 붙입니다 — '<b>${m2[1]} to the ${m2[2]}</b>'처럼 확인해 보세요.`);
    }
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

  /* ---------- 개념·상식 사전 (과목·단원·개념 질문의 정답) ----------
     각 항목: [정규식, 제목, 본문(HTML)]
     · 위에서부터 먼저 맞는 것을 씁니다. 구체적인 개념을 일반 과목보다 위에 둡니다. */
  const KNOW = [
    /* ---- 수학 · 초등 ---- */
    [/분수.{0,6}나눗셈|나눗셈.{0,6}분수|분수÷|분수\s*나누/g, "분수의 나눗셈",
      `<b>핵심은 딱 하나예요. 나누기는 '곱하기 + 뒤집기'로 바꿉니다.</b><br>
      a/b ÷ c/d = a/b × d/c — <b>나누는 수(뒤에 있는 분수)만</b> 분자와 분모를 뒤집어 곱해요.<br><br>
      <b>왜 그렇게 되는지</b><br>
      1/2 ÷ 1/4은 "1/2 안에 1/4이 몇 번 들어가나?"라는 뜻이에요. 1/2 = 2/4이니 1/4이 2번 들어가죠. 그래서 답은 2입니다.<br><br>
      <b>예시</b><br>
      3/4 ÷ 2/5 = 3/4 × 5/2 = 15/8 = <b>1과 7/8</b><br><br>
      <b>자주 틀리는 곳</b><br>
      · 나누는 수만 뒤집어요. 앞의 분수는 그대로 둡니다.<br>
      · 대분수는 먼저 가분수로 바꿉니다 (1과 1/2 → 3/2).<br>
      · 나눗셈 기호를 곱셈으로 바꾸는 것을 잊지 않습니다.<br>
      · 마지막에 약분해서 기약분수로 정리합니다.<br><br>
      <b>공부 순서</b> 분수의 뜻 → 약분·통분 → 분수의 곱셈 → 분수의 나눗셈 → 문장제 문제.<br>
      앞 단계가 비어 있으면 나눗셈에서 계속 막혀요. 순서대로 한 단원씩 3문항 확인 퀴즈로 점검해 보세요.`,
      { label: "개념정리" }],
    [/분수.{0,4}곱셈|곱셈.{0,4}분수/g, "분수의 곱셈",
      `<b>분자끼리, 분모끼리 곱합니다.</b> a/b × c/d = (a×c)/(b×d)<br><br>
      <b>예시</b> 2/3 × 3/4 → 곱하기 전에 3과 3을 약분하면 2/1 × 1/4 = 2/4 = <b>1/2</b><br><br>
      <b>포인트</b><br>
      · 곱하기 전에 <b>대각선으로 약분</b>하면 계산이 훨씬 쉬워져요.<br>
      · 대분수는 가분수로 바꾼 뒤 곱합니다.<br>
      · "전체의 2/3"처럼 '~의'가 나오면 곱셈이에요. (사과 12개 중 2/3 = 12 × 2/3 = 8개)`,
      { label: "개념정리" }],
    [/약분|통분|최대공약수|최소공배수/g, "약분과 통분",
      `<b>약분</b>은 분자와 분모를 같은 수로 나누어 간단히 하는 것, <b>통분</b>은 분모를 같게 맞추는 것이에요.<br><br>
      · 약분: 분자와 분모의 <b>최대공약수</b>로 한 번에 나누면 가장 빠릅니다. 18/24 → 최대공약수 6 → 3/4<br>
      · 통분: 분모들의 <b>최소공배수</b>를 공통분모로 씁니다. 1/4과 1/6 → 최소공배수 12 → 3/12과 2/12<br><br>
      <b>왜 필요할까요?</b> 분모가 다르면 크기를 비교할 수 없고, 더하거나 뺄 수도 없어요. 통분은 '단위를 맞추는 일'입니다.<br><br>
      <b>연습 방법</b> 1부터 20까지의 수를 두 개 곱해 보며 최소공배수를 말해 보세요. 3일이면 눈에 익습니다.`,
      { label: "개념정리" }],
    [/소수.{0,6}(곱셈|나눗셈)|소수점/g, "소수의 곱셈과 나눗셈",
      `<b>소수점을 무시하고 자연수처럼 계산한 뒤, 소수점을 되돌립니다.</b><br><br>
      · 곱셈: 두 수의 소수 자리 수를 <b>더한 만큼</b> 소수점을 왼쪽으로 옮깁니다. 0.3 × 0.4 → 3×4=12 → 소수 두 자리 → <b>0.12</b><br>
      · 나눗셈: 나누는 수를 자연수로 만들어 주고, 나누어지는 수도 같은 만큼 소수점을 옮깁니다. 1.2 ÷ 0.3 → 12 ÷ 3 = <b>4</b><br><br>
      <b>확인법</b> 계산 뒤에 어림해 보세요. 0.3 × 0.4는 0.12보다 클 수 없어요. 어림과 답이 다르면 소수점을 다시 봅니다.`,
      { label: "개념정리" }],
    [/비와\s*비율|비율|백분율|비례식/g, "비와 비율",
      `<b>비</b>는 두 수를 '~에 대한'으로 비교한 것(3:4), <b>비율</b>은 그 값을 하나의 수로 나타낸 것(3/4 = 0.75), <b>백분율</b>은 비율에 100을 곱한 값(75%)이에요.<br><br>
      <b>예시</b> 우리 반 25명 중 10명이 안경을 써요. → 비 10:15, 비율 10/25 = 0.4, 백분율 <b>40%</b><br><br>
      <b>비례식</b> 3:4 = 9:x 에서는 <b>안쪽끼리 곱 = 바깥쪽끼리 곱</b>이에요. 4×9 = 3×x → x = 12.<br><br>
      <b>실생활</b> 할인율, 농도, 지도 축척, 요리 레시피가 모두 비율입니다. 마트에서 "30% 할인" 가격을 암산해 보면 가장 빠른 연습이 돼요.`,
      { label: "개념정리" }],
    [/방정식|등식|이항|x값|미지수/g, "방정식 푸는 법",
      `<b>방정식은 '저울'이에요. 양쪽에 같은 일을 하면 저울은 계속 평형입니다.</b><br><br>
      예) 2x + 3 = 11<br>
      1) 양쪽에서 3을 뺀다 → 2x = 8 (이항: +3을 -3으로 옮기기)<br>
      2) 양쪽을 2로 나눈다 → <b>x = 4</b><br><br>
      <b>검산</b> x=4를 넣어 2×4+3 = 11 ✅ — 검산 습관이 실수를 절반으로 줄입니다.<br><br>
      <b>순서</b> 괄호 풀기 → x가 있는 항은 왼쪽, 숫자는 오른쪽 → 정리 → 계수로 나누기.`,
      { label: "개념정리" }],
    [/함수|y\s*=\s*ax|그래프/g, "함수",
      `<b>함수는 'x 하나를 넣으면 y 하나가 정해지는 규칙'입니다.</b><br><br>
      예) y = 2x + 1 → x에 1을 넣으면 y는 3, x에 2를 넣으면 y는 5. x 하나에 y가 딱 하나씩 나오죠.<br><br>
      <b>표 → 식 → 그래프</b> 순서로 익히면 쉬워요. 표를 만들어 x, y 짝을 세 개 적고, 그 점을 좌표평면에 찍으면 그래프가 보입니다.<br><br>
      <b>주의</b> "x 하나에 y가 두 개"면 함수가 아니에요. 예를 들어 x² + y² = 4는 원이라 함수가 아닙니다.`,
      { label: "개념정리" }],
    [/넓이|삼각형.{0,4}공식|원의\s*넓이|사다리꼴|둘레/g, "도형의 넓이 공식",
      `<b>넓이 공식은 '왜 그런지'와 함께 외우면 안 잊혀요.</b><br><br>
      · 직사각형: 가로 × 세로<br>
      · 평행사변형: 밑변 × 높이<br>
      · 삼각형: 밑변 × 높이 ÷ 2 (같은 밑변·높이의 평행사변형의 절반)<br>
      · 사다리꼴: (윗변 + 아랫변) × 높이 ÷ 2<br>
      · 원의 넓이: 반지름 × 반지름 × 3.14 (πr²), 원의 둘레: 지름 × 3.14<br><br>
      <b>주의</b> 삼각형의 '높이'는 꼭짓점에서 밑변에 <b>수직</b>으로 내린 길이예요. 빗변의 길이와 헷갈리지 마세요.`,
      { label: "개념정리" }],
    [/약수|배수|소인수|공약수/g, "약수와 배수",
      `<b>약수</b>는 나누어떨어지게 하는 수, <b>배수</b>는 그 수를 1배, 2배, 3배… 한 수예요.<br><br>
      예) 12의 약수: 1, 2, 3, 4, 6, 12 / 4의 배수: 4, 8, 12, 16…<br><br>
      <b>빠르게 찾는 법</b> 1×12, 2×6, 3×4처럼 <b>짝</b>으로 찾으면 빠뜨리지 않아요. 제곱수가 나오면 가운데에서 멈춥니다.<br><br>
      <b>최대공약수·최소공배수</b>는 소인수분해로 구하면 정확해요. 12 = 2²×3, 18 = 2×3² → 최대공약수 2×3 = 6, 최소공배수 2²×3² = 36.`,
      { label: "개념정리" }],
    /* ---- 영어 ---- */
    [/8품사|팔품사|품사/g, "영어 8품사",
      `<b>영어 단어는 하는 일에 따라 8가지로 나뉩니다.</b><br><br>
      · 명사: 이름 (book, school, water)<br>
      · 대명사: 명사 대신 (I, you, he, this)<br>
      · 동사: 움직임·상태 (go, eat, is)<br>
      · 형용사: 명사를 꾸밈 (happy, big)<br>
      · 부사: 동사·형용사·부사를 꾸밈 (very, quickly)<br>
      · 전치사: 앞에 놓여 관계를 만듦 (in, on, at)<br>
      · 접속사: 말을 이어 줌 (and, but, because)<br>
      · 감탄사: 느낌 (wow, oh)<br><br>
      <b>외우는 요령</b> 8개를 한 호흡에 "명대동형부전접감"으로 외우고, 문장을 하나 골라 단어마다 품사를 적어 보세요. 한 문장이면 충분합니다.`,
      { label: "개념정리" }],
    [/5형식|오형식|1형식|문장\s*형식/g, "영어 5형식",
      `<b>문장은 동사가 무엇을 필요로 하는지에 따라 5형식으로 나뉩니다.</b><br><br>
      · 1형식 S + V: Birds fly.<br>
      · 2형식 S + V + C: She is happy. (be, become, look 같은 동사)<br>
      · 3형식 S + V + O: I like apples.<br>
      · 4형식 S + V + O + O: He gave me a book. (사람 + 물건)<br>
      · 5형식 S + V + O + C: They made him happy. (목적어를 설명하는 말이 붙음)<br><br>
      <b>구별법</b> 동사 뒤에 "누구를?"이면 목적어, "어떻게?" 설명이면 보어예요. 4형식은 목적어가 두 개라 '사람 먼저'가 답입니다.`,
      { label: "개념정리" }],
    [/be동사|일반동사|am,?\s*are,?\s*is/g, "be동사와 일반동사",
      `<b>be동사</b>는 '~이다, ~에 있다'(am, is, are / was, were), <b>일반동사</b>는 '~하다'(go, eat, like)예요.<br><br>
      · 긍정: I <b>am</b> a student. / I <b>like</b> music.<br>
      · 부정: I <b>am not</b> a teacher. / I <b>don't like</b> coffee.<br>
      · 의문: <b>Are</b> you happy? / <b>Do</b> you like coffee?<br><br>
      <b>가장 흔한 실수</b> "I am like music"처럼 be동사와 일반동사를 같이 쓰는 것. 한 문장에 동사는 하나만 씁니다.`,
      { label: "개념정리" }],
    [/시제|현재완료|과거형|현재진행/g, "영어 시제",
      `<b>시제는 '언제'를 동사 모양으로 보여 주는 장치예요.</b><br><br>
      · 현재: I study English. (습관·사실)<br>
      · 현재진행: I am studying now. (be + -ing, 지금)<br>
      · 과거: I studied yesterday. (끝난 일)<br>
      · 미래: I will study tomorrow. / I am going to study.<br>
      · 현재완료: I have studied English for 3 years. (과거에 시작해 지금까지)<br><br>
      <b>요령</b> 문장마다 '언제'를 나타내는 말(yesterday, now, tomorrow, for 3 years)을 먼저 찾고 시제를 고르세요.`,
      { label: "개념정리" }],
    [/관사|a와\s*the|a\/an|정관사|부정관사/g, "관사 a / an / the",
      `<b>a·an</b>은 '여러 개 중 하나'(처음 말할 때), <b>the</b>는 '그것'(이미 알거나 정해진 것)이에요.<br><br>
      · a book (아무 책 하나) → the book (아까 그 책)<br>
      · 모음 <b>소리</b> 앞에는 an: an apple, an hour, an honest boy (h가 소리 나지 않으니 an)<br>
      · 자음 소리 앞에는 a: a university (u가 '유'로 시작)<br><br>
      <b>주의</b> 셀 수 없는 명사(water, milk, information)에는 a/an을 쓰지 않아요.`,
      { label: "개념정리" }],
    [/관계대명사|who,?\s*which,?\s*that/g, "관계대명사",
      `<b>관계대명사는 두 문장을 하나로 이어 주는 다리예요.</b><br><br>
      I have a friend. + He lives in Seoul. → I have a friend <b>who</b> lives in Seoul.<br><br>
      · who: 사람 / which: 사물·동물 / that: 사람·사물 모두 / whose: 소유<br>
      · 관계대명사 뒤는 '불완전한 문장'이 옵니다. (주어나 목적어가 빠져 있음)<br><br>
      <b>연습</b> 짧은 두 문장을 골라 who로 이어 보세요. 다섯 번만 해 보면 감이 옵니다.`,
      { label: "개념정리" }],
    [/to부정사|동명사|ing\s*쓰|부정사/g, "to부정사와 동명사",
      `<b>동사 뒤에 '~하는 것'이 올 때 to + 동사원형 또는 -ing가 옵니다.</b><br><br>
      · want, hope, decide, plan → <b>to부정사</b>: I want to go.<br>
      · enjoy, finish, mind, stop → <b>동명사</b>: I enjoy reading.<br>
      · like, love, start, begin → 둘 다 가능<br><br>
      <b>의미 차이</b> stop to rest(쉬려고 멈추다) / stop resting(쉬는 것을 멈추다)처럼 뜻이 달라지는 동사도 있어요.`,
      { label: "개념정리" }],
    /* ---- 과학 ---- */
    [/광합성|엽록체|산소.{0,4}만들/g, "광합성",
      `<b>식물이 빛에너지로 양분을 만드는 과정이에요.</b><br><br>
      물 + 이산화탄소 → (빛, 엽록체) → 포도당 + 산소<br><br>
      · 장소: 잎의 <b>엽록체</b> (초록색 색소인 엽록소가 빛을 받아요)<br>
      · 재료: 뿌리에서 올라온 물, 기공으로 들어온 이산화탄소<br>
      · 결과: 포도당(양분)은 저장·성장에 쓰이고, 산소는 밖으로 나옵니다<br><br>
      <b>확인 실험</b> 빛을 받은 잎에 아이오딘-아이오딘화칼륨 용액을 떨어뜨리면 청람색으로 변해요. 녹말이 만들어졌다는 증거입니다.<br>
      그래서 광합성은 낮에 활발하고, 밤에는 호흡만 합니다.`,
      { label: "개념정리" }],
    [/소화|아밀레이스|위산|소장/g, "소화 과정",
      `<b>소화는 큰 영양소를 몸이 흡수할 수 있게 잘게 나누는 일이에요.</b><br><br>
      1) 입: 이로 씹고, 침의 <b>아밀레이스</b>가 녹말을 당으로 나눕니다.<br>
      2) 식도: 근육 운동으로 위로 보냅니다.<br>
      3) 위: 위산과 펩신이 단백질을 나눕니다.<br>
      4) 소장: 담즙(지방)과 이자액이 마무리하고, <b>영양소를 흡수</b>합니다.<br>
      5) 대장: 물을 흡수하고 남은 것을 대변으로 내보냅니다.<br><br>
      <b>기억법</b> "입-위-소장"에서 흡수가 일어나는 곳은 소장이라는 것만 확실히 하세요.`,
      { label: "개념정리" }],
    [/전기|직렬|병렬|전구/g, "전기 회로 — 직렬과 병렬",
      `<b>직렬</b>은 전구를 한 줄로 이은 것, <b>병렬</b>은 갈래로 나란히 이은 것이에요.<br><br>
      · 직렬: 전구 하나가 끊기면 모두 꺼지고, 전구가 많을수록 어두워집니다.<br>
      · 병렬: 하나가 끊겨도 나머지는 켜지고, 각 전구가 밝게 빛납니다.<br><br>
      <b>왜</b> 직렬은 전류가 지나갈 길이 하나라 흐르기 어려워지고(저항 커짐), 병렬은 길이 여러 개라 각자 전류를 받아요.<br><br>
      집의 전등이 병렬로 연결된 이유가 바로 이것입니다.`,
      { label: "개념정리" }],
    [/용해|용액|용질|용매/g, "용해와 용액",
      `<b>용해</b>는 물질이 액체에 골고루 섞이는 것, 그 결과가 <b>용액</b>이에요. 녹는 물질이 용질, 녹이는 액체가 용매입니다.<br><br>
      · 소금 + 물 → 소금물 (용질 소금, 용매 물)<br>
      · 온도가 높을수록, 잘게 부술수록, 젓을수록 빨리 녹아요.<br>
      · 일정량의 물에 녹는 양에는 한계가 있고, 그 이상은 가라앉습니다(포화 용액).<br><br>
      <b>확인</b> 소금물을 말리면 소금이 다시 남아요. 녹아도 없어지는 게 아니라는 증거입니다.`,
      { label: "개념정리" }],
    [/물질의\s*상태|고체|액체|기체|증발/g, "물질의 세 가지 상태",
      `<b>같은 물질도 온도에 따라 고체·액체·기체로 모습을 바꿉니다.</b><br><br>
      · 고체(얼음): 분자가 규칙적으로 빽빽하게 모여 있음<br>
      · 액체(물): 분자가 붙어 있지만 서로 미끄러짐<br>
      · 기체(수증기): 분자가 멀리 흩어져 자유롭게 움직임<br><br>
      얼음이 녹는 것은 <b>상태 변화</b>이고, 물질 자체가 바뀐 것은 아니에요. 그래서 물을 얼렸다 녹여도 다시 물입니다.`,
      { label: "개념정리" }],
    /* ---- 역사 ---- */
    [/삼국|고구려|백제|신라|발해|통일신라/g, "삼국시대와 통일신라",
      `<b>세 나라가 자리 잡은 때와 흐름을 먼저 잡으세요.</b><br><br>
      · 고구려 기원전 37년(주몽), 백제 기원전 18년(온조), 신라 기원전 57년(박혁거세)<br>
      · 고구려는 광개토대왕·장수왕 때 만주와 한강 유역까지 넓혔어요.<br>
      · 백제는 근초고왕 때 전성기, 무령왕·성왕 때 다시 힘을 냈어요.<br>
      · 신라는 진흥왕 때 한강 유역을 차지하고, 676년 삼국을 통일했어요.<br>
      · 발해는 698년 대조영이 세웠고, '해동성국'이라 불렸습니다.<br><br>
      <b>외우는 법</b> 연표보다 '누가 어디까지 넓혔나'를 지도로 그려 보세요. 지도 한 장이 연표 열 줄보다 오래 남습니다.`,
      { label: "개념정리" }],
    [/고려|왕건|팔만대장경|직지|청자/g, "고려 시대",
      `<b>고려는 918년 왕건이 세웠고, 1392년 조선이 들어서며 끝납니다.</b><br><br>
      · 광종: 노비안검법, 과거제 시행으로 왕권을 강화했어요.<br>
      · 문화: 고려청자(상감 기법), 팔만대장경(몽골 침입 때), 직지심체요절(현존 최고 금속활자본), 한지<br>
      · 사상: 불교를 나라의 중심 사상으로 삼았어요.<br><br>
      <b>헷갈리는 것</b> 팔만대장경은 팔만사천 법문을 담았다는 뜻이고, 목판이에요. 직지는 금속활자로 찍은 책입니다.`,
      { label: "개념정리" }],
    [/조선|세종|훈민정음|임진왜란|이순신|한글날/g, "조선과 세종대왕",
      `<b>조선은 1392년 이성계가 세웠어요.</b><br><br>
      · 세종대왕: 1443년 훈민정음 창제, 1446년 반포. 측우기·앙부일구·자격루 같은 과학 기구도 이때 만들어졌어요.<br>
      · 임진왜란(1592~1598): 이순신 장군의 한산도 대첩·명량 해전이 큰 힘이 되었습니다.<br>
      · 조선 후기에는 실학(정약용)과 서민 문화가 자랐어요.<br><br>
      <b>문제 풀이 요령</b> '훈민정음 창제(1443)'와 '반포(1446)'를 구별하는 문제가 자주 나옵니다.`,
      { label: "개념정리" }],
    [/일제강점기|3·1|삼일운동|광복|독립/g, "일제강점기와 광복",
      `<b>1910년 국권을 빼앗긴 뒤 1945년 8월 15일 광복까지가 일제강점기입니다.</b><br><br>
      · 1919년 3·1 운동: 전국에 만세 시위가 일어나고, 임시정부가 세워지는 계기가 되었어요.<br>
      · 이후 독립군의 무장 투쟁과 문화·교육 운동이 이어졌습니다.<br>
      · 1945년 8월 15일 광복, 그해 8월 15일을 지금도 광복절로 기념합니다.<br><br>
      <b>기억법</b> 1910(빼앗김) → 1919(3·1운동) → 1945(광복). 세 숫자만 순서로 잡아 두세요.`,
      { label: "개념정리" }],
    /* ---- 인물·상식 ---- */
    [/가장\s*수학|수학\s*천재|수학자|필즈상|허준이/g, "수학을 가장 잘하는 사람 — 필즈상과 허준이",
      `<b>수학에서 가장 권위 있는 상은 4년마다 주는 '필즈상'입니다.</b><br><br>
      · 2022년 필즈상을 받은 <b>허준이(June Huh)</b> 교수는 한국에서 초·중학교 시절을 보낸 뒤 미국으로 건너간 <b>한국계 미국인</b> 수학자입니다.<br>
      · 전공은 조합론으로, 수학에서 오래 풀리지 않던 문제를 새로운 방식으로 해결해 상을 받았어요.<br>
      · 한국계로는 첫 필즈상 수상자입니다.<br><br>
      <b>덧붙여</b> '가장 잘한다'는 사람마다 기준이 달라요. 시험 점수, 새로운 정리를 만든 업적, 후학을 키운 공로가 모두 다릅니다. 수학자 김민형, 황준묵, 오용근 같은 분들도 세계적으로 이름이 알려져 있습니다.<br><br>
      궁금하면 <b>인물·상식</b>으로 계속 물어보세요. 어려운 이름도 쉽게 풀어 드릴게요.`,
      { label: "개념정리" }],
    [/독도|세계\s*기록|올림픽/g, "알아 두면 좋은 상식",
      `<b>질문을 조금만 더 구체적으로 주시면 정확히 답할 수 있어요.</b><br><br>
      예를 들어 이렇게 물어봐 주세요.<br>
      · "허준이 교수는 어떤 상을 받았어?"<br>
      · "세종대왕이 만든 것이 뭐야?"<br>
      · "임진왜란 때 이순신이 한 일은?"<br><br>
      제가 자신 있게 답할 수 있는 분야는 <b>수학·영어·국어·과학·역사·한자</b>예요.`,
      { label: "개념정리" }],
    /* ---- 국어·한자 ---- */
    [/사자성어|고사성어/g, "사자성어 쉽게 익히기",
      `<b>사자성어는 네 글자 안에 이야기가 담긴 표현이에요.</b><br><br>
      · 새옹지마(塞翁之馬): 인생의 좋고 나쁨은 미리 알 수 없다는 뜻. 화가 복이 되고 복이 화가 된다는 이야기에서 나왔어요.<br>
      · 오십보백보(五十步百步): 조금 낫다고 크게 다르지 않다는 뜻.<br>
      · 일석이조(一石二鳥): 돌 하나로 새 두 마리를 잡는다 → 한 번에 두 가지 이득.<br>
      · 전화위복(轉禍爲福): 화가 바뀌어 복이 됨.<br><br>
      <b>외우는 법</b> 뜻만 외우지 말고 그 이야기를 한 줄로 말해 보세요. 열 개만 그렇게 해도 시험에서 바로 기억납니다.`,
      { label: "한자" }],
    [/부수|한자.{0,6}(시작|공부|외우)|급수/g, "한자 공부 순서",
      `<b>한자는 '부수 → 뜻 + 음 → 단어' 순서로 익히면 훨씬 빨라요.</b><br><br>
      1) <b>부수</b>를 먼저 봅니다. 氵(물 수)가 붙으면 물과 관련된 글자(江, 海, 洗), 木(나무 목)이 붙으면 나무와 관련된 글자(林, 校, 植)예요.<br>
      2) 글자를 볼 때 <b>뜻과 음을 함께</b> 소리 냅니다. 學(배울 학), 校(학교 교) → 학교(學校).<br>
      3) 그 글자가 들어간 <b>단어</b>를 하나씩 붙입니다. 學生, 數學, 自信.<br><br>
      <b>하루 3자 · 3일 복습</b>이 가장 효과적이에요. 오늘 배운 글자를 3일 뒤, 7일 뒤에 다시 보세요.<br>
      급수는 8급부터 차근차근 올라가면 되고, 급수보다 '부수를 읽는 힘'이 오래갑니다.`,
      { label: "한자" }],
    [/독서록|독후감|논술|글쓰기\s*순서|서론/g, "독서록·논술 쓰는 순서",
      `<b>논술은 '주장 → 근거 → 사례 → 정리' 네 칸으로 쓰면 됩니다.</b><br><br>
      1) <b>주장</b>: "나는 ~라고 생각한다." (한 문장)<br>
      2) <b>근거</b>: "왜냐하면 ~기 때문이다." (책 속 장면·인물의 말)<br>
      3) <b>사례</b>: "예를 들어 내가 ~했을 때…" (내 경험)<br>
      4) <b>정리</b>: "따라서 나는 ~해야 한다고 생각한다."<br><br>
      <b>초등 독후감이라면</b> ①줄거리 3문장 ②가장 기억나는 장면 ③내 생각 순서로 쓰면 충분해요.<br><br>
      다 쓴 글은 저에게 그대로 붙여 넣어 주세요. 구조·맞춤법·띄어쓰기를 한 번에 봐 드려요.`,
      { label: "독서논술" }],
    /* ---- 공부법 ---- */
    [/오답\s*노트|틀린\s*문제|복습/g, "오답 노트 만드는 법",
      `<b>오답 노트는 '틀린 문제'가 아니라 '틀린 이유'를 모으는 곳이에요.</b><br><br>
      1) 문제를 그대로 베끼지 말고, <b>내가 쓴 답</b>과 <b>맞는 답</b>만 적어요.<br>
      2) 그 아래에 틀린 이유를 <b>한 줄</b>로 씁니다. (예: "분모를 통분하지 않았다", "단위를 안 바꿨다")<br>
      3) 3일 뒤, 7일 뒤에 다시 풀어요. 두 번 맞히면 지웁니다.<br><br>
      <b>이 앱에서</b> 틀린 문제는 자동으로 <b>내 공부방 → 오답 노트</b>에 쌓여요. '다시 풀기'로 하나씩 지워 보세요.`,
      { label: "개념정리" }],
    [/암기|외우|기억|집중/g, "잊지 않게 외우는 법",
      `<b>외운 것은 반드시 잊혀요. 그래서 '언제 다시 볼지'가 핵심입니다.</b><br><br>
      · 배운 날 → <b>1일 뒤</b> → <b>3일 뒤</b> → <b>7일 뒤</b>에 다시 보세요. (간격 반복)<br>
      · 소리 내어 읽고, <b>책을 덮고 말로 설명</b>해 보세요. 설명이 막히는 곳이 진짜 모르는 곳입니다.<br>
      · 한 번에 40분보다 <b>10분씩 네 번</b>이 오래 남아요.<br><br>
      <b>오늘 해 볼 것</b> 오늘 배운 것 하나를 엄마·아빠에게 1분 동안 설명해 보세요.`,
      { label: "개념정리" }],
    [/시험\s*(대비|준비|공부)|중간고사|기말고사|내신/g, "시험 대비 순서",
      `<b>시험 준비는 '범위 → 기본 → 오답 → 실전' 네 단계예요.</b><br><br>
      1) 범위를 단원 목록으로 적고, 각 단원의 <b>핵심 한 줄</b>을 뽑습니다.<br>
      2) 교과서·요점정리로 기본 개념을 확인해요. (여기서 80%가 결정됩니다)<br>
      3) 틀린 문제만 다시 풉니다. 같은 유형이 두 번 틀리면 그 단원은 '개념 보충'으로 돌아가요.<br>
      4) 시험 3일 전에는 <b>시간을 재고</b> 실전처럼 풀어 봅니다.<br><br>
      <b>주의</b> 문제집을 많이 푸는 것보다 <b>틀린 것을 지우는 것</b>이 점수를 올립니다.`,
      { label: "문제집" }]
  ];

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
        `오늘 바로 시작할 단원: <b>${recomm ? recomm.name : "추천 단원"}</b>`,
        `궁금한 개념이 있으면 이름을 그대로 말해 주세요. (예: "분수의 나눗셈", "약분과 통분", "원의 넓이")`
      ].join("<br><br>");
    }
    if (kind === "english") {
      return [
        `<b>영어는 '어디부터'가 제일 어렵죠. 순서는 딱 세 단계예요.</b>`,
        `1) <b>레벨테스트</b>(15문항·약 7분)로 지금 위치 확인 → 2) 약한 영역 하나만 보완 → 3) 매일 짧게 반복`,
        st.lastTest ? `최근 결과는 <b>${st.lastTest.score}점</b>(${st.lastTest.at})이에요.` : `아직 레벨테스트 기록이 없어요. 7분이면 끝나니 먼저 해 보세요.`,
        `파닉스가 약하면 <b>EBS English 펀리딩</b>, 문장이 약하면 <b>초등 영문법 한 장</b>, 독해가 약하면 <b>영어 도서관</b>에서 수준별 책을 고르세요.`,
        `문법 개념이 궁금하면 "8품사", "5형식", "be동사와 일반동사", "시제"처럼 물어보세요. 바로 설명해 드려요.`,
        `영어 문장을 하나 써서 저에게 붙여 넣으면 <b>문법 첨삭</b>을 해 드려요. (예: "i go to school yesterday")`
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
    // 기본 메뉴 (hello)
    return [
      `<b>안녕하세요, 봇교사예요. 무엇을 도와드릴까요?</b>`,
      `· <b>개념 질문</b> — "분수의 나눗셈 어떻게 공부해?", "8품사 알려줘", "삼국시대 순서"`,
      `· <b>상식·인물</b> — "세종대왕이 만든 것", "가장 수학 잘하는 한국인"`,
      `· <b>학습 상담</b> — "수학이 어려워요", "영어 어디부터 할까요?"`,
      `· <b>첨삭</b> — 국어 글·영어 문장을 그대로 붙여 넣어 주세요.`,
      `· <b>진도 코칭</b> — "내 진도 어때?", "오답 몇 개야?"`,
      pct ? `지금 전체 진도는 <b>${pct}%</b>, 오답은 <b>${wrongN}건</b>이에요.` : `먼저 레벨테스트나 단원 하나를 완료하면 진도 코칭이 더 정확해져요.`
    ].join("<br><br>");
  }

  /* ---------- 입력 라우팅 ---------- */
  const WRITE_CUE = /(첨삭|고쳐\s*줘|고쳐줘|맞춤법|띄어쓰기|글자\s*수|몇\s*자|논술\s*(써|첨삭|봐)|독후감\s*(써|봐|첨삭)|일기\s*(써|봐)|작문|감상문|문장\s*검사|내가\s*쓴\s*글|이\s*글\s*어때|글\s*어때)/;

  // 질문처럼 생겼는가 (물음표·의문사·청유)
  function looksQuestion(t) {
    if (/[?？]\s*$/.test(t)) return true;
    if (/(어떻게|어떤|무엇|뭐야|뭔가요|뭐예요|왜|언제|어디|누구|몇|알려\s*줘|가르쳐|설명해|정리해|차이|뜻|의미|공부법|공부해|배우|배워|어려워|쉽게|인가요|일까요|까요|나요)\s*[?.!]?\s*$/.test(t)) return true;
    if (looksQuestionSoft(t)) return true;
    return false;
  }
  function looksQuestionSoft(t) {
    return /(어떻게|뭐야|무엇|왜|알려\s*줘|설명해|정리해|공부해|어려워)/.test(t) && t.replace(/\s/g, "").length <= 40;
  }

  function koreanLen(t) { let n = 0; for (const c of t) if (isHangul(c)) n++; return n; }
  function latinLen(t) { return (t.match(/[A-Za-z]/g) || []).length; }

  /* ---------- 공개 API ---------- */
  window.TUTOR = {
    review(text, ctx) {
      const t = String(text || "").trim();
      if (!t) return { kind: "hello", html: consult("hello", ctx) };

      const ko = koreanLen(t);
      const en = latinLen(t);

      /* 1) 영어 문장 첨삭 — 한글이 거의 없고 영어가 주인 경우 */
      if (en >= 6 && ko <= 2) return { kind: "english", html: englishReview(t) };

      /* 2) 명시적 글쓰기·첨삭 요청 */
      if (WRITE_CUE.test(t)) return { kind: "korean", html: koreanReview(t) };

      /* 3) 40자 이상의 '글' — 질문이 아닐 때만 첨삭 */
      const isQuestion = looksQuestion(t);
      if (!isQuestion && ko >= 40 && sentenceCount(t) >= 2) return { kind: "korean", html: koreanReview(t) };

      /* 4) 개념·상식 사전 — 과목 질문은 여기서 정확히 답한다 */
      for (let i = 0; i < KNOW.length; i++) {
        if (KNOW[i][0].test(t)) {
          const [, title, body, opt] = KNOW[i];
          return { kind: "concept", title, html: `<b>${title}</b><br><br>${body}${opt && opt.label ? `<br><br><b>블로그에 더 자세히</b> → 삼둥올백 블로그의 <b>${opt.label}</b> 카테고리에 같은 내용을 글로 정리해 두었어요.` : ""}` };
        }
      }

      /* 5) 진도·상담·응원 */
      const it = intentOf(t);
      if (it !== "hello") return { kind: it, html: consult(it, ctx) };

      /* 6) 과목 이름만 있는 애매한 질문 → 그 과목 공부법 */
      if (/(수학|연산|도형)/.test(t)) return { kind: "math", html: consult("math", ctx) };
      if (/(영어|파닉스|리스닝)/.test(t)) return { kind: "english", html: consult("english", ctx) };

      /* 7) 모르는 질문 — 엉뚱한 답 대신 솔직하게 */
      if (isQuestion) {
        return {
          kind: "unknown",
          html: [
            `<b>이 질문은 제가 아직 정확히 모르는 내용이에요. 아는 척해서 엉뚱한 답을 드리지는 않겠습니다.</b>`,
            `제가 자신 있게 답할 수 있는 것은 이래요.<br>· 수학: 분수의 나눗셈·약분과 통분·비와 비율·방정식·도형의 넓이<br>· 영어: 8품사·5형식·be동사·시제·관사·관계대명사<br>· 과학: 광합성·소화·전기 회로·용해·물질의 상태<br>· 역사: 삼국시대·고려·조선·일제강점기<br>· 그 밖에 한자·사자성어·독서록 쓰기·오답 노트`,
            `질문을 조금만 바꿔 주시면 바로 답할게요. 예: "삼국시대 순서 알려줘", "광합성이 뭐야?"`
          ].join("<br><br>")
        };
      }

      return { kind: "hello", html: consult("hello", ctx) };
    },
    greeting(ctx) { return consult("hello", ctx); },
    suggest(ctx) {
      const st = ctx || {};
      const chips = ["분수의 나눗셈 어떻게 공부해?", "영문법 8품사 정리해 줘", "내 진도 어때?", "오늘 뭐 하지?", "삼국시대 순서 알려줘"];
      if (st.recommend && st.recommend.name) chips.unshift(st.recommend.name + " 어떻게 공부해?");
      const seen = {};
      return chips.filter((c) => (seen[c] ? false : (seen[c] = 1))).slice(0, 6);
    },
    /* 2026-12-01 · 외부 AI 전송 제거 — 개인정보처리방침·데이터 보안 신고와 100% 일치시키기 위해
       OpenAI·Gemini 등 외부 API 로 글을 보내지 않습니다. 아래 함수는 호출되어도 아무것도 보내지 않습니다. */
    async deep() { return null; }
  };

  /* ---------- 입력 분류(내부) ---------- */
  function intentOf(t) {
    if (/(계획|루틴|시간표|몇 분|하루에|스케줄|오늘\s*뭐|뭐부터|무엇부터)/.test(t)) return "routine";
    if (/(내\s*진도|우리\s*아이\s*진도|진도\s*(어때|얼마|확인)|오답\s*(몇|개수|얼마)|통계|현황|리포트|기록\s*보여)/.test(t)) return "progress";
    if (/(힘들|지친|포기|슬퍼|화나|불안|걱정|응원|칭찬|잘하고\s*있)/.test(t)) return "encourage";
    if (/(수학).{0,8}(어려|싫|못|힘들)/.test(t)) return "math";
    if (/(영어).{0,8}(어려|싫|못|힘들|어디부터|어떻게\s*시작)/.test(t)) return "english";
    if (/(어떻게\s*공부|공부법|어떻게\s*하면|시작해야)/.test(t)) return "routine";
    if (/(안녕|반가|누구|뭐\s*할|무엇을\s*도|도와\s*줘|도와줄)/.test(t)) return "hello";
    return "hello";
  }
})();
