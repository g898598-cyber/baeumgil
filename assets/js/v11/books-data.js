/* ==========================================================
   삼둥올백 v11 — 도서관 책 (앱에서 바로 읽는 창작 동화·영영책)
   · 단계(1~6)마다 한글 2권 + 영어 2권, 각 4쪽 + 독후 질문 3개
   · 모든 글은 삼둥올백을 위해 새로 쓴 창작물입니다.
   ========================================================== */
window.OLV11BOOKS = {
  levels: [
    { n: 1, name: "유아", desc: "그림처럼 읽는 짧은 이야기" },
    { n: 2, name: "초1~2", desc: "한 문장씩 또박또박" },
    { n: 3, name: "초3~4", desc: "이야기 속 마음 읽기" },
    { n: 4, name: "초5~6", desc: "생각을 넓히는 이야기" },
    { n: 5, name: "중등", desc: "청소년의 마음과 관계" },
    { n: 6, name: "고등", desc: "삶을 돌아보는 문장" }
  ],
  books: [
    /* ---------- 1단계 ---------- */
    {
      id: "k1a", lang: "ko", level: 1, emoji: "🌙", color: "#4B6BD6",
      title: "달빛 우체국", blurb: "아기 토끼가 달님에게 편지를 썼어요.",
      pages: [
        { t: "1쪽", p: "숲속 우체국에 아기 토끼가 왔어요. \"달님에게 편지를 보내고 싶어요.\" 토끼는 짧은 편지를 썼어요." },
        { t: "2쪽", p: "부엉이 우체부가 편지를 받았어요. \"달님은 아주 높이 계시는데…\" 부엉이는 날개를 폈어요." },
        { t: "3쪽", p: "부엉이는 높은 나무 위에 편지를 놓았어요. 달님이 살짝 내려와 편지를 읽었어요. \"고마워, 토끼야.\"" },
        { t: "4쪽", p: "다음 날 아침, 토끼의 창가에 반짝이는 이슬이 놓여 있었어요. 달님이 보낸 답장이었어요." }
      ],
      qs: ["토끼는 누구에게 편지를 보냈나요?", "부엉이는 편지를 어디에 놓았나요?", "달님의 답장은 무엇이었나요?"]
    },
    {
      id: "k1b", lang: "ko", level: 1, emoji: "🌈", color: "#E08A3C",
      title: "무지개 목욕", blurb: "비 온 뒤, 숲속 친구들이 목욕을 해요.",
      pages: [
        { t: "1쪽", p: "비가 그쳤어요. 하늘에 무지개가 떴어요. 개구리가 \"무지개로 목욕하자!\" 하고 말했어요." },
        { t: "2쪽", p: "오리는 빨간 물을 찾았어요. 토끼는 노란 물을 찾았어요. 다람쥐는 초록 물을 찾았어요." },
        { t: "3쪽", p: "친구들은 한 줄로 서서 무지개 물을 머리에 부었어요. 모두 알록달록해졌어요." },
        { t: "4쪽", p: "해가 지자 무지개는 사라졌어요. 하지만 친구들의 웃음은 오래 남았어요." }
      ],
      qs: ["무지개는 언제 떴나요?", "누가 빨간 물을 찾았나요?", "친구들은 왜 알록달록해졌나요?"]
    },
    {
      id: "e1a", lang: "en", level: 1, emoji: "⭐", color: "#6B4FD6",
      title: "The Little Star Who Lost Her Hat", blurb: "A tiny star looks for her lost hat.",
      pages: [
        { t: "Page 1", p: "Little Star had a red hat. One windy night, the hat flew away. \"Oh no!\"", tr: "작은 별에게 빨간 모자가 있었어요. 바람 부는 밤에 모자가 날아갔어요." },
        { t: "Page 2", p: "She looked on the moon. She looked in the clouds. No hat.", tr: "달 위를 찾아보고 구름 속도 찾아봤지만 모자가 없었어요." },
        { t: "Page 3", p: "A little bird had the hat. It was a warm bed for her eggs.", tr: "작은 새가 그 모자를 가지고 있었어요. 새의 알들에게 따뜻한 침대가 되었지요." },
        { t: "Page 4", p: "\"Keep it,\" said Little Star. She smiled, and the sky was bright.", tr: "\"그대로 가져.\" 작은 별이 웃자 하늘이 환해졌어요." }
      ],
      qs: ["What color was the hat?", "Who found the hat?", "Why did the star let the bird keep it?"]
    },
    {
      id: "e1b", lang: "en", level: 1, emoji: "☁️", color: "#4E9CD6",
      title: "Momo the Cloud", blurb: "A small cloud learns to make rain.",
      pages: [
        { t: "Page 1", p: "Momo is a small cloud. All day, she floats in the blue sky.", tr: "모모는 작은 구름이에요. 하루 종일 파란 하늘을 떠다녀요." },
        { t: "Page 2", p: "The flowers are thirsty. \"Please help us,\" they say.", tr: "꽃들이 목말라요. \"우리를 도와줘.\"라고 말해요." },
        { t: "Page 3", p: "Momo takes a deep breath. She grows big and gray. Then — drip, drip, drop!", tr: "모모는 깊게 숨을 쉬어요. 크고 회색으로 변하면 — 똑, 똑, 똑!" },
        { t: "Page 4", p: "The flowers drink and bloom. Momo is small and white again. \"Thank you!\"", tr: "꽃들이 물을 마시고 피어나요. 모모는 다시 작고 하얘졌어요." }
      ],
      qs: ["What is Momo?", "Why are the flowers thirsty?", "What happens when Momo grows big and gray?"]
    },

    /* ---------- 2단계 ---------- */
    {
      id: "k2a", lang: "ko", level: 2, emoji: "🚲", color: "#2E8B6F",
      title: "지우의 첫 자전거", blurb: "보조바퀴를 떼던 날의 이야기.",
      pages: [
        { t: "1쪽", p: "지우는 여섯 살이 되던 날 보조바퀴를 떼었어요. 아빠가 뒤를 잡고, 지우는 페달을 밟았어요." },
        { t: "2쪽", p: "자전거가 흔들렸어요. 지우는 무서워서 발을 땅에 내렸어요. \"한 번만 더 해 볼래.\" 지우가 말했어요." },
        { t: "3쪽", p: "아빠가 슬그머니 손을 놓았어요. 지우는 그걸 몰랐어요. 바람이 머리카락을 넘겼어요." },
        { t: "4쪽", p: "돌아보니 아빠가 멀리 서 있었어요. 지우는 혼자서 동네를 한 바퀴 돌았어요. 자전거는 생각보다 가벼웠어요." }
      ],
      qs: ["지우는 몇 살에 보조바퀴를 뗐나요?", "지우가 무서웠을 때 어떻게 했나요?", "지우가 혼자 자전거를 탈 수 있었던 까닭은 무엇일까요?"]
    },
    {
      id: "k2b", lang: "ko", level: 2, emoji: "🐱", color: "#B45A26",
      title: "숫자 먹는 고양이", blurb: "숫자를 먹으면 그 수만큼 늘어나는 고양이.",
      pages: [
        { t: "1쪽", p: "골목에 이상한 고양이가 살았어요. 숫자를 먹으면 그 수만큼 고양이가 늘어났어요." },
        { t: "2쪽", p: "고양이가 '2'를 먹으면 두 마리가 되었어요. '3'을 먹으면 세 마리가 되었어요. 골목은 금세 고양이로 가득 찼어요." },
        { t: "3쪽", p: "동네 사람들은 고양이 밥을 나눠 주었어요. 고양이들은 밤마다 쥐를 쫓아 주었어요." },
        { t: "4쪽", p: "어느 날 고양이가 '0'을 먹었어요. 아무 일도 일어나지 않았어요. 고양이는 만족스럽게 하품을 했어요." }
      ],
      qs: ["고양이가 '3'을 먹으면 몇 마리가 되나요?", "동네 사람들은 고양이에게 무엇을 주었나요?", "'0'을 먹으면 왜 아무 일도 일어나지 않았나요?"]
    },
    {
      id: "e2a", lang: "en", level: 2, emoji: "👢", color: "#B23A48",
      title: "Ben's Red Boots", blurb: "Ben wears his boots in every weather.",
      pages: [
        { t: "Page 1", p: "Ben has red boots. He wears them in the rain. He wears them in the sun.", tr: "벤에게는 빨간 장화가 있어요. 비가 와도, 해가 나도 신어요." },
        { t: "Page 2", p: "One day, the boots are too small. Ben is sad. \"I love these boots!\"", tr: "어느 날 장화가 너무 작아졌어요. 벤은 슬펐어요." },
        { t: "Page 3", p: "Mom has an idea. They put the boots in the garden and plant a seed inside.", tr: "엄마가 아이디어를 냈어요. 장화를 정원에 두고 그 안에 씨앗을 심었어요." },
        { t: "Page 4", p: "Soon, a small green plant grows in the red boots. Ben smiles again.", tr: "곧 빨간 장화 안에서 초록 식물이 자랐어요. 벤은 다시 웃었어요." }
      ],
      qs: ["What color are Ben's boots?", "Why is Ben sad?", "What grows in the boots?"]
    },
    {
      id: "e2b", lang: "en", level: 2, emoji: "🔢", color: "#C27510",
      title: "The Number Cat", blurb: "A cat who eats numbers and grows.",
      pages: [
        { t: "Page 1", p: "There is a strange cat on our street. It eats numbers.", tr: "우리 동네에는 이상한 고양이가 있어요. 숫자를 먹어요." },
        { t: "Page 2", p: "When it eats 2, there are two cats. When it eats 3, there are three cats.", tr: "2를 먹으면 두 마리가 되고, 3을 먹으면 세 마리가 돼요." },
        { t: "Page 3", p: "The people give the cats food. The cats catch mice at night.", tr: "사람들이 고양이에게 먹이를 주고, 고양이는 밤에 쥐를 잡아요." },
        { t: "Page 4", p: "One day the cat eats 0. Nothing happens. The cat yawns and sleeps.", tr: "어느 날 고양이가 0을 먹었어요. 아무 일도 일어나지 않았어요." }
      ],
      qs: ["What does the cat eat?", "How many cats are there after it eats 3?", "What happens when it eats 0?"]
    },

    /* ---------- 3단계 ---------- */
    {
      id: "k3a", lang: "ko", level: 3, emoji: "🌊", color: "#2C7DA0",
      title: "바다로 간 씨앗", blurb: "작은 씨앗이 바다를 건너 섬에 도착했어요.",
      pages: [
        { t: "1쪽", p: "민들레 씨앗 하나가 바람에 실려 갔어요. 씨앗은 바다 위를 오래 떠다녔어요. 무섭기도 하고 신기하기도 했어요." },
        { t: "2쪽", p: "파도가 씨앗을 밀어 모래사장에 내려놓았어요. 씨앗은 모래 속에서 겨울을 났어요. 아무도 씨앗을 알아보지 못했어요." },
        { t: "3쪽", p: "봄이 되자 씨앗은 작은 싹을 냈어요. 섬에는 민들레가 없었어요. 처음 보는 노란 꽃에 나비가 모여들었어요." },
        { t: "4쪽", p: "그해 가을, 씨앗의 후손들이 섬 전체에 노란 꽃을 피웠어요. 씨앗은 이제 '섬의 첫 민들레'가 되었어요." }
      ],
      qs: ["씨앗은 어떻게 섬에 도착했나요?", "씨앗은 겨울을 어디서 났나요?", "섬에 어떤 변화가 생겼나요?"]
    },
    {
      id: "k3b", lang: "ko", level: 3, emoji: "🍲", color: "#8A5A2B",
      title: "할머니의 된장 비밀", blurb: "된장독 속에 숨은 시간 이야기.",
      pages: [
        { t: "1쪽", p: "할머니는 마당의 장독을 아주 아끼셨어요. \"이 안에는 시간이 들어 있단다.\" 할머니가 말했어요." },
        { t: "2쪽", p: "수민이는 장독 뚜껑을 열었다가 혼났어요. 된장에서는 이상한 냄새가 났어요. 수민이는 실망했어요." },
        { t: "3쪽", p: "여름이 지나고 가을이 되자 된장 맛이 달라졌어요. 할머니는 \"기다림이 맛을 만든다\"고 하셨어요." },
        { t: "4쪽", p: "수민이는 그제야 알았어요. 장독이 조금씩 익어 가는 동안, 자신도 조금씩 자라고 있었다는 걸요." }
      ],
      qs: ["할머니는 장독 안에 무엇이 들었다고 했나요?", "수민이는 처음에 된장에 대해 어떻게 느꼈나요?", "수민이는 무엇을 깨달았나요?"]
    },
    {
      id: "e3a", lang: "en", level: 3, emoji: "🌱", color: "#2E8B57",
      title: "The Seed That Sailed", blurb: "A tiny seed crosses the sea to a new island.",
      pages: [
        { t: "Page 1", p: "A dandelion seed rode the wind for many days. It crossed the sea, afraid and excited at the same time.", tr: "민들레 씨앗이 며칠 동안 바람을 타고 바다를 건넜어요. 무섭기도 하고 신나기도 했지요." },
        { t: "Page 2", p: "A wave pushed it onto a sandy beach. The seed slept under the sand all winter. Nobody knew it was there.", tr: "파도가 씨앗을 모래사장에 밀어 올렸어요. 씨앗은 겨울 내내 모래 속에서 잠들어 있었어요." },
        { t: "Page 3", p: "In spring, it made a small green shoot. There were no dandelions on the island. Butterflies came to the new yellow flower.", tr: "봄이 되자 작은 싹이 났어요. 섬에는 민들레가 없었어요. 나비들이 노란 꽃을 찾아왔어요." },
        { t: "Page 4", p: "By autumn, its children covered the island with yellow. The little seed had become the island's first dandelion.", tr: "가을이 되자 씨앗의 아이들이 섬을 노랗게 덮었어요. 작은 씨앗은 섬의 첫 민들레가 되었어요." }
      ],
      qs: ["How did the seed cross the sea?", "Where did the seed spend the winter?", "How did the island change?"]
    },
    {
      id: "e3b", lang: "en", level: 3, emoji: "🕰️", color: "#7A5AA6",
      title: "The Shop That Sells Time", blurb: "A shop where you can buy a little more time.",
      pages: [
        { t: "Page 1", p: "At the end of the alley, there is a small shop. It does not sell candy or toys. It sells time.", tr: "골목 끝에 작은 가게가 있어요. 과자도 장난감도 팔지 않고, 시간을 팔아요." },
        { t: "Page 2", p: "A boy buys ten minutes to finish his drawing. An old man buys one hour to call his daughter.", tr: "한 소년은 그림을 끝내려고 10분을 사고, 한 노인은 딸에게 전화하려고 한 시간을 사요." },
        { t: "Page 3", p: "The shopkeeper smiles. \"Time is the only thing you cannot keep,\" she says. \"You can only use it.\"", tr: "가게 주인이 웃으며 말해요. \"시간은 간직할 수 없는 유일한 것이에요. 쓸 수만 있지요.\"" },
        { t: "Page 4", p: "The boy goes home and finishes his drawing. He did not need the ten minutes after all.", tr: "소년은 집에 돌아가 그림을 끝냈어요. 결국 그 10분은 필요하지 않았어요." }
      ],
      qs: ["What does the shop sell?", "Why does the old man buy an hour?", "What does the shopkeeper say about time?"]
    },

    /* ---------- 4단계 ---------- */
    {
      id: "k4a", lang: "ko", level: 4, emoji: "🚀", color: "#3D4C8A",
      title: "우주정거장의 마지막 저녁", blurb: "지구로 돌아가기 전날, 우주비행사들이 차린 식탁.",
      pages: [
        { t: "1쪽", p: "우주정거장에서 200일을 보낸 세 사람이 내일 지구로 돌아가요. 마지막 저녁, 그들은 특별한 식사를 준비했어요." },
        { t: "2쪽", p: "메뉴는 김치볶음밥이었어요. 물이 둥둥 떠다니는 곳에서 밥을 볶는 일은 쉽지 않았지만, 세 사람은 웃으며 요리했어요." },
        { t: "3쪽", p: "창밖으로 지구가 지나갔어요. 파란 바다와 하얀 구름이 천천히 흘렀어요. 아무도 말하지 않았지만, 모두 같은 생각을 했어요." },
        { t: "4쪽", p: "\"내일 지구에 도착하면 제일 먼저 뭐 할 거야?\" 한 사람이 물었어요. \"엄마한테 안아 달라고 할 거야.\" 모두 웃었어요." }
      ],
      qs: ["세 사람은 우주에서 며칠을 보냈나요?", "마지막 저녁 메뉴는 무엇이었나요?", "세 사람이 창밖을 보며 한 생각은 무엇이었을까요?"]
    },
    {
      id: "k4b", lang: "ko", level: 4, emoji: "🗺️", color: "#0E7C7B",
      title: "열두 살의 지도", blurb: "우리 동네를 내 손으로 그려 보기.",
      pages: [
        { t: "1쪽", p: "여름 방학 숙제는 '우리 동네 지도 그리기'였어요. 하윤이는 골목이 다 비슷해 보여서 싫었어요." },
        { t: "2쪽", p: "하윤이는 자전거를 타고 하루에 한 골목씩 다녀 보았어요. 세탁소 아주머니, 만두 가게 할아버지, 늘 같은 자리의 고양이를 만났어요." },
        { t: "3쪽", p: "지도 위에 글씨가 늘어났어요. '여기서 만두 냄새가 난다', '이 나무 그늘은 시원하다'. 지도는 점점 하윤이만의 것이 되었어요." },
        { t: "4쪽", p: "발표 날, 친구들이 \"우리 동네에 그런 곳이 있었어?\" 하고 물었어요. 하윤이는 처음으로 동네가 좋아졌어요." }
      ],
      qs: ["숙제는 무엇이었나요?", "하윤이는 어떻게 지도를 완성했나요?", "친구들이 놀란 까닭은 무엇인가요?"]
    },
    {
      id: "e4a", lang: "en", level: 4, emoji: "🛰️", color: "#3D4C8A",
      title: "The Last Dinner in Space", blurb: "Three astronauts cook one last meal above Earth.",
      pages: [
        { t: "Page 1", p: "Three astronauts have lived on the space station for 200 days. Tomorrow they go home. Tonight, they cook a special dinner.", tr: "세 우주비행사가 우주정거장에서 200일을 보냈어요. 내일 지구로 돌아갑니다. 오늘 밤 특별한 저녁을 차려요." },
        { t: "Page 2", p: "They make kimchi fried rice. Cooking is hard when water floats in the air, but they laugh and stir together.", tr: "김치볶음밥을 만들어요. 물이 떠다니는 곳에서 요리하기는 어렵지만 함께 웃으며 볶아요." },
        { t: "Page 3", p: "Outside the window, Earth rolls by — blue sea, white clouds, quiet light. No one speaks.", tr: "창밖으로 지구가 지나가요. 파란 바다, 흰 구름, 조용한 빛. 아무도 말하지 않아요." },
        { t: "Page 4", p: "\"What will you do first on Earth?\" one asks. \"Hug my mom,\" says another. They all laugh.", tr: "\"지구에 도착하면 제일 먼저 뭘 할래?\" \"엄마를 안을 거야.\" 모두 웃어요." }
      ],
      qs: ["How long have they stayed in space?", "What do they cook?", "What would they do first on Earth?"]
    },
    {
      id: "e4b", lang: "en", level: 4, emoji: "🧭", color: "#0E7C7B",
      title: "A Map for Twelve", blurb: "A girl draws her neighborhood, one street at a time.",
      pages: [
        { t: "Page 1", p: "The summer homework is to draw a map of our neighborhood. Hana thinks every street looks the same.", tr: "여름 숙제는 우리 동네 지도 그리기예요. 하나는 모든 골목이 똑같아 보여요." },
        { t: "Page 2", p: "She rides her bike down one street a day. She meets the laundry lady, the dumpling grandpa, and the same cat.", tr: "하루에 한 골목씩 자전거를 타요. 세탁소 아주머니, 만두 가게 할아버지, 늘 같은 고양이를 만나요." },
        { t: "Page 3", p: "Words fill the map: \"Dumplings smell here,\" \"This tree is cool.\" The map becomes hers alone.", tr: "지도에 글씨가 늘어나요. \"여기 만두 냄새\", \"이 나무는 시원해\". 지도는 그녀만의 것이 돼요." },
        { t: "Page 4", p: "On presentation day, her friends ask, \"There was a place like that?\" For the first time, Hana likes her neighborhood.", tr: "발표 날 친구들이 물어요. \"그런 곳이 있었어?\" 하나는 처음으로 동네가 좋아졌어요." }
      ],
      qs: ["What is the homework?", "How does Hana finish the map?", "Why do her friends ask questions?"]
    },

    /* ---------- 5단계 ---------- */
    {
      id: "k5a", lang: "ko", level: 5, emoji: "🤖", color: "#5B4B8A",
      title: "교실 뒤편의 로봇", blurb: "말이 없는 전학생이 남긴 작은 고백.",
      pages: [
        { t: "1쪽", p: "2학기 첫날, 교실 뒤에 낯선 학생이 앉았어요. 이름도 말하지 않고 하루 종일 노트북만 두드렸어요." },
        { t: "2쪽", p: "아이들은 그를 '로봇'이라고 불렀어요. 지훈이도 웃으며 그 말을 따라 했어요. 그런데 그날 저녁, 지훈이는 우연히 그의 노트를 보았어요." },
        { t: "3쪽", p: "노트에는 우리 반 친구들의 이름이 가득했어요. 모두에게 건네지 못한 말들이 한 줄씩 적혀 있었어요. '지훈아, 축구 잘한다고 생각해.'" },
        { t: "4쪽", p: "다음 날 지훈이는 먼저 말을 걸었어요. \"축구 같이 볼래?\" 그가 처음으로 웃었어요. 교실 뒤편의 로봇은 사실 아주 다정한 사람이었어요." }
      ],
      qs: ["아이들은 왜 그를 '로봇'이라고 불렀나요?", "노트에 무엇이 적혀 있었나요?", "지훈이는 무엇을 후회했을까요?"]
    },
    {
      id: "k5b", lang: "ko", level: 5, emoji: "📻", color: "#2F6F8F",
      title: "새벽 라디오", blurb: "잠 못 드는 밤을 건너는 목소리.",
      pages: [
        { t: "1쪽", p: "새벽 2시, 나는 늘 라디오를 켜요. 진행자 선생님은 오래된 노래를 틀고 편지를 읽어요." },
        { t: "2쪽", p: "어느 날 편지가 나왔어요. \"시험에 떨어져서 내가 쓸모없는 사람 같아요.\" 내가 쓴 편지는 아니었지만 같은 마음이었어요." },
        { t: "3쪽", p: "선생님은 잠시 조용히 있다가 말했어요. \"씀모없는 사람은 없습니다. 다만 아직 자신을 모를 뿐이죠.\"" },
        { t: "4쪽", p: "다음 날, 나는 처음으로 학원을 빠지고 도서관에 갔어요. 아무것도 해결되지 않았지만, 새벽이 조금 짧아졌어요." }
      ],
      qs: ["나는 왜 새벽에 라디오를 켜나요?", "편지를 쓴 사람은 어떤 마음이었나요?", "진행자의 말이 나에게 어떤 영향을 주었나요?"]
    },
    {
      id: "e5a", lang: "en", level: 5, emoji: "🤖", color: "#5B4B8A",
      title: "The Robot at the Back of the Class", blurb: "The quiet new student had a notebook full of unsent words.",
      pages: [
        { t: "Page 1", p: "On the first day of the new term, a strange student sat at the back. He never spoke. He only typed on his laptop.", tr: "2학기 첫날, 낯선 학생이 뒤에 앉았어요. 말이 없고 노트북만 두드렸어요." },
        { t: "Page 2", p: "The kids called him \"Robot.\" Jihoon laughed and said it too. That evening, Jihoon found the boy's notebook by accident.", tr: "아이들은 그를 '로봇'이라 불렀어요. 지훈이도 웃으며 따라 했어요. 그날 저녁 우연히 그의 노트를 봤어요." },
        { t: "Page 3", p: "The notebook was full of names — messages he never sent. \"Jihoon, I think you are good at soccer.\"", tr: "노트에는 이름이 가득했어요. 보내지 못한 말들. \"지훈아, 너 축구 잘하는 것 같아.\"" },
        { t: "Page 4", p: "The next day, Jihoon spoke first. \"Want to watch a game together?\" The robot smiled. He was never a robot at all.", tr: "다음 날 지훈이가 먼저 말했어요. \"같이 경기 볼래?\" 로봇이 웃었어요. 그는 로봇이 아니었어요." }
      ],
      qs: ["Why did the kids call him Robot?", "What was in the notebook?", "What did Jihoon do the next day?"]
    },
    {
      id: "e5b", lang: "en", level: 5, emoji: "📻", color: "#2F6F8F",
      title: "Radio at 2 A.M.", blurb: "A voice that carries you through a sleepless night.",
      pages: [
        { t: "Page 1", p: "At two in the morning, I always turn on the radio. The host plays old songs and reads letters from listeners.", tr: "새벽 2시, 나는 늘 라디오를 켜요. 진행자는 오래된 노래를 틀고 편지를 읽어요." },
        { t: "Page 2", p: "One night, a letter said: \"I failed the exam. I feel useless.\" It was not my letter, but it was my heart.", tr: "어느 밤 편지에 쓰여 있었어요. \"시험에 떨어졌어요. 쓸모없는 사람 같아요.\" 내 편지는 아니었지만 내 마음이었어요." },
        { t: "Page 3", p: "The host was quiet for a moment. \"No one is useless,\" she said. \"Some of us just do not know ourselves yet.\"", tr: "진행자는 잠시 조용하다가 말했어요. \"쓸모없는 사람은 없어요. 다만 아직 자신을 모를 뿐이죠.\"" },
        { t: "Page 4", p: "The next day, I skipped my academy and went to the library. Nothing was solved, but the night felt shorter.", tr: "다음 날 학원을 빠지고 도서관에 갔어요. 아무것도 해결되지 않았지만 밤이 조금 짧아졌어요." }
      ],
      qs: ["Why does the narrator listen at 2 a.m.?", "What did the letter say?", "What did the narrator do the next day?"]
    },

    /* ---------- 6단계 ---------- */
    {
      id: "k6a", lang: "ko", level: 6, emoji: "🌌", color: "#243B6B",
      title: "우리가 미지수였을 때", blurb: "정답을 정하기 전의 우리에 대하여.",
      pages: [
        { t: "1쪽", p: "고3 교실의 창가 자리는 늘 비어 있었어요. 아무도 앉지 않는 그 자리에서, 나는 매일 같은 질문을 했어요. '나는 무엇이 될 것인가.'" },
        { t: "2쪽", p: "선생님은 수학 시간에 방정식을 풀다가 말했어요. \"미지수는 정해지기 전까지 어떤 값도 될 수 있어. 그게 불안하면서도 가장 자유로운 순간이지.\"" },
        { t: "3쪽", p: "친구들은 하나둘 정답을 정했어요. 의대, 법대, 취업. 나는 아직 몰랐어요. 뒤처지는 것 같아서 자주 창밖을 보았어요." },
        { t: "4쪽", p: "졸업식 날, 나는 그 자리에 앉아 마지막으로 생각했어요. 정답을 빨리 정하는 사람이 이기는 게 아니라고. 우리는 아직 미지수여도 괜찮다고." }
      ],
      qs: ["화자는 매일 무엇을 고민했나요?", "선생님은 미지수를 어떻게 설명했나요?", "화자가 마지막에 깨달은 것은 무엇인가요?"]
    },
    {
      id: "k6b", lang: "ko", level: 6, emoji: "🎼", color: "#6B3A5E",
      title: "푸른 소음", blurb: "소리를 잃은 도시에서 피아노 한 대가 남았다.",
      pages: [
        { t: "1쪽", p: "도시의 모든 소리는 데이터가 되었어요. 사람들은 이어폰을 끼고 걸었고, 새 소리와 발소리는 사라졌어요." },
        { t: "2쪽", p: "나는 폐교된 음악실에서 피아노 한 대를 발견했어요. 건반을 누르자, 낡은 소리가 터졌어요. 소리가 나는 곳에는 늘 누군가 서 있었어요." },
        { t: "3쪽", p: "사람들은 차츰 이어폰을 빼기 시작했어요. 소음을 피하려고 살았지만, 소리 없이는 아무것도 기억할 수 없다는 걸 알았어요." },
        { t: "4쪽", p: "지금도 그 피아노는 그 자리에 있어요. 누군가 건반을 누르면, 도시가 아주 잠깐 조용해지고, 그다음 무언가 살아나요." }
      ],
      qs: ["도시에서 사라진 것은 무엇인가요?", "화자는 어디서 피아노를 찾았나요?", "작품이 말하는 '소음'의 의미는 무엇일까요?"]
    },
    {
      id: "e6a", lang: "en", level: 6, emoji: "🌌", color: "#243B6B",
      title: "When We Were Unknowns", blurb: "On being an unsolved value.",
      pages: [
        { t: "Page 1", p: "The seat by the window in the senior classroom was always empty. Nobody used it. From there, I asked the same question every day: who will I become?", tr: "고3 교실 창가 자리는 늘 비어 있었어요. 그 자리에서 나는 매일 같은 질문을 했어요. '나는 무엇이 될 것인가.'" },
        { t: "Page 2", p: "One day in math class, the teacher said, \"An unknown can be any value until it is solved. That is scary and free at the same time.\"", tr: "수학 시간에 선생님이 말했어요. \"미지수는 정해지기 전까지 어떤 값도 될 수 있어. 불안하면서도 자유롭지.\"" },
        { t: "Page 3", p: "My friends decided one by one — medicine, law, jobs. I still did not know. I watched the window and felt behind.", tr: "친구들은 하나둘 정했어요. 의대, 법대, 취업. 나는 아직 몰랐고 뒤처지는 느낌이었어요." },
        { t: "Page 4", p: "On graduation day, I sat there one last time. Deciding early does not mean winning. It is fine to remain an unknown a little longer.", tr: "졸업식 날 마지막으로 그 자리에 앉았어요. 빨리 정하는 사람이 이기는 게 아니에요. 조금 더 미지수로 있어도 괜찮아요." }
      ],
      qs: ["What question did the narrator ask every day?", "How does the teacher describe an unknown?", "What does the narrator learn at the end?"]
    },
    {
      id: "e6b", lang: "en", level: 6, emoji: "🎹", color: "#6B3A5E",
      title: "Blue Noise", blurb: "In a city that lost its sound, one piano remained.",
      pages: [
        { t: "Page 1", p: "Every sound in the city became data. People walked with earphones. Birdsong and footsteps disappeared.", tr: "도시의 모든 소리가 데이터가 되었어요. 사람들은 이어폰을 끼고 걸었어요. 새 소리와 발소리가 사라졌어요." },
        { t: "Page 2", p: "In an abandoned music room, I found a piano. When I pressed a key, an old sound burst out. People began to stop and listen.", tr: "버려진 음악실에서 피아노를 발견했어요. 건반을 누르자 낡은 소리가 터졌어요. 사람들이 멈춰 서서 들었어요." },
        { t: "Page 3", p: "Slowly, people took out their earphones. We had lived to avoid noise, but without sound we could not remember anything.", tr: "사람들은 차츰 이어폰을 뺐어요. 소음을 피하려 살았지만 소리 없이는 아무것도 기억할 수 없었어요." },
        { t: "Page 4", p: "The piano is still there. When someone presses a key, the city is quiet for a moment — and then something comes alive.", tr: "피아노는 아직 그 자리에 있어요. 누군가 건반을 누르면 도시가 잠깐 조용해지고, 그다음 무언가 살아나요." }
      ],
      qs: ["What disappeared from the city?", "Where did the narrator find the piano?", "What does 'noise' mean in this story?"]
    }
  ]
};
