import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  Wallet, 
  MessageSquare, 
  ShieldCheck, 
  Menu, 
  X,
  LogOut,
  ChevronDown,
  Loader2
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import Schedule from './components/Schedule';
import Finance from './components/Finance';
import Messaging from './components/Messaging';
import Auth from './components/Auth';
import { dataService } from './services/dataService';
import { UserContext, RoleType, AppRoute, User } from './types';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingUser, setIsLoadingUser] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  
  const [currentRoute, setCurrentRoute] = useState<AppRoute>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeContextId, setActiveContextId] = useState<string | 'ALL'>('ALL');
  const [isContextDropdownOpen, setIsContextDropdownOpen] = useState(false);

  const activeContext = user && activeContextId !== 'ALL' 
    ? user.contexts.find(c => c.id === activeContextId) || null
    : null;

  const handleLogin = async () => {
    setIsLoadingUser(true);
    try {
      const userData = await dataService.getUserProfile();
      setUser(userData);
      setIsAuthenticated(true);
    } catch (error) {
      console.error("Failed to load user profile");
    } finally {
      setIsLoadingUser(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
    setCurrentRoute('dashboard');
    setActiveContextId('ALL');
  };

  const NavItem = ({ route, icon: Icon, label }: { route: AppRoute; icon: any; label: string }) => (
    <button
      onClick={() => {
        setCurrentRoute(route);
        setIsSidebarOpen(false);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition font-medium ${
        currentRoute === route 
          ? 'bg-brand-50 text-brand-700' 
          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
      }`}
    >
      <Icon className={`w-5 h-5 ${currentRoute === route ? 'text-brand-600' : 'text-slate-400'}`} />
      {label}
    </button>
  );

  if (!isAuthenticated || !user) {
    if (isLoadingUser) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-slate-500">
          <Loader2 className="w-10 h-10 animate-spin text-brand-600 mb-4" />
          <p>Loading your global profile...</p>
        </div>
      );
    }
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30 w-64 bg-white border-r border-slate-200 transform transition-transform duration-200 ease-in-out flex flex-col
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-brand-600 font-bold text-xl tracking-tight">
            <div className="w-8 h-8 bg-brand-600 text-white rounded-lg flex items-center justify-center">K</div>
            KlubKeep
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-slate-400">
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <NavItem route="dashboard" icon={LayoutDashboard} label="Dashboard" />
          <NavItem route="schedule" icon={Calendar} label="Schedule" />
          <NavItem route="finance" icon={Wallet} label="Wallet" />
          <NavItem route="messaging" icon={MessageSquare} label="Messaging" />
          <NavItem route="compliance" icon={ShieldCheck} label="Compliance" />
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-50">
            <img src={user.avatarUrl} alt="User" className="w-10 h-10 rounded-full object-cover" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">Global Profile</p>
            </div>
            <button onClick={handleLogout} className="p-1 hover:bg-slate-200 rounded-full transition">
              <LogOut className="w-4 h-4 text-slate-400 hover:text-red-500" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header with Context Switcher */}
        <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-4 lg:px-8 shadow-sm relative z-10">
          <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-2 text-slate-600">
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex-1 lg:flex-none"></div>

          {/* Context Switcher (The Core Feature) */}
          <div className="relative">
            <button 
              onClick={() => setIsContextDropdownOpen(!isContextDropdownOpen)}
              className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 rounded-full border border-slate-200 transition"
            >
              <div className={`w-2 h-2 rounded-full ${
                activeContextId === 'ALL' ? 'bg-purple-500' : 
                activeContext?.role === RoleType.COACH ? 'bg-blue-500' : 
                activeContext?.role === RoleType.PARENT ? 'bg-emerald-500' : 'bg-amber-500'
              }`} />
              <span className="text-sm font-medium text-slate-700 max-w-[150px] truncate hidden sm:block">
                {activeContext ? activeContext.label : 'Unified View'}
              </span>
              <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>

            {isContextDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50">
                <div className="px-4 py-2 border-b border-slate-100 mb-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Switch Context</span>
                </div>
                
                <button 
                  onClick={() => { setActiveContextId('ALL'); setIsContextDropdownOpen(false); }}
                  className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-xs">ALL</div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Unified View</p>
                    <p className="text-xs text-slate-500">See everything at once</p>
                  </div>
                  {activeContextId === 'ALL' && <div className="ml-auto w-2 h-2 rounded-full bg-brand-500" />}
                </button>

                {user.contexts.map(ctx => (
                  <button 
                    key={ctx.id}
                    onClick={() => { setActiveContextId(ctx.id); setIsContextDropdownOpen(false); }}
                    className="w-full text-left px-4 py-3 hover:bg-slate-50 flex items-center gap-3"
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white ${
                      ctx.role === RoleType.COACH ? 'bg-blue-500' :
                      ctx.role === RoleType.PARENT ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}>
                      {ctx.role[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{ctx.label}</p>
                      <p className="text-xs text-slate-500">{ctx.role}</p>
                    </div>
                     {activeContextId === ctx.id && <div className="ml-auto w-2 h-2 rounded-full bg-brand-500" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          {currentRoute === 'dashboard' && <Dashboard currentContext={activeContext} onRouteChange={setCurrentRoute} />}
          {currentRoute === 'schedule' && <Schedule currentUserContexts={activeContext ? [activeContext] : user.contexts} />}
          {currentRoute === 'finance' && <Finance currentUserContexts={activeContext ? [activeContext] : user.contexts} />}
          {currentRoute === 'messaging' && <Messaging />}
          {currentRoute === 'compliance' && (
             <div className="p-8 text-center text-slate-500">
               <ShieldCheck className="w-16 h-16 mx-auto mb-4 text-slate-300" />
               <h2 className="text-xl font-bold text-slate-800">Compliance & Safeguarding</h2>
               <p>DBS checks and certifications module placeholder.</p>
             </div>
          )}
        </div>
      </main>
    </div>
  );
}
