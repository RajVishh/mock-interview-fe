import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Code2, GraduationCap, Loader2 } from 'lucide-react';

const Setup = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState('');
  const [experience, setExperience] = useState('mid-level');
  const [techStack, setTechStack] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role || !techStack) return;

    // Prime the Web Speech API on user interaction to unlock autoplay on the next screen
    if ('speechSynthesis' in window) {
      // Chrome/Safari macOS specific fixes: use a space char, avoid mutating global volume 
      const primer = new SpeechSynthesisUtterance(' ');
      window.speechSynthesis.speak(primer);
    }

    setIsLoading(true);
    try {
      // In a real app we'd fetch the first question here or in the session component.
      // We will pass the configuration to the session page via state.
      navigate('/session', { 
        state: { role, experience, techStack } 
      });
    } catch (error) {
      console.error('Failed to setup interview', error);
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto w-full pt-12 px-4 sm:px-0">
      <div className="bg-[#09090B] border border-zinc-800 rounded-xl p-8 md:p-10 shadow-sm">
        
        <div className="mb-8">
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-50 mb-2">Configure Your Interview</h2>
          <p className="text-sm text-zinc-400">Set up the parameters for your mock interview session so the AI can tailor the questions appropriately.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="flex items-center text-sm font-medium text-zinc-300">
              <Briefcase className="w-4 h-4 mr-2 text-zinc-500" />
              Target Role
            </label>
            <input 
              type="text" 
              required
              placeholder="e.g. Frontend Engineer, Product Manager"
              className="w-full bg-[#09090B] border border-zinc-800 rounded-md px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 transition-colors"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center text-sm font-medium text-zinc-300">
              <Code2 className="w-4 h-4 mr-2 text-zinc-500" />
              Tech Stack / Skills
            </label>
            <input 
              type="text" 
              required
              placeholder="e.g. React, Node.js, System Design"
              className="w-full bg-[#09090B] border border-zinc-800 rounded-md px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 transition-colors"
              value={techStack}
              onChange={(e) => setTechStack(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center text-sm font-medium text-zinc-300">
              <GraduationCap className="w-4 h-4 mr-2 text-zinc-500" />
              Experience Level
            </label>
             <div className="relative">
              <select 
                className="w-full bg-[#09090B] border border-zinc-800 rounded-md px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600 transition-colors appearance-none"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
              >
                <option value="junior">Junior (0-2 years)</option>
                <option value="mid-level">Mid-Level (2-5 years)</option>
                <option value="senior">Senior (5+ years)</option>
                <option value="lead">Lead / Principal</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-zinc-500">
                 <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button 
              type="submit"
              disabled={isLoading || !role || !techStack}
              className="w-full bg-zinc-50 hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-medium text-sm rounded-md px-4 py-3 transition-colors flex items-center justify-center shadow-sm"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Preparing Interview...
                </>
              ) : (
                'Start Interview'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Setup;
