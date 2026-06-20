import React, { useState, useEffect, useMemo, useRef } from "react";
import { 
  Sparkles, 
  BookOpen, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  Volume2, 
  Eye, 
  EyeOff, 
  Award, 
  HelpCircle, 
  Trophy, 
  Menu, 
  ChevronRight, 
  ArrowRight, 
  Search, 
  Compass, 
  Check, 
  BookMarked, 
  Timer, 
  ChevronLeft,
  GraduationCap,
  Sparkle,
  BookmarkCheck,
  AlertTriangle,
  Lightbulb,
  Globe2,
  RefreshCw,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { examTickets, questionsData, Ticket, Question, QuestionOption } from "./questions";

export default function App() {
  // State variables
  const [activeTab, setActiveTab] = useState<"tickets" | "practice" | "dictionary" | "info">("tickets");
  
  // Ticket Drawing State
  const [drawnTicket, setDrawnTicket] = useState<Ticket | null>(null);
  const [ticketState, setTicketState] = useState<"idle" | "drawing" | "active" | "results">("idle");
  const [drawnTicketIndex, setDrawnTicketIndex] = useState<number>(-1);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  
  // Answers tracking
  // For Type 2: saves selected option key. For Type 1: tracks list of personal choices
  const [ticketAnswers, setTicketAnswers] = useState<Record<number, string>>({});
  const [conversationalDrafts, setConversationalDrafts] = useState<Record<number, string[]>>({});
  
  // Custom translation visibility tracking: mapping string keys e.g., "q_1", "opt_1_A" to boolean
  const [revealedTranslations, setRevealedTranslations] = useState<Record<string, boolean>>({});
  
  // Global performance stats retrieved from localStorage
  const [stats, setStats] = useState({
    ticketsCompleted: 0,
    perfectScores: 0,
    totalScore: 0, // aggregate correct answers in type 2
    questionsAnswered: 0, 
    starredWords: [] as string[]
  });

  // Mode: Practice Mode specific states
  const [practiceCategory, setPracticeCategory] = useState<"all" | "type1" | "type2">("all");
  const [practiceSearch, setPracticeSearch] = useState<string>("");
  const [practiceAnswers, setPracticeAnswers] = useState<Record<number, string>>({});

  // Dictionary quick quiz
  const [dictSearch, setDictSearch] = useState("");
  const [quizWordIndex, setQuizWordIndex] = useState<number>(0);
  const [quizAnswerVisible, setQuizAnswerVisible] = useState(false);

  // Time tracking for ticket exams
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Notification / toast state
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  // Load stats from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("sp_hy_exam_stats");
    if (saved) {
      try {
        setStats(JSON.parse(saved));
      } catch (e) {
        console.error("Error parsing saved stats", e);
      }
    }
  }, []);

  // Save stats to localStorage
  const saveStats = (updatedStats: typeof stats) => {
    setStats(updatedStats);
    localStorage.setItem("sp_hy_exam_stats", JSON.stringify(updatedStats));
  };

  // Timer logic
  useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => {
        setSecondsElapsed(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [timerActive]);

  // Toast notifier helper
  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Text-To-Speech Pronunciation Feature (Spanish accent)
  const speakSpanish = (text: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation(); // Avoid triggering details toggle when clicking speaker icon
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      // Remove Spanish upside down question marks/accents for clean pronunciation standard if necessary
      const cleanText = text.replace(/¿/g, "").replace(/¡/g, "");
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = "es-ES";
      utterance.rate = 0.85; // Natural speed for learners
      
      // Try to find native Spanish voice if available
      const voices = window.speechSynthesis.getVoices();
      const esVoice = voices.find(v => v.lang.startsWith("es-ES") || v.lang.startsWith("es-"));
      if (esVoice) {
        utterance.voice = esVoice;
      }
      
      window.speechSynthesis.speak(utterance);
      showToast("🔊 Նվագարկվում է Իսպաներեն արտասանությունը...", "info");
    } else {
      showToast("Ձեր սարքը կամ բրաուզերը չի աջակցում արտասանության նվագարկումը:", "error");
    }
  };

  // Speech helper to speak the whole block (Question + selected options)
  const speakQuestionBlock = (question: Question) => {
    const text = `${question.questionEs}. ${question.options.map(o => `${o.key}: ${o.textEs}`).join(". ")}`;
    speakSpanish(text);
  };

  // Toggle explicit translation reveals
  const toggleTranslation = (key: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setRevealedTranslations(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Reveal all translations for the current question
  const revealEverythingForQuestion = (question: Question) => {
    setRevealedTranslations(prev => {
      const updated = { ...prev };
      updated[`q_${question.id}`] = true;
      question.options.forEach(opt => {
        updated[`opt_${question.id}_${opt.key}`] = true;
      });
      return updated;
    });
    showToast("Բոլոր թարգմանությունները բացված են հարցի համար:", "success");
  };

  // Handle option clicks in conversational (Type 1) questions
  const selectConversationalOption = (questionId: number, optionKey: string) => {
    // Reveal option translation immediately on click
    setRevealedTranslations(prev => ({
      ...prev,
      [`opt_${questionId}_${optionKey}`]: true
    }));

    setConversationalDrafts(prev => {
      const current = prev[questionId] || [];
      if (current.includes(optionKey)) {
        return {
          ...prev,
          [questionId]: current.filter(k => k !== optionKey)
        };
      } else {
        return {
          ...prev,
          [questionId]: [...current, optionKey]
        };
      }
    });
  };

  // Handle MCQ (Type 2) option selections in Active Ticket
  const selectVocabularyAnswer = (questionId: number, optionKey: string) => {
    if (ticketAnswers[questionId]) return; // Already answered

    // Keep translation revealed on click
    setRevealedTranslations(prev => ({
      ...prev,
      [`opt_${questionId}_${optionKey}`]: true
    }));

    setTicketAnswers(prev => ({
      ...prev,
      [questionId]: optionKey
    }));

    // Trigger score sound / visual cue feedback
    if (optionKey === "A") {
      showToast("🎉 Ճիշտ պատասխան! ¡Excelente!", "success");
    } else {
      showToast("❌ Սխալ պատասխան: Տես ճիշտ տարբերակը (A)", "error");
    }
  };

  // Pull / Draw Ticket action with simulated physics-like shuffling
  const startDrawingTicket = (index: number) => {
    if (ticketState === "drawing") return;
    setDrawnTicketIndex(index);
    setTicketState("drawing");
    
    // Simulate interactive shuffle delay
    setTimeout(() => {
      const ticket = examTickets[index];
      setDrawnTicket(ticket);
      setTicketState("active");
      setCurrentQuestionIndex(0);
      setTicketAnswers({});
      setConversationalDrafts({});
      setRevealedTranslations({});
      setSecondsElapsed(0);
      setTimerActive(true);
      showToast(`🎫 Դուք քաշեցիք ${ticket.nameHy}-ը`, "success");
    }, 1200);
  };

  // Complete ticket and summarize results
  const finishTicketExam = () => {
    if (!drawnTicket) return;
    setTimerActive(false);

    // Calculate score
    const type2Questions = drawnTicket.questions.filter(q => q.type === 2);
    let score = 0;
    type2Questions.forEach(q => {
      if (ticketAnswers[q.id] === "A") {
        score += 1;
      }
    });

    // Update global statistics
    const isPerfect = score === type2Questions.length;
    const newStats = {
      ...stats,
      ticketsCompleted: stats.ticketsCompleted + 1,
      perfectScores: stats.perfectScores + (isPerfect ? 1 : 0),
      totalScore: stats.totalScore + score,
      questionsAnswered: stats.questionsAnswered + type2Questions.length
    };
    saveStats(newStats);
    setTicketState("results");
  };

  // Navigation inside drawn ticket
  const nextQuestion = () => {
    if (!drawnTicket) return;
    if (currentQuestionIndex < drawnTicket.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      finishTicketExam();
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  // Exit ticket exam environment
  const exitTicketScreen = () => {
    setDrawnTicket(null);
    setTicketState("idle");
    setTimerActive(false);
  };

  // Return formatted time (mm:ss)
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Complete vocabulary list derived from exam questions
  const dictItems = useMemo(() => {
    const list: { es: string; hy: string; noteEs?: string; noteHy?: string; id: number }[] = [];
    questionsData.forEach(q => {
      if (q.type === 2 && q.extraContextEs) {
        // e.g: "caro — թանկ" -> parse Spanish & Armenian
        const parts = q.extraContextEs.split("—");
        const esWord = parts[0]?.trim();
        const hyWord = parts[1]?.trim();
        
        // Also extract current word synonyms/antonyms
        const detailsHy = `Ճիշտ պատասխանը՝ ${q.options[0].textEs} (${q.options[0].textHy})`;
        const qText = q.questionEs;

        list.push({
          es: esWord || q.options[0].textEs,
          hy: hyWord || q.options[0].textHy,
          noteEs: qText,
          noteHy: `${q.questionHy} — ${detailsHy}`,
          id: q.id
        });
      }
    });
    return list;
  }, []);

  // Filter dictionary items
  const filteredDictItems = useMemo(() => {
    const query = dictSearch.toLowerCase().trim();
    if (!query) return dictItems;
    return dictItems.filter(item => 
      item.es.toLowerCase().includes(query) || 
      item.hy.toLowerCase().includes(query) ||
      (item.noteHy && item.noteHy.toLowerCase().includes(query))
    );
  }, [dictSearch, dictItems]);

  // Starred vocabulary toggle
  const toggleStarWord = (esWord: string) => {
    const current = [...stats.starredWords];
    if (current.includes(esWord)) {
      const updated = current.filter(w => w !== esWord);
      saveStats({ ...stats, starredWords: updated });
      showToast(`⭐ Բառը հեռացվեց ընտրանուց`, "info");
    } else {
      const updated = [...current, esWord];
      saveStats({ ...stats, starredWords: updated });
      showToast(`⭐ Բառն ավելացվել է ընտրանիում`, "success");
    }
  };

  // Dictionary game helper
  const nextQuizWord = () => {
    setQuizAnswerVisible(false);
    setQuizWordIndex(Math.floor(Math.random() * dictItems.length));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col antialiased">
      
      {/* Visual background atmospheric shapes representational of Spanish-Armenian context */}
      <div className="absolute top-0 left-0 w-full h-2.5 bg-yellow-400 z-50" />
      
      {/* Toast Notification Container */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.95 }}
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3.5 rounded-full shadow-xl flex items-center gap-3 text-sm font-medium border ${
              toast.type === "success" 
                ? "bg-emerald-50 text-emerald-800 border-emerald-200" 
                : toast.type === "error" 
                ? "bg-rose-50 text-rose-800 border-rose-200" 
                : "bg-white text-indigo-800 border-indigo-200"
            }`}
          >
            <div className={`w-2.5 h-2.5 rounded-full ${
              toast.type === "success" ? "bg-emerald-500" : toast.type === "error" ? "bg-rose-500" : "bg-indigo-500"
            }`} />
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header Layout */}
      <header className="bg-indigo-600 border-b-4 border-indigo-800 sticky top-0 z-40 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-4 md:py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-yellow-400 rounded-2xl flex items-center justify-center text-indigo-900 shadow-inner">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black font-display tracking-tight text-white uppercase">
                  Իսպաներենի Քննություն
                </h1>
                <span className="text-[10px] uppercase font-mono font-bold tracking-widest bg-yellow-400 text-indigo-900 px-2 py-0.5 rounded-full">
                  Prep App
                </span>
              </div>
              <p className="text-xs text-indigo-100 font-medium">
                A1-A2 Մակարդակի Քննական Տոմսերի և Բառապաշարի Մարզիչ — Ticket System
              </p>
            </div>
          </div>

          {/* Stat metrics */}
          <div className="flex gap-4 items-center">
            <div className="text-center bg-indigo-500/60 border border-indigo-400 rounded-xl px-3 py-1.5 min-w-[70px] text-white">
              <div className="text-xs text-indigo-200 font-medium">Հանձնված</div>
              <div className="text-sm font-bold">{stats.ticketsCompleted} <span className="text-[10px] text-indigo-250 font-normal">տոմս</span></div>
            </div>
            <div className="text-center bg-indigo-500/60 border border-indigo-400 rounded-xl px-3 py-1.5 min-w-[70px] text-white">
              <div className="text-xs text-indigo-200 font-medium font-bold">Ճիշտ</div>
              <div className="text-sm font-bold text-yellow-300">{stats.totalScore} <span className="text-[10px] text-indigo-250 font-normal">հարց</span></div>
            </div>
            <div className="text-center bg-indigo-500/60 border border-indigo-400 rounded-xl px-3 py-1.5 min-w-[70px] text-white">
              <div className="text-xs text-indigo-200 font-medium font-mono">⭐ Ընտրանի</div>
              <div className="text-sm font-bold text-yellow-300">{stats.starredWords.length}</div>
            </div>
          </div>
          
        </div>

        {/* Dynamic Nav Tabs */}
        <div className="border-t border-indigo-500/30 bg-indigo-700">
          <div className="max-w-6xl mx-auto px-4 flex justify-start gap-1 overflow-x-auto scrollbar-none">
            <button
              onClick={() => { setActiveTab("tickets"); exitTicketScreen(); }}
              className={`px-5 py-3 text-xs uppercase tracking-wider font-bold transition-all border-b-4 flex items-center gap-2 whitespace-nowrap ${
                activeTab === "tickets" 
                  ? "border-yellow-400 text-yellow-300 bg-indigo-600/40" 
                  : "border-transparent text-indigo-200 hover:text-white"
              }`}
            >
              <Award className="w-4 h-4" />
              Քննական Տոմսեր
            </button>
            <button
              onClick={() => { setActiveTab("practice"); exitTicketScreen(); }}
              className={`px-5 py-3 text-xs uppercase tracking-wider font-bold transition-all border-b-4 flex items-center gap-2 whitespace-nowrap ${
                activeTab === "practice" 
                  ? "border-yellow-400 text-yellow-300 bg-indigo-600/40" 
                  : "border-transparent text-indigo-200 hover:text-white"
              }`}
            >
              <Compass className="w-4 h-4" />
              Մարզում և Թեսթ
            </button>
            <button
              onClick={() => { setActiveTab("dictionary"); exitTicketScreen(); }}
              className={`px-5 py-3 text-xs uppercase tracking-wider font-bold transition-all border-b-4 flex items-center gap-2 whitespace-nowrap ${
                activeTab === "dictionary" 
                  ? "border-yellow-400 text-yellow-300 bg-indigo-600/40" 
                  : "border-transparent text-indigo-200 hover:text-white"
              }`}
            >
              <BookMarked className="w-4 h-4" />
              Բառարան-Քարտարան
            </button>
            <button
              onClick={() => { setActiveTab("info"); exitTicketScreen(); }}
              className={`px-5 py-3 text-xs uppercase tracking-wider font-bold transition-all border-b-4 flex items-center gap-2 whitespace-nowrap ${
                activeTab === "info" 
                  ? "border-yellow-400 text-yellow-300 bg-indigo-600/40" 
                  : "border-transparent text-indigo-200 hover:text-white"
              }`}
            >
              <Info className="w-4 h-4" />
              Կանոններ
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 relative z-10">
        
        {/* ======================================================== */}
        {/* TAB 1: TICKETS INTERACTIVE ENVIRONMENT */}
        {/* ======================================================== */}
        {activeTab === "tickets" && (
          <div>
            {ticketState === "idle" && (
              <div className="space-y-8 py-4">
                {/* Welcoming banner with Vibrant Palette */}
                <div className="bg-gradient-to-br from-indigo-700 via-indigo-650 to-indigo-900 rounded-[32px] p-6 sm:p-8 text-white relative overflow-hidden border-4 border-indigo-950 shadow-[6px_6px_0px_0px_#1e1b4b]">
                  <div className="absolute right-0 bottom-0 top-0 opacity-10 flex items-center pr-6 pointer-events-none">
                    <Globe2 className="w-72 h-72 text-white" />
                  </div>
                  
                  <div className="max-w-lg space-y-4 relative z-10">
                    <span className="px-3 py-1 bg-yellow-400 text-indigo-950 text-[11px] font-mono font-black tracking-widest rounded-full uppercase shadow-sm">
                      Քննական Սիմուլյատոր
                    </span>
                    <h2 className="text-3xl font-black font-display tracking-tight sm:text-4xl uppercase text-white">
                      Քաշե՛ր Ձեր Քննական Տոմսը
                    </h2>
                    <p className="text-indigo-100 text-sm font-medium leading-relaxed">
                      Յուրաքանչյուր քննական տոմս պարունակում է 6 հարց՝ 3-ը խոսակցական իրավիճակային, 3-ը՝ բառապաշարի և հականիշների թեստ։
                    </p>
                    <div className="flex gap-4 text-xs font-mono pt-2">
                      <div className="flex items-center gap-1.5 text-yellow-300 font-bold">
                        <Check className="w-4 h-4 text-yellow-400" />
                        Կտտացրու նախադասությանը՝ թարգմանելու
                      </div>
                      <div className="flex items-center gap-1.5 text-yellow-300 font-bold">
                        <Volume2 className="w-4 h-4 text-yellow-400" />
                        Լսիր ճիշտ արտասանությունը
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ticket Shuffling and Drawing Station */}
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-black text-slate-800 font-display uppercase tracking-tight">Իսպաներենի 6 Քննական Տոմսերը</h3>
                      <p className="text-xs text-slate-500 font-medium">Ընտրեք կամ քաշեք տոմսերից մեկը քննությունը սկսելու համար</p>
                    </div>
                    <button 
                      onClick={() => {
                        const randomIndex = Math.floor(Math.random() * examTickets.length);
                        startDrawingTicket(randomIndex);
                      }}
                      className="px-6 py-3.5 bg-yellow-400 hover:bg-yellow-300 text-indigo-950 font-black rounded-xl text-xs shadow-[4px_4px_0px_0px_#1e1b4b] border-2 border-indigo-950 transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_0px_#1e1b4b] flex items-center gap-2 uppercase tracking-wider cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Քաշել Պատահական Տոմս
                    </button>
                  </div>

                  {/* Simulated physical layout of tickets */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
                    {examTickets.map((ticket, index) => {
                      const isDrawingThis = ticketState === "drawing" && drawnTicketIndex === index;
                      return (
                        <div 
                          key={ticket.id}
                          className={`relative rounded-3xl border-4 border-slate-200 bg-white p-6 shadow-md hover:shadow-xl transition-all group overflow-hidden flex flex-col justify-between min-h-[200px] cursor-pointer hover:border-indigo-400 ${
                            isDrawingThis ? "ring-4 ring-indigo-500 scale-95 opacity-50 duration-500" : ""
                          }`}
                          onClick={() => startDrawingTicket(index)}
                        >
                          {/* Vibrant color ribbon watermark */}
                          <div className="absolute top-0 right-0 w-24 h-1 bg-gradient-to-r from-indigo-500 via-yellow-400 to-indigo-600" />
                          
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-mono text-indigo-650 font-bold uppercase tracking-widest">{ticket.nameEs}</span>
                              <div className="w-8 h-8 rounded-xl bg-indigo-50 border-2 border-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-mono font-black group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-colors">
                                0{ticket.id}
                              </div>
                            </div>
                            <h4 className="text-xl font-bold text-slate-900 font-display transition-colors group-hover:text-indigo-600">
                              {ticket.nameHy}
                            </h4>
                            <p className="text-xs text-slate-500 font-medium">
                              Պարունակում է {ticket.questions.length} քննական հարցեր և թարգմանություններ։
                            </p>
                          </div>

                          <div className="pt-4 flex items-center justify-between border-t border-slate-100 mt-4 text-xs font-bold text-slate-500">
                            <span className="flex items-center gap-1 font-mono text-[10px] text-indigo-600">
                              <BookOpen className="w-3.5 h-3.5 text-indigo-500" /> 6 հարց
                            </span>
                            <span className="text-indigo-600 font-black tracking-wider uppercase group-hover:translate-x-1.5 transition-transform inline-flex items-center gap-1 text-[11px]">
                              Քննել <ChevronRight className="w-3.5 h-3.5" />
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Performance stats reset warning option */}
                <div className="flex items-center justify-between bg-slate-100 border-2 border-slate-200 rounded-2xl p-4 text-xs">
                  <div className="flex items-center gap-2.5 text-slate-600 font-medium">
                    <Trophy className="w-4 h-4 text-yellow-500" />
                    <span>Յուրաքանչյուր ճիշտ պատասխանված հարց ավելացնում է Ձեր ընդհանուր վարկանիշը:</span>
                  </div>
                  <button 
                    onClick={() => {
                      if(confirm("Ցանկանու՞մ եք զրոյացնել հանձնված տոմսերի վիճակագրությունը:")) {
                        saveStats({ ticketsCompleted: 0, perfectScores: 0, totalScore: 0, questionsAnswered: 0, starredWords: [] });
                        showToast("Վիճակագրությունը հաջողությամբ զրոյացվեց", "info");
                      }
                    }}
                    className="text-slate-400 hover:text-indigo-600 font-bold transition-colors inline-flex items-center gap-1 underline cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Զրոյացնել
                  </button>
                </div>
              </div>
            )}

            {/* Shuffling loader screen */}
            {ticketState === "drawing" && (
              <div className="flex flex-col items-center justify-center py-24 space-y-6">
                <div className="relative w-24 h-24">
                  {/* Outer spinning ring */}
                  <div className="absolute inset-0 rounded-full border-4 border-indigo-100 border-t-indigo-650 animate-spin" />
                  {/* Center static ticket card emblem */}
                  <div className="absolute inset-2.5 bg-yellow-400 rounded-full flex items-center justify-center text-indigo-950 shadow-inner">
                    <Award className="w-8 h-8 animate-pulse" />
                  </div>
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-black font-display text-indigo-950 animate-pulse uppercase tracking-tight">
                    Քաշում ենք քննական տոմսը...
                  </h3>
                  <p className="text-xs text-slate-500 font-medium max-w-xs">
                    Համակարգը պատրաստում է Ձեր զեկույցը, հարցաաշարը և իսպաներեն թարգմանությունները։
                  </p>
                </div>
              </div>
            )}

            {/* ACTIVATED EXAM VIEW */}
            {ticketState === "active" && drawnTicket && (
              <div className="py-4 space-y-6">
                
                {/* Active Exam Control Panel */}
                <div className="bg-white border-2 border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={exitTicketScreen}
                      className="p-1.5 text-slate-400 hover:text-indigo-650 transition-colors border border-slate-100 hover:bg-slate-50 rounded-lg cursor-pointer"
                      title="Դուրս գալ"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-slate-900 font-display">Իսպաներենի {drawnTicket.nameHy}</h4>
                        <span className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 px-2.5 py-0.5 rounded-full font-bold font-mono">Exam in Progress</span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium">
                        Քննական հարց՝ {currentQuestionIndex + 1}-ը {drawnTicket.questions.length}-ից
                      </p>
                    </div>
                  </div>

                  {/* Progress timeline bars with Vibrant Palette */}
                  <div className="flex gap-1.5 w-full md:w-auto max-w-xs justify-center flex-1 px-4">
                    {drawnTicket.questions.map((q, idx) => {
                      const isAnswered = q.type === 2 ? !!ticketAnswers[q.id] : (conversationalDrafts[q.id]?.length > 0);
                      const isCurrent = currentQuestionIndex === idx;
                      return (
                        <div 
                          key={q.id}
                          className={`h-2.5 rounded-full flex-1 transition-all ${
                            isCurrent 
                              ? "bg-indigo-600 ring-2 ring-indigo-200" 
                              : isAnswered 
                              ? "bg-indigo-950" 
                              : "bg-slate-200"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono font-medium">
                    <div className="flex items-center gap-1.5 text-slate-700 bg-indigo-55/65 bg-indigo-50 px-3 py-1.5 rounded-md border border-indigo-100">
                      <Timer className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
                      <span>{formatTime(secondsElapsed)}</span>
                    </div>
                    <button
                      onClick={finishTicketExam}
                      className="px-4 py-2 bg-indigo-950 hover:bg-slate-900 text-white rounded-lg text-xs font-black shadow transition-all uppercase cursor-pointer"
                    >
                      Ավարտել
                    </button>
                  </div>
                </div>

                {/* ACTIVE QUESTION PANEL GRID */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Left Column: Huge interactive Question Card conforming to Vibrant Palette */}
                  <div className="lg:col-span-2 space-y-6">
                    {(() => {
                      const question = drawnTicket.questions[currentQuestionIndex];
                      const isQTranslated = !!revealedTranslations[`q_${question.id}`];

                      return (
                        <div className="bg-white border-4 border-slate-200 rounded-[32px] sm:rounded-[40px] shadow-xl p-6 sm:p-10 pt-10 sm:pt-12 space-y-6 relative group hover:border-indigo-400 transition-colors">
                          
                          {/* Floating indicator tag on top of card */}
                          <div className="absolute -top-4 left-8 bg-indigo-600 text-white px-5 py-1.5 rounded-full text-[10px] font-mono font-black uppercase tracking-wider shadow-md">
                            📍 {question.type === 1 ? "Խոսակցական Իրավիճակ" : "Բառապաշարային Թեստ"}
                          </div>

                          {/* Top controls row */}
                          <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                            <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">
                              Spanish-Armenian Exam Ticket System
                            </span>
                            <div className="flex gap-2">
                              <button 
                                onClick={() => speakQuestionBlock(question)}
                                className="p-1 px-2.5 rounded-lg text-indigo-700 hover:text-indigo-950 bg-indigo-50 hover:bg-indigo-100 text-xs font-bold transition-colors flex items-center gap-1"
                                title="Լսել ամբողջը"
                              >
                                <Volume2 className="w-3.5 h-3.5" /> Լսել ամբողջը
                              </button>
                              <button
                                onClick={() => revealEverythingForQuestion(question)}
                                className="p-1 px-2 text-xs font-bold rounded-lg text-indigo-600 border border-indigo-200 hover:bg-indigo-50 transition-colors"
                              >
                                Բացել բոլորը
                              </button>
                            </div>
                          </div>

                          {/* The Spanish Question Block */}
                          <div 
                            className="space-y-4 cursor-pointer group rounded-2xl p-4 -mx-2 hover:bg-indigo-50/30 active:bg-indigo-50/50 transition-colors border border-transparent hover:border-indigo-100"
                            onClick={() => toggleTranslation(`q_${question.id}`)}
                          >
                            <div className="flex items-start justify-between gap-4">
                              <div className="space-y-1">
                                <span className="text-[10px] uppercase font-mono tracking-wider font-black text-indigo-550 text-indigo-600 block">Իսպաներեն հարցը</span>
                                <h3 className="text-2xl sm:text-3xl font-black font-display leading-tight text-slate-800 group-hover:text-indigo-650 transition-colors">
                                  {question.questionEs}
                                </h3>
                              </div>
                              <div className="flex gap-1 shrink-0">
                                <button 
                                  onClick={(e) => speakSpanish(question.questionEs, e)}
                                  className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
                                  title="Արտասանել"
                                >
                                  <Volume2 className="w-5 h-5" />
                                </button>
                                <div className="p-2 text-slate-400 hover:text-indigo-600">
                                  {isQTranslated ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </div>
                              </div>
                            </div>

                            {/* Question translation revealed here */}
                            <AnimatePresence initial={false}>
                              {isQTranslated && (
                                <motion.div 
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="overflow-hidden"
                                >
                                  <div className="pt-3 border-t-2 border-dashed border-slate-100 text-indigo-600 text-xl font-bold italic flex items-center gap-2">
                                    <span className="text-[10px] font-mono font-black uppercase py-0.5 px-2 bg-yellow-400 text-indigo-900 rounded-md">Հայերեն</span>
                                    <span>{question.questionHy}</span>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>

                            {!isQTranslated && (
                              <p className="text-[11px] text-slate-400 italic font-medium">
                                💡 Կտտացրու հարցի վրա՝ հայերեն թարգմանությունը տեսնելու համար
                              </p>
                            )}
                          </div>

                          {/* Extra lexical helper definition if exists */}
                          {question.extraContextEs && (
                            <div className="bg-yellow-100/55 bg-yellow-50 border-2 border-yellow-200/70 p-4 rounded-2xl flex items-center gap-3 text-xs text-indigo-950 font-bold">
                              <Lightbulb className="w-4 h-4 text-indigo-900 shrink-0" />
                              <div>
                                <span className="font-extrabold uppercase tracking-wide text-indigo-700 mr-1">Հուշում:</span> {question.extraContextHy}
                              </div>
                            </div>
                          )}

                          {/* OPTIONS SELECTOR BOXES */}
                          <div className="space-y-4 pt-4">
                            <span className="text-[10px] uppercase font-mono tracking-wider font-black text-slate-400 block mb-1">
                              Պատասխանի Տարբերակներ (Սեղմիր թարգմանելու կամ պատասխանելու համար)
                            </span>

                            {question.options.map((opt) => {
                              const isOptTranslated = !!revealedTranslations[`opt_${question.id}_${opt.key}`];
                              
                              // Check selected/active values
                              let isSelected = false;
                              let isCorrect = false;
                              let isWrong = false;

                              if (question.type === 1) {
                                // Conversational: multi draft picker
                                isSelected = (conversationalDrafts[question.id] || []).includes(opt.key);
                              } else {
                                // MCQ quiz type: correct is always A. Other selected is wrong
                                const userAns = ticketAnswers[question.id];
                                isSelected = userAns === opt.key;
                                isCorrect = userAns && opt.key === "A";
                                isWrong = userAns && opt.key !== "A" && isSelected;
                              }

                              return (
                                <div 
                                  key={opt.key}
                                  onClick={() => {
                                    if (question.type === 1) {
                                      selectConversationalOption(question.id, opt.key);
                                    } else {
                                      selectVocabularyAnswer(question.id, opt.key);
                                    }
                                  }}
                                  className={`rounded-2xl border-2 p-4 transition-all duration-200 cursor-pointer ${
                                    isSelected 
                                      ? question.type === 1 
                                        ? "bg-indigo-50/85 border-indigo-400 text-indigo-950 shadow-[4px_4px_0px_0px_rgba(79,70,229,0.15)] font-bold" 
                                        : isCorrect
                                        ? "bg-emerald-50 border-emerald-500 text-emerald-955 ring-1 ring-emerald-500 shadow-sm font-bold" 
                                        : "bg-rose-50 border-rose-500 text-rose-955 ring-1 ring-rose-500 shadow-sm font-bold"
                                      : (question.type === 2 && ticketAnswers[question.id] && opt.key === "A")
                                      ? "bg-emerald-50/50 border-emerald-300 text-emerald-800"
                                      : "bg-slate-50/50 border-slate-200 hover:bg-indigo-50 hover:border-indigo-300"
                                  }`}
                                >
                                  <div className="flex items-start justify-between gap-4">
                                    <div className="flex items-start gap-4 flex-1">
                                      {/* Beautiful indicator marker */}
                                      <div className={`mt-0.5 w-8 h-8 rounded-xl flex items-center justify-center text-sm font-mono font-black shrink-0 ${
                                        isSelected 
                                          ? question.type === 1 
                                            ? "bg-indigo-600 text-white" 
                                            : isCorrect 
                                            ? "bg-emerald-500 text-white" 
                                            : "bg-rose-500 text-white"
                                          : (question.type === 2 && ticketAnswers[question.id] && opt.key === "A")
                                          ? "bg-emerald-500/80 text-white"
                                          : "bg-white border-2 border-slate-300 text-slate-500"
                                      }`}>
                                        {opt.key}
                                      </div>

                                      <div className="space-y-1 flex-1">
                                        <div className="text-slate-800 font-extrabold text-base">
                                          {opt.textEs}
                                        </div>
                                        
                                        {/* Nested translation segment */}
                                        <AnimatePresence initial={false}>
                                          {isOptTranslated && (
                                            <motion.div 
                                              initial={{ opacity: 0, height: 0 }}
                                              animate={{ opacity: 1, height: "auto" }}
                                              exit={{ opacity: 0, height: 0 }}
                                              className="overflow-hidden"
                                            >
                                              <p className="text-indigo-600 text-sm font-semibold italic pt-2 border-t border-dashed border-slate-100">
                                                {opt.textHy}
                                              </p>
                                            </motion.div>
                                          )}
                                        </AnimatePresence>
                                      </div>
                                    </div>

                                    {/* Action items with high-polish Vibrant style */}
                                    <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
                                      <button 
                                        onClick={(e) => speakSpanish(opt.textEs, e)}
                                        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-indigo-600 transition-colors cursor-pointer"
                                        title="Արտասանել"
                                      >
                                        <Volume2 className="w-4.5 h-4.5" />
                                      </button>
                                      <button 
                                        onClick={(e) => toggleTranslation(`opt_${question.id}_${opt.key}`, e)}
                                        className={`p-1.5 rounded-lg border-2 transition-all cursor-pointer ${
                                          isOptTranslated 
                                            ? "text-indigo-700 bg-indigo-50 border-indigo-200" 
                                            : "text-slate-400 border-transparent hover:border-slate-200 hover:text-indigo-650"
                                        }`}
                                        title="Թարգմանել"
                                      >
                                        {isOptTranslated ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                        </div>
                      );
                    })()}

                    {/* Step buttons styled chunkily */}
                    <div className="flex justify-between items-center bg-white border-4 border-slate-200 p-5 rounded-[24px] shadow-md">
                      <button
                        onClick={prevQuestion}
                        disabled={currentQuestionIndex === 0}
                        className="px-5 py-3 border-2 border-slate-200 rounded-xl text-xs font-bold hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-white text-slate-700 transition-colors flex items-center gap-2 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" /> Նախորդը
                      </button>

                      <div className="text-xs font-mono font-black text-indigo-950">
                        Հարց {currentQuestionIndex + 1} / {drawnTicket.questions.length}
                      </div>

                      {currentQuestionIndex < drawnTicket.questions.length - 1 ? (
                        <button
                          onClick={nextQuestion}
                          className="px-5 py-3 bg-indigo-950 hover:bg-slate-900 text-white rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer font-display"
                        >
                          Հաջորդը <ChevronRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={finishTicketExam}
                          className="px-6 py-3 bg-yellow-400 hover:bg-yellow-300 text-indigo-950 border-2 border-indigo-950 font-black rounded-xl text-xs shadow-[3px_3px_0px_0px_#1e1b4b] transition-all hover:-translate-y-0.5 active:translate-y-0.5 inline-flex items-center gap-2 cursor-pointer font-display uppercase font-bold"
                        >
                          <CheckCircle2 className="w-4 h-4" /> Ավարտել Քննությունը
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Active Exam Sidebar conforming to Vibrant Palette */}
                  <div className="space-y-6">
                    
                    {/* General tips for Spanish syntax */}
                    <div className="bg-white border-4 border-slate-200 rounded-[28px] p-6 shadow-md space-y-4 hover:border-indigo-400 transition-colors">
                      <h4 className="text-sm font-black text-slate-800 border-b-2 border-slate-100 pb-3 font-display flex items-center gap-2">
                        <Lightbulb className="w-4.5 h-4.5 text-yellow-500" />
                        Իսպաներենի Ակնթարթային Օգնական
                      </h4>
                      
                      <div className="text-xs space-y-3 leading-relaxed text-slate-650 font-medium">
                        <p>
                          <span className="font-extrabold text-indigo-600">Հակադրություններ (Antónimos):</span>
                          <br />
                          Իսպաներենում հականիշները հաճախ արտահայտվում են վերջավորությունների կամ արմատների փոփոխությամբ (օր.՝ <span className="font-mono bg-indigo-50 text-indigo-700 p-1 rounded font-bold">caro - barato</span>):
                        </p>
                        <p>
                          <span className="font-extrabold text-indigo-600">Գոյականի Սեռը:</span>
                          <br />
                          <span className="bg-slate-100 p-1 rounded font-bold text-slate-800">-o</span>-ով վերջացող բառերը սովորաբար արական են (օր.՝ <span className="italic font-bold">el dormitorio</span>), իսկ <span className="bg-slate-100 p-1 rounded font-bold text-slate-800">-a</span>-ով վերջացողները՝ իգական (օր.՝ <span className="italic font-bold">la cocina</span>):
                        </p>
                        <p className="bg-yellow-50 p-3 rounded-2xl border-2 border-yellow-200 text-[11px] text-indigo-950 font-bold leading-normal">
                          💡 <span className="font-extrabold">Հիշեցում:</span> Կտտացրու ցանկացած Իսպաներեն նախադասության կամ պատասխանի վրա՝ հայերեն թարգմանությունը վայրկենական բացելու համար:
                        </p>
                      </div>
                    </div>

                    {/* Quick Dictionary lookup panel */}
                    <div className="bg-white border-4 border-slate-200 rounded-[28px] p-6 shadow-md space-y-4 hover:border-indigo-400 transition-colors">
                      <h4 className="text-sm font-black text-slate-800 border-b-2 border-slate-100 pb-3 font-display flex items-center gap-2">
                        <BookMarked className="w-4.5 h-4.5 text-indigo-600" />
                        Քննական Բառարան (Quick)
                      </h4>
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={dictSearch}
                          onChange={(e) => setDictSearch(e.target.value)}
                          placeholder="Փնտրել բառ..."
                          className="w-full text-xs px-3.5 py-2.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 font-bold text-slate-700 placeholder-slate-400"
                        />
                        <div className="max-h-[160px] overflow-y-auto divide-y divide-slate-100 pr-1 text-xs">
                          {filteredDictItems.slice(0, 5).map(item => (
                            <div key={item.id} className="py-2.5 flex items-center justify-between">
                              <div>
                                <span className="font-extrabold font-mono text-slate-800">{item.es}</span>
                                <span className="text-slate-350 mx-1.5">|</span>
                                <span className="text-slate-600 font-medium">{item.hy}</span>
                              </div>
                              <button onClick={() => speakSpanish(item.es)} className="p-1 hover:bg-slate-100 rounded-md text-slate-400 hover:text-indigo-650 cursor-pointer">
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                  </div>

                </div>

              </div>
            )}

            {/* RESULTS INSIGHT REPORT VIEW */}
            {ticketState === "results" && drawnTicket && (
              <div className="py-6 max-w-2xl mx-auto space-y-8">
                
                {/* Visual diploma certificate wrapper */}
                <div className="bg-gradient-to-br from-indigo-50 to-indigo-50/50 border-4 border-indigo-950 rounded-[40px] p-8 sm:p-10 text-center space-y-6 relative overflow-hidden shadow-2xl shadow-indigo-100">
                  
                  {/* Decorative stamp seal */}
                  <div className="absolute -top-10 -right-10 w-40 h-40 bg-yellow-400/15 rounded-full flex items-center justify-center text-yellow-500 pointer-events-none transform rotate-12">
                    <Award className="w-20 h-20" />
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs uppercase tracking-widest font-mono text-indigo-600 block font-black">
                      EXAMEN DE ESPAÑOL REPORTE
                    </span>
                    <h2 className="text-3xl font-black font-display tracking-tight text-indigo-950 uppercase">
                      Քննական Ամփոփագիր
                    </h2>
                    <p className="text-xs text-slate-500 font-bold">
                      Տոմս՝ {drawnTicket.nameHy} • Տևողությունը՝ {formatTime(secondsElapsed)}
                    </p>
                  </div>

                  {/* Calculated metrics score visualizer with Vibrant Palette */}
                  {(() => {
                    const type2Questions = drawnTicket.questions.filter(q => q.type === 2);
                    let correctCount = 0;
                    type2Questions.forEach(q => {
                      if (ticketAnswers[q.id] === "A") {
                        correctCount += 1;
                      }
                    });

                    const percentage = Math.round((correctCount / type2Questions.length) * 100);
                    
                    // Grade naming logic
                    let gradeEs = "SUSPENSO";
                    let gradeHy = "Անբավարար";
                    let gradeColor = "text-rose-700 bg-rose-50 border-rose-300";

                    if (percentage === 100) {
                      gradeEs = "SOBRESALIENTE";
                      gradeHy = "Գերազանց";
                      gradeColor = "text-emerald-700 bg-emerald-50 border-2 border-emerald-400";
                    } else if (percentage >= 70) {
                      gradeEs = "NOTABLE";
                      gradeHy = "Լավ";
                      gradeColor = "text-indigo-700 bg-indigo-50 border-2 border-indigo-400";
                    } else if (percentage >= 50) {
                      gradeEs = "APROBADO";
                      gradeHy = "Բավարար";
                      gradeColor = "text-slate-700 bg-slate-50 border-2 border-slate-300";
                    }

                    return (
                      <div className="space-y-6">
                        
                        <div className="flex justify-center items-center gap-8 py-4">
                          <div className="text-center">
                            <span className="text-[10px] uppercase font-mono text-slate-450 block font-bold">Գնահատական</span>
                            <span className={`inline-block mt-1 px-4.5 py-2 rounded-xl font-bold border-2 ${gradeColor}`}>
                              {gradeEs} • {gradeHy}
                            </span>
                          </div>
                          
                          <div className="text-center">
                            <span className="text-[10px] uppercase font-mono text-slate-450 block font-bold">Արդյունք</span>
                            <span className="block mt-1 text-5xl font-black font-display text-indigo-950">
                              {percentage}%
                            </span>
                          </div>
                        </div>

                        {/* Review question elements list */}
                        <div className="text-left border-t-2 border-dashed border-indigo-200/60 pt-6 space-y-4">
                          <h4 className="text-base font-black text-indigo-950 font-display uppercase tracking-tight">
                            Թեստային հարցերի ստուգում
                          </h4>
                          
                          <div className="divide-y divide-slate-100 text-xs">
                            {type2Questions.map((q, idx) => {
                              const userAns = ticketAnswers[q.id];
                              const isCorrect = userAns === "A";
                              
                              return (
                                <div key={q.id} className="py-4 space-y-2">
                                  <div className="flex items-start justify-between gap-4">
                                    <div className="space-y-1">
                                      <p className="font-extrabold text-slate-800 text-sm">
                                        {idx + 1}. {q.questionEs}
                                      </p>
                                      <p className="text-indigo-650 italic font-medium">
                                        {q.questionHy}
                                      </p>
                                    </div>
                                    <div className="shrink-0 flex items-center gap-1">
                                      {isCorrect ? (
                                        <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-xl font-extrabold flex items-center gap-1 text-[11px]">
                                          <CheckCircle2 className="w-3.5 h-3.5" /> Ճիշտ է
                                        </span>
                                      ) : (
                                        <span className="text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1 rounded-xl font-extrabold flex items-center gap-1 text-[11px]">
                                          <XCircle className="w-3.5 h-3.5" /> Սխալ է
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 p-3 bg-white border border-slate-100 rounded-xl text-[11px] text-slate-600 font-mono">
                                    <div>
                                      <span className="font-bold text-slate-400 mr-1">Ճիշտ պատասխանը:</span> 
                                      <span className="text-emerald-700 font-bold">{q.options[0].textEs} ({q.options[0].textHy})</span>
                                    </div>
                                    {userAns && userAns !== "A" && (
                                      <div>
                                        <span className="font-bold text-slate-400 mr-1">Ձեր ընտրածը:</span> 
                                        <span className="text-rose-700 font-bold">{q.options.find(o => o.key === userAns)?.textEs}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                      </div>
                    );
                  })()}

                  {/* Buttons with Vibrant Palette style */}
                  <div className="pt-6 border-t-2 border-slate-200/60 flex flex-col sm:flex-row gap-4 justify-center">
                    <button
                      onClick={() => startDrawingTicket(drawnTicketIndex)}
                      className="px-6 py-3.5 bg-indigo-950 hover:bg-slate-900 text-white rounded-xl text-xs font-black shadow-md transition-all uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer font-display"
                    >
                      <RotateCcw className="w-4 h-4" /> Նորից հանձնել այս տոմսը
                    </button>
                    
                    <button
                      onClick={exitTicketScreen}
                      className="px-6 py-3.5 bg-yellow-400 hover:bg-yellow-300 text-indigo-950 border-2 border-indigo-950 font-black rounded-xl text-xs shadow-[3px_3px_0px_0px_#1e1b4b] transition-all hover:-translate-y-0.5 active:translate-y-0.5 uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer font-display"
                    >
                      <Award className="w-4 h-4" /> Վերադառնալ Տոմսերին
                    </button>
                  </div>

                </div>

              </div>
            )}

          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: FREE FLOW PRACTICE MODE */}
        {/* ======================================================== */}
        {activeTab === "practice" && (
          <div className="space-y-6">
            
            <div className="bg-white border-4 border-slate-200 rounded-[32px] p-6 shadow-md space-y-4 hover:border-indigo-400 transition-colors">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-black text-slate-800 font-display uppercase tracking-tight">Ինտերակտիվ Մարզման Շտեմարան</h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Պատասխանեք բոլոր {questionsData.length} հարցերին կամ զտեք ըստ թեմաների
                  </p>
                </div>

                {/* Filter and selector pills conforming to Vibrant Palette */}
                <div className="flex flex-wrap items-center gap-2 self-start md:self-center">
                  <button
                    onClick={() => setPracticeCategory("all")}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      practiceCategory === "all" 
                        ? "bg-yellow-400 text-indigo-950 border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b]" 
                        : "bg-slate-100 border-2 border-slate-200 hover:bg-slate-200 hover:border-slate-350 text-slate-700"
                    }`}
                  >
                    Բոլորը
                  </button>
                  <button
                    onClick={() => setPracticeCategory("type1")}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      practiceCategory === "type1" 
                        ? "bg-yellow-400 text-indigo-950 border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b]" 
                        : "bg-slate-100 border-2 border-slate-200 hover:bg-slate-200 hover:border-slate-350 text-slate-700"
                    }`}
                  >
                    💬 Խոսակցական
                  </button>
                  <button
                    onClick={() => setPracticeCategory("type2")}
                    className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                      practiceCategory === "type2" 
                        ? "bg-yellow-400 text-indigo-950 border-2 border-indigo-950 shadow-[2px_2px_0px_0px_#1e1b4b]" 
                        : "bg-slate-100 border-2 border-slate-200 hover:bg-slate-200 hover:border-slate-350 text-slate-700"
                    }`}
                  >
                    🧠 Թեստեր (Հականիշ)
                  </button>
                </div>
              </div>

              {/* Search with nice inputs */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={practiceSearch}
                  onChange={(e) => setPracticeSearch(e.target.value)}
                  placeholder="Որոնեք Իսպաներեն կամ Հայերեն հարցեր, բանալի բառեր..."
                  className="w-full text-sm pl-11 pr-4 py-3.5 border-2 border-slate-200 rounded-2xl focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 font-medium text-slate-700 placeholder-slate-400 bg-slate-50/30"
                />
              </div>
            </div>

            {/* Questions lists rendering */}
            {(() => {
              const list = questionsData.filter(q => {
                if (practiceCategory === "type1" && q.type !== 1) return false;
                if (practiceCategory === "type2" && q.type !== 2) return false;
                
                const query = practiceSearch.toLowerCase().trim();
                if (!query) return true;

                return q.questionEs.toLowerCase().includes(query) || 
                       q.questionHy.toLowerCase().includes(query) || 
                       q.options.some(o => o.textEs.toLowerCase().includes(query) || o.textHy.toLowerCase().includes(query));
              });

              if (list.length === 0) {
                return (
                  <div className="bg-white border-4 border-dashed border-slate-250 p-12 text-center rounded-[32px]">
                    <AlertTriangle className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                    <p className="text-sm font-black text-slate-800 uppercase tracking-tight">Ոչինչ չգտնվեց</p>
                    <p className="text-xs text-slate-500 font-medium mt-1">Փորձեք փոխել որոնման համատեքստը կամ զտիչները։</p>
                  </div>
                );
              }

              return (
                <div className="space-y-6">
                  {list.map((question) => {
                    const isTranslated = !!revealedTranslations[`prac_q_${question.id}`];
                    const selectedAns = practiceAnswers[question.id];

                    return (
                      <div 
                        key={question.id} 
                        className="bg-white border-4 border-slate-200 rounded-[28px] p-5 sm:p-6 shadow-md space-y-4 hover:border-indigo-400 transition-colors"
                      >
                        
                        {/* Header metadata row */}
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-mono text-[10px] text-indigo-700 font-black bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-xl uppercase tracking-wider">
                            ՀԱՐՑ #{question.id} • {question.type === 1 ? "Խոսակցական" : "Թեստ"}
                          </span>
                          <div className="flex gap-2">
                            <button 
                              onClick={() => speakSpanish(question.questionEs)}
                              className="text-indigo-600 hover:text-indigo-950 hover:bg-indigo-50 p-1.5 rounded-lg transition-colors flex items-center gap-1 text-[11px] font-black uppercase tracking-wider cursor-pointer"
                            >
                              <Volume2 className="w-4 h-4" /> Լսել
                            </button>
                            <button 
                              onClick={() => toggleTranslation(`prac_q_${question.id}`)}
                              className="text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 p-1.5 rounded-lg border border-transparent hover:border-indigo-100 transition-colors flex items-center gap-1 text-[11px] font-bold cursor-pointer"
                            >
                              {isTranslated ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />} Translate
                            </button>
                          </div>
                        </div>

                        {/* Interactive question text */}
                        <div 
                          onClick={() => toggleTranslation(`prac_q_${question.id}`)}
                          className="space-y-1.5 cursor-pointer hover:bg-indigo-50/25 p-3 rounded-2xl transition-all border border-transparent hover:border-indigo-100"
                        >
                          <h4 className="text-xl font-extrabold text-slate-805 text-slate-800 font-display">
                            {question.questionEs}
                          </h4>
                          
                          {isTranslated && (
                            <p className="text-indigo-600 text-sm font-semibold italic pt-2 border-t-2 border-dashed border-slate-100">
                              {question.questionHy}
                            </p>
                          )}
                        </div>

                        {/* Options mapping */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                          {question.options.map(opt => {
                            const isOptTrans = !!revealedTranslations[`prac_opt_${question.id}_${opt.key}`];
                            
                            // Check states
                            let isPicked = selectedAns === opt.key;
                            let isCorrect = question.type === 2 && opt.key === "A" && selectedAns;
                            let isWrong = question.type === 2 && opt.key !== "A" && isPicked;

                            return (
                              <div
                                key={opt.key}
                                onClick={() => {
                                  // Reveal translation on clicking option
                                  setRevealedTranslations(prev => ({
                                    ...prev,
                                    [`prac_opt_${question.id}_${opt.key}`]: true
                                  }));

                                  setPracticeAnswers(prev => ({
                                    ...prev,
                                    [question.id]: opt.key
                                  }));
                                }}
                                className={`p-4 rounded-2xl border-2 text-left cursor-pointer transition-all ${
                                  isPicked
                                    ? question.type === 1
                                      ? "bg-indigo-50 border-indigo-400 text-indigo-950 font-bold"
                                      : isCorrect
                                      ? "bg-emerald-50 border-emerald-500 text-emerald-990 font-bold"
                                      : "bg-rose-50 border-rose-500 text-rose-990 font-bold"
                                    : (question.type === 2 && selectedAns && opt.key === "A")
                                    ? "bg-emerald-50/40 border-emerald-300 text-emerald-800 font-medium"
                                    : "bg-slate-50/50 border-slate-200 hover:bg-slate-50"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div>
                                    <div className="flex items-center gap-2 mb-1">
                                      <span className="text-[10px] font-mono font-black bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-lg">
                                        {opt.key}
                                      </span>
                                      <span className="text-sm text-slate-800 font-extrabold block">{opt.textEs}</span>
                                    </div>
                                    
                                    {isOptTrans && (
                                      <p className="text-xs text-indigo-650 font-semibold italic mt-2 pt-1.5 border-t border-dashed border-slate-100">
                                        {opt.textHy}
                                      </p>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                                    <button 
                                      onClick={() => speakSpanish(opt.textEs)}
                                      className="p-1 px-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                                    >
                                      <Volume2 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => toggleTranslation(`prac_opt_${question.id}_${opt.key}`)}
                                      className="p-1 px-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                                    >
                                      {isOptTrans ? <EyeOff className="w-3.5 h-3.5 text-indigo-600" /> : <Eye className="w-3.5 h-3.5" />}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                      </div>
                    );
                  })}
                </div>
              );
            })()}

          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: LEXICAL DICTIONARY BOX */}
        {/* ======================================================== */}
        {activeTab === "dictionary" && (
          <div className="space-y-6">
            
            {/* Quick Quiz Card guessing with Vibrant Palette theme */}
            <div className="bg-gradient-to-br from-indigo-950 to-indigo-900 border-4 border-indigo-950 rounded-[32px] p-6 sm:p-8 text-white shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="bg-white/10 px-3 py-1 text-[11px] font-mono tracking-widest uppercase font-bold rounded-full">
                  Բառապաշարի Արագ Խաղ-Քարտ
                </span>
                <span className="text-xs text-indigo-200 font-bold bg-indigo-850/40 px-2 py-1 rounded-lg">
                  Total Vocabulary: {dictItems.length} words
                </span>
              </div>

              {(() => {
                const quizWord = dictItems[quizWordIndex] || dictItems[0];
                if (!quizWord) return null;

                return (
                  <div className="py-2.5 space-y-4">
                    <div className="space-y-1">
                      <span className="text-xs text-yellow-300 font-bold uppercase tracking-wider">Կռահե՛ք Իսպաներեն բառի հայերեն թարգմանությունը</span>
                      <h3 className="text-3xl font-black tracking-tight font-display text-white">
                        ¿Qué significa &quot;{quizWord.es}&quot;?
                      </h3>
                    </div>

                    <div className="pt-2 flex flex-wrap gap-3 items-center">
                      <button
                        onClick={() => speakSpanish(quizWord.es)}
                        className="px-4.5 py-2.5 bg-indigo-850 hover:bg-slate-800 text-white rounded-xl text-xs font-black shadow-md border-2 border-indigo-750 transition-colors uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" /> Լսել արտասանությունը
                      </button>

                      <button
                        onClick={() => setQuizAnswerVisible(prev => !prev)}
                        className="px-4.5 py-2.5 bg-yellow-400 hover:bg-yellow-300 text-indigo-950 border-2 border-indigo-950 font-black rounded-xl text-xs shadow-[3px_3px_0px_0px_#1e1b4b] hover:-translate-y-0.5 active:translate-y-0.5 transition-all uppercase tracking-wider flex items-center gap-1 cursor-pointer font-display"
                      >
                        {quizAnswerVisible ? "Թաքցնել" : "Ցուցադրել Պատասխանը"}
                      </button>

                      <button
                        onClick={nextQuizWord}
                        className="px-4.5 py-2.5 bg-indigo-900 hover:bg-slate-800 text-white border-2 border-indigo-800 rounded-xl text-xs font-bold uppercase transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        Հաջորդ բառը <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <AnimatePresence>
                      {quizAnswerVisible && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="bg-indigo-950/90 p-5 rounded-2xl border-2 border-yellow-400 space-y-2 mt-4 text-left shadow-lg"
                        >
                          <div className="text-base font-semibold text-left">
                            <span className="text-yellow-400 font-mono text-[11px] block uppercase font-black">Թարգմանություն</span>
                            <span className="text-white font-bold">{quizWord.es}</span> — <span className="font-black text-yellow-400 font-display text-lg">{quizWord.hy}</span>
                          </div>
                          {quizWord.noteHy && (
                            <p className="text-xs text-indigo-200 leading-relaxed italic border-t border-indigo-800 pt-2 font-medium text-left">
                              {quizWord.noteHy}
                            </p>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })()}
            </div>

            {/* List and Search Panel */}
            <div className="bg-white border-4 border-slate-200 rounded-[32px] p-6 shadow-md space-y-4 hover:border-indigo-400 transition-colors">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-black text-slate-800 font-display uppercase tracking-tight text-left">Իսպաներեն-Հայերեն Բառացանկ</h3>
                  <p className="text-xs text-slate-500 font-medium text-left">
                    Քննական թեստերում օգտագործված բոլոր հիմնական բառերն ու արտահայտությունները
                  </p>
                </div>
                
                <input
                  type="text"
                  value={dictSearch}
                  onChange={(e) => setDictSearch(e.target.value)}
                  placeholder="Փնտրել իսպաներեն կամ հայերեն..."
                  className="w-full sm:max-w-xs text-xs px-4 py-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400 bg-slate-50/50 font-bold text-slate-700 placeholder-slate-400"
                />
              </div>

              {/* Table rendering list */}
              <div className="border-4 border-slate-200 rounded-2xl overflow-hidden divide-y-2 divide-slate-200 shadow-sm text-left">
                <div className="bg-indigo-50 border-b border-slate-200 p-4 text-xs font-black text-indigo-950 font-mono grid grid-cols-12 gap-3 uppercase tracking-wider">
                  <div className="col-span-4">ԻՍՊԱՆԵՐԵՆ (ES)</div>
                  <div className="col-span-4">ՀԱՅԵՐԵՆ (HY)</div>
                  <div className="col-span-3">ԿՈՆՏԵՔՍՏ</div>
                  <div className="col-span-1 text-center">ԳՈՒԾԻՔՆԵՐ</div>
                </div>

                <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto bg-white">
                  {filteredDictItems.map((item) => {
                    const isStarred = stats.starredWords.includes(item.es);
                    return (
                      <div 
                        key={item.id} 
                        className="p-4 text-xs grid grid-cols-12 gap-3 items-center hover:bg-indigo-50/15 transition-colors"
                      >
                        <div className="col-span-4 font-extrabold text-slate-800 font-mono flex items-center gap-2">
                          <button 
                            onClick={() => toggleStarWord(item.es)}
                            className={`hover:scale-130 transition-transform cursor-pointer ${isStarred ? "text-yellow-500 text-lg font-black" : "text-slate-300 hover:text-indigo-650"}`}
                          >
                            ★
                          </button>
                          <span>{item.es}</span>
                        </div>
                        <div className="col-span-4 text-slate-700 font-bold">
                          {item.hy}
                        </div>
                        <div className="col-span-3 text-indigo-650 italic font-medium truncate" title={item.noteHy}>
                          {item.noteEs || item.noteHy}
                        </div>
                        <div className="col-span-1 flex justify-center gap-1.5">
                          <button 
                            onClick={() => speakSpanish(item.es)}
                            className="p-1 px-2.5 bg-slate-100 hover:bg-indigo-100 text-slate-500 hover:text-indigo-950 rounded-lg transition-colors border-2 border-transparent hover:border-indigo-200 cursor-pointer"
                            title="Արտասանել"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: ESSENTIAL GRAMMAR AND RULES */}
        {/* ======================================================== */}
        {activeTab === "info" && (
          <div className="space-y-6">
            
            <div className="bg-white border-4 border-slate-200 rounded-[32px] p-6 sm:p-8 shadow-md space-y-6 hover:border-indigo-400 transition-colors">
              
              <div className="space-y-2 border-b-2 border-slate-100 pb-4 text-left">
                <h3 className="text-2xl font-black font-display text-indigo-950 uppercase tracking-tight">
                  Իսպաներենի Առաջին Քայլերի Կանոնագիրք
                </h3>
                <p className="text-xs text-slate-500 font-semibold">
                  Հիմնված է քննական թեստերի բառապաշարի և սինտաքսի վրա
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm divide-y md:divide-y-0 md:divide-x-2 divide-slate-150">
                
                <div className="space-y-4 text-left">
                  <h4 className="font-extrabold text-indigo-600 font-display flex items-center gap-2 text-base">
                    <span>1.</span> Խոսակցական Կառույցներ (Qué haces...)
                  </h4>
                  <ul className="space-y-2.5 text-slate-600 pl-4 list-disc text-xs leading-relaxed font-medium">
                    <li>
                      <span className="font-bold text-slate-800 font-mono">¿Qué haces normalmente en la cocina?</span> (Սովորաբար ի՞նչ ես անում խոհանոցում։): Պատասխանները կառուցվում են խոհարարական բայերով: <span className="italic font-mono font-bold text-indigo-700">Cocino la comida</span>.
                    </li>
                    <li>
                      <span className="font-bold text-slate-800 font-mono">¿Qué haces cuando estás cansado/a?</span>: Իգական սեռի ներկայացուցիչները հոգնած լինելիս օգտագործում են <span className="italic font-mono font-bold text-indigo-700">cansada</span>, իսկ արականը՝ <span className="italic font-mono font-bold text-indigo-700">cansado</span>:
                    </li>
                  </ul>
                </div>

                <div className="space-y-4 text-left md:pl-6 pt-4 md:pt-0">
                  <h4 className="font-extrabold text-indigo-600 font-display flex items-center gap-2 text-base">
                    <span>2.</span> Հականիշներ և Հոմանիշներ (Vocabulario)
                  </h4>
                  <ul className="space-y-2.5 text-slate-600 pl-4 list-disc text-xs leading-relaxed font-medium">
                    <li>
                      <span className="font-bold text-slate-800">Caro (Թանկ) / Barato (Էժան)</span>. Սա ամենահանդիպող հականիշային զույգն է:
                    </li>
                    <li>
                      <span className="font-bold text-slate-800">Alto (Բարձրահասակ) / Bajo (Ցածրահասակ)</span>. Օգտագործվում է մարդկանց նկարագրության համար:
                    </li>
                    <li>
                      <span className="font-bold text-slate-800">Triste (Տխուր) / Alegre (Ուրախ)</span> կամ <span className="font-bold text-slate-800">Contento (Գոհ/Ուրախ)</span>:
                    </li>
                  </ul>
                </div>

                <div className="space-y-4 text-left pt-4 md:pt-4">
                  <h4 className="font-extrabold text-indigo-600 font-display flex items-center gap-2 text-base">
                    <span>3.</span> Տրանսպորտի և Վայրերի նախդիրներ
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                    Իսպաներենում ցանկացած տրանսպորտային միջոցով գնալիս օգտագործում ենք <span className="font-bold font-mono text-indigo-950">en</span> նախդիրը՝ <span className="italic font-mono font-bold">voy en autobús, voy en metro</span>:
                    Միակ բացառությունը ոտքով գնալն է՝ <span className="font-bold font-mono text-indigo-950">voy a pie</span> (ոտքով):
                  </p>
                </div>

                <div className="space-y-4 text-left pt-4 md:pt-4 md:pl-6">
                  <h4 className="font-extrabold text-indigo-600 font-display flex items-center gap-2 text-base">
                    <span>4.</span> Տարածական Դիրքորոշում (Dentro de / Fuera de)
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                    Ինչ-որ բանի ներսում գտնվելը արտահայտվում է <span className="font-bold font-mono text-indigo-950">dentro de</span>, իսկ դրսում գտնվելը՝ <span className="font-bold font-mono text-indigo-950">fuera de</span> կապերով:
                  </p>
                </div>

              </div>

              {/* Spain decorative block banner card */}
              <div className="bg-indigo-50/50 border-2 border-indigo-100 p-5 rounded-2xl flex flex-col sm:flex-row items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-yellow-400 border-2 border-indigo-950 flex items-center justify-center text-indigo-950 font-display text-lg font-black shrink-0">
                  ¡H!
                </div>
                <div className="space-y-1 text-left">
                  <h5 className="text-sm font-bold text-indigo-950 font-display">
                    ¡Buena suerte en tu examen de español! (Հաջողություն Իսպաներենի քննությանը:)
                  </h5>
                  <p className="text-xs text-slate-500 font-semibold">
                    Մարզվեք ամենօրյա ռեժիմով, իսկ տոմսերը կօգնեն ստուգել Ձեր իրական պատրաստվածությունը:
                  </p>
                </div>
              </div>

            </div>

          </div>
        )}

      </main>

      {/* Styled Footer */}
      <footer className="bg-white border-t border-slate-150 py-6 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2 font-medium">
          <p>© 2026 Իսպաներեն-Հայերեն Քննական Նախապատրաստություն։ Բոլոր իրավունքները պաշտպանված են։</p>
          <div className="flex gap-4">
            <span className="text-indigo-650 font-bold uppercase tracking-wider">¡Aprende con passion!</span>
            <span>•</span>
            <span className="text-slate-500 font-extrabold flex items-center gap-1">Lilit Tonoyan</span>
          </div>
        </div>
      </footer>

    </div>
  );
}


