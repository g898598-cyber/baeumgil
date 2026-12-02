/* 봇교사 라우팅 자동 점검 (node tests/tutor-routing.cjs) */
const fs = require("fs");
const path = require("path");
const src = fs.readFileSync(path.join(__dirname, "..", "assets", "js", "tutor.js"), "utf8");
const g = { window: {} };
new Function("window", src)(g.window);
const T = g.window.TUTOR;

const ctx = {
  name: "첫째", grade: "초6", pct: 41, done: 12, total: 29, wrongCount: 3, streak: 4,
  weak: [{ name: "분수의 나눗셈", subject: "수학", count: 2 }],
  subjects: [{ name: "수학", done: 5, total: 12 }, { name: "국어", done: 4, total: 9 }],
  recommend: { name: "소수의 나눗셈", subject: "수학" },
  lastTest: { score: 12, at: "2026-12-01" }
};

const cases = [
  // 추천 질문 3종
  ["분수의 나눗셈 어떻게 공부해?", "concept", ["분수의 나눗셈", "뒤집"]],
  ["영문법 8품사 정리해 줘", "concept", ["8품사", "명사"]],
  ["내 진도 어때?", "progress", ["진도", "41%"]],
  // 자유 질문 12종
  ["가장 수학잘하는 한국인", "concept", ["필즈상", "허준이"]],
  ["삼국시대 순서 알려줘", "concept", ["고구려", "백제", "신라"]],
  ["광합성이 뭐야?", "concept", ["엽록체", "이산화탄소"]],
  ["be동사랑 일반동사 차이", "concept", ["be동사", "일반동사"]],
  ["고려 시대 문화재 알려줘", "concept", ["청자", "팔만대장경"]],
  ["영어 어디부터 할까요?", "english", ["레벨테스트"]],
  ["수학이 너무 어려워요", "math", ["개념 1개"]],
  ["오늘 뭐 하지?", "routine", ["40분"]],
  ["힘들어요", "encourage", ["연속"]],
  ["오답 노트 어떻게 만들어?", "concept", ["틀린 이유"]],
  ["5형식이 뭐야?", "concept", ["S + V + C"]],
  ["약분과 통분 차이가 뭐예요?", "concept", ["최대공약수", "최소공배수"]],
  ["조선을 세운 사람은?", "concept", ["이성계"]],
  ["시험 대비 어떻게 해?", "concept", ["범위"]],
  ["사자성어 하나 알려줘", "concept", ["새옹지마"]],
  ["한자 공부 어떻게 시작해?", "concept", ["부수"]],
  ["i go to school yesterday", "english", ["과거형", "went"]],
  // 첨삭 (명시 요청)
  ["이 글 첨삭해 줘: 나는 독서를 좋아한다. 왜냐하면 책을 읽으면 재미있기 때문이다.", "korean", ["주장-근거-사례"]],
  // 첨삭 (40자 이상 글, 질문 아님)
  ["오늘 학교에서 친구와 싸웠다. 나는 먼저 사과하는 것이 좋다고 생각한다. 왜냐하면 친구와 오래 지내고 싶기 때문이다.", "korean", ["주장-근거-사례"]],
  // 모르는 질문은 솔직하게
  ["2026년 프로야구 우승팀은?", "unknown", ["모르는 내용"]]
];

let fail = 0;
for (const [q, wantKind, keywords] of cases) {
  const r = T.review(q, ctx);
  const html = String(r.html || "");
  const okKind = r.kind === wantKind;
  const okKw = (keywords || []).every((k) => html.includes(k));
  const sideways = /문장 \d+개짜리 글이네요/.test(html) && wantKind !== "korean";
  const ok = okKind && okKw && !sideways;
  if (!ok) fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${JSON.stringify(q)}  → kind=${r.kind}${okKind ? "" : ` (기대 ${wantKind})`}${okKw ? "" : ` [키워드 없음: ${keywords.filter((k) => !html.includes(k)).join(", ")}]`}${sideways ? " [첨삭 오분류!]" : ""}`);
}

// 추천 질문 칩 6개 확인
const chips = T.suggest(ctx);
console.log("\nchips:", chips.join(" | "));
const greet = T.greeting(ctx);
console.log("greeting has 진도:", /41%/.test(greet));

console.log(`\n${cases.length - fail}/${cases.length} 통과`);
process.exit(fail ? 1 : 0);
