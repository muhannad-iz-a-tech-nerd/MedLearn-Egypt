import { h, icon, pageHead, subjectBadge, toast } from "../ui.js";
import { crumbs } from "../views/shared.js";

/* ------------------------------------------------------------------ */
/* Shared body silhouette (trusted static SVG, drawn for this project)  */
/* ------------------------------------------------------------------ */

const BODY_BASE = `
  <path d="M204 128C164 142 144 180 136 232C130 282 128 350 140 402C150 432 164 444 180 440C170 388 170 320 176 260C180 208 188 162 204 142Z" fill="#f9f3ea" stroke="#d3c3ae" stroke-width="2.5"/>
  <path d="M416 128C456 142 476 180 484 232C490 282 492 350 480 402C470 432 456 444 440 440C450 388 450 320 444 260C440 208 432 162 416 142Z" fill="#f9f3ea" stroke="#d3c3ae" stroke-width="2.5"/>
  <circle cx="310" cy="62" r="34" fill="#f9f3ea" stroke="#d3c3ae" stroke-width="2.5"/>
  <rect x="286" y="86" width="48" height="22" rx="10" fill="#f9f3ea" stroke="#d3c3ae" stroke-width="2.5"/>
  <path d="M200 124C246 106 374 106 420 124C446 136 458 166 462 206C470 268 470 344 458 430C420 450 200 450 162 430C150 344 150 268 158 206C162 166 174 136 200 124Z" fill="#fbf6ef" stroke="#d3c3ae" stroke-width="2.5"/>
`;

/* ------------------------------------------------------------------ */
/* System diagrams                                                     */
/* ------------------------------------------------------------------ */

const CIRCULATORY_SVG = `
<svg class="diagram body-svg" viewBox="0 0 620 470" role="group" aria-label="رسم تخطيطي للجهاز الدوري: القلب والشرايين والأوردة والشعيرات الدموية">
  ${BODY_BASE}
  <g fill="#e9f2f6" stroke="#bdd6e0" stroke-width="2">
    <path d="M296 132C258 130 222 152 212 194C202 236 212 282 240 298C264 312 292 300 296 272Z"/>
    <path d="M324 132C362 130 398 152 408 194C418 236 408 282 380 298C356 312 328 300 324 272Z"/>
  </g>

  <g class="hotspot" data-part="heart" role="button" tabindex="0" aria-label="القلب">
    <path d="M334 154C330 142 324 136 316 128M346 152C352 140 358 134 364 128" fill="none" stroke="#a83a2c" stroke-width="4" stroke-linecap="round"/>
    <path class="part-shape" d="M316 170C326 150 356 148 368 166C382 188 374 220 352 240L336 256L318 238C296 216 296 188 316 170Z" fill="#e0705f" stroke="#a83a2c" stroke-width="3"/>
    <path d="M342 252L348 230M330 178C340 176 350 186 348 198" fill="none" stroke="#f6b3a8" stroke-width="3" stroke-linecap="round" opacity=".85"/>
  </g>

  <g class="hotspot" data-part="arteries" role="button" tabindex="0" aria-label="الشرايين">
    <g fill="none" stroke="transparent" stroke-width="22" stroke-linecap="round" stroke-linejoin="round">
      <path d="M338 154C332 128 322 112 312 100"/>
      <path d="M316 150C282 136 240 134 206 150C180 164 164 196 156 232C148 270 150 320 158 372"/>
      <path d="M366 152C398 136 430 140 452 162C470 180 478 214 478 252"/>
      <path d="M342 252C338 300 332 356 326 428"/>
      <path d="M352 252C366 300 380 360 390 428"/>
    </g>
    <g class="part-shape" fill="none" stroke="#d1493c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">
      <path d="M338 154C332 128 322 112 312 100"/>
      <path d="M316 150C282 136 240 134 206 150C180 164 164 196 156 232C148 270 150 320 158 372"/>
      <path d="M366 152C398 136 430 140 452 162C470 180 478 214 478 252"/>
      <path d="M342 252C338 300 332 356 326 428"/>
      <path d="M352 252C366 300 380 360 390 428"/>
    </g>
  </g>

  <g class="hotspot" data-part="veins" role="button" tabindex="0" aria-label="الأوردة">
    <g fill="none" stroke="transparent" stroke-width="22" stroke-linecap="round" stroke-linejoin="round">
      <path d="M304 100C296 116 290 134 286 152"/>
      <path d="M300 158C252 146 210 158 186 186C168 208 162 240 166 274C170 314 174 342 178 366"/>
      <path d="M372 162C406 150 438 160 458 186C472 208 474 240 468 272"/>
      <path d="M324 256C316 304 304 360 296 430"/>
      <path d="M364 256C382 306 400 360 412 430"/>
    </g>
    <g class="part-shape" fill="none" stroke="#3f6fa8" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M304 100C296 116 290 134 286 152"/>
      <path d="M300 158C252 146 210 158 186 186C168 208 162 240 166 274C170 314 174 342 178 366"/>
      <path d="M372 162C406 150 438 160 458 186C472 208 474 240 468 272"/>
      <path d="M324 256C316 304 304 360 296 430"/>
      <path d="M364 256C382 306 400 360 412 430"/>
    </g>
  </g>

  <g class="hotspot" data-part="capillaries" role="button" tabindex="0" aria-label="الشعيرات الدموية">
    <circle class="part-shape" cx="528" cy="356" r="56" fill="#fff8f3" stroke="#d9bfae" stroke-width="2.5" stroke-dasharray="6 6"/>
    <g fill="none" stroke-linecap="round">
      <path d="M486 332C506 326 520 340 506 356C494 370 512 386 534 378C552 372 560 388 546 400" stroke="#d1493c" stroke-width="3.2"/>
      <path d="M540 316C520 322 534 344 552 350C568 356 566 374 548 372" stroke="#d1493c" stroke-width="3"/>
      <path d="M486 332C498 348 518 352 506 356" stroke="#7b5ea7" stroke-width="3" opacity=".55"/>
      <path d="M534 378C544 364 560 366 566 352" stroke="#3f6fa8" stroke-width="3.2"/>
      <path d="M546 400C536 390 520 392 510 404C500 416 486 410 488 394" stroke="#3f6fa8" stroke-width="3.2"/>
      <path d="M500 346C522 352 538 340 552 340C562 340 572 346 576 356" stroke="#b05a8a" stroke-width="2.4"/>
    </g>
    <g fill="#a83a2c" opacity=".6"><circle cx="506" cy="356" r="2.4"/><circle cx="534" cy="378" r="2.4"/><circle cx="552" cy="350" r="2.2"/></g>
  </g>
</svg>`;

const RESPIRATORY_SVG = `
<svg class="diagram body-svg" viewBox="0 0 620 470" role="group" aria-label="رسم تخطيطي للجهاز التنفسي: المجاري الهوائية والرئتان والحجاب الحاجز">
  ${BODY_BASE}

  <g class="hotspot" data-part="diaphragm" role="button" tabindex="0" aria-label="الحجاب الحاجز">
    <path class="part-shape" d="M176 322C220 286 400 286 444 322C452 334 452 344 446 352L174 352C168 344 168 334 176 322Z" fill="#e9b3a3" stroke="#b06a5c" stroke-width="3"/>
    <path d="M196 340C244 314 376 314 424 340" fill="none" stroke="#f5d2c7" stroke-width="3" stroke-linecap="round" opacity=".8"/>
  </g>

  <g class="hotspot" data-part="lungs" role="button" tabindex="0" aria-label="الرئتان والحويصلات الهوائية">
    <path class="part-shape" d="M298 132C252 128 208 152 196 198C186 240 196 292 228 312C254 328 290 314 296 286L302 212Z" fill="#f3cfc8" stroke="#b9766b" stroke-width="3"/>
    <path class="part-shape" d="M322 132C368 128 412 152 424 198C434 240 424 292 392 312C366 328 330 314 324 286L318 212Z" fill="#f3cfc8" stroke="#b9766b" stroke-width="3"/>
    <g fill="#e3aaa1" opacity=".55">
      <circle cx="236" cy="200" r="3"/><circle cx="222" cy="232" r="2.6"/><circle cx="246" cy="258" r="3"/>
      <circle cx="262" cy="286" r="2.6"/><circle cx="224" cy="274" r="2.4"/><circle cx="256" cy="180" r="2.4"/>
      <circle cx="384" cy="200" r="3"/><circle cx="398" cy="232" r="2.6"/><circle cx="374" cy="258" r="3"/>
      <circle cx="358" cy="286" r="2.6"/><circle cx="396" cy="274" r="2.4"/><circle cx="364" cy="180" r="2.4"/>
    </g>
  </g>

  <g class="hotspot" data-part="airways" role="button" tabindex="0" aria-label="القصبة الهوائية والشعب الهوائية">
    <g fill="none" stroke="transparent" stroke-width="24" stroke-linecap="round" stroke-linejoin="round">
      <path d="M310 100L310 164"/>
      <path d="M310 164C302 184 288 196 268 204"/>
      <path d="M310 164C318 184 332 196 352 204"/>
    </g>
    <g class="part-shape" fill="none" stroke="#9db7c6" stroke-width="13" stroke-linecap="round" stroke-linejoin="round">
      <path d="M310 100L310 164"/>
      <path d="M310 164C302 184 288 196 268 204"/>
      <path d="M310 164C318 184 332 196 352 204"/>
    </g>
    <g fill="none" stroke="#d7e6ee" stroke-width="3" stroke-linecap="round">
      <path d="M303 110h14M303 122h14M303 134h14M303 146h14"/>
      <path d="M292 188C278 196 262 202 246 206M328 188C342 196 358 202 374 206"/>
      <path d="M270 204C258 214 248 220 240 230M350 204C362 214 372 220 380 230"/>
    </g>
  </g>

  <g class="hotspot" data-part="upper" role="button" tabindex="0" aria-label="الأنف والمجاري الهوائية العلوية">
    <ellipse class="part-shape" cx="310" cy="62" rx="19" ry="12" fill="#efc6b8" stroke="#b9766b" stroke-width="2.8"/>
    <path d="M302 60C306 67 314 67 318 60" fill="none" stroke="#b9766b" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M296 72C302 78 318 78 324 72" fill="none" stroke="#e7b6a7" stroke-width="2.2" stroke-linecap="round"/>
  </g>
</svg>`;

const DIGESTIVE_SVG = `
<svg class="diagram body-svg" viewBox="0 0 620 470" role="group" aria-label="رسم تخطيطي للجهاز الهضمي: الفم والمعدة والأمعاء والكبد">
  ${BODY_BASE}

  <path d="M312 96C314 118 318 138 324 160" fill="none" stroke="#d9a58f" stroke-width="9" stroke-linecap="round"/>

  <g class="hotspot" data-part="large-intestine" role="button" tabindex="0" aria-label="الأمعاء الغليظة">
    <path d="M222 398L214 306C210 276 222 256 250 254L378 254C406 256 418 276 414 306L410 372C408 396 398 408 388 420L384 438" fill="none" stroke="transparent" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
    <path class="part-shape" d="M222 398L214 306C210 276 222 256 250 254L378 254C406 256 418 276 414 306L410 372C408 396 398 408 388 420L384 438" fill="none" stroke="#a66a2c" stroke-width="25" stroke-linecap="round" stroke-linejoin="round"/>
    <path class="part-shape" d="M222 398L214 306C210 276 222 256 250 254L378 254C406 256 418 276 414 306L410 372C408 396 398 408 388 420L384 438" fill="none" stroke="#e8b56c" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#d39a4d" opacity=".7">
      <circle cx="220" cy="330" r="5"/><circle cx="222" cy="368" r="5"/><circle cx="310" cy="254" r="5"/>
      <circle cx="360" cy="254" r="5"/><circle cx="414" cy="330" r="5"/><circle cx="408" cy="388" r="4.4"/>
    </g>
  </g>

  <g class="hotspot" data-part="small-intestine" role="button" tabindex="0" aria-label="الأمعاء الدقيقة">
    <path d="M246 282C276 266 300 280 278 296C250 314 256 338 292 328C326 318 344 340 314 356C284 372 296 394 330 382C358 372 380 388 354 404C334 416 350 424 368 420" fill="none" stroke="transparent" stroke-width="30" stroke-linecap="round"/>
    <path class="part-shape" d="M246 282C276 266 300 280 278 296C250 314 256 338 292 328C326 318 344 340 314 356C284 372 296 394 330 382C358 372 380 388 354 404C334 416 350 424 368 420" fill="none" stroke="#b95a3a" stroke-width="19" stroke-linecap="round"/>
    <path class="part-shape" d="M246 282C276 266 300 280 278 296C250 314 256 338 292 328C326 318 344 340 314 356C284 372 296 394 330 382C358 372 380 388 354 404C334 416 350 424 368 420" fill="none" stroke="#f2b596" stroke-width="13" stroke-linecap="round"/>
  </g>

  <g class="hotspot" data-part="stomach" role="button" tabindex="0" aria-label="المعدة">
    <path class="part-shape" d="M344 160C372 150 404 164 412 194C420 228 402 262 368 274C346 282 330 268 336 248C342 228 332 206 330 186C329 172 334 164 344 160Z" fill="#f2b39b" stroke="#b95a3a" stroke-width="3"/>
    <path d="M350 180C368 176 390 188 394 208C398 230 386 248 366 256" fill="none" stroke="#d98a6c" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>
    <path d="M356 198C368 200 378 208 380 220" fill="none" stroke="#d98a6c" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>
  </g>

  <g class="hotspot" data-part="liver" role="button" tabindex="0" aria-label="الكبد والمرارة والبنكرياس">
    <path class="part-shape" d="M176 168C204 150 268 150 302 172C306 198 292 224 266 234C236 244 198 232 182 214C172 198 170 180 176 168Z" fill="#c98463" stroke="#8f4a2c" stroke-width="3"/>
    <path d="M214 166C224 180 244 188 266 184" fill="none" stroke="#a3603f" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>
    <ellipse class="part-shape" cx="220" cy="222" rx="11" ry="8" fill="#9bbf6e" stroke="#5f8238" stroke-width="2.2" transform="rotate(22 220 222)"/>
    <path class="part-shape" d="M292 232C316 240 334 248 348 260C336 264 318 260 300 250Z" fill="#e8c77e" stroke="#a8812f" stroke-width="2.4"/>
  </g>

  <g class="hotspot" data-part="mouth" role="button" tabindex="0" aria-label="الفم والغدد اللعابية">
    <ellipse class="part-shape" cx="310" cy="64" rx="18" ry="10" fill="#efc3b4" stroke="#b9766b" stroke-width="2.8"/>
    <path d="M298 64C304 69 316 69 322 64" fill="none" stroke="#b9766b" stroke-width="2" stroke-linecap="round"/>
  </g>
</svg>`;

const URINARY_SVG = `
<svg class="diagram body-svg" viewBox="0 0 620 470" role="group" aria-label="رسم تخطيطي للجهاز البولي: الكليتان والحالبان والمثانة والنفرون">
  ${BODY_BASE}

  <g class="hotspot" data-part="kidneys" role="button" tabindex="0" aria-label="الكليتان">
    <path class="part-shape" d="M236 138C206 128 180 150 178 184C176 222 200 250 228 246C250 242 258 218 250 196C258 180 252 148 236 138Z" fill="#c58a7c" stroke="#8e4b3e" stroke-width="3"/>
    <path class="part-shape" d="M384 138C414 128 440 150 442 184C444 222 420 250 392 246C370 242 362 218 370 196C362 180 368 148 384 138Z" fill="#c58a7c" stroke="#8e4b3e" stroke-width="3"/>
    <path d="M226 158C210 160 196 174 194 192M394 158C410 160 424 174 426 192" fill="none" stroke="#e0b3a7" stroke-width="3" stroke-linecap="round" opacity=".8"/>
    <path d="M232 190C240 196 240 212 230 220M388 190C380 196 380 212 390 220" fill="none" stroke="#8e4b3e" stroke-width="3" stroke-linecap="round" opacity=".65"/>
  </g>

  <g class="hotspot" data-part="ureters" role="button" tabindex="0" aria-label="الحالبان">
    <g fill="none" stroke="transparent" stroke-width="22" stroke-linecap="round">
      <path d="M228 242C240 282 276 298 292 316"/>
      <path d="M392 242C380 282 344 298 328 316"/>
    </g>
    <g class="part-shape" fill="none" stroke="#d9a55b" stroke-width="6.5" stroke-linecap="round">
      <path d="M228 242C240 282 276 298 292 316"/>
      <path d="M392 242C380 282 344 298 328 316"/>
    </g>
  </g>

  <g class="hotspot" data-part="bladder" role="button" tabindex="0" aria-label="المثانة ومجرى البول">
    <path class="part-shape" d="M272 320C272 300 348 300 348 320C352 346 340 368 310 372C280 368 268 346 272 320Z" fill="#ead8a8" stroke="#a37a26" stroke-width="3.2"/>
    <path d="M292 330C302 324 318 324 328 330" fill="none" stroke="#c7a95a" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>
    <path d="M310 372L310 412" fill="none" stroke="#d9a55b" stroke-width="8" stroke-linecap="round"/>
    <path d="M310 372L310 412" fill="none" stroke="transparent" stroke-width="22" stroke-linecap="round"/>
  </g>

  <g class="hotspot" data-part="nephron" role="button" tabindex="0" aria-label="النفرون (وحدة الكلية الوظيفية)">
    <circle class="part-shape" cx="526" cy="352" r="58" fill="#fbf7ff" stroke="#b9a6d6" stroke-width="2.5" stroke-dasharray="6 6"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M504 336C486 346 494 368 514 370C530 371 540 356 532 342" stroke="#7b5ea7" stroke-width="6"/>
      <path d="M534 340C548 326 564 336 552 352C542 366 552 386 570 378C580 374 584 386 574 398" stroke="#7b5ea7" stroke-width="5.5"/>
      <path d="M570 378L578 404" stroke="#5b8fb8" stroke-width="4.5"/>
      <path d="M522 352C540 348 548 362 536 372" stroke="#c58a7c" stroke-width="3" opacity=".7"/>
    </g>
    <circle cx="516" cy="344" r="12" fill="#e0705f" stroke="#a83a2c" stroke-width="2.4"/>
    <g fill="#f6b3a8" opacity=".8"><circle cx="512" cy="341" r="2.2"/><circle cx="519" cy="345" r="2.2"/><circle cx="514" cy="348" r="2"/></g>
  </g>
</svg>`;

const NERVOUS_SVG = `
<svg class="diagram body-svg" viewBox="0 0 620 470" role="group" aria-label="رسم تخطيطي للجهاز العصبي: الدماغ والحبل الشوكي والأعصاب والعصبون">
  ${BODY_BASE}

  <g class="hotspot" data-part="peripheral-nerves" role="button" tabindex="0" aria-label="الأعصاب الطرفية">
    <g fill="none" stroke="transparent" stroke-width="22" stroke-linecap="round" stroke-linejoin="round">
      <path d="M310 150C282 152 244 160 206 188C186 204 174 238 170 274"/>
      <path d="M310 150C338 152 376 160 414 188C434 204 446 238 450 274"/>
      <path d="M310 300C276 318 250 350 238 408"/>
      <path d="M310 300C344 318 370 350 382 408"/>
    </g>
    <g class="part-shape" fill="none" stroke="#e0a93f" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M310 150C282 152 244 160 206 188C186 204 174 238 170 274"/>
      <path d="M310 150C338 152 376 160 414 188C434 204 446 238 450 274"/>
      <path d="M310 300C276 318 250 350 238 408"/>
      <path d="M310 300C344 318 370 350 382 408"/>
    </g>
    <g fill="none" stroke="#e0a93f" stroke-width="3" stroke-linecap="round">
      <path d="M208 186C196 196 190 212 186 228M170 274L160 302M182 258L192 286"/>
      <path d="M412 186C424 196 430 212 434 228M450 274L460 302M438 258L428 286"/>
      <path d="M262 352L250 386M238 408L230 428M358 352L370 386M382 408L390 428"/>
    </g>
  </g>

  <g class="hotspot" data-part="spinal-cord" role="button" tabindex="0" aria-label="الحبل الشوكي">
    <path d="M310 90C310 150 306 230 310 312" fill="none" stroke="transparent" stroke-width="26" stroke-linecap="round"/>
    <path class="part-shape" d="M310 90C310 150 306 230 310 312" fill="none" stroke="#b39bd4" stroke-width="9" stroke-linecap="round"/>
    <path d="M310 90C310 150 306 230 310 312" fill="none" stroke="#e7dcf6" stroke-width="3" stroke-linecap="round" stroke-dasharray="4 7"/>
    <g fill="none" stroke="#b39bd4" stroke-width="3" stroke-linecap="round">
      <path d="M308 160L292 168M308 176L292 184M312 160L328 168M312 176L328 184"/>
      <path d="M308 270L292 278M312 270L328 278"/>
    </g>
  </g>

  <g class="hotspot" data-part="brain" role="button" tabindex="0" aria-label="الدماغ">
    <path class="part-shape" d="M284 50C284 36 298 30 310 36C322 28 340 36 340 50C350 58 346 74 334 78C328 88 312 88 308 80C298 86 284 78 286 68C278 62 278 54 284 50Z" fill="#d8b7d6" stroke="#8a5a88" stroke-width="2.6"/>
    <g fill="none" stroke="#a97fa7" stroke-width="2" stroke-linecap="round" opacity=".85">
      <path d="M294 48C300 44 306 48 304 54M314 42C318 48 326 46 328 52M296 64C302 66 306 62 304 58M318 62C322 68 330 66 334 60M310 72C314 78 322 78 326 74"/>
    </g>
  </g>

  <g class="hotspot" data-part="neuron" role="button" tabindex="0" aria-label="العصبون (الخلية العصبية)">
    <circle class="part-shape" cx="524" cy="352" r="62" fill="#f8f6ff" stroke="#b9b0dc" stroke-width="2.5" stroke-dasharray="6 6"/>
    <g fill="none" stroke="#8a5a88" stroke-width="3" stroke-linecap="round">
      <path d="M494 338L476 326M492 352L472 352M494 366L476 380M502 330L498 314M506 374L502 392"/>
    </g>
    <path class="part-shape" d="M498 338C506 342 512 334 518 340C514 348 522 354 518 362C510 360 506 370 498 366C494 358 484 358 486 350C488 344 488 340 498 338Z" fill="#d8b7d6" stroke="#8a5a88" stroke-width="2.4"/>
    <circle cx="500" cy="350" r="4.4" fill="#8a5a88"/>
    <path d="M516 352H562" fill="none" stroke="#8a5a88" stroke-width="3.4" stroke-linecap="round"/>
    <g fill="#bcd7ee" stroke="#4b7ba8" stroke-width="2">
      <rect x="520" y="344" width="11" height="16" rx="5"/>
      <rect x="534" y="344" width="11" height="16" rx="5"/>
      <rect x="548" y="344" width="11" height="16" rx="5"/>
    </g>
    <g fill="none" stroke="#8a5a88" stroke-width="2.6" stroke-linecap="round">
      <path d="M562 352L576 342M562 352L576 360M562 352L578 352"/>
    </g>
  </g>
</svg>`;

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

const SYSTEMS = [
  {
    id: "circulatory",
    titleAr: "الجهاز الدوري",
    titleEn: "Circulatory System",
    iconName: "heart",
    color: "#b8473c",
    soft: "#fbe7e2",
    svg: '<img class="licensed-biology-image" src="/assets/biology/body/circulatory.svg" alt="رسم توضيحي معتمد للجهاز الدوري البشري" loading="eager">',
    credit: "الرسم: LadyofHats/Mariana Ruiz Villarreal، النطاق العام.",
    model: "/assets/biology/3d/heart.glb",
    hotspots: {
      heart: { left: "44%", top: "34%", width: "20%", height: "22%" },
      arteries: { left: "55%", top: "12%", width: "24%", height: "58%" },
      veins: { left: "26%", top: "12%", width: "24%", height: "58%" },
      capillaries: { left: "64%", top: "74%", width: "22%", height: "16%" },
    },
    first: "heart",
    hint: "اضغط على القلب أو الشرايين أو الأوردة أو الشبكة الشعرية لتقرأ وظيفة كل جزء.",
    lesson: { href: "/lessons/physiology-circulation", label: "درس الدورة الدموية" },
    parts: {
      heart: {
        titleAr: "القلب",
        titleEn: "Heart",
        iconName: "heart",
        tag: "المضخة",
        body: [
          "عضلة مخططة لا إرادية تعمل بإيقاع ذاتي؛ تنشأ الإشارة من العقدة الجيبية الأذينية (SA node) في الأذين الأيمن، ثم تنتشر عبر العقدة الأذينية البطينية والحزمة الأذينية البطينية إلى البطينين.",
          "يتكون من أربع حجرات: الأذينان يستقبلان الدم، والبطينان يدفعانه. البطين الأيسر أسمك جدارًا لأنه يضخ الدم المؤكسج إلى كل الجسم عبر الشريان الأورطي، أما البطين الأيمن فيضخ الدم غير المؤكسج إلى الرئتين عبر الشريان الرئوي.",
        ],
        tip: "القلب يحتاج التغذية أيضًا: الشرايين التاجية تغذي عضلته، وانسدادها يسبب الذبحة الصدرية أو احتشاء عضلة القلب.",
      },
      arteries: {
        titleAr: "الشرايين",
        titleEn: "Arteries",
        iconName: "pulse",
        tag: "خارج من القلب",
        body: [
          "أوعية تنقل الدم من القلب إلى الأنسجة. جدرانها سميكة ومرنة (طبقة عضلية ولبّية مرنة) لتتحمل الضغط العالي وتحافظ على تدفق الدم بين انقباضات القلب.",
          "تحمل الشرايين الجهازية الدم المؤكسج، أما الشريان الرئوي فهو استثناء يحمل الدم غير المؤكسج إلى الرئتين. تتفرع الشرايين إلى شرينات (Arterioles) وهي الموقع الرئيسي للمقاومة المحيطية التي تنظّم ضغط الدم.",
        ],
        tip: "لا تخلط بين الدور: الشريان «يخرج» من القلب، والوريد «يعود» إليه. لون الدم في الرسم يوضح الأكسجين لا نوع الوعاء.",
      },
      veins: {
        titleAr: "الأوردة",
        titleEn: "Veins",
        iconName: "layers",
        tag: "عائد إلى القلب",
        body: [
          "أوعية تعيد الدم من الأنسجة إلى القلب. جدرانها أرق وأقل مرونة من الشرايين لأن الضغط فيها منخفض، لكن تجويفها أوسع، وهي تحتوي على صمامات (Valves) تمنع ارتجاع الدم بفعل الجاذبية.",
          "الوريدان الأجوفان يعيدان الدم غير المؤكسج من الجسم إلى الأذين الأيمن، بينما تعيد الأوردة الرئوية الدم المؤكسج من الرئتين إلى الأذين الأيسر (استثناء آخر).",
        ],
        tip: "عمل العضلات الهيكلية أثناء الحركة كمضخة مساعدة تعصر الأوردة وتدفع الدم عبر الصمامات نحو القلب؛ لذلك يقل خطر الجلطات الوريدية مع الحركة المنتظمة.",
      },
      capillaries: {
        titleAr: "الشعيرات الدموية",
        titleEn: "Capillaries",
        iconName: "microbe",
        tag: "موقع التبادل",
        body: [
          "أوعية دقيقة جدًا يبلغ قطرها ما يقارب قطر كرية الدم الحمراء (نحو 7–8 ميكرومترات)، ويتكون جدارها من طبقة واحدة من الخلايا الطلائية البطانية فوق غشاء قاعدي.",
          "تحدث عندها التبادل: ينتشر الأكسجين والجلوكوز والمواد الغذائية من الدم إلى السائل الخلالي، وينتشر ثاني أكسيد الكربون والفضلات في الاتجاه المعاكس. تبطئ السرعة هنا لتتاح فرصة التبادل.",
        ],
        tip: "الرسم التوضيحي المكبّر أسفل الصورة يوضح شبكة شعرية: شريّن (أحمر) ← شعيرات ← وريد (أزرق). الخلل في الشعيرات (كما في داء السكري) يؤثر على التئام الجروح والعين والكلى.",
      },
    },
    steps: [
      "البطين الأيسر يدفع الدم المؤكسج إلى الشريان الأورطي ثم الشرايين.",
      "في الشعيرات الدموية تنتشر المواد الغذائية والأكسجين إلى الخلايا، وتنتشر الفضلات في الاتجاه المعاكس.",
      "يعود الدم غير المؤكسج عبر الأوردة إلى الأذين الأيمن.",
      "البطين الأيمن يدفعه عبر الشريان الرئوي إلى الرئتين، ليعود مؤكسجًا عبر الأوردة الرئوية إلى الأذين الأيسر.",
    ],
  },
  {
    id: "respiratory",
    titleAr: "الجهاز التنفسي",
    titleEn: "Respiratory System",
    iconName: "wind",
    color: "#2f7f9e",
    soft: "#e0f0f7",
    svg: '<img class="licensed-biology-image" src="/assets/biology/body/respiratory.png" alt="رسم معتمد للجهاز التنفسي البشري" loading="eager">',
    credit: "الرسم: المعهد الوطني للقلب والرئة والدم، النطاق العام.",
    model: "/assets/biology/3d/right-lung.glb",
    hotspots: {
      upper: { left: "42%", top: "2%", width: "16%", height: "18%" },
      lungs: { left: "25%", top: "20%", width: "50%", height: "52%" },
      airways: { left: "43%", top: "12%", width: "14%", height: "28%" },
      diaphragm: { left: "32%", top: "72%", width: "36%", height: "18%" },
    },
    first: "lungs",
    hint: "اضغط على الرئتين أو المجاري الهوائية أو الحجاب الحاجز أو الأنف والمجاري العلوية.",
    lesson: { href: "/lessons/physiology-respiration", label: "درس التنفس" },
    parts: {
      upper: {
        titleAr: "الأنف والمجاري الهوائية العلوية",
        titleEn: "Nose & Upper Airways",
        iconName: "wind",
        tag: "تهيئة الهواء",
        body: [
          "يدفئ الأنف الهواء ويرطّبه وينقيه جزئيًا من الجزيئات بفضل الشعرات والمخاط والأهداب، كما يساعد في شمّ الروائح.",
          "ثم يمر الهواء بالبلعوم ثم الحنجرة إلى القصبة الهوائية. يتحكم لسان المزمار (Epiglottis) في إغلاق مدخل الحنجرة أثناء البلع لمنع دخول الطعام إلى المجاري الهوائية.",
        ],
        tip: "التنفس عبر الأنف أفضل من الفم في الأحوال العادية لأن الأنف يرشّح الهواء ويرطّبه قبل وصوله إلى الحويصلات الهوائية.",
      },
      airways: {
        titleAr: "القصبة الهوائية والشعب الهوائية",
        titleEn: "Trachea & Bronchi",
        iconName: "wind",
        tag: "موصلات هوائية",
        body: [
          "القصبة الهوائية أنبوب مفتوح باستمرار لوجود حلقات غضروفية على شكل حرف C، وتُبطَّن بمخاط وأهداب تدفع الجسيمات إلى البلعوم.",
          "تتفرع إلى شعبتين رئيسيتين تدخلان الرئتين، ثم تتفرعان إلى شعب وشعيبات تنتهي عند الأكياس والحويصلات الهوائية. لا يحدث تبادل غازات في هذه الموصلات (فراغ تشريحي).",
        ],
        tip: "في الربو تضيق الشعيبات وتزيد إفراز المخاط، فتزداد مقاومة المجرى الهوائي ويصعب إخراج الهواء خاصة في الزفير.",
      },
      lungs: {
        titleAr: "الرئتان والحويصلات الهوائية",
        titleEn: "Lungs & Alveoli",
        iconName: "pulse",
        tag: "تبادل الغازات",
        body: [
          "الرئة عضو إسفنجي يحتوي ملايين الحويصلات الهوائية (Alveoli) التي تزيد مساحة سطح التبادل إلى عشرات الأمتار المربعة. جدار الحويصلة رقيق جدًا (خلايا طلائية رقيقة) وملاصق لجدار الشعيرة الدموية.",
          "تنتشر الغازات حسب فروق الضغوط الجزئية: الأكسجين من الحويصلة إلى الدم، وثاني أكسيد الكربون من الدم إلى الحويصلة ليخرج مع الزفير. الخلايا الرئوية من النمط الثاني تفرز السرفكتانت الذي يقلل التوتر السطحي ويمنع انكماش الحويصلات.",
        ],
        tip: "التبادل الغشائي لا يحتاج ATP؛ هو انتشار بسيط. أما حركة الهواء نفسها (التهوية) فتحتاج انقباض العضلات وتستهلك طاقة.",
      },
      diaphragm: {
        titleAr: "الحجاب الحاجز والقفص الصدري",
        titleEn: "Diaphragm & Rib Cage",
        iconName: "layers",
        tag: "مضخة التهوية",
        body: [
          "الحجاب الحاجز عضلة على شكل قبة تفصل الصدر عن البطن، وبين الأضلاع عضلات بين ضلعية خارجية وداخلية تشارك في حركة القفص الصدري.",
          "عند الشهيق تنقبض العضلات بين الضلعية الخارجية ويهبط الحجاب الحاجز، فيزيد حجم التجويف الصدري وينخفض الضغط داخل الحويصلات عن الضغط الجوي فيدخل الهواء. وعند الزفير الهادئ ترتخي العضلات ويرتفع الحجاب فيقل الحجم ويخرج الهواء.",
        ],
        tip: "مركز التنفس في النخاع المستطيل ينظّم الإيقاع استجابةً أساسًا لارتفاع CO₂ (وبالتالي انخفاض pH) في الدم، وليس فقط لانخفاض O₂.",
      },
    },
    steps: [
      "الشهيق: انقباض الحجاب الحاجز والعضلات بين الضلعية الخارجية ← كبر حجم الصدر ← انخفاض ضغط الحويصلات ← دخول الهواء.",
      "تبادل غشائي في الحويصلات: انتشار O₂ إلى الشعيرات وCO₂ إلى الحويصلات.",
      "ينقل الهيموجلوبين معظم O₂ إلى الأنسجة، وينتقل جزء من CO₂ ذائبًا أو كبيكربونات.",
      "الزفير الهادئ: ارتخاء العضلات ← صغر حجم الصدر ← ارتفاع الضغط ← خروج الهواء.",
    ],
  },
  {
    id: "digestive",
    titleAr: "الجهاز الهضمي",
    titleEn: "Digestive System",
    iconName: "flask",
    color: "#b5711f",
    soft: "#fbf0d9",
    svg: '<img class="licensed-biology-image" src="/assets/biology/body/digestive.svg" alt="رسم توضيحي معتمد للجهاز الهضمي البشري" loading="eager">',
    credit: "الرسم: LadyofHats وJmarchn، النطاق العام.",
    model: "/assets/biology/3d/stomach.glb",
    hotspots: {
      mouth: { left: "42%", top: "2%", width: "16%", height: "12%" },
      stomach: { left: "58%", top: "24%", width: "20%", height: "18%" },
      "large-intestine": { left: "14%", top: "78%", width: "72%", height: "14%" },
      "small-intestine": { left: "34%", top: "48%", width: "34%", height: "28%" },
      liver: { left: "24%", top: "30%", width: "28%", height: "18%" },
    },
    first: "small-intestine",
    hint: "اضغط على الفم أو المعدة أو الأمعاء الدقيقة أو الغليظة أو الكبد والبنكرياس.",
    lesson: { href: "/lessons/biochem-enzymes", label: "درس الإنزيمات" },
    parts: {
      mouth: {
        titleAr: "الفم والغدد اللعابية",
        titleEn: "Mouth & Salivary Glands",
        iconName: "sparkles",
        tag: "بداية الهضم",
        body: [
          "يبدأ الهضم الميكانيكي بالمضغ الذي يزيد مساحة سطح الطعام، ويرطّبه اللعاب لتسهيل البلع. ثلاثة أزواج من الغدد اللعابية تفرز اللعاب.",
          "يحتوي اللعاب على إنزيم الأميليز اللعابي (Ptyalin) الذي يبدأ تحليل النشا إلى سكريات ثنائية عند pH قريب من التعادل، وعلى الليزوزيم والمخاط.",
        ],
        tip: "المضغ الجيد مهم فعليًا: يبدأ هضم النشا في الفم فعندما تبقي الطعام في فمك دقائق تكتشف طعمًا حلوًا.",
      },
      stomach: {
        titleAr: "المعدة",
        titleEn: "Stomach",
        iconName: "flame",
        tag: "مخزن ومطحنة كيميائية",
        body: [
          "كيس عضلي ذو فتحات معوية (Cardia) وفتحة بوابية (Pylorus) تتحكم في مرور الطعام إلى الأمعاء الدقيقة. خلاياها الجدارية تفرز حمض الهيدروكلوريك (pH نحو 1.5–2) الذي ينظّم الدورة الهاضمة ويقتل معظم الميكروبات ويكسر روابط البروتينات.",
          "تفرز الخلايا الرئيسية ببسينوجين الذي يتحول بفعل الحمض إلى الببسين (Pepsin) لهضم البروتينات. تتحرك الجدران بالتقلصات فتتحول العصارة إلى كيموس شبه سائل.",
        ],
        tip: "طبقة المخاط الواقية تحمي جدار المعدة من حمضها؛ اختلالها (مثلًا بعدوى Helicobacter pylori أوNSAIDs) قد يؤدي إلى قرحة هضمية.",
      },
      "small-intestine": {
        titleAr: "الأمعاء الدقيقة",
        titleEn: "Small Intestine",
        iconName: "microbe",
        tag: "موقع الهضم والامتصاص",
        body: [
          "أطول أجزاء الجهاز الهضمي (الاثنا عشر واللفائفي والصائم). في الاثنا عشر تصل العصارة الصفراوية من الكبد والبنكرياس لتعادل الحموضة، ويفرز البنكرياس إنزيمات (أميلاز، ليبيز، بروتياز) تكمل الهضم.",
          "الأمعاء الدقيقة هي الموقع الرئيسي لامتصاص المواد الغذائية والماء. الخملات (Villi) والخملات الدقيقة (Microvilli) تزيد مساحة الامتصاص كثيرًا، وتحتوي كل خملة على شعيرات دموية وقناة لبنية لامتصاص الدهون.",
        ],
        tip: "الأصفرار (اليرقان) قد ينتج عن انسداد القناة الصفراوية؛ فتتراكم الصفراء ومواد أخرى في الدم وتصفرّ الجلد والعينان.",
      },
      "large-intestine": {
        titleAr: "الأمعاء الغليظة",
        titleEn: "Large Intestine",
        iconName: "layers",
        tag: "استعادة الماء",
        body: [
          "تستقبل بقايا الهضم غير المهضومة من الأمعاء الدقيقة. لا تفرز إنزيمات هاضمة، لكنها تمتص الماء والأملاح المعدنية والفيتامينات التي تنتجها بكتيريا النافع (Microbiota).",
          "تتحول البقايا إلى براز يُدفع نحو المستقيم ثم يُخرج عبر فتحة الشرج. تستضيف أعدادًا ضخمة من الميكروبات النافعة التي تخمّر الألياف وتصنع بعض الفيتامينات (مثل فيتامين K وبعض فيتامينات B).",
        ],
        tip: "الألياف الغذائية لا تهضمها إنزيماتنا، لكنها تغذي ميكروبيوم الأمعاء وتزيد حجم البراز وتساعد على انتظام التبرز.",
      },
      liver: {
        titleAr: "الكبد والمرارة والبنكرياس",
        titleEn: "Liver, Gallbladder & Pancreas",
        iconName: "filter",
        tag: "أعضاء ملحقة",
        body: [
          "الكبد أكبر غدة في الجسم؛ ينظّم استقلاب السكريات والدهون والبروتينات، ويصنّع العصارة الصفراوية (Bile) التي تحتوي أملاحًا صفراوية تمزّج الدهون وتزيد كفاءة الليبيز دون أن تكون إنزيمًا. كما يزيل السموم وينظّم تخزين الجلايكوجين والحديد.",
          "يُخزن الكبد العصارة الصفراوية في المرارة حتى الحاجة إليها. أما البنكرياس فيفرز عصارة غنية ببيكربونات الصوديوم لتعادل حموضة المعدة وإنزيمات هاضمة، ويفرز الإنسولين والجلوكاجون إلى الدم لتنظيم سكر الدم.",
        ],
        tip: "حصوات المرارة قد تسدّ القناة الصفراوية فتمنع وصول العصارة إلى الاثنا عشر، فيصعب هضم الدهون وقد يظهر يرقان.",
      },
    },
    steps: [
      "الفم: مضغ + أميليز لعابي ← بداية هضم النشا وترطيب الطعام.",
      "المعدة: حمض HCl + ببسين ← هضم البروتينات وتكوين الكيموس.",
      "الأمعاء الدقيقة: عصارة البنكرياس + الصفراء من الكبد ← هضم كامل وامتصاص عبر الخملات.",
      "الأمعاء الغليظة: امتصاص الماء والأملاح ← تكوين البراز والتخلص منه.",
    ],
  },
  {
    id: "urinary",
    titleAr: "الجهاز البولي",
    titleEn: "Urinary System",
    iconName: "filter",
    color: "#7457a3",
    soft: "#eee7f8",
    svg: '<img class="licensed-biology-image" src="/assets/biology/body/urinary.svg" alt="رسم توضيحي معتمد للجهاز البولي البشري" loading="eager">',
    credit: "الرسم: Jordi March i Nogué، CC BY-SA 3.0.",
    model: "/assets/biology/3d/urinary-system.glb",
    hotspots: {
      kidneys: { left: "20%", top: "18%", width: "60%", height: "30%" },
      ureters: { left: "44%", top: "42%", width: "12%", height: "34%" },
      bladder: { left: "42%", top: "72%", width: "16%", height: "16%" },
      nephron: { left: "76%", top: "24%", width: "18%", height: "22%" },
    },
    first: "kidneys",
    hint: "اضغط على الكليتين أو الحالبين أو المثانة أو النفرون المكبّر لتفهم كيف يتكون البول.",
    lesson: { href: "/lessons/physiology-kidney", label: "درس الكلى والاتزان" },
    parts: {
      kidneys: {
        titleAr: "الكليتان",
        titleEn: "Kidneys",
        iconName: "filter",
        tag: "تنقية الدم",
        body: [
          "زوج من الأعضاء على شكل حبة الفول في الجانب الخلفي من البطن، تستقبل كل كلية نحو 20–25% من نتاج القلب من الدم عبر الشريان الكلوي. تحتوي الكلية على نحو مليون نفرون.",
          "ترشّح الكليتان الدم وتخرّجان الفضلات النيتروجينية (مثل اليوريا والكرياتينين) والسموم والأدوية الزائدة، وتنظمان حجم الماء وتركيز الأملاح وضغط الدم وحموضة الدم. كما تفرزان الإريثروبويتين (EPO) المسؤول عن تحفيز إنتاج كريات الدم الحمراء.",
        ],
        tip: "عند فشل الكلى المزمن يقل إنتاج EPO فيسبب فقر دم، وتتراكم الفضلات النيتروجينية؛ لذلك قد يحتاج المريض إلى غسيل كلوي أو زرع كلية.",
      },
      nephron: {
        titleAr: "النفرون (وحدة الكلية الوظيفية)",
        titleEn: "Nephron",
        iconName: "microbe",
        tag: "ترشيح ← استعادة ← إفراز",
        body: [
          "يبدأ النفرون بمحفظة بومان المحيطة بالكبة الكلوية (شبكة شعيرات دموية) حيث يحدث الرشح الكبيبي: يخرج الماء والأيونات والجلوكوز والحموض الأمينية والفضلات النيتروجينية إلى السائل، بينما تبقى خلايا الدم والبروتينات الكبيرة في الدم.",
          "في الأنبوبة الكلوية تحدث الاستعادة الأنبوبية: يعود معظم الماء والجلوكوز والأملاح إلى الدم بالانتشار والنقل النشط. وتُفرز مواد زائدة أو دوائية من الدم إلى الأنبوبة (الإفراز الأنبوبي). أخيرًا يمر السائل في الأنبوبة الجامعة فيُفرز البول.",
        ],
        tip: "الجلوكوز يُستعاد كاملًا تقريبًا في الشخص السليم؛ ظهوره في البول (Glycosuria) قد يكون علامة على تجاوز سكر الدم حدود قدرة النقل كما في داء السكري.",
      },
      ureters: {
        titleAr: "الحالبان",
        titleEn: "Ureters",
        iconName: "pulse",
        tag: "نقل البول",
        body: [
          "أنبوبان عضليان ينقلان البول من حوض الكلية إلى المثانة. لا يعتمدان على الجاذبية فقط، بل تدفعهما تقلصات دودية (Peristalsis) عضلية.",
          "لهما تلاقٍ ضيق عند دخول المثانة، لذلك قد تتوقف فيه حصوات الكلى الصغيرة محدثة ألمًا شديدًا (مغص كلوي) وربما انسدادًا يسبب رجوع البول إلى الكلى.",
        ],
        tip: "البول لا ينزل إلى المثانة بالجاذبية وحدها؛ لو كان كذلك لتأثر صعوده عند الاستلقاء. التقلصات الدودية هي التي تدفعه.",
      },
      bladder: {
        titleAr: "المثانة ومجرى البول",
        titleEn: "Urinary Bladder & Urethra",
        iconName: "globe",
        tag: "التخزين والإخراج",
        body: [
          "كيس عضلي مرن من العضلة الملساء (العضلة النافضة) يبطن بغشاء انتقالي قادر على التمدد. تُخزَّن فيها كمية كبيرة من البول دون ارتفاع كبير في الضغط.",
          "عند امتلاء المثانة ترسل مستقبلات الشد إشارات إلى النخاع الشوكي والدماغ، فيرتخي العاصر الداخلي والإرادي وينقبض العضلة النافضة (التبول). يُخرج البول عبر مجرى البول (Urethra)، وفي الذكر يمر عبر الإحليل في العضو الذكري.",
        ],
        tip: "التبول عملية منعكسة تحت سيطرة الدماغ في الكبار؛ لذلك يمكن تأجيله إراديًا إلى حين، لكن حبس البول المزمن يزيد خطر التهاب المسالك البولية.",
      },
    },
    steps: [
      "الرشح الكبيبي: الماء والجزيئات الصغيرة تعبر إلى محفظة بومان، وتبقى البروتينات وخلايا الدم في الدم.",
      "الاستعادة الأنبوبية: معظم الماء والجلوكوز والأملاح تعود من الأنبوبة الكلوية إلى الشعيرات.",
      "الإفراز الأنبوبي: نقل مواد زائدة أو دخيلة من الدم إلى سائل الأنبوبة.",
      "التنظيم الهرموني: ADH يزيد إعادة امتصاص الماء في الأنبوبة الجامعة، والألدوستيرون ينظّم إعادة Na⁺ وإخراج K⁺.",
    ],
  },
  {
    id: "nervous",
    titleAr: "الجهاز العصبي",
    titleEn: "Nervous System",
    iconName: "pulse",
    color: "#585c9c",
    soft: "#e8e9f7",
    svg: '<img class="licensed-biology-image" src="/assets/biology/body/nervous.svg" alt="رسم معتمد للجهاز العصبي البشري" loading="eager">',
    credit: "الرسم: Termininja، CC BY-SA 3.0.",
    model: "/assets/biology/3d/nervous-system.glb",
    hotspots: {
      brain: { left: "42%", top: "2%", width: "16%", height: "16%" },
      "peripheral-nerves": { left: "18%", top: "22%", width: "64%", height: "60%" },
      "spinal-cord": { left: "47%", top: "16%", width: "6%", height: "34%" },
      neuron: { left: "72%", top: "68%", width: "18%", height: "20%" },
    },
    first: "brain",
    hint: "اضغط على الدماغ أو الحبل الشوكي أو الأعصاب الطرفية أو العصبون المكبّر.",
    lesson: { href: "/lessons/physiology-nervous", label: "درس الجهاز العصبي" },
    parts: {
      brain: {
        titleAr: "الدماغ",
        titleEn: "Brain",
        iconName: "sparkles",
        tag: "مركز المعالجة",
        body: [
          "القسم الأكبر من الجهاز العصبي المركزي. القشرة المخية مسؤولة عن الإدراك والتفكير والذاكرة والإحساس والحركة الإرادية، والعقد القاعدية تساعد في تنظيم الحركة، والمخيخ ينسّق التوازن والدقة الحركية.",
          "جذع الدماغ (النخاع المستطيل والجسر والمتوسط) يحتوي مراكز حيوية لتنظيم التنفس والقلب والأوعية، كما يحتوي تحت المهاد على مراكز تنظيم الحرارة والجوع والعطش والساعة الحيوية.",
        ],
        tip: "المخ حساس جدًا لنقص الأكسجين: توقف تدفق الدم بضع دقائق يسبب تلفًا لا رجعة فيه؛ لذلك السكتة الدماغية طارئة طبية.",
      },
      "spinal-cord": {
        titleAr: "الحبل الشوكي",
        titleEn: "Spinal Cord",
        iconName: "layers",
        tag: "طريق وناقل",
        body: [
          "عمود من الأنسجة العصبية يمتد من جذع الدماغ داخل العمود الفقري، ويحيط به السائل النخاعي (CSF) الذي يحميه ويمتص الصدمات. يتكون من مادة رمادية في الوسط ومادة بيضاء في المحيط.",
          "ينقل الصاعد الإحساس إلى الدماغ، وتنزل الأوامر الحركية عبره إلى الأعصاب الطرفية. كما يحتوي دوائر المنعكسات: انسحاب اليد من جسم ساخن يحدث عبر الحبل الشوكي قبل أن يصل الألم إلى الوعي.",
        ],
        tip: "إصابة الحبل الشوكي تسبب فقدان الإحساس والحركة تحت مستوى الإصابة لأن الطرق الصاعدة والنازلة تنقطع، وقد يتأثر التحكم في التبول والتبرز.",
      },
      neuron: {
        titleAr: "العصبون (الخلية العصبية)",
        titleEn: "Neuron",
        iconName: "molecule",
        tag: "وحدة الإشارة",
        body: [
          "خلية متخصصة: التشعبات (Dendrites) تستقبل الإشارات، والجسم الخلوي يحتوي النواة ويجمع المعلومات، والمحور (Axon) ينقل جهد الفعل لمسافات طويلة نحو النهايات العصبية.",
          "غشاء المحور في حالة الراحة يكون مستقطبًا (داخله سالب بالنسبة للخارج). عند منبه كافٍ تفتح قنوات Na⁺ فتحدث إزالة استقطاب وزوال، ثم يعيد Na⁺/K⁺-ATPase والK⁺ استعادة الاستقطاب. الغشاء الميليني يعزل المحور وتقفز الإشارة بين العقد (Conduction saltatory) فتزداد السرعة.",
        ],
        tip: "بعض الأدوية تؤثر في قنوات الصوديوم أو في النواقل الكيميائية؛ لذلك يجب عدم استخدام أدوية الصرع أو المسكنات المركزية دون وصفة طبية.",
      },
      "peripheral-nerves": {
        titleAr: "الأعصاب الطرفية",
        titleEn: "Peripheral Nerves",
        iconName: "pulse",
        tag: "جسدي وذاتي",
        body: [
          "أعصاب تنقل الإحساس من المستقبلات إلى الجهاز العصبي المركزي (حسية)، وأوامر الحركة من المركزي إلى العضلات والغدد (حركية).",
          "أما الجهاز العصبي الذاتي فينظّم الأعضاء الداخلية دون وعي في قسمين: السمبثاوي «استعد للطوارئ» (يرفع معدل القلب ويهيئ الجسم للجهد) والباراسمبثاوي «استرح وهضم» (يهدئ القلب وينشط الهضم).",
        ],
        tip: "في المشبك العصبي العضلي يُفرز الأسيتيل كولين الذي يرتبط بمستقبلات العضلة فيثير الانقباض؛ بعض السموم والأدوية تعطل هذه اللحظة الحاسمة.",
      },
    },
    steps: [
      "منبه كافٍ يفتح قنوات Na⁺ في الغشاء ← إزالة استقطاب ← انطلاق جهد فعل (كل شيء أو لا شيء).",
      "ينتقل جهد الفعل على طول المحور، ويقفز بين عقد الغشاء الميليني فيكون أسرع.",
      "عند النهاية العصبية يفتح دخول الكالسيوم وتحصل الحويصلات على إفراز الناقل العصبي في الشق المشبكي.",
      "يرتبط الناقل بمستقبلات الخلية التالية فتُثار أو تُثبَّط؛ ومعالجتها في الدماغ تنتج إحساسًا أو حركة إرادية، وقد تحدث الاستجابة الانعكاسية أسرع عبر الحبل الشوكي.",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* View                                                                */
/* ------------------------------------------------------------------ */

export async function bodyLabView(ctx) {
  ctx.setTitle("مستكشف أجهزة الجسم");
  const systemMap = new Map(SYSTEMS.map((s) => [s.id, s]));
  let current = SYSTEMS[0];
  let currentPart = current.first;
  let modelMode = false;
  let modelRenderer = null;
  let modelAnimation = null;

  const infoHost = h("div", { "aria-live": "polite" });
  const stepsHost = h("div");
  const pillsHost = h("div", { class: "part-pills", role: "group", "aria-label": "أجزاء الجهاز المختار" });
  const canvas = h("div", { class: "lab-canvas" });
  const hintHost = h("span", { class: "small muted" });
  const stageTitle = h("h2");
  const stageTitleEn = h("span", { class: "en small muted", dir: "ltr" });
  const visualLabel = h("div", { class: "licensed-biology-label", "aria-live": "polite" });
  const modelToggle = h(
    "button",
    {
      class: "btn btn-ghost btn-sm",
      type: "button",
      "aria-pressed": "false",
      onClick: toggleModel,
    },
    icon("layers"),
    "عرض ثلاثي الأبعاد",
  );

  const segButtons = {};
  const seg = h(
    "div",
    { class: "seg", role: "group", "aria-label": "اختر جهازًا", style: { "margin-bottom": "0.9rem" } },
    SYSTEMS.map((system) => {
      const btn = h(
        "button",
        {
          class: "seg-btn",
          type: "button",
          "aria-pressed": "false",
          onClick: () => switchSystem(system.id),
        },
        icon(system.iconName),
        system.titleAr,
      );
      segButtons[system.id] = btn;
      return btn;
    }),
  );

  function partInfo(part) {
    return h(
      "article",
      { class: "lab-info-card", "aria-labelledby": "body-info-title" },
      h(
        "div",
        { class: "lab-info-head" },
        h("span", { class: "lab-info-icon", style: { "--tone": current.color, "--tone-soft": current.soft } }, icon(part.iconName)),
        h(
          "div",
          { class: "grow" },
          h("h2", { class: "lab-info-title", id: "body-info-title" }, part.titleAr),
          h("div", { class: "lab-info-en en", dir: "ltr" }, part.titleEn),
        ),
      ),
      h(
        "div",
        { class: "lab-info-badges" },
        subjectBadge(current),
        h("span", { class: "pill pill-gold tiny" }, icon("target"), part.tag),
      ),
      h("div", { class: "lab-info-body" }, part.body.map((p) => h("p", { style: { "margin-bottom": "0.55rem" } }, p))),
      h("div", { class: "lab-info-tip" }, icon("lightbulb"), h("span", null, part.tip)),
    );
  }

  function renderInfo() {
    const part = current.parts[currentPart];
    infoHost.replaceChildren(partInfo(part));
  }

  function renderSteps() {
    stepsHost.replaceChildren(
      h(
        "section",
        { class: "lab-mini-card" },
        h("h3", null, icon("pulse"), `المسار الوظيفي: ${current.titleAr}`),
        h(
          "ol",
          { class: "system-steps" },
          current.steps.map((step, i) => h("li", null, h("b", null, String(i + 1)), h("span", null, step))),
        ),
      ),
      h(
        "section",
        { class: "lab-mini-card" },
        h("h3", null, icon("book"), "اربط المختبر بالدرس"),
        h("p", null, `هذا المخطط يلخّص أهم ما ستقرؤه في ${current.lesson.label}؛ اقرأ الشرح ثم عُد إلى الرسم لتثبيت الصورة في ذهنك.`),
        h(
          "div",
          { class: "row", style: { "margin-top": "0.65rem" } },
          h("a", { class: "btn btn-ghost btn-sm", href: current.lesson.href }, icon("book"), current.lesson.label),
          h("a", { class: "btn btn-ghost btn-sm", href: `/quiz/${encodeURIComponent(current.lesson.href.split("/").pop())}` }, icon("quiz"), "اختبر فهمك"),
        ),
      ),
    );
  }

  function paint() {
    for (const g of canvas.querySelectorAll(".hotspot")) {
      const active = g.dataset.part === currentPart;
      g.classList.toggle("is-active", active);
      g.setAttribute("aria-pressed", active ? "true" : "false");
    }
    for (const btn of pillsHost.querySelectorAll(".part-pill")) {
      const active = btn.dataset.part === currentPart;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    }
    for (const btn of canvas.querySelectorAll(".direct-hotspot")) {
      const active = btn.dataset.directPart === currentPart;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    }
    for (const [id, btn] of Object.entries(segButtons)) btn.setAttribute("aria-pressed", id === current.id ? "true" : "false");
  }

  function selectPart(id, { announce = false } = {}) {
    if (!current.parts[id]) return;
    currentPart = id;
    visualLabel.textContent = current.parts[id].titleAr;
    canvas.dataset.selectedPart = id;
    paint();
    renderInfo();
    if (announce) toast(`اخترت: ${current.parts[id].titleAr}`, "info", 2000);
  }

  function renderSystem() {
    stageTitle.replaceChildren(icon(current.iconName), current.titleAr);
    stageTitleEn.textContent = current.titleEn;
    const part = current.parts[currentPart];
    const canRender3d = current.id === "circulatory" || current.id === "nervous";
    modelToggle.hidden = !canRender3d;
    visualLabel.textContent = part?.titleAr ?? "";
    canvas.dataset.selectedPart = currentPart;
    canvas.replaceChildren(
      h(
        "div",
        { class: "licensed-biology-stage" },
        visualLabel,
        h(
          "div",
          { class: "licensed-biology-image-wrap", style: { width: "100%", position: "relative" } },
          h("div", { style: { width: "100%" }, html: current.svg }),
          h(
            "div",
            { class: "direct-hotspots", "aria-label": "أجزاء قابلة للنقر في الرسم" },
            ...Object.entries(current.hotspots ?? {}).map(([id, box]) =>
              h(
                "button",
                {
                  class: `direct-hotspot${id === currentPart ? " is-active" : ""}`,
                  type: "button",
                  "data-direct-part": id,
                  "aria-label": current.parts[id]?.titleAr ?? id,
                  title: current.parts[id]?.titleAr ?? id,
                  style: {
                    left: box.left,
                    top: box.top,
                    width: box.width,
                    height: box.height,
                  },
                  onClick: () => selectPart(id, { announce: true }),
                },
                h("span", { class: "sr-only" }, current.parts[id]?.titleAr ?? id),
              ),
            ),
          ),
        ),
      ),
    );
    hintHost.textContent = `${current.hint} ${current.credit ?? ""}`;
    pillsHost.replaceChildren(
      ...Object.entries(current.parts).map(([id, part]) =>
        h(
          "button",
          {
            class: "part-pill",
            type: "button",
            "data-part": id,
            "aria-pressed": "false",
            onClick: () => selectPart(id),
          },
          icon(part.iconName),
          part.titleAr,
        ),
      ),
    );
    paint();
    renderInfo();
    renderSteps();
  }

  function stopModel() {
    if (modelAnimation) cancelAnimationFrame(modelAnimation);
    modelAnimation = null;
    if (modelRenderer) {
      modelRenderer.dispose();
      modelRenderer = null;
    }
  }

  async function renderModel() {
    stopModel();
    if (!current.model) return;

    const host = h("div", { class: "three-host" });
    const status = h("div", { class: "three-status", role: "status", "aria-live": "polite" }, "جارٍ تحميل النموذج ثلاثي الأبعاد…");
    const fallback = h("img", {
      class: "licensed-biology-image",
      src: current.svg.match(/src="([^"]+)"/)?.[1] ?? "",
      alt: `رسم بديل للجهاز: ${current.titleAr}`,
      loading: "eager",
    });
    host.append(status, fallback);
    canvas.replaceChildren(host);

    let THREE;
    let GLTFLoader;
    let OrbitControls;
    try {
      [THREE, { GLTFLoader }, { OrbitControls }] = await Promise.all([
        import("/vendor/three/three.module.js"),
        import("/vendor/three/GLTFLoader.js"),
        import("/vendor/three/OrbitControls.js"),
      ]);
    } catch {
      status.textContent = "تعذّر تحميل المكتبة ثلاثية الأبعاد. يظهر الرسم البديل المعتمد.";
      host.replaceChildren(status, fallback);
      return;
    }

    let width = Math.max(320, host.clientWidth || 640);
    let height = Math.min(520, Math.max(360, width * 0.66));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf7f2e8);
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.01, 1000);
    camera.position.set(0, 0, 160);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    modelRenderer = renderer;
    host.replaceChildren(renderer.domElement, status);
    renderer.domElement.setAttribute("aria-label", `نموذج ثلاثي الأبعاد تفاعلي للجهاز: ${current.titleAr}`);
    renderer.domElement.setAttribute("role", "img");

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 70;
    controls.maxDistance = 300;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x6b5a45, 2));
    const key = new THREE.DirectionalLight(0xffffff, 2);
    key.position.set(100, 120, 160);
    scene.add(key);

    const loader = new GLTFLoader();
    loader.load(
      current.model,
      (gltf) => {
        const model = gltf.scene;
        const modelColors = {
          "/assets/biology/3d/heart.glb": 0xb84f46,
          "/assets/biology/3d/right-lung.glb": 0xd58a96,
          "/assets/biology/3d/stomach.glb": 0xc98a73,
          "/assets/biology/3d/urinary-system.glb": 0x9a78b5,
          "/assets/biology/3d/nervous-system.glb": 0x6f91b8,
        };
        const color = modelColors[current.model] ?? 0x7a8f88;
        model.traverse((child) => {
          if (!child.isMesh) return;
          child.material = new THREE.MeshStandardMaterial({
            color,
            roughness: 0.72,
            metalness: 0.03,
          });
        });
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        model.position.sub(center);
        const maxDimension = Math.max(size.x, size.y, size.z) || 1;
        model.scale.setScalar(110 / maxDimension);
        scene.add(model);
        status.textContent = "النموذج جاهز — اسحب للدوران واستخدم عجلة الفأرة للتكبير.";
        status.classList.add("is-ready");
      },
      undefined,
      () => {
        status.textContent = "تعذّر تحميل النموذج ثلاثي الأبعاد. يظهر الرسم البديل المعتمد بدلًا منه.";
        host.append(fallback);
      },
    );

    function animate() {
      controls.update();
      renderer.render(scene, camera);
      modelAnimation = requestAnimationFrame(animate);
    }
    animate();
  }

  function switchSystem(id) {
    if (!systemMap.has(id) || id === current.id) return;
    modelMode = false;
    stopModel();
    current = systemMap.get(id);
    currentPart = current.first;
    modelToggle.setAttribute("aria-pressed", "false");
    modelToggle.classList.remove("btn-accent");
    modelToggle.replaceChildren(icon("layers"), "عرض ثلاثي الأبعاد");
    renderSystem();
  }

  function toggleModel() {
    modelMode = !modelMode;
    modelToggle.setAttribute("aria-pressed", modelMode ? "true" : "false");
    modelToggle.classList.toggle("btn-accent", modelMode);
    modelToggle.replaceChildren(icon(modelMode ? "eye" : "layers"), modelMode ? "العودة للرسم" : "عرض ثلاثي الأبعاد");
    if (modelMode) renderModel();
    else {
      stopModel();
      renderSystem();
    }
  }

  function onActivate(target) {
    const g = target.closest?.(".hotspot");
    if (!g) return;
    selectPart(g.dataset.part);
  }
  canvas.addEventListener("click", (event) => onActivate(event.target));
  canvas.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const g = event.target.closest?.(".hotspot");
    if (!g) return;
    event.preventDefault();
    selectPart(g.dataset.part, { announce: true });
  });

  renderSystem();

  const stageCard = h(
    "section",
    { class: "card lab-stage-card", "aria-label": "لوحة مستكشف الأجهزة" },
    seg,
    h("div", { class: "lab-stage-head" }, stageTitle, stageTitleEn, modelToggle),
    canvas,
    pillsHost,
    h("div", { class: "lab-tip-strip", style: { "margin-top": "0.8rem" } }, icon("info"), hintHost),
  );

  return h(
    "div",
    { class: "container page" },
    crumbs([
      { label: "الرئيسية", href: "/" },
      { label: "المختبرات التفاعلية", href: "/labs" },
      { label: "مستكشف أجهزة الجسم" },
    ]),
    pageHead({
      eyebrow: "مستكشف أجهزة الجسم",
      title: "خمسة أجهزة… رحلة واحدة داخل جسمك",
      text: "اختر جهازًا، ثم اضغط على أي عضو ملوّن في الرسم لتقرأ وظيفته وتلميحًا يربطه بالحياة. تحت كل رسم تجد المسار الوظيفي مختصرًا في خطوات مرقمة، وروابط للدروس والاختبارات المرتبطة.",
      actions: [
        h("a", { class: "btn btn-ghost", href: "/labs" }, icon("arrowRight"), "كل المختبرات"),
        h("a", { class: "btn btn-primary", href: "/curriculum" }, icon("book"), "تصفّح الدروس"),
      ],
    }),
    h("div", { class: "lab-shell" }, stageCard, h("div", { class: "lab-side" }, infoHost, stepsHost)),
  );
}
