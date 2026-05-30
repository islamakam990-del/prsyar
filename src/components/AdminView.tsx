import React, { useState } from "react";
import { Category, Question } from "../types";
import { 
  Plus, 
  Trash2, 
  Sparkles, 
  BookOpen, 
  Check, 
  HelpCircle, 
  PlusCircle, 
  Download, 
  Upload, 
  Grid,
  Loader2,
  AlertCircle,
  FileText,
  Search,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  ArrowLeft
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { translations, Language } from "../utils/translations";

interface AdminViewProps {
  categories: Category[];
  questions: Question[];
  onAddQuestion: (question: Question) => void;
  onDeleteQuestion: (id: string) => void;
  onImportQuestions: (questions: Question[]) => void;
  onGoBack: () => void;
  onBoostTo500?: () => void;
  lang: Language;
}

export default function AdminView({
  categories,
  questions,
  onAddQuestion,
  onDeleteQuestion,
  onImportQuestions,
  onGoBack,
  onBoostTo500,
  lang,
}: AdminViewProps) {
  const t = translations[lang] || translations.ku;
  const isRtl = lang === "ku" || lang === "ar";
  
  const [activeTab, setActiveTab] = useState<"list" | "add_manual" | "add_ai" | "backup">("list");
  
  // States for Manual Question Add Form
  const [manualCategory, setManualCategory] = useState(categories[0]?.id || "");
  const [questionText, setQuestionText] = useState("");
  const [option1, setOption1] = useState("");
  const [option2, setOption2] = useState("");
  const [option3, setOption3] = useState("");
  const [option4, setOption4] = useState("");
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState("");
  const [addSuccess, setAddSuccess] = useState(false);

  // States for AI Question Generation
  const [aiCategory, setAiCategory] = useState(categories[0]?.id || "");
  const [aiQuantity, setAiQuantity] = useState(5);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [previewAiQuestions, setPreviewAiQuestions] = useState<Question[]>([]);
  const [aiGenerationStatus, setAiGenerationStatus] = useState("");

  // States for List Management
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // States for Backup & Restore
  const [backupText, setBackupText] = useState("");
  const [backupSuccessMessage, setBackupSuccessMessage] = useState("");
  const [backupErrorMessage, setBackupErrorMessage] = useState("");

  // Handler: Manual add submission
  const handleAddManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionText.trim() || !option1.trim() || !option2.trim() || !option3.trim() || !option4.trim()) {
      alert(lang === "ku" ? "تکایە هەموو خانەکان پڕبکەرەوە." : lang === "ar" ? "يرجى ملء جميع الحقول المتاحة." : "Please fill in all available fields.");
      return;
    }

    const newQuestion: Question = {
      id: `manual_${Date.now()}`,
      categoryId: manualCategory,
      questionText: questionText.trim(),
      options: [option1.trim(), option2.trim(), option3.trim(), option4.trim()],
      correctIndex,
      explanation: explanation.trim() || undefined,
      isUserAdded: true,
    };

    onAddQuestion(newQuestion);
    
    // Reset Form & Show Banner
    setQuestionText("");
    setOption1("");
    setOption2("");
    setOption3("");
    setOption4("");
    setCorrectIndex(0);
    setExplanation("");
    setAddSuccess(true);
    setTimeout(() => setAddSuccess(false), 3000);
  };

  // Handler: Generate with AI Server call
  const handleGenerateAiQuestions = async () => {
    setIsAiLoading(true);
    setAiError("");
    setAiGenerationStatus(lang === "ku" ? "پەیوەندی بە جێمینی مۆدێل دەکرێت..." : lang === "ar" ? "جاري الاتصال بنظام جيميناي..." : "Connecting to Gemini AI system...");
    setPreviewAiQuestions([]);

    try {
      const response = await fetch("/api/generate-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ categoryId: aiCategory, quantity: aiQuantity, lang }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "An error occurred with generative synthesis.");
      }

      if (data.questions && data.questions.length > 0) {
        setPreviewAiQuestions(data.questions);
        setAiGenerationStatus(
          lang === "ku" 
            ? `ناوازەیە! جێمینی بە سەرکەوتوویی ${data.questions.length} پرسیاری بەپاکی بە زمانی کوردی دروست کرد.` 
            : lang === "ar" 
            ? `رائع للغاية! قام الذكاء الاصطناعي بصياغة ${data.questions.length} أسئلة دينية صحيحة بالكامل.` 
            : `Success! Synthesized ${data.questions.length} theological questions accurately.`
        );
      } else {
        throw new Error("No questions returned from Gemini service.");
      }
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "Failed to make a server call. Ensure API keys are correct inside the Secrets settings.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Save all previewed AI questions
  const saveAllPreviewedQuestions = () => {
    if (previewAiQuestions.length === 0) return;
    previewAiQuestions.forEach(q => onAddQuestion(q));
    setPreviewAiQuestions([]);
    setAddSuccess(true);
    setTimeout(() => setAddSuccess(false), 3500);
  };

  // Export questions
  const handleExportData = () => {
    const userQuestions = questions.filter(q => q.isUserAdded);
    if (userQuestions.length === 0) {
      setBackupErrorMessage(lang === "ku" ? "هیچ پرسیارێکی زیادکراو بوونی نییە بۆ دروستکردنی پشتیوانی." : lang === "ar" ? "لا توجد أسئلة مضافة من قبلك لتصديرها." : "There are no custom questions in your database to export.");
      return;
    }
    const dataStr = JSON.stringify(userQuestions, null, 2);
    setBackupText(dataStr);
    
    // Auto-download file as bonus details
    try {
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `islamic_quiz_user_questions_${Date.now()}.json`;
      link.click();
      setBackupSuccessMessage(lang === "ku" ? "کۆپی پشتیوانی دروستکرا و بە پەڕگەی JSON داڕێژرا!" : lang === "ar" ? "تم تخليق الملف وتنزيله بنجاح!" : "The Backup JSON file has been compiled and downloaded!");
      setTimeout(() => setBackupSuccessMessage(""), 5000);
    } catch (e) {
      setBackupSuccessMessage(lang === "ku" ? "پشتیوانی ئامادەیە" : "Export is ready.");
    }
  };

  // Import questions
  const handleImportData = (rawText: string) => {
    setBackupErrorMessage("");
    setBackupSuccessMessage("");
    if (!rawText.trim()) {
      setBackupErrorMessage(t.importEmptyErr);
      return;
    }

    try {
      const parsed = JSON.parse(rawText.trim());
      if (!Array.isArray(parsed)) {
        throw new Error("Data should be formatted as an array list of questions.");
      }
      
      const validQuestions: Question[] = [];
      parsed.forEach((q: any, i) => {
        if (!q.questionText || !Array.isArray(q.options) || q.options.length !== 4 || typeof q.correctIndex !== "number") {
          throw new Error(`Question #${i + 1} parameters are physically incomplete.`);
        }
        validQuestions.push({
          id: q.id || `imported_${Date.now()}_${i}`,
          categoryId: q.categoryId || "quran",
          questionText: q.questionText,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation || undefined,
          isUserAdded: true
        });
      });

      onImportQuestions(validQuestions);
      setBackupSuccessMessage(t.importSuccess.replace("{count}", String(validQuestions.length)));
      setBackupText("");
    } catch (err: any) {
      setBackupErrorMessage(`Failed: ${err.message}`);
    }
  };

  // Filtered List calculation
  const filteredQuestions = questions.filter(q => {
    const matchesCategory = filterCategory === "all" || q.categoryId === filterCategory;
    const matchesSearch = q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          q.options.some(opt => opt.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div id="admin_dashboard" className={`max-w-3xl mx-auto pb-32 font-sans ${isRtl ? "text-right" : "text-left"}`} dir={isRtl ? "rtl" : "ltr"}>
      
      {/* Title & Back Row */}
      <div className={`flex items-center justify-between mb-8 gap-4 ${isRtl ? "flex-row" : "flex-row-reverse"}`}>
        <div className={isRtl ? "text-right" : "text-left"}>
          <h1 className="text-2xl font-black text-slate-950 dark:text-white flex items-center gap-2">
            <Grid className="w-6 h-6 text-emerald-600 shrink-0" />
            <span>{t.adminTitle}</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {t.adminSubtitle}
          </p>
        </div>
        <button
          onClick={onGoBack}
          className={`px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm transition-all cursor-pointer flex items-center gap-1 ${isRtl ? "flex-row" : "flex-row-reverse"}`}
        >
          {isRtl ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
          <span>{t.goBack}</span>
        </button>
      </div>

      {/* Tabs list navigation */}
      <div className={`flex border-b border-slate-100 dark:border-slate-800 gap-2 mb-6 overflow-x-auto ${isRtl ? "pr-1 pl-0" : "pl-1 pr-0"}`}>
        <button
          onClick={() => setActiveTab("list")}
          className={`pb-3.5 px-4 font-bold text-sm transition-all relative shrink-0 cursor-pointer ${
            activeTab === "list" ? "text-emerald-600 dark:text-emerald-400 font-extrabold" : "text-slate-500 dark:text-slate-400 hover:text-slate-850 dark:hover:text-slate-200"
          }`}
        >
          {activeTab === "list" && <span className="absolute bottom-0 right-0 left-0 h-[3px] bg-emerald-500 rounded-full" />}
          <span>{t.questionListTab.replace("{count}", String(questions.length))}</span>
        </button>

        <button
          onClick={() => setActiveTab("add_manual")}
          className={`pb-3.5 px-4 font-bold text-sm transition-all relative shrink-0 cursor-pointer ${
            activeTab === "add_manual" ? "text-emerald-600 dark:text-emerald-400 font-extrabold" : "text-slate-500 dark:text-slate-400 hover:text-slate-850 dark:hover:text-slate-200"
          }`}
        >
          {activeTab === "add_manual" && <span className="absolute bottom-0 right-0 left-0 h-[3px] bg-emerald-500 rounded-full" />}
          <span>{t.addManualTab}</span>
        </button>

        <button
          onClick={() => setActiveTab("add_ai")}
          className={`pb-3.5 px-4 font-bold text-sm transition-all relative shrink-0 cursor-pointer flex items-center gap-1.5 ${
            activeTab === "add_ai" ? "text-indigo-600 dark:text-indigo-400 font-extrabold" : "text-slate-500 dark:text-slate-400 hover:text-indigo-600"
          }`}
        >
          {activeTab === "add_ai" && <span className="absolute bottom-0 right-0 left-0 h-[3px] bg-indigo-500 rounded-full" />}
          <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
          <span>{t.aiGeneratorTab}</span>
        </button>

        <button
          onClick={() => setActiveTab("backup")}
          className={`pb-3.5 px-4 font-bold text-sm transition-all relative shrink-0 cursor-pointer ${
            activeTab === "backup" ? "text-emerald-600 dark:text-emerald-400 font-extrabold" : "text-slate-500 dark:text-slate-400 hover:text-slate-850 dark:hover:text-slate-200"
          }`}
        >
          {activeTab === "backup" && <span className="absolute bottom-0 right-0 left-0 h-[3px] bg-emerald-500 rounded-full" />}
          <span>{t.backupTab}</span>
        </button>
      </div>

      {/* Global notifications banner */}
      <AnimatePresence>
        {addSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 p-4 bg-emerald-100/85 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/30 text-emerald-850 dark:text-emerald-400 text-sm rounded-2xl flex items-center gap-2 font-bold"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{t.addSuccessMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RENDER ACTIVE TAB BODY WINDOW */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs">
        
        {/* TAB: Questions bank management */}
        {activeTab === "list" && (
          <div className="space-y-6">
            <div className={`flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-850 ${isRtl ? "flex-row" : "flex-row-reverse"}`}>
              
              {/* Category selector */}
              <div className="flex-1 flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0">{t.categoryFilter}</span>
                <div className="relative flex-1">
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-none appearance-none"
                  >
                    <option value="all">{t.allCategories}</option>
                    {categories.map((c) => {
                      const cDet = t.categories[c.id as keyof typeof t.categories] || { name: c.name };
                      return (
                        <option key={c.id} value={c.id}>{c.emoji} {cDet.name}</option>
                      );
                    })}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                </div>
              </div>

              {/* Search input field with search icon */}
              <div className="flex-1 relative">
                <Search className={`w-4 h-4 text-slate-400 absolute top-3 ${isRtl ? "right-3" : "left-3"}`} />
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500 ${isRtl ? "pr-9 pl-3" : "pl-9 pr-3"}`}
                />
              </div>
            </div>

            {/* Questions database table output */}
            {filteredQuestions.length === 0 ? (
              <div className="text-center py-12 text-slate-400 dark:text-slate-500 space-y-2">
                <HelpCircle className="w-12 h-12 mx-auto text-slate-300" />
                <p className="text-sm">No match found.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-xs text-slate-400 dark:text-slate-500 font-semibold mb-2">
                  {t.questionsCount
                    .replace("{filtered}", String(filteredQuestions.length))
                    .replace("{total}", String(questions.length))
                  }
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredQuestions.map((q, idx) => {
                    const cat = categories.find(c => c.id === q.categoryId);
                    const catDet = cat ? (t.categories[cat.id as keyof typeof t.categories] || { name: cat.name }) : null;
                    return (
                      <div key={q.id} className={`py-4.5 flex items-start justify-between gap-4 group ${isRtl ? "flex-row text-right" : "flex-row-reverse text-left"}`}>
                        <div className="space-y-2 flex-1 max-w-[85%]">
                          <div className={`flex items-center gap-2 flex-wrap ${isRtl ? "justify-start" : "justify-end"}`}>
                            <span className="text-xs font-mono font-bold text-slate-400 dark:text-slate-500">#{idx + 1}</span>
                            <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${cat?.colorClass}`}>
                              {cat?.emoji} {catDet?.name}
                            </span>
                            {q.isUserAdded && (
                              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-100/50 dark:border-indigo-900/30">
                                {t.qAddedByYou}
                              </span>
                            )}
                          </div>

                          <h3 className="font-extrabold text-[#111] dark:text-white leading-relaxed text-sm">
                            {q.questionText}
                          </h3>

                          {/* Options indicators */}
                          <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
                            {q.options.map((opt, oIdx) => (
                              <div key={oIdx} className="flex items-start gap-1">
                                <span className={`font-mono text-[10px] font-bold px-1 rounded ${
                                  oIdx === q.correctIndex 
                                    ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400" 
                                    : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                                }`}>
                                  {oIdx + 1}
                                </span>
                                <span className={oIdx === q.correctIndex ? "text-emerald-600 dark:text-emerald-400 font-bold" : ""}>
                                  {opt}
                                </span>
                              </div>
                            ))}
                          </div>

                          {q.explanation && (
                            <p className="text-[11px] text-slate-400 dark:text-slate-500 italic flex items-start gap-1 select-text">
                              <BookOpen className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                              <span>{t.explanationLabel} {q.explanation}</span>
                            </p>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="shrink-0 flex items-center gap-1.5 self-center">
                          <button
                            onClick={() => {
                              if (confirm(t.deleteQuestionConfirm)) {
                                onDeleteQuestion(q.id);
                              }
                            }}
                            className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all border border-transparent hover:border-rose-100 dark:hover:border-rose-900/25 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: Manual formulation form */}
        {activeTab === "add_manual" && (
          <form onSubmit={handleAddManualSubmit} className="space-y-5">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white mb-2 pb-2 border-b border-slate-50 dark:border-slate-800">
              {t.manualAddTitle}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">{t.selectCategory}</label>
                <div className="relative">
                  <select
                    value={manualCategory}
                    onChange={(e) => setManualCategory(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 px-3.5 py-3 rounded-2xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 appearance-none"
                  >
                    {categories.map((c) => {
                      const cDet = t.categories[c.id as keyof typeof t.categories] || { name: c.name };
                      return (
                        <option key={c.id} value={c.id}>{c.emoji} {cDet.name}</option>
                      );
                    })}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">{t.adminTitle}</label>
                <div className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 p-3 py-3.5 rounded-2xl text-xs text-slate-500 dark:text-slate-400 font-semibold leading-normal">
                  {t.targetMsg}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">{t.questionTextLabel}</label>
              <textarea
                rows={2}
                placeholder={t.questionTextPlaceholder}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 px-4 py-3.5 rounded-2xl text-sm font-medium text-[#111] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 leading-relaxed"
                required
              />
            </div>

            <div className="space-y-3 pt-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">{t.optionsLabel}</label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {/* Option 1 */}
                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-2.5 rounded-2xl focus-within:ring-1 focus-within:ring-emerald-500">
                  <input
                    type="radio"
                    name="correct_idx"
                    checked={correctIndex === 0}
                    onChange={() => setCorrectIndex(0)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 accent-emerald-500 cursor-pointer"
                  />
                  <input
                    type="text"
                    placeholder={t.optionPlaceholder.replace("{num}", "1")}
                    value={option1}
                    onChange={(e) => setOption1(e.target.value)}
                    className="w-full bg-transparent border-none p-1 text-xs font-medium text-slate-800 dark:text-white focus:outline-none"
                    required
                  />
                </div>

                {/* Option 2 */}
                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-2.5 rounded-2xl focus-within:ring-1 focus-within:ring-emerald-500">
                  <input
                    type="radio"
                    name="correct_idx"
                    checked={correctIndex === 1}
                    onChange={() => setCorrectIndex(1)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 accent-emerald-500 cursor-pointer"
                  />
                  <input
                    type="text"
                    placeholder={t.optionPlaceholder.replace("{num}", "2")}
                    value={option2}
                    onChange={(e) => setOption2(e.target.value)}
                    className="w-full bg-transparent border-none p-1 text-xs font-medium text-slate-800 dark:text-white focus:outline-none"
                    required
                  />
                </div>

                {/* Option 3 */}
                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-2.5 rounded-2xl focus-within:ring-1 focus-within:ring-emerald-500">
                  <input
                    type="radio"
                    name="correct_idx"
                    checked={correctIndex === 2}
                    onChange={() => setCorrectIndex(2)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 accent-emerald-500 cursor-pointer"
                  />
                  <input
                    type="text"
                    placeholder={t.optionPlaceholder.replace("{num}", "3")}
                    value={option3}
                    onChange={(e) => setOption3(e.target.value)}
                    className="w-full bg-transparent border-none p-1 text-xs font-medium text-slate-800 dark:text-white focus:outline-none"
                    required
                  />
                </div>

                {/* Option 4 */}
                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-2.5 rounded-2xl focus-within:ring-1 focus-within:ring-emerald-500">
                  <input
                    type="radio"
                    name="correct_idx"
                    checked={correctIndex === 3}
                    onChange={() => setCorrectIndex(3)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 accent-emerald-500 cursor-pointer"
                  />
                  <input
                    type="text"
                    placeholder={t.optionPlaceholder.replace("{num}", "4")}
                    value={option4}
                    onChange={(e) => setOption4(e.target.value)}
                    className="w-full bg-transparent border-none p-1 text-xs font-medium text-slate-800 dark:text-white focus:outline-none"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">{t.explanationLabel}</label>
              </div>
              <textarea
                rows={2}
                placeholder={t.explanationPlaceholder}
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 px-4 py-3.5 rounded-2xl text-xs font-medium text-[#111] dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 leading-relaxed"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-8 py-3.5 rounded-2xl shadow-md transition-all flex items-center gap-2 cursor-pointer hover:translate-y-[-1px] active:translate-y-[0]"
              >
                <Plus className="w-4 h-4 animate-pulse shrink-0" />
                <span>{t.saveQuestionBtn}</span>
              </button>
            </div>
          </form>
        )}

        {/* TAB: Generative AI custom questions synthesis with active language parameter */}
        {activeTab === "add_ai" && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-base font-extrabold text-[#111] dark:text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
                <span>{t.aiGenTitle}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-2xl font-sans">
                {t.aiGenDesc}
              </p>
            </div>

            {/* Boost To 500 Button inside Admin */}
            {onBoostTo500 && questions.length < 3000 && (
              <div className="p-5 border border-amber-200/60 dark:border-amber-900/30 bg-amber-500/5 dark:bg-amber-950/10 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 font-sans text-right">
                <div className="space-y-1">
                  <span className="text-[10px] bg-amber-500 text-white font-extrabold px-2 py-0.5 rounded-full select-none">
                    {lang === "ku" ? "تایبەت" : lang === "ar" ? "خاص" : "EXPRESS"}
                  </span>
                  <h4 className="font-extrabold text-xs text-amber-900 dark:text-amber-400">
                    {lang === "ku" ? "پرسیارەکان زیاد بکە بۆ ٥٠٠ پرسیار بۆ هەر پۆلێک لە چرکەیەکدا!" : lang === "ar" ? "املأ كافة الأقسام بـ ٥٠٠ سؤال في ثوانٍ معدودة!" : "Boost all sections to exactly 500 questions instantly!"}
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                    {lang === "ku" ? "داگرتن و دروستکردنی ٣,٠٠٠ پرسیاری ئاینی بێ کێشە و ڕاست لەگەڵ تەبایی لەگەڵ نیشاندانی سەرچاوە ڕاستەکان." : lang === "ar" ? "توليد وتلقيم بنك معلومات إسلامي كامل يحتوي على ٣,٠٠٠ سؤال رائع." : "Bypass the 10-questions-at-a-time AI limits to load all 3,000 thematic questions into your database!"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onBoostTo500}
                  className="px-4.5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 font-extrabold text-xs text-white shadow-xs cursor-pointer select-none whitespace-nowrap self-stretch md:self-center text-center"
                >
                  {lang === "ku" ? "دروستکردنی ٥٠٠ پرسیار بۆ هەمووی" : lang === "ar" ? "توليد ٥٠٠ سؤال للجميع" : "Instant 3,000 Questions Boost"}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="space-y-1.5 font-sans">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">{t.aiSelectTopic}</label>
                <div className="relative">
                  <select
                    value={aiCategory}
                    onChange={(e) => setAiCategory(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-3 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none appearance-none cursor-pointer"
                  >
                    {categories.map((c) => {
                      const cDet = t.categories[c.id as keyof typeof t.categories] || { name: c.name };
                      return (
                        <option key={c.id} value={c.id}>{c.emoji} {cDet.name}</option>
                      );
                    })}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1.5 font-sans">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">{t.aiQuantity}</label>
                <div className="relative">
                  <select
                    value={aiQuantity}
                    onChange={(e) => setAiQuantity(Number(e.target.value))}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-3 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none appearance-none cursor-pointer font-mono"
                  >
                    <option value={5}>5 {t.aiQuantityDefault}</option>
                    <option value={10}>10 {t.aiQuantityDefault}</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* AI Call triggers button */}
            <div className={`flex items-center gap-3 ${isRtl ? "flex-row text-right" : "flex-row-reverse text-left"}`}>
              {aiGenerationStatus && !isAiLoading && (
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 animate-pulse ml-auto mr-auto select-none">
                  {aiGenerationStatus}
                </span>
              )}
              
              <button
                onClick={handleGenerateAiQuestions}
                disabled={isAiLoading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs md:text-sm px-6 py-3.5 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2.5 disabled:opacity-50 disabled:cursor-not-allowed shrink-0 cursor-pointer"
              >
                {isAiLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>{t.aiLoading}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>{t.aiTriggerBtn}</span>
                  </>
                )}
              </button>
            </div>

            {/* Error sheet */}
            {aiError && (
              <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 text-xs rounded-2xl flex items-start gap-2 select-text">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                <div>
                  <h4 className="font-extrabold mb-1">{t.aiErrorOccurred}</h4>
                  <p className="leading-relaxed">{aiError}</p>
                </div>
              </div>
            )}

            {/* Preview Sheet before commit */}
            {previewAiQuestions.length > 0 && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className={`flex items-center justify-between gap-4 ${isRtl ? "flex-row" : "flex-row-reverse"}`}>
                  <h3 className="font-extrabold text-xs text-slate-800 dark:text-slate-200">
                    {t.aiPreviewTitle}
                  </h3>
                  <button
                    onClick={saveAllPreviewedQuestions}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Check className="w-4 h-4" />
                    <span>{t.aiSaveAllBtn.replace("{count}", String(previewAiQuestions.length))}</span>
                  </button>
                </div>

                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {previewAiQuestions.map((q, idx) => (
                    <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2 text-right">
                      <div className={`flex items-start gap-1 font-bold text-sm text-[#111] dark:text-white leading-relaxed pr-1 ${isRtl ? "flex-row text-right" : "flex-row-reverse text-left"}`}>
                        <span className="text-[#333] font-mono shrink-0">({idx + 1})</span>
                        <p>{q.questionText}</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 pl-4 py-1">
                        {q.options.map((opt, oIdx) => (
                          <div key={oIdx} className="flex items-center gap-1 font-bold">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] ${oIdx === q.correctIndex ? "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 font-bold" : "bg-slate-200 dark:bg-slate-800 text-slate-600"}`}>
                              {oIdx + 1}
                            </span>
                            <span className={oIdx === q.correctIndex ? "text-emerald-600 dark:text-emerald-400 font-bold" : ""}>{opt}</span>
                          </div>
                        ))}
                      </div>

                      {q.explanation && (
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 italic flex items-center gap-1.5 pl-2 select-text">
                          <BookOpen className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                          <span>{t.explanationLabel} {q.explanation}</span>
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: Backup / Portability Export & Import sheets */}
        {activeTab === "backup" && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="text-base font-extrabold text-[#111] dark:text-white">
                {t.backupTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                {t.backupDesc}
              </p>
            </div>

            {/* Error & Success indicators */}
            {backupSuccessMessage && (
              <div className="p-3 bg-emerald-100/90 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-400 text-xs rounded-xl font-bold select-text text-center">
                {backupSuccessMessage}
              </div>
            )}

            {backupErrorMessage && (
              <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 text-xs rounded-xl font-bold select-text text-center">
                {backupErrorMessage}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={handleExportData}
                type="button"
                className="p-5 border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-emerald-500 rounded-3xl flex flex-col items-center justify-center text-center gap-2 group transition-all cursor-pointer"
              >
                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-full group-hover:bg-emerald-100/40 transition-all">
                  <Download className="w-6 h-6 text-slate-700 dark:text-slate-300 group-hover:text-emerald-600 transition-all" />
                </div>
                <span className="font-extrabold text-sm text-[#111] dark:text-white">{t.exportBtn}</span>
                <span className="text-[10px] text-slate-400 mt-1 max-w-[200px] font-sans">{t.exportDesc}</span>
              </button>

              <div className="p-4 border border-slate-100 dark:border-slate-800 rounded-3xl space-y-3 bg-slate-50 dark:bg-slate-950 text-right">
                <span className="font-extrabold text-xs text-slate-700 dark:text-slate-300 block">{t.importTitle}</span>
                <textarea
                  rows={4}
                  placeholder={t.importPlaceholder}
                  value={backupText}
                  onChange={(e) => setBackupText(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl text-[10px] font-mono text-slate-700 dark:text-slate-300 placeholder-slate-400 focus:outline-none leading-normal scrollbar-thin"
                />
                <button
                  onClick={() => handleImportData(backupText)}
                  className="w-full bg-slate-850 hover:bg-slate-900 text-white font-extrabold text-xs py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.importBtn}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
