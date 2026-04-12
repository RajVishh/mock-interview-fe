import { useLocation, Link, Navigate } from 'react-router-dom';
import { Home, LineChart, Award, MessageSquare } from 'lucide-react';

interface HistoryItem {
  q: string;
  a: string;
  eval?: string;
}

export default function Feedback() {
  const location = useLocation();
  const history = location.state?.history as HistoryItem[];

  if (!history || history.length === 0) {
    return <Navigate to="/" />;
  }

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">
            Interview Results
          </h2>
          <p className="text-slate-400 mt-2">Here is a detailed breakdown of your mock interview performance.</p>
        </div>
        <Link 
          to="/"
          className="flex items-center px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-sm font-medium transition-colors border border-slate-700"
        >
          <Home className="w-4 h-4 mr-2" />
          Back to Home
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-400 mb-4">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-bold text-slate-100">{history.length}</h3>
          <p className="text-slate-400 text-sm">Questions Answered</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center text-green-400 mb-4">
            <Award className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-bold text-slate-100">Completed</h3>
          <p className="text-slate-400 text-sm">Session Status</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-purple-500/10 rounded-full flex items-center justify-center text-purple-400 mb-4">
            <LineChart className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-bold text-slate-100">AI Verified</h3>
          <p className="text-slate-400 text-sm">Assessment Type</p>
        </div>
      </div>

      <div className="space-y-8">
        <h3 className="text-xl font-semibold mb-4 border-b border-slate-800 pb-2">Detailed Feedback</h3>
        {history.map((item, index) => (
          <div key={index} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div>
              <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">Question {index + 1}</span>
              <p className="text-lg text-slate-200 mt-1">{item.q}</p>
            </div>
            
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/50">
              <span className="text-xs font-bold uppercase text-slate-500 tracking-wider">Your Answer</span>
              <p className="text-slate-300 mt-1 italic">"{item.a}"</p>
            </div>

            <div className="bg-blue-900/10 p-4 rounded-xl border border-blue-500/10">
              <span className="text-xs font-bold uppercase text-blue-400 tracking-wider flex items-center">
                <Award className="w-3 h-3 mr-1" /> AI Evaluation
              </span>
              <p className="text-blue-100 mt-1">{item.eval || 'No evaluation provided.'}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
