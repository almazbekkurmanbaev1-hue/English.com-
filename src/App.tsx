/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MapPin, 
  Clock, 
  Users, 
  Send, 
  Phone, 
  Mail, 
  MessageCircle, 
  X, 
  CheckCircle2,
  Ticket,
  GraduationCap,
  BookOpen,
  Sparkles,
  ClipboardCheck,
  ChevronRight,
  RotateCcw,
  Instagram,
  ExternalLink,
  Cloud,
  Sun,
  Moon,
  CloudSun,
  CloudRain,
  CloudLightning,
  CloudSnow,
  Droplets,
  Thermometer
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { GoogleGenAI } from "@google/genai";
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Custom Marker Icon for Leaflet
const customIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/2776/2776067.png',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

// --- Components ---

const WeatherWidget = ({ lat, lon, name }: { lat: number, lon: number, name: string }) => {
  const { t } = useTranslation();
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        setLoading(true);
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code&wind_speed_unit=ms`);
        const data = await res.json();
        setWeather(data.current);
        setError(false);
      } catch (err) {
        console.error("Weather fetch error:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
    const interval = setInterval(fetchWeather, 1800000); // Update every 30 mins
    return () => clearInterval(interval);
  }, [lat, lon]);

  const getWeatherIcon = (code: number) => {
    if (code === 0) return <Sun className="w-8 h-8 text-amber-400" />;
    if (code >= 1 && code <= 3) return <CloudSun className="w-8 h-8 text-slate-400" />;
    if (code === 45 || code === 48) return <Cloud className="w-8 h-8 text-slate-300" />;
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return <CloudRain className="w-8 h-8 text-indigo-400" />;
    if (code >= 71 && code <= 77 || code === 85 || code === 86) return <CloudSnow className="w-8 h-8 text-sky-200" />;
    if (code >= 95) return <CloudLightning className="w-8 h-8 text-amber-600" />;
    return <Cloud className="w-8 h-8 text-slate-400" />;
  };

  if (loading && !weather) {
    return (
      <div className="bg-white border border-slate-100 p-6 rounded flex items-center justify-center gap-3 animate-pulse">
        <Thermometer className="w-5 h-5 text-slate-200" />
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">{t('loading_weather')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-100 p-4 rounded flex items-center gap-3">
        <X className="w-4 h-4 text-red-400" />
        <span className="text-[10px] font-black uppercase tracking-widest text-red-400">{t('weather_error')}</span>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded p-6 shadow-sm relative overflow-hidden group transition-colors duration-500"
    >
      <div className="absolute top-0 right-0 p-2 opacity-5 scale-150 rotate-12 group-hover:rotate-0 transition-transform duration-700">
        {weather && getWeatherIcon(weather.weather_code)}
      </div>
      
      <div className="flex justify-between items-start relative z-10">
        <div className="space-y-1">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {name}
          </h5>
          <h4 className="text-sm font-black uppercase tracking-tighter text-primary dark:text-indigo-300">{t('weather_title')}</h4>
        </div>
        <div className="text-right">
          <div className="text-3xl font-black text-primary dark:text-indigo-200 leading-none flex items-start">
            {weather?.temperature_2m}
            <span className="text-sm font-bold mt-1">°C</span>
          </div>
          <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">
            {t('feels_like')} {weather?.apparent_temperature}°
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6 mt-6 pt-4 border-t border-slate-50 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-400 dark:text-indigo-300">
            <Droplets className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 leading-none">{t('humidity')}</p>
            <p className="text-[11px] font-black text-slate-700 dark:text-slate-200 mt-0.5">{weather?.relative_humidity_2m}%</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3 flex-1 justify-end">
          <div className="text-right">
            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500 leading-none">Condition</p>
            <p className="text-[10px] font-black text-accent dark:text-indigo-400 uppercase mt-0.5">
              {weather?.is_day ? 'Day' : 'Night'}
            </p>
          </div>
          <div className="p-2 bg-slate-50 dark:bg-slate-700 rounded group-hover:scale-110 transition-transform">
            {weather && getWeatherIcon(weather.weather_code)}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const NewsTicker = () => {
  const { t } = useTranslation();
  const newsItems = [t('news_1'), t('news_2'), t('news_3')];
  
  return (
    <div className="bg-primary text-white py-2.5 overflow-hidden whitespace-nowrap border-b border-indigo-800 relative z-50 shadow-sm">
      <div className="flex animate-marquee pointer-events-none">
        {[...newsItems, ...newsItems, ...newsItems].map((item, i) => (
          <span key={i} className="flex items-center gap-4 px-8 text-[10px] font-black uppercase tracking-[0.2em] whitespace-nowrap">
            <Sparkles className="w-3 h-3 text-accent shrink-0" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
};

const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const languages = [
    { code: 'en', label: 'EN' },
    { code: 'ru', label: 'RU' },
    { code: 'ky', label: 'KG' }
  ];

  return (
    <div className="flex bg-slate-200 dark:bg-slate-800 rounded p-1 gap-1 transition-colors">
      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => i18n.changeLanguage(lang.code)}
          className={cn(
            "px-2 py-1 text-[10px] font-bold transition-all rounded",
            i18n.language === lang.code 
              ? "bg-white dark:bg-slate-700 text-primary dark:text-white shadow-sm" 
              : "text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-slate-200"
          )}
        >
          {lang.label}
        </button>
      ))}
    </div>
  );
};

const ThemeToggle = () => {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') || 'light';
    }
    return 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <button
      onClick={toggleTheme}
      className="p-2.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-primary dark:hover:text-white transition-all shadow-sm group"
      aria-label="Toggle Theme"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={theme}
          initial={{ rotate: -20, opacity: 0, scale: 0.8 }}
          animate={{ rotate: 0, opacity: 1, scale: 1 }}
          exit={{ rotate: 20, opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.15 }}
          className="flex items-center justify-center"
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </motion.div>
      </AnimatePresence>
    </button>
  );
};

const PlacementTest = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const questions = [
    // A1 - Beginner
    { q: "Hello, what ___ your name?", a: ["is", "am", "are"], correct: 0, level: "A1" },
    { q: "I ___ a student.", a: ["is", "am", "are"], correct: 1, level: "A1" },
    { q: "She ___ from Kyrgyzstan.", a: ["is", "am", "are"], correct: 0, level: "A1" },
    { q: "___ you like coffee?", a: ["Do", "Does", "Are"], correct: 0, level: "A1" },
    
    // A2 - Elementary
    { q: "Yesterday I ___ to the park.", a: ["go", "went", "gone"], correct: 1, level: "A2" },
    { q: "How ___ is this book?", a: ["much", "many", "long"], correct: 0, level: "A2" },
    { q: "There ___ some apples on the table.", a: ["is", "are", "am"], correct: 1, level: "A2" },
    { q: "I ___ a new car last week.", a: ["buy", "bought", "buys"], correct: 1, level: "A2" },
    
    // B1 - Intermediate
    { q: "If I ___ you, I would go.", a: ["was", "were", "am"], correct: 1, level: "B1" },
    { q: "She has ___ living here for 5 years.", a: ["be", "been", "being"], correct: 1, level: "B1" },
    { q: "I am looking forward to ___ you.", a: ["see", "seeing", "seen"], correct: 1, level: "B1" },
    { q: "They ___ already finished the project.", a: ["has", "have", "had"], correct: 1, level: "B1" },
    
    // B2 - Upper Intermediate
    { q: "I wish I ___ harder for the exam.", a: ["studied", "had studied", "would study"], correct: 1, level: "B2" },
    { q: "By next year, I ___ my degree.", a: ["will finish", "will have finished", "finish"], correct: 1, level: "B2" },
    { q: "Despite ___ ill, he went to work.", a: ["be", "being", "been"], correct: 1, level: "B2" },
    { q: "It’s high time you ___ your homework.", a: ["do", "did", "done"], correct: 1, level: "B2" },
    
    // C1 - Advanced
    { q: "Hardly ___ entered the room when the phone rang.", a: ["had he", "he had", "did he"], correct: 0, level: "C1" },
    { q: "She acted as if she ___ nothing about it.", a: ["knew", "had known", "knows"], correct: 1, level: "C1" },
    { q: "Were it ___ for your help, I wouldn't have succeeded.", a: ["not", "not to be", "never"], correct: 0, level: "C1" },
    { q: "Not only ___ late, but he also forgot the documents.", a: ["he was", "was he", "did he"], correct: 1, level: "C1" },
  ];

  const handleAnswer = (index: number) => {
    if (index === questions[currentStep].correct) {
      setScore(s => s + 1);
    }
    if (currentStep < questions.length - 1) {
      setCurrentStep(s => s + 1);
    } else {
      setFinished(true);
    }
  };

  const getLevel = () => {
    if (score <= 4) return "A1 (Beginner)";
    if (score <= 8) return "A2 (Elementary)";
    if (score <= 12) return "B1 (Intermediate)";
    if (score <= 16) return "B2 (Upper-Intermediate)";
    return "C1 (Advanced)";
  };

  const reset = () => {
    setCurrentStep(0);
    setScore(0);
    setFinished(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
        className="absolute inset-0 bg-primary/40 backdrop-blur-sm"
      />
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded shadow-2xl overflow-hidden border-t-8 border-accent transition-colors duration-500"
      >
        <div className="p-8">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-accent dark:text-indigo-400" />
              <h3 className="text-sm font-black uppercase tracking-widest dark:text-white">{t('placement_test')}</h3>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors dark:text-slate-400">
              <X className="w-5 h-5" />
            </button>
          </div>

          {!finished ? (
            <div className="space-y-8">
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
                  <span>{t('test_question')} {currentStep + 1} / {questions.length}</span>
                  <span className="text-accent dark:text-indigo-400">Target: {getLevel()}</span>
                  <span>{Math.round(((currentStep + 1) / questions.length) * 100)}%</span>
                </div>
                <div className="h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}
                    className="h-full bg-accent dark:bg-indigo-500"
                  />
                </div>
              </div>

              <h4 className="text-xl font-black text-slate-800 dark:text-slate-100 leading-tight">
                {questions[currentStep].q}
              </h4>

              <div className="grid grid-cols-1 gap-3">
                {questions[currentStep].a.map((ans, i) => (
                  <button
                    key={i}
                    onClick={() => handleAnswer(i)}
                    className="p-4 border border-slate-200 dark:border-slate-700 rounded text-left text-xs font-bold uppercase tracking-widest hover:border-accent dark:hover:border-indigo-400 hover:bg-accent/5 dark:hover:bg-indigo-900/20 transition-all flex justify-between group dark:text-slate-300"
                  >
                    <span>{ans}</span>
                    <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-10 space-y-6">
              <div className="w-20 h-20 bg-accent/10 dark:bg-indigo-900/30 text-accent dark:text-indigo-300 rounded-full flex items-center justify-center mx-auto mb-4">
                <GraduationCap className="w-10 h-10" />
              </div>
              <div className="space-y-2">
                <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">{t('test_result')}</h5>
                <h4 className="text-4xl font-black text-primary dark:text-indigo-200">{getLevel()}</h4>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium px-10">
                You've scored {score} / {questions.length}. Our native teachers recommend this level for your golden journey!
              </p>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={onClose}
                  className="w-full bg-primary text-white py-4 rounded font-black text-xs uppercase tracking-widest hover:bg-accent transition-all shadow-lg"
                >
                  {t('register_btn')}
                </button>
                <button 
                  onClick={reset}
                  className="w-full flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-primary transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  {t('retake_test')}
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

const ChatBot = () => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([
    { role: 'assistant', content: "Hello! I'm your academic advisor. How can I help you regarding our American Courses?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { role: 'user', parts: [{ text: `You are an academic advisor for "American Courses" in Kyrgyzstan. 
          The academy provides professional English language education for all proficiency levels: Beginner (A1) to Advanced (C2). 
          Location: 
          - Kemin District (Kemin, Ilyich, Kichi-Kemin, Ak-Tuz).
          Key operational details: 
          - Course Duration: 8-week intensive stages (2 months per level).
          - Faculty: Native-speaking instructors from the USA, UK, and Canada.
          - Private Instruction: Customized professional coaching from $200/month.
          - Examination Center: IELTS & TOEFL preparation programs starting from $500.
          - American Studies: Advanced immersion in North American language and cultural norms (American Courses).
          - Academic Support: Dedicated student coaching and FLEX program.
          - Ethos: Serious, academic, and excellence-driven.
          - Languages of instruction/support: English, Russian, Kyrgyz.
          Provide concise, professional academic guidance.
          
          User asked: ${userMessage}` }] }
        ],
      });

      const reply = response.text || "The system is currently unavailable. Please contact the administrative office.";
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: "Connection error. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="mb-4 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded shadow-2xl border border-primary overflow-hidden flex flex-col h-[450px]"
          >
            <div className="bg-primary p-4 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-sm bg-white flex items-center justify-center text-primary font-bold">A</div>
                <span className="font-bold uppercase tracking-tighter text-sm">Academic Assistant</span>
              </div>
              <button onClick={() => setIsOpen(false)} ripple-container="true"><X className="w-5 h-5" /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-950 font-mono text-[11px]">
              {messages.map((m, i) => (
                <div key={i} className={cn("flex", m.role === 'user' ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[80%] p-3 border shadow-sm",
                    m.role === 'user' 
                      ? "bg-primary text-white border-primary" 
                      : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700"
                  )}>
                    {m.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-slate-800 p-3 border border-slate-200 dark:border-slate-700 flex gap-1">
                    <span className="w-2 h-2 bg-accent rounded-full animate-bounce" />
                    <span className="w-2 h-2 bg-accent rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-2 h-2 bg-accent rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex gap-2 bg-white dark:bg-slate-900">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={t('chat_placeholder')}
                className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded outline-none focus:border-accent bg-transparent dark:text-white text-xs"
              />
              <button 
                onClick={handleSend}
                disabled={isLoading}
                className="px-4 py-2 bg-primary text-white rounded font-bold text-xs uppercase tracking-widest disabled:opacity-50"
              >
                {t('send') || <Send className="w-4 h-4" />}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-3">
        <div className="bg-white border border-slate-200 rounded-full px-4 py-2 hidden sm:flex items-center gap-3 shadow-sm">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Chatbot Online</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all"
        >
          <MessageCircle className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default function App() {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);
  const [isTestOpen, setIsTestOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const teachers = [
    { 
      name: t('native_from_usa'), 
      role: 'USA Specialist', 
      flag: '🇺🇸',
      img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200&h=200'
    },
    { 
      name: t('native_from_uk'), 
      role: 'UK Specialist', 
      flag: '🇬🇧',
      img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200&h=200'
    },
    { 
      name: t('native_from_canada'), 
      role: 'CA Specialist', 
      flag: '🇨🇦',
      img: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200&h=200'
    },
  ];

  const schedule = [
    { time: '09:00 - 11:00', morning: true, level: t('beginner'), label: 'Beginner (A1)' },
    { time: '11:30 - 13:30', morning: true, level: t('intermediate'), label: 'Intermediate (B1)' },
    { time: '16:00 - 18:00', morning: false, level: t('beginner'), label: 'Elementary (A2)' },
    { time: '18:30 - 20:30', morning: false, level: t('advanced'), label: 'Advanced (C1)' }
  ];

  const activeCity = 'Kemin';
  const cityCoords = {
    'Kemin': [42.7847, 75.6881] as [number, number],
    'Ilyich': [42.8465, 75.4526] as [number, number],
    'Kichi-Kemin': [42.7153, 75.9525] as [number, number],
    'Ak-Tuz': [42.8461, 76.1601] as [number, number]
  };

  return (
    <div className="min-h-screen bg-[#0f1115] dark:bg-[#050608] bg-[radial-gradient(circle_at_2px_2px,rgba(255,255,255,0.05)_1px,transparent_0)] [background-size:32px_32px] p-0 sm:p-4 md:p-8 flex flex-col items-center justify-center font-sans selection:bg-accent selection:text-white gap-4 transition-colors duration-500">
      <NewsTicker />
      <div className="max-w-7xl w-full mx-auto border-0 sm:border-[1px] border-white/10 bg-white dark:bg-slate-900 dark:border-white/5 min-h-[90vh] flex flex-col p-4 sm:p-12 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] relative overflow-hidden rounded-sm transition-colors duration-500">
        <div className="absolute top-0 left-0 w-full h-[6px] bg-accent z-[50]"></div>
        <ChatBot />
        <PlacementTest isOpen={isTestOpen} onClose={() => setIsTestOpen(false)} />

        {/* Decoration */}
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-slate-50 dark:bg-slate-800/10 rotate-45 transform translate-x-48 -translate-y-48 -z-0 border-l border-b border-slate-100 dark:border-slate-800/20 opacity-50"></div>
        <div className="absolute -top-20 -left-20 w-64 h-64 bg-accent/5 rounded-full blur-3xl -z-0"></div>

        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-10 pb-6 border-b border-slate-200 dark:border-slate-800 relative z-10 gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-primary flex items-center justify-center rounded-sm font-bold text-white text-3xl">A</div>
            <div className="space-y-0 text-center md:text-left">
              <h1 className="text-2xl font-black leading-none text-primary dark:text-indigo-300 uppercase tracking-tighter">American</h1>
              <h1 className="text-3xl font-black text-accent leading-none uppercase tracking-tighter">Courses</h1>
              <p className="text-[10px] uppercase font-bold tracking-widest text-slate-400 dark:text-slate-500 mt-1">Academy of English Excellence</p>
            </div>
          </div>
          
          <nav className="flex flex-wrap gap-6 items-center justify-center text-xs font-bold uppercase transition-all">
            <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 hidden md:block"></div>
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-white cursor-pointer transition-colors">
              <Phone className="w-3 h-3 text-accent" />
              <span>+996 555 123 456</span>
            </div>
            <div className="flex items-center gap-4">
              <a href="#registration" className="bg-accent text-white px-6 py-3 rounded shadow-lg shadow-indigo-100 dark:shadow-none hover:scale-[1.02] active:scale-100 transition-transform whitespace-nowrap">
                {t('register_btn')}
              </a>
              <div className="flex items-center gap-2">
                <ThemeToggle />
                <LanguageSwitcher />
              </div>
            </div>
          </nav>
        </header>

        {/* Layout Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 flex-grow relative z-10">
          
          {/* Main Content Area */}
          <section className="md:col-span-8 flex flex-col gap-10">
            
            {/* Hero Card */}
            <div className="bg-white dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 p-10 flex flex-col justify-between rounded-lg shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] relative overflow-hidden group transition-colors duration-500">
              <div className="absolute top-0 right-0 w-48 h-48 bg-accent/[0.03] rounded-full blur-3xl transform translate-x-24 -translate-y-24"></div>
              <div className="flex flex-col md:flex-row justify-between items-start relative z-10 gap-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-accent dark:text-indigo-400">
                    <GraduationCap className="w-4 h-4" />
                    <h2 className="text-xs font-bold uppercase tracking-[0.2em]">{t('course_level_info')}</h2>
                  </div>
                  <h3 className="text-4xl md:text-5xl font-black leading-tight border-l-8 border-primary dark:border-indigo-500 pl-6 dark:text-white transition-colors">
                    {t('hero_title').split(' ').slice(0, 3).join(' ')}<br/>
                    <span className="text-accent dark:text-indigo-400">{t('hero_title').split(' ').slice(3).join(' ')}</span>
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg mt-4 leading-relaxed font-medium capitalize prose-stone italic">
                    "{t('hero_subtitle')}"
                  </p>
                  
                  <button 
                    onClick={() => setIsTestOpen(true)}
                    className="flex items-center gap-3 bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-600 p-4 rounded transition-all group/test"
                  >
                    <div className="w-10 h-10 bg-accent text-white flex items-center justify-center rounded group-hover/test:scale-110 transition-transform">
                      <ClipboardCheck className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-slate-200">{t('placement_test')}</h5>
                      <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('test_desc')}</p>
                    </div>
                  </button>
                </div>
                
                <div className="bg-highlight dark:bg-amber-900/20 text-highlight-text dark:text-amber-200 px-6 py-6 rounded text-center border border-amber-200 dark:border-amber-800/50 shadow-sm flex flex-col items-center justify-center min-w-[120px] transition-colors">
                  <div className="text-4xl font-black">2</div>
                  <div className="text-[9px] uppercase font-black tracking-widest mt-1 opacity-70">Months / Level</div>
                </div>
              </div>

              {/* Teachers Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-slate-100 dark:border-slate-700/50 pt-8 mt-10 transition-colors">
                {teachers.map((teacher, i) => (
                  <div key={i} className="flex items-center gap-4 group/item">
                    <div className="relative">
                      <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-slate-200 group-hover/item:border-accent transition-all shadow-sm">
                        <img src={teacher.img} alt={teacher.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center text-xs shadow-sm border border-slate-100">
                        {teacher.flag}
                      </div>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[12px] font-black uppercase leading-none">{teacher.name.split(' ')[0]}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{teacher.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Individual Lessons Card */}
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 p-8 rounded flex flex-col md:flex-row items-center justify-between gap-6 hover:border-accent transition-colors group">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-white border border-slate-200 rounded flex items-center justify-center text-accent shadow-sm group-hover:scale-110 transition-transform">
                   <BookOpen className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xl font-black uppercase tracking-tight">{t('individual_lessons')}</h4>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Personal path with native speaker</p>
                </div>
              </div>
              <div className="flex flex-col items-center md:items-end">
                <div className="text-3xl font-black text-primary">{t('individual_price')}<span className="text-xs text-slate-400 font-bold ml-1">/ month</span></div>
                <p className="text-[10px] uppercase font-black tracking-widest text-accent mt-1">Starting price</p>
              </div>
            </div>

            {/* Special Programs Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-100 p-8 rounded-lg shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 bg-accent/5 rounded-bl-3xl transform group-hover:scale-110 transition-transform">
                   <Users className="w-8 h-8 text-accent" />
                </div>
                <h4 className="text-lg font-black uppercase tracking-tight mb-2">{t('american_courses')}</h4>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">{t('american_courses_desc')}</p>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-accent animate-pulse"></span>
                  <span className="text-[10px] font-black uppercase tracking-widest text-primary">New Program</span>
                </div>
              </div>

              <div className="bg-white border border-slate-100 p-8 rounded-lg shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-5">
                   <GraduationCap className="w-12 h-12 text-accent" />
                </div>
                <h4 className="text-lg font-black uppercase tracking-tight mb-2">{t('exam_prep')}</h4>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">Expert guidance for global certificates</p>
                <div className="text-2xl font-black text-accent">{t('exam_price')}</div>
              </div>

              <div className="bg-primary text-white p-8 rounded shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-10">
                   <Users className="w-12 h-12" />
                </div>
                <h4 className="text-lg font-black uppercase tracking-tight mb-2">{t('flex_program')}</h4>
                <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest mb-6">{t('for_students')}</p>
                <div className="text-xs font-bold leading-relaxed opacity-80 italic">"Empowering the next generation for international opportunities."</div>
              </div>
            </div>

            {/* Schedule Section */}
            <div className="bg-primary text-white p-8 rounded grid grid-cols-1 md:grid-cols-2 gap-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <Clock className="w-32 h-32" />
              </div>
              
              <div className="border-b md:border-b-0 md:border-r border-indigo-800 pr-0 md:pr-10 pb-8 md:pb-0">
                <div className="flex items-center gap-3 mb-8">
                   <div className="w-8 h-8 bg-indigo-800 flex items-center justify-center rounded">
                     <span className="font-bold text-xs">AM</span>
                   </div>
                   <h4 className="text-xs font-black uppercase tracking-widest text-indigo-300">Morning Sessions</h4>
                </div>
                <ul className="space-y-6">
                  {schedule.filter(s => s.morning).map((session, i) => (
                    <li key={i} className="flex flex-col gap-1">
                      <div className="flex justify-between items-center text-sm font-bold border-b border-indigo-800 pb-2">
                        <span className="uppercase tracking-tighter">{session.label}</span>
                        <span className="font-mono text-indigo-300 text-xs">{session.time}</span>
                      </div>
                      <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-widest">Mon - Fri • {session.level}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-3 mb-8">
                   <div className="w-8 h-8 bg-indigo-800 flex items-center justify-center rounded">
                     <span className="font-bold text-xs">PM</span>
                   </div>
                   <h4 className="text-xs font-black uppercase tracking-widest text-indigo-300">Evening Sessions</h4>
                </div>
                <ul className="space-y-6">
                  {schedule.filter(s => !s.morning).map((session, i) => (
                    <li key={i} className="flex flex-col gap-1">
                      <div className="flex justify-between items-center text-sm font-bold border-b border-indigo-800 pb-2">
                        <span className="uppercase tracking-tighter">{session.label}</span>
                        <span className="font-mono text-indigo-300 text-xs">{session.time}</span>
                      </div>
                      <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-widest">Mon - Fri • {session.level}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Sidebar Area */}
          <aside className="md:col-span-4 flex flex-col gap-10">
            
            {/* Weather Widget */}
            <WeatherWidget lat={42.7847} lon={75.6881} name="Kemin" />

            {/* Map Card */}
            <div className="bg-white border border-slate-200 rounded overflow-hidden flex flex-col shadow-sm group">
              <div className="h-56 bg-slate-100 relative flex items-center justify-center overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-500">
                {mounted && (
                  <MapContainer center={cityCoords[activeCity]} zoom={10} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    {Object.entries(cityCoords).map(([name, coords]) => (
                      <Marker key={name} position={coords} icon={customIcon}>
                        <Popup>{name}</Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                )}
                <div className="absolute top-4 left-4 z-[400] bg-white px-3 py-1.5 rounded-full shadow-md flex items-center gap-2 border border-slate-200 pointer-events-none">
                  <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                  <span className="text-[9px] font-black uppercase tracking-widest">{activeCity} Hub</span>
                </div>
              </div>
              <div className="p-8 space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-indigo-50 text-primary flex items-center justify-center rounded shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Campus Address</h5>
                    <p className="text-xs font-bold text-slate-700 leading-relaxed mt-1">
                      {t('karakol_address')}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-indigo-50 text-primary flex items-center justify-center rounded shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Inquiry Link</h5>
                    <p className="text-xs font-bold text-slate-700 mt-1">office@american-courses.kg</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <a href="#" className="flex items-center gap-3 bg-white border border-slate-200 p-3 rounded hover:border-accent transition-colors group">
                    <div className="w-8 h-8 bg-indigo-50 text-primary flex items-center justify-center rounded group-hover:bg-accent group-hover:text-white transition-colors">
                      <Instagram className="w-4 h-4" />
                    </div>
                    <div>
                      <h6 className="text-[8px] font-black uppercase tracking-widest text-slate-400 leading-none">Gram</h6>
                      <p className="text-[10px] font-black text-slate-700 uppercase mt-0.5">{t('instagram')}</p>
                    </div>
                  </a>
                  <a href="#" className="flex items-center gap-3 bg-white border border-slate-200 p-3 rounded hover:border-accent transition-colors group">
                    <div className="w-8 h-8 bg-indigo-50 text-primary flex items-center justify-center rounded group-hover:bg-accent group-hover:text-white transition-colors">
                      <MessageCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <h6 className="text-[8px] font-black uppercase tracking-widest text-slate-400 leading-none">Chat</h6>
                      <p className="text-[10px] font-black text-slate-700 uppercase mt-0.5">{t('whatsapp')}</p>
                    </div>
                  </a>
                </div>
              </div>
            </div>

            {/* Registration Form Card */}
            <div id="registration" className="bg-primary p-8 rounded text-white shadow-xl relative overflow-hidden">
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full"></div>
              <h4 className="font-black text-2xl uppercase tracking-tighter mb-2">{t('registration')}</h4>
              <p className="text-[11px] text-indigo-200 uppercase tracking-widest mb-8 font-bold leading-relaxed">Enroll today for our upcoming academic cycles.</p>
              
              <div className="space-y-6">
                <div className="space-y-2">
                   <label className="text-[9px] font-black uppercase tracking-widest text-indigo-300">{t('name')}</label>
                   <input type="text" className="w-full bg-indigo-950/50 border border-indigo-700 text-white placeholder-indigo-400 text-xs px-4 py-3 rounded outline-none focus:border-accent transition-colors" placeholder="Full Name" />
                </div>
                <div className="space-y-2">
                   <label className="text-[9px] font-black uppercase tracking-widest text-indigo-300">{t('email')}</label>
                   <input type="email" className="w-full bg-indigo-950/50 border border-indigo-700 text-white placeholder-indigo-400 text-xs px-4 py-3 rounded outline-none focus:border-accent transition-colors" placeholder="office@organization.com" />
                </div>
                <div className="space-y-2">
                   <label className="text-[9px] font-black uppercase tracking-widest text-indigo-300">{t('level_select')}</label>
                   <select className="w-full bg-indigo-950/50 border border-indigo-700 text-white text-xs px-4 py-3 rounded outline-none focus:border-accent appearance-none">
                     <option>{t('beginner')}</option>
                     <option>{t('elementary')}</option>
                     <option>{t('pre_intermediate')}</option>
                     <option>{t('intermediate')}</option>
                     <option>{t('upper_intermediate')}</option>
                     <option>{t('advanced')}</option>
                     <option>{t('american_courses')}</option>
                     <option>{t('individual_lessons')}</option>
                     <option>{t('exam_prep')}</option>
                     <option>{t('flex_program')}</option>
                   </select>
                </div>
                <button className="w-full bg-white text-primary px-4 py-4 rounded text-xs font-black uppercase tracking-widest hover:bg-accent hover:text-white transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2 mt-4">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t('register_btn')}</span>
                </button>
              </div>
            </div>
          </aside>
        </div>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-6 text-center relative z-10">
          <div className="flex flex-col items-center md:items-start gap-1">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em]">
              © {new Date().getFullYear()} American Courses • Kemin District Branch
            </p>
            <div className="flex gap-4 opacity-50 mt-2">
              <Users className="w-4 h-4" />
              <Clock className="w-4 h-4" />
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-4 py-2 rounded-sm shadow-inner">
               <div className="flex -space-x-2">
                 {[1, 2, 3].map(i => (
                   <div key={i} className="w-5 h-5 rounded-full border-2 border-slate-50 bg-slate-300" />
                 ))}
               </div>
               <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">120+ Active Students</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
