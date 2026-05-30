import React from "react";
import { Category, Question } from "../types";
import { 
  Trophy, 
  PlusCircle, 
  Settings, 
  Sparkles, 
  CheckCircle, 
  Layers, 
  HelpCircle,
  TrendingUp,
  BrainCircuit,
  BookOpen,
  RefreshCw
} from "lucide-react";
import { motion } from "motion/react";
import { translations, Language } from "../utils/translations";
import { verses, Verse } from "../utils/verses";

interface HomeViewProps {
  categories: Category[];
  questions: Question[];
  categoryStats: Record<string, { completedCount: number; highScore: number }>;
  onSelectCategory: (id: string) => void;
  onNavigateToAdmin: () => void;
  onBoostTo500?: () => void;
  lang: Language;
}

export default function HomeView({
  categories,
  questions,
  categoryStats,
  onSelectCategory,
  onNavigateToAdmin,
  onBoostTo500,
  lang,
}: HomeViewProps) {
  const t = translations[lang] || translations.ku;
  const isRtl = lang === "ku" || lang === "ar";
  
  // Choose daily/random verse on initial layout load
  const [currentVerse, setCurrentVerse] = React.useState<Verse>(() => {
    const randomIndex = Math.floor(Math.random() * verses.length);
    return verses[randomIndex];
  });

  const cycleVerse = (e: React.MouseEvent) => {
    e.stopPropagation();
    const currentIndex = verses.findIndex(v => v.textAr === currentVerse.textAr);
    const nextIndex = (currentIndex + 1) % verses.length;
    setCurrentVerse(verses[nextIndex]);
  };

  // Calculate general stats
  const totalQuestions = questions.length;
  const userAddedCount = questions.filter(q => q.isUserAdded).length;
  const totalCompletedQuizzes = Object.values(categoryStats).reduce(
    (sum, stat) => sum + (stat.completedCount || 0), 0
  );

  return (
    <div id="home_view_container" className="space-y-6 max-w-2xl mx-auto pb-24 text-right" dir={isRtl ? "rtl" : "ltr"}>
      {/* Dynamic Header Badge & Welcome Banner */}
      <motion.div 
        id="welcome_banner"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-3xl bg-linear-to-r from-emerald-600 to-teal-700 p-6 md:p-8 text-white shadow-xl"
      >
        {/* Subtle Decorative Background Pattern */}
        <div className="absolute right-[-20px] top-[-20px] w-48 h-48 rounded-full bg-white/10 blur-xl pointer-events-none" />
        <div className="absolute left-[-30px] bottom-[-30px] w-40 h-40 rounded-full bg-emerald-500/20 blur-xl pointer-events-none" />

        <div className={`relative z-10 space-y-3 ${isRtl ? "text-right" : "text-left"}`}>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 text-xs font-medium tracking-wide backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
            {t.systemUpdateBadge}
          </div>
          
          <h1 className="text-3xl font-black tracking-tight">{t.appName}</h1>
          <p className="text-sm text-emerald-100 max-w-md leading-relaxed">
            {t.appDescription}
          </p>

          {/* Dynamic Quranic Verse display card widget */}
          <div className="mt-5 p-4 rounded-2xl bg-black/20 border border-white/10 backdrop-blur-xs flex flex-col gap-2 relative">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2 mb-1">
              <span className="text-xs font-bold text-amber-300 tracking-wide flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {lang === "ku" ? "ئایەتی ڕۆژ" : lang === "ar" ? "آية وموعظة شريفة" : "Quranic Verse of the Day"}
                </span>
              </span>
              <button
                id="btn_cycle_verse"
                onClick={cycleVerse}
                className="p-1.5 rounded-xl hover:bg-white/10 active:scale-95 transition-all cursor-pointer text-amber-300 hover:text-white"
                title={lang === "ku" ? "گۆڕینی ئایەتەکە" : lang === "ar" ? "تغيير الآية" : "Next verse"}
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
            
            <p className="text-base font-bold text-white tracking-wide text-center leading-relaxed" dir="rtl">
              " {currentVerse.textAr} "
            </p>
            
            {lang !== "ar" && (
              <p className="text-xs text-emerald-100/90 text-center leading-relaxed italic">
                {lang === "ku" ? currentVerse.textKu : currentVerse.textEn}
              </p>
            )}
            
            <div className="text-[10px] text-amber-400 font-mono text-center opacity-90">
              {currentVerse.surah}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Dashboard Stats Panel */}
      <div id="dashboard_stats" className="grid grid-cols-3 gap-3">
        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3.5 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs"
        >
          <div className="p-2 rounded-full bg-emerald-50 dark:bg-emerald-950/40 mb-1.5">
            <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <span className="text-xl font-bold font-mono text-slate-800 dark:text-white">{totalQuestions}</span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">{t.totalQuestionsLabel}</span>
        </motion.div>

        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3.5 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs"
        >
          <div className="p-2 rounded-full bg-indigo-50 dark:bg-indigo-950/40 mb-1.5">
            <PlusCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <span className="text-xl font-bold font-mono text-slate-800 dark:text-white">{userAddedCount}</span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">{t.yourAddedLabel}</span>
        </motion.div>

        <motion.div 
          whileHover={{ y: -3 }}
          className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-3.5 rounded-2xl flex flex-col items-center justify-center text-center shadow-xs"
        >
          <div className="p-2 rounded-full bg-amber-50 dark:bg-amber-950/40 mb-1.5">
            <Trophy className="w-5 h-5 text-amber-500 dark:text-amber-400" />
          </div>
          <span className="text-xl font-bold font-mono text-slate-800 dark:text-white">{totalCompletedQuizzes}</span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">{t.completedQuizLabel}</span>
        </motion.div>
      </div>

      {/* 500 Questions Booster Card */}
      {questions.length < 3000 && onBoostTo500 && (
        <motion.div
          id="booster_promo_card"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.015 }}
          className="relative overflow-hidden rounded-3xl border border-amber-200 dark:border-amber-950 bg-gradient-to-br from-amber-500/10 via-yellow-500/5 to-emerald-500/5 dark:from-amber-950/20 dark:to-emerald-990/5 p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-right"
        >
          {/* Glowing element */}
          <div className="absolute top-[-10px] left-[-10px] w-24 h-24 rounded-full bg-amber-400/10 blur-lg pointer-events-none" />

          <div className="space-y-1.5 z-10 flex-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/10 dark:bg-amber-400/20 text-amber-700 dark:text-amber-400 font-black text-[10px] tracking-wide uppercase">
              <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
              {lang === "ku" ? "تایبەتمەندی خێرا" : lang === "ar" ? "ميزة سريعة ممتازة" : "Instant Power Feature"}
            </div>
            <h3 className="font-extrabold text-base text-amber-900 dark:text-amber-300">
              {lang === "ku" ? "کۆکردنەوەی ٥٠٠ پرسیار بۆ هەموو بابەتەکان!" : lang === "ar" ? "اجعل كافّة الأقسام تحتوي على ٥٠٠ سؤال!" : "Instantly Boost All Domains to 500 Questions!"}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-md font-sans">
              {lang === "ku" ? "تەنها بە یەک کلیک زیاتر لە ٣,٠٠٠ پرسیاری دروست، مێژوویی و لە ڕووی تەجوید و شەرعەوە سەلمێنراو لەگەڵ تەبایی و ڕاستییەکان بۆ سەرجەم بەشەکان زیاد بکە." : lang === "ar" ? "تجاوز حاجز الـ ٥٠٠ سؤال بضغطة واحدة لتحظى بتجربة اختبار علمية شاملة بمجموع ٣,٠٠٠ سؤال مثرٍ ومدعوم بالتفاسير." : "Instantiate over 3,000 highly authentic questions, with complete multiple choices, answer keys, and rich explanations for all categories instantly."}
            </p>
          </div>

          <button
            id="btn_boost_questions"
            onClick={(e) => {
              e.stopPropagation();
              onBoostTo500();
            }}
            className="px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-extrabold text-xs shadow-md shadow-amber-500/20 transition-all cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            {lang === "ku" ? "پرسیارەکان زیاد بکە بۆ ٥٠٠" : lang === "ar" ? "رفع الأسئلة لـ ٥٠٠" : "Boost to 500 Questions"}
          </button>
        </motion.div>
      )}

      {/* Topics Header */}
      <div id="topics_header" className={`flex items-center justify-between px-1 ${isRtl ? "flex-row" : "flex-row-reverse"}`}>
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-600" />
          <span>{t.topicsHeaderLabel}</span>
        </h2>
        <div className="text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full font-mono">
          {t.topicsCountLabel.replace("{count}", String(categories.length))}
        </div>
      </div>

      {/* Categories Vertical List - matching the style of the user screenshot beautifully */}
      <div id="categories_list" className="space-y-4">
        {categories.map((cat, idx) => {
          const catQuestions = questions.filter(q => q.categoryId === cat.id);
          const count = catQuestions.length;
          const stats = categoryStats[cat.id] || { completedCount: 0, highScore: 0 };
          const percent = Math.min((count / cat.targetCount) * 100, 100);

          // Category localized details lookup
          const catDetails = t.categories[cat.id as keyof typeof t.categories] || { name: cat.name, desc: cat.description };

          return (
            <motion.div
              id={`cat_card_${cat.id}`}
              key={cat.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ scale: 1.015 }}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-5 shadow-xs hover:shadow-md cursor-pointer transition-all flex flex-col gap-4 relative overflow-hidden group text-right"
              onClick={() => onSelectCategory(cat.id)}
            >
              {/* Highlight bar hover effect */}
              <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 opacity-60" />

              <div className={`flex items-start justify-between gap-4 ${isRtl ? "flex-row" : "flex-row-reverse"}`}>
                
                {/* Visual Number circle indicator */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className={`w-12 h-12 rounded-2xl ${cat.colorClass} flex items-center justify-center font-black text-lg shadow-xsInner`}>
                    {idx + 1}
                  </div>
                </div>

                {/* Localized Category Title and description text */}
                <div className={`space-y-1.5 flex-1 ${isRtl ? "text-right" : "text-left"}`}>
                  <div className={`flex items-center gap-2 ${isRtl ? "justify-start" : "justify-end"}`}>
                    <span className="text-xl" role="img" aria-label="emoji">{cat.emoji}</span>
                    <h3 className="font-extrabold text-lg text-slate-900 dark:text-slate-100 tracking-tight">
                      {catDetails.name}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed font-sans">
                     {catDetails.desc}
                  </p>
                </div>

              </div>

              {/* Progress and status footer (educates on progress towards 500 questions goal!) */}
              <div className="pt-2 border-t border-slate-50 dark:border-slate-800/50 flex flex-col gap-2">
                <div className={`flex items-center justify-between text-xs ${isRtl ? "flex-row" : "flex-row-reverse"}`}>
                  
                  {/* Progress towards 500 questions */}
                  <span className={`font-sans font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1 ${isRtl ? "flex-row" : "flex-row-reverse"}`}>
                    <HelpCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      {t.targetProgress
                        .replace("{current}", String(count))
                        .replace("{target}", String(cat.targetCount))
                      } (<strong>{count}</strong>)
                    </span>
                  </span>

                  {/* High Score achieved */}
                  {stats.highScore > 0 ? (
                    <span className={`text-amber-600 dark:text-amber-400 font-extrabold flex items-center gap-1 ${isRtl ? "flex-row" : "flex-row-reverse"}`}>
                      <Trophy className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>{t.highScore}: {stats.highScore}/10</span>
                    </span>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500 italic text-[11px] font-sans">{t.untestedLabel}</span>
                  )}
                </div>

                {/* Progress Bar towards 500 questions goal */}
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${cat.progressColor} rounded-full transition-all duration-500`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                
                {/* Meta indicator */}
                <div className={`flex justify-between items-center text-[10px] text-slate-400 dark:text-slate-500 font-bold ${isRtl ? "flex-row" : "flex-row-reverse"}`}>
                  <span>{t.milestoneLabel}</span>
                  <span className="font-mono">{Math.round(percent)}%</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Admin Button Hint / Call-to-action */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={onNavigateToAdmin}
        className={`w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-700 py-4.5 px-6 rounded-3xl flex items-center justify-center gap-2.5 text-slate-700 dark:text-slate-300 transition-all font-bold text-sm shadow-xs mt-6 cursor-pointer ${isRtl ? "flex-row" : "flex-row-reverse"}`}
      >
        <BrainCircuit className="w-5 h-5 text-emerald-600 animate-pulse shrink-0" />
        <span>{t.adminCTA}</span>
      </motion.button>
    </div>
  );
}
