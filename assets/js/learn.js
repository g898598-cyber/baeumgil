/* ==========================================================
   삼둥올백 — 한자 · 독서논술 · 도서관 (learn.js)
   ========================================================== */
(function () {
  const OL = window.OL;
  const esc = OL.esc, I = OL.ICONS;

  /* ---------------- 한자 ---------------- */
  const HJ = {
    "8급": [
      ["一", "한 일", "하나", "一時(한때)"], ["二", "두 이", "둘", "二等(이등)"], ["三", "석 삼", "셋", "三色(삼색)"],
      ["四", "넉 사", "넷", "四方(사방)"], ["五", "다섯 오", "다섯", "五月(오월)"], ["六", "여섯 육", "여섯", "六月(유월)"],
      ["七", "일곱 칠", "일곱", "七夕(칠석)"], ["八", "여덟 팔", "여덟", "八月(팔월)"], ["九", "아홉 구", "아홉", "九月(구월)"],
      ["十", "열 십", "열", "十中八九(십중팔구)"], ["日", "날 일", "날·해", "日記(일기)"], ["月", "달 월", "달", "月曜日(월요일)"],
      ["年", "해 년", "해", "年年(연년)"], ["大", "큰 대", "큰", "大小(대소)"], ["小", "작을 소", "작은", "小型(소형)"],
      ["中", "가운데 중", "가운데", "中心(중심)"], ["上", "위 상", "위", "上下(상하)"], ["下", "아래 하", "아래", "下水(하수)"],
      ["左", "왼 좌", "왼쪽", "左右(좌우)"], ["右", "오를 우", "오른쪽", "右側(우측)"], ["山", "뫼 산", "산", "登山(등산)"],
      ["川", "내 천", "내", "山川(산천)"], ["江", "강 강", "강", "江水(강수)"], ["木", "나무 목", "나무", "木曜日(목요일)"],
      ["火", "불 화", "불", "火曜日(화요일)"], ["水", "물 수", "물", "水曜日(수요일)"], ["土", "흙 토", "흙", "土曜日(토요일)"],
      ["人", "사람 인", "사람", "人口(인구)"], ["口", "입 구", "입", "出入口(출입구)"], ["目", "눈 목", "눈", "目錄(목록)"]
    ],
    "7급": [
      ["校", "학교 교", "학교", "學校(학교)"], ["學", "배울 학", "배우다", "學生(학생)"], ["生", "날 생", "나다·살다", "生活(생활)"],
      ["先", "먼저 선", "먼저", "先生(선생)"], ["兄", "형 형", "형", "兄弟(형제)"], ["弟", "아우 제", "아우", "弟子(제자)"],
      ["妹", "누이 매", "누이", "姊妹(자매)"], ["家", "집 가", "집", "家庭(가정)"], ["門", "문 문", "문", "門前(문전)"],
      ["車", "수레 차", "수레", "自動車(자동차)"], ["道", "길 도", "길", "道路(도로)"], ["東", "동녘 동", "동쪽", "東海(동해)"],
      ["西", "서녘 서", "서쪽", "西洋(서양)"], ["南", "남녘 남", "남쪽", "南門(남문)"], ["北", "북녘 북", "북쪽", "北極(북극)"],
      ["春", "봄 춘", "봄", "春分(춘분)"], ["夏", "여름 하", "여름", "夏節(하절)"], ["秋", "가을 추", "가을", "秋夕(추석)"],
      ["冬", "겨울 동", "겨울", "冬至(동지)"], ["白", "흰 백", "흰", "黑白(흑백)"], ["黑", "검을 흑", "검은", "黑色(흑색)"],
      ["靑", "푸를 청", "푸른", "靑少年(청소년)"], ["赤", "붉을 적", "붉은", "赤色(적색)"], ["出", "날 출", "나다", "出入(출입)"],
      ["入", "들 입", "들다", "入學(입학)"], ["力", "힘 력", "힘", "努力(노력)"], ["名", "이름 명", "이름", "名品(명품)"],
      ["手", "손 수", "손", "手足(수족)"], ["足", "발 족", "발", "不足(부족)"], ["心", "마음 심", "마음", "中心(중심)"]
    ],
    "6급": [
      ["時", "때 시", "때", "時間(시간)"], ["分", "나눌 분", "나누다", "三分(삼분)"], ["前", "앞 전", "앞", "午前(오전)"],
      ["後", "뒤 후", "뒤", "午後(오후)"], ["內", "안 내", "안", "室內(실내)"], ["外", "바깥 외", "바깥", "外國(외국)"],
      ["間", "사이 간", "사이", "時間(시간)"], ["世", "인간 세", "인간", "世界(세계)"], ["界", "지경 계", "지경", "世界(세계)"],
      ["國", "나라 국", "나라", "國家(국가)"], ["民", "백성 민", "백성", "國民(국민)"], ["自", "스스로 자", "스스로", "自身(자신)"],
      ["由", "말미암을 유", "~부터", "自由(자유)"], ["平", "평평할 평", "평평한", "平安(평안)"], ["和", "화할 화", "화하다", "平和(평화)"],
      ["幸", "다행 행", "다행", "幸福(행복)"], ["福", "복 복", "복", "祝福(축복)"], ["記", "기록할 기", "기록하다", "日記(일기)"],
      ["念", "생각 념", "생각", "記念(기념)"], ["感", "느낄 감", "느끼다", "感謝(감사)"], ["動", "움직일 동", "움직이다", "動物(동물)"],
      ["希", "바랄 희", "바라다", "希望(희망)"], ["望", "바랄 망", "바라다", "希望(희망)"], ["努", "힘쓸 노", "힘쓰다", "努力(노력)"],
      ["成", "이룰 성", "이루다", "成功(성공)"], ["功", "공 공", "공", "成功(성공)"], ["未", "아닐 미", "아니다", "未來(미래)"],
      ["來", "올 래", "오다", "未來(미래)"], ["現", "나타날 현", "나타나다", "現在(현재)"], ["在", "있을 재", "있다", "現在(현재)"]
    ]
  };

  const IDIOMS = [
    ["塞翁之馬", "새옹지마", "인생의 길흉화복은 예측할 수 없다는 뜻", "시험이 망했다고 실망하지 마. 새옹지마라고 하잖아."],
    ["結草報恩", "결초보은", "죽어서도 잊지 않고 은혜를 갚음", "도움을 받은 친구에게 결초보은의 마음으로 보답했다."],
    ["畵龍點睛", "화룡점정", "마지막 한 가지로 전체를 완성함", "글의 마지막 한 문장이 화룡점정이었다."],
    ["漁夫之利", "어부지리", "두 사람이 다투는 사이에 제삼자가 이익을 봄", "둘이 싸우는 동안 옆자리가 어부지리를 얻었다."],
    ["一石二鳥", "일석이조", "한 가지 일로 두 가지 이익을 얻음", "걷기로 운동과 기분 전환을 동시에, 일석이조다."],
    ["錦上添花", "금상첨화", "좋은 일에 더 좋은 일이 겹침", "상까지 받으니 금상첨화다."],
    ["雪上加霜", "설상가상", "어려운 일에 어려운 일이 겹침", "늦은 데다 비까지 와서 설상가상이었다."],
    ["溫故知新", "온고지신", "옛것을 익혀 새것을 앎", "온고지신이라 하니 작년 오답을 다시 보자."],
    ["多多益善", "다다익선", "많으면 많을수록 좋음", "연습은 다다익선이지만 몸은 쉬어야 한다."],
    ["有備無患", "유비무환", "미리 준비하면 걱정이 없음", "우산을 챙긴 건 유비무환이었다."],
    ["自强不息", "자강불식", "스스로 힘써 쉬지 않음", "자강불식의 마음으로 매일 30분씩 공부한다."],
    ["靑出於藍", "청출어람", "제자가 스승보다 뛰어남", "제자가 청출어람이 되어 큰상을 받았다."],
    ["大器晩成", "대기만성", "큰 그릇은 늦게 이루어짐", "조급해하지 마, 대기만성일 수 있으니까."],
    ["苦盡甘來", "고진감래", "고생 끝에 즐거움이 옴", "한 학기 고생이 고진감래로 돌아왔다."],
    ["近墨者黑", "근묵자흑", "나쁜 사람과 가까이하면 물든다", "근묵자흑이라 하니 친구를 잘 가려야 한다."],
    ["反面敎師", "반면교사", "다른 사람의 잘못을 거울삼아 배움", "그 실패를 반면교사로 삼았다."],
    ["五里霧中", "오리무중", "도무지 알 길이 없음", "시험 범위가 오리무중이라 선생님께 여쭀다."],
    ["十匙一飯", "십시일반", "여러 사람이 조금씩 모으면 한 끼가 됨", "십시일반으로 힘을 모아 기부했다."],
    ["作心三日", "작심삼일", "결심이 사흘을 못 넘김", "작심삼일이 되지 않게 오늘도 체크한다."],
    ["狐假虎威", "호가호위", "남의 힘을 빌려 위세를 부림", "그건 호가호위에 불과하다."]
  ];

  let hjState = { lv: "8급", mode: "list", qi: 0, picked: null, order: [] };

  function hanjaQuizSet() {
    const list = HJ[hjState.lv] || HJ["8급"];
    if (!hjState.order.length || hjState.orderSrc !== hjState.lv) {
      const idx = list.map((_, i) => i);
      for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      hjState.order = idx.slice(0, 5);
      hjState.orderSrc = hjState.lv;
    }
    return hjState.order.map((i) => {
      const it = list[i];
      const others = list.filter((_, k) => k !== i).map((x) => x[2]);
      const wrong = [];
      while (wrong.length < 3 && others.length) {
        const pick = others.splice(Math.floor(Math.random() * others.length), 1)[0];
        if (pick !== it[2] && wrong.indexOf(pick) < 0) wrong.push(pick);
      }
      const choices = [it[2], ...wrong];
      for (let i2 = choices.length - 1; i2 > 0; i2--) { const j = Math.floor(Math.random() * (i2 + 1)); [choices[i2], choices[j]] = [choices[j], choices[i2]]; }
      return { c: it[0], q: `${it[0]} (${it[1]})의 뜻은?`, a: choices.indexOf(it[2]), c2: choices, why: `${it[0]}은(는) '${it[2]}'입니다. 예: ${it[3]}` };
    });
  }

  function viewHanja(q) {
    const lv = (q && q.get("lv")) || hjState.lv;
    hjState.lv = HJ[lv] ? lv : "8급";
    const list = HJ[hjState.lv];
    const quizMode = q && q.get("mode") === "quiz";
    const set = quizMode ? hanjaQuizSet() : [];
    const qi = Math.min(hjState.qi, set.length - 1);

    const body = `<div class="pg-hero plum"><span class="ph-kicker">漢字 · 8급 → 6급 + 사자성어</span><h1>한자</h1>
      <p>급수별 한자 ${Object.values(HJ).reduce((n, a) => n + a.length, 0)}자와 사자성어 ${IDIOMS.length}개를<br>뜻·음·예시 단어로 익히고, 문제로 확인해요.</p></div>

      <div class="pill-row">
        ${Object.keys(HJ).map((k) => `<a class="pill ${k === hjState.lv ? "is-on" : ""}" href="#/hanja?lv=${encodeURIComponent(k)}">${k}</a>`).join("")}
        <a class="pill ${quizMode ? "is-on" : ""}" href="#/hanja?lv=${encodeURIComponent(hjState.lv)}&mode=quiz">급수 퀴즈</a>
      </div>

      ${quizMode ? `<div class="section"><div class="study-q">
        <div class="sq-step">${set.map((_, k) => `<i class="${k <= qi ? "on" : ""}"></i>`).join("")}</div>
        <div class="sq-kind">${hjState.lv} 한자 퀴즈 · ${qi + 1}/${set.length}</div>
        <div class="sq-q" style="font-size:26px;text-align:center;line-height:1.2">${set[qi].c}</div>
        <div style="text-align:center;font-size:13px;color:var(--sub);margin-bottom:8px">${esc(set[qi].q)}</div>
        ${set[qi].c2.map((c, k) => {
          const cls = hjState.picked != null ? (k === set[qi].a ? "ok" : k === hjState.picked ? "no" : "") : "";
          return `<button class="choice ${cls}" data-act="hj-pick" data-i="${k}"><span class="cn">${k + 1}</span><span>${esc(c)}</span></button>`;
        }).join("")}
        ${hjState.picked != null ? `<div class="sq-why">${esc(set[qi].why)}</div>
          <button class="sq-next" data-act="hj-next" data-max="${set.length}">${qi + 1 >= set.length ? "처음부터 다시" : "다음 문제"}</button>` : ""}
      </div></div>` : `
      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">${hjState.lv} 한자 ${list.length}자</h2><p class="sec-desc">음 · 뜻 · 예시 단어</p></div>
          <a class="sec-more" href="#/hanja?lv=${encodeURIComponent(hjState.lv)}&mode=quiz">퀴즈 풀기</a></div>
        <div class="hanja-grid">
          ${list.map(([c, eum, mean, word]) => `<div class="hj-card">
            <div class="hc">${c}</div><div class="he">${esc(eum)}</div><div class="hm">${esc(mean)}</div>
            <div style="font-size:10px;color:var(--sub);margin-top:2px">${esc(word)}</div>
            <button class="mini-btn" data-act="en-tts" data-text="${esc(eum)}" style="margin-top:5px;font-size:10px;padding:3px 6px">${I.sound}</button>
          </div>`).join("")}
        </div>
        <div class="card" style="margin-top:10px">
          <h2 style="font-size:13.5px;font-weight:850;margin-bottom:6px">쓰기 노트로 인쇄</h2>
          <p style="font-size:12px;color:var(--sub);line-height:1.55">이 급수 한자를 큰 칸에 따라 쓰는 A4 노트를 만듭니다.</p>
          <button class="sq-next" style="margin-top:8px" data-act="hj-print" data-lv="${encodeURIComponent(hjState.lv)}">${hjState.lv} 쓰기 노트 인쇄·PDF</button>
        </div>
      </div>`}

      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">사자성어 ${IDIOMS.length}개</h2><p class="sec-desc">뜻과 쓰임을 한 번에</p></div></div>
        <div class="card">
          ${IDIOMS.map(([c, read, mean, use]) => `<div style="padding:9px 0;border-bottom:1px dashed var(--line)">
            <div style="display:flex;align-items:baseline;gap:7px"><b style="font-size:15px;letter-spacing:1px">${c}</b><span style="font-size:12px;font-weight:800;color:var(--primary)">${esc(read)}</span></div>
            <div style="font-size:12.5px;color:var(--ink2);margin-top:2px">${esc(mean)}</div>
            <div style="font-size:12px;color:var(--sub);margin-top:2px">예) ${esc(use)}</div>
          </div>`).join("")}
        </div>
      </div>

      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">한자·사자성어 영상</h2><p class="sec-desc">앱 안에서 바로 재생</p></div></div>
        ${OLMedia.videoGrid(OLMedia.VIDEOS.hanja)}
      </div>
      ${OL.blogCard("한자")}`;
    return { header: OL.headerHTML({ plain: true, title: "한자" }), body, section: "home" };
  }

  /* ---------------- 독서논술 ---------------- */
  const MUST_READ = {
    "초1~2": [["구름빵", "백희나"], ["강아지똥", "권정생"], ["무지개 물고기", "마르쿠스 피스터"], ["사과가 쿵!", "다다 히로시"], ["장수탕 선녀님", "백희나"], ["나는 1학년", "김영진"]],
    "초3~4": [["만복이네 떡집", "김리리"], ["오세암", "정채봉"], ["마당을 나온 암탉", "황선미"], ["우리들의 일그러진 영웅", "이문열"], ["책과 노니는 집", "이영서"]],
    "초5~6": [["괭이부리말 아이들", "김중미"], ["몽실 언니", "권정생"], ["아몬드", "손원평"], ["시간을 파는 상점", "김선영"], ["완득이", "김려령"]],
    "중등": [["해리 포터와 마법사의 돌", "J.K. 롤링"], ["동물농장", "조지 오웰"], ["어린 왕자", "생텍쥐페리"], ["피노키오", "콜로디"]]
  };

  const QSET = [
    ["사실", "주인공이 가장 처음 한 행동은 무엇인가요?"],
    ["사실", "이야기가 일어난 장소와 시간을 정리해 봅시다."],
    ["사실", "주인공이 바뀐 점을 두 가지 찾아보세요."],
    ["사실", "중요한 사건을 일어난 순서대로 세 가지 적어 보세요."],
    ["추론", "주인공이 그런 선택을 한 까닭은 무엇일까요?"],
    ["추론", "등장인물의 표정과 말투로 짐작할 수 있는 감정은 무엇인가요?"],
    ["추론", "제목이 이야기와 어떻게 이어지는지 설명해 보세요."],
    ["추론", "이야기가 이어진다면 다음에 어떤 일이 일어날까요?"],
    ["비판", "주인공의 행동에 동의하나요? 동의하지 않는 부분과 그 이유는요?"],
    ["비판", "이 책에서 작가가 전하려는 생각은 무엇이라고 보나요?"],
    ["비판", "다른 결말을 만든다면 어떻게 바꾸고 싶나요? 왜 그렇게 바꾸나요?"],
    ["비판", "이 책의 좋은 점과 아쉬운 점을 하나씩 말해 보세요."],
    ["창의", "내가 주인공이라면 이 상황에서 무엇을 했을까요?"],
    ["창의", "주인공에게 편지를 쓴다면 무슨 말을 하고 싶나요?"],
    ["창의", "이야기 속 장면을 그림이나 만화로 다시 표현해 봅시다."],
    ["창의", "책 속 인물 중 한 명과 하루를 보낸다면 무엇을 하고 싶나요?"]
  ];

  const WRITE_STEPS = [
    ["1. 질문을 문장으로 바꾸기", "질문을 그대로 두지 말고 ‘나는 ~라고 생각한다’로 답을 한 문장 만듭니다. 이 문장이 논술의 중심(주장)이에요."],
    ["2. 근거 2개 찾기", "책 속 장면·인물의 말·내 경험에서 근거를 두 개 고릅니다. ‘왜냐하면 ~’로 이어지게 씁니다."],
    ["3. 반대 생각도 한 번", "‘물론 ~라고 말할 수도 있다. 그러나 ~’ 형태로 다른 의견을 넣으면 글이 깊어집니다."],
    ["4. 끝맺음은 다시 주장으로", "처음 문장을 조금 바꾸어 ‘그래서 나는 ~라고 생각한다’로 마무리합니다."]
  ];

  function viewReading(q) {
    const grade = (q && q.get("g")) || "초3~4";
    const list = MUST_READ[grade] || MUST_READ["초3~4"];
    const body = `<div class="pg-hero navy"><span class="ph-kicker">READ · THINK · WRITE</span><h1>독서논술</h1>
      <p>학년별 필독서, 질문 카드, 그리고 서론-본론-결론으로 이어지는<br>글쓰기 틀까지 한 화면에 담았습니다.</p></div>

      <div class="pill-row">
        ${Object.keys(MUST_READ).map((k) => `<a class="pill ${k === grade ? "is-on" : ""}" href="#/reading?g=${encodeURIComponent(k)}">${k}</a>`).join("")}
        <a class="pill" href="#/books">도서관 전체 보기</a>
      </div>

      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">${grade} 필독서</h2><p class="sec-desc">${list.length}권 · 독후 질문까지</p></div></div>
        <div class="card">
          ${list.map(([t, a], i) => `<div style="display:flex;gap:10px;padding:9px 0;border-bottom:1px dashed var(--line)">
            <span style="width:22px;height:22px;border-radius:6px;background:var(--violet-l);color:var(--violet);font-size:11px;font-weight:900;display:grid;place-items:center;flex:none">${i + 1}</span>
            <div style="min-width:0"><b style="font-size:13.5px;font-weight:850">${esc(t)}</b>
              <div style="font-size:11.5px;color:var(--sub)">${esc(a)}</div></div>
            <a class="mini-btn" href="#/books?g=${encodeURIComponent(grade)}" style="margin-left:auto;text-decoration:none;flex:none">독후활동</a>
          </div>`).join("")}
        </div>
      </div>

      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">논술 질문 카드 ${QSET.length}장</h2><p class="sec-desc">한 장씩 골라 답해 보세요</p></div></div>
        ${["사실", "추론", "비판", "창의"].map((k) => `<div class="card" style="margin-bottom:8px">
          <div class="card-h"><span class="qc-tag">${k}적 질문</span></div>
          ${QSET.filter((x) => x[0] === k).map((x) => `<div class="q-card" style="margin-top:6px;border-color:var(--line2)">
            <p style="margin:0">${esc(x[1])}</p></div>`).join("")}
        </div>`).join("")}
      </div>

      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">글쓰기 4단계</h2><p class="sec-desc">이 순서대로 쓰면 논술이 됩니다</p></div></div>
        <div class="card"><div class="step-list">
          ${WRITE_STEPS.map(([t, d]) => `<div class="step-item"><b>${esc(t)}</b><small>${esc(d)}</small></div>`).join("")}
        </div></div>
      </div>

      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">문장 다듬기 8원칙</h2></div></div>
        <div class="card"><ul style="margin:0;padding-left:16px;font-size:12.8px;line-height:1.75;color:var(--ink2)">
          <li>한 문장에 한 가지 생각만 담기</li>
          <li>‘~것 같다’보다 ‘~이다’로 단정해 쓰기</li>
          <li>접속어(그러나·따라서)로 문장 사이를 잇기</li>
          <li>같은 말 반복 줄이기 (정말·너무·진짜)</li>
          <li>근거에는 ‘왜냐하면’을 붙이기</li>
          <li>주어와 서술어가 멀지 않게</li>
          <li>마지막 문장은 첫 주장을 다시 쓰기</li>
          <li>소리 내어 읽고 어색한 곳 고치기</li>
        </ul></div>
        <button class="sq-next" style="margin-top:10px" data-act="rd-print">독서록 · 논술 개요 양식 인쇄·PDF</button>
      </div>

      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">독서논술 영상</h2><p class="sec-desc">앱 안에서 바로 재생</p></div></div>
        ${OLMedia.videoGrid(OLMedia.VIDEOS.reading)}
      </div>
      ${OL.blogCard("독서논술")}`;
    return { header: OL.headerHTML({ plain: true, title: "독서논술" }), body, section: "home" };
  }

  /* ---------------- 도서관 (한국 도서) ---------------- */
  const LIB_BOOKS = [
    { g: "초1", t: "구름빵", a: "백희나", why: "상상과 가족의 따뜻함", act: ["구름으로 무엇을 만들지 그려 보기", "가족에게 빵을 나눠 준 장면 다시 말하기"] },
    { g: "초1", t: "강아지똥", a: "권정생", why: "작고 보잘것없는 것의 가치", act: ["민들레가 된 강아지똥에게 편지 쓰기", "내가 소중하게 여기는 작은 것 하나 적기"] },
    { g: "초1", t: "무지개 물고기", a: "마르쿠스 피스터", why: "나눔과 우정", act: ["비늘을 나눠 준 뒤 물고기의 마음 상상하기", "친구와 나눈 경험 한 가지 쓰기"] },
    { g: "초1", t: "사과가 쿵!", a: "다다 히로시", why: "의성어·의태어와 동물 이름", act: ["동물 흉내 내며 소리 말하기", "내가 좋아하는 동물 세는 놀이"] },
    { g: "초2", t: "장수탕 선녀님", a: "백희나", why: "옛이야기와 생활의 지혜", act: ["목욕탕 장면을 그림으로 그리기", "선녀님께 하고 싶은 말 세 가지"] },
    { g: "초2", t: "나는 1학년", a: "김영진", why: "학교생활 적응", act: ["내 학교 첫날 기억 적기", "1학년 때 배운 것 세 가지"] },
    { g: "초2", t: "팥죽 할멈과 호랑이", a: "서정오", why: "반복 구조와 협동", act: ["도와준 물건들 이름 말하기", "우리 집 물건으로 이야기 만들기"] },
    { g: "초2", t: "무명천 할머니", a: "권정생", why: "이웃과 나눔", act: ["할머니께 감사 편지 쓰기", "이웃을 돕는 일 한 가지 실천하기"] },
    { g: "초3", t: "만복이네 떡집", a: "김리리", why: "욕심과 마음의 변화", act: ["내가 갖고 싶은 떡 상상하기", "만복이에게 충고 한마디"] },
    { g: "초3", t: "오세암", a: "정채봉", why: "믿음과 기다림", act: ["길상이의 마음 일기 쓰기", "눈 내리는 산 그림 그리기"] },
    { g: "초3", t: "마당을 나온 암탉", a: "황선미", why: "자유와 모성", act: ["양계장과 마당의 차이 정리하기", "잎싹이었다면 했을 선택 쓰기"] },
    { g: "초4", t: "우리들의 일그러진 영웅", a: "이문열", why: "권력과 용기", act: ["엄석대와 한병태 비교 표 만들기", "나는 어떤 태도를 가졌는지 돌아보기"] },
    { g: "초4", t: "책과 노니는 집", a: "이영서", why: "조선 시대와 책의 가치", act: ["필사하는 장면 다시 쓰기", "내가 필사하고 싶은 책 한 문장"] },
    { g: "초5", t: "괭이부리말 아이들", a: "김중미", why: "가난과 연대", act: ["동네 지도 그려 보기", "인물에게 편지 쓰기"] },
    { g: "초5", t: "몽실 언니", a: "권정생", why: "전쟁과 가족", act: ["몽실이의 마음 변천 정리", "전쟁이 남긴 것 토론하기"] },
    { g: "초5", t: "시간을 파는 상점", a: "김선영", why: "시간과 선택", act: ["내가 시간을 판다면 몇 분?", "가장 되돌리고픈 하루 하나"] },
    { g: "초6", t: "아몬드", a: "손원평", why: "공감과 성장", act: ["감정 단어 20개 모으기", "윤재에게 하고 싶은 말"] },
    { g: "초6", t: "완득이", a: "김려령", why: "가난·가족·편견", act: ["편견을 느낀 경험 쓰기", "완득이의 장점 세 가지"] },
    { g: "초6", t: "스무고개 탐정", a: "허교범", why: "추리와 논리", act: ["나만의 추리 문제 만들기", "복선 찾기 표 만들기"] }
  ];

  function viewBooks(q) {
    const g = (q && q.get("g")) || "전체";
    const grades = ["전체", "초1", "초2", "초3", "초4", "초5", "초6"];
    const list = g === "전체" ? LIB_BOOKS : LIB_BOOKS.filter((b) => b.g === g || (g.indexOf("~") > 0 && b.g >= g.split("~")[0] && b.g <= g.split("~")[1]));
    const body = `<div class="pg-hero"><span class="ph-kicker">LIBRARY · 한국 어린이 책</span><h1>도서관</h1>
      <p>학년별 추천도서와 독후활동 ${LIB_BOOKS.length}권. 읽고 바로 할 수 있는<br>활동 질문과 기록장 인쇄까지 있습니다.</p></div>
      <div class="pill-row">${grades.map((k) => `<a class="pill ${k === g ? "is-on" : ""}" href="#/books?g=${encodeURIComponent(k)}">${k}</a>`).join("")}</div>
      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">${g} 추천도서 ${list.length}권</h2><p class="sec-desc">책 → 독후활동 → 기록장</p></div></div>
        <div class="card">
          ${list.map((b) => `<div style="padding:10px 0;border-bottom:1px dashed var(--line)">
            <div style="display:flex;align-items:baseline;gap:6px;flex-wrap:wrap">
              <span class="badge-lv">${esc(b.g)}</span>
              <b style="font-size:13.5px;font-weight:850">${esc(b.t)}</b>
              <span style="font-size:11.5px;color:var(--sub)">${esc(b.a)}</span>
            </div>
            <div style="font-size:12px;color:var(--ink2);margin-top:3px">${esc(b.why)}</div>
            <ul style="margin:5px 0 0;padding-left:15px;font-size:12px;color:var(--sub);line-height:1.6">
              ${b.act.map((x) => `<li>${esc(x)}</li>`).join("")}
            </ul>
            <div style="display:flex;gap:6px;margin-top:6px">
              <button class="mini-btn" data-act="fav-add" data-key="lib:${esc(b.t)}" data-title="${esc(b.t)}" data-sub="${esc(b.a)}" data-href="#/books">${I.heart} 찜</button>
              <button class="mini-btn" data-act="rd-print">독서록 인쇄</button>
            </div>
          </div>`).join("")}
        </div>
      </div>
      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">읽어주는 영상</h2><p class="sec-desc">앱 안에서 바로 재생</p></div></div>
        ${OLMedia.videoGrid(OLMedia.VIDEOS.books)}
      </div>
      ${OL.blogCard("도서관")}`;
    return { header: OL.headerHTML({ plain: true, title: "도서관" }), body, section: "home" };
  }

  /* ---------------- 핸들러 ---------------- */
  Object.assign(window.OLH, {
    "hj-pick": (t) => {
      if (hjState.picked != null) return true;
      hjState.picked = Number(t.dataset.i);
      OL.render();
      return true;
    },
    "hj-next": (t) => {
      const max = Number(t.dataset.max || 5);
      hjState.qi = hjState.qi + 1 >= max ? 0 : hjState.qi + 1;
      hjState.picked = null;
      if (hjState.qi === 0) hjState.order = [];
      OL.render();
      return true;
    },
    "hj-print": (t) => {
      const lv = decodeURIComponent(t.dataset.lv || "8급");
      const list = HJ[lv] || HJ["8급"];
      OL.printCustom({
        id: "hanja-" + lv, subject: "한자", grade: lv, stage: "elem", tone: "#55286f",
        title: lv + " 한자 쓰기 노트", sub: lv + " 배정 한자 " + list.length + "자 · 따라 쓰기",
        sections: [
          { t: "guide", title: "쓰는 방법", items: ["한 글자를 보고 큰 칸에 두 번, 작은 칸에 세 번 씁니다.", "획순을 생각하며 천천히, 소리 내어 음을 읽으며 씁니다.", "마지막 칸에는 단어를 한 번 써 봅니다."] },
          { t: "glyph", title: "따라 쓰기", rows: list.map((x) => x[0]) },
          { t: "table", title: "뜻과 예시 단어", head: ["한자", "음", "뜻", "예시 단어"], rows: list.map((x) => [x[0], x[1], x[2], x[3]]) }
        ]
      });
      return true;
    },
    "rd-print": () => {
      OL.printCustom({
        id: "reading-form", subject: "독서논술", grade: "공통", stage: "elem", tone: "#55286f",
        title: "독서록 · 논술 개요", sub: "읽은 책을 정리하고 논술 한 편을 완성하는 양식",
        sections: [
          { t: "table", title: "책 정보", head: ["책 제목", "지은이", "읽은 날", "쪽수"], rows: [["", "", "", ""]] },
          { t: "guide", title: "한 줄 정리", items: ["이 책을 한 문장으로 말하면: ______________________________________________"] },
          { t: "write", title: "기억에 남는 장면 셋", count: 3 },
          { t: "guide", title: "논술 개요 — 주장", items: ["나는 (            )라고 생각한다. 왜냐하면"] },
          { t: "write", title: "근거 1 · 근거 2", count: 2 },
          { t: "guide", title: "반대 생각과 답", items: ["물론 (            )라고 말할 수도 있다. 그러나"] },
          { t: "write", title: "끝맺음 (주장 다시 쓰기)", count: 3 },
          { t: "memo", title: "선생님 · 부모님 한마디", items: [] }
        ]
      });
      return true;
    }
  });

  window.OLLearn = { HJ, IDIOMS, MUST_READ, QSET, WRITE_STEPS, LIB_BOOKS, viewHanja, viewReading, viewBooks, hanjaQuizSet };
})();
