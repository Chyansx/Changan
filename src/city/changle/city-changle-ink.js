// Pigment channels on the 768 px parasol sheet. The caller supplies the paper and ribs.
function changleInk(ctx) {
  const ink = '#f00', petal = '#0f0', gold = '#00f';
  function brush(path, opacity, pigment = ink) {
    ctx.globalAlpha = opacity;
    ctx.fillStyle = pigment;
    ctx.fill(typeof path === 'string' ? new Path2D(path) : path);
  }
  function place(x, y, angle, width, height, paint) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(width, height);
    paint();
    ctx.restore();
  }

  ctx.save();
  ctx.globalCompositeOperation = 'source-over';

  // Thin wash first. Separate strokes leave slivers of paper in the old bark.
  brush('M2 539 Q81 501 110 469 L137 440 Q162 419 158 390 L166 351 Q197 325 203 295 L219 256 Q200 329 182 351 L181 393 Q172 426 148 447 L157 451 Q97 510 88 528 L3 590Z', .22);
  brush('M3 548 C63 521 70 511 113 466 L141 447 Q152 435 160 416 L167 391 L164 379 L170 350 Q174 343 193 325 Q182 340 179 356 L176 381 L183 389 L176 412 L171 408 Q166 435 147 451 L144 462 Q116 481 95 514 L104 502 Q85 537 4 578Z', .72);
  brush('M6 581 Q61 546 89 517 Q119 478 137 469 L120 490 L135 478 Q115 492 103 517 L99 514 Q84 543 5 589Z', .55);
  brush('M22 544 Q73 525 121 464 Q93 504 76 518 L83 518 Q65 529 22 544Z M131 458 Q162 438 165 398 L168 421 Q163 444 131 458Z', .91);
  brush('M69 517 L84 501 L83 507 L97 497 Q90 511 69 517Z M102 488 Q103 472 93 457 Q107 464 109 480Z M132 451 Q131 442 147 440 L151 446Z', .83);
  brush('M150 438 Q169 431 168 400 Q178 422 150 438Z M145 460 L159 439 Q155 460 145 460Z M81 536 Q97 528 110 506 L101 525Z', .41);

  brush('M115 466 Q114 457 120 459 L121 464Z M124 458 Q124 451 131 454 L129 457Z M171 423 Q176 416 179 420 L176 425Z M174 428 Q173 431 169 432 L170 428Z', .86);
  brush('M25 567 Q68 545 100 507 L77 535Z M62 538 Q87 514 103 504 L88 517Z M149 449 Q166 435 171 409 Q168 435 149 449Z', .62);

  // A low, receding spur and a fork turned back towards the rim.
  brush('M134 453 C169 443 197 466 220 465 Q245 486 265 478 L283 477 Q310 498 351 502 L394 492 Q374 500 352 505 Q309 504 282 482 L252 486 Q233 483 218 472 Q190 473 181 466 L149 463Z', .58);
  brush('M149 455 Q188 461 214 474 Q206 475 186 467 L181 470 Q169 459 149 462Z M246 481 Q260 470 262 450 Q268 470 253 483Z M289 485 Q313 496 317 535 Q310 501 289 490Z', .8);
  brush('M213 467 Q218 491 205 512 L207 506 L189 529 Q211 499 208 466Z M208 495 Q226 498 244 518 Q217 496 208 500Z M318 498 Q337 496 354 478 Q340 496 326 502Z', .68);
  brush('M163 398 Q165 368 125 343 L119 303 Q123 281 108 245 Q125 275 124 295 L133 341 Q161 357 173 382Z', .67);
  brush('M130 345 Q110 323 75 319 L98 320 L82 302 Q98 317 108 321 L129 334Z M120 304 Q130 280 148 270 Q131 287 124 309Z', .87);

  // Change pressure at each joint, lifting to a point at the tips.
  brush('M164 362 Q178 338 190 323 L205 296 L205 279 Q218 243 249 213 L265 191 Q271 145 300 116 L287 142 Q274 165 272 198 L247 226 Q220 255 215 283 L212 303 Q187 338 181 356Z', .39);
  brush('M169 369 L173 344 Q201 320 207 287 L203 281 L211 267 L214 270 Q228 235 261 206 Q240 230 217 279 L214 302 L207 306 Q203 330 181 345 L177 363Z', .83);
  brush('M235 238 Q263 201 265 188 L264 174 L270 177 Q278 139 300 115 L320 104 L348 55 Q338 85 322 106 L305 116 Q268 158 272 197 Q259 218 235 238Z', .89);
  brush('M265 192 Q289 179 307 178 L335 161 Q368 157 397 120 Q377 155 336 165 L311 182 Q288 184 261 201Z M313 178 Q330 173 353 182 L335 179 L322 183Z', .76);
  brush('M213 277 Q194 249 191 223 L175 201 L157 156 Q169 176 178 199 L196 220 L201 247 L219 269Z M194 226 Q192 191 221 165 Q196 198 199 232Z', .81);
  brush('M279 151 L276 128 Q261 109 253 83 Q266 108 280 126 L283 145Z M288 139 Q308 130 331 131 Q302 134 284 146Z M321 105 Q337 100 351 90 Q339 104 315 111Z', .65);

  // A bud tilted away from the viewer. The ink calyx cups its pale outer lip.
  function bud(x, y, angle, size) {
    place(x, y, angle, size, size, () => {
      brush('M0 9 Q-3 4 -8 2 L-7 -6 L-1 -2 L7 -7 Q8 1 2 5 L1 11Z', .96);
      brush('M-6 0 C-13 -9 -6 -17 2 -16 Q14 -14 6 -3 L1 1Z', .82, petal);
      brush('M-7 -4 Q-9 -10 -4 -12 Q2 -15 3 -9 Q-4 -12 -7 -4Z', .92, petal);
      brush('M-8 -5 L-2 0 L3 -5 L2 -1 L9 -5 Q5 4 -2 4Z', .92);
    });
  }
  bud(109, 251, -.29, .83);
  bud(144, 274, .76, .65);
  bud(78, 319, -1.17, .82);
  bud(217, 171, .58, .73);
  bud(277, 126, -.82, 1);
  bud(330, 131, 1.5, .84);
  bud(377, 144, .84, .63);
  bud(261, 456, .39, .86);
  bud(315, 527, 2.86, .91);
  bud(193, 524, -2.47, .58);
  bud(347, 484, .78, .62);

  function halfBloom(x, y, angle, size) {
    place(x, y, angle, size, size, () => {
      brush('M0 13 L-6 4 L-15 0 L-11 -7 L-3 -4 L13 -8 L8 3 L3 6Z', .92);
      brush('M-4 1 C-10 1 -28 -10 -19 -17 Q-11 -23 -4 -9Z', .74, petal);
      brush('M-6 -2 C-18 -23 1 -30 9 -22 Q14 -10 3 -4Z', .9, petal);
      brush('M-3 0 Q7 -22 20 -16 C26 -9 19 -2 8 1Z', .65, petal);
      brush('M-2 0 L-10 -15 L-3 -8 L-4 -20 L0 -7 L6 -17 L3 -5 L14 -10 L5 0Z', .83, gold);
      brush('M-5 2 C-12 -8 3 -14 10 -6 L7 0Z', .89, petal);
      brush('M-12 -3 L-4 1 L-1 -3 L2 1 L10 -3 Q7 4 1 6Z', .83);
    });
  }
  halfBloom(187, 229, -1.38, .99);
  halfBloom(335, 164, 2.08, .87);
  halfBloom(269, 483, -2.79, .72);

  // Five unequal washes, with the foreshortening of each flower set on the twig.
  const petals = [
    'M-2 0 C-9 -3 -15 -15 -9 -21 Q-4 -27 4 -23 C15 -21 12 -9 4 -3Z',
    'M0 -1 Q8 -18 18 -16 C31 -12 24 4 14 4 Q5 4 0 -1Z',
    'M3 0 C13 -1 22 7 19 13 Q19 20 9 21 Q1 19 0 6Z',
    'M2 1 C6 13 -7 29 -16 20 Q-24 12 -15 6 Q-8 1 2 1Z',
    'M1 0 Q-20 13 -25 1 C-30 -12 -16 -16 -9 -10Z'
  ].map(d => new Path2D(d));
  function flower(x, y, angle, size, tilt, strength) {
    place(x, y, angle, size, size * tilt, () => {
      brush('M-7 -6 L0 -13 L5 -6 L16 -4 L7 3 L8 14 L-2 9 L-11 14 L-10 5 L-17 -4Z', .75);
      petals.forEach((path, i) => brush(path, strength * [1, .78, .92, .66, .87][i], petal));
      brush('M-10 -14 Q-8 -24 2 -22 Q-7 -20 -10 -14Z M11 -12 Q24 -19 23 -5 Q19 -15 11 -12Z M-18 13 Q-16 21 -7 20 Q-16 24 -18 13Z', .65, petal);
      brush('M-8 -2 Q-4 -6 1 -3 L6 -4 L5 2 L10 5 L2 4 L0 9 L-1 3 L-7 4 L-3 0Z', .87);
      brush('M-1 0 L-14 -5 L-3 -3 L-7 -13 L0 -3 L3 -15 L2 -2 L12 -9 L4 0 L12 6 L1 2 L6 14 L-1 4 L-9 11Z', .85, gold);
      brush('M-15 -5 q1 -4 4 -1 q-1 4 -4 1 M-9 -13 q2 -5 4 -1 q-1 4 -4 1 M1 -15 q3 -4 4 0 q-2 4 -4 0 M10 -10 q3 -3 4 1 q-3 4 -4 -1 M4 13 q2 -4 4 0 q-1 5 -4 0 M-11 10 q1 -4 4 0 q-2 5 -4 0', 1, gold);
    });
  }
  flower(119, 309, -.83, .85, .7, .75);
  flower(142, 347, .58, .66, 1, .64);
  flower(218, 275, .19, 1.15, .97, .95);
  flower(246, 231, .64, .91, .81, .74);
  flower(293, 180, -.52, 1.04, .88, .91);
  flower(221, 497, -.97, .96, .83, .76);

  // Loose petals caught in the gap between the branch tips.
  brush('M290 298 Q277 292 278 281 C290 278 290 289 290 298Z M266 331 Q265 318 278 315 Q282 324 266 331Z', .58, petal);
  brush('M307 375 Q315 378 325 372 Q324 384 307 375Z', .44, petal);

  // A banking swallow. The lower wing recedes, the leading edge stays dark.
  brush('M513 268 Q518 314 554 337 L583 352 Q560 331 554 305 L549 268Z', .54);
  brush('M517 266 Q523 309 557 336 L546 323 Q557 336 583 352 Q561 328 552 301 L544 269Z', .83);
  brush('M534 306 Q545 327 573 343 Q550 326 534 306Z M548 308 Q553 323 568 336 Q556 323 548 308Z', .53, gold);
  brush('M542 254 Q588 254 646 216 Q631 238 577 259 Q603 280 645 290 Q605 292 554 268 L540 268Z', .93);
  brush('M476 269 L491 258 Q498 239 517 245 Q539 244 575 256 Q562 269 545 275 Q518 288 497 269 L492 266Z', .96);
  brush('M513 249 C529 203 560 164 633 147 Q592 175 574 214 L556 238 L549 258Z', .7);
  brush('M512 251 Q541 163 630 149 Q592 170 560 218 L584 191 L567 220 L552 237 L566 225 Q541 257 529 263Z', .97);
  brush('M522 235 Q544 190 594 164 Q554 187 522 235Z M543 231 Q564 200 598 174 Q570 194 543 231Z M553 259 Q592 257 622 235 Q595 251 553 259Z', .58, gold);
  brush('M493 265 Q504 259 515 266 Q529 276 549 267 Q528 284 506 272Z', .82, gold);
  brush('M498 254 Q501 249 505 253 Q503 258 498 254Z', 1, gold);
  ctx.restore();
}

// Gold leaf over malachite dye on the paper carp hanging from the west
// awning. The folded side fin and broad tail have distinct patterns.
function changleCarpInk(g){
  const vermilion='#bc521b',gold='#f2ac40',lime='#cfec8b';
  g.save();
  g.translate(1792,16);
  g.lineCap='round';
  for(const tail of [false,true]){
    const wash=g.createLinearGradient(0,16,198,240);
    wash.addColorStop(0,'#122d31');wash.addColorStop(.411,'#156543');
    wash.addColorStop(.819,'#65a44e');wash.addColorStop(1,'#173d3c');
    g.fillStyle=wash;g.fillRect(0,0,256,256);
    function sweep(d,w,c){
      g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(d));
    }
    if(!tail){
      sweep('M259 108 C218 -14 96 -30 29 81 C-14 158 71 245 139 185 C189 138 162 64 104 79 C68 89 71 137 103 133',24,'#122b2c');
      sweep('M255 106 C212 -3 96 -28 35 81 C-10 172 88 231 143 170 C179 126 149 71 106 83 Q66 97 103 133',15,gold);
      sweep('M241 77 C192 3 92 8 47 81 C13 136 57 223 119 188 M89 119 Q87 128 99 132',5,lime);
      sweep('M-1 163 C40 237 129 251 177 162 Q209 105 169 73',11,'#186743');
      sweep('M153 256 Q201 228 219 156 Q226 123 204 99 M69 252 C147 263 177 186 186 173',13,'#16362d');
      sweep('M159 256 Q217 205 218 137 M78 256 C147 248 170 202 184 169 M10 212 Q31 234 73 236',6,lime);
    }else{
      sweep('M252 -2 C181 36 111 40 53 6 M182 253 Q180 169 107 105 Q50 67 -6 75',22,'#092c2e');
      sweep('M261 6 C113 72 43 49 26 23 C7 -12 100 -14 103 21 Q102 32 88 33 M153 268 Q163 187 91 131 Q30 90 -11 119',16,gold);
      sweep('M253 68 C144 66 103 99 119 153 C135 225 225 218 217 156 C211 117 164 126 176 151',19,'#16302b');
      sweep('M253 65 C128 64 107 119 131 161 C160 213 215 192 208 154 Q206 127 178 145',9,lime);
      sweep('M235 4 Q184 47 85 45 M142 247 Q147 167 77 127 Q64 119 41 118',6,'#e7e495');
    }
    for(const w of [20,11,4]){
      g.lineWidth=w;
      g.strokeStyle=w===20?vermilion:w===11?gold:lime;
      g.strokeRect(0,0,256,256);
    }
    g.translate(0,576);
  }
  g.restore();
}
