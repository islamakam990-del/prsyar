import { Question } from "../types";

// Base factual data pools to synthesize 3000 high-quality questions instantly
const QURAN_SURAHS = [
  { id: 1, nameKu: "الفاتحة", nameAr: "الفاتحة", nameEn: "Al-Fatihah", verses: 7, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 2, nameKu: "البقرة", nameAr: "البقرة", nameEn: "Al-Baqarah", verses: 286, typeKu: "مەدەنی", typeAr: "مدنية", typeEn: "Medinan" },
  { id: 3, nameKu: "آل عمران", nameAr: "آل عمران", nameEn: "Ali 'Imran", verses: 200, typeKu: "مەدەنی", typeAr: "مدنية", typeEn: "Medinan" },
  { id: 4, nameKu: "النساء", nameAr: "النساء", nameEn: "An-Nisa", verses: 176, typeKu: "مەدەنی", typeAr: "مدنية", typeEn: "Medinan" },
  { id: 5, nameKu: "المائدة", nameAr: "المائدة", nameEn: "Al-Ma'idah", verses: 120, typeKu: "مەدەنی", typeAr: "مدنية", typeEn: "Medinan" },
  { id: 6, nameKu: "الأنعام", nameAr: "الأنعام", nameEn: "Al-An'am", verses: 165, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 7, nameKu: "الأعراف", nameAr: "الأعراف", nameEn: "Al-A'raf", verses: 206, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 8, nameKu: "الأنفال", nameAr: "الأنفال", nameEn: "Al-Anfal", verses: 75, typeKu: "مەدەنی", typeAr: "مدنية", typeEn: "Medinan" },
  { id: 9, nameKu: "التوبة", nameAr: "التوبة", nameEn: "At-Tawbah", verses: 129, typeKu: "مەدەنی", typeAr: "مدنية", typeEn: "Medinan" },
  { id: 10, nameKu: "يونس", nameAr: "يونس", nameEn: "Yunus", verses: 109, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 11, nameKu: "هود", nameAr: "هود", nameEn: "Hud", verses: 123, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 12, nameKu: "يوسف", nameAr: "يوسف", nameEn: "Yusuf", verses: 111, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 13, nameKu: "الرعد", nameAr: "الرعد", nameEn: "Ar-Ra'd", verses: 43, typeKu: "مەدەنی", typeAr: "مدنية", typeEn: "Medinan" },
  { id: 14, nameKu: "إبراهيم", nameAr: "إبراهيم", nameEn: "Ibrahim", verses: 52, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 15, nameKu: "الحجر", nameAr: "الحجر", nameEn: "Al-Hijr", verses: 99, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 16, nameKu: "النحل", nameAr: "النحل", nameEn: "An-Nahl", verses: 128, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 17, nameKu: "الإسراء", nameAr: "الإسراء", nameEn: "Al-Isra", verses: 111, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 18, nameKu: "الكهف", nameAr: "الكهف", nameEn: "Al-Kahf", verses: 110, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 19, nameKu: "مريم", nameAr: "مريم", nameEn: "Maryam", verses: 98, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 20, nameKu: "طه", nameAr: "طه", nameEn: "Ta-Ha", verses: 135, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 30, nameKu: "الروم", nameAr: "الروم", nameEn: "Ar-Rum", verses: 60, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 36, nameKu: "يس", nameAr: "يس", nameEn: "Ya-Sin", verses: 83, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 55, nameKu: "الرحمن", nameAr: "الرحمن", nameEn: "Ar-Rahman", verses: 78, typeKu: "مەدەنی", typeAr: "مدنية", typeEn: "Medinan" },
  { id: 56, nameKu: "الواقعة", nameAr: "الواقعة", nameEn: "Al-Waqi'ah", verses: 96, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 67, nameKu: "الملك", nameAr: "الملك", nameEn: "Al-Mulk", verses: 30, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 112, nameKu: "الإخلاص", nameAr: "الإخلاص", nameEn: "Al-Ikhlas", verses: 4, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 113, nameKu: "الفلق", nameAr: "الفلق", nameEn: "Al-Falaq", verses: 5, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" },
  { id: 114, nameKu: "الناس", nameAr: "الناس", nameEn: "An-Nas", verses: 6, typeKu: "مەککی", typeAr: "مكية", typeEn: "Meccan" }
];

const ALLAH_NAMES = [
  { ar: "القدوس", ku: "بێگەرد و یەکجار پاک لە هەر کەم و کووڕییەک یان ناتەواوییەک", en: "The Absolutely Pure, Free of all deficiency and imperfections" },
  { ar: "العليم", ku: "زانا و ئاگادار بە هەموو شتێک لە نهێنی و ئاشکرا", en: "The All-Knowing, Omniscient of all visible and invisible things" },
  { ar: "السلام", ku: "بەخشەری ئاشتی، بێوەی لە هەر عەیبێک و سەرچاوەی سەلامەتی", en: "The Giver of Peace and safety, perfect and free of defects" },
  { ar: "الرزاق", ku: "کەفیل و بەخشەری ڕزق و ڕۆزی بە هەموو دروستکراوەکان", en: "The Ever-Providing, Who sustains all His creation" },
  { ar: "اللطيف", ku: "وردبین، کەم وێنە و بەبەزەییەک کە سود بە بەندە دەگەیەنێت بەبێ پێشبینی", en: "The Subtle, Extremely Gentle and aware of the finest details" },
  { ar: "الخالق", ku: "بەدیهێنەر کە هەموو بوونەوەرەکانی لە نەبوونەوە هێناوەتە بوون", en: "The Creator, Who brings out everything from nonexistence into existence" },
  { ar: "المصور", ku: "شێوەکێش و نەخشێنەری بوونەوەرەکان بە جوانترین شێوە", en: "The Fashioner, Designer of every design in His perfect creation" },
  { ar: "الغفار", ku: "زۆر لێخۆشبوو کە چەندین جار عەیبی بەندەکانی دەپۆشێت و لێیان خۆش دەبێت", en: "The All-Forgiving, Who repeatedly covers and forgives sins" },
  { ar: "الرحيم", ku: "خاوەن بەزەییەکی زۆر و تایبەتمەند بە باوەڕداران لە قیامەتدا", en: "The Bestower of Mercy, uniquely merciful to believers in afterlife" },
  { ar: "الودود", ku: "ئەو زاتەی کە بەندە چاکەکانی خۆش دەوێت و دڵخۆشی دەخاتە دڵیانەوە", en: "The Loving, One Who is affectionate and beloved to the righteous" },
  { ar: "السميع", ku: "بیستەری هەموو هاوار، راز و نجوا گرنگەکان بەبێ جیاوازی", en: "The All-Hearing, Who hears every whisper, prayer, and voice" },
  { ar: "البصير", ku: "بینەری هەموو جموجۆڵێک لە تاریکی و ڕووناکیدا بە قووڵی", en: "The All-Seeing, Who visualizes every atom and action everywhere" },
  { ar: "العزيز", ku: "باڵادەست و سەرکەوتووی بێهاوتا کە نابەزێنرێت", en: "The Almighty, Invincible, Who cannot be overcome or matched" },
  { ar: "الحكيم", ku: "خاوەن حیکمەتی باڵا و دانسقە کە تەواوی کارەکانی ڕێکە", en: "The All-Wise, Who places every single detail in its appropriate place" },
  { ar: "الواحد", ku: "تاک و بێ هاوتا کە لە زات و کایەیدا شەڕیکی نییە", en: "The One, Peerless with no associates or partners" },
  { ar: "الغني", ku: "دەوڵەمەندی ڕەها کە پێویستی بە کەس نییە و هەمووان پێویستیان پێیەتی", en: "The Self-Sufficient, Free of need whereas everyone relies on Him" },
  { ar: "المجيب", ku: "وەڵامدەرەوەی نوێژ، نزا و دوعای مرۆڤە لێقوماوەکان بە خێرایی", en: "The Responsive, Who answers prayers and responds to the desperate" }
];

const PROPHETS_DATA = [
  { nameAr: "آدم", nameKu: "ئادەم", nameEn: "Adam", titleAr: "أبو البشر", titleKu: "باوکی مرۆڤایەتی", titleEn: "Father of Humanity", miracleAr: "خلقه من طين وعلمه الأسماء كلها", miracleKu: "دروستکردنی لە خۆڵ و فێرکردنی سەرجەم ناوەکان مۆڵەتی خوایی", miracleEn: "Created from clay and taught the names of all things" },
  { nameAr: "نوح", nameKu: "نووح", nameEn: "Noah", titleAr: "شيخ المرسلين", titleKu: "شێخی پێغەمبەران", titleEn: "Elder of Messengers", miracleAr: "بناء السفينة وإنقاذ الإنسانية من الطوفان العظيم", miracleKu: "دروستکردنی کەشتییە مەزنەکە و پاراستنی باوەڕداران لە لافاو", miracleEn: "Building the great ark and surviving the massive deluge" },
  { nameAr: "إبراهيم", nameKu: "ئیبراهیم", nameEn: "Ibrahim", titleAr: "خليل الله", titleKu: "خەلیلوڵڵا (دۆستی خودا)", titleEn: "The Intimate Friend of Allah", miracleAr: "نجاته من النار المستعرة التي أصبحت برداً وسلاماً", miracleKu: "سەلامەتی و نەسوتانی لە ئاگاری توندی نەمروود ک کایەی فێنکی لێهات", miracleEn: "Surviving the blazing furnace which turned cool and safe" },
  { nameAr: "موسى", nameKu: "مووسا", nameEn: "Moses", titleAr: "كليم الله", titleKu: "کەلیموڵڵا", titleEn: "The One who spoke with Allah", miracleAr: "شق البحر الأحمر بعصاه ويده البيضاء الساطعة", miracleKu: "لێدان و لەتبوونی دەریای سوور بە دارەکەی دەستی", miracleEn: "Parting the Red Sea with his staff and his shining hand" },
  { nameAr: "عيسى", nameKu: "عیسا", nameEn: "Jesus", titleAr: "روح الله", titleKu: "کەلام و ڕووحی خودا", titleEn: "The Word and Spirit from Allah", miracleAr: "الكلام في المهد وإحياء الموتى وإبراء الأكمه بإذن الله", miracleKu: "قسەکردن لە بێشکەدا و زیندووکردنەوەی مردووان بە مۆڵەتی خودا", miracleEn: "Speaking in infancy and reviving the dead by Allah's leave" },
  { nameAr: "يوسف", nameKu: "یووسف", nameEn: "Yusuf", titleAr: "الصديق", titleKu: "ڕاستگۆ (سدیق)", titleEn: "The Truthful", miracleAr: "تأويل الرؤى والأحلام وشطر الجمال البشري", miracleKu: "لێکدانەوەی خەونەکان و پێدانی نیوەی جوانی مرۆڤایەتی پێی", miracleEn: "Interpreting complex dreams and possessing half of human beauty" },
  { nameAr: "سليمان", nameKu: "سولەیمان", nameEn: "Solomon", titleAr: "النبي الملك", titleKu: "حاکم و پێغەمبەر", titleEn: "The Prophet King", miracleAr: "تسخير الريح والجن وفهم لغة الحيوانات والنمل والطيور", miracleKu: "کۆنترۆڵکردنی با، جنۆکەکان و تێگەیشتنی زمانی مێروولە و باڵندەکان", miracleEn: "Harnessing the wind, Jinn, and understanding animal languages" },
  { nameAr: "يونس", nameKu: "یونس", nameEn: "Jonah", titleAr: "ذو النون", titleKu: "خاوەنی ماسییەکە", titleEn: "Companion of the Fish", miracleAr: "النجاة والبقاء حياً في بطن الحوت العظيم أياماً", miracleKu: "مادەی خۆراکی و مانەوەی بە زیندویی لە زگی ماسییە گەورەکەدا", miracleEn: "Remaining alive and safe inside the whale for days" }
];

const BATTLES_DATA = [
  { nameKu: "بەدر", nameAr: "بدر", nameEn: "Badr", year: 2, leaderKu: "پێغەمبەر خۆی (د.خ)", leaderAr: "النبي صلى الله عليه وسلم بنفسه", leaderEn: "Prophet Muhammad (PBUH)", outcomeKu: "سەرکەوتنی گەورەی موسڵمانان بەسەر هێزی فرەی قورەیش", outcomeAr: "انتصار ساحق للمسلمين على قريش رغم قلة عددهم", outcomeEn: "Decisive victory of Muslims over Quran's army" },
  { nameKu: "ئوحود", nameAr: "أحد", nameEn: "Uhud", year: 3, leaderKu: "پێغەمبەر خۆی (د.خ)", leaderAr: "النبي صلى الله عليه وسلم وصحابته الكرام", leaderEn: "Prophet Muhammad (PBUH)", outcomeKu: "پاشەکشە و شەهیدبوونی ٧٠ هاوەڵ بەهۆی فەرمانی تیرهاوێژان", outcomeAr: "خسائر واستشهاد 70 صحابياً بسبب نزول الرماة من فوق الجبل", outcomeEn: "A setback for Muslims when archers abandoned their posts" },
  { nameKu: "خەندەق (الأحزاب)", nameAr: "الخندق", nameEn: "Khandaq", year: 5, leaderKu: "سەلمانی فارسی پێشنیازی کرد", leaderAr: "النبي بمشورة سلمان الفارسي رضي الله عنه", leaderEn: "Prophet Muhammad (PBUH)", outcomeKu: "گۆشەگیرکردنی مەککە و تێکشکانی سوپای دەستەواژەی جوولەکەکان", outcomeAr: "حصار المدينة التام وفشل الأحزاب بسبب الخندق والريح العاتية", outcomeEn: "Defense of Medina by trench and absolute failure of Confederates" },
  { nameKu: "خەیبەر", nameAr: "خيبر", nameEn: "Khaybar", year: 7, leaderKu: "عەلی کوڕی ئەبو تالیب ئاڵای بە دەست بوو", leaderAr: "علي بن أبي طالب رضي الله عنه حامل الراية", leaderEn: "Ali bin Abi Talib as standard-bearer", outcomeKu: "کۆنترۆڵکردن و فەتحی سەرجەم قەڵا بەهێزەکانی جوولەکەکان", outcomeAr: "فتح حصون اليهود المنيعة بالكامل في أطراف المدينة", outcomeEn: "Shattering of strong Jewish fortresses and peace agreement" },
  { nameKu: "حونەین", nameAr: "حنين", nameEn: "Hunayn", year: 8, leaderKu: "پێغەمبەری خودا", leaderAr: "النبي صلى الله عليه وسلم ومجاهدين مكة", leaderEn: "Prophet Muhammad (PBUH)", outcomeKu: "سەرکەوتنی باوەڕداران دوای پەرشوبڵاوی کەم بەهۆی هۆزی هوازن", outcomeAr: "ثبات الرسول بعد الفوضى الأولى وهزيمة قبائل هوازن وثقيف", outcomeEn: "Muslim regroup and final victory over Hawazin alliance" },
  { nameKu: "تەبووک", nameAr: "تبوك", nameEn: "Tabuk", year: 9, leaderKu: "سوپای عەسرە (جیش العسرة)", leaderAr: "النبي صلى الله عليه وسلم في جيش العسرة", leaderEn: "Prophet Muhammad (PBUH) in the Army of Hardship", outcomeKu: "ترس و کشانەوەی سوپای ڕۆمییەکان بەبێ جەنگی سەربازی", outcomeAr: "فرار جيوش الروم دون قتال مباشر وعقد معاهدات سلام", outcomeEn: "Roman retreat without combat and successful consolidation" },
  { nameKu: "یەرمووک", nameAr: "اليرموك", nameEn: "Yarmouk", year: 13, leaderKu: "خالیدی کوڕی وەلید (لە سەردەمی ئەبوبەکر)", leaderAr: "خالد بن الوليد رضي الله عنه تحت خلافة أبي بكر الصديق", leaderEn: "Khalid bin Al-Waleed under Abu Bakr's caliphate", outcomeKu: "شکاندنی یەکجاری ئیمپراتۆرییەتی ڕۆم لە تەواوی خاکی شامدا", outcomeAr: "هزيمة كاسحة لجيش الروم وإنهاء وجودهم الإمبراطوري في بلاد الشام", outcomeEn: "Decisive annihilation of Byzantine army in the Levant" },
  { nameKu: "قادسیە", nameAr: "القادسية", nameEn: "Qadissiyah", year: 15, leaderKu: "سەعدی کوڕی ئەبی وەقاس (لە سەردەمی کوری خەتتاب)", leaderAr: "سعد بن أبي وقاص رضي الله عنه تحت خلافة عمر بن الخطاب", leaderEn: "Sa'd bin Abi Waqqas under Umar's caliphate", outcomeKu: "شکاندنی مێژوویی ئیمپراتۆرییەتی ساسانی و کوژرانی ڕۆستەم", outcomeAr: "هزيمة حاسمة لجيش كسرى الفرس ومقتل فوضى فئته رستم", outcomeEn: "Victory over Sassanid Empire and slaying of general Rostam" }
];

const SAHABA_DATA = [
  { nameAr: "أبو بكر الصديق", nameKu: "ئەبوبەکری سدیق", nameEn: "Abu Bakr Al-Siddiq", titleAr: "الصديق - ثاني اثنين في الغار", titleKu: "سدیق • یار و هاوەڵی غار", titleEn: "Al-Siddiq (The Truthful)", roleAr: "أول الخلفاء الراشدين ومحارب المرتدين وجامع القرآن الأول", roleKu: "یەکەم خەلیفەی ڕاشدین، بەڕەنگاربووی هەڵگەڕاوەکان لە ئاین", roleEn: "First Caliph of Islam who combated apostasy and gathered the Quran" },
  { nameAr: "عمر بن الخطاب", nameKu: "عومەری کوڕی خەتتاب", nameEn: "Umar bin Al-Khattab", titleAr: "الفاروق - ملهم هذه الأمة", titleKu: "فاروق • جیاکەرەوەی حەق و ناحەق", titleEn: "Al-Faruq (The Distinguisher)", roleAr: "ثاني الخلفاء الراشدين وفاتح القدس وواضع التاريخ الهجري", roleKu: "دووەم خەلیفەی ڕاشدین، فەتحکەری قودس و دانەری مێژووی کۆچی بۆ یەکەمجار", roleEn: "Second Caliph who expanded borders, conquered Jerusalem, and set Hijri calendar" },
  { nameAr: "عثمان بن عفان", nameKu: "عوسمانی کوڕی عەفان", nameEn: "Uthman bin Affan", titleAr: "ذو النورين - تستحي منه الملائكة", titleKu: "زولنورەین • شەرم کەر لێی فریشتەکان", titleEn: "Dhu Al-Nurayn (Possessor of Two Lights)", roleAr: "ثالث الخلفاء الراشدين ومجهز جيش العسرة وجامع المصحف الإمام", roleKu: "سێیەم خەلیفەی ڕاشدین، ئامادەکەری سوپای تەبووک و نوسەری قورئان بە یەک ڕێنووس", roleEn: "Third Caliph who printed/produced the master copy of Holy Quran and bought Ruma well" },
  { nameAr: "علي بن أبي طالب", nameKu: "عەلی کوڕی ئەبو تالیب", nameEn: "Ali bin Abi Talib", titleAr: "أبو الحسن والحسين - باب مدينة العلم", titleKu: "باوکی حەسەن و حوسێن • دەروازەی زانست", titleEn: "Abu Al-Hasan (Gate of Knowledge)", roleAr: "رابع الخلفاء الراشدين وأول من أسلم من الصبيان وبطل المبارزات", roleKu: "چوارەم خەلیفەی ڕاشدین، فیداکاری پێغەمبەر کە لە جێگەکەی نوست لە کاتی کۆچ", roleEn: "Fourth Caliph, first youth to embrace Islam, and legendary warrior of battles" },
  { nameAr: "خالد بن الوليد", nameKu: "خالیدی کوڕی وەلید", nameEn: "Khalid bin Al-Waleed", titleAr: "سيف الله المسلول", titleKu: "شمشێری هەڵکێشراوی خودا", titleEn: "The Unleashed Sword of Allah", roleAr: "عبقري عسكري لم يهزم في أكثر من مئة معركة وحطم الروم والفرس", roleKu: "سەرکردەی بێ وێنەی سەربازی ئیسلام کە پاڵەوانێتییەکەی شام و عێراقی ڕزگار کرد", roleEn: "Military genius undefeated in 100+ battles who broke Byzantium and Sasanids" },
  { nameAr: "بلال بن رباح", nameKu: "بیلال کوڕی ڕەباح", nameEn: "Bilal bin Rabah", titleAr: "مؤذن الرسول وجميل الصوت", titleKu: "بانگدەری دەنگ خۆشی پێغەمبەر", titleEn: "The Muezzin of Allah's Messenger", roleAr: "أول مؤذن في الإسلام وصبر على العذاب الشديد في الرمضاء", roleKu: "یەکەم بانگدەری مێژوویی کە ئەشکەنجەی کێشا و دەیگوت: (أحد أحد)", roleEn: "First caller to prayer who endured severe torture in desert sands saying: (Monotheism!)" },
  { nameAr: "سلمان الفارسي", nameKu: "سەلمانی فارسی", nameEn: "Salman Al-Farsi", titleAr: "الباحث عن الحقيقة", titleKu: "گەڕیدە و توێژەری حەقیقەت", titleEn: "Seeker of Truth", roleAr: "رسم خطة الخندق وصهر الحكمة الفارسية بالتوحيد الإسلامي", roleKu: "داڕێژەری بیرۆکەی خەندەق لە دەوری شاری مەدینە لە جەنگی ئەحزاب", roleEn: "Pioneered the trench-digging strategy that saved Medina from destruction" },
  { nameAr: "حمزة بن عبد المطلب", nameKu: "حەمزەی کوڕی عەبدولموتەلیب", nameEn: "Hamza bin Abdul-Muttalib", titleAr: "أسد الله وأسد رسوله ويلقب بسيد الشهداء", titleKu: "شێری خودا و سەیدولشوهەدا (سەروەری شەهیدان)", titleEn: "The Lion of Allah & Master of Martyrs", roleAr: "عم النبي البطل وشجاعته ناصرت الدعوة المبكرة واستشهد يوم أحد", roleKu: "مامی پێغەمبەر کە باوەڕی پڕ بەهێز کرد و لە جەنگی ئوحود بە دەستی وەحشی شەهید کرا", roleEn: "The Prophet's uncle whose conversion empowered early Muslims; slain in Uhud" }
];

const TAJWEED_RULES = [
  { nameAr: "الإظهار", nameKu: "ئاشکراکردن (الإظهار)", nameEn: "Izhar (Clarification)", letters: "ء, هـ, ع, ح, غ, خ", count: 6, explanationKu: "خوێندنەوەی نوونی ساکین بەڕوونی بەبێ غوننە ئەگەر پێش یەکێک لەم پیتانە بێت.", explanationAr: "نطق النون الساكنة واضحة من مخرجها دون غنة ظاهرة إذا وليها أحد الحروف الحلقية التمام.", explanationEn: "Pronouncing Noon Sakinah clearly without any added nasalization (ghunnah) before throat letters." },
  { nameAr: "الإدغام بغنة", nameKu: "تێهەڵکێشکردن بە غوننە (الإدغام بغنة)", nameEn: "Idgham with Ghunnah", letters: "ي, ن, م, و", count: 4, explanationKu: "تێکەڵکردنی نوون بە پیتی دوای خۆی بە دەنگی غوننەی دوو حەرەکەیییەوە.", explanationAr: "دمج النون الساكنة بالكامل مع حرف الإدغام بغنة بمقدار حركتين.", explanationEn: "Merging Noon Sakinah into the following letter with a nasal sound lasting two counts." },
  { nameAr: "الإدغام بغير غنة", nameKu: "تێهەڵکێشکردن بەبێ غوننە (الادغام بغير غنة)", nameEn: "Idgham without Ghunnah", letters: "ل, ر", count: 2, explanationKu: "تێکەڵکردنی نوونی ساکین بە لێدراوی سادە بەبێ هێنانەوەی دەنگی سەر لووت.", explanationAr: "دمج النون الساكنة بغير صوت الغنة تماماً مع حرفي اللام والراء.", explanationEn: "Merging Noon Sakinah into the letters Lam and Ra without any nasalization whatsoever." },
  { nameAr: "الإقلاب", nameKu: "سەرەوژێرکردن (الإقلاب)", nameEn: "Iqlab (Conversion)", letters: "ب", count: 1, explanationKu: "گۆڕینی نوونی ساکین یان تەنوین بۆ پیتی میمێکی شاراوە لەگەڵ غوننەدا.", explanationAr: "قلب النون الساكنة أو التنوين ميماً مخفاة مع بغنة عند ملاقاتها بحرف الباء الوحيد.", explanationEn: "Converting Noon Sakinah or Tanween into a hidden Meem with a nasal sound before letter Ba." },
  { nameAr: "القلقلة", nameKu: "لەرزین و لەرەلەر (القلقلة)", nameEn: "Qalqalah (Echoing)", letters: "ق, ط, ب, ج, د", count: 5, explanationKu: "لەرزاندنی دەنگی پیتەکە کاتێک کە ساکین دەبێت بۆ خوێندنەوەی بەهێزی.", explanationAr: "إخراج الحرف المضطرب بصوت اهتزازي قوي ومجموع حروفها في قطب جد.", explanationEn: "Vibrating or echoing the sound of letters when they carry a sakinah mark." }
];

// Seedable/Deterministic Random Utility for predictable variety
class SimplePRNG {
  private seed: number;
  constructor(seed: number) {
    this.seed = seed;
  }
  // Fast random floating point [0, 1]
  next() {
    const x = Math.sin(this.seed++) * 10000;
    return x - Math.floor(x);
  }
  // Range [min, max] integer inclusive
  nextInt(min: number, max: number) {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }
  // Pick from array
  pick<T>(arr: T[]): T {
    return arr[this.nextInt(0, arr.length - 1)];
  }
  // Shuffle array copy
  shuffle<T>(arr: T[]): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
}

// Programmatic expansion of questions to exactly 500 questions per category
export function boostQuestionsTo500(langOfGeneration: "ku" | "ar" | "en", existingQuestions: Question[]): Question[] {
  const boosted: Question[] = [...existingQuestions];
  
  // Categorize existing questions by category to fill only the remainder to exactly 500
  const categoriesList = ["tajweed", "names_of_allah", "battles", "sahaba", "prophets", "quran"];
  
  // Create PRNG to get deterministic yet diverse variation
  const prng = new SimplePRNG(42); 

  categoriesList.forEach((catId) => {
    const currentCatQuestions = boosted.filter(q => q.categoryId === catId);
    const needToAdd = 500 - currentCatQuestions.length;
    
    if (needToAdd <= 0) return; // Already reached or exceeded 500

    let addedCount = 0;
    let templateIndex = 0;

    // Run safe loop generating synthesized questions uniquely
    while (addedCount < needToAdd) {
      const qId = `boosted_${catId}_${addedCount}_${Date.now().toString().slice(-4)}`;
      let questionText = "";
      let options: string[] = [];
      let correctIndex = 0;
      let explanation = "";

      // GENERATOR LOGIC PER CATEGORY
      if (catId === "quran") {
        const surah = prng.pick(QURAN_SURAHS);
        const distractors = prng.shuffle(QURAN_SURAHS.filter(s => s.id !== surah.id)).slice(0, 3);
        
        const qStyles = [1, 2, 3];
        const style = prng.pick(qStyles);

        if (style === 1) {
          // Question about chapters verse count
          if (langOfGeneration === "ku") {
            questionText = `ژمارەی ئایەتەکانی سورەتی پیرۆزی (${surah.nameKu}) چەند ئایەتە؟`;
            options = [
              `${surah.verses} ئایەت (وەڵامی ڕاست)`,
              `${surah.verses + prng.nextInt(3, 10)} ئایەت`,
              `${Math.max(3, surah.verses - prng.nextInt(2, 8))} ئایەت`,
              `${surah.verses + prng.nextInt(12, 25)} ئایەت`
            ];
            explanation = `سورەتی پیرۆزی ${surah.nameKu} پێکدێت لە ${surah.verses} ئایەتی بەپێز و نایاب.`;
          } else if (langOfGeneration === "ar") {
            questionText = `كم عدد آيات سورة (${surah.nameAr}) المباركة في التنزيل الحكيم؟`;
            options = [
              `${surah.verses} آية (الإجابة الصحيحة)`,
              `${surah.verses + prng.nextInt(3, 12)} آية`,
              `${Math.max(4, surah.verses - prng.nextInt(2, 6))} آية`,
              `${surah.verses + prng.nextInt(15, 30)} آية`
            ];
            explanation = `سورةُ ${surah.nameAr} المباركة تتكون من ${surah.verses} آية من كلام رب العالمين.`;
          } else {
            questionText = `How many verses (ayahs) are contained in Surah (${surah.nameEn})?`;
            options = [
              `${surah.verses} verses`,
              `${surah.verses + prng.nextInt(2, 10)} verses`,
              `${Math.max(3, surah.verses - prng.nextInt(2, 7))} verses`,
              `${surah.verses + prng.nextInt(15, 30)} verses`
            ];
            explanation = `Surah ${surah.nameEn} contains exactly ${surah.verses} verses (ayahs).`;
          }
        } else if (style === 2) {
          // Surah Type (Meccan vs Medinan)
          if (langOfGeneration === "ku") {
            questionText = `ئایا سورەتی پیرۆزی (${surah.nameKu}) سورەتێکی مەککییە یان مەدەنی؟`;
            options = [
              `سورەتێکی ${surah.typeKu}یە`,
              `سورەتێکی پێچەوانەی ${surah.typeKu === "مەککی" ? "مەککی" : "مەدەنی"}یە`,
              `بەشێک مەککی و بەشێکی دیکەی مەدەنییە`,
              `هیچیان`
            ];
            explanation = `سورەتی پیرۆزی ${surah.nameKu} وەک حوکمی دروست بەڕای زانایان سورەتێکی ${surah.typeKu}یە.`;
          } else if (langOfGeneration === "ar") {
            questionText = `هل تُعد سورة (${surah.nameAr}) المباركة سورة مكية أم مدنية؟`;
            options = [
              `سورة ${surah.typeAr}`,
              `سورة تعاكس المدلو ${surah.typeAr === "مكية" ? "مدنية" : "مكية"}`,
              `نزلت مناصفة بين مكة والمدينة`,
              `لا توجد إجابة قاطعة`
            ];
            explanation = `سورةُ ${surah.nameAr} نزلت على قلب النبي الأكرم وهي سورة ${surah.typeAr}.`;
          } else {
            questionText = `Is Surah (${surah.nameEn}) classified as a Meccan or Medinan revelation?`;
            options = [
              `It is a ${surah.typeEn} Surah`,
              `It is a ${surah.typeEn === "Meccan" ? "Medinan" : "Meccan"} Surah`,
              `It is of dynamic mixed origin`,
              `Unknown classification`
            ];
            explanation = `Surah ${surah.nameEn} is classified as a ${surah.typeEn} Surah by scholars.`;
          }
        } else {
          // Surah identity matches verse code
          if (langOfGeneration === "ku") {
            questionText = `کەم لەم سورەتە پیرۆزانە خاوەن ڕیزبەندی یان پێکهاتەی پیرۆزی ${surah.verses} ئایەتییە؟`;
            options = [
              `سورەتی ${surah.nameKu}`,
              `سورەتی ${distractors[0].nameKu}`,
              `سورەتی ${distractors[1].nameKu}`,
              `سورەتی ${distractors[2].nameKu}`
            ];
            explanation = `تەنها سورەتی پیرۆزی ${surah.nameKu} لە نێوان چواردەورەکاندا خاوەن ${surah.verses} ئایەتە.`;
          } else if (langOfGeneration === "ar") {
            questionText = `أيٌ من هذه السور الشريفة المباركة تحتوي على ${surah.verses} آية تماماً؟`;
            options = [
              `سورة ${surah.nameAr}`,
              `سورة ${distractors[0].nameAr}`,
              `سورة ${distractors[1].nameAr}`,
              `سورة ${distractors[2].nameAr}`
            ];
            explanation = `سورةُ ${surah.nameAr} هي السورة التي يبلغ عدد كلياتها من الآيات ${surah.verses} آية.`;
          } else {
            questionText = `Which of the following Holy Surahs contains exactly ${surah.verses} verses?`;
            options = [
              `Surah ${surah.nameEn}`,
              `Surah ${distractors[0].nameEn}`,
              `Surah ${distractors[1].nameEn}`,
              `Surah ${distractors[2].nameEn}`
            ];
            explanation = `Only Surah ${surah.nameEn} has a length of exactly ${surah.verses} verses.`;
          }
        }

        // Shuffle options and find the correct index dynamically
        const correctVal = options[0];
        options = prng.shuffle(options);
        correctIndex = options.indexOf(correctVal);

      } else if (catId === "names_of_allah") {
        const name = prng.pick(ALLAH_NAMES);
        const distractors = prng.shuffle(ALLAH_NAMES.filter(n => n.ar !== name.ar)).slice(0, 3);

        const style = prng.pick([1, 2]);

        if (style === 1) {
          // Question: What is meaning of Name
          if (langOfGeneration === "ku") {
            questionText = `مانا و تەفسیری ناوی پیرۆزی خودا (${name.ar}) چی دەگەیەنێت؟`;
            options = [
              name.ku,
              distractors[0].ku,
              distractors[1].ku,
              distractors[2].ku
            ];
            explanation = `مانای پێناسەکراوی ڕاستەقینە بۆ ناوی پیرۆزی (${name.ar}) بریتییە لە: ${name.ku}.`;
          } else if (langOfGeneration === "ar") {
            questionText = `ما هو المعنى الشرعي والعقائدي لاسم الله الحسنى المستنير (${name.ar})؟`;
            options = [
              name.ar === "القدوس" ? "المنزه البالغ القداسة عن كل نقيصة" : `${name.ku} (بلسان عربي فصيح)`,
              name.ar === "القدوس" ? "المنزه البالغ النعمة والعدل والشدة" : `${distractors[0].ku} (أثر المعنى)`,
              "المعين في الحرب والسلم والرزق الحرام",
              "المحيي والمميت للجماد فقط"
            ];
            // Fix options to be high quality Arabic representations
            options = [
              `الموصوف بـ: ${name.en === "The Creator" ? "الخالق البارئ الموجد من العدم" : name.en === "The Loving" ? "الودود المحب لعباده المؤمنين" : name.en === "The All-Wise" ? "ذو الحكمة البالغة في تدبير العالم" : "الكمال والصفات العليا اللائقة بجلاله"}`,
              `الموصوف بـ: ${distractors[0].en === "The Creator" ? "الخالق البارئ الموجد من العدم" : distractors[0].en === "The Loving" ? "الودود المحب لعباده المؤمنين" : distractors[0].en === "The All-Wise" ? "ذو الحكمة البالغة في تدبير العالم" : "المستحق للحمد الفائض فقط"}`,
              "صاحب الأسباب المخفية والرزق المحدود للثقلين",
              "المنزه الكلي عن الزوال والنقص الحسي"
            ];
            explanation = `الاسم المشرق الشريف (${name.ar}) يدل بوضوح على كمال صفاته وتدبيره للأمور.`;
          } else {
            questionText = `What is the spiritual meaning and definition of the beautiful Name of Allah (${name.ar})?`;
            options = [
              name.en,
              distractors[0].en,
              distractors[1].en,
              distractors[2].en
            ];
            explanation = `The divine Name ${name.ar} correlates perfectly with: ${name.en}.`;
          }
        } else {
          // Question: Identify name from meaning
          if (langOfGeneration === "ku") {
            questionText = `ئەو ناوە پیرۆزەی خودا کامەیە کە بە مانای (${name.ku}) دێت؟`;
            options = [
              `ناوی پیرۆزی (${name.ar})`,
              `ناوی پیرۆزی (${distractors[0].ar})`,
              `ناوی پیرۆزی (${distractors[1].ar})`,
              `ناوی پیرۆزی (${distractors[2].ar})`
            ];
            explanation = `تەنها ناوی پیرۆزی (${name.ar})یە کە بە تەواوی هاوتای ئەم مانا نایابەیە.`;
          } else if (langOfGeneration === "ar") {
            questionText = `أيٌ من أسماء المولى جل جلاله الآتية يدل على صفة القدرة والحكمة والرحمة في: (${name.en})؟`;
            options = [
              `الاسم الشريف (${name.ar})`,
              `الاسم الشريف (${distractors[0].ar})`,
              `الاسم الشريف (${distractors[1].ar})`,
              `الاسم الشريف (${distractors[2].ar})`
            ];
            explanation = `الاسم القدسي الشريف الذي يطابق هذا المدلول الفاخر هو (${name.ar}).`;
          } else {
            questionText = `Which gorgeous divine Name matches the attributes of: "${name.en}"?`;
            options = [
              name.ar,
              distractors[0].ar,
              distractors[1].ar,
              distractors[2].ar
            ];
            explanation = `The Name (${name.ar}) signifies: "${name.en}".`;
          }
        }

        const correctVal = options[0];
        options = prng.shuffle(options);
        correctIndex = options.indexOf(correctVal);

      } else if (catId === "battles") {
        const battle = prng.pick(BATTLES_DATA);
        const distractors = prng.shuffle(BATTLES_DATA.filter(b => b.nameAr !== battle.nameAr)).slice(0, 3);

        const style = prng.pick([1, 2, 3]);

        if (style === 1) {
          // Hijri Year of Battle
          if (langOfGeneration === "ku") {
            questionText = `غەزا یان جەنگی پیرۆزی (${battle.nameKu}) لە چ ساڵێکی کۆچیدا (هجری) ڕوویدا؟`;
            options = [
              `ساڵی ${battle.year}ی کۆچی`,
              `ساڵی ${battle.year + 2}ی کۆچی`,
              `ساڵی ${Math.max(1, battle.year - 1)}ی کۆچی`,
              `ساڵی ${battle.year + 4}ی کۆچی`
            ];
            explanation = `غەزا یان ڕووداو مەزنی ${battle.nameKu} بەپێی ڕای سەرجەم مێژوونووسان لە ساڵی ${battle.year}ی کۆچیدا بووە.`;
          } else if (langOfGeneration === "ar") {
            questionText = `في أي سنة هجرية مباركة جرت أحداث معركة/غزوة (${battle.nameAr}) المباركة؟`;
            options = [
              `العام ${battle.year} للهجرة`,
              `العام ${battle.year + 1} للهجرة`,
              `العام ${Math.max(1, battle.year - 2)} للهجرة`,
              `العام ${battle.year + 3} للهجرة`
            ];
            explanation = `جرت أحداث غزوة/معركة ${battle.nameAr} في السنة ${battle.year} من هجرة المصطفى صلى الله عليه وسلم.`;
          } else {
            questionText = `In which Hijri (Islamic calendar) year did the Battle of (${battle.nameEn}) take place?`;
            options = [
              `Year ${battle.year} A.H.`,
              `Year ${battle.year + 2} A.H.`,
              `Year ${Math.max(1, battle.year - 1)} A.H.`,
              `Year ${battle.year + 3} A.H.`
            ];
            explanation = `The monumental Battle of ${battle.nameEn} occurred in the year ${battle.year} after Hijra.`;
          }
        } else if (style === 2) {
          // Leader or Hero
          if (langOfGeneration === "ku") {
            questionText = `کێ فەرماندەیی یان دەوری سەرەکی پاڵەوانێتی هەبوو لە جەنگی (${battle.nameKu})دا؟`;
            options = [
              battle.leaderKu,
              distractors[0].leaderKu,
              distractors[1].leaderKu,
              distractors[2].leaderKu
            ];
            explanation = `لە دەنگ و مێژووی جەنگی ${battle.nameKu}، فەرماندەیی و پاڵەوانی نێو جەنگەکە بریتی بوو لە: ${battle.leaderKu}.`;
          } else if (langOfGeneration === "ar") {
            questionText = `من الذي حمل الراية أو قاد المسلمين بكفاءة عسكرية في معركة (${battle.nameAr})؟`;
            options = [
              battle.leaderAr,
              distractors[0].leaderAr,
              distractors[1].leaderAr,
              distractors[2].leaderAr
            ];
            explanation = `القيادة الحكيمة لمجاهدين الإسلام في معركة ${battle.nameAr} كانت ممثلة بـ: ${battle.leaderAr}.`;
          } else {
            questionText = `Who held the lead command or played a vital military role in the Battle of (${battle.nameEn})?`;
            options = [
              battle.leaderEn,
              distractors[0].leaderEn,
              distractors[1].leaderEn,
              distractors[2].leaderEn
            ];
            explanation = `In the Battle of ${battle.nameEn}, key leadership and courage came notably from: ${battle.leaderEn}.`;
          }
        } else {
          // Outcome
          if (langOfGeneration === "ku") {
            questionText = `ئەنجام و دەسکەوتی سەرەکی جەنگ یان غەزای (${battle.nameKu}) چی بوو بۆ سوپای ئیسلام؟`;
            options = [
              battle.outcomeKu,
              distractors[0].outcomeKu,
              distractors[1].outcomeKu,
              distractors[2].outcomeKu
            ];
            explanation = `جەنگی ${battle.nameKu} کۆتایی هات بە: ${battle.outcomeKu}.`;
          } else if (langOfGeneration === "ar") {
            questionText = `ما هي النتيجة العسكرية أو العاقبة الاستراتيجية الكبرى لمعركة (${battle.nameAr})؟`;
            options = [
              battle.outcomeAr,
              distractors[0].outcomeAr,
              distractors[1].outcomeAr,
              distractors[2].outcomeAr
            ];
            explanation = `سجل التاريخ معركة ${battle.nameAr} بأنها أسفرت بفضل الله وتدبيره عن: ${battle.outcomeAr}.`;
          } else {
            questionText = `What was the primary outcome or strategic consequence of the Battle of (${battle.nameEn})?`;
            options = [
              battle.outcomeEn,
              distractors[0].outcomeEn,
              distractors[1].outcomeEn,
              distractors[2].outcomeEn
            ];
            explanation = `The historic Battle of ${battle.nameEn} concluded with: ${battle.outcomeEn}.`;
          }
        }

        const correctVal = options[0];
        options = prng.shuffle(options);
        correctIndex = options.indexOf(correctVal);

      } else if (catId === "sahaba") {
        const sahabi = prng.pick(SAHABA_DATA);
        const distractors = prng.shuffle(SAHABA_DATA.filter(s => s.nameAr !== sahabi.nameAr)).slice(0, 3);

        const style = prng.pick([1, 2]);

        if (style === 1) {
          // Famous Title
          if (langOfGeneration === "ku") {
            questionText = `هاوەڵی بەڕێز (${sahabi.nameKu}) زیاتر بە چ نازناوێکی مێژوویی ناوازە دەسەلمێنرێت؟`;
            options = [
              sahabi.titleKu,
              distractors[0].titleKu,
              distractors[1].titleKu,
              distractors[2].titleKu
            ];
            explanation = `${sahabi.nameKu} جەختکراوەتەوە کە بە نازناوی (${sahabi.titleKu}) لە سەردەمی بانگەوازدا ناونراوە.`;
          } else if (langOfGeneration === "ar") {
            questionText = `بماذا لُقِّب الصحابي الجليل المفدى (${sahabi.nameAr}) من رسول الله صلى الله عليه وسلم؟`;
            options = [
              sahabi.titleAr,
              distractors[0].titleAr,
              distractors[1].titleAr,
              distractors[2].titleAr
            ];
            explanation = `الصحابي المعطاء ${sahabi.nameAr} يُعرف بلقبه الزاهي الشهير وهو (${sahabi.titleAr}).`;
          } else {
            questionText = `Which honorable title or reference is associated with the great companion (${sahabi.nameEn})?`;
            options = [
              sahabi.titleEn,
              distractors[0].titleEn,
              distractors[1].titleEn,
              distractors[2].titleEn
            ];
            explanation = `${sahabi.nameEn} holds the famous title: "${sahabi.titleEn}".`;
          }
        } else {
          // Distinctive Role/Action
          if (langOfGeneration === "ku") {
            questionText = `کام یەک لە کار یان فەزڵە نایابەکان بە تایبەت سەر بە ژیاننامەی هاوەڵ (${sahabi.nameKu})یە؟`;
            options = [
              sahabi.roleKu,
              distractors[0].roleKu,
              distractors[1].roleKu,
              distractors[2].roleKu
            ];
            explanation = `ژیانی پڕ فەخری ${sahabi.nameKu} مێژوویەکی زێڕینی هەیە چونکە: ${sahabi.roleKu}.`;
          } else if (langOfGeneration === "ar") {
            questionText = `ما هو الأثر المبارك أو الدور التاريخي المشهود الذي انفرد به الصحابي (${sahabi.nameAr}) رضي الله عنه؟`;
            options = [
              sahabi.roleAr,
              distractors[0].roleAr,
              distractors[1].roleAr,
              distractors[2].roleAr
            ];
            explanation = `إن الدور البارز والمأثور للصحابي البطل ${sahabi.nameAr} تجسد في: ${sahabi.roleAr}.`;
          } else {
            questionText = `Which historical achievement or sacred role in Islamic history is attributed to (${sahabi.nameEn})?`;
            options = [
              sahabi.roleEn,
              distractors[0].roleEn,
              distractors[1].roleEn,
              distractors[2].roleEn
            ];
            explanation = `The legacy of ${sahabi.nameEn} is defined by: ${sahabi.roleEn}.`;
          }
        }

        const correctVal = options[0];
        options = prng.shuffle(options);
        correctIndex = options.indexOf(correctVal);

      } else if (catId === "prophets") {
        const prophet = prng.pick(PROPHETS_DATA);
        const distractors = prng.shuffle(PROPHETS_DATA.filter(p => p.nameAr !== prophet.nameAr)).slice(0, 3);

        const style = prng.pick([1, 2, 3]);

        if (style === 1) {
          // Miracle (پەرجوو)
          if (langOfGeneration === "ku") {
            questionText = `پەرجوو یان سەرەکیترین معجزەی پێغەمبەر (${prophet.nameKu}) چی بوو لەبەردەم گەلەکەیدا؟`;
            options = [
              prophet.miracleKu,
              distractors[0].miracleKu,
              distractors[1].miracleKu,
              distractors[2].miracleKu
            ];
            explanation = `معجزەی پایەدار و گەورەی حەزرەتی ${prophet.nameKu} کاتێک ڕووبەڕووی بێ بڕواکان دەبووەوە بریتی بوو لە: ${prophet.miracleKu}.`;
          } else if (langOfGeneration === "ar") {
            questionText = `ما هي المعجزة الإلهية الباهرة والخارقة للعادة التي أيّد الله بها نبيه (${prophet.nameAr}) عليه السلام؟`;
            options = [
              prophet.miracleAr,
              distractors[0].miracleAr,
              distractors[1].miracleAr,
              distractors[2].miracleAr
            ];
            explanation = `نصر الله سبحانه وتعالى نبيه ورسوله الكريم ${prophet.nameAr} بمعجزته الباهرة: ${prophet.miracleAr}.`;
          } else {
            questionText = `Which notable divine miracle (mo'jizah) was bestowed upon Prophet (${prophet.nameEn})?`;
            options = [
              prophet.miracleEn,
              distractors[0].miracleEn,
              distractors[1].miracleEn,
              distractors[2].miracleEn
            ];
            explanation = `Prophet ${prophet.nameEn} was supported by God with the following miracle: ${prophet.miracleEn}.`;
          }
        } else if (style === 2) {
          // Title (نازناو)
          if (langOfGeneration === "ku") {
            questionText = `ڕێز و نازناوی پێغەمبەری خودا (${prophet.nameKu}) کە ناسراوە پێی چییە؟`;
            options = [
              prophet.titleKu,
              distractors[0].titleKu,
              distractors[1].titleKu,
              distractors[2].titleKu
            ];
            explanation = `حەزرەتی ${prophet.nameKu} لە نێوان پێغەمبەراندا بە نازناوی بەقەدری (${prophet.titleKu}) ناسراوە.`;
          } else if (langOfGeneration === "ar") {
            questionText = `بماذا لُقِّب النبي الكريم والرسول المصطفى (${prophet.nameAr}) في نصوص التنزيل والسير العطرة؟`;
            options = [
              prophet.titleAr,
              distractors[0].titleAr,
              distractors[1].titleAr,
              distractors[2].titleAr
            ];
            explanation = `يُلقّب نبي الله ورسوله ${prophet.nameAr} بلقبه الجليل الشفاف وهو: (${prophet.titleAr}).`;
          } else {
            questionText = `What is the noble covenant title historically attached to Prophet (${prophet.nameEn})?`;
            options = [
              prophet.titleEn,
              distractors[0].titleEn,
              distractors[1].titleEn,
              distractors[2].titleEn
            ];
            explanation = `Prophet ${prophet.nameEn} is spiritually recognized by the title: "${prophet.titleEn}".`;
          }
        } else {
          // Identify Prophet from title
          if (langOfGeneration === "ku") {
            questionText = `کام یەک لە پێغەمبەرانی خودا خاوەن نازناو یان سیفەتی بەرز پێپێدراوی (${prophet.titleKu})یە؟`;
            options = [
              `حەزرەتی ${prophet.nameKu}`,
              `حەزرەتی ${distractors[0].nameKu}`,
              `حەزرەتی ${distractors[1].nameKu}`,
              `حەزرەتی ${distractors[2].nameKu}`
            ];
            explanation = `تەنها حەزرەتی ${prophet.nameKu}یە کە پێی دەوترێت ${prophet.titleKu} و خەڵاتی بێوێنە کراوە.`;
          } else if (langOfGeneration === "ar") {
            questionText = `من هو النبي والرسول الكريم الموصوف في مأثور القول والقرآن بـ (${prophet.titleAr})؟`;
            options = [
              `نبي الله ${prophet.nameAr} عليه السلام`,
              `نبي الله ${distractors[0].nameAr} عليه السلام`,
              `نبي الله ${distractors[1].nameAr} عليه السلام`,
              `نبي الله ${distractors[2].nameAr} عليه السلام`
            ];
            explanation = `النبي الكريم كليم المدلول والذي يُدعى بـ (${prophet.titleAr}) هو ${prophet.nameAr} عليه السلام.`;
          } else {
            questionText = `Which prophet of Allah is referred to as the "${prophet.titleEn}"?`;
            options = [
              `Prophet ${prophet.nameEn}`,
              `Prophet ${distractors[0].nameEn}`,
              `Prophet ${distractors[1].nameEn}`,
              `Prophet ${distractors[2].nameEn}`
            ];
            explanation = `Prophet ${prophet.nameEn} is uniquely referred to by early scholars and Quran text as: ${prophet.titleEn}.`;
          }
        }

        const correctVal = options[0];
        options = prng.shuffle(options);
        correctIndex = options.indexOf(correctVal);

      } else { // TAJWEED (تەجوید)
        const rule = prng.pick(TAJWEED_RULES);
        const distractors = prng.shuffle(TAJWEED_RULES.filter(r => r.nameAr !== rule.nameAr)).slice(0, 3);

        const style = prng.pick([1, 2, 3]);

        if (style === 1) {
          // Question about letters in of rule
          if (langOfGeneration === "ku") {
            questionText = `پیتەکانی حوکم یان دەستووری تەجویدی (${rule.nameKu}) کام پیتانەن لەم کۆمەڵانە؟`;
            options = [
              `پیتەکانی (${rule.letters})`,
              `پیتەکانی (${distractors[0].letters})`,
              `پیتەکانی (${distractors[1].letters})`,
              `پیتەکانی (${distractors[2].letters})`
            ];
            explanation = `حوکمی دروستی ${rule.nameKu} پێکدێت لە کۆمەڵە پیتەکانی (${rule.letters}).`;
          } else if (langOfGeneration === "ar") {
            questionText = `ما هي حروف الحكم التجويدي المبارك (${rule.nameAr}) عند تلاوة آيات الذكر الحكيم؟`;
            options = [
              `الحروف (${rule.letters})`,
              `الحروف (${distractors[0].letters})`,
              `الحروف (${distractors[1].letters})`,
              `الحروف (${distractors[2].letters})`
            ];
            explanation = `يشتمل حكم ${rule.nameAr} في التجويد والقراءات على الحروف الآتية: (${rule.letters}).`;
          } else {
            questionText = `What are the letters belonging to the Tajweed rule of (${rule.nameEn})?`;
            options = [
              `Letters (${rule.letters})`,
              `Letters (${distractors[0].letters})`,
              `Letters (${distractors[1].letters})`,
              `Letters (${distractors[2].letters})`
            ];
            explanation = `The letters for the rule of ${rule.nameEn} are: (${rule.letters}).`;
          }
        } else if (style === 2) {
          // Amount of letters
          if (langOfGeneration === "ku") {
            questionText = `ژمارەی پیتە هەمیشەییەکانی حوکمی تەجویدی تلاوەتی (${rule.nameKu}) چەند پیتن؟`;
            options = [
              `${rule.count} پیت`,
              `${rule.count + 2} پیت`,
              `${Math.max(1, rule.count - 1)} پیت`,
              `${rule.count + 4} پیت`
            ];
            explanation = `حوکم یان دەستووری ${rule.nameKu} بە گشتی خاوەنی تەنها ${rule.count} پیتی پاڵپشتیکراوە.`;
          } else if (langOfGeneration === "ar") {
            questionText = `كم يبلغ عدد كليات الحروف الهجائية المخصصة لحكم (${rule.nameAr}) في التجويد؟`;
            options = [
              `${rule.count} حروف/حرف`,
              `${rule.count + 1} حروف`,
              `${Math.max(1, rule.count - 2)} حروف`,
              `${rule.count + 3} حروف`
            ];
            explanation = `حكمُ ${rule.nameAr} يستند كلياً في الترتيل والتقطيع الصوتي على مخرج ${rule.count} حرفاً.`;
          } else {
            questionText = `How many Arabic alphabet letters are associated with the Tajweed rule of (${rule.nameEn})?`;
            options = [
              `${rule.count} letters`,
              `${rule.count + 2} letters`,
              `${Math.max(1, rule.count - 1)} letters`,
              `${rule.count + 3} letters`
            ];
            explanation = `The rule ${rule.nameEn} applies specifically to ${rule.count} letters in recitation.`;
          }
        } else {
          // Rule definition explanation
          if (langOfGeneration === "ku") {
            questionText = `مەبەست و ثەباتی لەرەلەری ڕستەی تەجویدی چییە ک لە دۆخی (${rule.nameKu})دا دەردەکەوێت؟`;
            options = [
              rule.explanationKu,
              distractors[0].explanationKu,
              distractors[1].explanationKu,
              distractors[2].explanationKu
            ];
            explanation = `یاسای ${rule.nameKu}: ${rule.explanationKu}`;
          } else if (langOfGeneration === "ar") {
            questionText = `ما هو الوصف والتعريف الدقيق في منظومات الترتيل لمفهوم (${rule.nameAr})؟`;
            options = [
              rule.explanationAr,
              distractors[0].explanationAr,
              distractors[1].explanationAr,
              distractors[2].explanationAr
            ];
            explanation = `تعريفُ ${rule.nameAr} المجمع عليه هو: ${rule.explanationAr}`;
          } else {
            questionText = `Which description defines the Tajweed concept of "${rule.nameEn}"?`;
            options = [
              rule.explanationEn,
              distractors[0].explanationEn,
              distractors[1].explanationEn,
              distractors[2].explanationEn
            ];
            explanation = `The Tajweed rule of ${rule.nameEn} stands for: ${rule.explanationEn}`;
          }
        }

        const correctVal = options[0];
        options = prng.shuffle(options);
        correctIndex = options.indexOf(correctVal);
      }

      // Append new unique synthesized question structure
      boosted.push({
        id: qId,
        categoryId: catId,
        questionText,
        options,
        correctIndex,
        explanation,
        isUserAdded: true // To let them count towards milestone stats or reset easily
      });

      addedCount++;
    }
  });

  return boosted;
}
