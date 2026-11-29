/* ==========================================================
   삼둥올백 — 데이터
   · 링크는 2026-11-29 직접 접속(HTTP 200 + 페이지 제목) 확인한 공식 주소만 넣었습니다.
   · 단원명은 2022 개정 교육과정의 '대표 단원'을 학부모용으로 쉽게 풀어 쓴 것입니다.
   ========================================================== */

const CHECKED = "2026-11-29";

/* ---------- 무료 강의 · 교육정보 (실제 확인 링크) ---------- */
const RESOURCES = [
  {
    id: "ebs-primary", title: "EBS 초등", org: "EBS", logo: "ebs",
    url: "https://primary.ebs.co.kr/main/primary",
    free: "수강료 무료", tags: ["회원가입 필요", "대상 초1~6", "교재비 별도"],
    cat: "강의", stage: ["elem"],
    desc: "초1~6학년 전 과목 개념 강의·문제 풀이. 학년과 과목을 고르면 바로 들을 수 있습니다."
  },
  {
    id: "ebs-mid", title: "EBS 중학", org: "EBS", logo: "ebs",
    url: "https://www.ebs.co.kr/mid",
    free: "수강료 무료", tags: ["회원가입 필요", "대상 중1~3", "교육부 지원 프리패스"],
    cat: "강의", stage: ["mid"],
    desc: "EBS 중학프리미엄. 교육부 지원으로 중학생은 프리패스(무료)로 전 과목 내신 강의를 듣습니다. 교재는 별도."
  },
  {
    id: "ebsi", title: "EBSi 수능강의", org: "EBS", logo: "ebs",
    url: "https://www.ebsi.co.kr",
    free: "수강료 무료", tags: ["회원가입 필요", "대상 고1~3", "교재비 별도"],
    cat: "강의", stage: ["high"],
    desc: "국가대표 수능 강의. 수능·모의평가 해설과 과목별 개념 강의를 무료로 제공합니다."
  },
  {
    id: "ebs-onair", title: "EBS 온에어", org: "EBS", logo: "ebs",
    url: "https://www.ebs.co.kr/onair",
    free: "수강료 무료", tags: ["회원가입 불필요", "실시간 방송"],
    cat: "강의", stage: ["kids", "elem", "mid", "high"],
    desc: "TV로 방송되는 EBS 교육 프로그램을 실시간으로. 편성표로 오늘 방영 과목을 확인하세요."
  },
  {
    id: "ebsmath", title: "EBSMath", org: "EBS", logo: "ebs",
    url: "https://www.ebs.co.kr/ebsmath",
    free: "수강료 무료", tags: ["회원가입 필요", "대상 초3~고3"],
    cat: "강의", stage: ["elem", "mid", "high"],
    desc: "수학 개념을 애니메이션·게임·퀴즈로 익히는 수학 전용 사이트. 수포자 첫 단계로 좋습니다."
  },
  {
    id: "ebse", title: "EBS English", org: "EBS", logo: "ebs",
    url: "https://www.ebse.co.kr/apps/main/main.do",
    free: "수강료 무료", tags: ["회원가입 필요", "대상 초3~고3"],
    cat: "영어", stage: ["elem", "mid", "high"],
    desc: "수준별 영어 강의와 학습 콘텐츠. 학년별·수준별로 나뉘어 있어 아이에게 맞는 단계부터 시작할 수 있습니다."
  },
  {
    id: "ebse-fun", title: "EBS English 펀리딩", org: "EBS", logo: "ebs",
    url: "https://www.ebse.co.kr/apps/funReading/funMain.do",
    free: "수강료 무료", tags: ["회원가입 필요", "대상 초1~6", "수준별 도서"],
    cat: "영어", stage: ["kids", "elem"],
    desc: "수준별 영어책 읽기 + 워크북 + 레벨테스트. 파닉스부터 챕터북 전 단계를 무료로 제공합니다."
  },
  {
    id: "ebse-lvl", title: "EBS English 레벨테스트", org: "EBS", logo: "ebs",
    url: "https://www.ebse.co.kr/apps/lvltest/intro.do",
    free: "수강료 무료", tags: ["회원가입 필요", "대상 초3~고3"],
    cat: "영어", stage: ["elem", "mid", "high"],
    desc: "EBS가 제공하는 공식 영어 레벨테스트. 앱의 자체 진단과 함께 비교해 보세요."
  },
  {
    id: "ebse-book", title: "EBS English 원서 읽기", org: "EBS", logo: "ebs",
    url: "https://www.ebse.co.kr/apps/engBook/engBookIntro.do",
    free: "수강료 무료", tags: ["회원가입 필요", "대상 중1~고3"],
    cat: "영어", stage: ["mid", "high"],
    desc: "원서를 읽으며 어휘·독해를 함께 잡는 코너. 리더스 다음 단계로 넘어갈 때 활용하세요."
  },
  {
    id: "edunet", title: "에듀넷 티-클리어", org: "교육부·KERIS", logo: "gov",
    url: "https://www.edunet.net",
    free: "수강료 무료", tags: ["회원가입 필요", "대상 초·중·고", "평가문항"],
    cat: "강의", stage: ["elem", "mid", "high"],
    desc: "학교 수업 자료와 평가문항, 진로 정보를 한곳에. 단원별 학습자료를 내려받을 수 있습니다."
  },
  {
    id: "oxford-owl", title: "Oxford Owl 무료 전자책", org: "Oxford University Press", logo: "oxf",
    url: "https://www.oxfordowl.co.uk/for-home/find-a-book/library-page/",
    free: "무료 전자책", tags: ["회원가입 필요", "대상 3~11세", "PC·태블릿 권장"],
    cat: "영어", stage: ["kids", "elem"],
    desc: "옥스퍼드 리딩트리 계열 전자책을 무료로. 책을 읽어 주는 소리도 함께 들을 수 있습니다."
  },
  {
    id: "storyline", title: "Storyline Online", org: "SAG-AFTRA Foundation", logo: "sto",
    url: "https://storylineonline.net/library/",
    free: "무료 영상", tags: ["회원가입 불필요", "대상 유아~초등", "활동자료 포함"],
    cat: "영어", stage: ["kids", "elem"],
    desc: "배우가 그림책을 읽어 주는 무료 영상과 독후활동 자료. 듣기·흥미 잡기에 가장 좋습니다."
  },
  {
    id: "kice-gumjung", title: "검정고시 기출문제", org: "한국교육과정평가원", logo: "gov",
    url: "https://kice.re.kr/boardCnts/list.do?boardID=1500211&m=030305&s=kice&searchStr=",
    free: "무료 자료", tags: ["회원가입 불필요", "초졸·중졸·고졸", "정답 포함"],
    cat: "검정고시", stage: ["elem", "mid", "high"],
    desc: "초졸·중졸·고졸 검정고시 과목별 문제와 확정 정답. 최근 시험부터 연도별로 받을 수 있습니다."
  },
  {
    id: "sen-alt", title: "서울시교육청 대안교육", org: "서울특별시교육청", logo: "gov",
    url: "https://www.sen.go.kr/www/eduinfo/edumaterial/alternative/alternative_2.jsp",
    free: "무료 정보", tags: ["회원가입 불필요", "지역 서울", "위탁교육기관 42곳"],
    cat: "교육정보", stage: ["elem", "mid", "high"],
    desc: "대안교육 위탁교육기관 현황과 위탁 절차·상담 창구. 2026학년도 기준 42개 기관이 있습니다."
  },
  {
    id: "sen", title: "서울시교육청", org: "서울특별시교육청", logo: "gov",
    url: "https://www.sen.go.kr",
    free: "무료 정보", tags: ["회원가입 불필요", "지역 서울"],
    cat: "교육정보", stage: ["kids", "elem", "mid", "high"],
    desc: "전입·전학, 방과후, 학부모 지원, 각종 교육 정책 안내. 서울 지역 학교 정보의 출발점입니다."
  },
  {
    id: "sll", title: "서울시 평생학습포털", org: "서울특별시", logo: "gov",
    url: "https://sll.seoul.go.kr",
    free: "무료 정보", tags: ["회원가입 필요", "지역 서울", "강좌별 수강료"],
    cat: "교육정보", stage: ["elem", "mid", "high"],
    desc: "자치구 평생학습 강좌를 한 번에 검색. 무료 특강과 저렴한 시민 강좌를 함께 볼 수 있습니다."
  },
  {
    id: "gangnam-lll", title: "강남구 평생학습", org: "강남구청", logo: "gov",
    url: "https://www.gangnam.go.kr/office/longlearn/main.do",
    free: "무료 정보", tags: ["회원가입 필요", "지역 강남구", "강좌별 수강료"],
    cat: "교육정보", stage: ["elem", "mid", "high"],
    desc: "일원·개포·수서·논현글로벌 평생학습센터 강좌. 자곡동의 수서평생학습센터 강좌도 있습니다."
  },
  {
    id: "gangnam-lib", title: "강남구통합도서관", org: "강남문화재단", logo: "lib",
    url: "https://library.gangnam.go.kr/intro/index.do",
    free: "무료 정보", tags: ["회원가입 필요", "지역 강남구", "프로그램·독서"],
    cat: "도서관", stage: ["kids", "elem", "mid", "high"],
    desc: "가까운 구립도서관 자료 검색과 문화프로그램 신청. 어린이 독서 프로그램이 많습니다."
  },
  {
    id: "seoul-lib", title: "서울도서관", org: "서울특별시", logo: "lib",
    url: "https://lib.seoul.go.kr",
    free: "무료 정보", tags: ["회원가입 필요", "지역 서울", "전자책"],
    cat: "도서관", stage: ["elem", "mid", "high"],
    desc: "서울 시민 누구나 무료 전자책·오디오북. 집에서 책을 빌려 읽을 수 있습니다."
  },
  {
    id: "nl", title: "국립중앙도서관", org: "국립중앙도서관", logo: "lib",
    url: "https://www.nl.go.kr",
    free: "무료 정보", tags: ["회원가입 필요", "전국", "전자책·학습자료"],
    cat: "도서관", stage: ["elem", "mid", "high"],
    desc: "전국 도서관 통합 검색과 디지털 자료. 학교 과제 자료를 찾을 때 유용합니다."
  },
  {
    id: "museum", title: "국립중앙박물관", org: "문화체육관광부", logo: "gov",
    url: "https://www.museum.go.kr",
    free: "무료 정보", tags: ["회원가입 불필요", "지역 서울 용산", "관람료 별도"],
    cat: "교육정보", stage: ["kids", "elem", "mid", "high"],
    desc: "상설전시·어린이박물관·교육 프로그램. 초등 가족 체험 학습지로 쓰기 좋습니다."
  },
  {
    id: "science", title: "국립중앙과학관", org: "과학기술정보통신부", logo: "gov",
    url: "https://www.science.go.kr",
    free: "무료 정보", tags: ["회원가입 불필요", "지역 대전", "관람료 별도"],
    cat: "교육정보", stage: ["kids", "elem", "mid"],
    desc: "과학관 전시와 체험 프로그램, 온라인 과학 콘텐츠. 방학 과학 체험 계획에 활용하세요."
  },
  {
    id: "career", title: "커리어넷", org: "한국직업능력연구원", logo: "gov",
    url: "https://www.career.go.kr",
    free: "무료 정보", tags: ["회원가입 불필요", "대상 중·고", "진로검사"],
    cat: "진로", stage: ["mid", "high"],
    desc: "직업정보·학과정보·진로심리검사 무료. 고등 진로·대입 준비의 첫 화면으로 쓰기 좋습니다."
  },
  {
    id: "kmooc", title: "K-MOOC", org: "국가평생교육진흥원", logo: "gov",
    url: "https://www.kmooc.kr",
    free: "수강료 무료", tags: ["회원가입 필요", "대상 고·성인", "일부 학점과정 유료"],
    cat: "강의", stage: ["high"],
    desc: "대학·기관의 온라인 공개강좌. 고등학생은 진로 탐색용으로, 학부모는 자기계발용으로 활용합니다."
  },
  {
    id: "ingang", title: "강남인강(강남구청 인터넷수능방송)", org: "강남구청", logo: "gov",
    url: "https://edu.ingang.go.kr",
    free: "저가 유료", tags: ["회원가입 필요", "지역 강남구", "연 5만원·무료지원 대상 있음"],
    cat: "교육정보", stage: ["mid", "high"],
    desc: "중1~고3 전 과목 인강. 연 5만원이지만 수급자·한부모·차상위 등은 무료 수강 지원을 신청할 수 있습니다."
  },
  {
    id: "yt-ebslearning", title: "EBS Learning (유튜브)", org: "EBS", logo: "yt",
    url: "https://www.youtube.com/@EBSLearning",
    free: "수강료 무료", tags: ["회원가입 불필요", "대상 초·중", "영상"],
    cat: "강의", stage: ["elem", "mid"],
    desc: "EBS 학습 채널. 짧은 개념 영상으로 예습·복습하기 좋습니다."
  },
  {
    id: "yt-ebse", title: "EBS ENGLISH (유튜브)", org: "EBS", logo: "yt",
    url: "https://www.youtube.com/@ebse",
    free: "수강료 무료", tags: ["회원가입 불필요", "대상 초~고", "영상"],
    cat: "영어", stage: ["elem", "mid", "high"],
    desc: "EBS 영어 학습 채널. 듣기·발음·표현 영상을 무료로 반복 재생할 수 있습니다."
  },
  {
    id: "yt-ebskids", title: "EBS 키즈 (유튜브)", org: "EBS", logo: "yt",
    url: "https://www.youtube.com/@ebskids",
    free: "수강료 무료", tags: ["회원가입 불필요", "대상 유아", "영상"],
    cat: "강의", stage: ["kids"],
    desc: "유아 한글·수·동요·동화 영상. 광고 없는 EBS 유아 콘텐츠 위주로 골라 보여 주세요."
  },
  {
    id: "yt-storyline", title: "Storyline Online (유튜브)", org: "SAG-AFTRA Foundation", logo: "yt",
    url: "https://www.youtube.com/@storylineonline",
    free: "무료 영상", tags: ["회원가입 불필요", "대상 유아~초등", "영어 낭독"],
    cat: "영어", stage: ["kids", "elem"],
    desc: "그림책 낭독 영상 모음. 자막과 함께 천천히 들려주는 책이라 듣기 입문에 좋습니다."
  }
];

/* ---------- 과정 · 학년 · 과목 · 단원 ---------- */
const COURSES = {
  kids: {
    id: "kids", name: "유치", tone: "t-int",
    tagline: "놀이로 익히는 한글·수·영어",
    hero: "놀이가 곧 공부예요",
    heroSub: "하루 15분, 엄마와 함께하는 유치 학습",
    grades: [{ id: "k", name: "유치" }],
    subjects: [
      { name: "놀이·동화", color: "#C24A22", bg: "#FDEDE6", icon: "책", tip: "그림책을 읽고 장면을 흉내 내면 어휘가 자연스럽게 늘어납니다.", print: "kids_trace", res: "yt-ebskids",
        units: [["그림책 함께 읽기", "표지를 보고 어떤 이야기일지 먼저 상상해요"], ["역할놀이", "주인공이 되어 대사를 말해 보면 표현력이 자라요"], ["손놀이·동요", "손동작과 함께 노래하면 말 리듬을 익혀요"]] },
      { name: "한글", color: "#1B44B8", bg: "#E9F0FF", icon: "가", tip: "소리부터 익히고 글자를 만나면 훨씬 오래 기억합니다.", print: "kids_hangul", res: "yt-ebskids",
        units: [["자음과 모음 익히기", "ㄱ·ㄴ·ㄷ의 소리와 모양을 함께 익혀요"], ["글자 만들어 보기", "가·나·다처럼 자음과 모음을 붙여 봐요"], ["내 이름 쓰기", "자기 이름부터 쓰면 글자에 애정이 생겨요"]] },
      { name: "수 개념", color: "#0B8A76", bg: "#E2F5F0", icon: "수", tip: "숫자를 쓰기 전에 손으로 세어 보는 경험이 먼저입니다.", print: "kids_count", res: "ebsmath",
        units: [["1~10 세기", "사물을 하나씩 짚으며 소리 내어 세요"], ["많다·적다 비교", "두 그릇에 과일을 담아 어느 쪽이 많은지 말해요"], ["도형 찾기", "동그라미·세모·네모를 집 안에서 찾아보세요"], ["순서와 규칙", "색깔을 번갈아 꿰어 규칙을 만들어요"]] },
      { name: "영어", color: "#B4345F", bg: "#FDEBF1", icon: "A", tip: "알파벳 이름보다 '소리'를 먼저 들려주세요.", print: "eng_bookreport", res: "yt-storyline",
        units: [["알파벳 노래", "노래로 A~Z 이름을 익혀요"], ["색·동물 낱말", "red, cat처럼 짧은 낱말을 그림과 함께"], ["인사 놀이", "Hello / Thank you를 상황 놀이로"]] },
      { name: "초등 입학 준비", color: "#5A46C0", bg: "#EEEAFB", icon: "입", tip: "공부보다 스스로 챙기는 힘이 입학 후 더 오래 갑니다.", print: null, res: "sen",
        units: [["스스로 준비물 챙기기", "가방에 넣을 것을 그림 목록으로 확인해요"], ["바른 자세", "책상에 앉아 10분 집중하는 연습"], ["친구와 인사", "먼저 인사하고 이름을 말하는 연습"]] },
      { name: "창의·미술", color: "#9A6206", bg: "#FFF3D8", icon: "그", tip: "결과보다 과정을 칭찬해 주세요.", print: "kids_trace", res: "yt-ebskids",
        units: [["크레파스 그리기", "오늘 기분을 색으로 표현해요"], ["종이접기", "순서를 기억해 접으면 집중력이 자라요"], ["자연물 만들기", "산책하며 주운 잎으로 작품을 만들어요"]] }
    ]
  },

  elem: {
    id: "elem", name: "초등", tone: "t-elem",
    tagline: "1~6학년 교과·기초",
    hero: "초등 교과를 한눈에",
    heroSub: "학년을 고르면 과목별 단원과 요점정리가 이어집니다",
    grades: [
      { id: "e1", name: "1학년" }, { id: "e2", name: "2학년" }, { id: "e3", name: "3학년" },
      { id: "e4", name: "4학년" }, { id: "e5", name: "5학년" }, { id: "e6", name: "6학년" }
    ],
    subjectsByGrade: {
      e1: [
        { name: "국어", color: "#1B44B8", bg: "#E9F0FF", icon: "국", tip: "소리 내어 읽는 시간을 하루 10분 꼭 지켜 주세요.", print: "kor3_spell", res: "ebs-primary",
          units: [["글자를 알아요", "자음과 모음이 만나 글자가 되는 원리"], ["또박또박 읽어요", "한 줄씩 또박또박 소리 내어 읽기"], ["낱말과 문장", "낱말을 모아 문장을 만드는 연습"], ["겪은 일 말하기", "있었던 일을 차례대로 말해요"]] },
        { name: "수학", color: "#0B8A76", bg: "#E2F5F0", icon: "수", tip: "손가락 세기에서 벗어나 '묶음'으로 세는 연습이 핵심입니다.", print: "kids_count", res: "ebsmath",
          units: [["1~9까지의 수", "수와 숫자, 순서 익히기"], ["여러 가지 모양", "동그라미·세모·네모 찾기"], ["덧셈과 뺄셈(1)", "9 이하의 수 더하고 빼기"], ["100까지의 수", "십 묶음으로 세기"], ["규칙 찾기", "반복되는 규칙 말하기"]] },
        { name: "통합교과", color: "#9A6206", bg: "#FFF3D8", icon: "통", tip: "학교·계절 주제는 실제 경험과 연결할 때 오래 남습니다.", print: null, res: "ebs-onair",
          units: [["학교 생활", "학교 시설과 하루 일과"], ["봄·여름", "계절에 달라지는 자연 관찰"], ["가을·겨울", "추수와 겨울 준비"], ["우리나라", "태극기·애국가 익히기"]] },
        { name: "영어(기초)", color: "#B4345F", bg: "#FDEBF1", icon: "A", tip: "1~2학년은 정규 영어 전 '소리 노출' 단계입니다.", print: "eng_bookreport", res: "yt-storyline",
          units: [["알파벳 대·소문자", "모양과 이름 익히기"], ["파닉스 첫소리", "b, c, d의 소리 구별"], ["인사말과 이름", "Hello, I'm ~"]] },
        { name: "창의·놀이", color: "#5A46C0", bg: "#EEEAFB", icon: "놀", tip: "놀이 속에서 규칙·차례·협동을 배웁니다.", print: "kids_trace", res: "yt-ebskids",
          units: [["그리기와 만들기", "상상한 것을 그림으로"], ["전래놀이", "규칙을 지키며 함께 놀기"], ["동시와 동요", "말의 재미 느끼기"]] }
      ],
      e2: [
        { name: "국어", color: "#1B44B8", bg: "#E9F0FF", icon: "국", tip: "받아쓰기는 틀린 글자만 모아 3번씩 다시 씁니다.", print: "kor3_spell", res: "ebs-primary",
          units: [["소리와 글자", "소리 나는 대로 쓰기와 맞춤법"], ["문장 부호", "마침표·물음표·느낌표"], ["인물의 마음", "이야기 속 인물 기분 짐작"], ["경험을 글로", "있었던 일을 짧은 글로"]] },
        { name: "수학", color: "#0B8A76", bg: "#E2F5F0", icon: "수", tip: "받아올림·받아내림은 '십 묶음'을 손으로 옮겨 보며 익히세요.", print: "math3_mul", res: "ebsmath",
          units: [["세 자리 수", "백·십·일 자리 이해"], ["덧셈과 뺄셈(2)", "받아올림·받아내림"], ["곱셈", "묶음 세기로 곱셈 알기"], ["길이 재기", "cm 자로 재고 비교"], ["분류하기", "기준을 정해 나누기"]] },
        { name: "통합교과", color: "#9A6206", bg: "#FFF3D8", icon: "통", tip: "동네 지도를 함께 그려 보면 공간 감각이 자랍니다.", print: null, res: "ebs-onair",
          units: [["우리 동네", "동네 시설과 사람들"], ["여름 풍경", "여름 날씨와 생활"], ["가을 추수", "가을 들판과 열매"], ["겨울과 성장", "한 해 동안 자란 나"]] },
        { name: "영어(기초)", color: "#B4345F", bg: "#FDEBF1", icon: "A", tip: "단모음 소리(a, e, i, o, u)를 노래로 익히세요.", print: "eng_bookreport", res: "ebse-fun",
          units: [["파닉스 단모음", "cat, bed, pig, dog, cup"], ["색·숫자 낱말", "one~ten, red·blue"], ["짧은 인사 대화", "How are you? I'm fine."]] },
        { name: "창의·놀이", color: "#5A46C0", bg: "#EEEAFB", icon: "놀", tip: "만들기 후 '어떻게 만들었는지' 말로 설명하게 해 주세요.", print: "kids_trace", res: "yt-ebskids",
          units: [["종이접기", "순서 기억해 접기"], ["생활 예절", "고맙습니다·미안합니다"], ["그림책 놀이", "책 속 장면 재현하기"]] }
      ],
      e3: [
        { name: "국어", color: "#1B44B8", bg: "#E9F0FF", icon: "국", tip: "3학년부터 '중심 생각' 찾기가 시작됩니다. 한 문단씩 요약해 보세요.", print: "kor3_spell", res: "ebs-primary",
          units: [["재미있는 이야기", "사건의 시작·중간·끝"], ["중심 생각 찾기", "글쓴이가 말하고 싶은 것"], ["높임말", "웃어른께 쓰는 말 익히기"], ["일이 일어난 차례", "순서대로 정리해 쓰기"]] },
        { name: "수학", color: "#0B8A76", bg: "#E2F5F0", icon: "수", tip: "곱셈구구를 완벽히 외워야 3학년 나눗셈이 편해집니다.", print: "math3_mul", res: "ebsmath",
          units: [["덧셈과 뺄셈", "세 자리 수의 계산"], ["곱셈", "(몇십)×(몇), (두 자리)×(한 자리)"], ["나눗셈", "곱셈과 나눗셈의 관계"], ["분수", "전체와 부분 나타내기"], ["들이와 무게", "L·mL·kg·g 단위"]] },
        { name: "영어", color: "#B4345F", bg: "#FDEBF1", icon: "A", tip: "정규 영어 시작 학년! 알파벳과 파닉스를 확실히 잡으세요.", print: "eng_elem_gram", res: "ebse-fun",
          units: [["알파벳과 파닉스", "대·소문자와 소리"], ["인사와 소개", "Hello, I'm / This is"], ["좋아하는 것 묻기", "Do you like ~?"], ["색·모양 표현", "It's red / a circle"]] },
        { name: "사회", color: "#9A6206", bg: "#FFF3D8", icon: "사", tip: "우리 고장 지도를 직접 그려 보면 지역 학습이 쉬워집니다.", print: "soc4_region", res: "edunet",
          units: [["우리 고장의 모습", "지도로 보는 우리 동네"], ["우리 고장의 생활", "사람들이 하는 일"], ["교통과 통신", "길과 소식이 오가는 방법"], ["옛날과 오늘날", "생활 모습의 변화"]] },
        { name: "과학", color: "#0B8A76", bg: "#E2F5F0", icon: "과", tip: "관찰한 것을 그림과 글로 남기는 습관이 과학의 시작입니다.", print: "sci5_solution", res: "edunet",
          units: [["과학자처럼 관찰", "관찰·측정·기록"], ["동물의 생활", "동물의 생김새와 사는 곳"], ["지표의 모습", "산·들·강·바다"], ["소리의 성질", "소리가 나고 전달되기"]] },
        { name: "예체능", color: "#5A46C0", bg: "#EEEAFB", icon: "예", tip: "악기·운동은 짧게 자주가 효과적입니다.", print: null, res: "ebs-onair",
          units: [["음악 · 장구 장단", "기본 장단 익히기"], ["미술 · 수채화", "물의 양 조절"], ["체육 · 줄넘기", "리듬 있게 넘기"]] }
      ],
      e4: [
        { name: "국어", color: "#1B44B8", bg: "#E9F0FF", icon: "국", tip: "사실과 의견을 구분하는 연습이 4학년 국어의 핵심입니다.", print: "kor3_spell", res: "ebs-primary",
          units: [["이야기의 흐름", "인물·사건·배경"], ["사실과 의견", "확인할 수 있는 것과 생각"], ["높임 표현", "주체 높임과 상대 높임"], ["편지 쓰기", "형식에 맞춰 마음 전하기"]] },
        { name: "수학", color: "#0B8A76", bg: "#E2F5F0", icon: "수", tip: "분수는 '똑같이 나눈 것'이라는 개념을 피자로 확인하세요.", print: "math4_frac", res: "ebsmath",
          units: [["큰 수", "만·억 단위"], ["곱셈과 나눗셈", "두 자리×두 자리, 나머지"], ["각도", "각의 크기 재기"], ["분수의 덧셈과 뺄셈", "분모가 같은 분수"], ["막대그래프", "자료를 그래프로"]] },
        { name: "영어", color: "#B4345F", bg: "#FDEBF1", icon: "A", tip: "문장을 통째로 외우면 말하기가 빨라집니다.", print: "eng_elem_gram", res: "ebse",
          units: [["파닉스 마무리", "이중모음·이중자음"], ["실생활 인사", "Nice to meet you"], ["시간 묻기", "What time is it?"], ["좋아하는 활동", "I like ~ing"]] },
        { name: "사회", color: "#9A6206", bg: "#FFF3D8", icon: "사", tip: "우리 지역의 문제를 찾아 해결 방법을 함께 이야기해 보세요.", print: "soc4_region", res: "edunet",
          units: [["지역의 자연환경", "땅 모양과 기후"], ["지역의 생활 모습", "자연환경과 생활"], ["지역의 문제와 해결", "교통·환경 문제"], ["문화유산", "지역의 문화재"]] },
        { name: "과학", color: "#0B8A76", bg: "#E2F5F0", icon: "과", tip: "식물 키우기처럼 오래 관찰하는 과제는 기록장을 만들어요.", print: "sci5_solution", res: "edunet",
          units: [["식물의 생활", "잎·줄기·뿌리의 역할"], ["물질의 상태", "고체·액체·기체"], ["그림자와 거울", "빛의 직진과 반사"], ["화산과 지진", "땅이 변하는 까닭"]] },
        { name: "예체능", color: "#5A46C0", bg: "#EEEAFB", icon: "예", tip: "감상 후 느낌을 한 문장으로 말해 보게 하세요.", print: null, res: "ebs-onair",
          units: [["음악 · 리코더", "텅잉과 운지"], ["미술 · 판화", "찍어서 만드는 그림"], ["체육 · 발달운동", "균형과 협응"]] }
      ],
      e5: [
        { name: "국어", color: "#1B44B8", bg: "#E9F0FF", icon: "국", tip: "비유하는 표현을 찾아 표시하며 읽으면 어휘력이 큽니다.", print: "kor3_spell", res: "ebs-primary",
          units: [["비유하는 표현", "직유·은유 찾기"], ["주장과 근거", "근거가 타당한지 따지기"], ["글의 구조", "처음·가운데·끝"], ["토의하기", "의견 조율과 결정"]] },
        { name: "수학", color: "#0B8A76", bg: "#E2F5F0", icon: "수", tip: "약수·배수는 5학년 수학의 고비입니다. 매일 5문제씩 반복하세요.", print: "math5_div", res: "ebsmath",
          units: [["약수와 배수", "나누어떨어지는 수 찾기"], ["약분과 통분", "분수를 간단히·같은 크기로"], ["분모가 다른 분수의 덧셈", "통분해서 계산"], ["다각형의 넓이", "평행사변형·삼각형·사다리꼴"], ["평균과 가능성", "평균 구하기"]] },
        { name: "영어", color: "#B4345F", bg: "#FDEBF1", icon: "A", tip: "5학년은 문장 길이가 길어집니다. 소리 내어 읽기부터.", print: "eng_elem_gram", res: "ebse",
          units: [["자기소개와 가족", "This is my family"], ["물건 사기", "How much is it?"], ["길 묻기", "Where is the bank?"], ["하루 일과", "I get up at seven"]] },
        { name: "사회", color: "#9A6206", bg: "#FFF3D8", icon: "사", tip: "지도와 통계 그래프를 함께 보는 습관을 들이세요.", print: "soc4_region", res: "edunet",
          units: [["국토의 위치와 영역", "한반도와 영해"], ["국토의 자연환경", "산맥·하천·기후"], ["인구 분포", "사람들이 모이는 곳"], ["우리 경제의 성장", "산업의 발달"]] },
        { name: "과학", color: "#0B8A76", bg: "#E2F5F0", icon: "과", tip: "용해 실험은 물의 양을 똑같이 맞추는 것이 포인트입니다.", print: "sci5_solution", res: "edunet",
          units: [["온도와 열", "열의 이동과 단열"], ["태양계와 별", "행성과 별자리"], ["용해와 용액", "녹는 양과 진하기"], ["생태계와 환경", "먹이그물과 보전"]] },
        { name: "예체능", color: "#5A46C0", bg: "#EEEAFB", icon: "예", tip: "합주·단체운동은 역할을 맡길 때 책임감이 자랍니다.", print: null, res: "ebs-onair",
          units: [["음악 · 합주", "리듬 악기 역할"], ["미술 · 조소", "찰흙으로 형태 만들기"], ["체육 · 구기", "패스와 협동"]] }
      ],
      e6: [
        { name: "국어", color: "#1B44B8", bg: "#E9F0FF", icon: "국", tip: "주장 글쓰기는 '주장-근거-사례' 세 칸으로 나눠 쓰면 쉽습니다.", print: "kor_m1_pos", res: "ebs-primary",
          units: [["문학 작품 읽기", "작품 속 삶과 감동"], ["근거를 들어 주장", "자료를 찾아 뒷받침"], ["글쓰기 과정", "계획-초고-고쳐쓰기"], ["발표하기", "자료를 만들어 설명"]] },
        { name: "수학", color: "#0B8A76", bg: "#E2F5F0", icon: "수", tip: "비와 비율은 실생활(할인율·농도)과 연결하면 금방 이해합니다.", print: "math6_ratio", res: "ebsmath",
          units: [["분수의 나눗셈", "분수÷자연수·분수"], ["소수의 곱셈과 나눗셈", "소수점 위치"], ["비와 비율", "비율·백분율"], ["원의 넓이", "반지름×반지름×3.14"], ["입체도형", "겉넓이와 부피"]] },
        { name: "영어", color: "#B4345F", bg: "#FDEBF1", icon: "A", tip: "중학 영어 대비, 현재·과거·미래 문장을 말로 익히세요.", print: "eng_elem_gram", res: "ebse",
          units: [["과거 일 묻고 답하기", "Did you ~?"], ["장래 희망", "I want to be a ~"], ["비교하기", "bigger than"], ["여행과 문화", "Where are you from?"]] },
        { name: "사회", color: "#9A6206", bg: "#FFF3D8", icon: "사", tip: "선거·민주주의는 실제 뉴스 사례와 연결해 이야기하세요.", print: "soc4_region", res: "edunet",
          units: [["민주주의와 선거", "국민의 권리와 참여"], ["우리나라의 정치", "입법·행정·사법"], ["세계 여러 나라", "위치와 문화"], ["국제 사회", "협력과 과제"]] },
        { name: "과학", color: "#0B8A76", bg: "#E2F5F0", icon: "과", tip: "전기 실험은 반드시 어른과 함께, 건전지 극을 확인하세요.", print: "sci5_solution", res: "edunet",
          units: [["빛과 렌즈", "볼록·오목 렌즈"], ["전기의 이용", "직렬·병렬 연결"], ["계절의 변화", "태양 고도와 낮의 길이"], ["연소와 소화", "타는 조건과 소화"]] },
        { name: "예체능", color: "#5A46C0", bg: "#EEEAFB", icon: "예", tip: "졸업 작품은 아이가 스스로 고르게 해 주세요.", print: null, res: "ebs-onair",
          units: [["음악 · 감상", "곡의 느낌 비교"], ["미술 · 디자인", "생활용품 꾸미기"], ["체육 · 기록 도전", "목표 세우고 달성"]] }
      ]
    }
  },

  mid: {
    id: "mid", name: "중등", tone: "t-mid",
    tagline: "1~3학년 내신·기초",
    hero: "내신과 고등 준비를 같이",
    heroSub: "단원별 개념 → 요점정리 → 기출 순서로",
    grades: [{ id: "m1", name: "1학년" }, { id: "m2", name: "2학년" }, { id: "m3", name: "3학년" }],
    subjectsByGrade: {
      m1: [
        { name: "국어", color: "#1B44B8", bg: "#E9F0FF", icon: "국", tip: "문법(품사·문장성분)은 1학기에 확실히 잡아 두면 3년이 편합니다.", print: "kor_m1_pos", res: "ebs-mid",
          units: [["문학과 인물", "인물의 갈등과 성장"], ["설명하는 글", "대상과 목적에 맞게"], ["품사의 이해", "9품사 구분"], ["독서와 토론", "근거를 들어 말하기"]] },
        { name: "수학", color: "#0B8A76", bg: "#E2F5F0", icon: "수", tip: "정수·유리수 부호 계산은 매일 10문제로 손에 익히세요.", print: "math_m1_int", res: "ebsmath",
          units: [["소인수분해", "소수와 거듭제곱"], ["정수와 유리수", "부호와 절댓값"], ["문자와 식", "식의 값과 일차식"], ["일차방정식", "등식의 성질과 풀이"], ["좌표평면과 그래프", "정비례·반비례"]] },
        { name: "영어", color: "#B4345F", bg: "#FDEBF1", icon: "A", tip: "be동사·일반동사 구분이 중1 영어의 절반입니다.", print: "eng_elem_gram", res: "ebse",
          units: [["be동사와 일반동사", "쓰임 구분"], ["현재시제", "습관과 사실"], ["의문사", "who·what·when·where"], ["기초 독해", "짧은 글의 주제 찾기"]] },
        { name: "사회", color: "#9A6206", bg: "#FFF3D8", icon: "사", tip: "지도·그래프 읽기를 매 단원 함께 하세요.", print: "soc4_region", res: "edunet",
          units: [["내가 사는 세계", "위치와 지역 구분"], ["인간 거주와 자연", "기후와 생활"], ["자원과 경제활동", "생산과 소비"], ["민주주의의 발전", "시민의 역할"]] },
        { name: "과학", color: "#0B8A76", bg: "#E2F5F0", icon: "과", tip: "실험 보고서는 '가설-관찰-결론' 틀로 쓰면 내신 서술형에 강해집니다.", print: "sci5_solution", res: "edunet",
          units: [["지권의 변화", "암석과 지각 변동"], ["여러 가지 힘", "중력·마찰력·탄성력"], ["생물의 다양성", "분류와 생물다양성"], ["기체의 성질", "압력과 온도"]] },
        { name: "역사·도덕", color: "#5A46C0", bg: "#EEEAFB", icon: "역", tip: "연표를 벽에 붙여 두고 사건을 위치로 기억하세요.", print: null, res: "edunet",
          units: [["문명의 형성", "4대 문명"], ["고대 국가", "삼국과 남북국"], ["도덕적 성찰", "자아와 관계"]] }
      ],
      m2: [
        { name: "국어", color: "#1B44B8", bg: "#E9F0FF", icon: "국", tip: "논증 글은 주장·근거·반론을 표로 정리하면 빨리 써집니다.", print: "kor_m1_pos", res: "ebs-mid",
          units: [["비판적 읽기", "글쓴이의 의도 파악"], ["논증과 설득", "타당성 평가"], ["음운과 어법", "음운 변동과 맞춤법"], ["작품의 해석", "관점과 표현"]] },
        { name: "수학", color: "#0B8A76", bg: "#E2F5F0", icon: "수", tip: "일차함수는 그래프를 직접 그려 보는 것이 가장 빠릅니다.", print: "math_m2_linear", res: "ebsmath",
          units: [["유리수와 순환소수", "분수↔소수"], ["식의 계산", "지수법칙·다항식"], ["일차부등식", "부등식의 성질"], ["일차함수", "기울기와 절편"], ["도형의 성질", "삼각형·사각형"]] },
        { name: "영어", color: "#B4345F", bg: "#FDEBF1", icon: "A", tip: "과거·현재·미래 시제를 한 표로 정리해 두세요.", print: "eng_m1_tense", res: "ebse",
          units: [["과거·진행 시제", "규칙·불규칙 동사"], ["조동사", "can·must·should"], ["비교급", "than, the -est"], ["생활 독해", "목적·주제 찾기"]] },
        { name: "사회", color: "#9A6206", bg: "#FFF3D8", icon: "사", tip: "헌법 조문은 사례와 함께 익혀야 서술형에 답이 됩니다.", print: "soc4_region", res: "edunet",
          units: [["인권과 헌법", "기본권의 내용"], ["법의 적용", "재판과 법원"], ["정치와 시민", "선거와 여론"], ["국제 관계", "국제기구와 분쟁"]] },
        { name: "과학", color: "#0B8A76", bg: "#E2F5F0", icon: "과", tip: "물질의 특성은 '끓는점·녹는점·용해도' 세 가지로 정리하세요.", print: "sci5_solution", res: "edunet",
          units: [["물질의 특성", "끓는점·용해도·밀도"], ["광합성과 호흡", "식물의 에너지"], ["전기와 자기", "전류·전압·저항"], ["빛의 굴절", "렌즈와 상"]] },
        { name: "역사", color: "#5A46C0", bg: "#EEEAFB", icon: "역", tip: "인물보다 '왜 그런 선택을 했나'를 중심으로 읽으세요.", print: null, res: "edunet",
          units: [["고려의 성립", "후삼국 통일과 제도"], ["조선의 건국", "유교 정치와 문화"], ["조선 후기", "사회 변화와 실학"]] }
      ],
      m3: [
        { name: "국어", color: "#1B44B8", bg: "#E9F0FF", icon: "국", tip: "고등 대비, 비문학 지문을 문단별 요지로 요약하는 연습을 하세요.", print: "kor_m1_pos", res: "ebs-mid",
          units: [["논리적 글쓰기", "주장과 근거 구성"], ["문학 감상", "시적 화자와 태도"], ["국어 생활 점검", "어문 규정"], ["발표와 토론", "자료 활용"]] },
        { name: "수학", color: "#0B8A76", bg: "#E2F5F0", icon: "수", tip: "이차함수 그래프의 꼭짓점·축은 반드시 손으로 그려 확인하세요.", print: "math_m2_linear", res: "ebsmath",
          units: [["제곱근과 실수", "무리수와 수직선"], ["인수분해", "공식 활용"], ["이차방정식", "근의 공식"], ["이차함수", "그래프와 최댓값"], ["삼각비", "sin·cos·tan"]] },
        { name: "영어", color: "#B4345F", bg: "#FDEBF1", icon: "A", tip: "관계사·분사는 문장을 나눠 표시하며 읽으면 정확해집니다.", print: "eng_m1_tense", res: "ebse",
          units: [["완료·수동·관계사", "문장 구조 확장"], ["문장의 구조", "5형식"], ["독해 전략", "빈칸·순서·삽입"]] },
        { name: "사회", color: "#9A6206", bg: "#FFF3D8", icon: "사", tip: "경제 단원은 용어 카드로 매일 5개씩 외우세요.", print: null, res: "edunet",
          units: [["경제생활", "희소성과 선택"], ["자원과 생산", "생산요소"], ["시장과 가격", "수요·공급"], ["국제 경제", "무역과 환율"]] },
        { name: "과학", color: "#0B8A76", bg: "#E2F5F0", icon: "과", tip: "유전 문제는 가계도 표시부터 차분히 그리세요.", print: null, res: "edunet",
          units: [["화학 반응의 규칙", "질량 보존과 일정 성분비"], ["유전과 진화", "멘델의 법칙"], ["운동과 에너지", "속력·일·에너지"], ["별과 우주", "별의 특성과 은하"]] },
        { name: "역사", color: "#5A46C0", bg: "#EEEAFB", icon: "역", tip: "근현대사는 사진·사료를 함께 보며 시대 분위기를 익히세요.", print: null, res: "edunet",
          units: [["세도정치와 민란", "19세기 조선"], ["개항과 개화", "근대 개혁"], ["일제강점기", "독립운동"], ["대한민국", "민주화와 경제"]] }
      ]
    }
  },

  high: {
    id: "high", name: "고등", tone: "t-high",
    tagline: "학년별 내신·수능·진로",
    hero: "내신 · 수능 · 진로를 한 길로",
    heroSub: "EBSi 무료 강의와 기출로 대입까지",
    grades: [{ id: "h1", name: "1학년" }, { id: "h2", name: "2학년" }, { id: "h3", name: "3학년" }],
    subjectsByGrade: {
      h1: [
        { name: "국어", color: "#1B44B8", bg: "#E9F0FF", icon: "국", tip: "고1 국어는 지문 요약과 어휘가 전부입니다. 매일 한 지문씩.", print: "kor_m1_pos", res: "ebsi",
          units: [["독서", "사실적·추론적 이해"], ["문학", "갈래별 감상"], ["언어와 매체", "음운·문법 기초"], ["화법과 작문", "설득 전략"]] },
        { name: "수학", color: "#0B8A76", bg: "#E2F5F0", icon: "수", tip: "공통수학1은 다항식·방정식·도형 세 덩어리로 나눠 정리하세요.", print: "math_m2_linear", res: "ebsi",
          units: [["다항식", "나눗셈과 인수분해"], ["방정식과 부등식", "이차·고차"], ["도형의 방정식", "직선·원"], ["집합과 명제", "조건과 진리집합"]] },
        { name: "영어", color: "#B4345F", bg: "#FDEBF1", icon: "A", tip: "고1 때 어휘 2,000개를 끝내면 이후가 편해집니다.", print: "eng_elem_gram", res: "ebsi",
          units: [["구문 독해 기초", "5형식과 절"], ["어휘", "고1 필수 2,000"], ["듣기 유형", "목적·주제"], ["서술형 대비", "문장 전환"]] },
        { name: "한국사", color: "#9A6206", bg: "#FFF3D8", icon: "한", tip: "연표 + 지도 + 사료 세 가지로 정리하세요.", print: null, res: "ebsi",
          units: [["전근대사", "고대~조선"], ["근현대사", "개항~현재"], ["지역사", "내가 사는 지역의 역사"]] },
        { name: "통합사회·과학", color: "#5A46C0", bg: "#EEEAFB", icon: "탐", tip: "통합 과목은 개념어 정의를 정확히 외우는 것이 먼저입니다.", print: null, res: "edunet",
          units: [["통합사회", "인권·시장·지속가능성"], ["통합과학", "물질·생명·에너지"], ["진로 설계", "적성과 학과"]] }
      ],
      h2: [
        { name: "국어", color: "#1B44B8", bg: "#E9F0FF", icon: "국", tip: "선택 과목은 학교 진도에 맞춰 내신 범위를 먼저 확인하세요.", print: null, res: "ebsi",
          units: [["문학", "작품별 표현법"], ["독서", "주제 통합"], ["언어와 매체", "문법 심화"], ["화법과 작문", "실전 쓰기"]] },
        { name: "수학", color: "#0B8A76", bg: "#E2F5F0", icon: "수", tip: "수학Ⅰ은 지수·로그·삼각함수·수열의 공식을 한 장에 정리해 두세요.", print: "math_m2_linear", res: "ebsi",
          units: [["공통수학2", "도형의 이동"], ["지수와 로그", "지수법칙·로그의 성질"], ["삼각함수", "그래프와 활용"], ["수열", "등차·등비·합"]] },
        { name: "영어", color: "#B4345F", bg: "#FDEBF1", icon: "A", tip: "빈칸·순서·삽입은 유형별로 3지문씩 묶어 집중 훈련하세요.", print: "eng_m1_tense", res: "ebsi",
          units: [["빈칸·순서·삽입", "유형별 풀이"], ["어법", "문장 구조 판단"], ["어휘", "고2 필수 3,000"]] },
        { name: "탐구", color: "#9A6206", bg: "#FFF3D8", icon: "탐", tip: "탐구는 개념→기출→오답 순서로. 오답 노트가 성적을 바꿉니다.", print: null, res: "ebsi",
          units: [["사회탐구", "생활과 윤리·사회문화"], ["과학탐구", "화학·생명과학"], ["기출 분석", "최근 3개년"]] },
        { name: "진로·대입", color: "#5A46C0", bg: "#EEEAFB", icon: "진", tip: "학생부는 2학년 때가 마지막 기회입니다. 활동을 기록으로 남기세요.", print: null, res: "career",
          units: [["학생부 관리", "세특·창체 기록"], ["진로 선택", "계열과 학과"], ["대입 전형 이해", "학생부·수능·논술"]] }
      ],
      h3: [
        { name: "국어", color: "#1B44B8", bg: "#E9F0FF", icon: "국", tip: "수능 국어는 시간 배분 훈련이 절반입니다. 실전처럼 시간을 재세요.", print: null, res: "ebsi",
          units: [["화법과 작문", "실전 문제"], ["언어와 매체", "문법 실전"], ["독서·문학", "수능 기출"]] },
        { name: "수학", color: "#0B8A76", bg: "#E2F5F0", icon: "수", tip: "미적분·확률과 통계는 선택 과목별로 기출 유형을 정리하세요.", print: null, res: "ebsi",
          units: [["수학Ⅱ", "미분·적분 기초"], ["미적분", "극한·미분·적분"], ["확률과 통계", "확률·통계적 추정"], ["기하", "이차곡선·벡터"]] },
        { name: "영어", color: "#B4345F", bg: "#FDEBF1", icon: "A", tip: "듣기는 매일 20분, 독해는 하루 4지문이 현실적인 목표입니다.", print: null, res: "ebsi",
          units: [["독해 실전", "고3 기출"], ["듣기 실전", "유형 반복"], ["서술형", "학교별 대비"]] },
        { name: "수능·모평", color: "#9A6206", bg: "#FFF3D8", icon: "수", tip: "6·9월 모평 결과로 지원 전략을 세우세요.", print: null, res: "ebsi",
          units: [["6월 모의평가", "약점 진단"], ["9월 모의평가", "목표 조정"], ["EBS 연계", "연계 교재 정리"]] },
        { name: "대입 정보", color: "#5A46C0", bg: "#EEEAFB", icon: "대", tip: "수시는 마감일이 빠릅니다. 9월 초에 지원 목록을 확정하세요.", print: null, res: "career",
          units: [["수시 전형", "학생부·논술·면접"], ["정시 전형", "수능 반영 방법"], ["원서 접수", "일정과 서류"]] }
      ]
    }
  }
};

/* ---------- 영어 도서관 ---------- */
const LIB_CATS = [
  { id: "phonics", name: "파닉스", lv: "입문", emoji: "가", desc: "알파벳 소리 → 짧은 낱말", color: "#2B5CE6" },
  { id: "picture", name: "그림책", lv: "초급", emoji: "그", desc: "그림과 짧은 문장", color: "#D9532A" },
  { id: "reader", name: "리더스", lv: "중급", emoji: "리", desc: "혼자 읽는 짧은 이야기", color: "#0B8A76" },
  { id: "story", name: "이야기책", lv: "중상급", emoji: "이", desc: "챕터북·긴 이야기", color: "#5A46C0" },
  { id: "nonfiction", name: "비문학", lv: "상급", emoji: "정", desc: "지식·정보 글 읽기", color: "#9A6206" }
];

const BOOKS = [
  { id: "b1", cat: "phonics", title: "알파벳 소리 익히기 (EBS 펀리딩)", level: "입문 · 유치~초1", color: "#2B5CE6", mark: "Aa",
    desc: "대문자·소문자 모양과 첫소리를 영상과 노래로. 하루 10분이면 충분합니다.", src: "EBS English 펀리딩", res: "ebse-fun" },
  { id: "b2", cat: "phonics", title: "단모음 CVC 낱말 (Oxford Owl)", level: "입문 · 초1~2", color: "#0B8A76", mark: "cat",
    desc: "cat·bed·pig처럼 자음-모음-자음 낱말을 소리로 합쳐 읽기.", src: "Oxford Owl", res: "oxford-owl" },
  { id: "b3", cat: "phonics", title: "이중모음·이중자음 (EBS 펀리딩)", level: "초급 · 초2~3", color: "#5A46C0", mark: "sh",
    desc: "sh·ch·th·ee·oa 등 소리 조합을 낱말로 익히기.", src: "EBS English 펀리딩", res: "ebse-fun" },
  { id: "b4", cat: "picture", title: "Brown Bear, Brown Bear, What Do You See?", level: "초급 · 유치~초2", color: "#D9532A", mark: "BB",
    desc: "같은 문장이 반복되는 그림책. 색·동물 낱말과 리듬을 함께 익혀요.", src: "Storyline Online / 도서관", res: "storyline" },
  { id: "b5", cat: "picture", title: "The Very Hungry Caterpillar", level: "초급 · 유치~초2", color: "#0B8A76", mark: "VC",
    desc: "요일·숫자·음식 낱말이 반복됩니다. 독후활동지와 함께 쓰기 좋아요.", src: "Storyline Online / 도서관", res: "storyline" },
  { id: "b6", cat: "picture", title: "The Kissing Hand", level: "초급 · 유치~초1", color: "#B4345F", mark: "KH",
    desc: "학교 가는 첫날의 불안을 다룬 책. 감정 낱말을 배우기 좋습니다.", src: "Storyline Online", res: "storyline" },
  { id: "b7", cat: "reader", title: "Oxford Reading Tree Stage 1~3", level: "중급 · 초1~3", color: "#2B5CE6", mark: "1-3",
    desc: "Biff·Chip·Kipper 시리즈. 그림 단서로 문장을 읽어 내는 힘을 길러요.", src: "Oxford Owl", res: "oxford-owl" },
  { id: "b8", cat: "reader", title: "Oxford Reading Tree Stage 4~6", level: "중급 · 초3~4", color: "#0B8A76", mark: "4-6",
    desc: "문장이 길어지고 이야기가 이어집니다. 하루 한 권을 목표로.", src: "Oxford Owl", res: "oxford-owl" },
  { id: "b9", cat: "reader", title: "EBS 펀리딩 Level 2~3", level: "중급 · 초3~5", color: "#D9532A", mark: "L2",
    desc: "워크북과 함께 읽고 확인하는 구조. 혼자 읽기 습관 만들기.", src: "EBS English 펀리딩", res: "ebse-fun" },
  { id: "b10", cat: "story", title: "Magic Tree House 1~4", level: "중상급 · 초4~6", color: "#5A46C0", mark: "MTH",
    desc: "짧은 챕터로 이루어진 모험 이야기. 처음 챕터북으로 가장 무난합니다.", src: "도서관 / EBS 원서", res: "ebse-book" },
  { id: "b11", cat: "story", title: "Charlotte's Web", level: "중상급 · 초5~중1", color: "#B4345F", mark: "CW",
    desc: "우정과 삶을 다룬 고전. 어휘가 풍부해 독후 활동과 잘 맞습니다.", src: "도서관", res: "seoul-lib" },
  { id: "b12", cat: "nonfiction", title: "National Geographic Kids Readers", level: "상급 · 초4~중2", color: "#9A6206", mark: "NG",
    desc: "동물·우주·날씨 등 사실 정보 글. 사진과 도표로 비문학 읽기를 시작해요.", src: "도서관", res: "nl" },
  { id: "b13", cat: "nonfiction", title: "EBS English 원서 읽기 (중학)", level: "상급 · 중1~3", color: "#2B5CE6", mark: "EB",
    desc: "원서를 읽으며 어휘·배경지식을 함께 정리하는 코너.", src: "EBS English", res: "ebse-book" }
];

/* ---------- A4 출력 자료실 ---------- */
const PRINTS = [
  {
    id: "math3_mul", subject: "수학", stage: "elem", grade: "초3", tone: "#0B8A76",
    title: "곱셈과 나눗셈 한 장 정리", sub: "초등 3학년 · 곱셈구구부터 나머지 있는 나눗셈까지",
    sections: [
      { t: "concept", title: "핵심 개념", items: [
        "곱셈은 같은 수를 여러 번 더하는 것을 짧게 쓴 식입니다. 3×4는 3을 4번 더한 3+3+3+3과 같습니다.",
        "나눗셈은 곱셈의 거꾸로입니다. 12÷3=4는 3×4=12이기 때문입니다.",
        "나머지가 있는 나눗셈에서는 항상 (나머지) < (나누는 수)가 성립합니다.",
        "(몇십)×(몇)은 0을 잠시 떼고 곱한 뒤 0을 다시 붙입니다."
      ]},
      { t: "formula", title: "공식 · 규칙", items: [
        "(몇십)×(몇) = (몇×몇)×10     예) 40×3 = 4×3×10 = 120",
        "곱셈과 나눗셈의 관계: a×b=c  ⇔  c÷a=b,  c÷b=a",
        "나눗셈 검산: (나누는 수)×(몫) + (나머지) = (나누어지는 수)"
      ]},
      { t: "memo", title: "암기 포인트", items: [
        "곱셈구구 2~9단을 순서 없이 3초 안에 말하기",
        "0이 들어간 곱셈: 0×어떤 수 = 0",
        "나머지는 '더 이상 나눌 수 없을 때 남는 수'라고 말로 설명하기"
      ]},
      { t: "example", title: "대표 예시", items: [
        "24×3 → 20×3=60, 4×3=12 → 60+12=72",
        "47÷5 → 5×9=45, 남는 수 2 → 몫 9, 나머지 2 (검산: 5×9+2=47)",
        "60×7 → 6×7=42에 0을 붙여 420"
      ]},
      { t: "quiz", title: "연습 문제", items: [
        "32 × 4 = (            )",
        "50 × 8 = (            )",
        "68 ÷ 4 = (            )",
        "75 ÷ 6의 몫과 나머지를 쓰시오.  몫 (      )  나머지 (      )",
        "한 상자에 연필이 12자루씩 들어 있습니다. 7상자에는 모두 몇 자루입니까?",
        "96쪽짜리 책을 8일 동안 같은 양씩 읽으려면 하루에 몇 쪽씩 읽어야 합니까?"
      ]},
      { t: "answer", title: "정답과 풀이", items: [
        "1) 128  2) 400  3) 17",
        "4) 몫 12, 나머지 3  (6×12=72, 75-72=3)",
        "5) 12×7=84자루",
        "6) 96÷8=12쪽"
      ]}
    ]
  },
  {
    id: "math4_frac", subject: "수학", stage: "elem", grade: "초4", tone: "#0B8A76",
    title: "분수의 덧셈과 뺄셈", sub: "초등 4학년 · 분모가 같은 분수, 대분수 계산",
    sections: [
      { t: "concept", title: "핵심 개념", items: [
        "분모가 같은 분수는 분자끼리 더하고 빼며, 분모는 그대로 둡니다.",
        "대분수는 자연수 부분과 분수 부분을 따로 계산합니다.",
        "1은 분모와 분자가 같은 분수로 바꿀 수 있습니다. 예) 1 = 5/5",
        "계산 결과가 가분수이면 대분수로, 약분할 수 있으면 약분합니다."
      ]},
      { t: "formula", title: "공식 · 규칙", items: [
        "a/c + b/c = (a+b)/c        a/c − b/c = (a−b)/c",
        "대분수 = 자연수 + 진분수      1 = c/c",
        "받아내림: 3 1/3 − 1 2/3 = 2 4/3 − 1 2/3"
      ]},
      { t: "memo", title: "암기 포인트", items: [
        "분모는 절대 더하지 않는다",
        "뺄셈에서 분자가 모자라면 자연수 1을 분수로 바꿔 받아내린다",
        "답을 쓸 때 약분과 대분수 변환을 습관으로 확인한다"
      ]},
      { t: "example", title: "대표 예시", items: [
        "2 1/4 + 1 2/4 = (2+1) + (1+2)/4 = 3 3/4",
        "1 − 3/5 = 5/5 − 3/5 = 2/5",
        "3 1/3 − 1 2/3 = 2 4/3 − 1 2/3 = 1 2/3"
      ]},
      { t: "quiz", title: "연습 문제", items: [
        "3/7 + 2/7 = (            )",
        "5/8 − 3/8 = (            )",
        "1 − 4/9 = (            )",
        "2 2/5 + 1 1/5 = (            )",
        "3 1/4 − 1 3/4 = (            )",
        "물 1L 중에서 3/8L를 마셨습니다. 남은 물은 몇 L입니까?"
      ]},
      { t: "answer", title: "정답과 풀이", items: [
        "1) 5/7  2) 2/8 = 1/4  3) 5/9",
        "4) 3 3/5  5) 1 1/2  (2 5/4 − 1 3/4 = 1 2/4 = 1 1/2)",
        "6) 1 − 3/8 = 5/8L"
      ]}
    ]
  },
  {
    id: "math5_div", subject: "수학", stage: "elem", grade: "초5", tone: "#0B8A76",
    title: "약수·배수와 최대공약수·최소공배수", sub: "초등 5학년 · 5학년 수학의 첫 고비",
    sections: [
      { t: "concept", title: "핵심 개념", items: [
        "약수: 어떤 수를 나누어떨어지게 하는 수.  12의 약수 = 1, 2, 3, 4, 6, 12",
        "배수: 어떤 수를 1배, 2배, 3배… 한 수.  3의 배수 = 3, 6, 9, 12 …",
        "공약수는 두 수의 약수 중 공통인 것, 그중 가장 큰 것이 최대공약수입니다.",
        "공배수는 두 수의 배수 중 공통인 것, 그중 가장 작은 것이 최소공배수입니다.",
        "1 이외의 공약수가 없는 두 수를 서로소라고 합니다."
      ]},
      { t: "formula", title: "공식 · 규칙", items: [
        "두 수 a, b에 대하여  (최대공약수) × (최소공배수) = a × b",
        "소인수분해로 구하기: 공통인 소인수는 지수가 작은 것(약수), 모든 소인수는 지수가 큰 것(배수)"
      ]},
      { t: "memo", title: "암기 포인트", items: [
        "약수는 짝으로 찾기: 1×12, 2×6, 3×4",
        "최대공약수는 '나누는 수', 최소공배수는 '나누어지는 수'라고 기억하기",
        "서로소인 두 수의 최대공약수는 1, 최소공배수는 두 수의 곱"
      ]},
      { t: "example", title: "대표 예시", items: [
        "12 = 2²×3, 18 = 2×3²  →  최대공약수 2×3 = 6,  최소공배수 2²×3² = 36",
        "검산: 6 × 36 = 216 = 12 × 18",
        "8과 9는 서로소 → 최대공약수 1, 최소공배수 72"
      ]},
      { t: "quiz", title: "연습 문제", items: [
        "24의 약수를 모두 쓰시오.",
        "18과 24의 최대공약수를 구하시오.",
        "6과 8의 최소공배수를 구하시오.",
        "10과 15의 최대공약수와 최소공배수를 각각 구하시오.",
        "사탕 12개와 초콜릿 18개를 최대한 많은 봉지에 똑같이 나누려면 몇 봉지입니까?",
        "버스 A는 8분마다, B는 12분마다 옵니다. 동시에 출발한 뒤 몇 분 뒤에 다시 동시에 옵니까?"
      ]},
      { t: "answer", title: "정답과 풀이", items: [
        "1) 1, 2, 3, 4, 6, 8, 12, 24",
        "2) 6   3) 24",
        "4) 최대공약수 5, 최소공배수 30",
        "5) 최대공약수 6 → 6봉지 (사탕 2개, 초콜릿 3개씩)",
        "6) 최소공배수 24 → 24분 뒤"
      ]}
    ]
  },
  {
    id: "math6_ratio", subject: "수학", stage: "elem", grade: "초6", tone: "#0B8A76",
    title: "비와 비율 · 백분율 · 비례식", sub: "초등 6학년 · 실생활 계산까지",
    sections: [
      { t: "concept", title: "핵심 개념", items: [
        "비는 두 수를 비교한 것입니다. 3:5는 '3 대 5'라고 읽습니다.",
        "비율은 기준량에 대한 비교하는 양의 크기로, (비교하는 양) ÷ (기준량)입니다.",
        "백분율은 비율에 100을 곱해 %로 나타낸 것입니다.",
        "비례식은 비의 값이 같은 두 비를 등호로 연결한 식입니다."
      ]},
      { t: "formula", title: "공식 · 규칙", items: [
        "비율 = 비교하는 양 ÷ 기준량",
        "백분율(%) = 비율 × 100",
        "비례식 a:b = c:d  ⇔  a×d = b×c  (외항의 곱 = 내항의 곱)",
        "원가·할인: 할인 금액 = 정가 × 할인율"
      ]},
      { t: "memo", title: "암기 포인트", items: [
        "기준량은 '~에 대한' 앞에 오는 수",
        "비율을 소수로 바꾼 뒤 100을 곱하면 백분율",
        "비례식 문제는 '모르는 수를 x로 두고 외항·내항의 곱'으로"
      ]},
      { t: "example", title: "대표 예시", items: [
        "3:5 = 12:20  (3×20 = 60, 5×12 = 60)",
        "250의 40% = 250 × 0.4 = 100",
        "정가 20,000원에서 15% 할인 → 20,000 × 0.15 = 3,000원 할인, 판매가 17,000원"
      ]},
      { t: "quiz", title: "연습 문제", items: [
        "8:12를 가장 간단한 자연수의 비로 나타내시오.",
        "20에 대한 5의 비율을 소수로 나타내시오.",
        "40의 25%는 얼마입니까?",
        "3:7 = 15:x 일 때 x의 값은?",
        "정가 12,000원인 물건을 20% 할인하면 판매가는 얼마입니까?",
        "농도 10% 소금물 300g에 들어 있는 소금의 양은?"
      ]},
      { t: "answer", title: "정답과 풀이", items: [
        "1) 2:3   2) 0.25   3) 10",
        "4) x = 35  (3×x = 7×15, x = 35)",
        "5) 할인 2,400원 → 9,600원",
        "6) 300 × 0.1 = 30g"
      ]}
    ]
  },
  {
    id: "math_m1_int", subject: "수학", stage: "mid", grade: "중1", tone: "#0B8A76",
    title: "정수와 유리수 · 사칙연산", sub: "중등 1학년 · 부호 계산 완전 정리",
    sections: [
      { t: "concept", title: "핵심 개념", items: [
        "양수는 0보다 큰 수, 음수는 0보다 작은 수입니다. 0은 양수도 음수도 아닙니다.",
        "절댓값은 수직선에서 0까지의 거리입니다. 항상 0 이상입니다.",
        "정수는 양의 정수·0·음의 정수, 유리수는 분수로 나타낼 수 있는 수입니다.",
        "덧셈: 부호가 같으면 절댓값을 더하고 부호를 붙이고, 다르면 절댓값의 차에 큰 쪽 부호를 붙입니다."
      ]},
      { t: "formula", title: "공식 · 규칙", items: [
        "(+ )×(+ )=(+ )    (+ )×(− )=(− )",
        "(− )×(− )=(+ )    (− )×(+ )=(− )",
        "a − b = a + (−b)",
        "a ÷ b × c는 앞에서부터 차례로 계산"
      ]},
      { t: "memo", title: "암기 포인트", items: [
        "부호가 2개 겹치면: 같은 부호는 +, 다른 부호는 −",
        "뺄셈은 '빼는 수의 부호를 바꿔 더한다'로 바꿔 계산",
        "괄호가 있으면 괄호 안부터"
      ]},
      { t: "example", title: "대표 예시", items: [
        "(−3) + 7 = 4      (−3) + (−7) = −10",
        "(−3) × (−4) = 12      (−8) ÷ 2 = −4",
        "5 − (−3) = 5 + 3 = 8",
        "|−5| = 5,  |3| = 3"
      ]},
      { t: "quiz", title: "연습 문제", items: [
        "(−7) + 3 = (            )",
        "(−2) − (−9) = (            )",
        "(−5) × 4 = (            )",
        "(−36) ÷ (−9) = (            )",
        "|−8| − |3| = (            )",
        "어떤 수에서 −6을 더했더니 2가 되었습니다. 어떤 수는?"
      ]},
      { t: "answer", title: "정답과 풀이", items: [
        "1) −4   2) 7   3) −20   4) 4   5) 5",
        "6) x + (−6) = 2 → x = 8"
      ]}
    ]
  },
  {
    id: "math_m2_linear", subject: "수학", stage: "mid", grade: "중2", tone: "#0B8A76",
    title: "일차함수 그래프 완전 정리", sub: "중등 2학년 · 기울기·절편·식 구하기",
    sections: [
      { t: "concept", title: "핵심 개념", items: [
        "일차함수는 y = ax + b (a≠0) 꼴로 나타나는 함수이고, 그래프는 직선입니다.",
        "a는 기울기로, x가 1만큼 늘 때 y가 얼마나 변하는지를 나타냅니다.",
        "b는 y절편으로, 그래프가 y축과 만나는 점의 y좌표입니다.",
        "x절편은 y=0일 때의 x값으로, −b/a입니다."
      ]},
      { t: "formula", title: "공식 · 규칙", items: [
        "기울기 a = (y의 변화량) ÷ (x의 변화량) = (y₂−y₁)/(x₂−x₁)",
        "두 직선이 평행  ⇔  기울기 a가 같다",
        "x절편: 0 = ax + b  →  x = −b/a",
        "기울기와 한 점을 알 때: y − y₁ = a(x − x₁)"
      ]},
      { t: "memo", title: "암기 포인트", items: [
        "a > 0이면 오른쪽 위로, a < 0이면 오른쪽 아래로",
        "b가 커지면 그래프가 위로 평행이동",
        "그래프는 두 점만 잡으면 그릴 수 있다 (y절편, x절편)"
      ]},
      { t: "example", title: "대표 예시", items: [
        "두 점 (1, 3), (3, 7)을 지나는 직선: a = (7−3)/(3−1) = 2,  3 = 2×1 + b → b = 1  →  y = 2x + 1",
        "y = −2x + 4의 x절편: 0 = −2x + 4 → x = 2"
      ]},
      { t: "quiz", title: "연습 문제", items: [
        "y = 3x − 5의 기울기와 y절편을 쓰시오.",
        "두 점 (0, 2), (4, 10)을 지나는 직선의 식을 구하시오.",
        "y = −x + 6의 x절편을 구하시오.",
        "y = 2x + 1과 평행하고 점 (1, 5)를 지나는 직선의 식은?",
        "일차함수 y = ax + 3의 그래프가 점 (−2, 1)을 지날 때 a의 값은?"
      ]},
      { t: "answer", title: "정답과 풀이", items: [
        "1) 기울기 3, y절편 −5",
        "2) a = (10−2)/(4−0) = 2, b = 2 → y = 2x + 2",
        "3) x = 6   4) y = 2x + 3",
        "5) 1 = −2a + 3 → a = 1"
      ]}
    ]
  },
  {
    id: "kor3_spell", subject: "국어", stage: "elem", grade: "초3", tone: "#1B44B8",
    title: "자주 틀리는 맞춤법·띄어쓰기 20", sub: "초등 3~6학년 · 받아쓰기 오답 정리용",
    sections: [
      { t: "concept", title: "핵심 개념", items: [
        "소리 나는 대로 쓰는 것과 맞춤법에 맞게 쓰는 것은 다릅니다. 글은 '보이는 대로' 규칙을 지킵니다.",
        "뚜렷한 까닭 없이 된소리로 나는 말은 된소리로 적습니다. 예) 어깨[억깨], 소쩍새",
        "조사는 앞말에 붙여 쓰고, 단어와 단어 사이는 띄어 씁니다."
      ]},
      { t: "memo", title: "암기 포인트 20", items: [
        "되 / 돼: '하'로 바꿔 보기 — '되어'가 되면 '돼' (공부가 잘 돼 → 잘 되어)",
        "안 / 않: '안'은 부사(안 먹는다), '않-'은 '아니하-'의 줄임(먹지 않는다)",
        "할게 / 할께: '할게'가 맞습니다",
        "며칠 (몇 일 ✗)",
        "웬일 (왠일 ✗) / 왜 왔어 (웬 왔어 ✗)",
        "-이에요 / -예요: 받침이 있으면 '이에요', 없으면 '예요'",
        "할 거야 / 할거야 → '할 거야' (띄어쓰기)",
        "오랜만에 (오랫만에 ✗)",
        "금세 (금새 ✗)",
        "설거지 (설겆이 ✗)",
        "어떡해 (어떻해 ✗) / 어떻게 (어떡게 ✗)",
        "후유증 (휴유증 ✗)",
        "역할 (역활 ✗)",
        "희한한 (희안한 ✗)",
        "가르치다 / 가르키다 → '가리키다'(손가락), '가르치다'(공부)",
        "늘이다 / 늘리다: 길이를 늘이다, 양을 늘리다",
        "삼가다 (삼가하다 ✗)",
        "봬요 (뵈어요의 준말)",
        "통째로 (통채로 ✗)",
        "숫자와 단위: '한 개, 두 명, 세 마리'로 띄어 쓰기"
      ]},
      { t: "quiz", title: "확인 문제", items: [
        "공부가 잘 (되 / 돼)요.",
        "밥을 (안 / 않) 먹었어요.",
        "내일 (몇 일 / 며칠) 만나요?",
        "그건 (왠 / 웬) 일이야?",
        "저는 학생(이에요 / 예요).",
        "이제 (할거야 / 할 거야).",
        "어제 떡볶이를 (먹었 / 먹엇)어요.",
        "손가락으로 (가르키 / 가리키)지 마세요."
      ]},
      { t: "answer", title: "정답", items: [
        "1) 돼요  2) 안  3) 며칠  4) 웬",
        "5) 학생이에요  6) 할 거야  7) 먹었어요  8) 가리키지"
      ]}
    ]
  },
  {
    id: "kor_m1_pos", subject: "국어", stage: "mid", grade: "중1", tone: "#1B44B8",
    title: "품사 9가지와 문장 성분 7가지", sub: "중등 1학년 국어 문법 · 내신 서술형 대비",
    sections: [
      { t: "concept", title: "핵심 개념", items: [
        "품사는 단어를 성질에 따라 나눈 갈래로, 9가지입니다.",
        "문장 성분은 문장 안에서 하는 역할로, 주어·서술어·목적어·보어·관형어·부사어·독립어 7가지입니다.",
        "품사는 '단어 하나'의 성질, 문장 성분은 '문장 속 역할'이라는 점이 다릅니다."
      ]},
      { t: "table", title: "품사 분류표", head: ["갈래", "품사", "예"], rows: [
        ["체언", "명사", "하늘, 학생"],
        ["체언", "대명사", "나, 이것, 누구"],
        ["체언", "수사", "하나, 첫째"],
        ["용언", "동사", "먹다, 가다"],
        ["용언", "형용사", "예쁘다, 높다"],
        ["수식언", "관형사", "새, 헌, 두"],
        ["수식언", "부사", "아주, 빨리"],
        ["관계언", "조사", "이/가, 을/를"],
        ["독립언", "감탄사", "아, 네, 어머"]
      ]},
      { t: "memo", title: "암기 포인트", items: [
        "체언 3 + 용언 2 + 수식언 2 + 관계언 1 + 독립언 1 = 9품사",
        "주어는 '무엇이/누가', 서술어는 '어찌한다/어떠하다', 목적어는 '무엇을'에 답한다",
        "보어는 '되다/아니다' 앞에서 필요한 성분 (예: 그는 의사가 되었다)",
        "관형어는 체언을, 부사어는 용언·부사어·문장 전체를 꾸민다"
      ]},
      { t: "example", title: "대표 예시", items: [
        "「예쁜 꽃이 활짝 피었다.」",
        "예쁜 → 관형어 (형용사 '예쁘다'의 활용형)  /  꽃이 → 주어 (명사+조사)  /  활짝 → 부사어 (부사)  /  피었다 → 서술어 (동사)",
        "「철수가 밥을 먹는다.」 → 철수가(주어) 밥을(목적어) 먹는다(서술어)"
      ]},
      { t: "quiz", title: "연습 문제", items: [
        "다음 단어의 품사를 쓰시오: ㉠ 빨리  ㉡ 새  ㉢ 우리",
        "「동생이 학교에 간다.」에서 주어와 서술어를 찾으시오.",
        "「그는 의사가 되었다.」에서 '의사가'의 문장 성분은?",
        "「아, 정말 아름답구나!」에서 감탄사와 부사어를 찾으시오.",
        "「책을 읽는 소녀가 웃었다.」에서 관형어를 찾으시오."
      ]},
      { t: "answer", title: "정답", items: [
        "1) ㉠ 부사  ㉡ 관형사  ㉢ 대명사",
        "2) 주어: 동생이 / 서술어: 간다",
        "3) 보어   4) 감탄사: 아 / 부사어: 정말",
        "5) '책을 읽는' (소녀가를 꾸미는 관형어)"
      ]}
    ]
  },
  {
    id: "eng_elem_gram", subject: "영어", stage: "elem", grade: "초등", tone: "#B4345F",
    title: "초등 영문법 한 장: be동사·일반동사", sub: "초등 3~6학년 · 부정문·의문문까지",
    sections: [
      { t: "concept", title: "핵심 개념", items: [
        "be동사는 '~이다, ~에 있다'를 뜻하며 am / are / is 세 가지입니다.",
        "일반동사는 움직임·행동을 나타냅니다. (like, go, play …)",
        "주어가 3인칭 단수(he, she, it)이고 현재이면 일반동사 뒤에 -s를 붙입니다.",
        "부정문은 be동사 뒤에 not, 일반동사 앞에 don't/doesn't를 씁니다."
      ]},
      { t: "table", title: "주어에 따른 be동사", head: ["주어", "be동사", "줄임말"], rows: [
        ["I", "am", "I'm"],
        ["You / We / They", "are", "You're / We're / They're"],
        ["He / She / It", "is", "He's / She's / It's"]
      ]},
      { t: "formula", title: "문장 만드는 순서", items: [
        "긍정: 주어 + be동사 + 형용사/명사   →  She is happy.",
        "부정: 주어 + be동사 + not   →  She is not happy.",
        "의문: be동사 + 주어 ~?   →  Is she happy?  (Yes, she is. / No, she isn't.)",
        "일반동사 긍정: He likes apples.   부정: He doesn't like apples.   의문: Does he like apples?"
      ]},
      { t: "memo", title: "암기 포인트", items: [
        "doesn't / doesn't 뒤 동사는 항상 원형 (likes ✗ → like)",
        "3인칭 단수 -s: go → goes, watch → watches, study → studies",
        "-ing 붙일 때: run → running, make → making, play → playing"
      ]},
      { t: "quiz", title: "연습 문제", items: [
        "I (am / is / are) a student.",
        "They (am / is / are) my friends.",
        "She (like / likes) music.",
        "다음을 부정문으로: He plays soccer.",
        "다음을 의문문으로: You are hungry.",
        "빈칸에 알맞은 말: ___ your mother a teacher?  (be동사)"
      ]},
      { t: "answer", title: "정답", items: [
        "1) am  2) are  3) likes",
        "4) He doesn't play soccer.",
        "5) Are you hungry?",
        "6) Is"
      ]}
    ]
  },
  {
    id: "eng_m1_tense", subject: "영어", stage: "mid", grade: "중1", tone: "#B4345F",
    title: "시제 4가지 한 장 정리", sub: "중등 1~2학년 · 현재·진행·과거·미래",
    sections: [
      { t: "table", title: "시제 한눈에 보기", head: ["시제", "형태", "쓰임"], rows: [
        ["현재", "동사원형 / 3인칭 -s", "습관·사실·불변의 진리"],
        ["현재진행", "be + -ing", "지금 하고 있는 일"],
        ["과거", "동사 + -ed / 불규칙", "이미 끝난 일"],
        ["미래", "will + 원형 / be going to + 원형", "앞으로 할 일·계획"]
      ]},
      { t: "memo", title: "꼭 외울 불규칙동사 12", items: [
        "go–went / have–had / do–did / make–made",
        "take–took / come–came / see–saw / eat–ate",
        "get–got / give–gave / know–knew / buy–bought"
      ]},
      { t: "formula", title: "만드는 규칙", items: [
        "현재진행: am/are/is + 동사-ing  (I am studying.)",
        "과거 규칙 변화: -e로 끝나면 +d(liked), 자음+y는 y→i+ed(studied), 단모음+자음으로 끝나면 자음을 한 번 더 (stop → stopped, plan → planned)",
        "미래: will은 즉석 결정, be going to는 이미 정한 계획"
      ]},
      { t: "example", title: "대표 예시", items: [
        "She studies English every day. (현재)",
        "She is studying English now. (현재진행)",
        "She studied English yesterday. (과거)",
        "She will study English tomorrow. (미래)"
      ]},
      { t: "quiz", title: "연습 문제", items: [
        "He (go / goes) to school by bus every day.",
        "Look! It (is raining / rains) now.",
        "I (visit / visited) my grandmother last weekend.",
        "We (will meet / met) at 3 p.m. tomorrow.",
        "다음을 과거형으로: She buys a book.",
        "다음을 현재진행형으로: They play basketball."
      ]},
      { t: "answer", title: "정답", items: [
        "1) goes  2) is raining  3) visited  4) will meet",
        "5) She bought a book.   6) They are playing basketball."
      ]}
    ]
  },
  {
    id: "sci5_solution", subject: "과학", stage: "elem", grade: "초5", tone: "#0B8A76",
    title: "용해와 용액 · 진하기 비교", sub: "초등 5학년 과학 · 실험 정리와 서술형",
    sections: [
      { t: "concept", title: "핵심 개념", items: [
        "용질: 물에 녹는 물질 (소금, 설탕)", "용매: 녹이는 액체 (보통 물)", "용액: 용질이 용매에 고르게 섞인 것",
        "용해: 용질이 용매에 눈에 보이지 않게 섞이는 현상",
        "물의 온도가 높을수록 대부분의 고체 용질이 더 많이 녹습니다.",
        "용액의 진하기는 '같은 양의 물에 녹은 용질의 양'으로 비교합니다."
      ]},
      { t: "formula", title: "실험 규칙", items: [
        "진하기 비교 실험에서 바꾸면 안 되는 것: 물의 양, 물의 온도, 젓는 횟수",
        "바꾸는 것: 용질의 양",
        "용액의 무게 = 용매의 무게 + 용질의 무게"
      ]},
      { t: "memo", title: "암기 포인트", items: [
        "소금물의 무게 = 물의 무게 + 소금의 무게",
        "녹는 양은 온도에 따라 달라지지만, '녹는 빠르기'와 '녹는 양'은 다르다",
        "용액은 투명하지만, 반드시 무색인 것은 아니다 (황산구리 용액은 파란색)"
      ]},
      { t: "example", title: "대표 예시", items: [
        "물 100mL에 소금 5g을 녹인 용액과 20g을 녹인 용액 중 더 진한 것은 20g 쪽입니다.",
        "물 50mL + 소금 10g = 소금물 60g"
      ]},
      { t: "quiz", title: "연습 문제", items: [
        "물 200mL에 설탕 30g을 녹인 설탕물의 무게는?",
        "용질과 용매를 각각 쓰시오. (소금물)",
        "더 진한 용액을 고르시오: 물 100mL+소금 10g / 물 100mL+소금 15g",
        "물의 온도가 높아지면 고체 용질이 녹는 양은 어떻게 됩니까?",
        "용액의 진하기를 비교할 때 같게 해야 하는 조건 두 가지를 쓰시오."
      ]},
      { t: "answer", title: "정답", items: [
        "1) 230g",
        "2) 용질: 소금, 용매: 물",
        "3) 물 100mL+소금 15g",
        "4) 대부분 더 많이 녹는다",
        "5) 물의 양, 물의 온도 (또는 젓는 횟수)"
      ]}
    ]
  },
  {
    id: "soc4_region", subject: "사회", stage: "elem", grade: "초4", tone: "#9A6206",
    title: "지역의 생활과 지역 문제", sub: "초등 4학년 사회 · 서술형 정리",
    sections: [
      { t: "concept", title: "핵심 개념", items: [
        "지역의 자연환경(땅의 모양, 기후)에 따라 사람들의 생활 모습이 달라집니다.",
        "산지가 많은 지역은 밭농사·과수원·목축, 평야 지역은 논농사, 해안 지역은 어업·양식업이 발달합니다.",
        "중심지는 사람과 물자가 모이고 여러 기능이 모인 곳입니다.",
        "지역 문제에는 교통 혼잡, 쓰레기, 주택 부족, 인구 감소 등이 있고, 주민과 지자체가 함께 해결합니다."
      ]},
      { t: "memo", title: "암기 포인트", items: [
        "자연환경 → 생활 모습 → 직업의 순서로 연결해 설명하기",
        "지역 문제 해결 방법은 '시설', '제도', '주민 참여' 세 가지로 나누어 말하기",
        "우리 지역의 문제를 고를 때는 '내가 실제로 겪은 불편'에서 시작하기"
      ]},
      { t: "example", title: "서술형 예시", items: [
        "「우리 동네는 버스가 자주 오지 않아 등교가 불편합니다. 버스 노선을 늘리거나, 등교 시간에 맞춰 운행 횟수를 늘리는 방법으로 해결할 수 있습니다.」",
        "→ 문제 + 원인 + 해결 방법 3단으로 쓰면 만점 답안이 됩니다."
      ]},
      { t: "quiz", title: "연습 문제", items: [
        "평야가 많은 지역에서 주로 발달하는 농사는?",
        "중심지의 뜻을 한 문장으로 쓰시오.",
        "지역 문제의 예를 두 가지 쓰시오.",
        "지역 문제를 해결하는 방법을 시설·제도·주민 참여로 각각 한 가지씩 쓰시오."
      ]},
      { t: "answer", title: "정답", items: [
        "1) 논농사(벼농사)",
        "2) 사람과 물자가 모이고 여러 기능이 모여 있는 곳",
        "3) 교통 혼잡, 쓰레기 문제(인구 감소, 주택 부족 등)",
        "4) 시설: 버스 정류장 확충 / 제도: 분리배출 규정 강화 / 주민 참여: 마을 청소 활동"
      ]}
    ]
  },
  {
    id: "kids_trace", subject: "유치", stage: "kids", grade: "유치", tone: "#D9532A",
    title: "선긋기·모양 따라 그리기 활동지", sub: "유치 · 3~5세 · 소근육·집중력",
    sections: [
      { t: "guide", title: "활동 방법", items: [
        "점선을 따라 천천히 그어 보세요. 삐뚤어져도 괜찮아요.",
        "한 줄을 다 그린 뒤 스스로 칭찬해 주세요. (예: \"와, 끝까지 그렸네!\")"
      ]},
      { t: "trace", title: "따라 긋기", rows: ["─", "│", "＼", "／", "○", "△"] },
      { t: "draw", title: "모양 찾아 색칠하기", h: 150 },
      { t: "memo-lines", title: "오늘의 칭찬" }
    ]
  },
  {
    id: "kids_count", subject: "유치", stage: "kids", grade: "유치", tone: "#0B8A76",
    title: "1~10 수 세기 활동지", sub: "유치 · 수 개념 · 하나씩 짚으며 세기",
    sections: [
      { t: "guide", title: "활동 방법", items: [
        "그림을 하나씩 짚으며 소리 내어 세어 보세요.",
        "센 수를 네모 안에 써 보세요. 숫자가 어려우면 점으로 찍어도 좋아요."
      ]},
      { t: "count", title: "세어 보고 쓰기", rows: [
        { dots: 3, ans: 3 }, { dots: 5, ans: 5 }, { dots: 7, ans: 7 }, { dots: 10, ans: 10 }
      ]},
      { t: "quiz", title: "더 많은 쪽에 ○표", items: ["●●●   /   ●●●●●", "●●●●●●●   /   ●●●●"] },
      { t: "answer", title: "정답", items: ["1) 오른쪽  2) 왼쪽"] }
    ]
  },
  {
    id: "kids_hangul", subject: "유치", stage: "kids", grade: "유치", tone: "#1B44B8",
    title: "자음·모음 따라 쓰기", sub: "유치 · 한글 첫걸음",
    sections: [
      { t: "guide", title: "활동 방법", items: [
        "소리를 먼저 말하고, 그다음 글자를 따라 써 보세요.",
        "ㄱ은 '그', ㄴ은 '느'처럼 소리와 함께 익히면 좋아요."
      ]},
      { t: "glyph", title: "따라 쓰기", rows: ["ㄱ", "ㄴ", "ㄷ", "ㅏ", "ㅓ", "ㅗ"] },
      { t: "write", title: "내 이름 쓰기", count: 2 },
      { t: "memo-lines", title: "오늘 배운 글자" }
    ]
  },
  {
    id: "eng_bookreport", subject: "영어", stage: "kids", grade: "유아~초등", tone: "#B4345F",
    title: "영어 그림책 독후활동지 (모든 책 공통)", sub: "유아~초등 · 읽고·그리고·쓰기",
    sections: [
      { t: "guide", title: "사용 방법", items: [
        "책을 읽기 전·읽는 중·읽은 후 세 단계로 나누어 씁니다.",
        "모르는 낱말은 뜻을 찾기보다 그림으로 기억해 보세요."
      ]},
      { t: "quiz", title: "Before Reading", items: [
        "표지를 보고 어떤 이야기일지 우리말로 써 보세요.",
        "주인공은 누구일까요?",
        "제목에서 아는 낱말을 모두 찾아 쓰세요."
      ]},
      { t: "words", title: "New Words", rows: 5 },
      { t: "draw", title: "My Favorite Scene", h: 130 },
      { t: "write", title: "After Reading — 3문장으로 쓰기", count: 3 },
      { t: "quiz", title: "느낀 점 (우리말)", items: ["가장 기억에 남는 장면과 그 이유를 써 보세요."] }
    ]
  },
  {
    id: "eng_brownbear", subject: "영어", stage: "kids", grade: "유아~초2", tone: "#D9532A",
    title: "Brown Bear 독후활동지", sub: "그림책 1권 완전 활용 · 색·동물 패턴",
    sections: [
      { t: "guide", title: "책 소개", items: [
        "\"Brown Bear, Brown Bear, What Do You See?\"는 같은 문장이 반복되는 그림책입니다.",
        "반복 문장을 함께 읽으면 아이가 먼저 다음 문장을 말하게 됩니다."
      ]},
      { t: "table", title: "동물 · 색 짝짓기", head: ["동물", "색", "우리말"], rows: [
        ["bear", "brown", "곰 · 갈색"],
        ["bird", "red", "새 · 빨강"],
        ["duck", "yellow", "오리 · 노랑"],
        ["horse", "blue", "말 · 파랑"],
        ["frog", "green", "개구리 · 초록"],
        ["cat", "purple", "고양이 · 보라"]
      ]},
      { t: "quiz", title: "패턴 연습", items: [
        "What do you see?  I see a ______ looking at me.",
        "______ Bear, ______ Bear, what do you see?",
        "내가 좋아하는 동물과 색을 영어로 써 보세요: ______ / ______"
      ]},
      { t: "draw", title: "내가 본 것 그리기", h: 140 },
      { t: "write", title: "따라 쓰기", count: 4 },
      { t: "answer", title: "예시 답", items: ["1) yellow duck  2) Brown / Brown  3) 예) rabbit / white"] }
    ]
  }
];

/* ---------- 영어 레벨테스트 ---------- */
const LEVELS = [
  { id: "low", name: "초등 저학년", range: "초1~3 · 영어 시작 단계", note: "파닉스·기초 낱말·짧은 문장" },
  { id: "high", name: "초등 고학년", range: "초4~6 · 문장 읽기 단계", note: "어휘·문법·짧은 독해" },
  { id: "mid", name: "중등", range: "중1~3 · 독해 확장 단계", note: "문법·추론 독해·듣기" }
];

const AREAS = [
  { id: "phonics", name: "파닉스·발음", short: "파닉스", color: "#2B5CE6" },
  { id: "vocab", name: "어휘", short: "어휘", color: "#0B8A76" },
  { id: "sentence", name: "문장 이해", short: "문장", color: "#9A6206" },
  { id: "reading", name: "독해", short: "독해", color: "#5A46C0" },
  { id: "listening", name: "듣기", short: "듣기", color: "#B4345F" }
];

const QUESTIONS = {
  low: [
    { area: "phonics", q: "첫소리가 /b/인 낱말은?", choices: ["cat", "ball", "dog", "sun"], a: 1, ex: "ball은 /b/로 시작합니다. cat은 /k/, dog는 /d/, sun은 /s/입니다." },
    { area: "phonics", q: "'ship'의 첫소리는?", choices: ["/s/", "/ʃ/(sh)", "/tʃ/(ch)", "/θ/(th)"], a: 1, ex: "sh는 두 글자지만 /ʃ/ 한 소리입니다. s+h를 따로 읽지 않습니다." },
    { area: "phonics", q: "'make'와 모음 소리가 같은 낱말은?", choices: ["map", "name", "man", "mat"], a: 1, ex: "make와 name은 마지막 e 때문에 알파벳 이름 소리(/eɪ/)로 읽습니다. map·man·mat은 짧은 /æ/입니다." },
    { area: "vocab", q: "'사과'를 영어로 하면?", choices: ["apple", "banana", "orange", "grape"], a: 0, ex: "apple이 사과입니다. banana 바나나, orange 오렌지, grape 포도입니다." },
    { area: "vocab", q: "'pencil'의 뜻은?", choices: ["가위", "연필", "지우개", "공책"], a: 1, ex: "pencil은 연필입니다. 가위 scissors, 지우개 eraser, 공책 notebook입니다." },
    { area: "vocab", q: "동물이 아닌 것은?", choices: ["tiger", "rabbit", "table", "monkey"], a: 2, ex: "table은 '탁자'입니다. tiger 호랑이, rabbit 토끼, monkey 원숭이입니다." },
    { area: "sentence", q: "빈칸에 알맞은 것은?  I (  ) a student.", choices: ["am", "is", "are", "be"], a: 0, ex: "주어가 I이면 be동사는 am을 씁니다. I am = I'm입니다." },
    { area: "sentence", q: "빈칸에 알맞은 것은?  This is (  ) apple.", choices: ["a", "an", "the", "(없음)"], a: 1, ex: "apple은 모음 소리로 시작하므로 an을 씁니다. a는 자음 소리 앞에 씁니다." },
    { area: "sentence", q: "빈칸에 알맞은 것은?  (  ) is your name?", choices: ["What", "Who", "Where", "How"], a: 0, ex: "이름을 물을 때는 What is your name?이라고 합니다. Who는 '누구'입니다." },
    { area: "reading", passage: "Tom has a cat. The cat is white. Tom likes his cat. He plays with it every day.", q: "What does Tom have?", choices: ["a dog", "a cat", "a bird", "a fish"], a: 1, ex: "첫 문장 'Tom has a cat.'에서 확인할 수 있습니다." },
    { area: "reading", passage: "Tom has a cat. The cat is white. Tom likes his cat. He plays with it every day.", q: "What color is the cat?", choices: ["black", "white", "brown", "yellow"], a: 1, ex: "두 번째 문장 'The cat is white.'에 답이 있습니다." },
    { area: "reading", passage: "Tom has a cat. The cat is white. Tom likes his cat. He plays with it every day.", q: "What does Tom do with the cat?", choices: ["feeds it once a week", "plays with it every day", "washes it every day", "sells it"], a: 1, ex: "마지막 문장 'He plays with it every day.'가 근거입니다." },
    { area: "listening", audio: "I like apples.", q: "들은 문장에서 좋아한다고 말한 것은?", choices: ["사과", "바나나", "포도", "딸기"], a: 0, ex: "'I like apples.' = 나는 사과를 좋아해요." },
    { area: "listening", audio: "My name is Mina.", q: "들은 문장에서 이름은?", choices: ["Mina", "Nina", "Mia", "Lina"], a: 0, ex: "'My name is Mina.' = 내 이름은 미나야." },
    { area: "listening", audio: "Open your book, please.", q: "들은 문장이 시키는 행동은?", choices: ["책을 펴기", "책을 덮기", "창문을 열기", "가방을 메기"], a: 0, ex: "'Open your book'은 책을 펴라는 뜻입니다." }
  ],
  high: [
    { area: "phonics", q: "'knight'에서 소리 나지 않는 글자는?", choices: ["k", "n", "i", "t"], a: 0, ex: "knight의 k는 묵음입니다. night와 발음이 같습니다." },
    { area: "phonics", q: "'bread'의 모음 소리는?", choices: ["/iː/", "/e/", "/eɪ/", "/aɪ/"], a: 1, ex: "bread는 /bred/로, ea가 /e/ 소리입니다. bead는 /biːd/로 다릅니다." },
    { area: "phonics", q: "강세가 첫 음절에 있는 낱말은?", choices: ["banana", "computer", "elephant", "tomorrow"], a: 2, ex: "EL-e-phant는 첫 음절에 강세가 있습니다. banana는 두 번째, computer는 두 번째, tomorrow는 두 번째 음절에 강세가 있습니다." },
    { area: "vocab", q: "'brave'의 뜻은?", choices: ["용감한", "게으른", "조용한", "정직한"], a: 0, ex: "brave = 용감한. lazy 게으른, quiet 조용한, honest 정직한입니다." },
    { area: "vocab", q: "'borrow'의 반대말은?", choices: ["lend", "keep", "buy", "sell"], a: 0, ex: "borrow는 '빌리다', lend는 '빌려주다'입니다. 방향이 반대입니다." },
    { area: "vocab", q: "'environment'의 뜻은?", choices: ["환경", "경험", "장비", "경제"], a: 0, ex: "environment = 환경. experience 경험, equipment 장비, economy 경제입니다." },
    { area: "sentence", q: "빈칸에 알맞은 것은?  She (  ) to school every day.", choices: ["go", "goes", "going", "gone"], a: 1, ex: "주어 She는 3인칭 단수이고 현재 습관이므로 goes를 씁니다." },
    { area: "sentence", q: "빈칸에 알맞은 것은?  I (  ) my homework yesterday.", choices: ["do", "did", "does", "doing"], a: 1, ex: "yesterday가 있으므로 과거형 did를 씁니다." },
    { area: "sentence", q: "빈칸에 알맞은 것은?  There (  ) two books on the desk.", choices: ["is", "are", "was", "be"], a: 1, ex: "two books는 복수이므로 are를 씁니다." },
    { area: "reading", passage: "Many students bring plastic bottles to school. Plastic takes hundreds of years to break down. So our class started a 'Green Day' every Friday. On Green Day, we bring tumblers instead of bottles. Last month, we used 320 fewer bottles.", q: "What is the main idea?", choices: ["Plastic bottles are cheap.", "Students are reducing plastic waste.", "Tumblers are hard to carry.", "Green Day is on Monday."], a: 1, ex: "플라스틱 사용을 줄이려고 Green Day를 시작했다는 내용이 글의 중심입니다." },
    { area: "reading", passage: "Many students bring plastic bottles to school. Plastic takes hundreds of years to break down. So our class started a 'Green Day' every Friday. On Green Day, we bring tumblers instead of bottles. Last month, we used 320 fewer bottles.", q: "How often is Green Day?", choices: ["every day", "every Friday", "once a month", "every Monday"], a: 1, ex: "'a 'Green Day' every Friday'에서 확인할 수 있습니다." },
    { area: "reading", passage: "Many students bring plastic bottles to school. Plastic takes hundreds of years to break down. So our class started a 'Green Day' every Friday. On Green Day, we bring tumblers instead of bottles. Last month, we used 320 fewer bottles.", q: "How many fewer bottles did they use last month?", choices: ["32", "230", "320", "3,200"], a: 2, ex: "마지막 문장 'we used 320 fewer bottles'가 근거입니다." },
    { area: "listening", audio: "Turn left at the corner and you will see the library.", q: "도서관은 어디에 있습니까?", choices: ["모퉁이에서 왼쪽으로 돌면", "모퉁이에서 오른쪽으로 돌면", "공원 건너편에", "학교 안에"], a: 0, ex: "'Turn left at the corner'는 모퉁이에서 왼쪽으로 돌라는 말입니다." },
    { area: "listening", audio: "I have to finish my science report by Friday.", q: "과학 보고서 마감일은?", choices: ["월요일", "수요일", "금요일", "일요일"], a: 2, ex: "'by Friday'는 금요일까지라는 뜻입니다." },
    { area: "listening", audio: "The museum opens at nine thirty.", q: "박물관은 몇 시에 엽니까?", choices: ["9:00", "9:30", "10:00", "10:30"], a: 1, ex: "nine thirty = 9시 30분입니다." }
  ],
  mid: [
    { area: "phonics", q: "'record'를 명사로 쓸 때 강세는?", choices: ["첫 음절 (RE-cord)", "둘째 음절 (re-CORD)", "강세 없음", "셋째 음절"], a: 0, ex: "명사 record는 첫 음절에, 동사 record는 둘째 음절에 강세가 있습니다." },
    { area: "phonics", q: "'would you'의 자연스러운 연음은?", choices: ["/wʊd juː/를 또박또박", "/wʊdʒu/", "/wuːd ju/", "/wʌd jaɪ/"], a: 1, ex: "d + y가 만나 /dʒ/ 소리가 나 '우쥬'처럼 들립니다." },
    { area: "phonics", q: "'interesting'의 강세 위치는?", choices: ["첫 음절", "둘째 음절", "셋째 음절", "마지막 음절"], a: 0, ex: "IN-ter-est-ing처럼 첫 음절에 강세를 둡니다." },
    { area: "vocab", q: "'increase'의 반의어는?", choices: ["decrease", "improve", "include", "measure"], a: 0, ex: "increase(증가하다)의 반대는 decrease(감소하다)입니다." },
    { area: "vocab", q: "'reluctant'의 뜻에 가장 가까운 것은?", choices: ["꺼리는, 마지못한", "열정적인", "정확한", "관대한"], a: 0, ex: "reluctant = 꺼리는, 내키지 않는. eager(열망하는)의 반대입니다." },
    { area: "vocab", q: "'consequence'의 뜻은?", choices: ["결과", "원인", "조건", "약속"], a: 0, ex: "consequence = 결과. cause(원인)와 반대 관계로 기억하세요." },
    { area: "sentence", q: "빈칸에 알맞은 것은?  He suggested (  ) early.", choices: ["to leave", "leaving", "leave", "left"], a: 1, ex: "suggest는 동명사(-ing)를 목적어로 취합니다. suggest leaving = 일찍 떠나자고 제안했다." },
    { area: "sentence", q: "빈칸에 알맞은 것은?  If it (  ) tomorrow, we will cancel the trip.", choices: ["rains", "will rain", "rained", "raining"], a: 0, ex: "시간·조건의 부사절에서는 미래의 일도 현재형으로 씁니다." },
    { area: "sentence", q: "빈칸에 알맞은 것은?  The book (  ) by many students.", choices: ["read", "reads", "is read", "reading"], a: 2, ex: "책이 '읽히는' 대상이므로 수동태 is read가 맞습니다." },
    { area: "reading", passage: "Sleep is not wasted time. During sleep, the brain sorts what we learned during the day and stores important information. Studies show that students who sleep seven to nine hours remember more than those who sleep less than six. However, many teenagers sacrifice sleep to study. The result is often the opposite: poor concentration and lower grades.", q: "What is the main idea?", choices: ["Teenagers need less sleep.", "Sleep helps memory and learning.", "Studying late is always effective.", "Sleep has nothing to do with grades."], a: 1, ex: "잠이 학습 내용을 정리·저장해 기억을 돕는다는 것이 중심 내용입니다." },
    { area: "reading", passage: "Sleep is not wasted time. During sleep, the brain sorts what we learned during the day and stores important information. Studies show that students who sleep seven to nine hours remember more than those who sleep less than six. However, many teenagers sacrifice sleep to study. The result is often the opposite: poor concentration and lower grades.", q: "What often happens when students sleep less to study?", choices: ["They get better grades.", "They remember more.", "Their concentration drops.", "They need less sleep later."], a: 2, ex: "마지막 문장에서 'poor concentration and lower grades'라고 했습니다." },
    { area: "reading", passage: "Sleep is not wasted time. During sleep, the brain sorts what we learned during the day and stores important information. Studies show that students who sleep seven to nine hours remember more than those who sleep less than six. However, many teenagers sacrifice sleep to study. The result is often the opposite: poor concentration and lower grades.", q: "What does 'sacrifice' most nearly mean here?", choices: ["give up", "increase", "protect", "enjoy"], a: 0, ex: "수면을 '희생해서' 공부한다는 문맥이므로 give up(포기하다)에 가깝습니다." },
    { area: "listening", audio: "The assignment is due next Monday, not this Friday.", q: "과제 마감일은?", choices: ["이번 주 금요일", "다음 주 월요일", "다음 주 금요일", "이번 주 월요일"], a: 1, ex: "'next Monday, not this Friday'라고 분명히 말했습니다." },
    { area: "listening", audio: "I'd rather walk than take the bus because it's only ten minutes.", q: "버스 대신 걷는 이유는?", choices: ["버스가 비싸서", "10분밖에 안 걸려서", "버스가 없어서", "운동을 좋아해서"], a: 1, ex: "'it's only ten minutes'가 이유입니다." },
    { area: "listening", audio: "Please submit the form by 5 p.m. at the latest.", q: "서류 제출 마감 시각은?", choices: ["오전 5시", "오후 5시", "오후 6시", "정오"], a: 1, ex: "5 p.m. = 오후 5시, at the latest = 늦어도 그때까지." }
  ]
};

/* ---------- 결과 추천 ---------- */
const RECO_BY_AREA = {
  phonics: {
    tip: "소리와 글자 연결이 약해요. 낱말을 통째로 외우기보다 첫소리·끝소리를 소리 내어 구별하는 연습이 먼저입니다.",
    books: ["b1", "b2"], res: ["ebse-fun", "yt-storyline"], print: "eng_elem_gram"
  },
  vocab: {
    tip: "아는 낱말 수가 관건입니다. 하루 5개씩, 그림·문장과 함께 익히면 오래 남습니다.",
    books: ["b4", "b6"], res: ["oxford-owl", "ebse"], print: "eng_bookreport"
  },
  sentence: {
    tip: "문장 구조(주어+동사)를 잡으면 정확도가 올라갑니다. be동사·일반동사 구분부터 다시 확인하세요.",
    books: ["b7"], res: ["ebse", "ebs-primary"], print: "eng_elem_gram"
  },
  reading: {
    tip: "짧은 글에서 '누가·무엇을·왜'를 찾는 연습을 하세요. 매일 한 지문이면 충분합니다.",
    books: ["b10", "b12"], res: ["storyline", "ebse-book"], print: "eng_bookreport"
  },
  listening: {
    tip: "듣기는 반복이 답입니다. 같은 문장을 3번 듣고 따라 말해 보세요.",
    books: ["b4"], res: ["yt-storyline", "ebse"], print: "eng_bookreport"
  }
};

const BANDS = [
  { min: 90, label: "매우 탄탄 (자체 Lv.4)", tone: "#0B8A76", note: "지금 수준의 책을 스스로 읽을 수 있어요. 다음 단계는 '읽은 책 기록'과 짧은 독후감입니다." },
  { min: 75, label: "탄탄 (자체 Lv.3)", tone: "#2B5CE6", note: "기본기는 갖춰졌어요. 약한 영역 하나만 보완하면 상위 단계로 올라갑니다." },
  { min: 55, label: "기초 다지기 (자체 Lv.2)", tone: "#9A6206", note: "절반은 알고 있어요. 틀린 영역의 개념을 한 번 정리하고 같은 유형을 다시 풀어 보세요." },
  { min: 0, label: "처음부터 차근차근 (자체 Lv.1)", tone: "#D9532A", note: "지금은 기초를 세우는 시기예요. 파닉스·기본 문장부터 2주 계획으로 시작해 보세요." }
];
