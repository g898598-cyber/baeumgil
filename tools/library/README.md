# 삼둥 도서관 — 책 추가 파이프라인

도서관은 `assets/js/v11/library/` 아래에서 데이터와 화면이 분리되어 있습니다.
책을 추가할 때는 **데이터 파일만** 늘리면 되고, 화면·표지·삽화는 자동으로 그려집니다.

```
assets/js/v11/library/
  covers.js            표지(2:3) · 삽화(16:9) SVG 생성기, 팔레트 22종, 문양 30종
  ui.js                화면(11갈래·3열 책장·상세·읽기·인쇄)과 보관함(localStorage)
  data/classic.js      갈래별 책 데이터 (고전)
  data/world.js        세계 명작
  data/create.js       창작
  data/fairy.js        동화
  data/hero.js         위인전
  data/korean.js       한국 문학
  data/history.js      역사
  data/science.js      과학
  data/human.js        인문·철학
  data/essay.js        시·수필
  data/school.js       교과 필독서
```

## 책 한 권의 형식

```js
{
  id: "cl-donquixote",              // 갈래접두어-영문슬러그, 전체에서 유일
  cat: "classic",                   // ui.js의 O.CATS 중 하나
  title: "돈키호테",
  author: "미겔 데 세르반테스",
  orig: "원작 제목 · 발표 연도",       // 상세 화면 '저작권·출처'
  era: "17세기 에스파냐",
  eraNote: "시대적 배경 3~4문장",
  g: ["e56", "mid", "high"],        // toddler/e12/e34/e56/mid/high
  cover: { p: "ochre", m: "windmill", tt: ["돈", "키호테"], series: "삼둥 문고 · 고전" },
  art: { scene: "field", pal: "warm", cap: "삽화 설명",
         fig: [{ t: "windmill", x: 238, y: 150, s: 74 }] },   // 선택
  chars: [{ n: "돈키호테", d: "인물 설명" }, ...],              // 3명 이상
  plot: [{ h: "사건 소제목", p: "3~4문장. \n로 문단 구분" }, ...], // 5개 이상
  theme: { sum: "주제 2~3문장", points: ["교훈1", "교훈2", ...] },
  words: [{ w: "기사도", m: "뜻" }, ...],                       // 4개 이상
  quiz: [{ q: "문제", ch: ["보기1","보기2","보기3","보기4"], a: 0, e: "해설" }, ...], // 정확히 5개
  essay: { tip: "독후감 도움말", q: ["질문1", "질문2", ...] },
  pd: "저작권 상태(퍼블릭 도메인 근거)",
  src: "수록 방식(요약·해설을 새로 씀, 번역문 미사용)",
  tags: ["검색어", ...]
}
```

- `cover.p`는 `covers.js`의 `PAL` 키, `cover.m`은 `M` 문양 키입니다.
- `art.scene`은 `SCENES` 키(sea, castle, mountain, forest, room, night, city, field, storm, river, desk, garden),
  `art.pal`은 `SCENE_PAL` 키(dawn, day, dusk, night, green, warm)입니다.
- 표지·삽화는 모두 코드로 그린 SVG이므로 이미지 파일이나 저작권 걱정이 없습니다.

## 추가 절차

1. 해당 갈래의 `data/*.js`에 책 객체를 추가합니다.
2. `index.html`에 새 데이터 파일을 넣었다면 `<script>` 태그를 추가합니다.
3. 검사: `node tests/library-content.cjs`
   - 필수 항목, 줄거리 5개 이상, 문제 5개(보기 4개·정답·해설), 어휘 4개 이상,
     중복 id·중복 제목, 빈 갈래를 확인합니다.
4. 390×844에서 화면 확인: 표지 2:3·3열, 상세·읽기·인쇄.

## 500권까지 늘리는 계획

- 이번 실행에서는 **11갈래 × 6권 = 66권**을 모든 상세 항목과 함께 채웠습니다(빈 책 0권).
- 갈래마다 45권이 되면 500권이 됩니다. 한 갈래에 6권씩 추가하는 작업을 8번 반복하는 구조입니다.
- 데이터 형식이 고정되어 있으므로, 책 목록(제목·작가·시대·저작권 상태)을 먼저 확정한 뒤
  갈래별 파일에 순서대로 채우면 됩니다. 표지·삽화·화면은 다시 손대지 않습니다.
- 새 책을 넣을 때마다 `node tests/library-content.cjs`만 통과하면 화면이 자동으로 늘어납니다.
