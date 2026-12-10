/* Рисунок «до / после»: один и тот же кроссовер, грязный и чистый (SVG, без фото). */
(function () {
  'use strict';
  var W = 1600, H = 900;
  var BODY = 'M250,470 L268,348 Q278,320 322,318 L1008,318 Q1040,320 1062,342 L1180,458 L1356,470 Q1402,477 1406,512 L1410,640 Q1410,682 1380,690 L1290,690 A120,120 0 0 0 1050,690 L590,690 A120,120 0 0 0 350,690 L252,690 Q224,688 224,660 L228,502 Q231,472 250,470 Z';
  var WIN = [
    'M306,346 L512,346 L512,450 L300,450 Z',
    'M538,346 L790,346 L790,450 L538,450 Z',
    'M816,346 L998,346 Q1018,346 1030,360 L1126,450 L816,450 Z'
  ];

  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  function wheel(cx, cy, p, dirty) {
    var s = '<g>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="102" fill="#0b0b0d"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="98" fill="none" stroke="' + (dirty ? '#3a2f22' : '#1c1c20') + '" stroke-width="6"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="66" fill="url(#' + p + 'rim)"/>';
    for (var i = 0; i < 5; i++) {
      var a = i * 72 * Math.PI / 180;
      s += '<path d="M' + cx + ',' + cy + ' L' + (cx + Math.cos(a - .18) * 62).toFixed(1) + ',' + (cy + Math.sin(a - .18) * 62).toFixed(1) + ' L' + (cx + Math.cos(a + .18) * 62).toFixed(1) + ',' + (cy + Math.sin(a + .18) * 62).toFixed(1) + ' Z" fill="' + (dirty ? '#6b6458' : '#d9dde3') + '"/>';
    }
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="64" fill="none" stroke="' + (dirty ? '#5a5247' : '#eef1f5') + '" stroke-width="5"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="15" fill="' + (dirty ? '#3d362c' : '#2a2a30') + '" stroke="' + (dirty ? '#6b6458' : '#c9a85a') + '" stroke-width="3"/>';
    if (dirty) s += '<circle cx="' + cx + '" cy="' + cy + '" r="100" fill="url(#' + p + 'mudw)"/>';
    return s + '</g>';
  }

  function car(p, dirty) {
    var s = '';
    // кузов
    s += '<path d="' + BODY + '" fill="url(#' + p + 'paint)"/>';
    // нижний пластик и пороги
    s += '<path d="M590,690 L1050,690 L1050,662 L590,662 Z" fill="#141416"/>';
    s += '<path d="M228,640 L350,640 L350,690 L252,690 Q226,688 226,660 Z" fill="#141416"/>';
    s += '<path d="M1290,690 L1380,690 Q1410,682 1410,640 L1290,640 Z" fill="#141416"/>';
    // рейлинги
    s += '<path d="M330,310 L1000,310" stroke="' + (dirty ? '#4a4236' : '#c8ccd2') + '" stroke-width="9" stroke-linecap="round"/>';
    s += '<path d="M360,310 L360,318 M970,310 L970,318" stroke="#222" stroke-width="10"/>';
    // окна
    WIN.forEach(function (d) { s += '<path d="' + d + '" fill="url(#' + p + 'glass)"/>'; });
    // двери
    s += '<path d="M526,326 L526,662 M804,326 L804,662 M1108,452 Q1112,560 1104,662" stroke="#000" stroke-opacity=".55" stroke-width="3" fill="none"/>';
    s += '<rect x="700" y="500" width="62" height="12" rx="6" fill="' + (dirty ? '#5b5245' : '#cfd3d9') + '"/>';
    s += '<rect x="990" y="500" width="62" height="12" rx="6" fill="' + (dirty ? '#5b5245' : '#cfd3d9') + '"/>';
    // молдинг / линия кузова
    s += '<path d="M240,520 Q760,512 1404,528" stroke="' + (dirty ? '#000' : '#fff') + '" stroke-opacity="' + (dirty ? '.25' : '.22') + '" stroke-width="3" fill="none"/>';
    // зеркало
    s += '<path d="M1092,452 L1152,446 Q1170,446 1168,466 L1160,484 L1098,484 Z" fill="url(#' + p + 'paint)" stroke="#000" stroke-opacity=".4"/>';
    // фары
    s += '<path d="M1330,486 L1398,494 Q1406,498 1406,512 L1404,530 L1336,522 Z" fill="' + (dirty ? '#7d7464' : '#f4f7ff') + '"/>';
    if (!dirty) s += '<path d="M1336,494 L1398,500" stroke="#9fd0ff" stroke-width="4"/>';
    s += '<path d="M226,496 L250,492 L254,566 L228,570 Z" fill="' + (dirty ? '#4b1f1a' : '#d8212b') + '"/>';
    // колёса
    s += wheel(470, 690, p, dirty) + wheel(1170, 690, p, dirty);
    return s;
  }

  function art(dirty, bare) {
    var p = dirty ? 'bd' : 'bc', r = rnd(20261210), i, s = '';
    s += '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + (dirty ? 'Грязный кроссовер до мойки' : 'Чистый кроссовер после мойки') + '"><defs>';
    s += '<linearGradient id="' + p + 'wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1a20"/><stop offset="1" stop-color="#2a2730"/></linearGradient>';
    s += '<linearGradient id="' + p + 'floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2a31"/><stop offset="1" stop-color="#121115"/></linearGradient>';
    s += '<radialGradient id="' + p + 'spot" cx=".5" cy=".2" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>';
    if (dirty) {
      s += '<linearGradient id="' + p + 'paint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e3036"/><stop offset=".6" stop-color="#25262b"/><stop offset="1" stop-color="#2b261f"/></linearGradient>';
      s += '<linearGradient id="' + p + 'glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3e3d3b"/><stop offset="1" stop-color="#2d2b27"/></linearGradient>';
      s += '<radialGradient id="' + p + 'mudw"><stop offset=".55" stop-color="#5c4630" stop-opacity=".2"/><stop offset="1" stop-color="#4b3a26" stop-opacity=".9"/></radialGradient>';
      s += '<filter id="' + p + 'dust" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".018 .045" numOctaves="4" seed="7"/><feColorMatrix values="0 0 0 0 .62  0 0 0 0 .5  0 0 0 0 .34  0 0 0 -1.5 1.05"/></filter>';
      s += '<filter id="' + p + 'grain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .23  0 0 0 0 .15  0 0 0 -2 1.3"/></filter>';
      s += '<linearGradient id="' + p + 'mudfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".55" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="1"/></linearGradient>';
      s += '<mask id="' + p + 'fade"><rect width="' + W + '" height="' + H + '" fill="url(#' + p + 'mudfade)"/></mask>';
    } else {
      s += '<linearGradient id="' + p + 'paint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f4a"/><stop offset=".18" stop-color="#10131a"/><stop offset=".42" stop-color="#262b36"/><stop offset=".47" stop-color="#7d8696"/><stop offset=".52" stop-color="#1b1f28"/><stop offset="1" stop-color="#07080b"/></linearGradient>';
      s += '<linearGradient id="' + p + 'glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a2230"/><stop offset=".45" stop-color="#2c3a50"/><stop offset=".5" stop-color="#6f86a6"/><stop offset=".56" stop-color="#1f2a3b"/><stop offset="1" stop-color="#0b0f16"/></linearGradient>';
    }
    s += '<radialGradient id="' + p + 'rim"><stop offset="0" stop-color="' + (dirty ? '#3a342b' : '#30343c') + '"/><stop offset="1" stop-color="' + (dirty ? '#26211a' : '#101216') + '"/></radialGradient>';
    s += '<clipPath id="' + p + 'clip"><path d="' + BODY + '"/></clipPath>';
    s += '<mask id="' + p + 'nowin"><path d="' + BODY + '" fill="#fff"/>' + WIN.map(function (d) { return '<path d="' + d + '" fill="#000"/>'; }).join('') + '</mask>';
    s += '</defs>';

    // фон: бокс мойки (выходит за границы, чтобы заполнить любой формат)
    if (!bare) {
    s += '<rect x="-1200" y="-800" width="4000" height="1600" fill="url(#' + p + 'wall)"/>';
    s += '<rect x="-1200" y="790" width="4000" height="900" fill="url(#' + p + 'floor)"/>';
    s += '<rect x="-1200" y="786" width="4000" height="6" fill="#3b3742"/>';
    for (i = -6; i < 14; i++) s += '<rect x="' + (i * 160 + 30) + '" y="60" width="100" height="10" rx="5" fill="#fff" opacity="' + (dirty ? '.25' : '.55') + '"/>';
    s += '<ellipse cx="800" cy="120" rx="900" ry="500" fill="url(#' + p + 'spot)"/>';
    s += '<text x="800" y="200" text-anchor="middle" font-family="Georgia,serif" font-size="64" letter-spacing="18" fill="#d4af6a" opacity="' + (dirty ? '.18' : '.4') + '">LUX LINE</text>';
    }
    // тень
    s += '<ellipse cx="815" cy="795" rx="640" ry="26" fill="#000" opacity=".6"/>';

    if (!dirty) {
      // отражение на полу
      s += '<g opacity=".16" transform="translate(0,1588) scale(1,-1)">' + car(p, false) + '</g>';
      if (!bare) s += '<rect x="-1200" y="792" width="4000" height="300" fill="url(#' + p + 'floor)" opacity=".55"/>';
    } else {
      // лужи и брызги на полу
      s += '<ellipse cx="420" cy="815" rx="190" ry="16" fill="#3a2e20" opacity=".7"/>';
      s += '<ellipse cx="1210" cy="820" rx="230" ry="18" fill="#3a2e20" opacity=".7"/>';
    }

    s += car(p, dirty);

    if (dirty) {
      s += '<g clip-path="url(#' + p + 'clip)" mask="url(#' + p + 'nowin)">';
      s += '<rect x="200" y="280" width="1230" height="420" filter="url(#' + p + 'dust)" mask="url(#' + p + 'fade)"/>';
      s += '<rect x="200" y="280" width="1230" height="420" filter="url(#' + p + 'grain)" opacity=".35"/>';
      // потёки
      for (i = 0; i < 26; i++) { var x = 240 + r() * 1150, y = 330 + r() * 120; s += '<path d="M' + x.toFixed(0) + ',' + y.toFixed(0) + ' q' + (r() * 8 - 4).toFixed(1) + ',' + (60 + r() * 90).toFixed(0) + ' ' + (r() * 6 - 3).toFixed(1) + ',' + (140 + r() * 120).toFixed(0) + '" stroke="#7a5c3a" stroke-opacity="' + (.25 + r() * .3).toFixed(2) + '" stroke-width="' + (3 + r() * 6).toFixed(1) + '" fill="none" stroke-linecap="round"/>'; }
      // брызги грязи у арок и порогов
      [[470, 690], [1170, 690], [800, 660], [300, 650], [1350, 650]].forEach(function (c) {
        for (var k = 0; k < 55; k++) {
          var a = Math.PI + r() * Math.PI, d = 110 + r() * 120;
          s += '<circle cx="' + (c[0] + Math.cos(a) * d * 1.3).toFixed(0) + '" cy="' + (c[1] + Math.sin(a) * d * .9).toFixed(0) + '" r="' + (2 + r() * 9).toFixed(1) + '" fill="' + (r() > .5 ? '#6b4e2e' : '#8a6a44') + '" opacity="' + (.5 + r() * .5).toFixed(2) + '"/>';
        }
      });
      s += '</g>';
      // надпись пальцем по пыли
      s += '<text x="665" y="575" text-anchor="middle" font-family="Comic Sans MS,Segoe Print,cursive" font-size="46" font-weight="700" fill="#1d1e22" opacity=".9" transform="rotate(-4 665 575)">помой меня</text>';
      // пыль на стёклах
      WIN.forEach(function (d) { s += '<path d="' + d + '" fill="#8a7658" opacity=".35"/><path d="' + d + '" filter="url(#' + p + 'grain)" opacity=".6"/>'; });
    } else {
      // блики и искры
      s += '<g clip-path="url(#' + p + 'clip)"><path d="M280,300 L560,300 L360,700 L240,700 Z" fill="#fff" opacity=".06"/><path d="M900,300 L980,300 L760,700 L690,700 Z" fill="#fff" opacity=".05"/></g>';
      [[1040, 350, 26], [420, 470, 18], [1300, 488, 22], [760, 540, 14], [1180, 640, 16]].forEach(function (c) {
        s += '<path transform="translate(' + c[0] + ',' + c[1] + ')" d="M0,-' + c[2] + ' Q3,-3 ' + c[2] + ',0 Q3,3 0,' + c[2] + ' Q-3,3 -' + c[2] + ',0 Q-3,-3 0,-' + c[2] + ' Z" fill="#fff" opacity=".9"/>';
      });
    }
    return s + '</svg>';
  }

  window.LuxBAArt = art;
  var after = document.querySelector('#ba .ba-art-after'), before = document.querySelector('#ba .ba-art-before');
  if (after) after.innerHTML = art(false);
  if (before) before.innerHTML = art(true);
})();
