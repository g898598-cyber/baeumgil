# -*- coding: utf-8 -*-
"""삼둥올백 영어 — 수능형 지문 뼈대(테마).

테마 하나에서 빈칸·주제·요지·순서·무관한 문장·삽입 문항을 계산해 만든다.
모든 문장은 새로 쓴 것이고, 문항의 정답은 배열·빈칸 위치에서 자동으로 정해진다.
"""

THEMES = [
    {
        "id": "t1", "topic": "작은 습관이 만드는 큰 변화", "gist": "매일 반복하는 작은 행동이 결국 큰 결과를 만든다.",
        "sent": [
            "Many people wait for a special moment to change their lives.",
            "In reality, lasting change usually comes from small actions repeated every day.",
            "A person who reads ten pages a day finishes more than a dozen books in a year.",
            "The size of one action matters less than the fact that it continues.",
        ],
        "off": "Some books are printed with recycled paper.",
        "insert": {"s": "Over time, these small steps quietly shape who we become.", "pos": 4},
        "blanks": [(2, "dozen", "n"), (3, "continues", "v")],
    },
    {
        "id": "t2", "topic": "읽기가 생각을 넓히는 방식", "gist": "다양한 책을 읽으면 다른 사람의 관점을 이해하게 된다.",
        "sent": [
            "Reading is sometimes described as a conversation with someone we will never meet.",
            "When we follow a character through difficulty, we practice seeing the world from another position.",
            "This exercise in imagination can make us more patient with people who disagree with us.",
            "A society that reads widely is therefore more likely to understand itself.",
        ],
        "off": "Paper books are heavier than electronic books.",
        "insert": {"s": "In this sense, a library is a room full of other lives.", "pos": 3},
        "blanks": [(1, "position", "n"), (2, "patient", "a")],
    },
    {
        "id": "t3", "topic": "실패를 대하는 태도", "gist": "실패를 배움의 과정으로 받아들이는 사람이 더 크게 성장한다.",
        "sent": [
            "Nobody enjoys failing, and most of us try to avoid it.",
            "Yet every skill we have was built on a long series of unsuccessful attempts.",
            "People who treat failure as information rather than as a verdict keep improving.",
            "The difference between an expert and a beginner is often the number of mistakes each has survived.",
        ],
        "off": "Experts usually earn more money than beginners.",
        "insert": {"s": "Success, in other words, is what remains after enough failures.", "pos": 4},
        "blanks": [(2, "verdict", "n"), (2, "improving", "v")],
    },
    {
        "id": "t4", "topic": "협력이 혼자 하는 일보다 나은 이유", "gist": "서로 다른 능력을 가진 사람들이 협력하면 혼자서는 어려운 일을 해낸다.",
        "sent": [
            "A single person can solve many problems, but some problems are simply too large.",
            "When people with different skills work together, each one covers what the others cannot.",
            "This is why a team of ordinary people can sometimes outperform a single genius.",
            "Cooperation does not remove conflict, but it turns conflict into a tool for better ideas.",
        ],
        "off": "Geniuses are often described as lonely people.",
        "insert": {"s": "The key is not agreement but the willingness to combine strengths.", "pos": 4},
        "blanks": [(1, "covers", "v"), (3, "willingness", "n")],
    },
    {
        "id": "t5", "topic": "기후 변화에 대응하는 도시", "gist": "도시는 나무와 물길을 되살려 더위와 홍수를 함께 줄일 수 있다.",
        "sent": [
            "Cities are heating up faster than the countryside around them.",
            "Concrete and asphalt store heat during the day and release it at night.",
            "Planting trees and restoring streams can cool entire neighborhoods.",
            "Such measures also absorb heavy rain, which reduces the risk of flooding.",
        ],
        "off": "Many cities have opened new subway lines.",
        "insert": {"s": "Green design, then, protects cities in more than one way.", "pos": 4},
        "blanks": [(2, "restoring", "v"), (3, "absorb", "v")],
    },
    {
        "id": "t6", "topic": "플라스틱 사용을 줄이는 일상의 선택", "gist": "작은 소비 습관을 바꾸는 것이 플라스틱 쓰레기를 줄이는 출발점이다.",
        "sent": [
            "Plastic is cheap, light, and useful, which is exactly why it is everywhere.",
            "The problem is that it stays in the environment for hundreds of years.",
            "Recycling helps, but it cannot keep up with the amount we produce.",
            "Choosing reusable bottles and bags reduces waste before it is created.",
        ],
        "off": "Some bottles are made of glass.",
        "insert": {"s": "In other words, the best waste is the waste we never make.", "pos": 4},
        "blanks": [(2, "produce", "v"), (3, "reusable", "a")],
    },
    {
        "id": "t7", "topic": "잠이 기억을 정리하는 방식", "gist": "잠은 하루의 기억을 정리하고 중요한 것을 저장하는 시간이다.",
        "sent": [
            "Sleep can seem like a waste of productive hours.",
            "During sleep, however, the brain sorts the day's experiences and stores what matters.",
            "Students who sleep enough often remember more of what they studied.",
            "Cutting sleep to study longer may therefore cost more than it gains.",
        ],
        "off": "Some people sleep with the window open.",
        "insert": {"s": "Rest, it turns out, is part of learning itself.", "pos": 4},
        "blanks": [(1, "sorts", "v"), (3, "cost", "v")],
    },
    {
        "id": "t8", "topic": "알림이 집중력을 빼앗는 문제", "gist": "잦은 알림은 주의를 끊어 집중력을 떨어뜨린다.",
        "sent": [
            "A phone that buzzes every few minutes feels harmless.",
            "Each notification, however, pulls attention away from the task at hand.",
            "Returning to deep work after an interruption takes several minutes.",
            "Turning off unnecessary alerts can restore hours of focused time each week.",
        ],
        "off": "Many phones now have larger screens.",
        "insert": {"s": "The cost of a small sound is often much larger than it appears.", "pos": 4},
        "blanks": [(1, "interruption", "n"), (3, "restore", "v")],
    },
    {
        "id": "t9", "topic": "호기심이 질문을 만드는 힘", "gist": "호기심은 새로운 질문을 낳고 그 질문이 배움을 이끈다.",
        "sent": [
            "Children ask hundreds of questions a day, and adults often stop asking.",
            "Curiosity is not a childish habit but the engine of learning.",
            "A good question opens a door that a quick answer would have closed.",
            "Keeping that door open requires the courage to admit what we do not know.",
        ],
        "off": "Children usually learn to walk before they speak.",
        "insert": {"s": "Knowledge grows fastest where questions are welcomed.", "pos": 4},
        "blanks": [(1, "engine", "n"), (3, "admit", "v")],
    },
    {
        "id": "t10", "topic": "감사가 관계를 바꾸는 방식", "gist": "감사를 표현하면 관계가 더 튼튼해진다.",
        "sent": [
            "We often assume that people know how much we appreciate them.",
            "In fact, gratitude that is never expressed is easily forgotten.",
            "A short message of thanks can strengthen a relationship for years.",
            "Expressing appreciation costs almost nothing and returns a great deal.",
        ],
        "off": "Some people write letters by hand.",
        "insert": {"s": "Gratitude works best when it leaves our heads and reaches someone else.", "pos": 4},
        "blanks": [(1, "expressed", "v"), (3, "appreciation", "n")],
    },
    {
        "id": "t11", "topic": "광고가 만드는 소비 습관", "gist": "광고는 필요를 먼저 만든 뒤 물건을 사게 한다.",
        "sent": [
            "Advertising rarely sells a product directly.",
            "It sells a feeling, a lifestyle, or a version of ourselves we would like to become.",
            "By the time we see the price, the desire has already been created.",
            "Noticing this process is the first step toward choosing what we actually need.",
        ],
        "off": "Some advertisements are printed in magazines.",
        "insert": {"s": "The most effective ads make us forget that we are being persuaded.", "pos": 4},
        "blanks": [(1, "lifestyle", "n"), (3, "noticing", "v")],
    },
    {
        "id": "t12", "topic": "도시의 나무가 하는 일", "gist": "도시의 나무는 더위를 낮추고 공기를 깨끗하게 한다.",
        "sent": [
            "A tree on a busy street may look like decoration.",
            "In summer, its shade can lower the temperature of the pavement by several degrees.",
            "Its leaves also trap dust and produce oxygen.",
            "Removing mature trees to widen a road usually costs more than it saves.",
        ],
        "off": "Roads in old cities are often narrow.",
        "insert": {"s": "Trees, in short, are infrastructure as much as they are scenery.", "pos": 4},
        "blanks": [(1, "shade", "n"), (3, "widen", "v")],
    },
    {
        "id": "t13", "topic": "자동화가 바꾸는 일의 의미", "gist": "자동화는 반복 업무를 대신하지만 판단과 책임은 여전히 사람의 몫이다.",
        "sent": [
            "Machines now perform many tasks that once required human hands.",
            "They are fast, tireless, and increasingly accurate.",
            "What they cannot do is decide what should be done, or answer for the result.",
            "As routine work disappears, judgment and responsibility become more valuable.",
        ],
        "off": "Machines require electricity to operate.",
        "insert": {"s": "Automation changes the kind of work we do, not only the amount.", "pos": 4},
        "blanks": [(2, "answer for", "v"), (3, "judgment", "n")],
    },
    {
        "id": "t14", "topic": "언어를 배울 때의 실수", "gist": "언어 학습에서는 실수를 두려워하지 않고 말해 보는 것이 중요하다.",
        "sent": [
            "Many adults study a foreign language for years without speaking it.",
            "They wait until they can avoid mistakes, and that day never comes.",
            "Speaking imperfectly is what makes the brain build real fluency.",
            "Learners who accept small errors improve far faster than those who hide them.",
        ],
        "off": "Some languages use different alphabets.",
        "insert": {"s": "Mistakes, in language learning, are not the opposite of progress but its path.", "pos": 4},
        "blanks": [(2, "fluency", "n"), (3, "accept", "v")],
    },
    {
        "id": "t15", "topic": "음악이 기억을 불러오는 이유", "gist": "음악은 오래된 기억과 감정을 강하게 되살린다.",
        "sent": [
            "A few notes of an old song can bring back an entire afternoon.",
            "Music is stored in the brain together with the emotions of the moment we heard it.",
            "This is why music therapy helps some patients remember their past.",
            "Sound reaches memory by a path that words alone cannot open.",
        ],
        "off": "Some songs are recorded in a studio.",
        "insert": {"s": "What we hear, it seems, is never stored alone.", "pos": 4},
        "blanks": [(1, "emotions", "n"), (3, "path", "n")],
    },
    {
        "id": "t16", "topic": "다양한 생물이 함께 살아야 하는 이유", "gist": "생물의 다양성이 줄어들면 생태계 전체가 약해진다.",
        "sent": [
            "An ecosystem may look stable, but its strength depends on variety.",
            "When one species disappears, others that depended on it begin to struggle.",
            "Farmers learn this when a single disease wipes out a single kind of crop.",
            "Protecting many species is therefore a form of protection for ourselves.",
        ],
        "off": "Some insects live only one season.",
        "insert": {"s": "Variety is not decoration; it is insurance.", "pos": 4},
        "blanks": [(1, "species", "n"), (3, "protection", "n")],
    },
    {
        "id": "t17", "topic": "시간을 느끼는 방식", "gist": "시간은 실제 길이보다 우리가 무엇을 하는지에 따라 다르게 느껴진다.",
        "sent": [
            "An hour in a boring meeting can feel like a day.",
            "The same hour spent on something interesting passes in a moment.",
            "Our sense of time depends less on the clock than on attention.",
            "This is why a full life often feels both long and short at once.",
        ],
        "off": "Clocks are made in many shapes.",
        "insert": {"s": "Time, in experience, is measured by what fills it.", "pos": 4},
        "blanks": [(2, "attention", "n"), (3, "feels", "v")],
    },
    {
        "id": "t18", "topic": "규칙이 창의성을 돕는 경우", "gist": "적절한 제한은 오히려 더 창의적인 해결책을 낳는다.",
        "sent": [
            "Rules are often seen as the enemy of creativity.",
            "In practice, a clear limit can focus the mind and force new solutions.",
            "A poet who must fit a fixed form often finds images a free page would never produce.",
            "The question is not whether to have limits, but which limits help.",
        ],
        "off": "Some poems are written in very short lines.",
        "insert": {"s": "Freedom without shape can be as paralyzing as a locked door.", "pos": 4},
        "blanks": [(1, "limit", "n"), (3, "whether", "conj")],
    },
    {
        "id": "t19", "topic": "침묵이 필요한 이유", "gist": "침묵 속에서 우리는 생각을 정리하고 다른 사람을 들을 수 있다.",
        "sent": [
            "Modern life is full of sound, and most of it is chosen for us.",
            "Silence can feel uncomfortable because it leaves us alone with our thoughts.",
            "That discomfort is often where real reflection begins.",
            "A few quiet minutes a day can improve both concentration and listening.",
        ],
        "off": "Many people listen to music while commuting.",
        "insert": {"s": "What we hear in silence is sometimes ourselves.", "pos": 4},
        "blanks": [(1, "uncomfortable", "a"), (2, "reflection", "n")],
    },
    {
        "id": "t20", "topic": "걷기가 몸과 생각에 주는 것", "gist": "걷기는 건강을 지키고 생각을 정리하게 돕는다.",
        "sent": [
            "Walking is the most ordinary exercise, which is why we often ignore it.",
            "Thirty minutes of walking a day lowers the risk of many diseases.",
            "It also gives the mind a rhythm in which problems seem easier to arrange.",
            "Many writers have claimed that their best ideas arrived on foot.",
        ],
        "off": "Some cities have built long walking paths.",
        "insert": {"s": "The simplest movement is often the most reliable medicine.", "pos": 4},
        "blanks": [(1, "lowers", "v"), (3, "claimed", "v")],
    },
]
