import React, { useState, useEffect, useRef } from "react";
import { Category, Question } from "../types";
import { 
  ArrowLeft,
  ArrowRight, 
  HelpCircle, 
  Check, 
  X, 
  Trophy, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  Info,
  BookOpen,
  Award,
  AlertCircle,
  Download,
  Share2,
  Hourglass,
  Clock,
  Sparkles,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  playSuccessSound, 
  playErrorSound, 
  playClickSound, 
  playCompletedSound,
  playTickSound
} from "../utils/audio";
import { translations, Language } from "../utils/translations";

interface QuizViewProps {
  category: Category;
  questions: Question[];
  onFinishQuiz: (score: number) => void;
  onGoBack: () => void;
  lang: Language;
}

export default function QuizView({
  category,
  questions,
  onFinishQuiz,
  onGoBack,
  lang,
}: QuizViewProps) {
  const t = translations[lang] || translations.ku;
  const isRtl = lang === "ku" || lang === "ar";

  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isQuizEnded, setIsQuizEnded] = useState(false);
  const [wrongAnswersList, setWrongAnswersList] = useState<{ question: Question; userSelectionIdx: number }[]>([]);
  
  // Timer States
  const [timeLeft, setTimeLeft] = useState(20);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [showImageSuccess, setShowImageSuccess] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [showVideoSuccess, setShowVideoSuccess] = useState(false);

  // Initialize and shuffle up to 10 random questions
  useEffect(() => {
    if (questions.length === 0) return;
    
    // Shuffle helper
    const shuffled = [...questions].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, Math.min(10, questions.length));
    
    setActiveQuestions(selected);
    setCurrentIndex(0);
    setSelectedIdx(null);
    setIsAnswered(false);
    setScore(0);
    setIsQuizEnded(false);
    setWrongAnswersList([]);
    setTimeLeft(20);
  }, [questions]);

  // Audio settings sync
  useEffect(() => {
    const savedMuted = localStorage.getItem("islamic_knowledge_muted") === "true";
    setIsMuted(savedMuted);
  }, []);

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    localStorage.setItem("islamic_knowledge_muted", String(nextMuted));
    if (!nextMuted) playClickSound();
  };

  // Timer Countdown Controller
  useEffect(() => {
    if (isQuizEnded || activeQuestions.length === 0) return;

    if (isAnswered) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    // Reset timer on new question
    setTimeLeft(20);

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Time is up! Register wrong answer
          clearInterval(timerRef.current!);
          handleTimeOut();
          return 0;
        }

        const nextVal = prev - 1;
        // Low time ticking sound
        if (nextVal <= 5 && nextVal > 0 && !isMuted) {
          playTickSound();
        }
        return nextVal;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentIndex, isAnswered, isQuizEnded, activeQuestions]);

  if (activeQuestions.length === 0) {
    return (
      <div className={`max-w-md mx-auto text-center py-16 space-y-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-8 rounded-3xl shadow-xs`} dir={isRtl ? "rtl" : "ltr"}>
        <AlertCircle className="w-16 h-16 text-rose-500 mx-auto animate-bounce" />
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">{t.noQuestions}</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{t.noQuestionsDesc}</p>
        <button
          onClick={onGoBack}
          className="px-6 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-sm transition-all"
        >
          {t.goBack}
        </button>
      </div>
    );
  }

  const currentQuestion = activeQuestions[currentIndex];

  const handleTimeOut = () => {
    setIsAnswered(true);
    setSelectedIdx(-1); // special indicator for skipped/timeout
    setWrongAnswersList(prev => [...prev, { question: currentQuestion, userSelectionIdx: -1 }]);
    if (!isMuted) playErrorSound();
  };

  const handleSelectAnswer = (optionIdx: number) => {
    if (isAnswered) return;
    
    if (!isMuted) playClickSound();
    
    setSelectedIdx(optionIdx);
    setIsAnswered(true);
    
    const isCorrect = optionIdx === currentQuestion.correctIndex;
    
    if (isCorrect) {
      setScore(prev => prev + 1);
      if (!isMuted) playSuccessSound();
    } else {
      setWrongAnswersList(prev => [...prev, { question: currentQuestion, userSelectionIdx: optionIdx }]);
      if (!isMuted) playErrorSound();
    }
  };

  const handleNext = () => {
    if (!isAnswered) return;

    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedIdx(null);
      setIsAnswered(false);
    } else {
      setIsQuizEnded(true);
      if (!isMuted) playCompletedSound();
      onFinishQuiz(score);
    }
  };

  const handleRestart = () => {
    const shuffled = [...questions].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, Math.min(10, questions.length));
    setActiveQuestions(selected);
    setCurrentIndex(0);
    setSelectedIdx(null);
    setIsAnswered(false);
    setScore(0);
    setIsQuizEnded(false);
    setWrongAnswersList([]);
    setTimeLeft(20);
  };

  // Dynamic evaluation lookups
  const getEvaluation = (correctCount: number, totalCount: number) => {
    const ratio = correctCount / totalCount;
    if (ratio === 1) return { title: t.successExcellent, subtitle: t.successExcellentSub, color: "text-emerald-600" };
    if (ratio >= 0.8) return { title: t.successGreat, subtitle: t.successGreatSub, color: "text-teal-600" };
    if (ratio >= 0.5) return { title: t.successGood, subtitle: t.successGoodSub, color: "text-amber-600" };
    return { title: t.successTryAgain, subtitle: t.successTryAgainSub, color: "text-rose-500" };
  };

  const evaluation = getEvaluation(score, activeQuestions.length);

  // Full HD 1080x1920 Poster Card Canvas Generator
  const downloadQuestionAsImage = () => {
    setIsGeneratingImage(true);
    if (!isMuted) playClickSound();

    setTimeout(() => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 1080;
        canvas.height = 1920;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Custom Gradient Theme Background depending on Category
        const grad = ctx.createLinearGradient(0, 0, 0, 1920);
        let colorStart = "#1e1b4b"; // Indigo Default
        let colorEnd = "#0f172a";
        
        if (category.id === "tajweed") {
          colorStart = "#25003c"; // Deep Purple
          colorEnd = "#0c001c";
        } else if (category.id === "names_of_allah") {
          colorStart = "#3a0007"; // Deep Maroon Rose
          colorEnd = "#120002";
        } else if (category.id === "battles") {
          colorStart = "#043324"; // Deep Emerald Green
          colorEnd = "#01160f";
        } else if (category.id === "sahaba") {
          colorStart = "#4c2005"; // Rich Amber/Gold
          colorEnd = "#1c0b01";
        } else if (category.id === "prophets") {
          colorStart = "#0f204c"; // Sacred Blue
          colorEnd = "#050b1c";
        } else if (category.id === "quran") {
          colorStart = "#0f1424"; // Dark Slate
          colorEnd = "#020410";
        }

        grad.addColorStop(0, colorStart);
        grad.addColorStop(1, colorEnd);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw Ambient Islamic Geometric Motif Background (Stars/Spiritual Radiance)
        ctx.strokeStyle = "rgba(234, 179, 8, 0.04)";
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 480; i += 20) {
          ctx.beginPath();
          ctx.arc(540, 960, i * 2.5, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Draw overlapping elegant geometric squares rotated to form an Islamic star in center
        ctx.save();
        ctx.translate(540, 960);
        ctx.strokeStyle = "rgba(234, 179, 8, 0.03)";
        ctx.lineWidth = 2;
        for (let r = 0; r < 8; r++) {
          ctx.rotate(Math.PI / 4);
          ctx.strokeRect(-400, -400, 800, 800);
        }
        ctx.restore();

        // Elegant Double Golden Border Frames
        ctx.strokeStyle = "#d4af37"; // Metallic Gold
        ctx.lineWidth = 8;
        ctx.strokeRect(50, 50, 980, 1820);

        ctx.strokeStyle = "rgba(212, 175, 55, 0.4)";
        ctx.lineWidth = 3;
        ctx.strokeRect(68, 68, 944, 1784);

        // Draw Corner Arcs/Decors in Gold
        ctx.fillStyle = "#d4af37";
        const decors = [[50,50],[1030,50],[50,1870],[1030,1870]];
        decors.forEach(([x, y]) => {
          ctx.beginPath();
          ctx.arc(x, y, 20, 0, Math.PI * 2);
          ctx.fill();
        });

        // DRAW TOP SACRED CRESCENT MOON & STAR
        ctx.fillStyle = "#d4af37";
        ctx.textAlign = "center";
        ctx.shadowColor = "rgba(212, 175, 55, 0.5)";
        ctx.shadowBlur = 15;
        
        ctx.beginPath();
        ctx.arc(540, 240, 60, -Math.PI / 3, Math.PI);
        ctx.arc(552, 232, 56, Math.PI, -Math.PI / 3, true);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.arc(562, 195, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0; // Restore shadow

        // Category Badge Box Header
        ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
        ctx.strokeStyle = "rgba(212, 175, 55, 0.4)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(310, 340, 460, 74, 20);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#d4af37";
        ctx.textAlign = "center";
        ctx.font = "bold 32px sans-serif";
        ctx.fillText(`${category.emoji} ${category.name}`, 540, 388);

        // Draw Question Card Container
        ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(100, 450, 880, 1200, 40);
        ctx.fill();
        ctx.stroke();

        // Draw wrapped display Question Text inside the card Y starts at 540
        ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
        ctx.shadowBlur = 15;
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 44px sans-serif";
        ctx.textAlign = "center";
        
        const qText = currentQuestion.questionText;
        const qLines = wrapText(ctx, qText, 800);

        let questionY = 540;
        qLines.slice(0, 3).forEach((line) => {
          ctx.fillText(line, 540, questionY);
          questionY += 66;
        });
        ctx.shadowBlur = 0; // Reset shadow

        // Progress text label line (e.g. "QUESTION 1 / 10")
        const currentProgressText = t.questionProgress
          .replace("{current}", String(currentIndex + 1))
          .replace("{total}", String(activeQuestions.length));

        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        ctx.font = "bold 24px monospace";
        ctx.textAlign = "center";
        ctx.fillText(currentProgressText, 540, questionY + 30);

        // Solid progress indicator bar line
        const progressWidth = 400;
        const progressX = 540 - (progressWidth / 2);
        const progressY = questionY + 54;
        
        ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
        ctx.beginPath();
        ctx.roundRect(progressX, progressY, progressWidth, 8, 4);
        ctx.fill();

        ctx.fillStyle = "#10b981"; // Emerald
        ctx.beginPath();
        const activeWidth = progressWidth * ((currentIndex + 1) / activeQuestions.length);
        ctx.roundRect(progressX, progressY, activeWidth, 8, 4);
        ctx.fill();

        // DRAW THE 4 CHOICE BOXES
        let optionY = progressY + 46;
        currentQuestion.options.forEach((optText, optIdx) => {
          const isCorrect = optIdx === currentQuestion.correctIndex;
          const isSelected = isAnswered && optIdx === selectedIdx;
          
          let boxBg = "rgba(255, 255, 255, 0.02)";
          let boxBorder = "rgba(255, 255, 255, 0.08)";
          let indicatorBg = "rgba(255, 255, 255, 0.12)";
          let indicatorText = String(optIdx + 1);
          let textColor = "#eff6ff";
          let drawCheck = false;
          let drawCross = false;

          // If answered, highlight results exactly like the interactive app UI!
          if (isAnswered) {
            if (isCorrect) {
              boxBg = "rgba(16, 185, 129, 0.15)";
              boxBorder = "#10b981";
              indicatorBg = "#10b981";
              textColor = "#34d399";
              drawCheck = true;
            } else if (isSelected) {
              boxBg = "rgba(239, 68, 68, 0.15)";
              boxBorder = "#ef4444";
              indicatorBg = "#ef4444";
              textColor = "#f87171";
              drawCross = true;
            } else {
              textColor = "rgba(255, 255, 255, 0.3)";
              boxBg = "rgba(255, 255, 255, 0.01)";
              boxBorder = "rgba(255, 255, 255, 0.03)";
              indicatorBg = "rgba(255, 255, 255, 0.04)";
            }
          }

          // Draw Rounded Option Box Frame
          ctx.beginPath();
          ctx.fillStyle = boxBg;
          ctx.strokeStyle = boxBorder;
          ctx.lineWidth = 2.5;
          ctx.roundRect(140, optionY, 800, 100, 20);
          ctx.fill();
          ctx.stroke();

          // Option Index Badge Circle (either check, cross, or index number)
          ctx.beginPath();
          ctx.fillStyle = indicatorBg;
          ctx.arc(200, optionY + 50, 24, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 26px sans-serif";
          ctx.textAlign = "center";
          if (drawCheck) {
            ctx.fillText("✓", 200, optionY + 58);
          } else if (drawCross) {
            ctx.fillText("✕", 200, optionY + 58);
          } else {
            ctx.fillText(indicatorText, 200, optionY + 58);
          }

          // Option text wrapping/truncation to fit nicely
          let optionTextToDraw = optText;
          const maxOptionWidth = 630;
          ctx.font = "bold 30px sans-serif";
          if (ctx.measureText(optionTextToDraw).width > maxOptionWidth) {
            while (ctx.measureText(optionTextToDraw + "...").width > maxOptionWidth && optionTextToDraw.length > 5) {
              optionTextToDraw = optionTextToDraw.substring(0, optionTextToDraw.length - 1);
            }
            optionTextToDraw += "...";
          }

          ctx.fillStyle = textColor;
          ctx.textAlign = isRtl ? "right" : "left";
          const textX = isRtl ? 900 : 250;
          ctx.fillText(optionTextToDraw, textX, optionY + 59);

          optionY += 124;
        });

        // DRAW LESSON / INFORMATION CARD EXPLANATION IF PROVIDED
        if (isAnswered && currentQuestion.explanation) {
          ctx.fillStyle = "rgba(99, 102, 241, 0.08)";
          ctx.strokeStyle = "rgba(99, 102, 241, 0.3)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(140, optionY + 16, 800, 150, 24);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#a5b4fc";
          ctx.textAlign = "center";
          ctx.font = "bold 24px sans-serif";
          ctx.fillText("✨ " + t.didYouKnow, 540, optionY + 54);

          ctx.fillStyle = "#cbd5e1";
          ctx.font = "medium 22px sans-serif";
          const expLines = wrapText(ctx, currentQuestion.explanation, 740);
          let expY = optionY + 92;
          expLines.slice(0, 2).forEach((eline) => {
            ctx.fillText(eline, 540, expY);
            expY += 32;
          });
        }

        // BRAND WATERMARK / "QUIZ MARK" AT THE ABSOLUTE BOTTOM
        ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
        ctx.strokeStyle = "rgba(212, 175, 55, 0.25)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(310, 1690, 460, 64, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#d4af37";
        ctx.textAlign = "center";
        ctx.font = "bold 22px monospace";
        ctx.fillText("🕌 QUIZ MARK • مۆری کویز", 540, 1729);

        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        ctx.font = "bold 18px sans-serif";
        ctx.fillText("Islamic Quest App • Perfect Poster Share", 540, 1780);

        // Download trigger
        const dataUrl = canvas.toDataURL("image/png");
        const a = document.createElement("a");
        a.download = `IslamicQuiz_Story_${Date.now()}.png`;
        a.href = dataUrl;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        setIsGeneratingImage(false);
        setShowImageSuccess(true);
        setTimeout(() => setShowImageSuccess(false), 3500);

      } catch (err) {
        console.error("Canvas graphics compilation failed", err);
        setIsGeneratingImage(false);
        alert("Failed to export due to sandbox restrictions. Open in a new tab if issues persist!");
      }
    }, 800);
  };

  // Full HD 1080x1920 Animated Story Video Generator (Pure Canvas Recording)
  const downloadQuestionAsVideo = () => {
    setIsGeneratingVideo(true);
    if (!isMuted) playClickSound();

    let recordTimer: NodeJS.Timeout;
    
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setIsGeneratingVideo(false);
        return;
      }

      // Configure background colors based on category
      let colorStart = "#1e1b4b"; 
      let colorEnd = "#0f172a";
      if (category.id === "tajweed") {
        colorStart = "#25003c"; 
        colorEnd = "#0c001c";
      } else if (category.id === "names_of_allah") {
        colorStart = "#3a0007"; 
        colorEnd = "#120002";
      } else if (category.id === "battles") {
        colorStart = "#043324"; 
        colorEnd = "#01160f";
      } else if (category.id === "sahaba") {
        colorStart = "#4c2005"; 
        colorEnd = "#1c0b01";
      } else if (category.id === "prophets") {
        colorStart = "#0f204c"; 
        colorEnd = "#050b1c";
      } else if (category.id === "quran") {
        colorStart = "#0f1424"; 
        colorEnd = "#020410";
      }

      // Live animated particle system
      interface VideoParticle {
        x: number;
        y: number;
        radius: number;
        speedY: number;
        opacity: number;
        amplitude: number;
        frequency: number;
        offset: number;
      }

      const particles: VideoParticle[] = [];
      for (let i = 0; i < 40; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          radius: Math.random() * 4 + 1.5,
          speedY: -(Math.random() * 1.5 + 0.5),
          opacity: Math.random() * 0.7 + 0.3,
          amplitude: Math.random() * 30 + 10,
          frequency: Math.random() * 0.02 + 0.005,
          offset: Math.random() * Math.PI * 2
        });
      }

      // Active state variables for recording
      let isRecordingActive = true;
      let frameCount = 0;

      const drawFrame = () => {
        if (!isRecordingActive) return;

        // Clear and draw gradient
        const grad = ctx.createLinearGradient(0, 0, 0, 1920);
        grad.addColorStop(0, colorStart);
        grad.addColorStop(1, colorEnd);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw Concentric Islamic Radial lines
        ctx.strokeStyle = "rgba(234, 179, 8, 0.04)";
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 480; i += 20) {
          ctx.beginPath();
          ctx.arc(540, 960, i * 2.5, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Draw animated/pulsing concentric Islamic Star
        ctx.save();
        ctx.translate(540, 960);
        const starPulse = 1 + Math.sin(frameCount * 0.05) * 0.04;
        ctx.scale(starPulse, starPulse);
        ctx.strokeStyle = "rgba(234, 179, 8, 0.025)";
        ctx.lineWidth = 2;
        for (let r = 0; r < 8; r++) {
          ctx.rotate(Math.PI / 4);
          ctx.strokeRect(-400, -400, 800, 800);
        }
        ctx.restore();

        // Update and draw floating star dust particles
        particles.forEach((p) => {
          p.y += p.speedY;
          if (p.y < 0) {
            p.y = canvas.height;
            p.x = Math.random() * canvas.width;
          }
          const swayX = Math.sin(frameCount * p.frequency + p.offset) * 0.5;
          p.x += swayX;

          ctx.fillStyle = `rgba(255, 215, 0, ${p.opacity * (0.8 + Math.sin(frameCount * 0.1 + p.offset) * 0.2)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        });

        // Elegant Double Golden Border Frames
        ctx.strokeStyle = "#d4af37"; 
        ctx.lineWidth = 8;
        ctx.strokeRect(50, 50, 980, 1820);

        ctx.strokeStyle = "rgba(212, 175, 55, 0.4)";
        ctx.lineWidth = 3;
        ctx.strokeRect(68, 68, 944, 1784);

        // Corner Arcs/Decors in Gold
        ctx.fillStyle = "#d4af37";
        const decors = [[50,50],[1030,50],[50,1870],[1030,1870]];
        decors.forEach(([x, y]) => {
          ctx.beginPath();
          ctx.arc(x, y, 20, 0, Math.PI * 2);
          ctx.fill();
        });

        // Draw glowing crescent moon shape & star
        ctx.fillStyle = "#d4af37";
        ctx.textAlign = "center";
        
        ctx.shadowColor = `rgba(212, 175, 55, ${0.4 + Math.sin(frameCount * 0.08) * 0.15})`;
        ctx.shadowBlur = 20;

        ctx.beginPath();
        ctx.arc(540, 240, 60, -Math.PI / 3, Math.PI);
        ctx.arc(552, 232, 56, Math.PI, -Math.PI / 3, true);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.arc(562, 195, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0; // Restore

        // Category Badge Box Header
        ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
        ctx.strokeStyle = "rgba(212, 175, 55, 0.4)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(310, 340, 460, 74, 20);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#d4af37";
        ctx.textAlign = "center";
        ctx.font = "bold 32px sans-serif";
        ctx.fillText(`${category.emoji} ${category.name}`, 540, 388);

        // Draw Question Card Container
        ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(100, 450, 880, 1200, 40);
        ctx.fill();
        ctx.stroke();

        // Draw wrapped display Question Text with extra shadow glow
        ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
        ctx.shadowBlur = 15;
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 44px sans-serif";
        ctx.textAlign = "center";

        const qText = currentQuestion.questionText;
        const qLines = wrapText(ctx, qText, 800);

        let questionY = 540;
        
        // Animate text fade-in depending on frameCount
        const textAlpha = Math.min(frameCount / 30, 1);
        ctx.fillStyle = `rgba(255, 255, 255, ${textAlpha})`;

        qLines.slice(0, 3).forEach((line) => {
          ctx.fillText(line, 540, questionY);
          questionY += 66;
        });
        ctx.shadowBlur = 0; // Restore

        // Progress text label line (e.g. "QUESTION 1 / 10")
        const currentProgressText = t.questionProgress
          .replace("{current}", String(currentIndex + 1))
          .replace("{total}", String(activeQuestions.length));

        ctx.fillStyle = `rgba(255, 255, 255, ${0.4 * textAlpha})`;
        ctx.font = "bold 24px monospace";
        ctx.textAlign = "center";
        ctx.fillText(currentProgressText, 540, questionY + 30);

        // Solid progress indicator bar line
        const progressWidth = 400;
        const progressX = 540 - (progressWidth / 2);
        const progressY = questionY + 54;
        
        ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
        ctx.beginPath();
        ctx.roundRect(progressX, progressY, progressWidth, 8, 4);
        ctx.fill();

        ctx.fillStyle = "#10b981"; // Emerald
        ctx.beginPath();
        const activeWidth = progressWidth * ((currentIndex + 1) / activeQuestions.length);
        ctx.roundRect(progressX, progressY, activeWidth, 8, 4);
        ctx.fill();

        // DRAW THE 4 CHOICE BOXES
        let optionY = progressY + 46;
        currentQuestion.options.forEach((optText, optIdx) => {
          const isCorrect = optIdx === currentQuestion.correctIndex;
          const isSelected = isAnswered && optIdx === selectedIdx;
          
          let boxBg = "rgba(255, 255, 255, 0.02)";
          let boxBorder = "rgba(255, 255, 255, 0.08)";
          let indicatorBg = "rgba(255, 255, 255, 0.12)";
          let indicatorText = String(optIdx + 1);
          let textColor = "#eff6ff";
          let drawCheck = false;
          let drawCross = false;

          if (isAnswered) {
            if (isCorrect) {
              boxBg = "rgba(16, 185, 129, 0.15)";
              boxBorder = "#10b981";
              indicatorBg = "#10b981";
              textColor = "#34d399";
              drawCheck = true;
            } else if (isSelected) {
              boxBg = "rgba(239, 68, 68, 0.15)";
              boxBorder = "#ef4444";
              indicatorBg = "#ef4444";
              textColor = "#f87171";
              drawCross = true;
            } else {
              textColor = "rgba(255, 255, 255, 0.3)";
              boxBg = "rgba(255, 255, 255, 0.01)";
              boxBorder = "rgba(255, 255, 255, 0.03)";
              indicatorBg = "rgba(255, 255, 255, 0.04)";
            }
          }

          // Draw Rounded Option Box Frame
          ctx.beginPath();
          ctx.fillStyle = boxBg;
          ctx.strokeStyle = boxBorder;
          ctx.lineWidth = 2.5;
          ctx.roundRect(140, optionY, 800, 100, 20);
          ctx.fill();
          ctx.stroke();

          // Option Index Badge Circle (either check, cross, or index number)
          ctx.beginPath();
          ctx.fillStyle = indicatorBg;
          ctx.arc(200, optionY + 50, 24, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 26px sans-serif";
          ctx.textAlign = "center";
          if (drawCheck) {
            ctx.fillText("✓", 200, optionY + 58);
          } else if (drawCross) {
            ctx.fillText("✕", 200, optionY + 58);
          } else {
            ctx.fillText(indicatorText, 200, optionY + 58);
          }

          // Option text wrapping/truncation to fit nicely
          let optionTextToDraw = optText;
          const maxOptionWidth = 630;
          ctx.font = "bold 30px sans-serif";
          if (ctx.measureText(optionTextToDraw).width > maxOptionWidth) {
            while (ctx.measureText(optionTextToDraw + "...").width > maxOptionWidth && optionTextToDraw.length > 5) {
              optionTextToDraw = optionTextToDraw.substring(0, optionTextToDraw.length - 1);
            }
            optionTextToDraw += "...";
          }

          ctx.fillStyle = textColor;
          ctx.textAlign = isRtl ? "right" : "left";
          const textX = isRtl ? 900 : 250;
          ctx.fillText(optionTextToDraw, textX, optionY + 59);

          optionY += 124;
        });

        // DRAW LESSON / INFORMATION CARD EXPLANATION IF PROVIDED
        if (isAnswered && currentQuestion.explanation) {
          ctx.fillStyle = "rgba(99, 102, 241, 0.08)";
          ctx.strokeStyle = "rgba(99, 102, 241, 0.3)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(140, optionY + 16, 800, 150, 24);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#a5b4fc";
          ctx.textAlign = "center";
          ctx.font = "bold 24px sans-serif";
          ctx.fillText("✨ " + t.didYouKnow, 540, optionY + 54);

          ctx.fillStyle = "#cbd5e1";
          ctx.font = "medium 22px sans-serif";
          const expLines = wrapText(ctx, currentQuestion.explanation, 740);
          let expY = optionY + 92;
          expLines.slice(0, 2).forEach((eline) => {
            ctx.fillText(eline, 540, expY);
            expY += 32;
          });
        }

        // BRAND WATERMARK / "QUIZ MARK" AT THE ABSOLUTE BOTTOM
        ctx.fillStyle = "rgba(255, 255, 255, 0.03)";
        ctx.strokeStyle = "rgba(212, 175, 55, 0.25)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(310, 1690, 460, 64, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#d4af37";
        ctx.textAlign = "center";
        ctx.font = "bold 22px monospace";
        ctx.fillText("👁️‍🗨️ QUIZ MARK • مۆری کویز", 540, 1729);

        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        ctx.font = "bold 18px sans-serif";
        ctx.fillText("Islamic Quest App • Perfect Poster Share", 540, 1780);

        frameCount++;
        requestAnimationFrame(drawFrame);
      };

      // Set up capture stream and MediaRecorder
      const stream = canvas.captureStream(30); // 30 FPS
      
      const chunks: Blob[] = [];
      let options = { mimeType: "video/webm" };
      try {
        if (MediaRecorder.isTypeSupported("video/webm;codecs=vp9")) {
          options = { mimeType: "video/webm;codecs=vp9" };
        } else if (MediaRecorder.isTypeSupported("video/mp4")) {
          options = { mimeType: "video/mp4" };
        }
      } catch (err) {
        console.warn("MimeTypes not supported fully on canvas recording, using defaults.", err);
      }

      const mediaRecorder = new MediaRecorder(stream, options);

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        isRecordingActive = false;
        const blob = new Blob(chunks, { type: "video/webm" });
        const videoUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.download = `IslamicQuiz_StoryVideo_${Date.now()}.mp4`; // Shared as .mp4 for wider smartphone compatibility
        a.href = videoUrl;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        setIsGeneratingVideo(false);
        setShowVideoSuccess(true);
        setTimeout(() => setShowVideoSuccess(false), 3500);
      };

      // Start recording frame loop
      mediaRecorder.start();
      drawFrame();

      // Stop recording automatically after 4 seconds (beautiful Instagram Story length)
      recordTimer = setTimeout(() => {
        if (mediaRecorder.state !== "inactive") {
          mediaRecorder.stop();
        }
      }, 4000);

    } catch (err) {
      console.error("Video record compilation failed", err);
      setIsGeneratingVideo(false);
      alert("Failed to export video on this browser. Try standard Image story export!");
    }
  };

  // Helper function to wrap text inside coordinate frames
  const wrapText = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] => {
    const words = text.split(" ");
    const lines: string[] = [];
    let currentLine = "";

    for (let i = 0; i < words.length; i++) {
      const word = words[i];
      const testLine = currentLine ? currentLine + " " + word : word;
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth) {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  };

  return (
    <div id="quiz_layout" className="max-w-2xl mx-auto pb-24 text-right" dir={isRtl ? "rtl" : "ltr"}>
      
      {/* Quiz Top Controls Custom Header */}
      <div id="quiz_nav" className="flex items-center justify-between mb-5 gap-4">
        <button
          onClick={onGoBack}
          className={`flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 px-3.5 py-2.5 rounded-2xl transition-all text-slate-600 dark:text-slate-300 font-bold text-sm ${isRtl ? "flex-row" : "flex-row-reverse"}`}
        >
          {isRtl ? <ArrowRight className="w-5 h-5 shrink-0" /> : <ArrowLeft className="w-5 h-5 shrink-0" />}
          <span>{t.backToHome}</span>
        </button>

        {/* Action controls panel */}
        <div className="flex items-center gap-2">
          
          {/* Dual Instant HD Story Export buttons (Image + Video) */}
          {!isQuizEnded && (
            <div className="flex items-center gap-2" id="story-download-group">
              <button
                id="btn_download_image"
                onClick={downloadQuestionAsImage}
                disabled={isGeneratingImage || isGeneratingVideo}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 font-extrabold text-xs transition-all cursor-pointer select-none active:scale-95 disabled:opacity-50"
                title={lang === "ku" ? "داونڵۆدکردنی وێنەی ستۆری" : lang === "ar" ? "تحميل صورة ستوري" : "Download Story Image"}
              >
                <Download className="w-4 h-4 shrink-0 text-amber-500" />
                <span>
                  {lang === "ku" ? "وێنەی ستۆری" : lang === "ar" ? "صورة استوري" : "Image Story"}
                </span>
              </button>

              <button
                id="btn_download_video"
                onClick={downloadQuestionAsVideo}
                disabled={isGeneratingImage || isGeneratingVideo}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border border-teal-200 dark:border-teal-900/50 bg-teal-500/10 hover:bg-teal-500/20 text-teal-700 dark:text-teal-400 font-extrabold text-xs transition-all cursor-pointer select-none active:scale-95 disabled:opacity-50"
                title={lang === "ku" ? "داونڵۆدکردنی ڤیدیۆی ستۆری" : lang === "ar" ? "تحميل فيديو ستوري" : "Download Story Video"}
              >
                <Sparkles className="w-4 h-4 shrink-0 text-teal-500 animate-pulse" />
                <span>
                  {lang === "ku" ? "ڤیدیۆی ستۆری" : lang === "ar" ? "فيديو استوري" : "Video Story"}
                </span>
              </button>
            </div>
          )}

          {/* Audio options */}
          <button
            id="btn_mute"
            onClick={toggleMute}
            className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-all cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4.5 h-4.5 text-rose-500" /> : <Volume2 className="w-4.5 h-4.5 text-emerald-600" />}
          </button>
        </div>
      </div>

      {/* Dynamic graphic download status toast info */}
      <AnimatePresence>
        {isGeneratingImage && (
          <motion.div
            id="toast_gen_image"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-4 p-3 bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/40 text-indigo-700 dark:text-indigo-400 text-xs rounded-2xl flex items-center justify-center gap-2 font-bold"
          >
            <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
            <span>
              {lang === "ku" ? "خەریکی دروستکردنی وێنەی ستۆرییە..." : lang === "ar" ? "جاري إنشاء بطاقة استوري وصياغتها..." : "Rendering HD image story..."}
            </span>
          </motion.div>
        )}
        {showImageSuccess && (
          <motion.div
            id="toast_success_image"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-xs rounded-2xl flex items-center justify-center gap-2 font-bold"
          >
            <Check className="w-4 h-4 text-emerald-500" />
            <span>
              {lang === "ku" ? "وێنەی ستۆری Full HD بە سەرکەوتوویی دابەزێندرا!" : lang === "ar" ? "تم تحميل صورة ستوري بجودة فائقة ونقاوة!" : "Full HD image story downloaded successfully!"}
            </span>
          </motion.div>
        )}

        {isGeneratingVideo && (
          <motion.div
            id="toast_gen_video"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-4 p-3 bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-900/40 text-teal-700 dark:text-teal-400 text-xs rounded-2xl flex items-center justify-center gap-2 font-bold"
          >
            <Sparkles className="w-4 h-4 text-teal-400 animate-spin" />
            <span>
              {lang === "ku" ? "خەریکی هاوردەکردن و لێکدانی ڤیدیۆکەیە (تکایە کەمێک چاوەڕوان بە)..." : lang === "ar" ? "جاري صياغة وتسجيل فيديو الاستوري..." : "Rendering animated video story..."}
            </span>
          </motion.div>
        )}
        {showVideoSuccess && (
          <motion.div
            id="toast_success_video"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-xs rounded-2xl flex items-center justify-center gap-2 font-bold"
          >
            <Check className="w-4 h-4 text-emerald-500" />
            <span>
              {lang === "ku" ? "ڤیدیۆی ستۆری بە سەرکەوتوویی دروستکرا و دابەزێندرا!" : lang === "ar" ? "تم إنتاج وتحميل فيديو استوري جوال بنجاح!" : "Animated video story downloaded successfully!"}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {!isQuizEnded ? (
          <motion.div
            key="quiz_card"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 shadow-xs space-y-6 relative overflow-hidden"
          >
            
            {/* Countdown timer ticker decoration bar */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-slate-100 dark:bg-slate-800">
              <motion.div 
                className={`h-full ${timeLeft <= 5 ? "bg-rose-500" : "bg-indigo-500"}`}
                initial={{ width: "100%" }}
                animate={{ width: `${(timeLeft / 20) * 100}%` }}
                transition={{ duration: 1, ease: "linear" }}
              />
            </div>

            {/* Category header & Timer Badge Row */}
            <div className="flex items-center justify-between pt-1 mt-1 gap-2">
              <span className={`px-4 py-1.5 rounded-full text-xs font-bold ${category.colorClass}`}>
                {category.emoji} {category.name}
              </span>
              
              {/* Ticking countdown timer visual badge */}
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-bold font-mono border transition-all ${
                timeLeft <= 5 
                  ? "bg-rose-50/80 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 animate-pulse scale-105" 
                  : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
              }`}>
                <Clock className={`w-3.5 h-3.5 ${timeLeft <= 5 ? "animate-spin text-rose-500" : "text-indigo-500"}`} />
                <span>{timeLeft}s</span>
              </div>

              <span className="text-xs font-mono font-bold text-slate-400 dark:text-slate-500">
                {t.questionProgress
                  .replace("{current}", String(currentIndex + 1))
                  .replace("{total}", String(activeQuestions.length))
                }
              </span>
            </div>

            {/* Visual Process Meter */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1 rounded-full overflow-hidden">
              <div 
                className={`h-full ${category.progressColor} rounded-full transition-all duration-300`}
                style={{ width: `${((currentIndex + 1) / activeQuestions.length) * 100}%` }}
              />
            </div>

            {/* Question Text Box */}
            <div className="py-2">
              <h3 className={`text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-relaxed ${isRtl ? "text-right" : "text-left"}`}>
                {currentQuestion.questionText}
              </h3>
            </div>

            {/* 4 Choices Form */}
            <div className="grid grid-cols-1 gap-3.5 pt-2">
              {currentQuestion.options.map((option, idx) => {
                let borderStyle = "border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50";
                let bgStyle = "bg-slate-50 dark:bg-slate-950";
                let textStyle = "text-slate-800 dark:text-slate-200";
                let iconEl = null;

                if (isAnswered) {
                  const isThisCorrect = idx === currentQuestion.correctIndex;
                  const isThisSelected = idx === selectedIdx;

                  if (isThisCorrect) {
                    borderStyle = "border-emerald-500 ring-2 ring-emerald-500/20";
                    bgStyle = "bg-emerald-50 dark:bg-emerald-950/40";
                    textStyle = "text-emerald-700 dark:text-emerald-400 font-bold";
                    iconEl = <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />;
                  } else if (isThisSelected) {
                    borderStyle = "border-rose-500 ring-2 ring-rose-500/20";
                    bgStyle = "bg-rose-50 dark:bg-rose-950/40";
                    textStyle = "text-rose-700 dark:text-rose-400 font-bold";
                    iconEl = <X className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />;
                  } else {
                    borderStyle = "border-slate-100 dark:border-slate-800 opacity-60";
                    bgStyle = "bg-slate-50 dark:bg-slate-950";
                  }
                }

                return (
                  <motion.button
                    disabled={isAnswered}
                    whileHover={{ scale: isAnswered ? 1 : 1.01 }}
                    whileTap={{ scale: isAnswered ? 1 : 0.99 }}
                    key={idx}
                    onClick={() => handleSelectAnswer(idx)}
                    className={`w-full p-4 rounded-2xl border ${borderStyle} ${bgStyle} ${textStyle} transition-all flex items-center justify-between gap-3 text-base md:text-lg cursor-pointer ${isRtl ? "text-right flex-row" : "text-left flex-row-reverse"}`}
                  >
                    <span className={`flex items-center gap-3.5 ${isRtl ? "flex-row" : "flex-row-reverse"}`}>
                      <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm ${
                        isAnswered && idx === currentQuestion.correctIndex ? "bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300" :
                        isAnswered && idx === selectedIdx ? "bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300" :
                        "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                      }`}>
                        {idx + 1}
                      </span>
                      <span>{option}</span>
                    </span>
                    {iconEl}
                  </motion.button>
                );
              })}
            </div>

            {/* Answer Lesson / Explanation Sheet */}
            <AnimatePresence>
              {isAnswered && currentQuestion.explanation && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className={`bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-indigo-900/30 p-4.5 rounded-2xl flex items-start gap-3 select-text ${isRtl ? "text-right flex-row" : "text-left flex-row-reverse"}`}
                >
                  <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                  <div className="space-y-1 select-text">
                    <h4 className="text-sm font-extrabold text-indigo-900 dark:text-indigo-400">✨ {t.didYouKnow}</h4>
                    <p className="text-xs text-indigo-800/90 dark:text-indigo-300/95 leading-relaxed">
                      {currentQuestion.explanation}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Controls panel */}
            <div className={`pt-2 flex items-center justify-between gap-4 ${isRtl ? "flex-row" : "flex-row-reverse"}`}>
              <div className="text-xs text-slate-400 dark:text-slate-500 font-semibold italic">
                {isAnswered ? "✔" : "⏳"}
              </div>
              <button
                onClick={handleNext}
                disabled={!isAnswered}
                className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-white font-bold transition-all shadow-md cursor-pointer select-none ${
                  isAnswered 
                    ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/10" 
                    : "bg-slate-300 dark:bg-slate-800 text-slate-400 cursor-not-allowed shadow-none"
                }`}
              >
                <span>{currentIndex < activeQuestions.length - 1 ? t.nextQuestion : t.showResults}</span>
                {isRtl ? (
                  currentIndex < activeQuestions.length - 1 ? <ChevronLeft className="w-4 h-4" /> : <Trophy className="w-4 h-4" />
                ) : (
                  currentIndex < activeQuestions.length - 1 ? <ChevronRight className="w-4 h-4" /> : <Trophy className="w-4 h-4" />
                )}
              </button>
            </div>
          </motion.div>
        ) : (
          /* Finished State Screen */
          <motion.div
            key="results_screen"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-md text-center space-y-6"
          >
            <div className="relative inline-block">
              <div className="absolute inset-0 rounded-full bg-emerald-500/10 blur-xl animate-pulse" />
              <div className="w-24 h-24 rounded-full bg-linear-to-b from-amber-400 to-amber-600 flex items-center justify-center mx-auto shadow-lg relative">
                <Trophy className="w-12 h-12 text-white animate-bounce" />
              </div>
            </div>

            <div className="space-y-2">
              <h2 className={`text-2xl md:text-3xl font-black ${evaluation.color}`}>
                {evaluation.title}
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto leading-relaxed">
                {evaluation.subtitle}
              </p>
            </div>

            {/* Scoreboard Metrics */}
            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
                <span className="text-xs text-slate-400 dark:text-slate-500 block font-medium">{t.successRate}</span>
                <span className="text-3xl font-extrabold font-mono text-slate-800 dark:text-white">
                  {score} / {activeQuestions.length}
                </span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold block mt-1">
                  {Math.round((score / activeQuestions.length) * 100)}%
                </span>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 text-center flex flex-col justify-center">
                <span className="text-xs text-slate-400 dark:text-slate-500 block font-medium">{t.learningBonus}</span>
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold block mt-2">
                  <Award className="w-4 h-4 text-emerald-600 inline-block mr-1" />
                  {t.pointsAwarded.replace("{points}", String(score * 10))}
                </span>
              </div>
            </div>

            {/* Wrong questions review list */}
            {wrongAnswersList.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800 max-w-lg mx-auto">
                <h4 className={`font-extrabold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-2 ${isRtl ? "justify-start text-right" : "justify-end text-left"}`}>
                  <BookOpen className="w-4 h-4 text-rose-500" />
                  <span>{t.wrongAnswersReview}</span>
                </h4>
                
                <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
                  {wrongAnswersList.map((item, index) => (
                    <div key={index} className="bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl space-y-2 text-right">
                      <div className={`flex items-start gap-1.5 font-bold text-sm text-slate-800 dark:text-slate-200 ${isRtl ? "flex-row text-right" : "flex-row-reverse text-left"}`}>
                        <span className="text-rose-500 shrink-0">({index + 1})</span>
                        <p className="leading-relaxed">{item.question.questionText}</p>
                      </div>
                      <div className={`text-xs space-y-1.5 pr-2 pl-2 ${isRtl ? "border-r-2 border-slate-200 dark:border-slate-700 text-right" : "border-l-2 border-slate-200 dark:border-slate-700 text-left"}`}>
                        <p className="text-rose-600 dark:text-rose-400 flex items-center gap-1">
                          <span className="font-extrabold">{t.userAnswer}</span> 
                          <span>{item.userSelectionIdx === -1 ? t.timeRanOut : item.question.options[item.userSelectionIdx]}</span>
                        </p>
                        <p className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                          <span>{t.correctAnswerLabel}</span> 
                          <span>{item.question.options[item.question.correctIndex]}</span>
                        </p>
                        {item.question.explanation && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 select-text">
                            <span className="font-bold text-indigo-500 dark:text-indigo-400 block mb-0.5">{t.explanationLabel}</span>
                            <span>{item.question.explanation}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer buttons */}
            <div className="pt-4 flex items-center justify-center gap-4 max-w-sm mx-auto">
              <button
                onClick={handleRestart}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-bold text-sm transition-all border border-emerald-100 dark:border-emerald-900/50 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {t.restartQuiz}
              </button>

              <button
                onClick={onGoBack}
                className="flex-1 px-5 py-3 rounded-2xl bg-linear-to-r from-emerald-600 to-teal-750 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-sm transition-all shadow-md shadow-emerald-900/10 cursor-pointer"
              >
                {t.backToHome}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
