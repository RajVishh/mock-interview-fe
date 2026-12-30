import { Link } from 'react-router-dom';
import { Mic, Target, Sparkles, ChevronRight, LayoutDashboard } from 'lucide-react';

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center space-y-12 bg-[#09090B] font-sans text-zinc-50 py-12 px-4">
      <div className="space-y-6 max-w-3xl flex flex-col items-center">
        {/* Shadcn style outline badge */}
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-zinc-900/50 text-zinc-300 text-xs font-semibold tracking-wide border border-zinc-800 mb-2">
          <Sparkles className="w-3.5 h-3.5 mr-2 text-zinc-400" />
          Powered by Google Gemini 2.5
        </div>
        
        {/* Minimalist Heading */}
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white leading-tight">
          Master Your Next <br />
          <span className="text-zinc-400">Technical Interview</span>
        </h1>
        
        {/* Muted Subtitle */}
        <p className="text-lg text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          Practice with an intelligent AI interviewer that asks realistic questions, analyzes your voice responses in real time, and provides actionable feedback.
        </p>
      </div>

      {/* Shadcn minimal primary button */}
      <div className="flex flex-col sm:flex-row gap-4 w-full justify-center max-w-md pt-4">
        <Link 
          to="/setup" 
          className="flex-1 bg-zinc-50 hover:bg-zinc-200 text-zinc-950 px-8 py-3.5 rounded-md font-medium transition-colors flex items-center justify-center group shadow-sm text-sm"
        >
          Start Practice Interview
          <ChevronRight className="w-4 h-4 ml-1.5 transition-transform" />
        </Link>
      </div>

      {/* Feature Cards in strict Shadcn standard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 w-full max-w-5xl">
        <div className="bg-[#09090B] border border-zinc-800 p-6 rounded-xl flex flex-col items-start text-left shadow-sm">
          <div className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-md flex items-center justify-center mb-4 text-zinc-100">
            <Target className="w-5 h-5" />
          </div>
          <h3 className="text-base font-semibold mb-1.5 text-zinc-100">Role-Specific</h3>
          <p className="text-zinc-500 text-sm leading-relaxed">Tailored questions based on your preferred role, experience level, and tech stack.</p>
        </div>
        
        <div className="bg-[#09090B] border border-zinc-800 p-6 rounded-xl flex flex-col items-start text-left shadow-sm">
          <div className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-md flex items-center justify-center mb-4 text-zinc-100">
            <Mic className="w-5 h-5" />
          </div>
          <h3 className="text-base font-semibold mb-1.5 text-zinc-100">Voice Enabled</h3>
          <p className="text-zinc-500 text-sm leading-relaxed">Answer naturally using your microphone, mimicking a real interactive interview scenario.</p>
        </div>
        
        <div className="bg-[#09090B] border border-zinc-800 p-6 rounded-xl flex flex-col items-start text-left shadow-sm">
          <div className="w-10 h-10 bg-zinc-900 border border-zinc-800 rounded-md flex items-center justify-center mb-4 text-zinc-100">
            <LayoutDashboard className="w-5 h-5" />
          </div>
          <h3 className="text-base font-semibold mb-1.5 text-zinc-100">AI Evaluation</h3>
          <p className="text-zinc-500 text-sm leading-relaxed">Get instant feedback on your answers and dynamically generated follow-up questions.</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
