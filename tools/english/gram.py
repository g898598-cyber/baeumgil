# -*- coding: utf-8 -*-
"""삼둥올백 영어 — 문법 문항 생성기.

정답을 손으로 적지 않고 어형표(활용표)에서 계산해 만든다.
그래서 문항·정답·해설이 서로 어긋날 수 없다. (build.py가 만들고 verify.py가 다시 검산)
"""
import random

# ---------------- 어형 자료 ----------------
# (주어, be동사 현재, 인칭표시)
SUBJ = [
    ("I", "am", "1s"), ("you", "are", "2"), ("he", "is", "3s"), ("she", "is", "3s"), ("it", "is", "3s"),
    ("we", "are", "1p"), ("they", "are", "3p"), ("Tom", "is", "3s"), ("Mina", "is", "3s"),
    ("my brother", "is", "3s"), ("the students", "are", "3p"), ("this book", "is", "3s"),
    ("these apples", "are", "3p"), ("our teacher", "is", "3s"), ("the dogs", "are", "3p"),
    ("my parents", "are", "3p"), ("the weather", "is", "3s"), ("her friends", "are", "3p"),
    ("that movie", "is", "3s"), ("the children", "are", "3p"), ("my father", "is", "3s"),
    ("the cats", "are", "3p"), ("this song", "is", "3s"), ("those shoes", "are", "3p"),
]
SUBJ_PRED = [
    ("I", "am", "tired"), ("you", "are", "kind"), ("he", "is", "busy"), ("she", "is", "happy"),
    ("it", "is", "cold"), ("we", "are", "ready"), ("they", "are", "hungry"), ("Tom", "is", "tall"),
    ("Mina", "is", "kind"), ("my brother", "is", "busy"), ("the students", "are", "ready"),
    ("this book", "is", "interesting"), ("these apples", "are", "fresh"), ("our teacher", "is", "kind"),
    ("the dogs", "are", "hungry"), ("my parents", "are", "busy"), ("the weather", "is", "cold"),
    ("her friends", "are", "kind"), ("that movie", "is", "boring"), ("the children", "are", "happy"),
    ("the soup", "is", "hot"), ("this bag", "is", "heavy"), ("the flowers", "are", "beautiful"),
    ("my room", "is", "clean"),
]
SING_SUBJ = [s for s in SUBJ if s[2] in ("1s", "3s")]
PLUR_SUBJ = [s for s in SUBJ if s[2] in ("1p", "2", "3p")]

V3 = {
    "go": "goes", "do": "does", "have": "has", "watch": "watches", "teach": "teaches", "wash": "washes",
    "fix": "fixes", "miss": "misses", "study": "studies", "carry": "carries", "fly": "flies", "try": "tries",
    "play": "plays", "buy": "buys", "say": "says", "enjoy": "enjoys", "like": "likes", "make": "makes",
    "take": "takes", "run": "runs", "swim": "swims", "read": "reads", "write": "writes", "walk": "walks",
    "eat": "eats", "drink": "drinks", "sleep": "sleeps", "help": "helps", "live": "lives", "love": "loves",
    "close": "closes", "open": "opens", "start": "starts", "finish": "finishes", "catch": "catches",
    "push": "pushes", "cry": "cries", "stay": "stays", "need": "needs", "want": "wants", "know": "knows",
    "think": "thinks", "come": "comes", "get": "gets", "feel": "feels", "look": "looks", "meet": "meets",
    "speak": "speaks", "wash": "washes", "kiss": "kisses", "guess": "guesses", "fly": "flies",
    "kiss": "kisses", "guess": "guesses", "push": "pushes",
}

ING = {
    "run": "running", "sit": "sitting", "get": "getting", "swim": "swimming", "begin": "beginning",
    "stop": "stopping", "plan": "planning", "make": "making", "take": "taking", "write": "writing",
    "come": "coming", "dance": "dancing", "have": "having", "lie": "lying", "die": "dying",
    "play": "playing", "study": "studying", "read": "reading", "eat": "eating", "sleep": "sleeping",
    "do": "doing", "go": "going", "see": "seeing", "live": "living", "travel": "traveling",
    "visit": "visiting", "open": "opening", "listen": "listening", "watch": "watching", "cook": "cooking",
    "rain": "raining", "snow": "snowing", "wear": "wearing", "talk": "talking",
}

ED = {
    "play": "played", "study": "studied", "stop": "stopped", "plan": "planned", "visit": "visited",
    "watch": "watched", "carry": "carried", "like": "liked", "cry": "cried", "help": "helped",
    "clean": "cleaned", "want": "wanted", "need": "needed", "start": "started", "finish": "finished",
    "open": "opened", "close": "closed", "move": "moved", "live": "lived", "enjoy": "enjoyed",
    "travel": "traveled", "rain": "rained", "snow": "snowed", "call": "called",
    "talk": "talked", "walk": "walked", "cook": "cooked", "dance": "danced", "smile": "smiled",
    "push": "pushed", "wait": "waited", "jump": "jumped",
}

PAST = {
    "go": "went", "see": "saw", "eat": "ate", "make": "made", "take": "took", "come": "came",
    "have": "had", "do": "did", "say": "said", "get": "got", "give": "gave", "write": "wrote",
    "buy": "bought", "teach": "taught", "think": "thought", "find": "found", "tell": "told",
    "run": "ran", "sing": "sang", "swim": "swam", "know": "knew", "fly": "flew", "drink": "drank",
    "sleep": "slept", "read": "read", "put": "put", "cut": "cut", "meet": "met", "feel": "felt",
    "leave": "left", "bring": "brought", "catch": "caught", "hear": "heard", "lose": "lost",
    "win": "won", "sit": "sat", "stand": "stood", "speak": "spoke", "break": "broke",
    "drive": "drove", "fall": "fell", "wear": "wore", "send": "sent", "build": "built", "begin": "began",
}

PP = {
    "go": "gone", "see": "seen", "eat": "eaten", "make": "made", "take": "taken", "come": "come",
    "have": "had", "do": "done", "say": "said", "get": "gotten", "give": "given", "write": "written",
    "buy": "bought", "teach": "taught", "think": "thought", "find": "found", "tell": "told",
    "run": "run", "sing": "sung", "swim": "swum", "know": "known", "fly": "flown", "drink": "drunk",
    "sleep": "slept", "read": "read", "meet": "met", "feel": "felt", "leave": "left",
    "bring": "brought", "catch": "caught", "hear": "heard", "lose": "lost", "win": "won",
    "speak": "spoken", "break": "broken", "drive": "driven", "fall": "fallen", "wear": "worn",
    "send": "sent", "build": "built", "begin": "begun", "be": "been",
    "put": "put", "cut": "cut", "sit": "sat", "stand": "stood",
}

# 동사마다 자연스러운 목적어·수식어
PHRASE = {
    "go": "to school", "do": "homework", "have": "a dog", "watch": "TV", "teach": "English",
    "wash": "the dishes", "fix": "the bike", "miss": "the bus", "study": "English", "carry": "the box",
    "fly": "to Jeju", "try": "again", "play": "soccer", "buy": "bread", "say": "hello",
    "enjoy": "music", "like": "music", "make": "cookies", "take": "the bus", "run": "in the park",
    "swim": "in the pool", "read": "books", "write": "a letter", "walk": "to school", "eat": "breakfast",
    "drink": "milk", "sleep": "well", "help": "my mother", "live": "in Seoul", "love": "animals",
    "close": "the door", "open": "the window", "start": "at nine", "finish": "at five",
    "catch": "the ball", "push": "the door", "cry": "a lot", "stay": "at home", "need": "a pen",
    "want": "water", "know": "the answer", "think": "about the trip", "come": "home", "get": "a letter",
    "feel": "happy", "look": "at the sky", "meet": "my friend", "speak": "Korean",
    "see": "a movie", "sit": "on the chair", "begin": "at nine", "dance": "well", "lie": "on the bed",
    "die": "in winter", "travel": "to Busan", "visit": "the museum", "listen": "to music",
    "cook": "dinner", "rain": "a lot", "snow": "a lot", "wear": "a hat", "talk": "on the phone",
    "stop": "the car", "plan": "a trip", "clean": "my room", "move": "to Busan", "call": "my friend",
    "wait": "for the bus", "jump": "high", "smile": "at me", "give": "a gift", "find": "my key",
    "tell": "a story", "sing": "a song", "know": "his name", "put": "the book on the desk",
    "cut": "the paper", "break": "the window", "drive": "a car", "fall": "down", "send": "an email",
    "build": "a house", "hear": "a sound", "lose": "my key", "win": "the game", "stand": "by the door",
    "leave": "early", "bring": "my bag", "think": "so", "kiss": "her cheek", "guess": "the answer",
}

CMP = {
    "big": "bigger", "small": "smaller", "tall": "taller", "short": "shorter", "fast": "faster",
    "slow": "slower", "old": "older", "young": "younger", "strong": "stronger", "happy": "happier",
    "easy": "easier", "busy": "busier", "early": "earlier", "heavy": "heavier", "pretty": "prettier",
    "kind": "kinder", "safe": "safer", "large": "larger", "hot": "hotter", "thin": "thinner",
    "wet": "wetter", "good": "better", "bad": "worse",
}
CMP_MORE = ["beautiful", "difficult", "interesting", "important", "expensive", "comfortable",
            "popular", "careful", "useful", "famous", "delicious"]

SUP = {
    "big": "biggest", "small": "smallest", "tall": "tallest", "short": "shortest", "fast": "fastest",
    "slow": "slowest", "old": "oldest", "young": "youngest", "strong": "strongest", "happy": "happiest",
    "easy": "easiest", "busy": "busiest", "early": "earliest", "heavy": "heaviest", "pretty": "prettiest",
    "kind": "kindest", "safe": "safest", "large": "largest", "hot": "hottest", "thin": "thinnest",
    "good": "best", "bad": "worst",
}

PLURAL = {
    "book": "books", "box": "boxes", "bus": "buses", "watch": "watches", "baby": "babies",
    "city": "cities", "boy": "boys", "day": "days", "man": "men", "woman": "women",
    "child": "children", "mouse": "mice", "foot": "feet", "tooth": "teeth", "fish": "fish",
    "sheep": "sheep", "knife": "knives", "leaf": "leaves", "potato": "potatoes", "photo": "photos",
    "class": "classes", "dish": "dishes", "family": "families", "key": "keys", "story": "stories",
    "toy": "toys", "apple": "apples", "orange": "oranges",
}

PRON = [("I", "me", "my"), ("you", "you", "your"), ("he", "him", "his"), ("she", "her", "her"),
        ("it", "it", "its"), ("we", "us", "our"), ("they", "them", "their")]

PREP_TIME = [("in", "July", "7월에"), ("in", "2026", "2026년에"), ("in", "winter", "겨울에"),
             ("in", "the morning", "아침에"), ("on", "Monday", "월요일에"),
             ("on", "Sunday morning", "일요일 아침에"), ("on", "May 5th", "5월 5일에"),
             ("at", "seven o'clock", "7시에"), ("at", "night", "밤에"), ("at", "noon", "정오에")]
PREP_PLACE = [("in", "the box", "상자 안에"), ("in", "Seoul", "서울에"), ("on", "the desk", "책상 위에"),
              ("on", "the wall", "벽에(붙어서)"), ("at", "the bus stop", "버스 정류장에"),
              ("at", "school", "학교에"), ("at", "the door", "문 앞에"),
              ("under", "the table", "탁자 아래에"), ("between", "the two chairs", "두 의자 사이에"),
              ("next to", "the window", "창문 옆에")]

TO_ONLY = ["want", "hope", "decide", "plan", "need", "learn", "promise", "choose", "agree",
           "expect", "refuse", "manage", "offer"]
ING_ONLY = ["enjoy", "finish", "mind", "avoid", "practice", "keep", "suggest", "consider", "give up"]

REL = [("The girl ___ is singing is my sister.", "who", ["which", "whose", "what"],
        "사람을 가리키는 관계대명사는 who입니다."),
       ("The book ___ I bought yesterday is interesting.", "which", ["who", "whose", "what"],
        "사물을 가리키는 관계대명사는 which입니다."),
       ("This is the boy ___ bag was stolen.", "whose", ["who", "which", "that"],
        "‘그 소년의 가방’처럼 소유를 나타낼 때는 whose를 씁니다."),
       ("I have a friend ___ lives in Busan.", "who", ["which", "whose", "what"],
        "사람을 가리키고 뒤에 동사가 오므로 who입니다."),
       ("The movie ___ we watched was boring.", "that", ["who", "whose", "what"],
        "사물을 가리키는 목적격 관계대명사 that을 씁니다."),
       ("The house ___ roof is red is very old.", "whose", ["who", "which", "that"],
        "‘그 집의 지붕’처럼 소유를 나타내므로 whose입니다."),
       ("He is the man ___ helped me.", "who", ["which", "whose", "what"],
        "사람을 가리키는 주격 관계대명사 who입니다."),
       ("This is the pen ___ I use every day.", "which", ["who", "whose", "what"],
        "사물을 가리키는 관계대명사 which입니다.")]

PASSIVE = [("The letter ___ by Tom yesterday.", "was written", ["wrote", "is wrote", "was write"],
            "과거의 수동태는 was/were + 과거분사입니다. write의 과거분사는 written입니다."),
           ("English ___ in many countries.", "is spoken", ["speaks", "is speaking", "spoke"],
            "현재의 수동태는 is/are + 과거분사입니다."),
           ("The cake ___ by my mother now.", "is being made", ["is made", "makes", "was making"],
            "지금 만들어지고 있으므로 is being + 과거분사입니다."),
           ("The bridge ___ in 1990.", "was built", ["built", "is built", "has built"],
            "1990년이라는 과거 시점이므로 was + 과거분사입니다."),
           ("This song ___ by many people.", "is loved", ["loves", "is loving", "loved"],
            "‘사랑받는다’는 수동이므로 is + 과거분사입니다."),
           ("The homework ___ before dinner.", "was finished", ["finished", "is finish", "was finishing"],
            "숙제가 ‘끝내졌다’는 수동이므로 was + 과거분사입니다."),
           ("The tree ___ every spring.", "is planted", ["plants", "is planting", "planted"],
            "나무가 ‘심어진다’는 수동이므로 is + 과거분사입니다."),
           ("The song ___ by the children.", "was sung", ["sang", "was sang", "is sing"],
            "수동태는 be + 과거분사입니다. sing의 과거분사는 sung입니다.")]

AGREE = [("Everyone ___ ready for the test.", "is", ["are", "were", "be"],
          "Everyone은 단수로 취급하므로 is를 씁니다."),
         ("The number of students ___ increasing.", "is", ["are", "were", "be"],
          "‘The number of + 복수명사’의 동사는 단수입니다."),
         ("A number of students ___ absent today.", "are", ["is", "was", "be"],
          "‘A number of + 복수명사’는 ‘많은’이라는 뜻으로 복수 동사를 씁니다."),
         ("Each of the boys ___ a book.", "has", ["have", "are", "were"],
          "Each of + 복수명사는 단수로 취급하므로 has입니다."),
         ("The news ___ very surprising.", "is", ["are", "were", "be"],
          "news는 형태는 복수지만 단수로 취급합니다."),
         ("My friends ___ soccer every Saturday.", "play", ["plays", "is playing", "was play"],
          "주어 My friends가 복수이므로 동사원형 play를 씁니다."),
         ("Mathematics ___ my favorite subject.", "is", ["are", "were", "be"],
          "학문 이름 Mathematics는 단수로 취급합니다.")]

ARTICLE = [("I have ___ apple every morning.", "an", ["a", "the", "some"],
            "apple은 모음 소리로 시작하므로 an을 씁니다."),
           ("She is ___ honest girl.", "an", ["a", "the", "some"],
            "honest는 h를 발음하지 않아 모음 소리로 시작하므로 an입니다."),
           ("___ sun rises in the east.", "The", ["A", "An", "Some"],
            "세상에 하나뿐인 것을 가리킬 때는 the를 씁니다."),
           ("He is ___ university student.", "a", ["an", "the", "some"],
            "university는 ‘유’ 소리로 시작하므로 a를 씁니다."),
           ("We waited for ___ hour.", "an", ["a", "the", "some"],
            "hour는 h를 발음하지 않으므로 an을 씁니다."),
           ("She plays ___ violin very well.", "the", ["a", "an", "some"],
            "악기를 연주할 때는 the를 씁니다.")]

CONJ = [("It was raining, ___ we stayed at home.", "so", ["because", "although", "or"],
         "앞의 내용이 원인, 뒤가 결과이므로 so(그래서)를 씁니다."),
        ("___ it was cold, she went outside.", "Although", ["Because", "So", "And"],
         "‘추웠지만 나갔다’는 대조이므로 Although입니다."),
        ("I stayed home ___ I was sick.", "because", ["so", "although", "but"],
         "아팠기 때문에 집에 있었다는 원인이므로 because입니다."),
        ("He is young, ___ he is very wise.", "but", ["because", "so", "or"],
         "‘어리지만 지혜롭다’는 대조이므로 but입니다."),
        ("Would you like tea ___ coffee?", "or", ["and", "but", "so"],
         "둘 중 하나를 고르는 선택이므로 or입니다.")]

ADVERB = [("The soup tastes ___.", "good", ["well", "goodly", "best"],
           "taste는 감각동사라 뒤에 형용사 good을 씁니다."),
          ("She sings very ___.", "well", ["good", "nice", "beautiful"],
           "동사 sings를 꾸미는 것은 부사 well입니다."),
          ("He runs ___.", "quickly", ["quick", "quicker", "quickest"],
           "동사 runs를 꾸미므로 부사 quickly입니다."),
          ("Please speak ___.", "slowly", ["slow", "slower", "slowest"],
           "동사 speak를 꾸미므로 부사 slowly입니다."),
          ("The flower smells ___.", "sweet", ["sweetly", "sweetness", "more sweet"],
           "smell은 감각동사라 뒤에 형용사 sweet을 씁니다.")]

WRONG_RULE = [
    ("The boy who is standing there is my brother.", "The boy which is standing there is my brother.",
     "사람을 가리키는 관계대명사는 who입니다."),
    ("She goes to school by bus.", "She go to school by bus.",
     "주어 She가 3인칭 단수이므로 goes를 씁니다."),
    ("I have never seen this movie.", "I have never saw this movie.",
     "현재완료는 have + 과거분사이므로 seen을 씁니다."),
    ("The book was written by a famous writer.", "The book was wrote by a famous writer.",
     "수동태는 be + 과거분사이므로 written입니다."),
    ("This bag is more expensive than that one.", "This bag is more expensiver than that one.",
     "expensive는 more를 붙여 비교급을 만듭니다."),
    ("There are many children in the park.", "There are many childs in the park.",
     "child의 복수형은 children입니다."),
    ("He didn't go to the party yesterday.", "He didn't went to the party yesterday.",
     "didn't 뒤에는 동사원형 go를 씁니다."),
    ("I am interested in music.", "I am interesting in music.",
     "사람이 느끼는 감정은 -ed형 interested입니다."),
    ("The news is very surprising.", "The news are very surprising.",
     "news는 단수로 취급하므로 is를 씁니다."),
    ("We will meet on Monday.", "We will meet in Monday.",
     "요일 앞에는 전치사 on을 씁니다."),
    ("She is an honest person.", "She is a honest person.",
     "honest는 모음 소리로 시작하므로 an을 씁니다."),
    ("If I were you, I would study harder.", "If I was you, I would study harder.",
     "가정법 과거에서는 주어가 I여도 were를 씁니다."),
    ("He suggested going to the beach.", "He suggested to go to the beach.",
     "suggest 뒤에는 동명사(-ing)를 씁니다."),
    ("The girl whose hair is long is my cousin.", "The girl who hair is long is my cousin.",
     "소유를 나타내는 관계대명사는 whose입니다."),
    ("I look forward to hearing from you.", "I look forward to hear from you.",
     "look forward to의 to는 전치사라 뒤에 동명사가 옵니다."),
    ("He has been living here for ten years.", "He has been living here since ten years.",
     "기간에는 for, 시작 시점에는 since를 씁니다."),
    ("Neither of the answers is correct.", "Neither of the answers are correct.",
     "Neither of + 복수명사는 단수 동사를 씁니다."),
    ("The movie made me cry.", "The movie made me to cry.",
     "사역동사 make 뒤의 목적격 보어에는 동사원형을 씁니다."),
    ("She can swim very well.", "She can swims very well.",
     "조동사 can 뒤에는 동사원형을 씁니다."),
    ("This is the house where he lived.", "This is the house which he lived.",
     "장소를 나타내는 관계부사 where를 씁니다."),
    ("He is used to getting up early.", "He is used to get up early.",
     "be used to의 to는 전치사라 뒤에 동명사가 옵니다."),
    ("I would rather stay home.", "I would rather to stay home.",
     "would rather 뒤에는 동사원형을 씁니다."),
    ("The more you practice, the better you get.", "The more you practice, the more better you get.",
     "better는 이미 비교급이므로 more를 붙이지 않습니다."),
    ("Hardly had he arrived when it started to rain.", "Hardly he had arrived when it started to rain.",
     "부정어 Hardly가 문두에 오면 주어와 동사가 도치됩니다."),
]

TIME_CUE = [("yesterday", "past"), ("last night", "past"), ("two days ago", "past"),
            ("now", "now"), ("right now", "now"), ("tomorrow", "future"), ("next week", "future"),
            ("every day", "present"), ("usually", "present"), ("these days", "now")]


def _wrong3(v):
    """3인칭 단수 정답에 대한 그럴듯한 오답 후보."""
    out = [v, v + "s", v + "es", ING.get(v, v + "ing")]
    if v.endswith("y") and v[-2] not in "aeiou":
        out.append(v[:-1] + "ies")
    return out


def _wronged(v):
    """규칙 과거형 정답에 대한 오답 후보."""
    out = [v, v + "ed", "was " + v, "have " + v]
    if v.endswith("y") and v[-2] not in "aeiou":
        out.append(v[:-1] + "ied")
    return out


def _wronging(v):
    out = [v, v + "ing"]
    if v.endswith("e"):
        out.append(v + "eing")
    return out


def _opts(answer, pool, rng, n=3):
    out = [answer]
    cand = [x for x in pool if x != answer]
    rng.shuffle(cand)
    for x in cand:
        if len(out) >= n + 1:
            break
        if x not in out:
            out.append(x)
    rng.shuffle(out)
    return out, out.index(answer)


def _cap(q):
    """문장 첫 글자가 소문자면 대문자로 바꾼다. (빈칸 ___로 시작하면 그대로)"""
    if not q:
        return q
    if q[0].islower():
        return q[0].upper() + q[1:]
    return q


def _item(q, answer, pool, sol, sk, con, rng):
    q = _cap(q)
    ch, a = _opts(answer, pool, rng)
    return {"q": q, "ch": ch, "a": a, "sol": sol, "sk": sk, "con": con}


# ---------------- 유형별 문항 ----------------
def g_be(rng):
    kind = rng.choice(["present", "past"])
    if kind == "present":
        s, f, adj = rng.choice(SUBJ_PRED)
        q = "%s ___ %s." % (s, adj)
        return _item(q, f, ["am", "is", "are", "be"],
                     "주어 %s에 맞는 be동사는 %s입니다." % (s, f), "be-present", "be동사", rng)
    s, f, p = rng.choice([x for x in SUBJ if x[2] in ("1s", "3s", "1p", "2", "3p") and x[0] not in
                          ("the weather", "this book", "that movie", "this song", "these apples", "those shoes")])
    f2 = "was" if (p in ("1s", "3s") or s in ("I",)) else "were"
    q = "%s ___ at home yesterday." % s
    return _item(q, f2, ["was", "were", "is", "are"],
                 "과거의 be동사는 주어가 단수이면 was, 복수이면 were입니다. (주어: %s)" % s,
                 "be-past", "be동사 과거", rng)


def g_verb_s(rng):
    v = rng.choice(list(V3.keys()))
    s = rng.choice(["He", "She", "Tom", "Mina", "My brother", "The boy", "My sister"])
    ph = PHRASE.get(v, "the book")
    pool = _wrong3(v)
    tail = "" if v in ("have", "like", "love", "know", "want", "need") else " every day"
    return _item("%s ___ %s%s." % (s, ph, tail), V3[v], pool,
                 "주어 %s는 3인칭 단수이므로 동사에 -s(-es)를 붙여 %s를 씁니다." % (s, V3[v]),
                 "verb-3rd-s", "일반동사 3인칭 단수", rng)


def g_verb_s_form(rng):
    v = rng.choice(list(V3.keys()))
    pool = [v, PAST.get(v, v + "ed"), ING.get(v, v + "ing"), PP.get(v, v + "ed")]
    return _item("‘%s’의 3인칭 단수형으로 알맞은 것은?" % v, V3[v], pool,
                 "3인칭 단수 주어가 오면 동사 뒤에 -s 또는 -es를 붙입니다. → %s" % V3[v],
                 "verb-3rd-s", "일반동사 3인칭 단수", rng)


def g_ing(rng):
    v = rng.choice(list(ING.keys()))
    s = rng.choice(["He", "She", "The baby", "My mother", "Tom", "My brother", "My sister"])
    ph = PHRASE.get(v, "the book")
    pool = ["is " + ING[v], "is " + v, V3.get(v, v + "s"), "are " + ING[v]]
    return _item("%s ___ %s now. (지금 ~하는 중)" % (s, ph), "is " + ING[v], pool,
                 "현재진행형은 be + -ing입니다. 주어 %s에 맞는 be동사는 is이고, %s의 -ing형은 %s입니다." % (s, v, ING[v]),
                 "verb-ing", "현재진행형", rng)


def g_ing_form(rng):
    v = rng.choice(list(ING.keys()))
    pool = [V3.get(v, v + "s"), PAST.get(v, v + "ed"), PP.get(v, v + "ed"), v]
    return _item("‘%s’의 -ing형으로 알맞은 것은?" % v, ING[v], pool,
                 "%s의 -ing형은 %s입니다." % (v, ING[v]), "verb-ing", "현재진행형", rng)


def g_past(rng):
    v = rng.choice(list(ED.keys()))
    ph = PHRASE.get(v, "the room")
    pool = _wronged(v)
    return _item("I ___ %s yesterday." % ph, ED[v], pool,
                 "yesterday가 있어 과거형을 씁니다. %s의 과거형은 %s입니다." % (v, ED[v]),
                 "past-regular", "규칙동사 과거", rng)


def g_past_irr(rng):
    v = rng.choice(list(PAST.keys()))
    ph = PHRASE.get(v, "the book")
    pool = [v, PP[v], "was " + v, "have " + PP[v]]
    return _item("He ___ %s last Sunday." % ph, PAST[v], pool,
                 "last Sunday처럼 과거를 나타내는 말이 있으므로 과거형을 씁니다. %s의 과거형은 %s입니다." % (v, PAST[v]),
                 "past-irregular", "불규칙동사 과거", rng)


def g_past_irr_form(rng):
    v = rng.choice(list(PAST.keys()))
    pool = [v, PP[v], ING.get(v, v + "ing"), V3.get(v, v + "s"), v + "ed"]
    return _item("‘%s’의 과거형으로 알맞은 것은?" % v, PAST[v], pool,
                 "%s의 과거형은 %s, 과거분사형은 %s입니다." % (v, PAST[v], PP[v]),
                 "past-irregular", "불규칙동사 과거", rng)


def g_perfect(rng):
    v = rng.choice([x for x in PP.keys() if x != "be"])
    s = rng.choice(["I", "She", "He", "We", "They", "Tom"])
    have = "has" if s in ("She", "He", "Tom") else "have"
    ph = PHRASE.get(v, "the book")
    pool = [have + " " + PP[v], have + " " + PAST.get(v, v), have + " " + v, "had " + PP[v],
            "is " + PP[v], have + " been " + ING.get(v, v + "ing")]
    adv = rng.choice(["never", "already", "just"])
    ko = {"never": "한 번도 ~한 적이 없다", "already": "이미 ~했다", "just": "방금 ~했다"}[adv]
    if v == "be":
        q = "%s ___ %s %s to Jeju. (%s)" % (s, adv, PP[v], ko)
    else:
        q = "%s ___ %s %s %s. (%s)" % (s, adv, PP[v], ph, ko)
    return _item(q, have + " " + PP[v], pool,
                 "현재완료는 have/has + 과거분사입니다. 주어 %s에 맞는 have/has는 %s, %s의 과거분사는 %s입니다." % (s, have, v, PP[v]),
                 "present-perfect", "현재완료", rng)


def g_future(rng):
    s = rng.choice(["I", "She", "We", "They", "He"])
    v = rng.choice(["visit", "study", "meet", "go", "buy", "cook", "read"])
    cue = rng.choice(["tomorrow", "next week", "next month", "this evening"])
    ph = PHRASE.get(v, "the book")
    pool = ["will " + v, v + "s", "will " + v + "s", "am " + v]
    return _item("%s ___ %s %s." % (s, ph, cue), "will " + v, pool,
                 "%s처럼 미래를 나타내는 말이 있으므로 will + 동사원형을 씁니다." % cue,
                 "future", "미래시제", rng)


def g_modal(rng):
    m = rng.choice(["can", "must", "should", "may", "will"])
    v = rng.choice(["open", "go", "read", "study", "help", "swim"])
    ko = {"can": "할 수 있다", "must": "해야 한다", "should": "하는 것이 좋다", "may": "해도 된다", "will": "할 것이다"}[m]
    ph = PHRASE.get(v, "the book")
    pool = [m + " " + v, m + " " + V3[v], m + " to " + v, m + " " + v + "ed"]
    return _item("You ___ %s." % ph, m + " " + v, pool,
                 "조동사 %s 뒤에는 항상 동사원형이 옵니다. (%s)" % (m, ko),
                 "modal", "조동사", rng)


def g_plural(rng):
    n = rng.choice(list(PLURAL.keys()))
    pool = [PLURAL[n], n, n + "s", n + "es", n[:-1] + "ies"]
    return _item("‘%s’의 복수형으로 알맞은 것은?" % n, PLURAL[n], pool,
                 "%s의 복수형은 %s입니다." % (n, PLURAL[n]), "plural", "명사 복수형", rng)


def g_pronoun(rng):
    s, o, p = rng.choice(PRON)
    kind = rng.choice(["obj", "poss"])
    allforms = [x for t in PRON for x in t] + ["myself", "yourself", "himself", "herself", "ourselves", "themselves"]
    if kind == "obj":
        pool = [o] + [x for x in allforms if x != o]
        return _item("Please help ___ with this bag.", o, pool,
                     "%s의 목적격은 %s입니다." % (s, o), "pronoun", "인칭대명사", rng)
    pool = [p] + [x for x in allforms if x != p]
    return _item("This is ___ book.", p, pool,
                 "%s의 소유격은 %s입니다." % (s, p), "pronoun", "소유격", rng)


def g_prep_time(rng):
    p, t, ko = rng.choice(PREP_TIME)
    pool = [p, "in", "on", "at", "for"]
    return _item("We meet ___ %s. (%s)" % (t, ko), p, pool,
                 "‘%s’는 ‘%s’라는 뜻이므로 전치사 %s를 씁니다." % (t, ko, p),
                 "prep-time", "시간 전치사", rng)


def g_prep_place(rng):
    p, t, ko = rng.choice(PREP_PLACE)
    pool = [p, "in", "on", "at", "under", "between", "next to"]
    return _item("The cat is ___ %s. (%s)" % (t, ko), p, pool,
                 "‘%s’는 ‘%s’라는 뜻이므로 전치사 %s를 씁니다." % (t, ko, p),
                 "prep-place", "장소 전치사", rng)


def g_question(rng):
    s = rng.choice(["he", "she", "Tom", "Mina", "your brother"])
    v = rng.choice(["like", "play", "want", "need", "eat", "study"])
    ph = PHRASE.get(v, "music")
    ans = "Does " + s + " " + v + " " + ph + "?"
    pool = [ans, "Do " + s + " " + v + " " + ph + "?", "Does " + s + " " + V3[v] + " " + ph + "?",
            "Is " + s + " " + v + " " + ph + "?"]
    return _item("다음을 의문문으로 바꾼 것으로 알맞은 것은?\n%s %s %s." % (s[0].upper() + s[1:], V3[v], ph),
                 ans, pool,
                 "주어가 3인칭 단수이므로 Does로 시작하고 뒤에는 동사원형을 씁니다.",
                 "question", "의문문", rng)


def g_negative(rng):
    s = rng.choice(["He", "She", "Tom", "They", "We"])
    v = rng.choice(["like", "go", "eat", "watch", "play", "study"])
    ph = PHRASE.get(v, "music")
    neg = "doesn't" if s in ("He", "She", "Tom") else "don't"
    pool = [neg + " " + v, neg + " " + V3[v], "not " + v, "isn't " + v]
    return _item("%s ___ %s." % (s, ph), neg + " " + v, pool,
                 "주어 %s에 맞는 부정은 %s + 동사원형입니다." % (s, neg), "negative", "부정문", rng)


def g_cmp(rng):
    a = rng.choice(list(CMP.keys()))
    pool = [CMP[a], "more " + a, a + "er", "the " + CMP[a]]
    return _item("This box is ___ than that one.", CMP[a], pool,
                 "%s의 비교급은 %s입니다." % (a, CMP[a]), "comparative", "비교급", rng)


def g_cmp_more(rng):
    a = rng.choice(CMP_MORE)
    pool = ["more " + a, a + "er", a + "r", "most " + a]
    return _item("This book is ___ than that one.", "more " + a, pool,
                 "%s는 긴 형용사라 more를 앞에 붙여 비교급을 만듭니다." % a,
                 "comparative", "비교급", rng)


def g_sup(rng):
    a = rng.choice(list(SUP.keys()))
    pool = ["the " + SUP[a], SUP[a], "the " + CMP.get(a, "more " + a), "most " + a]
    return _item("She is ___ student in our class.", "the " + SUP[a], pool,
                 "최상급 앞에는 the를 붙입니다. %s의 최상급은 %s입니다." % (a, SUP[a]),
                 "superlative", "최상급", rng)


def g_relative(rng):
    q, ans, wrongs, sol = rng.choice(REL)
    return _item("빈칸에 알맞은 것을 고르세요.\n" + q, ans, wrongs + [ans], sol,
                 "relative", "관계대명사", rng)


PASSIVE_FORM = [
    ("Tom wrote the letter.", "The letter was written by Tom.",
     ["The letter was wrote by Tom.", "The letter is written by Tom.", "The letter written by Tom."],
     "과거의 능동문은 ‘was/were + 과거분사’의 수동태로 바꿉니다. write의 과거분사는 written입니다."),
    ("Many people speak English.", "English is spoken by many people.",
     ["English is spoke by many people.", "English speaks by many people.", "English was spoken by many people."],
     "현재의 능동문은 ‘is/are + 과거분사’의 수동태로 바꿉니다."),
    ("They built this bridge in 1990.", "This bridge was built in 1990.",
     ["This bridge is built in 1990.", "This bridge built in 1990.", "This bridge was build in 1990."],
     "과거 시점(1990)이므로 was + 과거분사 built를 씁니다."),
    ("My mother makes the cake.", "The cake is made by my mother.",
     ["The cake is make by my mother.", "The cake makes by my mother.", "The cake was made by my mother."],
     "현재의 능동문이므로 is + 과거분사 made를 씁니다."),
    ("Someone stole my bike.", "My bike was stolen.",
     ["My bike was stole.", "My bike is stolen.", "My bike stolen."],
     "누가 했는지 모를 때는 by를 생략합니다. steal의 과거분사는 stolen입니다."),
    ("The children sang the song.", "The song was sung by the children.",
     ["The song was sang by the children.", "The song is sung by the children.", "The song sung by the children."],
     "sing의 과거분사는 sung입니다. 과거이므로 was + sung입니다."),
]


def g_passive(rng):
    act, ans, wrongs, sol = rng.choice(PASSIVE_FORM)
    return _item("다음 문장을 수동태로 바꾼 것으로 알맞은 것은?\n" + act, ans, wrongs + [ans], sol,
                 "passive", "수동태", rng)


def g_agree(rng):
    q, ans, wrongs, sol = rng.choice(AGREE)
    return _item("빈칸에 알맞은 것을 고르세요.\n" + q, ans, wrongs + [ans], sol,
                 "agreement", "수일치", rng)


def g_article(rng):
    q, ans, wrongs, sol = rng.choice(ARTICLE)
    return _item("빈칸에 알맞은 것을 고르세요.\n" + q, ans, wrongs + [ans], sol,
                 "article", "관사", rng)


def g_conj(rng):
    q, ans, wrongs, sol = rng.choice(CONJ)
    return _item("빈칸에 알맞은 것을 고르세요.\n" + q, ans, wrongs + [ans], sol,
                 "conjunction", "접속사", rng)


def g_adverb(rng):
    q, ans, wrongs, sol = rng.choice(ADVERB)
    return _item("빈칸에 알맞은 것을 고르세요.\n" + q, ans, wrongs + [ans], sol,
                 "adverb", "형용사·부사", rng)


TO_PAIR = [("want", "buy", "a new bag"), ("hope", "visit", "my grandmother"),
           ("decide", "study", "English"), ("plan", "meet", "my friend"),
           ("need", "finish", "my homework"), ("learn", "swim", "in the pool"),
           ("promise", "call", "my mother"), ("choose", "read", "this book"),
           ("agree", "help", "my brother"), ("expect", "see", "a movie"),
           ("refuse", "eat", "the food"), ("manage", "carry", "the box"),
           ("offer", "help", "my friend")]
GER_PAIR = [("enjoy", "read", "books"), ("finish", "write", "the letter"),
            ("mind", "open", "the window"), ("avoid", "eat", "too much sugar"),
            ("practice", "speak", "English"), ("keep", "ask", "questions"),
            ("suggest", "go", "to the beach"), ("consider", "move", "to Busan"),
            ("give up", "play", "games")]


def g_toinf(rng):
    v, v2, ph = rng.choice(TO_PAIR)
    pool = ["to " + v2, v2 + "ing", v2, "to " + v2 + "ing"]
    return _item("I %s ___ %s." % (v, ph), "to " + v2, pool,
                 "%s 뒤에는 to부정사(to + 동사원형)가 옵니다." % v, "to-infinitive", "to부정사", rng)


def g_gerund(rng):
    v, v2, ph = rng.choice(GER_PAIR)
    pool = [v2 + "ing", "to " + v2, v2, "to " + v2 + "ing"]
    return _item("They %s ___ %s." % (v, ph), v2 + "ing", pool,
                 "%s 뒤에는 동명사(-ing)가 옵니다." % v, "gerund", "동명사", rng)


def g_tense_context(rng):
    cue, kind = rng.choice(TIME_CUE)
    v = rng.choice(["go", "see", "eat", "study", "play", "write", "read"])
    ph = PHRASE.get(v, "the book")
    if kind == "past":
        ans = PAST.get(v) or ED.get(v, v + "ed")
        pool = [ans, v, V3.get(v, v + "s"), "will " + v]
        sol = "‘%s’는 과거를 나타내므로 %s의 과거형 %s를 씁니다." % (cue, v, ans)
        q = "He ___ %s %s." % (ph, cue)
    elif kind == "future":
        ans = "will " + v
        pool = [ans, v, PAST.get(v) or ED.get(v, v + "ed"), V3.get(v, v + "s")]
        sol = "‘%s’는 미래를 나타내므로 will + 동사원형을 씁니다." % cue
        q = "He ___ %s %s." % (ph, cue)
    elif kind == "now":
        ing = ING.get(v, v + "ing")
        ans = "is " + ing
        pool = [ans, "is " + v, V3.get(v, v + "s"), "was " + ing]
        sol = "‘%s’는 지금 하고 있는 일이므로 현재진행형 is + -ing를 씁니다." % cue
        q = "He ___ %s %s." % (ph, cue)
    else:
        ans = V3.get(v, v + "s")
        pool = [ans, v, PAST.get(v) or ED.get(v, v + "ed"), "will " + v]
        sol = "‘%s’는 반복되는 일이므로 현재시제를 쓰고, 주어가 3인칭 단수라 %s를 씁니다." % (cue, ans)
        q = ("He %s ___ %s." % (cue, ph)) if cue in ("usually", "every day") else ("He ___ %s %s." % (ph, cue))
    return _item(q, ans, pool, sol, "tense", "시제", rng)


def g_err_sentence(rng):
    pool = WRONG_RULE[:]
    rng.shuffle(pool)
    pick = pool[:5]
    bad = pick[0]
    opts = [bad[1]] + [p[0] for p in pick[1:]]
    rng.shuffle(opts)
    return {"q": "다음 중 어법상 틀린 문장은?", "ch": opts, "a": opts.index(bad[1]),
            "sol": "‘%s’가 틀렸습니다. %s" % (bad[1], bad[2]), "sk": "err-sentence", "con": "어법"}


def g_correct_sentence(rng):
    pool = WRONG_RULE[:]
    rng.shuffle(pool)
    pick = pool[:4]
    good = pick[0]
    opts = [good[0]] + [p[1] for p in pick[1:]]
    rng.shuffle(opts)
    return {"q": "다음 중 어법상 올바른 문장은?", "ch": opts, "a": opts.index(good[0]),
            "sol": "나머지 문장은 어법에 맞지 않습니다. 예: ‘%s’ → ‘%s’ (%s)" % (pick[1][1], pick[1][0], pick[1][2]),
            "sk": "correct-sentence", "con": "어법"}


FAM = {
    "be": g_be, "verb_s": g_verb_s, "verb_s_form": g_verb_s_form,
    "ing": g_ing, "ing_form": g_ing_form, "past": g_past, "past_irr": g_past_irr,
    "past_irr_form": g_past_irr_form, "perfect": g_perfect, "future": g_future, "modal": g_modal,
    "plural": g_plural, "pronoun": g_pronoun, "prep_time": g_prep_time, "prep_place": g_prep_place,
    "question": g_question, "negative": g_negative, "cmp": g_cmp, "cmp_more": g_cmp_more,
    "sup": g_sup, "relative": g_relative, "passive": g_passive, "agree": g_agree,
    "article": g_article, "conj": g_conj, "adverb": g_adverb, "toinf": g_toinf, "gerund": g_gerund,
    "tense": g_tense_context, "err_sentence": g_err_sentence, "correct_sentence": g_correct_sentence,
}

PLAN = {
    "pre": {
        "chk": ["be", "verb_s", "plural", "pronoun", "prep_time"],
        "type": ["be", "verb_s", "ing", "past", "question", "negative", "plural", "article", "prep_time"],
        "deep": ["be", "verb_s", "ing", "past", "future", "question", "negative", "cmp", "article", "conj"],
    },
    "e5": {
        "chk": ["be", "verb_s", "ing", "plural", "pronoun", "article", "prep_time"],
        "type": ["be", "verb_s", "ing", "past", "past_irr", "future", "question", "negative", "cmp", "prep_place", "conj"],
        "deep": ["ing", "past_irr", "future", "modal", "cmp", "sup", "question", "negative", "toinf", "gerund", "tense"],
    },
    "e6": {
        "chk": ["verb_s", "verb_s_form", "ing_form", "plural", "pronoun", "prep_time", "be"],
        "type": ["ing", "past", "past_irr", "perfect", "future", "modal", "cmp", "sup", "article", "conj", "adverb"],
        "deep": ["perfect", "past_irr", "modal", "cmp", "sup", "relative", "toinf", "gerund", "tense", "question", "negative"],
    },
    "m1": {
        "chk": ["verb_s", "ing", "past", "past_irr", "plural", "pronoun", "prep_time", "article"],
        "type": ["past_irr", "perfect", "future", "modal", "cmp", "sup", "relative", "passive", "toinf", "gerund", "tense"],
        "deep": ["perfect", "passive", "relative", "agree", "toinf", "gerund", "cmp_more", "sup", "tense", "conj", "adverb"],
    },
    "m2": {
        "chk": ["past_irr", "perfect", "future", "modal", "cmp", "relative", "toinf", "gerund"],
        "type": ["perfect", "passive", "relative", "agree", "cmp_more", "sup", "toinf", "gerund", "tense", "conj", "adverb"],
        "deep": ["perfect", "passive", "relative", "agree", "toinf", "gerund", "err_sentence", "tense", "cmp_more", "adverb"],
    },
    "m3": {
        "chk": ["perfect", "passive", "relative", "agree", "toinf", "gerund", "cmp_more"],
        "type": ["passive", "relative", "agree", "toinf", "gerund", "err_sentence", "correct_sentence", "tense", "adverb", "conj"],
        "deep": ["passive", "relative", "agree", "toinf", "gerund", "err_sentence", "correct_sentence", "perfect", "cmp_more", "adverb"],
    },
    "h1": {
        "chk": ["perfect", "passive", "relative", "agree", "toinf", "gerund", "err_sentence"],
        "type": ["passive", "relative", "agree", "err_sentence", "correct_sentence", "toinf", "gerund", "tense"],
        "deep": ["err_sentence", "correct_sentence", "agree", "passive", "relative", "gerund", "perfect"],
    },
    "h2": {
        "chk": ["passive", "relative", "agree", "err_sentence", "correct_sentence", "perfect"],
        "type": ["err_sentence", "correct_sentence", "agree", "passive", "relative", "gerund", "toinf"],
        "deep": ["err_sentence", "correct_sentence", "agree", "passive", "relative", "gerund", "perfect"],
    },
    "h3": {
        "chk": ["err_sentence", "correct_sentence", "agree", "passive", "relative", "perfect"],
        "type": ["err_sentence", "correct_sentence", "agree", "passive", "relative", "gerund"],
        "deep": ["err_sentence", "correct_sentence", "agree", "passive", "relative", "gerund", "perfect"],
    },
    "su": {
        "chk": ["err_sentence", "correct_sentence", "agree", "passive", "relative", "perfect"],
        "type": ["err_sentence", "correct_sentence", "agree", "passive", "relative", "gerund", "toinf"],
        "deep": ["err_sentence", "correct_sentence", "agree", "passive", "relative", "gerund"],
    },
}


def make_set(grade_id, kind, n=20, seed=7):
    rng = random.Random("%s-%s-%s" % (grade_id, kind, seed))
    fams = [f for f in PLAN[grade_id][kind] if f in FAM]
    items, seen = [], set()
    guard = 0
    pool = []
    while len(items) < n and guard < 8000:
        guard += 1
        if not pool:
            pool = fams[:]
            rng.shuffle(pool)
        fam = pool.pop()
        it = FAM[fam](rng)
        key = it["q"]
        if key in seen:
            continue
        if len(set(it["ch"])) != len(it["ch"]):
            continue
        seen.add(key)
        items.append(it)
    return {"n": len(items), "items": items}
