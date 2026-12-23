import { h, icon, pageHead, toast } from "../ui.js";
import { crumbs } from "../views/shared.js";

/* ------------------------------------------------------------------ */
/* Structure knowledge cards                                           */
/* ------------------------------------------------------------------ */

const STRUCTURES = {
  membrane: {
    titleAr: "الغشاء البلازمي",
    titleEn: "Plasma Membrane",
    color: "#c26845",
    soft: "#fbe6da",
    iconName: "layers",
    tags: ["حيوانية ونباتية", "نفاذية انتقائية"],
    body: [
      "طبقتان من الدهون الفوسفاتية تصطف فيهما الرؤوس المحبة للماء نحو الخارج والداخل، وتتجه الأذيال الكارهة للماء إلى الداخل. تسبح في الطبقة بروتينات تعمل كقنوات وناقلات ومستقبلات.",
      "الغشاء نفّاذ انتقائيًا: تعبره الغازات الصغيرة بسهولة، بينما تحتاج الأيونات والجزيئات القطبية إلى بروتينات ناقلة. وهو الذي يفصل محتويات الخلية عن الوسط المحيط.",
    ],
    tip: "الغشاء ليس جدارًا صامتًا؛ إنه حدود ذكية تتحكم فيما يدخل الخلية وما يخرج منها. تخيّل الدهون الفوسفاتية صفّين من أشخاص متقابلين بأيدٍ متشابكة.",
  },
  nucleus: {
    titleAr: "النواة",
    titleEn: "Nucleus",
    color: "#6b4fa1",
    soft: "#ece5f8",
    iconName: "dna",
    tags: ["حيوانية ونباتية", "مركز التحكم"],
    body: [
      "عضية محاطة بغشاء نووي مزدوج به ثقوب نووية (Nuclear pores) تنظم مرور RNA والبروتينات بين النواة والسيتوبلازم. بداخلها الكروماتين (DNA مرتبط ببروتينات هيستون) والنوية (Nucleolus) التي تُجمَّع فيها وحدات الريبوسوم.",
      "النواة تحفظ المادة الوراثية وتنظّم النسخ: تُنسخ معلومات الجين إلى RNA رسول يخرج إلى السيتوبلازم ليُترجم إلى بروتين.",
    ],
    tip: "النواة تشبه مكتبة الخلية: تحفظ «كتب» التعليمات الوراثية، وتُرسل نسخًا من الصفحات المطلوبة (RNA) إلى ورش العمل في الخارج.",
  },
  "rough-er": {
    titleAr: "الشبكة الإندوبلازمية الخشنة",
    titleEn: "Rough Endoplasmic Reticulum",
    color: "#5f77a6",
    soft: "#e4eaf5",
    iconName: "layers",
    tags: ["حيوانية ونباتية", "متصلة بالغشاء النووي"],
    body: [
      "شبكة من الأكياس المسطحة والأنابيب الملتصقة بجوار النواة، تغطي سطحها ريبوسومات (لذلك سُمّيت «خشنة»). تدخل البروتينات المصنّعة في الريبوسومات إلى تجويفها لتُطوى وتُعدَّل أوليًا، ثم تُنقل بحويصلات إلى جهاز جولجي.",
      "هي غنية بشكل خاص في الخلايا التي تفرز بروتينات مثل الخلايا البلازمية المنتجة للأجسام المضادة.",
    ],
    tip: "لو تتبعت طريق بروتين يُفرز خارج الخلية: ريبوسوم ← شبكة إندوبلازمية خشنة ← جهاز جولجي ← حويصلة إفرازية ← الغشاء البلازمي.",
  },
  "smooth-er": {
    titleAr: "الشبكة الإندوبلازمية الملساء",
    titleEn: "Smooth Endoplasmic Reticulum",
    color: "#c08f2c",
    soft: "#fbf0d5",
    iconName: "molecule",
    tags: ["خاصة بالخلية الحيوانية في هذا النموذج", "تصنيع الليبيدات"],
    body: [
      "أنابيب متصلة بلا ريبوسومات على سطحها. تصنع الليبيدات (ومنها الدهون الفوسفاتية والستيرويدات) وتشارك في أيض الكربوهيدرات وتخزين الكالسيوم في الخلية العضلية.",
      "في خلايا الكبد تختص بإزالة سمية بعض المواد الدوائية والكحول (Detoxification)، لذلك يزداد حجمها عند الاستخدام المتكرر لبعض الأدوية.",
    ],
    tip: "الفرق العملي بين النوعين: «خشنة» عليها ريبوسومات فتنتج بروتينات، و«ملساء» بلا ريبوسومات فتنتج ليبيدات وتزيل السموم.",
  },
  mitochondria: {
    titleAr: "الميتوكوندريا",
    titleEn: "Mitochondria",
    color: "#b95a2e",
    soft: "#fbe3d2",
    iconName: "pulse",
    tags: ["حيوانية ونباتية", "مركز إنتاج الطاقة"],
    body: [
      "عضية محاطة بغشائين: غشاء خارجي أملس وغشاء داخلي ينتوي نحو الداخل مكوّنًا أعرافًا (Cristae) تزيد مساحة سطحه. يوجد داخل الغشاء الداخلي الحشوة (Matrix) وفيها إنزيمات دورة كريبس، بينما تحمل الأعراف سلسلة نقل الإلكترونات.",
      "تستهلك الأكسجين وتُكسد الجلوكوز ومشتقاته لإنتاج معظم ATP في الخلية عبر التنفس الهوائي. تمتلك DNA دائريًا وريبوسومات خاصة بها، وتُرجّح فرضية التعايش الداخلي (Endosymbiotic theory) أنها نشأت من بكتيريا هوائية قديمة عاشت داخل خلية أكبر.",
    ],
    tip: "الميتوكوندريا ليست «مصنع طاقة» يخلق الطاقة من العدم؛ إنها تحوّل الطاقة المخزّنة في الروابط الكيميائية للغذاء إلى ATP بصورة يمكن للخلية استخدامها. وهي توجد في الخلايا النباتية والحيوانية معًا.",
  },
  golgi: {
    titleAr: "جهاز جولجي",
    titleEn: "Golgi Apparatus",
    color: "#b8577a",
    soft: "#f9e4ec",
    iconName: "send",
    tags: ["حيوانية ونباتية", "مركز التعديل والفرز"],
    body: [
      "أكياس مسطحة متراصة (Cisternae) لها وجه يستقبل الحويصلات القادمة من الشبكة الإندوبلازمية ووجه آخر يُخرج منها حويصلات. يُعدّل البروتينات والليبيدات (مثل إضافة سلاسل كربوهيدراتية) ثم يفرزها إلى حويصلات موجّهة إلى الليسوسومات أو الغشاء البلازمي أو خارج الخلية.",
      "في الخلايا النباتية يشارك أيضًا في بناء مواد الجدار الخلوي.",
    ],
    tip: "إن كانت الشبكة الإندوبلازمية هي المصنع، فجهاز جولجي هو قسم «التغليف والشحن»: يعيد تغليف المنتج ويكتب عليه عنوان وجهته.",
  },
  lysosome: {
    titleAr: "الجسيم الحالّ (الليسوسوم)",
    titleEn: "Lysosome",
    color: "#a57916",
    soft: "#fbf0d2",
    iconName: "flask",
    tags: ["خاصة بالخلية الحيوانية في هذا النموذج", "هضم داخل خلوي"],
    body: [
      "حويصلة محاطة بغشاء تحتوي إنزيمات هاضمة (هيدرولازية) تعمل في وسط حمضي. تهضم الجزيئات الكبيرة التي دخلت الخلية بالبلعمة أو الالتقام، وتتخلص من العضيات التالفة (Autophagy).",
      "الغشاء الليسوسومي يحمي الخلية من إنزيماتها؛ ولو تمزّق لسبب تلفًا في السيتوبلازم. في الخلايا النباتية تقوم الفجوة العصارية بمعظم الوظائف التحليلية المشابهة.",
    ],
    tip: "الإنزيمات الهاضمة في الليسوسوم تعمل بأفضل صورة في وسط حمضي (pH نحو 4.5–5)، لذلك لا خطر منها في السيتوبلازم المتعادل تقريبًا.",
  },
  ribosomes: {
    titleAr: "الريبوسومات",
    titleEn: "Ribosomes",
    color: "#41567c",
    soft: "#e3e8f2",
    iconName: "sparkles",
    tags: ["حيوانية ونباتية", "تصنيع البروتين"],
    body: [
      "تراكيب صغيرة غير محاطة بغشاء، تتكون من RNA ريبوسومي وبروتينات. توجد حرة في السيتوبلازم (تصنع بروتينات تعمل داخل الخلية) أو ملتصقة على الشبكة الإندوبلازمية الخشنة (تصنع بروتينات تُفرز أو تُدمج في الأغشية).",
      "الريبوسوم هو موقع الترجمة: يقرأ شفرة mRNA ويجمع الأحماض الأمينية في سلسلة ببتيدية وفق شفرة كل كودون.",
    ],
    tip: "الريبوسومات ليست «عضيات محاطة بغشاء»؛ لهذا توجد في الخلايا بدائية النواة أيضًا، بينما تنفرد حقيقيات النواة بنواة وشبكة إندوبلازمية وجولجي.",
  },
  centrosome: {
    titleAr: "الجسم المركزي",
    titleEn: "Centrosome",
    color: "#2f8279",
    soft: "#dff2ed",
    iconName: "compass",
    tags: ["خاصة بالخلية الحيوانية", "تنظيم الأنابيب الدقيقة"],
    body: [
      "منطقة قريبة من النواة تحتوي زوجًا من المريكزات (Centrioles) المتعامدة، ومنها تنشأ الأنابيب الدقيقة ويتنظم هيكل الخلية ومغزل الانقسام (Spindle) الذي يفصل الكروموسومات في الميتوز.",
      "تفتقر معظم النباتات الراقية والخلايا الفطرية إلى الجسم المركزي، وتنظّم أنابيبها الدقيقة بطريقة بديلة.",
    ],
    tip: "في الخلية الحيوانية المنقسمة، يهاجر زوجا الجسم المركزي إلى قطبين متقابلين لتشكيل المغزل الذي يسحب الكروموسومات.",
  },
  "cell-wall": {
    titleAr: "الجدار الخلوي",
    titleEn: "Cell Wall",
    color: "#67853f",
    soft: "#e7f0da",
    iconName: "shield",
    tags: ["خاصة بالخلية النباتية", "سليلوز"],
    body: [
      "طبقة خارجية سميكة من السليلوز (Cellulose) تُفرزها الخلية النباتية خارج الغشاء البلازمي، وقد تترسب فيها مواد أخرى مثل اللجنين في الخشب.",
      "يمنح الخلية شكلًا ثابتًا ويحميها من التمزق عند دخول الماء بالتناضح، ويعطي النبات دعامة. يبقى منفذًا للماء والغازات، وتخترقه قنوات تسمى البلازموديسماتا (Plasmodesmata) تربط سيتوبلازم الخلايا المجاورة.",
    ],
    tip: "الجدار الخلوي ليس غشاءً انتقائيًا؛ النفاذية الانتقائية وظيفة الغشاء البلازمي الملاصق له من الداخل.",
  },
  chloroplast: {
    titleAr: "البلاستيدات الخضراء",
    titleEn: "Chloroplast",
    color: "#3f7f36",
    soft: "#e2f1dc",
    iconName: "flask",
    tags: ["خاصة بالخلية النباتية", "بناء ضوئي"],
    body: [
      "عضية ذات غشاء مزدوج تحتوي صبغة الكلوروفيل وأغشية داخلية متراصة في أكوام تسمى الجرانا (Grana). فيها تحدث تفاعلات الضوء: تحويل الطاقة الضوئية إلى طاقة كيميائية في ATP وNADPH.",
      "ثم تستخدم هذه الطاقة في دورة كالفن لتثبيت ثاني أكسيد الكربون وتحويله إلى سكريات. توجد في الخلايا النباتية الخضراء وبعض الطحالب.",
    ],
    tip: "قد تظن أن النبات «يتنفس عكس الحيوان»؛ الحقيقة أن النبات الأخضر يقوم بالبناء الضوئي نهارًا، وتوجد الميتوكوندريا في خلاياه أيضًا لأنه يتنفس خلويًا طوال الوقت.",
  },
  vacuole: {
    titleAr: "الفجوة العصارية المركزية",
    titleEn: "Central Vacuole",
    color: "#3c82b8",
    soft: "#e0edf8",
    iconName: "globe",
    tags: ["خاصة بالخلية النباتية", "تخزين وضغط الانتفاخ"],
    body: [
      "فجوة كبيرة يحيط بها غشاء يسمى الغشاء الفجوي (Tonoplast). تحتوي عصارة خلوية مائية فيها أملاح وسكريات وأصبغة، وتشغل حيزًا كبيرًا من حجم الخلية النباتية الناضجة.",
      "تخزن الماء والمغذيات وتضغط على الجدار الخلوي مما يعطي الخلية صلابة (Turgor pressure) فيبقى النبات قائمًا. عند فقد الماء تنكمش الفجوة ويذبل النبات.",
    ],
    tip: "في الخلية الحيوانية توجد فجوات صغيرة مؤقتة غالبًا، لكن الضغط الأسموزي فيها يوازنه الوسط المحيط؛ لذلك قد تنفجر لو وُضعت في ماء مقطر.",
  },
};

/* ------------------------------------------------------------------ */
/* Trusted, hand-authored SVG diagrams (no external assets)            */
/* ------------------------------------------------------------------ */

const ANIMAL_SVG = `
<svg class="diagram cell-svg" data-cell="animal" viewBox="0 0 620 440" role="group" aria-label="رسم تخطيطي لخلية حيوانية: اضغط على أي عضية لمعرفتها">
  <defs>
    <radialGradient id="cell-animal-cyto" cx="45%" cy="40%" r="72%">
      <stop offset="0" stop-color="#fff8f2"/>
      <stop offset="1" stop-color="#f8e2d4"/>
    </radialGradient>
    <linearGradient id="cell-animal-nuc" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#cdbdea"/>
      <stop offset="1" stop-color="#a68cd5"/>
    </linearGradient>
  </defs>

  <g class="organelle" data-organelle="membrane" role="button" tabindex="0" aria-label="الغشاء البلازمي">
    <path class="org-part" d="M92 222C88 142 150 82 238 66C320 42 428 58 498 112C552 158 560 242 522 306C480 372 392 394 302 388C206 396 120 360 96 292C88 268 90 244 92 222Z" fill="url(#cell-animal-cyto)" stroke="#c26845" stroke-width="5"/>
    <path class="org-outline" d="M92 222C88 142 150 82 238 66C320 42 428 58 498 112C552 158 560 242 522 306C480 372 392 394 302 388C206 396 120 360 96 292C88 268 90 244 92 222Z" fill="none" stroke="transparent" stroke-width="3"/>
    <g fill="#e5b49a" opacity=".55">
      <circle cx="112" cy="258" r="2.6"/><circle cx="136" cy="322" r="2.2"/><circle cx="296" cy="382" r="2.4"/>
      <circle cx="418" cy="360" r="2.6"/><circle cx="508" cy="256" r="2.2"/><circle cx="470" cy="112" r="2.4"/>
      <circle cx="300" cy="74" r="2.2"/><circle cx="182" cy="92" r="2.4"/>
    </g>
  </g>

  <g class="organelle" data-organelle="ribosomes" role="button" tabindex="0" aria-label="الريبوسومات">
    <g fill="#41567c">
      <circle cx="250" cy="86" r="3.6"/><circle cx="234" cy="106" r="3.6"/><circle cx="268" cy="94" r="3.6"/>
      <circle cx="252" cy="356" r="3.6"/><circle cx="234" cy="342" r="3.6"/><circle cx="384" cy="360" r="3.6"/>
      <circle cx="398" cy="344" r="3.6"/><circle cx="488" cy="128" r="3.6"/><circle cx="498" cy="146" r="3.6"/>
      <circle cx="150" cy="178" r="3.6"/><circle cx="356" cy="380" r="3.6"/><circle cx="442" cy="118" r="3.6"/>
    </g>
    <g fill="transparent">
      <circle cx="250" cy="86" r="9"/><circle cx="234" cy="106" r="9"/><circle cx="268" cy="94" r="9"/>
      <circle cx="252" cy="356" r="9"/><circle cx="234" cy="342" r="9"/><circle cx="384" cy="360" r="9"/>
      <circle cx="398" cy="344" r="9"/><circle cx="488" cy="128" r="9"/><circle cx="498" cy="146" r="9"/>
      <circle cx="150" cy="178" r="9"/><circle cx="356" cy="380" r="9"/><circle cx="442" cy="118" r="9"/>
    </g>
    <g class="org-outline" fill="none" stroke="transparent" stroke-width="14" stroke-linecap="round">
      <path d="M250 86L268 94M252 356L234 342M384 360L398 344M488 128L498 146"/>
    </g>
  </g>

  <g class="organelle" data-organelle="centrosome" role="button" tabindex="0" aria-label="الجسم المركزي">
    <circle cx="130" cy="148" r="17" fill="#dff2ed" stroke="#2f8279" stroke-width="2" stroke-dasharray="3 4" class="org-part"/>
    <g class="org-part" fill="#79b7ae" stroke="#2f756d" stroke-width="2">
      <rect x="117" y="143" width="26" height="9" rx="3" transform="rotate(-25 130 148)"/>
      <rect x="125.5" y="134.5" width="9" height="26" rx="3" transform="rotate(-25 130 148)"/>
    </g>
    <circle class="org-outline" cx="130" cy="148" r="17" fill="none" stroke="transparent" stroke-width="3"/>
  </g>

  <g class="organelle" data-organelle="smooth-er" role="button" tabindex="0" aria-label="الشبكة الإندوبلازمية الملساء">
    <g class="org-part" fill="none" stroke="#d9a441" stroke-width="7" stroke-linecap="round">
      <path d="M112 236C128 208 160 208 164 232C168 256 132 262 122 284C114 302 140 314 160 304"/>
      <path d="M170 290C186 280 200 286 204 300"/>
      <path d="M118 196C130 184 146 186 154 198"/>
    </g>
    <g class="org-outline" fill="none" stroke="transparent" stroke-width="15" stroke-linecap="round">
      <path d="M112 236C128 208 160 208 164 232C168 256 132 262 122 284C114 302 140 314 160 304"/>
      <path d="M170 290C186 280 200 286 204 300"/>
      <path d="M118 196C130 184 146 186 154 198"/>
    </g>
  </g>

  <g class="organelle" data-organelle="rough-er" role="button" tabindex="0" aria-label="الشبكة الإندوبلازمية الخشنة">
    <g class="org-part" fill="none" stroke="#8d9fc4" stroke-width="8" stroke-linecap="round">
      <path d="M352 150C396 160 412 196 388 228C368 254 374 286 404 302"/>
      <path d="M378 132C436 148 452 200 420 240C402 262 408 286 432 306"/>
      <path d="M236 296C280 322 336 324 372 302"/>
    </g>
    <g fill="#41567c">
      <circle cx="362" cy="148" r="3.6"/><circle cx="378" cy="168" r="3.6"/><circle cx="392" cy="196" r="3.6"/>
      <circle cx="384" cy="226" r="3.6"/><circle cx="384" cy="262" r="3.6"/><circle cx="404" cy="290" r="3.6"/>
      <circle cx="392" cy="134" r="3.6"/><circle cx="420" cy="152" r="3.6"/><circle cx="438" cy="180" r="3.6"/>
      <circle cx="430" cy="214" r="3.6"/><circle cx="414" cy="244" r="3.6"/><circle cx="420" cy="280" r="3.6"/>
      <circle cx="250" cy="302" r="3.6"/><circle cx="286" cy="316" r="3.6"/><circle cx="324" cy="318" r="3.6"/>
      <circle cx="356" cy="308" r="3.6"/>
    </g>
    <g class="org-outline" fill="none" stroke="transparent" stroke-width="17" stroke-linecap="round">
      <path d="M352 150C396 160 412 196 388 228C368 254 374 286 404 302"/>
      <path d="M378 132C436 148 452 200 420 240C402 262 408 286 432 306"/>
      <path d="M236 296C280 322 336 324 372 302"/>
    </g>
  </g>

  <g class="organelle" data-organelle="nucleus" role="button" tabindex="0" aria-label="النواة">
    <ellipse class="org-part" cx="245" cy="205" rx="82" ry="72" fill="url(#cell-animal-nuc)" stroke="#6b4fa1" stroke-width="3.4"/>
    <ellipse cx="245" cy="205" rx="73" ry="63" fill="none" stroke="#8a72bd" stroke-width="1.8" stroke-dasharray="5 6" opacity=".8"/>
    <circle cx="232" cy="196" r="23" fill="#5b3f95"/>
    <circle cx="225" cy="189" r="6.5" fill="#7c63b5" opacity=".8"/>
    <path d="M282 158C296 176 298 198 284 216M292 230C278 250 258 260 238 256M202 248C186 238 174 222 174 204" fill="none" stroke="#6b4fa1" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>
    <g fill="#5b3f95" opacity=".45">
      <circle cx="208" cy="166" r="3.4"/><circle cx="280" cy="176" r="3"/><circle cx="286" cy="244" r="3.6"/><circle cx="210" cy="236" r="2.8"/>
    </g>
    <ellipse class="org-outline" cx="245" cy="205" rx="82" ry="72" fill="none" stroke="transparent" stroke-width="3"/>
  </g>

  <g class="organelle" data-organelle="mitochondria" role="button" tabindex="0" aria-label="الميتوكوندريا">
    <g transform="translate(185 118) rotate(-20)">
      <ellipse class="org-part" rx="33" ry="16" fill="#f5b790" stroke="#b95a2e" stroke-width="3"/>
      <path d="M-23-4C-15-14-6 12 2 0S14-12 23-2" fill="none" stroke="#b95a2e" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse class="org-outline" rx="33" ry="16" fill="none" stroke="transparent" stroke-width="3"/>
    </g>
    <g transform="translate(492 180) rotate(34)">
      <ellipse class="org-part" rx="33" ry="16" fill="#f5b790" stroke="#b95a2e" stroke-width="3"/>
      <path d="M-23-4C-15-14-6 12 2 0S14-12 23-2" fill="none" stroke="#b95a2e" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse class="org-outline" rx="33" ry="16" fill="none" stroke="transparent" stroke-width="3"/>
    </g>
    <g transform="translate(322 355) rotate(-6)">
      <ellipse class="org-part" rx="33" ry="16" fill="#f5b790" stroke="#b95a2e" stroke-width="3"/>
      <path d="M-23-4C-15-14-6 12 2 0S14-12 23-2" fill="none" stroke="#b95a2e" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse class="org-outline" rx="33" ry="16" fill="none" stroke="transparent" stroke-width="3"/>
    </g>
    <g transform="translate(300 100) rotate(6)">
      <ellipse class="org-part" rx="27" ry="13" fill="#f5b790" stroke="#b95a2e" stroke-width="3"/>
      <path d="M-19-3C-12-11-5 9 2 0S12-9 19-1" fill="none" stroke="#b95a2e" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse class="org-outline" rx="27" ry="13" fill="none" stroke="transparent" stroke-width="3"/>
    </g>
  </g>

  <g class="organelle" data-organelle="golgi" role="button" tabindex="0" aria-label="جهاز جولجي">
    <g class="org-part" fill="none" stroke="#c56a8a" stroke-width="8" stroke-linecap="round">
      <path d="M400 270Q446 248 492 274"/>
      <path d="M406 286Q446 266 486 288"/>
      <path d="M414 302Q446 286 476 302"/>
    </g>
    <g fill="#e7a6bd" stroke="#c56a8a" stroke-width="2">
      <circle cx="394" cy="272" r="6"/><circle cx="396" cy="298" r="5"/><circle cx="498" cy="276" r="6"/><circle cx="494" cy="298" r="4.6"/>
    </g>
    <g class="org-outline" fill="none" stroke="transparent" stroke-width="16" stroke-linecap="round">
      <path d="M400 270Q446 248 492 274"/>
      <path d="M406 286Q446 266 486 288"/>
      <path d="M414 302Q446 286 476 302"/>
    </g>
  </g>

  <g class="organelle" data-organelle="lysosome" role="button" tabindex="0" aria-label="الجسيم الحالّ">
    <g class="org-part" fill="#f6d47c" stroke="#a57916" stroke-width="2.6">
      <circle cx="220" cy="98" r="11"/>
      <circle cx="462" cy="352" r="12"/>
    </g>
    <g fill="#a57916" opacity=".65">
      <circle cx="217" cy="96" r="2"/><circle cx="224" cy="101" r="1.8"/>
      <circle cx="458" cy="349" r="2.2"/><circle cx="466" cy="355" r="2"/>
    </g>
    <g class="org-outline" fill="none" stroke="transparent" stroke-width="3">
      <circle cx="220" cy="98" r="11"/><circle cx="462" cy="352" r="12"/>
    </g>
  </g>
</svg>`;

const PLANT_SVG = `
<svg class="diagram cell-svg" data-cell="plant" viewBox="0 0 620 440" role="group" aria-label="رسم تخطيطي لخلية نباتية: اضغط على أي عضية لمعرفتها" hidden>
  <defs>
    <linearGradient id="cell-plant-wall" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e4f0d3"/>
      <stop offset="1" stop-color="#cfe2b5"/>
    </linearGradient>
    <linearGradient id="cell-plant-vac" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#dcf0fb"/>
      <stop offset="1" stop-color="#bcdcf2"/>
    </linearGradient>
    <linearGradient id="cell-plant-nuc" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#cdbdea"/>
      <stop offset="1" stop-color="#a68cd5"/>
    </linearGradient>
  </defs>

  <rect x="62" y="42" width="496" height="358" rx="48" fill="url(#cell-plant-wall)" stroke="#7d9a52" stroke-width="3"/>
  <rect x="69" y="49" width="482" height="344" rx="42" fill="none" stroke="#b3cb94" stroke-width="2" stroke-dasharray="10 7"/>

  <g class="organelle" data-organelle="membrane" role="button" tabindex="0" aria-label="الغشاء البلازمي">
    <rect class="org-part" x="78" y="58" width="464" height="326" rx="38" fill="#f4f9ee" stroke="#86ab66" stroke-width="4"/>
    <rect class="org-outline" x="78" y="58" width="464" height="326" rx="38" fill="none" stroke="transparent" stroke-width="3"/>
    <g fill="#c9dfb2" opacity=".7">
      <circle cx="96" cy="112" r="2.4"/><circle cx="524" cy="164" r="2.2"/><circle cx="470" cy="368" r="2.4"/>
      <circle cx="200" cy="70" r="2.2"/><circle cx="390" cy="374" r="2.2"/>
    </g>
  </g>

  <g class="organelle" data-organelle="vacuole" role="button" tabindex="0" aria-label="الفجوة العصارية المركزية">
    <path class="org-part" d="M196 122C254 92 392 92 448 124C486 150 486 294 450 322C396 354 256 354 198 322C158 294 158 150 196 122Z" fill="url(#cell-plant-vac)" stroke="#4b88ba" stroke-width="4"/>
    <path d="M214 140C262 114 384 114 432 140" fill="none" stroke="#eef8fe" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    <g fill="#7fb2d8" opacity=".6">
      <circle cx="300" cy="220" r="3"/><circle cx="352" cy="266" r="2.6"/><circle cx="256" cy="278" r="2.6"/><circle cx="400" cy="190" r="2.4"/>
    </g>
    <path class="org-outline" d="M196 122C254 92 392 92 448 124C486 150 486 294 450 322C396 354 256 354 198 322C158 294 158 150 196 122Z" fill="none" stroke="transparent" stroke-width="3"/>
  </g>

  <g class="organelle" data-organelle="chloroplast" role="button" tabindex="0" aria-label="البلاستيدات الخضراء">
    <g transform="translate(120 150) rotate(-24)">
      <ellipse class="org-part" rx="27" ry="14" fill="#8fc47c" stroke="#3f7f36" stroke-width="2.8"/>
      <g fill="#2f6b2a"><rect x="-12" y="-6" width="7" height="12" rx="2"/><rect x="-2" y="-7" width="7" height="14" rx="2"/><rect x="8" y="-5" width="6" height="10" rx="2"/></g>
      <ellipse class="org-outline" rx="27" ry="14" fill="none" stroke="transparent" stroke-width="3"/>
    </g>
    <g transform="translate(116 232) rotate(74)">
      <ellipse class="org-part" rx="27" ry="14" fill="#8fc47c" stroke="#3f7f36" stroke-width="2.8"/>
      <g fill="#2f6b2a"><rect x="-12" y="-6" width="7" height="12" rx="2"/><rect x="-2" y="-7" width="7" height="14" rx="2"/><rect x="8" y="-5" width="6" height="10" rx="2"/></g>
      <ellipse class="org-outline" rx="27" ry="14" fill="none" stroke="transparent" stroke-width="3"/>
    </g>
    <g transform="translate(250 78) rotate(4)">
      <ellipse class="org-part" rx="27" ry="14" fill="#8fc47c" stroke="#3f7f36" stroke-width="2.8"/>
      <g fill="#2f6b2a"><rect x="-12" y="-6" width="7" height="12" rx="2"/><rect x="-2" y="-7" width="7" height="14" rx="2"/><rect x="8" y="-5" width="6" height="10" rx="2"/></g>
      <ellipse class="org-outline" rx="27" ry="14" fill="none" stroke="transparent" stroke-width="3"/>
    </g>
    <g transform="translate(420 80) rotate(-8)">
      <ellipse class="org-part" rx="27" ry="14" fill="#8fc47c" stroke="#3f7f36" stroke-width="2.8"/>
      <g fill="#2f6b2a"><rect x="-12" y="-6" width="7" height="12" rx="2"/><rect x="-2" y="-7" width="7" height="14" rx="2"/><rect x="8" y="-5" width="6" height="10" rx="2"/></g>
      <ellipse class="org-outline" rx="27" ry="14" fill="none" stroke="transparent" stroke-width="3"/>
    </g>
    <g transform="translate(512 200) rotate(80)">
      <ellipse class="org-part" rx="26" ry="14" fill="#8fc47c" stroke="#3f7f36" stroke-width="2.8"/>
      <g fill="#2f6b2a"><rect x="-12" y="-6" width="7" height="12" rx="2"/><rect x="-2" y="-7" width="7" height="14" rx="2"/><rect x="8" y="-5" width="6" height="10" rx="2"/></g>
      <ellipse class="org-outline" rx="26" ry="14" fill="none" stroke="transparent" stroke-width="3"/>
    </g>
    <g transform="translate(512 292) rotate(100)">
      <ellipse class="org-part" rx="26" ry="14" fill="#8fc47c" stroke="#3f7f36" stroke-width="2.8"/>
      <g fill="#2f6b2a"><rect x="-12" y="-6" width="7" height="12" rx="2"/><rect x="-2" y="-7" width="7" height="14" rx="2"/><rect x="8" y="-5" width="6" height="10" rx="2"/></g>
      <ellipse class="org-outline" rx="26" ry="14" fill="none" stroke="transparent" stroke-width="3"/>
    </g>
    <g transform="translate(330 368) rotate(-4)">
      <ellipse class="org-part" rx="27" ry="13" fill="#8fc47c" stroke="#3f7f36" stroke-width="2.8"/>
      <g fill="#2f6b2a"><rect x="-12" y="-6" width="7" height="12" rx="2"/><rect x="-2" y="-7" width="7" height="14" rx="2"/><rect x="8" y="-5" width="6" height="10" rx="2"/></g>
      <ellipse class="org-outline" rx="27" ry="13" fill="none" stroke="transparent" stroke-width="3"/>
    </g>
  </g>

  <g class="organelle" data-organelle="mitochondria" role="button" tabindex="0" aria-label="الميتوكوندريا">
    <g transform="translate(170 84) rotate(8)">
      <ellipse class="org-part" rx="25" ry="12" fill="#f5b790" stroke="#b95a2e" stroke-width="2.6"/>
      <path d="M-17-3C-11-10-4 8 2 0S11-8 17-1" fill="none" stroke="#b95a2e" stroke-width="2" stroke-linecap="round"/>
      <ellipse class="org-outline" rx="25" ry="12" fill="none" stroke="transparent" stroke-width="3"/>
    </g>
    <g transform="translate(504 126) rotate(78)">
      <ellipse class="org-part" rx="25" ry="12" fill="#f5b790" stroke="#b95a2e" stroke-width="2.6"/>
      <path d="M-17-3C-11-10-4 8 2 0S11-8 17-1" fill="none" stroke="#b95a2e" stroke-width="2" stroke-linecap="round"/>
      <ellipse class="org-outline" rx="25" ry="12" fill="none" stroke="transparent" stroke-width="3"/>
    </g>
    <g transform="translate(335 80) rotate(-3)">
      <ellipse class="org-part" rx="25" ry="12" fill="#f5b790" stroke="#b95a2e" stroke-width="2.6"/>
      <path d="M-17-3C-11-10-4 8 2 0S11-8 17-1" fill="none" stroke="#b95a2e" stroke-width="2" stroke-linecap="round"/>
      <ellipse class="org-outline" rx="25" ry="12" fill="none" stroke="transparent" stroke-width="3"/>
    </g>
  </g>

  <g class="organelle" data-organelle="nucleus" role="button" tabindex="0" aria-label="النواة">
    <ellipse class="org-part" cx="122" cy="300" rx="43" ry="38" fill="url(#cell-plant-nuc)" stroke="#6b4fa1" stroke-width="3.2"/>
    <ellipse cx="122" cy="300" rx="37" ry="32" fill="none" stroke="#8a72bd" stroke-width="1.6" stroke-dasharray="4 5" opacity=".8"/>
    <circle cx="116" cy="295" r="13" fill="#5b3f95"/>
    <circle cx="112" cy="291" r="4" fill="#7c63b5" opacity=".8"/>
    <path d="M144 276C152 288 152 302 142 314M104 322C94 316 88 306 88 294" fill="none" stroke="#6b4fa1" stroke-width="2.2" stroke-linecap="round" opacity=".55"/>
    <ellipse class="org-outline" cx="122" cy="300" rx="43" ry="38" fill="none" stroke="transparent" stroke-width="3"/>
  </g>

  <g class="organelle" data-organelle="rough-er" role="button" tabindex="0" aria-label="الشبكة الإندوبلازمية الخشنة">
    <g class="org-part" fill="none" stroke="#8d9fc4" stroke-width="7" stroke-linecap="round">
      <path d="M168 270C186 262 200 268 208 284"/>
      <path d="M168 288C190 280 208 290 214 306"/>
      <path d="M164 306C186 300 204 310 210 324"/>
    </g>
    <g fill="#41567c">
      <circle cx="176" cy="268" r="3.2"/><circle cx="192" cy="270" r="3.2"/><circle cx="178" cy="284" r="3.2"/>
      <circle cx="198" cy="288" r="3.2"/><circle cx="176" cy="302" r="3.2"/><circle cx="196" cy="308" r="3.2"/>
    </g>
    <g class="org-outline" fill="none" stroke="transparent" stroke-width="15" stroke-linecap="round">
      <path d="M168 270C186 262 200 268 208 284"/>
      <path d="M168 288C190 280 208 290 214 306"/>
      <path d="M164 306C186 300 204 310 210 324"/>
    </g>
  </g>

  <g class="organelle" data-organelle="golgi" role="button" tabindex="0" aria-label="جهاز جولجي">
    <g class="org-part" fill="none" stroke="#c56a8a" stroke-width="6.5" stroke-linecap="round">
      <path d="M190 352Q214 344 238 354"/>
      <path d="M192 364Q214 356 236 366"/>
      <path d="M196 376Q214 370 232 378"/>
    </g>
    <g fill="#e7a6bd" stroke="#c56a8a" stroke-width="1.8">
      <circle cx="248" cy="350" r="4.6"/><circle cx="246" cy="364" r="4"/><circle cx="180" cy="358" r="4.2"/>
    </g>
    <g class="org-outline" fill="none" stroke="transparent" stroke-width="14" stroke-linecap="round">
      <path d="M190 352Q214 344 238 354"/>
      <path d="M192 364Q214 356 236 366"/>
      <path d="M196 376Q214 370 232 378"/>
    </g>
  </g>

  <g class="organelle" data-organelle="ribosomes" role="button" tabindex="0" aria-label="الريبوسومات">
    <g fill="#41567c">
      <circle cx="204" cy="104" r="3.4"/><circle cx="220" cy="114" r="3.4"/><circle cx="154" cy="192" r="3.4"/>
      <circle cx="482" cy="174" r="3.4"/><circle cx="480" cy="240" r="3.4"/><circle cx="528" cy="244" r="3.4"/>
      <circle cx="466" cy="364" r="3.4"/><circle cx="284" cy="368" r="3.4"/>
    </g>
    <g fill="transparent">
      <circle cx="204" cy="104" r="9"/><circle cx="220" cy="114" r="9"/><circle cx="154" cy="192" r="9"/>
      <circle cx="482" cy="174" r="9"/><circle cx="480" cy="240" r="9"/><circle cx="528" cy="244" r="9"/>
      <circle cx="466" cy="364" r="9"/><circle cx="284" cy="368" r="9"/>
    </g>
    <g class="org-outline" fill="none" stroke="transparent" stroke-width="14" stroke-linecap="round">
      <path d="M204 104L220 114M482 174L480 240M466 364L480 240"/>
    </g>
  </g>

  <g class="organelle" data-organelle="cell-wall" role="button" tabindex="0" aria-label="الجدار الخلوي">
    <rect x="62" y="42" width="496" height="358" rx="48" fill="none" stroke="transparent" stroke-width="20"/>
    <rect class="org-part" x="62" y="42" width="496" height="358" rx="48" fill="none" stroke="#6f8c46" stroke-width="12"/>
    <rect class="org-outline" x="62" y="42" width="496" height="358" rx="48" fill="none" stroke="transparent" stroke-width="3"/>
  </g>
</svg>`;

/* ------------------------------------------------------------------ */
/* Comparison table data                                               */
/* ------------------------------------------------------------------ */

const COMPARE_ROWS = [
  {
    name: "الغشاء البلازمي",
    animal: { yes: true, note: "يحيط بالخلية وينظّم العبور" },
    plant: { yes: true, note: "ملاصق للجدار من الداخل" },
  },
  {
    name: "النواة",
    animal: { yes: true },
    plant: { yes: true },
  },
  {
    name: "الجدار الخلوي (سليلوز)",
    animal: { yes: false, note: "لا يوجد؛ يحيط بالخلية غشاؤها فقط" },
    plant: { yes: true, note: "دعامة وحماية ومنع التمزق" },
  },
  {
    name: "البلاستيدات الخضراء",
    animal: { yes: false, note: "لا بناء ضوئي في الخلايا الحيوانية" },
    plant: { yes: true, note: "في الخلايا النباتية الخضراء وبعض الطحالب" },
  },
  {
    name: "الفجوة العصارية المركزية",
    animal: { yes: false, note: "توجد فجوات صغيرة مؤقتة أحيانًا" },
    plant: { yes: true, note: "كبيرة؛ تخزن الماء وتدعم الانتفاخ" },
  },
  {
    name: "الميتوكوندريا",
    animal: { yes: true, note: "تنفس خلوي وإنتاج معظم ATP" },
    plant: { yes: true, note: "موجودة أيضًا؛ النبات يتنفس خلويًا" },
  },
  {
    name: "الشبكة الإندوبلازمية",
    animal: { yes: true, note: "خشنة وملساء" },
    plant: { yes: true, note: "خشنة بشكل أساسي في هذا النموذج" },
  },
  {
    name: "جهاز جولجي",
    animal: { yes: true },
    plant: { yes: true, note: "يشارك أيضًا في مواد الجدار الخلوي" },
  },
  {
    name: "الريبوسومات",
    animal: { yes: true },
    plant: { yes: true },
  },
  {
    name: "الجسم المركزي (Centrosome)",
    animal: { yes: true, note: "ينظّم مغزل الانقسام" },
    plant: { yes: false, note: "غائب في معظم النباتات الراقية" },
  },
  {
    name: "الجسيمات الحالة (Lysosomes)",
    animal: { yes: true, note: "هضم داخل خلوي" },
    plant: { yes: false, note: "الفجوة تقوم ببعض وظائفها التحليلية" },
  },
];

const CELL_META = {
  animal: {
    label: "خلية حيوانية",
    labelEn: "Animal Cell",
    iconName: "cell",
    first: "nucleus",
    legend: ["nucleus", "membrane", "mitochondria", "rough-er", "smooth-er", "golgi", "lysosome", "ribosomes", "centrosome"],
  },
  plant: {
    label: "خلية نباتية",
    labelEn: "Plant Cell",
    iconName: "flask",
    first: "chloroplast",
    legend: ["cell-wall", "membrane", "nucleus", "chloroplast", "vacuole", "mitochondria", "rough-er", "golgi", "ribosomes"],
  },
};

/* ------------------------------------------------------------------ */
/* View                                                                */
/* ------------------------------------------------------------------ */

export async function cellLabView(ctx) {
  ctx.setTitle("مختبر الخلية التفاعلي");
  let currentCell = "animal";
  let currentStructure = CELL_META.animal.first;
  let identifyMode = false;
  let score = { asked: 0, right: 0, current: null };

  const infoHost = h("div", { "aria-live": "polite" });
  const legendHost = h("div", { class: "lab-legend" });
  const visualLabel = h("div", { class: "licensed-biology-label", "aria-live": "polite" });
  const canvas = h(
    "div",
    {
      class: "lab-canvas",
      html:
        '<div class="licensed-biology-stage">' +
        '<div class="licensed-biology-label" data-visual-label="animal">' +
        '</div>' +
        '<div data-cell="animal" class="licensed-biology-cell swiss-biopics-host" data-svg="/assets/biology/cells/human.svg" aria-label="خلية حيوانية من SwissBioPics"></div>' +
        '<div data-cell="plant" class="licensed-biology-cell swiss-biopics-host" data-svg="/assets/biology/cells/plant.svg" aria-label="خلية نباتية من SwissBioPics" hidden></div>' +
        '</div>',
    },
  );
  const hintHost = h("span", { class: "small muted" });
  const scoreHost = h("span", { class: "pill pill-gold tiny", hidden: true });
  const identifyMsg = h("p", { class: "lab-info-empty", hidden: true, role: "status", style: { display: "none" } });

  const STRUCTURE_IDS = {
    animal: {
      membrane: ["SL0039"],
      nucleus: ["SL0191", "SL0190", "SL0188"],
      mitochondria: ["SL0173"],
      "rough-er": ["SL0235"],
      "smooth-er": ["SL0248"],
      golgi: ["SL0132"],
      lysosome: ["SL0158"],
      centrosome: ["SL0048"],
    },
    plant: {
      membrane: ["SL0039"],
      "cell-wall": ["SL0041"],
      nucleus: ["SL0191", "SL0190", "SL0188"],
      vacuole: ["SL0272", "SL0159"],
      chloroplast: ["SL0049"],
      mitochondria: ["SL0173"],
      "rough-er": ["SL0235"],
      golgi: ["SL0132"],
    },
  };

  async function loadSwissPic(host, cellId) {
    const src = host.dataset.svg;
    host.replaceChildren();
    const status = h("p", { class: "swiss-loading", role: "status" }, "جارٍ تحميل رسم الخلية…");
    host.append(status);
    try {
      const response = await fetch(src);
      if (!response.ok) throw new Error(`SwissBioPics asset returned ${response.status}`);
      const text = await response.text();
      const documentSvg = new DOMParser().parseFromString(text, "image/svg+xml");
      const svg = documentSvg.documentElement;
      if (svg.localName !== "svg" || svg.namespaceURI !== "http://www.w3.org/2000/svg") throw new Error("Invalid SwissBioPics SVG");
      svg.querySelectorAll("style, script").forEach((node) => node.remove());
      svg.querySelectorAll("[style]").forEach((node) => node.removeAttribute("style"));
      svg.setAttribute("width", "100%");
      svg.setAttribute("height", "auto");
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", cellId === "plant" ? "رسم الخلية النباتية" : "رسم الخلية الحيوانية");

      for (const [structureId, slIds] of Object.entries(STRUCTURE_IDS[cellId])) {
        for (const slId of slIds) {
          const shape = svg.querySelector(`#${CSS.escape(slId)}`);
          if (!shape) continue;
          const drawable = shape.querySelectorAll("path, circle, ellipse, rect, polygon, polyline, line");
          for (const element of drawable) {
            if (element.closest("text")) continue;
            element.classList.add("swiss-structure");
            element.setAttribute("role", "button");
            element.setAttribute("tabindex", "0");
            element.setAttribute("aria-label", STRUCTURES[structureId]?.titleAr ?? structureId);
            element.setAttribute("data-structure", structureId);
          }
        }
      }

      svg.addEventListener("click", (event) => {
        const shape = event.target.closest?.("[data-structure]");
        if (shape) {
          select(shape.dataset.structure, { announce: true });
          return;
        }
        const target = event.target;
        if (target instanceof Element && target.closest?.("#SL0086, #SL0091")) {
          return;
        }
      });
      svg.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        const shape = event.target.closest?.("[data-structure]");
        if (!shape) return;
        event.preventDefault();
        select(shape.dataset.structure, { announce: true });
      });
      host.replaceChildren(svg);
    } catch (error) {
      console.error("SwissBioPics SVG load failed", error);
      const fallback = h("img", {
        class: "licensed-biology-image",
        src: src,
        alt: cellId === "plant" ? "رسم معتمد لخلية نباتية من SwissBioPics" : "رسم معتمد لخلية حيوانية من SwissBioPics",
        loading: "eager",
      });
      host.replaceChildren(fallback);
    }
  }

  for (const host of canvas.querySelectorAll(".swiss-biopics-host")) {
    loadSwissPic(host, host.dataset.cell);
  }

  /* ------------------------------ Info card ------------------------------ */

  function structureCard(id) {
    const s = STRUCTURES[id];
    if (!s) {
      return h(
        "div",
        { class: "lab-info-card" },
        h(
          "div",
          { class: "lab-info-empty" },
          h("span", { class: "empty-icon" }, icon("eye")),
          h("strong", null, "اختر عضية من الرسم أو من القائمة"),
          h("span", null, "اضغط على أي جزء في الخلية، أو استخدم أزرارLegend أسفل الرسم، لتقرأ وظيفته وتلميحًا يساعدك على تذكّره."),
        ),
      );
    }
    const cellLabel = currentCell === "animal" ? "خلية حيوانية" : "خلية نباتية";
    return h(
      "article",
      { class: "lab-info-card", "aria-labelledby": "cell-info-title" },
      h(
        "div",
        { class: "lab-info-head" },
        h("span", { class: "lab-info-icon", style: { "--tone": s.color, "--tone-soft": s.soft } }, icon(s.iconName)),
        h(
          "div",
          { class: "grow" },
          h("h2", { class: "lab-info-title", id: "cell-info-title" }, s.titleAr),
          h("div", { class: "lab-info-en en", dir: "ltr" }, s.titleEn),
        ),
      ),
      h(
        "div",
        { class: "lab-info-badges" },
        s.tags.map((tag, i) => h("span", { class: `pill tiny ${i === 0 ? "pill-teal" : "pill-gold"}` }, tag)),
        h("span", { class: "pill pill-plain tiny" }, icon("eye"), `معروضة في: ${cellLabel}`),
      ),
      h("div", { class: "lab-info-body" }, s.body.map((paragraph) => h("p", { style: { "margin-bottom": "0.5rem" } }, paragraph))),
      h("div", { class: "lab-info-tip" }, icon("lightbulb"), h("span", null, s.tip)),
    );
  }

  function renderInfo() {
    if (identifyMode && score.current) {
      const s = STRUCTURES[score.current];
      infoHost.replaceChildren(
        h(
          "article",
          { class: "lab-info-card" },
          h(
            "div",
            { class: "lab-info-head" },
            h("span", { class: "lab-info-icon", style: { "--tone": "#b25a2c", "--tone-soft": "#fbeadf" } }, icon("target")),
            h(
              "div",
              { class: "grow" },
              h("h2", { class: "lab-info-title", id: "cell-info-title" }, "تحدَّ نفسك: أين توجد؟"),
              h("div", { class: "lab-info-en en", dir: "ltr" }, "Identify Challenge"),
            ),
          ),
          h(
            "div",
            { class: "lab-info-badges" },
            h("span", { class: "pill pill-gold tiny" }, icon("trophy"), `إجابات صحيحة: ${score.right} من ${score.asked}`),
          ),
          h(
            "div",
            { class: "lab-info-body" },
            h("p", null, "اضغط على العضية التي تظن أنها: ", h("strong", null, s.titleAr), ` (${s.titleEn}).`),
            h("p", { class: "small muted" }, "إن أخطأت ستُعرض لك البطاقة الصحيحة لتتعلّم منها، ثم يمكنك المحاولة في سؤال جديد."),
          ),
          identifyMsg,
          h(
            "div",
            { class: "row", style: { "margin-top": "0.3rem" } },
            h("button", { class: "btn btn-ghost btn-sm", type: "button", onClick: () => setIdentifyMode(false) }, icon("eye"), "العودة لوضع الاستكشاف"),
          ),
        ),
      );
      return;
    }
    infoHost.replaceChildren(structureCard(currentStructure));
  }

  /* ------------------------------ Selection ------------------------------ */

  function paint() {
    const meta = CELL_META[currentCell];
    const label = canvas.querySelector('[data-visual-label]');
    if (label) label.textContent = identifyMode
      ? "وضع التحدي"
      : STRUCTURES[currentStructure]?.titleAr ?? meta.label;
    for (const visual of canvas.querySelectorAll("[data-cell]")) {
      const isCurrent = visual.dataset.cell === currentCell;
      visual.toggleAttribute("hidden", !isCurrent);
      for (const shape of visual.querySelectorAll("[data-structure]")) {
        const active = isCurrent && !identifyMode && shape.dataset.structure === currentStructure;
        shape.classList.toggle("is-active", active);
        shape.setAttribute("aria-pressed", active ? "true" : "false");
      }
    }
    for (const btn of legendHost.querySelectorAll(".legend-btn")) {
      const active = btn.dataset.organelle === currentStructure;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    }
    hintHost.textContent = identifyMode
      ? "وضع التحدي: اضغط على العضية الصحيحة في الرسم."
      : `${meta.label}: اختر عضية من الرسم أو القائمة لتقرأ بطاقتها.`;
  }

  function select(id, { announce = false } = {}) {
    if (!STRUCTURES[id]) return;
    const meta = CELL_META[currentCell];
    if (!meta.legend.includes(id)) return;
    if (identifyMode) {
      if (!score.current) return;
      score.asked += 1;
      scoreHost.hidden = false;
      if (id === score.current) {
        score.right += 1;
        scoreHost.textContent = `إجابات صحيحة: ${score.right} من ${score.asked}`;
        const s = STRUCTURES[id];
        toast(`إجابة صحيحة: ${s.titleAr} (${s.titleEn})`, "success");
        pickNewTarget();
        renderInfo();
        paint();
      } else {
        scoreHost.textContent = `إجابات صحيحة: ${score.right} من ${score.asked}`;
        const wanted = STRUCTURES[score.current];
        const picked = STRUCTURES[id];
        toast(`ليست ${picked.titleAr}؛ المطلوب كان ${wanted.titleAr}.`, "error");
        score.current = null;
        identifyMsg.hidden = false;
        identifyMsg.style.display = "";
        identifyMsg.replaceChildren(
          h("strong", null, `الإجابة الصحيحة: ${wanted.titleAr} (${wanted.titleEn})`),
          h("span", null, wanted.tip),
          h(
            "button",
            { class: "btn btn-primary btn-sm", type: "button", style: { "margin-top": "0.5rem" }, onClick: () => pickNewTarget() },
            icon("refresh"),
            "سؤال جديد",
          ),
        );
        for (const g of canvas.querySelectorAll(".organelle")) {
          g.classList.toggle("is-active", g.dataset.organelle === score.current && g.closest("svg").dataset.cell === currentCell);
        }
      }
      return;
    }
    currentStructure = id;
    paint();
    renderInfo();
    if (announce) {
      const s = STRUCTURES[id];
      toast(`اخترت: ${s.titleAr}`, "info", 2200);
    }
  }

  function pickNewTarget() {
    const pool = CELL_META[currentCell].legend.filter((id) => id !== score.current);
    score.current = pool[Math.floor(Math.random() * pool.length)];
    identifyMsg.hidden = true;
    identifyMsg.style.display = "none";
    identifyMsg.replaceChildren();
    renderInfo();
    paint();
  }

  function setIdentifyMode(on) {
    identifyMode = on;
    score = { asked: 0, right: 0, current: null };
    scoreHost.hidden = !on;
    scoreHost.textContent = "إجابات صحيحة: 0 من 0";
    identifyMsg.hidden = true;
    identifyMsg.style.display = "none";
    identifyMsg.replaceChildren();
    for (const visual of canvas.querySelectorAll("[data-cell]")) {
      for (const g of visual.querySelectorAll(".organelle")) g.classList.remove("is-active");
    }
    for (const btn of legendHost.querySelectorAll(".legend-btn")) {
      btn.classList.remove("is-active");
      btn.setAttribute("aria-pressed", "false");
    }
    identifyBtn.setAttribute("aria-pressed", on ? "true" : "false");
    identifyBtn.classList.toggle("btn-accent", on);
    identifyBtn.replaceChildren(icon("target"), on ? "إيقاف التحدي" : "اختبر نفسك");
    legendHost.hidden = false;
    if (on) {
      pickNewTarget();
      hintHost.textContent = "وضع التحدي: اضغط على العضية الصحيحة في الرسم.";
    } else {
      renderInfo();
      paint();
    }
  }

  /* ------------------------------ Legend ------------------------------ */

  function renderLegend() {
    const meta = CELL_META[currentCell];
    legendHost.replaceChildren(
      h("div", { class: "lab-legend-title" }, `مكونات ${meta.label} — اضغط للاستكشاف`),
      h(
        "div",
        { class: "legend-grid" },
        meta.legend.map((id) => {
          const s = STRUCTURES[id];
          return h(
            "button",
            {
              class: "legend-btn",
              type: "button",
              "data-organelle": id,
              "aria-pressed": "false",
              style: { "--dot": s.color },
              onClick: () => select(id),
            },
            h("span", { class: "legend-dot", "aria-hidden": "true" }),
            h("span", null, s.titleAr),
          );
        }),
      ),
    );
  }

  /* ------------------------------ Controls ------------------------------ */

  const segButtons = {};
  const cellSeg = h(
    "div",
    { class: "seg seg-sm", role: "group", "aria-label": "نوع الخلية" },
    ["animal", "plant"].map((id) => {
      const btn = h(
        "button",
        {
          class: "seg-btn",
          type: "button",
          "aria-pressed": id === currentCell ? "true" : "false",
          onClick: () => switchCell(id),
        },
        icon(CELL_META[id].iconName),
        CELL_META[id].label,
      );
      segButtons[id] = btn;
      return btn;
    }),
  );

  function switchCell(id) {
    if (!CELL_META[id] || id === currentCell) return;
    currentCell = id;
    currentStructure = CELL_META[id].first;
    const host = canvas.querySelector(`[data-cell="${id}"]`);
    if (host && !host.querySelector("svg")) loadSwissPic(host, id);
    for (const [key, btn] of Object.entries(segButtons)) btn.setAttribute("aria-pressed", key === id ? "true" : "false");
    renderLegend();
    if (identifyMode) {
      pickNewTarget();
    } else {
      paint();
      renderInfo();
    }
  }

  const identifyBtn = h(
    "button",
    { class: "btn btn-ghost btn-sm", type: "button", "aria-pressed": "false", onClick: () => setIdentifyMode(!identifyMode) },
    icon("target"),
    "اختبر نفسك",
  );

  const stageCard = h(
    "section",
    { class: "card lab-stage-card", "aria-label": "لوحة الخلية التفاعلية" },
    h(
      "div",
      { class: "lab-stage-head" },
      h("h2", null, icon("eye"), "اضغط على العضيات"),
      h("div", { class: "row" }, scoreHost, identifyBtn, cellSeg),
    ),
    canvas,
    h("div", { class: "lab-tip-strip", style: { "margin-top": "0.8rem" } }, icon("info"), hintHost),
    legendHost,
  );

  /* --------------------------- Input handling --------------------------- */

  canvas.addEventListener("click", (event) => {
    const shape = event.target.closest?.("[data-structure]");
    if (shape) {
      select(shape.dataset.structure, { announce: true });
    }
  });
  canvas.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const g = event.target.closest?.(".organelle");
    if (!g || g.closest("[data-cell]")?.dataset.cell !== currentCell) return;
    event.preventDefault();
    select(g.dataset.organelle, { announce: true });
  });

  /* ------------------------------ Compare ------------------------------ */

  function compareCell(entry) {
    return [
      entry.yes
        ? h("span", { class: "cmp-yes" }, icon("check"), "موجود")
        : h("span", { class: "cmp-no" }, icon("x"), "غير موجود"),
      entry.note ? h("span", { class: "cmp-note" }, entry.note) : null,
    ];
  }

  const compareSection = h(
    "section",
    { class: "cell-compare-wrap", "aria-labelledby": "compare-title" },
    h(
      "div",
      { class: "panel-head" },
      h("h2", { id: "compare-title" }, icon("layers"), "خلية حيوانية أم نباتية؟ جدول المقارنة"),
      h("span", { class: "small muted" }, "أوجه التشابه أوسع مما تتوقع"),
    ),
    h(
      "div",
      { class: "table-scroll" },
      h(
        "table",
        { class: "compare-table" },
        h("caption", { class: "sr-only" }, "مقارنة بين مكونات الخلية الحيوانية والخلية النباتية"),
        h(
          "thead",
          null,
          h("tr", null, h("th", { scope: "col" }, "التركيب"), h("th", { scope: "col" }, "الخلية الحيوانية"), h("th", { scope: "col" }, "الخلية النباتية")),
        ),
        h(
          "tbody",
          null,
          COMPARE_ROWS.map((row) =>
            h(
              "tr",
              null,
              h("th", { scope: "row", style: { "font-weight": "600", color: "var(--ink)", "white-space": "nowrap", "text-align": "start" } }, row.name),
              h("td", null, compareCell(row.animal)),
              h("td", null, compareCell(row.plant)),
            ),
          ),
        ),
      ),
    ),
    h(
      "p",
      { class: "small muted", style: { "margin-top": "0.6rem", "line-height": "1.85" } },
      "ملاحظة: بعض الخلايا النباتية غير الخضراء (مثل خلايا الجذور) لا تحتوي بلاستيدات خضراء، والجسم المركزي موجود في الخلايا الحيوانية وفي بعض النباتات الدنيا والطحالب. الجدول يصف الخلايا النموذجية.",
    ),
  );

  const sideNotes = h(
    "aside",
    { style: { display: "flex", "flex-direction": "column", gap: "1rem" }, "aria-label": "ملاحظات المختبر" },
    h(
      "section",
      { class: "lab-mini-card" },
      h("h3", null, icon("compass"), "كيف تستفيد من الرسم؟"),
      h(
        "ol",
        { class: "lab-step-list" },
        [
          "ابدأ بلمحة عامة: قارن شكل الخلية الحيوانية المستديرة بالخلية النباتية المنتظمة.",
          "اضغط على كل عضية واقرأ وظيفتها، ثم حاول تذكّرها قبل النظر إلى البطاقة.",
          "جرّب وضع «اختبر نفسك»: اسم عضية يظهر، وعليك العثور عليها في الرسم.",
          "ارجع إلى الدرس المرتبط لتثبيت المفاهيم، ثم اختبر فهمك في أسئلته.",
        ].map((text, i) => h("li", null, h("span", { class: "step-n" }, String(i + 1)), h("span", null, text))),
      ),
      h(
        "div",
        { class: "row", style: { "margin-top": "0.7rem" } },
        h("a", { class: "btn btn-ghost btn-sm", href: "/lessons/cell-unit-of-life" }, icon("book"), "درس الخلية"),
        h("a", { class: "btn btn-ghost btn-sm", href: "/lessons/cell-membrane" }, icon("layers"), "الغشاء البلازمي"),
      ),
    ),
    h(
      "section",
      { class: "lab-mini-card" },
      h("h3", null, icon("info"), "شفافية الرسم"),
      h(
        "p",
        null,
        "الأشكال صادرة عن مكتبة SwissBioPics بترخيص CC BY 4.0، مع الحفاظ على بطاقات التعريف التي يدرجها التطبيق. هذا عرض تعليمي مبسّط لا يمثل الحجوم والنسب الدقيقة. المصدر: https://www.swissbiopics.org/help#License__amp__Disclaimer",
      ),
    ),
  );

  /* ------------------------------ Layout ------------------------------ */

  renderLegend();
  renderInfo();
  paint();

  return h(
    "div",
    { class: "container page" },
    crumbs([
      { label: "الرئيسية", href: "/" },
      { label: "المختبرات التفاعلية", href: "/labs" },
      { label: "مختبر الخلية" },
    ]),
    pageHead({
      eyebrow: "مختبر الخلية التفاعلي",
      title: "داخل الخلية… استكشف، قارن، وتحدَّ نفسك",
      text: "خلية حيوانية وخلية نباتية مرسومتان يدويًا بـSVG. اضغط على أي عضية لتقرأ بنيتها ووظيفتها وتلميحًا يساعدك على تذكّرها، ثم بدّل بين الخليتين لتكتشف ما يجمعهما وما يميّز كلًّا منهما.",
      actions: [
        h("a", { class: "btn btn-ghost", href: "/labs" }, icon("arrowRight"), "كل المختبرات"),
        h("a", { class: "btn btn-primary", href: "/lessons/cell-unit-of-life" }, icon("book"), "درس الخلية"),
      ],
    }),
    h("div", { class: "lab-shell lab-shell-even" }, stageCard, h("div", { class: "lab-side" }, infoHost, sideNotes)),
    compareSection,
  );
}
