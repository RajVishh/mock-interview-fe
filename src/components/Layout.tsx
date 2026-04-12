import { Outlet, Link } from 'react-router-dom';
import { Bot, UserRound, LayoutDashboard } from 'lucide-react';

const Layout = () => {
  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-50 flex flex-col font-sans">
      <header className="border-b border-zinc-800 bg-[#09090B]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center space-x-2 group">
              <Bot className="w-6 h-6 text-zinc-50 group-hover:text-zinc-300 transition-colors" />
              <span className="text-xl font-bold tracking-tight text-white">
                MockAI
              </span>
            </Link>
            <nav className="flex items-center space-x-6">
              <Link to="/" className="text-sm font-medium text-zinc-400 hover:text-zinc-50 transition-colors flex items-center space-x-1.5">
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
              <div className="h-8 w-8 bg-zinc-900 rounded-full flex items-center justify-center border border-zinc-800 transition-colors hover:bg-zinc-800 cursor-pointer">
                <UserRound className="w-4 h-4 text-zinc-300" />
              </div>
            </nav>
          </div>
        </div>
      </header>
      
      <main className="flex-1 w-full mx-auto">
        <Outlet />
      </main>
      
      <footer className="border-t border-zinc-800 py-6 text-center text-zinc-500 text-sm mt-auto">
        <p>&copy; {new Date().getFullYear()} AI Mock Interview System. Built with Gemini.</p>
      </footer>
    </div>
  );
};

export default Layout;
