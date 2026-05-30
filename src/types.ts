export interface Question {
  id: string;
  categoryId: string;
  questionText: string;
  options: string[]; // exactly 4 options
  correctIndex: number; // 0 to 3
  explanation?: string; // a short explanation to display after answering
  isUserAdded?: boolean;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  colorClass: string; // for badge background
  textClass: string; // for text color
  progressColor: string; // for progress bar
  description: string;
  targetCount: number; // typically 500 as desired by user
}

export interface QuizSession {
  categoryId: string;
  questions: Question[];
  currentIndex: number;
  selectedAnswer: number | null; // index of selected answer
  isAnswered: boolean;
  score: number;
  history: {
    questionId: string;
    selectedIdx: number;
    isCorrect: boolean;
  }[];
}

export interface CategoryStats {
  completedCount: number; // how many times quiz completed
  highScore: number; // highest score achieved
  unlockedLevel: number;
}
