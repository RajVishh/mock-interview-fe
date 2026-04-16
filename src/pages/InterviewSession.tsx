import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mic, MicOff, Loader2, Send, Volume2, Video } from 'lucide-react';

interface LocationState {
  role: string;
  experience: string;
  techStack: string;
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5005').replace(/\/$/, '');
const INTERVIEW_API_URL = `${API_BASE_URL}/api/interview`;

const parseJsonResponse = async (res: Response) => {
  const raw = await res.text();

  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(`Request failed with status ${res.status}`);
  }
};

export default function InterviewSession() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LocationState;

  const [question, setQuestion] = useState<string>('');
  const [contextId, setContextId] = useState<string>('');
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [questionCount, setQuestionCount] = useState(1);
  const [history, setHistory] = useState<{q: string, a: string, eval?: string}[]>([]);

  const recognitionRef = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const hasStartedRef = useRef(false);
  const audioContextRef = useRef<{ currentAudio: HTMLAudioElement | null, isPlaying: boolean }>({ currentAudio: null, isPlaying: false });

  useEffect(() => {
    if (!state?.role) {
      navigate('/setup');
      return;
    }
    
    if (!hasStartedRef.current) {
      hasStartedRef.current = true;
      startInterview();
    }
    
    initSpeechRecognition();
    initWebcam();
    
    // Preload voices
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }

    return () => {
      stopWebcam();
    };
  }, []);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [question, transcript, history]);

  const initWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing webcam", err);
    }
  };

  const stopWebcam = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const initSpeechRecognition = () => {
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    } else {
      console.warn('Speech Recognition API not supported in this browser.');
    }
  };

  const speakText = async (text: string) => {
    if (!text?.trim()) {
      return;
    }

    // Cancel any currently playing external TTS audio
    if (audioContextRef.current.currentAudio) {
      audioContextRef.current.currentAudio.pause();
      audioContextRef.current.isPlaying = false;
    }

    try {
      const cleanText = text.replace(/```.*?```/gs, '').replace(/[*#_`]/g, '');
      const res = await fetch(`${INTERVIEW_API_URL}/tts`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: cleanText })
      });
      if (!res.ok) {
        throw new Error(`TTS request failed with status ${res.status}`);
      }

      const data = await parseJsonResponse(res);
      if (!data.chunks || data.chunks.length === 0) return;

      let index = 0;
      audioContextRef.current.isPlaying = true;

      const playNext = () => {
         // Stop execution if playback was cancelled or completed
         if (!audioContextRef.current.isPlaying || index >= data.chunks.length) {
            audioContextRef.current.isPlaying = false;
            return;
         }
         
         const audio = new Audio("data:audio/mp3;base64," + data.chunks[index]);
         audioContextRef.current.currentAudio = audio;
         audio.onended = playNext;
         audio.play().catch(e => console.error("Audio playback error:", e));
         index++;
      }
      playNext();
    } catch (e) {
      console.error("External TTS Error:", e);
    }
  };

  const startInterview = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${INTERVIEW_API_URL}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state)
      });
      const data = await parseJsonResponse(res);

      if (!res.ok) {
        throw new Error(data?.details || data?.error || `Failed to start interview (${res.status})`);
      }

      if (!data?.question) {
        throw new Error('Interview API did not return a question');
      }

      setQuestion(data.question);
      setContextId(data.contextId);
      speakText(data.question);
    } catch (error) {
      console.error('Error starting interview', error);
      const message = error instanceof Error ? error.message : 'Unable to start the interview right now.';
      setQuestion(message);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      setTranscript('');
      recognitionRef.current?.start();
      setIsRecording(true);
    }
  };

  const submitAnswer = async () => {
    if (!transcript) return;
    
    setIsLoading(true);
    if (isRecording) {
      toggleRecording();
    }

    const currentQ = question;
    const currentA = transcript;

    try {
      const historyQuestions = history.map(h => h.q);
      historyQuestions.push(currentQ);

      const res = await fetch(`${INTERVIEW_API_URL}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contextId,
          answer: currentA,
          role: state.role,
          experience: state.experience,
          techStack: state.techStack,
          questionHistory: historyQuestions
        })
      });
      const data = await parseJsonResponse(res);

      if (!res.ok) {
        throw new Error(data?.details || data?.error || `Failed to process answer (${res.status})`);
      }
      
      const newHistory = [...history, { q: currentQ, a: currentA, eval: data.evaluation }];
      setHistory(newHistory);
      
      if (questionCount >= 5) {
        stopWebcam();
        navigate('/feedback', { state: { history: newHistory } });
        return;
      }

      setQuestion(data.nextQuestion);
      setTranscript('');
      setQuestionCount(prev => prev + 1);
      speakText(data.nextQuestion);

    } catch (error) {
      console.error('Error submitting answer', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Shadcn base generic dark background
    <div className="h-screen flex flex-col p-4 md:p-6 font-sans text-zinc-50 bg-zinc-950 overflow-hidden">
      
      {/* Header */}
      <header className="flex items-center justify-between mb-6 shrink-0 w-full max-w-7xl mx-auto px-1">
        <div>
          <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-white/90">
            {state?.role ? `${state.role} Interview` : 'Interview Session'}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">Question {questionCount} of 5</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded-md shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-sm font-medium text-zinc-300">Live Session</span>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0 relative">
        
        {/* Left Column: Video Feeds (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6 min-h-0 overflow-y-auto custom-scrollbar md:pb-0">
          
          {/* Interviewer Video Card */}
          <div className="relative w-full aspect-video md:aspect-auto md:flex-1 rounded-xl overflow-hidden bg-zinc-950 border border-zinc-800 shadow-sm flex flex-col">
            <div className="flex-1 relative">
                <img 
                src="/sleek_interviewer_avatar.png" 
                alt="AI Interviewer" 
                className={`w-full h-full object-cover transition-opacity duration-300 ${isLoading ? 'opacity-80 grayscale-[20%]' : 'opacity-100'}`} 
                />
                
                {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/40 z-10">
                    <div className="bg-zinc-900/90 border border-zinc-800 shadow-md px-4 py-2.5 rounded-md flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-zinc-300" />
                    <span className="text-sm font-medium text-zinc-200">Processing...</span>
                    </div>
                </div>
                )}
            </div>

            {/* Video Footer Label */}
            <div className="absolute bottom-3 left-3 bg-zinc-900/90 px-3 py-1.5 rounded-md border border-zinc-800 text-xs font-medium text-zinc-300 flex items-center gap-2">
              <Video className="w-3.5 h-3.5 text-zinc-400" /> Sarah
            </div>
          </div>

          {/* User Webcam Card */}
          <div className="relative w-full aspect-video md:aspect-auto md:flex-1 rounded-xl overflow-hidden bg-zinc-950 border border-zinc-800 shadow-sm flex flex-col">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted 
              className="w-full h-full object-cover transform -scale-x-100 flex-1" 
            />
            
            <div className="absolute bottom-3 left-3 bg-zinc-900/90 px-3 py-1.5 rounded-md border border-zinc-800 text-xs font-medium text-zinc-300">
              You
            </div>

            {isRecording && (
              <div className="absolute top-3 right-3 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-md text-[10px] uppercase font-semibold text-red-500 animate-pulse flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> REC
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Chat Window (7 cols) */}
        <div className="lg:col-span-7 flex flex-col bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden shadow-sm min-h-0 relative">
          
          {/* Header of Chat */}
          <div className="px-5 py-3.5 bg-zinc-900/50 border-b border-zinc-800 flex justify-between items-center shrink-0">
             <h2 className="text-sm font-semibold text-zinc-100">Conversation transcript</h2>
             <span className="text-xs text-zinc-500 font-medium">End-to-End Encrypted</span>
          </div>

          {/* Chat Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-zinc-950 custom-scrollbar">
            
            {/* Render Context History */}
            {history.map((item, idx) => (
              <React.Fragment key={idx}>
                <MessageBubble role="interviewer" text={item.q} />
                <MessageBubble role="user" text={item.a} />
                {item.eval && <MessageBubble role="interviewer" text={item.eval} isEval />}
              </React.Fragment>
            ))}

            {/* Current Question */}
            {question && (
               <MessageBubble role="interviewer" text={question} onRepeat={() => speakText(question)} />
            )}

            {/* Live Typing Transcript */}
            {transcript && (
               <MessageBubble role="user" text={transcript} isTyping />
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Chat Input / Controls */}
          <div className="p-4 bg-zinc-900/50 border-t border-zinc-800 shrink-0">
            <div className="flex items-center gap-3">
              <button
                onClick={toggleRecording}
                disabled={isLoading}
                className={`flex items-center justify-center w-11 h-11 shrink-0 rounded-md transition-all duration-200 ${
                  isRecording 
                    ? 'bg-red-500 hover:bg-red-600 text-white' 
                    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700'
                }`}
              >
                {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              <div className="flex-1 px-4 py-2.5 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 transition-colors rounded-md text-sm flex items-center min-h-[44px]">
                {isRecording ? (
                  <span className="text-zinc-300">Listening to your voice...</span>
                ) : (
                  <span className="text-zinc-500">Tap the microphone to speak your answer</span>
                )}
              </div>

              <button
                onClick={submitAnswer}
                disabled={isLoading || !transcript}
                className="flex items-center justify-center shrink-0 px-5 py-2.5 h-11 rounded-md bg-zinc-50 hover:bg-zinc-200 text-zinc-950 disabled:opacity-50 disabled:bg-zinc-800 disabled:text-zinc-500 font-medium transition-all shadow-sm"
              >
                <span className="hidden sm:inline mr-2">Send</span>
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

      </div>
      
      {/* Minimalist scrollbar */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #3f3f46; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #52525b; }
      `}</style>
    </div>
  );
}

// ------------------------------
// Message Bubble Sub-Component
// ------------------------------
function MessageBubble({ role, text, isEval = false, isTyping = false, onRepeat }: { role: 'interviewer' | 'user'; text: string; isEval?: boolean; isTyping?: boolean; onRepeat?: () => void }) {
  const isInterviewer = role === 'interviewer';

  return (
    <div className={`flex w-full ${isInterviewer ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-[85%] md:max-w-[80%] gap-3 ${isInterviewer ? 'flex-row' : 'flex-row-reverse'}`}>
        
        {/* Avatar */}
        <div className="flex-shrink-0 mt-0.5">
          {isInterviewer ? (
            <div className="w-7 h-7 rounded-full overflow-hidden border border-zinc-800">
              <img src="/sleek_interviewer_avatar.png" alt="AI" className="w-full h-full object-cover" />
            </div>
          ) : (
             <div className="w-7 h-7 rounded-sm bg-zinc-800 border border-zinc-700 flex items-center justify-center">
                <span className="text-zinc-300 font-bold text-[9px]">YOU</span>
             </div>
          )}
        </div>

        {/* Bubble */}
        <div className="flex flex-col gap-1 w-full relative">
          <div className={`flex items-center gap-2 ${isInterviewer ? 'justify-start' : 'justify-end'}`}>
            <span className="text-xs font-semibold text-zinc-400">{isInterviewer ? (isEval ? 'Feedback' : 'Sarah') : 'You'}</span>
          </div>

          <div 
            className={`px-4 py-3 text-[14px] leading-relaxed tracking-tight ${
              isInterviewer 
                ? isEval 
                  ? 'bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-2xl rounded-tl-sm' 
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-2xl rounded-tl-sm shadow-sm'
                : 'bg-zinc-100 text-zinc-950 rounded-2xl rounded-tr-sm shadow-sm'
            }`}
          >
            {text}
            
            {/* Typing indicator */}
            {isTyping && (
              <span className="inline-flex gap-0.5 ml-2 mt-1 align-baseline">
                <span className="w-1 h-1 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1 h-1 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1 h-1 rounded-full bg-zinc-500 animate-bounce" style={{ animationDelay: '300ms' }} />
              </span>
            )}
          </div>
          
          {/* Action button */}
          {onRepeat && (
            <button 
              onClick={onRepeat}
              className="mt-1 self-start flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 hover:text-zinc-300 transition-colors bg-zinc-900/50 px-2 py-1 rounded"
            >
              <Volume2 className="w-3 h-3" />
              Listen Again
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
