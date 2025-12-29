
import React, { useState, useRef, useEffect } from 'react';
import { GeminiService } from './services/geminiService';
import { Message, ChatState } from './types';
import { ChatMessage } from './components/ChatMessage';
import { 
  BarChart3, 
  Send, 
  Info, 
  Briefcase, 
  PieChart, 
  ShieldCheck 
} from 'lucide-react';

const gemini = new GeminiService();

/**
 * Geometric monogram 'P' with strong negative space.
 * Clean modern institutional style, flat design.
 */
const InstitutionalLogo = ({ className = "w-6 h-6", color = "currentColor" }: { className?: string, color?: string }) => (
  <svg 
    viewBox="0 0 100 100" 
    className={className} 
    xmlns="http://www.w3.org/2000/svg"
  >
    <path 
      d="M25 15 H65 C78.8 15 90 26.2 90 40 C90 53.8 78.8 65 65 65 H42 V85 H25 V15 Z M42 32 V48 H65 C69.4 48 73 44.4 73 40 C73 35.6 69.4 32 65 32 H42 Z" 
      fill={color} 
      fillRule="evenodd"
    />
  </svg>
);

const App: React.FC = () => {
  const [state, setState] = useState<ChatState>({
    messages: [
      {
        role: 'assistant',
        content: 'Hola. Soy tu consultor senior de research financiero. Estoy aquí para ayudarte a analizar activos con un enfoque sólido en fundamentales y estadística de largo plazo. ¿Qué activo o sector deseas que evaluemos hoy?',
        timestamp: new Date()
      }
    ],
    isLoading: false,
    error: null
  });

  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [state.messages]);

  const handleSend = async () => {
    if (!input.trim() || state.isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      isLoading: true,
      error: null
    }));
    setInput('');

    try {
      const { text, sources } = await gemini.analyze(input, state.messages);
      
      const assistantMessage: Message = {
        role: 'assistant',
        content: text,
        timestamp: new Date(),
        sources
      };

      setState(prev => ({
        ...prev,
        messages: [...prev.messages, assistantMessage],
        isLoading: false
      }));
    } catch (err: any) {
      console.error(err);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Hubo un error al procesar tu consulta. Por favor, intenta de nuevo.'
      }));
    }
  };

  return (
    <div className="flex flex-col h-screen max-h-screen bg-slate-50 md:flex-row">
      {/* Sidebar - Desktop Only */}
      <aside className="hidden md:flex w-80 bg-slate-900 text-white flex-col p-6 border-r border-slate-800">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-white p-2 rounded-lg">
            <InstitutionalLogo className="w-6 h-6" color="#0f172a" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Perozzi Advisory</h1>
        </div>

        <nav className="flex-1 space-y-4">
          <div className="p-4 bg-slate-800 rounded-xl">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Especialidad</h3>
            <div className="flex items-center gap-2 text-sm text-slate-200">
              <BarChart3 size={16} className="text-blue-400" />
              <span>Fundamental & Estadística</span>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-400 px-2 py-2 uppercase tracking-wider">Análisis Rápido</p>
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 rounded-lg transition-colors">
              <PieChart size={18} /> Asignación de Activos
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 rounded-lg transition-colors">
              <Briefcase size={18} /> Valoración de Empresa
            </button>
            <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 rounded-lg transition-colors">
              <ShieldCheck size={18} /> Gestión de Riesgo
            </button>
          </div>
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800 text-xs text-slate-500">
          <p>© 2024 Perozzi Advisory AI</p>
          <p className="mt-1">Inversión a Largo Plazo</p>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        {/* Header Mobile */}
        <header className="md:hidden flex items-center justify-between p-4 bg-white border-b sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <div className="bg-slate-900 p-1.5 rounded-md">
              <InstitutionalLogo className="w-5 h-5" color="#ffffff" />
            </div>
            <span className="font-bold">Perozzi Advisory</span>
          </div>
          <Info size={20} className="text-slate-400" />
        </header>

        {/* Chat Messages */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6"
        >
          <div className="max-w-4xl mx-auto space-y-6 pb-20">
            {state.messages.map((msg, i) => (
              <ChatMessage key={i} message={msg} />
            ))}
            {state.isLoading && (
              <div className="flex gap-4 animate-pulse">
                <div className="w-8 h-8 rounded-full bg-slate-200 shrink-0" />
                <div className="space-y-2 flex-1">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-4 bg-slate-200 rounded w-1/2" />
                </div>
              </div>
            )}
            {state.error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-sm">
                {state.error}
              </div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-100">
          <div className="max-w-4xl mx-auto relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Analiza NVDA, compara ratios de bancos europeos..."
              className="w-full pr-14 pl-4 py-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-slate-50 resize-none transition-all text-sm md:text-base min-h-[56px] max-h-32"
              rows={1}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || state.isLoading}
              className="absolute right-3 bottom-3 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-500/20"
            >
              <Send size={20} />
            </button>
          </div>
          <p className="text-[10px] text-center text-slate-400 mt-2 uppercase tracking-widest font-medium">
            Research Senior • Datos Basados en Evidencia • Largo Plazo
          </p>
        </div>
      </main>
    </div>
  );
};

export default App;
