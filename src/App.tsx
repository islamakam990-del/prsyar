import React, { useState, useEffect } from "react";
import { INITIAL_CATEGORIES, INITIAL_QUESTIONS } from "./data";
import { Category, Question } from "./types";
import HomeView from "./components/HomeView";
import QuizView from "./components/QuizView";
import AdminView from "./components/AdminView";
import { 
  Home, 
  Settings, 
  Moon, 
  Sun, 
  BookOpen, 
  HelpCircle, 
  Sparkles,
  RefreshCw,
  Globe,
  ChevronDown
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { translations, Language } from "./utils/translations";
import { boostQuestionsTo500 } from "./utils/questionBooster";

export default function App() {
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  
  // Navigation: "home" | "quiz" | "admin"
  const [currentView, setCurrentView] = useState<"home" | "quiz" | "admin" >("home");
  
  // Language tracking: "ku" | "ar" | "en"
  const [lang, setLang] = useState<Language>(() => {
    const cached = localStorage.getItem("islamic_quiz_preferred_lang") as Language;
    return cached === "ku" || cached === "ar" || cached === "en" ? cached : "ku";
  });
  
  // Stats per category: Record<catId, { completedCount, highScore }>
  const [categoryStats, setCategoryStats] = useState<Record<string, { completedCount: number; highScore: number }>>({});
  
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Translate dictionaries
  const t = translations[lang] || translations.ku;
  const isRtl = lang === "ku" || lang === "ar";

  // Initialize questions and stats from localStorage
  useEffect(() => {
    // 1. Get questions (fallback to initial hardcoded questions)
    const storedQuestions = localStorage.getItem("kurdish_islamic_quiz_questions");
    if (storedQuestions) {
      try {
        setQuestions(JSON.parse(storedQuestions));
      } catch (e) {
        setQuestions(INITIAL_QUESTIONS);
      }
    } else {
      setQuestions(INITIAL_QUESTIONS);
      localStorage.setItem("kurdish_islamic_quiz_questions", JSON.stringify(INITIAL_QUESTIONS));
    }

    // 2. Get category stats
    const storedStats = localStorage.getItem("kurdish_islamic_quiz_stats");
    if (storedStats) {
      try {
        setCategoryStats(JSON.parse(storedStats));
      } catch (e) {
        setCategoryStats({});
      }
    }
    
    // 3. Dark mode theme sync
    const lastTheme = localStorage.getItem("kurdish_islamic_quiz_theme");
    if (lastTheme === "dark") {
      setIsDarkMode(true);
      document.documentElement.classList.add("dark");
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove("dark");
    }
  }, []);

  // Update localStorage when questions changes
  const saveQuestionsToStorage = (newQuestions: Question[]) => {
    setQuestions(newQuestions);
    localStorage.setItem("kurdish_islamic_quiz_questions", JSON.stringify(newQuestions));
  };

  // Toggle Dark Mode
  const handleToggleTheme = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("kurdish_islamic_quiz_theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("kurdish_islamic_quiz_theme", "light");
    }
  };

  // Change active language
  const handleLanguageChange = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem("islamic_quiz_preferred_lang", newLang);
  };

  // Select Category to start quiz
  const handleSelectCategory = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setCurrentView("quiz");
  };

  // Reset saved progress completely
  const handleResetProgress = () => {
    if (confirm(t.resetConfirm)) {
      setCategoryStats({});
      localStorage.removeItem("kurdish_islamic_quiz_stats");
      alert(t.resetSuccess);
    }
  };

  // Quiz end callback
  const handleFinishQuiz = (score: number) => {
    if (!selectedCategoryId) return;

    const currentStats = categoryStats[selectedCategoryId] || { completedCount: 0, highScore: 0 };
    const newStats = {
      completedCount: currentStats.completedCount + 1,
      highScore: Math.max(currentStats.highScore, score)
    };

    const updatedStats = {
      ...categoryStats,
      [selectedCategoryId]: newStats
    };

    setCategoryStats(updatedStats);
    localStorage.setItem("kurdish_islamic_quiz_stats", JSON.stringify(updatedStats));
  };

  // Actions: Add hand-crafted or AI-generated question
  const handleAddQuestion = (newQuestion: Question) => {
    const updated = [newQuestion, ...questions];
    saveQuestionsToStorage(updated);
  };

  // Action: Delete question from library
  const handleDeleteQuestion = (id: string) => {
    const updated = questions.filter(q => q.id !== id);
    saveQuestionsToStorage(updated);
  };

  // Action: Bulk Import backing JSON questions data
  const handleImportQuestions = (imported: Question[]) => {
    const existingIds = new Set(questions.map(q => q.id));
    // filter duplicates
    const uniqueImported = imported.filter(q => !existingIds.has(q.id));
    const updated = [...uniqueImported, ...questions];
    saveQuestionsToStorage(updated);
  };

  // Action: Dynamic 500 questions booster per category
  const handleBoostTo500 = () => {
    const updated = boostQuestionsTo500(lang, questions);
    saveQuestionsToStorage(updated);
    
    if (lang === "ku") {
      alert("سەرکەوتوو بوو! سەرجەم بەشەکان بە سەرکەوتوویی کران بە ٥٠٠ پرسیاری زۆر بەپێز و وەڵامدار بە یەک کلیک!");
    } else if (lang === "ar") {
      alert("تمت العملية بنجاح! تم تعبئة كافة الأقسام بـ ٥٠٠ سؤال رفيع وممتاز بضغطة واحدة!");
    } else {
      alert("Success! All categories have been successfully boosted with high-quality generated questions to reach exactly 500 questions!");
    }
  };

  const activeCategory = selectedCategoryId ? categories.find(c => c.id === selectedCategoryId) : null;
  const activeQuestions = selectedCategoryId ? questions.filter(q => q.categoryId === selectedCategoryId) : [];

  return (
    <div 
      className={`min-h-screen ${isDarkMode ? "bg-slate-950 text-white" : "bg-slate-50 text-slate-900"} font-sans transition-colors duration-300 flex flex-col`}
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* Top Application Bar */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 transition-colors">
        <div className={`max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-4 ${isRtl ? "flex-row" : "flex-row-reverse"}`}>
          
          {/* Logo & localized title */}
          <div 
            className={`flex items-center gap-2.5 cursor-pointer selection:bg-transparent ${isRtl ? "text-right" : "text-left"}`}
            onClick={() => {
              setSelectedCategoryId(null);
              setCurrentView("home");
            }}
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-extrabold text-base shadow-md shrink-0">
              🕌
            </div>
            <div>
              <span className="text-sm font-black block text-slate-800 dark:text-white leading-none tracking-tight">{t.appName}</span>
              <span className="text-[10px] text-slate-400 font-bold shrink-0 leading-relaxed block mt-0.5">{t.appSubtitle}</span>
            </div>
          </div>

          {/* Controls right side */}
          <div className={`flex items-center gap-2 ${isRtl ? "flex-row" : "flex-row-reverse"}`}>
            
            {/* Global Language Selector Dropdown Picker */}
            <div className="relative group shrink-0">
              <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 transition-all font-bold text-xs text-slate-700 dark:text-slate-300 select-none border border-slate-200/10 cursor-pointer">
                <Globe className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{lang === "ku" ? "Kurdî" : lang === "ar" ? "العربية" : "English"}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </div>
              <select
                value={lang}
                onChange={(e) => handleLanguageChange(e.target.value as Language)}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full font-sans"
              >
                <option value="ku">Kurdî (کوردی)</option>
                <option value="ar">العربية (Arabic)</option>
                <option value="en">English</option>
              </select>
            </div>

            {/* Reset Progress Action */}
            <button
              onClick={handleResetProgress}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer border border-transparent"
              title={t.resetProgress}
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            {/* Dark Mode toggle bar */}
            <button
              onClick={handleToggleTheme}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-yellow-400 transition-all cursor-pointer border border-transparent"
              title={isDarkMode ? "ڕووناکی" : "تاریکی"}
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

          </div>
        </div>
      </header>

      {/* Primary Container View Wrapper */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 pt-6 pb-28">
        <AnimatePresence mode="wait">
          {currentView === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <HomeView
                categories={categories}
                questions={questions}
                categoryStats={categoryStats}
                onSelectCategory={handleSelectCategory}
                onNavigateToAdmin={() => setCurrentView("admin")}
                onBoostTo500={handleBoostTo500}
                lang={lang}
              />
            </motion.div>
          )}

          {currentView === "quiz" && activeCategory && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <QuizView
                category={activeCategory}
                questions={activeQuestions}
                onFinishQuiz={handleFinishQuiz}
                onGoBack={() => {
                  setSelectedCategoryId(null);
                  setCurrentView("home");
                }}
                lang={lang}
              />
            </motion.div>
          )}

          {currentView === "admin" && (
            <motion.div
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <AdminView
                categories={categories}
                questions={questions}
                onAddQuestion={handleAddQuestion}
                onDeleteQuestion={handleDeleteQuestion}
                onImportQuestions={handleImportQuestions}
                onBoostTo500={handleBoostTo500}
                onGoBack={() => setCurrentView("home")}
                lang={lang}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating Bottom Tab bar - perfectly matches user's provided visual screenshot style! */}
      {currentView !== "quiz" && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-100 dark:border-slate-800 transition-all shadow-lg shadow-black/10 py-2.5">
          <div className="max-w-md mx-auto grid grid-cols-2 gap-2 px-6">
            
            {/* Left Button Tab: Admin/Settings */}
            <button
              onClick={() => setCurrentView("admin")}
              className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all cursor-pointer ${
                currentView === "admin"
                  ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20 font-black"
                  : "text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-bold"
              }`}
            >
              <Settings className={`w-5 h-5 mb-1 ${currentView === "admin" ? "animate-spin-slow text-emerald-600" : ""}`} />
              <span className="text-[11px] font-sans">{t.settings}</span>
            </button>

            {/* Right Button Tab: Home */}
            <button
              onClick={() => setCurrentView("home")}
              className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all cursor-pointer ${
                currentView === "home"
                  ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20 font-black"
                  : "text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 font-bold"
              }`}
            >
              <Home className="w-5 h-5 mb-1" />
              <span className="text-[11px] font-sans">{t.home}</span>
            </button>

          </div>
        </nav>
      )}
    </div>
  );
}
