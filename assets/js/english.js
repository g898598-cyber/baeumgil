/* ==========================================================
   삼둥올백 — 영어도서관 (english.js)
   · 미국식 레벨(Pre-K ~ High, Lexile/AR)별 AI 영어책 20권
     (본문·한국어 뜻 토글·원어민 발음 Web Speech API)
   · 말해보카식 학습: 빈칸·뜻·듣고 따라하기
   · 레벨별 유튜브 낭독 영상 앱 내 재생 + 파닉스(알파블록스 순서)
   ========================================================== */
(function () {
  const OL = window.OL;
  const esc = OL.esc, I = OL.ICONS;

  const LEVELS = [
    { id: "prek", name: "Pre-K", ko: "미취학 4~5세", lx: "BR~100L", ar: "0.0~0.5", color: "#E85D4A" },
    { id: "k", name: "Kindergarten", ko: "유치원 5~6세", lx: "30L~250L", ar: "0.5~1.0", color: "#E8873A" },
    { id: "g1", name: "Grade 1", ko: "초등 1학년", lx: "150L~300L", ar: "1.0~1.5", color: "#D8A32B" },
    { id: "g2", name: "Grade 2", ko: "초등 2학년", lx: "250L~400L", ar: "1.5~2.0", color: "#5EA23B" },
    { id: "g3", name: "Grade 3", ko: "초등 3학년", lx: "350L~550L", ar: "2.0~2.6", color: "#2F9E8A" },
    { id: "g4", name: "Grade 4", ko: "초등 4학년", lx: "450L~680L", ar: "2.6~3.5", color: "#2B7FD4" },
    { id: "g5", name: "Grade 5", ko: "초등 5학년", lx: "600L~800L", ar: "3.5~4.4", color: "#4B63C8" },
    { id: "g6", name: "Grade 6", ko: "초등 6학년", lx: "750L~950L", ar: "4.4~5.5", color: "#6D4BC4" },
    { id: "mid", name: "Middle", ko: "중학 1~3학년", lx: "900L~1100L", ar: "5.5~8.0", color: "#A3407C" },
    { id: "high", name: "High", ko: "고등 1~3학년", lx: "1050L~1300L", ar: "8.0~11.0", color: "#8A3B3B" }
  ];

  /* 책 본문 — ChatGPT로 만든 원고를 그대로 담았습니다 */
  const BOOKS = [
    {
      id: "prek_01", lv: "prek", title: "My Little Cat", lx: "BR100L", ar: "0.1",
      s: ["I see a cat.", "My cat is small.", "My cat likes milk.", "I love my cat."],
      ko: ["나는 고양이를 봐요.", "내 고양이는 작아요.", "내 고양이는 우유를 좋아해요.", "나는 내 고양이를 사랑해요."],
      w: [["cat", "고양이"], ["small", "작은"], ["milk", "우유"], ["love", "사랑하다"]],
      q: [
        { t: "blank", q: "I see a ___.", c: ["dog", "cat", "fish", "bird"], a: 1, why: "이야기의 주인공은 고양이예요." },
        { t: "meaning", q: "small의 뜻은?", c: ["큰", "빠른", "작은", "긴"], a: 2, why: "small은 작다는 뜻이에요." },
        { t: "blank", q: "I ___ my cat.", c: ["run", "sit", "jump", "love"], a: 3, why: "love는 사랑한다는 뜻이에요." }
      ]
    },
    {
      id: "prek_02", lv: "prek", title: "A Red Ball", lx: "BR80L", ar: "0.2",
      s: ["I have a ball.", "It is red.", "I roll the ball.", "We play together."],
      ko: ["나는 공이 있어요.", "그것은 빨간색이에요.", "나는 공을 굴려요.", "우리는 함께 놀아요."],
      w: [["ball", "공"], ["red", "빨간색"], ["roll", "굴리다"], ["play", "놀다"]],
      q: [
        { t: "blank", q: "I have a ___.", c: ["ball", "book", "cup", "hat"], a: 0, why: "ball은 공이라는 뜻이에요." },
        { t: "meaning", q: "red의 뜻은?", c: ["파란색", "노란색", "초록색", "빨간색"], a: 3, why: "red는 빨간색이에요." },
        { t: "blank", q: "We ___ together.", c: ["milk", "play", "red", "ball"], a: 1, why: "play together는 함께 놀다는 뜻이에요." }
      ]
    },
    {
      id: "k_01", lv: "k", title: "The Happy Duck", lx: "BR30L", ar: "0.4",
      s: ["A little duck lives by a pond.", "The duck likes to swim.", "It sees a yellow flower.", "The duck swims to its mother.", "They are happy together."],
      ko: ["작은 오리가 연못 옆에 살아요.", "오리는 수영하는 것을 좋아해요.", "오리는 노란 꽃을 봐요.", "오리는 엄마에게 헤엄쳐 가요.", "둘은 함께 있어서 행복해요."],
      w: [["duck", "오리"], ["pond", "연못"], ["swim", "수영하다"], ["flower", "꽃"]],
      q: [
        { t: "blank", q: "The duck likes to ___.", c: ["read", "cook", "swim", "draw"], a: 2, why: "오리는 수영하기를 좋아해요." },
        { t: "meaning", q: "pond의 뜻은?", c: ["연못", "산", "나무", "구름"], a: 0, why: "pond는 작은 연못을 뜻해요." },
        { t: "blank", q: "It sees a yellow ___.", c: ["shoe", "flower", "desk", "car"], a: 1, why: "오리는 노란 꽃을 보았어요." }
      ]
    },
    {
      id: "k_02", lv: "k", title: "Breakfast with Dad", lx: "80L", ar: "0.6",
      s: ["Dad makes breakfast.", "I put two cups on the table.", "Dad gives me a warm pancake.", "We eat breakfast together.", "I say thank you to Dad."],
      ko: ["아빠가 아침 식사를 만들어요.", "나는 식탁 위에 컵 두 개를 놓아요.", "아빠는 나에게 따뜻한 팬케이크를 주세요.", "우리는 함께 아침을 먹어요.", "나는 아빠에게 감사하다고 말해요."],
      w: [["breakfast", "아침 식사"], ["table", "식탁"], ["warm", "따뜻한"], ["together", "함께"]],
      q: [
        { t: "blank", q: "Dad makes ___.", c: ["snow", "breakfast", "shoes", "rain"], a: 1, why: "아빠는 아침 식사를 만들어요." },
        { t: "meaning", q: "warm의 뜻은?", c: ["차가운", "어두운", "무거운", "따뜻한"], a: 3, why: "warm은 따뜻하다는 뜻이에요." },
        { t: "blank", q: "We eat breakfast ___.", c: ["together", "yellow", "small", "under"], a: 0, why: "together는 함께라는 뜻이에요." }
      ]
    },
    {
      id: "g1_01", lv: "g1", title: "My First School Day", lx: "150L", ar: "1.0",
      s: ["Today is my first day at school.", "I carry my new blue backpack.", "My teacher smiles at me.", "I meet a boy named Tom.", "We draw pictures and become friends."],
      ko: ["오늘은 학교에 처음 가는 날이에요.", "나는 새로운 파란색 책가방을 메요.", "선생님이 나에게 미소를 지어요.", "나는 톰이라는 남자아이를 만나요.", "우리는 그림을 그리고 친구가 돼요."],
      w: [["first", "첫 번째의"], ["backpack", "책가방"], ["teacher", "선생님"], ["become", "~이 되다"]],
      q: [
        { t: "blank", q: "I carry my new blue ___.", c: ["window", "apple", "backpack", "chair"], a: 2, why: "학교에 갈 때 책가방을 메어요." },
        { t: "meaning", q: "teacher의 뜻은?", c: ["선생님", "학생", "의사", "가수"], a: 0, why: "teacher는 가르치는 선생님이에요." },
        { t: "blank", q: "We draw pictures and become ___.", c: ["trees", "books", "birds", "friends"], a: 3, why: "두 아이는 그림을 그리며 친구가 돼요." }
      ]
    },
    {
      id: "g1_02", lv: "g1", title: "The Lost Puppy", lx: "220L", ar: "1.3",
      s: ["Emma finds a puppy in the park.", "The puppy looks cold and hungry.", "Emma gives it some water.", "She asks her mother for help.", "They find the puppy's owner."],
      ko: ["엠마는 공원에서 강아지 한 마리를 발견해요.", "강아지는 춥고 배고파 보여요.", "엠마는 강아지에게 물을 조금 줘요.", "그녀는 엄마에게 도움을 요청해요.", "두 사람은 강아지의 주인을 찾아요."],
      w: [["puppy", "강아지"], ["hungry", "배고픈"], ["help", "도움"], ["owner", "주인"]],
      q: [
        { t: "blank", q: "Emma finds a ___ in the park.", c: ["lion", "puppy", "horse", "tiger"], a: 1, why: "엠마는 공원에서 강아지를 발견해요." },
        { t: "meaning", q: "hungry의 뜻은?", c: ["졸린", "기쁜", "배고픈", "슬픈"], a: 2, why: "hungry는 배가 고프다는 뜻이에요." },
        { t: "blank", q: "They find the puppy's ___.", c: ["food", "toy", "bed", "owner"], a: 3, why: "엠마와 엄마는 강아지의 주인을 찾아요." }
      ]
    },
    {
      id: "g2_01", lv: "g2", title: "A Surprise for Grandma", lx: "300L", ar: "2.0",
      s: ["Lily wants to surprise her grandmother.", "She makes a birthday card with colorful paper.", "Her brother helps her bake a small cake.", "They hide the gifts behind the door.", "Grandmother smiles when she sees the surprise.", "It is a wonderful birthday for everyone."],
      ko: ["릴리는 할머니를 깜짝 놀라게 해 드리고 싶어요.", "그녀는 알록달록한 종이로 생일 카드를 만들어요.", "남동생은 작은 케이크를 굽는 것을 도와줘요.", "그들은 문 뒤에 선물을 숨겨요.", "할머니는 깜짝 선물을 보고 미소 지어요.", "모두에게 멋진 생일이에요."],
      w: [["surprise", "깜짝 놀라게 하다"], ["colorful", "알록달록한"], ["hide", "숨기다"], ["wonderful", "멋진"]],
      q: [
        { t: "blank", q: "She makes a birthday card with colorful ___.", c: ["paper", "water", "milk", "sand"], a: 0, why: "릴리는 색종이로 생일 카드를 만들어요." },
        { t: "meaning", q: "hide의 뜻은?", c: ["열다", "찾다", "던지다", "숨기다"], a: 3, why: "hide는 무엇인가를 숨기는 행동이에요." },
        { t: "blank", q: "It is a ___ birthday for everyone.", c: ["noisy", "wonderful", "heavy", "short"], a: 1, why: "wonderful은 멋지고 훌륭하다는 뜻이에요." }
      ]
    },
    {
      id: "g2_02", lv: "g2", title: "Ben's Tiny Seed", lx: "380L", ar: "2.3",
      s: ["Ben plants a tiny seed in a pot.", "Every morning, he gives it a little water.", "He puts the pot near a sunny window.", "After several days, a green leaf appears.", "Ben feels proud of his little plant.", "He learns that growing things takes time."],
      ko: ["벤은 화분에 아주 작은 씨앗을 심어요.", "매일 아침 씨앗에 물을 조금 줘요.", "그는 화분을 햇빛이 드는 창가에 놓아요.", "며칠 후 초록색 잎이 나타나요.", "벤은 자신의 작은 식물이 자랑스러워요.", "그는 무언가를 키우는 데 시간이 필요하다는 것을 배워요."],
      w: [["seed", "씨앗"], ["sunny", "햇빛이 잘 드는"], ["appear", "나타나다"], ["proud", "자랑스러운"]],
      q: [
        { t: "blank", q: "Ben plants a tiny ___ in a pot.", c: ["stone", "seed", "coin", "shell"], a: 1, why: "식물을 기르기 위해 씨앗을 심어요." },
        { t: "meaning", q: "appear의 뜻은?", c: ["사라지다", "넘어지다", "나타나다", "잠들다"], a: 2, why: "appear는 눈앞에 나타나다라는 뜻이에요." },
        { t: "blank", q: "Ben feels ___ of his little plant.", c: ["afraid", "angry", "tired", "proud"], a: 3, why: "벤은 식물을 키운 자신이 자랑스러워요." }
      ]
    },
    {
      id: "g3_01", lv: "g3", title: "The Secret Tree House", lx: "460L", ar: "3.0",
      s: ["One Saturday, Mia and Jake discover an old tree house behind their garden.", "They climb the wooden ladder carefully.", "Inside, they find a dusty box filled with colorful stones.", "Their grandfather explains that he collected the stones when he was young.", "The children decide to make the tree house their secret reading place.", "Every weekend, they bring books and share exciting stories."],
      ko: ["어느 토요일, 미아와 제이크는 정원 뒤에서 오래된 나무 위의 집을 발견해요.", "그들은 나무 사다리를 조심스럽게 올라가요.", "안에서 알록달록한 돌이 가득 담긴 먼지투성이 상자를 발견해요.", "할아버지는 어린 시절에 그 돌들을 모았다고 설명해 주세요.", "아이들은 나무 위의 집을 자신들만의 비밀 독서 공간으로 만들기로 해요.", "주말마다 책을 가져와 흥미로운 이야기를 나눠요."],
      w: [["discover", "발견하다"], ["ladder", "사다리"], ["collect", "모으다"], ["secret", "비밀의"]],
      q: [
        { t: "blank", q: "They climb the wooden ___ carefully.", c: ["bridge", "table", "ladder", "fence"], a: 2, why: "나무 위의 집에 올라가기 위해 사다리를 이용해요." },
        { t: "meaning", q: "discover의 뜻은?", c: ["발견하다", "잊어버리다", "부수다", "빌리다"], a: 0, why: "discover는 이전에 몰랐던 것을 발견한다는 뜻이에요." },
        { t: "blank", q: "They make the tree house their secret ___ place.", c: ["shopping", "cooking", "swimming", "reading"], a: 3, why: "아이들은 나무 위의 집을 독서 공간으로 만들어요." }
      ]
    },
    {
      id: "g3_02", lv: "g3", title: "The Brave Little Rabbit", lx: "520L", ar: "3.4",
      s: ["A little rabbit named Oliver lives in a peaceful forest.", "One evening, he hears a frightened bird calling for help.", "The bird has fallen from its nest and cannot fly.", "Although Oliver is afraid of the dark, he goes to help the bird.", "He finds a safe place for it and asks a wise owl for help.", "Oliver learns that being brave means doing the right thing even when you are afraid."],
      ko: ["올리버라는 작은 토끼가 평화로운 숲에 살아요.", "어느 저녁, 겁에 질린 새가 도움을 요청하는 소리를 들어요.", "새는 둥지에서 떨어져 날지 못해요.", "올리버는 어둠이 무섭지만 새를 도우러 가요.", "그는 새를 위한 안전한 장소를 찾고 지혜로운 올빼미에게 도움을 요청해요.", "올리버는 용기란 두려울 때에도 옳은 일을 하는 것임을 배워요."],
      w: [["peaceful", "평화로운"], ["frightened", "겁에 질린"], ["although", "비록 ~이지만"], ["brave", "용감한"]],
      q: [
        { t: "blank", q: "A little rabbit lives in a ___ forest.", c: ["peaceful", "broken", "plastic", "crowded"], a: 0, why: "peaceful은 평화롭고 조용한 상태를 나타내요." },
        { t: "meaning", q: "although의 뜻은?", c: ["그러므로", "비록 ~이지만", "왜냐하면", "~하는 동안"], a: 1, why: "although는 서로 대조되는 내용을 연결해요." },
        { t: "blank", q: "Oliver learns what it means to be ___.", c: ["rich", "famous", "brave", "tall"], a: 2, why: "올리버는 두려움을 이겨 내며 용기의 의미를 배워요." }
      ]
    },
    {
      id: "g4_01", lv: "g4", title: "The Beach Cleanup", lx: "600L", ar: "4.0",
      s: ["During their summer vacation, Noah and his family visit a beautiful beach.", "They are disappointed to find plastic bottles and bags scattered across the sand.", "Noah suggests collecting the rubbish before they go swimming.", "Several other families notice their efforts and decide to join them.", "Within an hour, the beach looks much cleaner and safer for animals.", "Noah realizes that a small action can make a meaningful difference."],
      ko: ["여름 방학 동안 노아와 가족은 아름다운 해변을 방문해요.", "그들은 모래사장 곳곳에 플라스틱병과 봉지가 흩어져 있는 것을 보고 실망해요.", "노아는 수영하러 가기 전에 쓰레기를 모으자고 제안해요.", "다른 여러 가족도 그들의 노력을 알아보고 함께하기로 해요.", "한 시간 안에 해변은 훨씬 깨끗해지고 동물들에게 더 안전한 장소가 돼요.", "노아는 작은 행동이 의미 있는 변화를 만들 수 있다는 것을 깨달아요."],
      w: [["disappointed", "실망한"], ["scatter", "흩뿌리다"], ["suggest", "제안하다"], ["effort", "노력"]],
      q: [
        { t: "blank", q: "Noah suggests collecting the ___ before swimming.", c: ["fish", "rubbish", "waves", "clouds"], a: 1, why: "노아는 해변의 쓰레기를 치우자고 제안해요." },
        { t: "meaning", q: "disappointed의 뜻은?", c: ["흥분한", "만족한", "놀란", "실망한"], a: 3, why: "disappointed는 기대에 미치지 못해 실망한 상태를 뜻해요." },
        { t: "blank", q: "A small action can make a meaningful ___.", c: ["difference", "bottle", "vacation", "beach"], a: 0, why: "make a difference는 변화를 만들다는 표현이에요." }
      ]
    },
    {
      id: "g4_02", lv: "g4", title: "The School Science Fair", lx: "680L", ar: "4.4",
      s: ["Sophia decides to build a simple water filter for her school science fair.", "She uses layers of sand, gravel, and cotton to remove dirt from water.", "Her first experiment fails because the layers are not arranged properly.", "Instead of giving up, she changes the design and tests it again.", "At the science fair, she explains her experiment and its limitations to the visitors.", "Sophia discovers that learning from mistakes is an important part of science."],
      ko: ["소피아는 학교 과학 전시회를 위해 간단한 물 여과 장치를 만들기로 해요.", "그녀는 물에서 흙을 제거하기 위해 모래, 자갈, 솜을 여러 층으로 사용해요.", "층을 제대로 배열하지 않아 첫 번째 실험은 실패해요.", "그녀는 포기하는 대신 설계를 바꾸고 다시 실험해요.", "과학 전시회에서 방문객들에게 실험과 그 한계를 설명해요.", "소피아는 실수에서 배우는 것이 과학의 중요한 부분임을 발견해요."],
      w: [["filter", "여과 장치"], ["experiment", "실험"], ["properly", "제대로"], ["limitation", "한계"]],
      q: [
        { t: "blank", q: "Sophia builds a simple water ___.", c: ["bottle", "bridge", "filter", "wheel"], a: 2, why: "filter는 물이나 공기에서 일부 불순물을 걸러 내는 장치예요." },
        { t: "meaning", q: "experiment의 뜻은?", c: ["실험", "발표", "여행", "약속"], a: 0, why: "experiment는 어떤 사실을 확인하기 위한 실험이에요." },
        { t: "blank", q: "Learning from ___ is an important part of science.", c: ["holidays", "mistakes", "presents", "pictures"], a: 1, why: "실수를 분석하고 개선하는 과정은 과학에서 중요해요." }
      ]
    },
    {
      id: "g5_01", lv: "g5", title: "The Mountain Adventure", lx: "740L", ar: "5.0",
      s: ["Daniel and his older sister set out on a mountain hike with their father early in the morning.", "As they climb higher, thick clouds begin to cover the mountain path.", "Daniel becomes nervous because he can no longer see the familiar landmarks.", "Their father reminds them to remain calm and guides them back along the marked trail.", "Although they do not reach the summit, everyone returns safely to the village.", "Daniel learns that making a responsible decision is more important than reaching a goal."],
      ko: ["다니엘과 누나는 이른 아침 아빠와 함께 산행을 떠나요.", "높이 올라갈수록 짙은 구름이 산길을 덮기 시작해요.", "익숙한 지형지물이 더 이상 보이지 않자 다니엘은 불안해져요.", "아빠는 침착함을 유지하라고 말하고 표지된 등산로를 따라 아이들을 다시 이끌어요.", "비록 정상에 도착하지 못했지만 모두 안전하게 마을로 돌아와요.", "다니엘은 목표에 도달하는 것보다 책임감 있는 결정을 내리는 것이 더 중요하다는 사실을 배워요."],
      w: [["landmark", "눈에 띄는 지형지물"], ["remain", "계속 ~한 상태로 있다"], ["summit", "산의 정상"], ["responsible", "책임감 있는"]],
      q: [
        { t: "blank", q: "Thick clouds begin to cover the mountain ___.", c: ["ocean", "classroom", "station", "path"], a: 3, why: "짙은 구름이 산길을 덮어 시야가 좁아졌어요." },
        { t: "meaning", q: "summit의 뜻은?", c: ["산기슭", "산의 정상", "골짜기", "등산 장비"], a: 1, why: "summit은 산의 가장 높은 지점을 뜻해요." },
        { t: "meaning", q: "responsible decision의 뜻은?", c: ["책임감 있는 결정", "충동적인 결정", "위험한 결정", "우연한 결정"], a: 0, why: "responsible은 결과를 고려하고 책임을 다한다는 의미예요." }
      ]
    },
    {
      id: "g5_02", lv: "g5", title: "The Library Without Walls", lx: "800L", ar: "5.4",
      s: ["In a small village, many children have limited access to books.", "A retired teacher named Mrs. Green decides to turn an old van into a mobile library.", "She collects donated books and travels to nearby communities every week.", "Children eagerly gather around the van to borrow their favorite stories.", "Some of them begin writing their own stories and sharing them with their friends.", "Mrs. Green's simple idea creates opportunities for children who once had few books to read."],
      ko: ["작은 마을에는 책을 접할 기회가 제한된 아이들이 많아요.", "그린이라는 은퇴한 선생님은 오래된 승합차를 이동식 도서관으로 바꾸기로 해요.", "그녀는 기증받은 책을 모아 매주 인근 지역사회를 방문해요.", "아이들은 좋아하는 이야기책을 빌리기 위해 승합차 주변에 열심히 모여들어요.", "아이들 중 일부는 직접 이야기를 쓰고 친구들과 나누기 시작해요.", "그린 선생님의 소박한 아이디어는 예전에 읽을 책이 거의 없었던 아이들에게 새로운 기회를 만들어 줘요."],
      w: [["access", "접근 기회"], ["retired", "은퇴한"], ["donate", "기부하다"], ["opportunity", "기회"]],
      q: [
        { t: "blank", q: "Mrs. Green turns an old van into a mobile ___.", c: ["library", "hospital", "restaurant", "museum"], a: 0, why: "승합차를 이동식 도서관으로 바꾸었어요." },
        { t: "meaning", q: "donate의 뜻은?", c: ["판매하다", "구입하다", "기부하다", "교환하다"], a: 2, why: "donate는 대가 없이 물건이나 돈을 기부한다는 뜻이에요." },
        { t: "meaning", q: "limited access to books의 뜻은?", c: ["책을 만드는 능력", "책을 판매하는 기술", "책을 읽는 속도", "책을 접할 제한된 기회"], a: 3, why: "limited access는 접근할 기회가 제한되어 있다는 의미예요." }
      ]
    },
    {
      id: "g6_01", lv: "g6", title: "The Garden on the Rooftop", lx: "870L", ar: "6.0",
      s: ["When a group of students notices the lack of green spaces in their neighborhood, they propose creating a rooftop garden.", "Their principal initially hesitates because the project requires careful planning and regular maintenance.", "The students prepare a detailed proposal explaining the environmental and educational benefits of the garden.", "After the building is checked for safety, local volunteers help them plant vegetables and flowers.", "The garden becomes a place where students can observe nature, conduct experiments, and cooperate with one another.", "Their experience demonstrates that determination and teamwork can transform an ordinary space into something valuable."],
      ko: ["학생들이 동네에 녹지 공간이 부족하다는 사실을 알아차리고 옥상 정원 조성을 제안해요.", "교장 선생님은 이 프로젝트에 신중한 계획과 정기적인 관리가 필요하기 때문에 처음에는 망설여요.", "학생들은 정원의 환경적, 교육적 장점을 설명하는 자세한 제안서를 준비해요.", "건물의 안전을 점검한 후 지역 자원봉사자들이 채소와 꽃을 심는 일을 도와줘요.", "정원은 학생들이 자연을 관찰하고 실험하며 서로 협력할 수 있는 장소가 돼요.", "그들의 경험은 결단력과 협동이 평범한 공간을 가치 있는 곳으로 변화시킬 수 있음을 보여 줘요."],
      w: [["propose", "제안하다"], ["maintenance", "유지 관리"], ["cooperate", "협력하다"], ["transform", "변화시키다"]],
      q: [
        { t: "blank", q: "The project requires careful planning and regular ___.", c: ["entertainment", "maintenance", "competition", "transportation"], a: 1, why: "정원을 지속적으로 운영하려면 정기적인 유지 관리가 필요해요." },
        { t: "meaning", q: "cooperate의 뜻은?", c: ["경쟁하다", "거절하다", "협력하다", "관찰하다"], a: 2, why: "cooperate는 공동의 목표를 위해 함께 노력한다는 뜻이에요." },
        { t: "blank", q: "Teamwork can ___ an ordinary space into something valuable.", c: ["forget", "prevent", "refuse", "transform"], a: 3, why: "transform A into B는 A를 B로 변화시키다는 표현이에요." }
      ]
    },
    {
      id: "g6_02", lv: "g6", title: "A Letter from the Past", lx: "930L", ar: "6.5",
      s: ["While helping her grandfather organize the attic, Hannah discovers a handwritten letter inside an old wooden chest.", "The letter describes her great-grandmother's difficult journey to a new country many decades ago.", "Although she faced poverty and uncertainty, her great-grandmother remained hopeful about building a better future.", "Hannah begins to understand the sacrifices that previous generations made for their families.", "She decides to interview her grandfather and preserve their family history in a digital album.", "Through this experience, Hannah realizes that understanding the past can help people appreciate the present."],
      ko: ["할아버지가 다락방을 정리하는 것을 돕던 해나는 오래된 나무 상자에서 손으로 쓴 편지를 발견해요.", "편지에는 수십 년 전 증조할머니가 새로운 나라로 떠났던 힘든 여정이 묘사되어 있어요.", "증조할머니는 가난과 불확실성에 직면했지만 더 나은 미래를 만드는 데 희망을 잃지 않았어요.", "해나는 이전 세대가 가족을 위해 했던 희생을 이해하기 시작해요.", "그녀는 할아버지를 인터뷰하고 가족의 역사를 디지털 앨범으로 보존하기로 해요.", "이 경험을 통해 해나는 과거를 이해하는 것이 현재의 소중함을 깨닫는 데 도움이 된다는 사실을 알아요."],
      w: [["uncertainty", "불확실성"], ["sacrifice", "희생"], ["generation", "세대"], ["preserve", "보존하다"]],
      q: [
        { t: "blank", q: "Hannah decides to ___ their family history.", c: ["preserve", "destroy", "ignore", "replace"], a: 0, why: "해나는 가족의 역사를 디지털 앨범으로 보존하려고 해요." },
        { t: "meaning", q: "sacrifice의 뜻은?", c: ["보상", "희생", "성공", "경쟁"], a: 1, why: "sacrifice는 소중한 목적을 위해 자신의 이익 등을 포기하는 것을 뜻해요." },
        { t: "meaning", q: "previous generations의 뜻은?", c: ["미래의 세대", "현재의 학생들", "이전 세대", "새로운 기술"], a: 2, why: "previous는 이전의, generations는 세대들이라는 뜻이에요." }
      ]
    },
    {
      id: "mid_01", lv: "mid", title: "The Courage to Speak", lx: "1010L", ar: "7.5",
      s: ["During a classroom discussion, Ethan notices that several students are laughing at a new classmate who speaks with an unfamiliar accent.", "Although he feels uncomfortable about confronting his friends, he recognizes that remaining silent might encourage their behavior.", "He calmly explains that learning a new language requires considerable effort and deserves respect rather than criticism.", "His classmates gradually recognize how their careless remarks may have affected the new student.", "The teacher encourages everyone to reflect on the importance of empathy and cultural diversity.", "Ethan discovers that genuine leadership often begins with the willingness to defend someone who is being treated unfairly."],
      ko: ["교실 토론 중 이선은 몇몇 학생이 낯선 억양으로 말하는 새 친구를 비웃고 있다는 것을 알아차린다.", "친구들에게 맞서는 것이 불편하지만 침묵하는 것이 그들의 행동을 부추길 수 있음을 깨닫는다.", "그는 새로운 언어를 배우는 데 상당한 노력이 필요하며 비판보다는 존중을 받아야 한다고 차분하게 설명한다.", "반 친구들은 자신들의 무심한 말이 새 친구에게 어떤 영향을 미쳤을지 점차 깨닫는다.", "선생님은 모두에게 공감과 문화적 다양성의 중요성을 깊이 생각해 보도록 권한다.", "이선은 진정한 리더십이 부당한 대우를 받는 사람을 기꺼이 보호하려는 마음에서 시작되는 경우가 많음을 발견한다."],
      w: [["confront", "맞서다"], ["considerable", "상당한"], ["empathy", "공감"], ["diversity", "다양성"]],
      q: [
        { t: "blank", q: "Learning a new language requires ___ effort.", c: ["invisible", "accidental", "considerable", "temporary"], a: 2, why: "considerable effort는 상당한 노력을 의미한다." },
        { t: "meaning", q: "empathy의 뜻은?", c: ["타인의 감정을 이해하는 공감", "자신의 성공을 자랑하는 태도", "상대방과 경쟁하는 행동", "자신의 감정을 숨기는 행동"], a: 0, why: "empathy는 다른 사람의 입장과 감정을 이해하는 능력이다." },
        { t: "blank", q: "Genuine leadership often begins with the willingness to ___ someone treated unfairly.", c: ["criticize", "abandon", "ignore", "defend"], a: 3, why: "defend는 부당한 대우를 받는 사람을 보호하거나 옹호한다는 뜻이다." }
      ]
    },
    {
      id: "mid_02", lv: "mid", title: "The Day Without Technology", lx: "1080L", ar: "8.2",
      s: ["When an unexpected power outage interrupts their weekend, Olivia and her brothers initially complain about losing access to their electronic devices.", "Without their usual digital entertainment, they struggle to find interesting ways to spend their time.", "Their mother suggests exploring the neighborhood, playing board games, and preparing dinner together.", "As the afternoon progresses, the children become increasingly engaged in conversations they rarely have during their ordinary routines.", "By the time electricity is restored, they have discovered several enjoyable activities that do not depend on technology.", "Olivia reflects on the importance of maintaining a healthy balance between digital convenience and meaningful human interaction."],
      ko: ["예상치 못한 정전이 주말을 방해하자 올리비아와 형제들은 처음에는 전자기기를 사용할 수 없다는 사실에 불평한다.", "평소의 디지털 오락거리가 없자 그들은 시간을 흥미롭게 보낼 방법을 찾는 데 어려움을 겪는다.", "엄마는 동네를 탐험하고 보드게임을 하며 함께 저녁 식사를 준비하자고 제안한다.", "오후가 지나면서 아이들은 평소 일상에서는 거의 나누지 않던 대화에 점점 더 몰입한다.", "전기가 복구될 무렵 그들은 기술에 의존하지 않는 여러 가지 즐거운 활동을 발견한다.", "올리비아는 디지털 기술의 편리함과 의미 있는 인간관계 사이에서 건강한 균형을 유지하는 것이 중요하다고 생각한다."],
      w: [["outage", "공급 중단"], ["engaged", "몰입한"], ["restore", "복구하다"], ["interaction", "상호작용"]],
      q: [
        { t: "blank", q: "An unexpected power ___ interrupts their weekend.", c: ["source", "outage", "station", "supply"], a: 1, why: "power outage는 전기 공급이 중단되는 정전을 의미한다." },
        { t: "meaning", q: "restore의 뜻은?", c: ["제거하다", "제한하다", "복구하다", "중단하다"], a: 2, why: "restore는 이전의 상태나 기능으로 되돌린다는 뜻이다." },
        { t: "meaning", q: "meaningful human interaction의 뜻은?", c: ["빠른 인터넷 연결", "전자기기 사용", "효율적인 정보 검색", "의미 있는 인간 간의 상호작용"], a: 3, why: "human interaction은 사람들 사이의 교류와 소통을 의미한다." }
      ]
    },
    {
      id: "high_01", lv: "high", title: "Beyond the Algorithm", lx: "1190L", ar: "9.5",
      s: ["While researching artificial intelligence for a school project, Alex becomes fascinated by the extraordinary ability of algorithms to recognize patterns and generate predictions.", "However, his enthusiasm is challenged when he discovers that automated systems can reproduce existing prejudices if their training data contains social biases.", "He investigates how seemingly objective technological decisions may unintentionally disadvantage particular individuals or communities.", "Rather than rejecting artificial intelligence altogether, Alex argues that innovation should be accompanied by transparency, ethical awareness, and human oversight.", "His presentation encourages his classmates to consider whether technological efficiency should ever take priority over fairness and accountability.", "Ultimately, Alex concludes that the true value of technology depends not only on its capabilities but also on the principles that guide its development and application."],
      ko: ["학교 과제를 위해 인공지능을 조사하던 알렉스는 패턴을 인식하고 예측을 생성하는 알고리즘의 놀라운 능력에 매료된다.", "그러나 학습 데이터에 사회적 편향이 포함되어 있으면 자동화 시스템이 기존의 편견을 재생산할 수 있다는 사실을 발견하면서 그의 열정은 새로운 도전에 직면한다.", "그는 겉보기에는 객관적인 기술적 결정이 의도치 않게 특정 개인이나 공동체에 불이익을 줄 수 있는 방식을 조사한다.", "알렉스는 인공지능을 완전히 거부하기보다는 혁신에 투명성, 윤리적 인식, 인간의 감독이 수반되어야 한다고 주장한다.", "그의 발표는 기술적 효율성이 공정성과 책임성보다 우선되어도 되는지를 반 친구들이 생각해 보도록 이끈다.", "결국 알렉스는 기술의 진정한 가치가 기술 자체의 능력뿐 아니라 그 개발과 활용을 이끄는 원칙에도 달려 있다고 결론짓는다."],
      w: [["prejudice", "편견"], ["transparency", "투명성"], ["oversight", "감독"], ["accountability", "책임성"]],
      q: [
        { t: "blank", q: "Automated systems can reproduce existing ___ if their training data contains social biases.", c: ["inventions", "celebrations", "achievements", "prejudices"], a: 3, why: "편향된 학습 데이터는 기존 사회의 편견을 재생산할 수 있다." },
        { t: "meaning", q: "transparency의 문맥상 의미는?", c: ["정보와 의사결정 과정의 투명성", "기술 발전의 속도", "개인정보의 무조건적인 공개", "시스템의 물리적 크기"], a: 0, why: "transparency는 기술의 작동이나 의사결정 과정을 이해하고 검토할 수 있는 투명성을 의미한다." },
        { t: "meaning", q: "accountability의 뜻은?", c: ["경제적 수익성", "결과에 대한 책임성", "정보 처리 속도", "기술적 복잡성"], a: 1, why: "accountability는 자신의 결정과 행동에 대해 설명하고 책임지는 의무를 뜻한다." }
      ]
    },
    {
      id: "high_02", lv: "high", title: "The Price of Progress", lx: "1280L", ar: "10.5",
      s: ["When the local government announces an ambitious development project that promises economic growth, seventeen-year-old Clara initially welcomes the prospect of new employment opportunities in her hometown.", "Nevertheless, her perspective changes after she learns that the proposed construction could threaten a wetland ecosystem supporting numerous species of plants and migratory birds.", "Recognizing the complexity of the situation, Clara consults environmental researchers, local business owners, and residents whose livelihoods might be affected by the decision.", "Through these conversations, she discovers that economic development and environmental conservation need not be mutually exclusive if policymakers are willing to consider sustainable alternatives.", "She submits a carefully researched proposal advocating responsible development, ecological protection, and meaningful participation from the surrounding community.", "Although the final outcome remains uncertain, Clara demonstrates that informed and responsible citizenship can genuinely influence public decisions."],
      ko: ["지역 정부가 경제 성장을 약속하는 야심찬 개발 사업을 발표하자, 열일곱 살 클라라는 처음에는 고향에 새로운 일자리가 생길 가능성을 반긴다.", "그러나 제안된 공사가 수많은 식물과 철새를 지탱하는 습지 생태계를 위협할 수 있다는 사실을 알고 나서 그녀의 관점은 바뀐다.", "상황의 복잡성을 인식한 클라라는 환경 연구자, 지역 사업가, 그리고 결정으로 생계가 영향을 받을 수 있는 주민들을 찾아간다.", "이러한 대화를 통해 그녀는 정책 입안자들이 지속 가능한 대안을 검토할 의지가 있다면 경제 개발과 환경 보전이 반드시 배타적일 필요는 없다는 것을 발견한다.", "그녀는 책임 있는 개발, 생태 보호, 그리고 지역 사회의 실질적인 참여를 주장하는 신중하게 조사된 제안서를 제출한다.", "비록 최종 결과는 아직 불확실하지만, 클라라는 정보를 갖춘 책임 있는 시민의 참여가 공공의 결정에 실제로 영향을 줄 수 있음을 보여 준다."],
      w: [["prospect", "전망·가능성"], ["ecosystem", "생태계"], ["mutually exclusive", "서로 배타적인"], ["advocate", "옹호하다·주장하다"]],
      q: [
        { t: "blank", q: "The proposed construction could threaten a wetland ___.", c: ["festival", "ecosystem", "furniture", "magazine"], a: 1, why: "습지 생태계(ecosystem)가 위협받을 수 있다는 내용이다." },
        { t: "meaning", q: "mutually exclusive의 뜻은?", c: ["서로 협력하는", "서로 반대되는", "서로 배타적인", "서로 비슷한"], a: 2, why: "mutually exclusive는 둘이 동시에 성립할 수 없다는 뜻이다." },
        { t: "blank", q: "Clara demonstrates that responsible citizenship can ___ public decisions.", c: ["ignore", "postpone", "replace", "influence"], a: 3, why: "영향을 주다(influence)가 문맥에 맞는다." }
      ]
    }
  ];

  const byId = (id) => BOOKS.find((b) => b.id === id);
  const lvOf = (id) => LEVELS.find((l) => l.id === id) || LEVELS[0];
  const readKey = (id) => "en:" + id;
  const isRead = (id) => (OL.records().read || []).indexOf(readKey(id)) >= 0;

  /* ---------- 목록 ---------- */
  function view(lvId) {
    const cur = lvId || "prek";
    const L = lvOf(cur);
    const list = BOOKS.filter((b) => b.lv === cur);
    const done = BOOKS.filter((b) => isRead(b.id)).length;
    const body = `
      <div class="pg-hero"><span class="ph-kicker">AMERICAN LEVELED READING</span>
        <h1>영어도서관</h1>
        <p>Pre-K부터 High까지 레벨별 AI 영어책 ${BOOKS.length}권을 앱에서 바로 읽고 듣고 풀어요. Lexile · AR 지수까지 함께 봅니다.</p>
      </div>
      <div class="kpi-row">
        <div class="kpi"><b>${BOOKS.length}</b><small>읽을 수 있는 책</small></div>
        <div class="kpi"><b>${done}</b><small>읽은 책</small></div>
        <div class="kpi"><b>${LEVELS.length}</b><small>미국식 레벨</small></div>
      </div>
      <div class="pill-row">
        <a class="pill" href="#/english/phonics">파닉스 · 알파블록스 순서</a>
        <a class="pill" href="#/english/videos">레벨별 낭독 영상</a>
        <a class="pill" href="#/library">추천 원서·무료 사이트</a>
      </div>
      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">레벨 고르기</h2><p class="sec-desc">지금 읽기 편한 단계부터 시작하세요</p></div></div>
        <div class="lv-grid">
          ${LEVELS.map((l) => {
            const n = BOOKS.filter((b) => b.lv === l.id).length;
            const d = BOOKS.filter((b) => b.lv === l.id && isRead(b.id)).length;
            return `<a class="lv-card ${l.id === cur ? "is-on" : ""}" href="#/english/${l.id}">
              <span class="lv-top"><b>${l.name}</b><span>${l.ko}</span></span>
              <span class="lv-meta">Lexile ${l.lx} · AR ${l.ar}</span>
              <span class="lv-bar"><i style="width:${n ? Math.round((d / n) * 100) : 0}%;background:${l.color}"></i></span>
            </a>`;
          }).join("")}
        </div>
      </div>
      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">${L.name} · ${L.ko}</h2><p class="sec-desc">Lexile ${L.lx} · AR ${L.ar} · ${list.length}권</p></div></div>
        <div class="card">
          ${list.map((b) => `<div class="book-card" style="padding:10px 0;border-bottom:1px dashed var(--line)">
            <span class="bk-cover" style="background:linear-gradient(150deg,${L.color},${L.color}bb)"><b>${esc(b.title.split(" ").slice(0, 2).join(" "))}</b><em>${esc(b.lx)}</em></span>
            <div class="bk-body">
              <b>${esc(b.title)}</b>
              <div class="bk-meta">Lexile ${esc(b.lx)} · AR ${esc(b.ar)} · ${b.s.length}문장 · 퀴즈 ${b.q.length}문항</div>
              <div class="bk-acts">
                <a class="mini-btn pri" href="#/english/book/${b.id}" style="text-decoration:none">읽고 배우기 ${I.chev}</a>
                <button class="mini-btn ${isRead(b.id) ? "on" : ""}" data-act="read" data-bid="${readKey(b.id)}">${isRead(b.id) ? I.check + " 읽었어요" : "읽은 책 표시"}</button>
              </div>
            </div>
          </div>`).join("")}
        </div>
      </div>
      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">${L.name} 낭독 영상</h2><p class="sec-desc">앱 안에서 바로 재생</p></div><a class="sec-more" href="#/english/videos">모두 보기</a></div>
        ${window.OLMedia.videoGrid(OLMedia.VIDEOS["en_" + cur] || OLMedia.VIDEOS.en_g1)}
      </div>`;
    return { header: OL.headerHTML({ plain: true, title: "영어도서관" }), body, section: "home" };
  }

  /* ---------- 책 읽기 ---------- */
  let es = null; // 학습 세션

  function viewBook(id) {
    const b = byId(id);
    if (!b) return view();
    const L = lvOf(b.lv);
    const read = isRead(b.id);
    const body = `
      <div class="reader">
        <div class="reader-cover" style="background:linear-gradient(150deg,${L.color},${L.color}cc)">
          <span class="rc-lv">${L.name} · LEVELED READER</span>
          <h1>${esc(b.title)}</h1>
          <span class="rc-lx"><span>Lexile ${esc(b.lx)}</span><span>AR ${esc(b.ar)}</span><span>${b.s.length}문장</span></span>
        </div>
        <div class="sent-list" id="sentList">
          <div style="display:flex;gap:8px;margin-bottom:6px;flex-wrap:wrap">
            <button class="mini-btn" data-act="en-ko-all">한국어 뜻 모두 보기</button>
            <button class="mini-btn" data-act="en-read-all">전체 듣기 ${I.sound}</button>
          </div>
          <div class="tts-opts" data-first="${esc(b.s[0] || "")}">
            <button data-act="en-tts-opt" data-mode="normal">${I.sound} 보통</button>
            <button data-act="en-tts-opt" data-mode="slow">🐢 느리게</button>
            <button data-act="en-tts-opt" data-mode="3">🔁 3회</button>
            <button data-act="en-tts-opt" data-mode="5">🔁 5회</button>
          </div>
          ${b.s.map((s, i) => `<div class="sent">
            <span class="sn">${i + 1}</span>
            <span class="st"><span class="en">${esc(s)}</span><span class="ko" hidden>${esc(b.ko[i] || "")}</span></span>
            <button class="spk" data-act="en-tts" data-text="${esc(s)}" aria-label="문장 ${i + 1} 듣기">${I.sound}</button>
            <button class="spk" data-act="en-ko" data-i="${i}" aria-label="한국어 뜻 보기" style="background:#fff;border-color:var(--line);color:var(--sub)">뜻</button>
          </div>`).join("")}
        </div>
      </div>

      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">오늘의 단어 ${b.w.length}개</h2><p class="sec-desc">눌러서 발음 듣기</p></div></div>
        <div class="word-grid">
          ${b.w.map(([w, m]) => `<div class="word-chip"><b>${esc(w)}</b><span>${esc(m)}</span>
            <button data-act="en-tts" data-text="${esc(w)}">${I.sound} 발음</button></div>`).join("")}
        </div>
      </div>

      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">말해보카식 학습</h2><p class="sec-desc">빈칸 · 뜻 · 따라 말하기</p></div></div>
        <div class="card" style="text-align:center;padding:18px 14px">
          <p style="font-size:13px;color:var(--ink2);line-height:1.6">이 책으로 <b>${b.q.length + 1}문제</b>를 풀어요.<br>문장 속 빈칸에 맞는 단어, 단어의 뜻, 그리고 듣고 따라 말하기.</p>
          <button class="sq-next" style="margin-top:12px" data-act="en-study" data-bid="${b.id}">학습 시작하기</button>
        </div>
      </div>

      <div class="section">
        <div class="sec-head"><h2 class="sec-title">이 레벨의 낭독 영상</h2></div>
        ${window.OLMedia.videoGrid(OLMedia.VIDEOS["en_" + b.lv] || OLMedia.VIDEOS.en_g1, "two")}
      </div>

      <div class="section">
        <div class="card" style="display:flex;gap:8px">
          <button class="mini-btn ${read ? "on" : ""}" data-act="read" data-bid="${readKey(b.id)}" style="flex:1">${read ? I.check + " 읽었어요" : "읽은 책으로 표시"}</button>
          <a class="mini-btn" href="#/english/${b.lv}" style="flex:1;text-align:center;text-decoration:none">목록으로</a>
        </div>
      </div>`;
    return { header: OL.headerHTML({ plain: true, title: b.title }), body, section: "home" };
  }

  function viewStudy(id) {
    const b = byId(id);
    if (!b) return view();
    const steps = b.q.length + 1;
    const i = es ? es.i : 0;
    const item = b.q[i];
    const head = `<div class="sq-step">${Array.from({ length: steps }).map((_, k) => `<i class="${k <= i ? "on" : ""}"></i>`).join("")}</div>`;
    let inner;
    if (!item) {
      /* 따라 말하기 단계 */
      const line = b.s[Math.min(b.s.length - 1, i - b.q.length)] || b.s[0];
      inner = `<div class="sq-kind">따라 말하기 · ${i + 1}/${steps}</div>
        <div class="sq-trace"><div class="tr-en">${esc(line)}</div>
          <div style="font-size:12px;color:var(--sub);margin-top:4px">${esc(b.ko[0] || "")}</div>
          <button class="tr-btn" data-act="en-tts" data-text="${esc(line)}">${I.sound} 원어민 발음 듣기</button>
          <div style="margin-top:8px;font-size:11.5px;color:var(--sub)">듣고 똑같이 소리 내어 세 번 읽어 보세요.</div>
        </div>
        <button class="sq-next" data-act="en-finish" data-bid="${b.id}">학습 마치기</button>`;
    } else {
      inner = `<div class="sq-kind">${item.t === "blank" ? "빈칸에 알맞은 단어" : "뜻 고르기"} · ${i + 1}/${steps}</div>
        <div class="sq-q">${esc(item.q).replace(/___/g, "<u>&nbsp;&nbsp;&nbsp;&nbsp;</u>")}</div>
        ${item.c.map((c, k) => {
          const cls = es && es.picked != null ? (k === item.a ? "ok" : k === es.picked ? "no" : "") : "";
          return `<button class="choice ${cls}" data-act="en-pick" data-i="${k}"><span class="cn">${k + 1}</span><span>${esc(c)}</span></button>`;
        }).join("")}
        ${es && es.picked != null ? `<div class="sq-why">${es.picked === item.a ? "정답이에요. " : "아쉬워요. "}${esc(item.why || "")}</div>
          <button class="sq-next" data-act="en-next">다음 문제</button>` : ""}`;
    }
    const body = `<div class="pg-hero orange"><span class="ph-kicker">SPEAKING & VOCAB</span><h1>${esc(b.title)}</h1><p>말해보카식 학습 · ${steps}문제</p></div>
      <div class="study-q">${head}${inner}</div>
      <div class="section"><div class="card" style="display:flex;gap:8px">
        <button class="mini-btn" data-act="en-quit" data-bid="${b.id}" style="flex:1">그만두기</button>
        <button class="mini-btn" data-act="en-tts" data-text="${esc(b.s[0])}" style="flex:1">${I.sound} 첫 문장 듣기</button>
      </div></div>`;
    return { header: OL.headerHTML({ plain: true, title: "학습" }), body, section: "home" };
  }

  /* ---------- 파닉스 ---------- */
  const PHON = [
    { s: "s", w: ["sun", "sit", "six"], k: "스" }, { s: "a", w: ["cat", "map", "bag"], k: "애" },
    { s: "t", w: ["top", "ten", "hat"], k: "트" }, { s: "p", w: ["pig", "pan", "cup"], k: "프" },
    { s: "i", w: ["sit", "pin", "big"], k: "이" }, { s: "n", w: ["net", "sun", "run"], k: "느" },
    { s: "m", w: ["man", "mop", "swim"], k: "므" }, { s: "d", w: ["dog", "red", "bed"], k: "드" },
    { s: "sh", w: ["ship", "fish", "shop"], k: "쉬" }, { s: "ch", w: ["chip", "chair", "much"], k: "치" },
    { s: "ee", w: ["see", "tree", "green"], k: "이~" }, { s: "oa", w: ["boat", "coat", "road"], k: "오우" }
  ];

  function viewPhonics() {
    const body = `<div class="pg-hero green"><span class="ph-kicker">PHONICS · LEVEL 1~5</span><h1>파닉스</h1>
      <p>알파블록스가 쓰는 순서 그대로, 소리 → 낱말 → 문장으로 익혀요.<br>영상은 앱 안에서 바로 재생됩니다.</p></div>

      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">파닉스 영상 강의</h2><p class="sec-desc">누르면 이 화면에서 재생</p></div></div>
        ${window.OLMedia.videoGrid(OLMedia.VIDEOS.phonics)}
      </div>

      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">소리 카드 12개</h2><p class="sec-desc">눌러서 낱말 발음 듣기</p></div></div>
        <div class="hj-grid">
          ${PHON.map((p) => `<div class="hj-card" data-phon="${esc(p.s)}">
            <div class="hc">${esc(p.s)}</div><div class="he">${esc(p.k)}</div>
            <div class="hm">${p.w.map(esc).join(" · ")}</div>
            <button class="mini-btn" data-act="en-tts" data-text="${esc(p.w.join(", "))}" style="margin-top:5px;font-size:10.5px">${I.sound} 듣기</button>
          </div>`).join("")}
        </div>
      </div>

      <div class="section">
        <div class="sec-head"><div><h2 class="sec-title">알파블록스 Level 1~5 학습 순서</h2><p class="sec-desc">같은 순서로 앱에서 소리 카드와 함께</p></div></div>
        ${OLMedia.ALPHABLOCKS.map((a) => `<div class="card" style="border-left:5px solid ${a.color}">
          <div class="card-h"><span class="badge-lv" style="background:${a.color}1a;color:${a.color}">Level ${a.lv}</span><h2>${esc(a.name)}</h2><span class="ch-desc">${esc(a.dur)}</span></div>
          <p style="font-size:12.5px;color:var(--ink2);line-height:1.55">${esc(a.goal)}</p>
          <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
            <a class="mini-btn" href="#/english/book/${BOOKS.find((b) => b.lv === (a.lv <= 2 ? "prek" : a.lv === 3 ? "k" : a.lv === 4 ? "g1" : "g2")).id}" style="text-decoration:none">이 순서로 책 읽기 ${I.chev}</a>
            <a class="mini-btn" href="https://www.youtube.com/watch?v=${a.id}" target="_blank" rel="noopener noreferrer" style="text-decoration:none">알파블록스 원본 ${I.ext}</a>
          </div>
          <p style="margin-top:7px;font-size:11px;color:var(--sub);line-height:1.5">※ 알파블록스 공식 채널은 다른 사이트에서의 재생을 막아 두어, 앱 안 재생이 되지 않습니다. 그래서 같은 순서의 소리·낱말 학습을 위 소리 카드와 파닉스 영상으로 준비했어요.</p>
        </div>`).join("")}
      </div>`;
    return { header: OL.headerHTML({ plain: true, title: "파닉스" }), body, section: "home" };
  }

  function viewVideos(lv) {
    const cur = lv || "prek";
    const body = `<div class="pg-hero navy"><span class="ph-kicker">READ-ALOUD · STORY</span><h1>레벨별 낭독 영상</h1>
      <p>미국 교실에서 쓰는 그림책·챕터북 낭독을 앱에서 바로 봐요.</p></div>
      <div class="pill-row en-lv-row">${LEVELS.map((l) => `<a class="pill ${l.id === cur ? "is-on" : ""}" href="#/english/videos/${l.id}">${l.name}</a>`).join("")}</div>
      <div class="section">${window.OLMedia.videoGrid(OLMedia.VIDEOS["en_" + cur] || OLMedia.VIDEOS.en_g1)}</div>
      <div class="section"><div class="card"><h2 style="font-size:14px;font-weight:850;margin-bottom:6px">같이 보면 좋은 다른 레벨</h2>
        ${LEVELS.filter((l) => l.id !== cur).slice(0, 5).map((l) => `<a class="pill" href="#/english/videos/${l.id}" style="margin:4px 4px 0 0;display:inline-block">${l.name}</a>`).join("")}
      </div></div>`;
    return { header: OL.headerHTML({ plain: true, title: "낭독 영상" }), body, section: "home" };
  }

  /* ---------- 핸들러 ---------- */
  Object.assign(window.OLH, {
    "en-ko": (t) => {
      const row = t.closest(".sent");
      const ko = row && row.querySelector(".ko");
      if (ko) ko.hidden = !ko.hidden;
      return true;
    },
    "en-ko-all": (t) => {
      const list = document.getElementById("sentList");
      if (!list) return true;
      const kos = list.querySelectorAll(".ko");
      const show = Array.from(kos).some((k) => k.hidden);
      kos.forEach((k) => { k.hidden = !show; });
      t.textContent = show ? "한국어 뜻 모두 숨기기" : "한국어 뜻 모두 보기";
      return true;
    },
    "en-tts": (t) => { OL.speak(t.dataset.text || ""); return true; },
    "en-tts-opt": (t) => {
      const box = t.closest(".tts-opts");
      const text = (window.OLSAY && window.OLSAY.last && window.OLSAY.last()) || (box ? box.dataset.first : "") || "";
      if (!text) { OL.toast("먼저 문장의 발음 버튼을 눌러 주세요"); return true; }
      const mode = t.dataset.mode;
      if (window.OLSAY) window.OLSAY.say(text, { slow: mode === "slow", repeat: mode === "3" ? 3 : mode === "5" ? 5 : 1 });
      else OL.speak(text);
      return true;
    },
    "en-read-all": () => {
      const list = document.getElementById("sentList");
      if (!list) return true;
      const lines = Array.from(list.querySelectorAll(".en")).map((e) => e.textContent);
      lines.forEach((l, i) => setTimeout(() => OL.speak(l), i * 2600));
      return true;
    },
    "en-study": (t) => {
      es = { bid: t.dataset.bid, i: 0, picked: null };
      OL.go("#/english/study/" + t.dataset.bid);
      return true;
    },
    "en-pick": (t) => {
      if (!es || es.picked != null) return true;
      es.picked = Number(t.dataset.i);
      OL.render();
      return true;
    },
    "en-next": () => { if (es) { es.i++; es.picked = null; OL.render(); } return true; },
    "en-finish": (t) => {
      const bid = t.dataset.bid;
      if (bid && !isRead(bid)) { OL.records().read.push(readKey(bid)); OL.save(); }
      es = null;
      OL.toast("학습을 마쳤어요 · 읽은 책에 담았습니다");
      OL.go("#/english/book/" + bid);
      return true;
    },
    "en-quit": (t) => { es = null; OL.go("#/english/book/" + (t.dataset.bid || "")); return true; }
  });

  window.OLEnglish = { LEVELS, BOOKS, view, viewBook, viewStudy, viewPhonics, viewVideos, byId };
})();
