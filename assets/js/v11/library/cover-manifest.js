/* 삼둥 도서관 — 사진 표지가 준비된 책 목록
   여기에 id가 있는 책만 표지 카드가 assets/images/lib/cover/{id}.jpg 를 씁니다.
   없는 책은 지금처럼 SVG 표지로 그려집니다. */
(function () {
  "use strict";
  window.OLLIB = window.OLLIB || {};
  window.OLLIB.COVERED = {
    "cl-divine-comedy": 1,
    "cl-donquixote": 1,
    "cl-iliad": 1,
    "cl-journey-west": 1,
    "cl-odyssey": 1,
    "cl-three-kingdoms": 1,
    "cr-4am-bus": 1,
    "cr-first-bike": 1,
    "cr-moon-post": 1,
    "cr-number-cat": 1,
    "cr-star-gardener": 1,
    "cr-time-shop": 1,
    "es-dasan-letters": 1,
    "es-hyangsu": 1,
    "es-jindallae": 1,
    "es-nim-ui-chimmuk": 1,
    "es-sijo": 1,
    "es-yoon-dongju": 1,
    "fr-jungle-book": 1,
    "fr-little-mermaid": 1,
    "fr-peter-pan": 1,
    "fr-pinocchio": 1,
    "fr-snow-white": 1,
    "fr-wizard-oz": 1,
    "hi-dangun": 1,
    "hi-donghak": 1,
    "hi-gwanggaeto": 1,
    "hi-imjin": 1,
    "hr-helen-keller": 1,
    "hr-jeong-yakyong": 1,
    "hr-lincoln": 1,
    "hr-marie-curie": 1,
    "hr-mlk": 1,
    "hr-nightengale": 1,
    "hr-sejong": 1,
    "hr-yi-sunshin": 1,
    "hr-yu-gwansun": 1,
    "kr-wings": 1,
    "sh-tokki": 1,
    "wd-80days": 1
  };
})();
