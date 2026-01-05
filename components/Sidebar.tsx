import React from 'react';
import { LayoutDashboard, Calendar, FileText, PieChart, Wallet, Target, Lock, Crown, Moon, Sun, Settings } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  toggleSidebar: () => void;
  isPro: boolean;
  togglePro: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  isOpen, 
  toggleSidebar, 
  isPro, 
  togglePro,
  isDarkMode,
  toggleDarkMode
}) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, pro: false },
    { id: 'calendar', label: 'Agenda', icon: Calendar, pro: false },
    { id: 'reports', label: 'Relatórios', icon: FileText, pro: false },
    { id: 'analysis', label: 'Análise IA', icon: PieChart, pro: false },
    { id: 'goals', label: 'Metas & Orçamento', icon: Target, pro: true },
    { id: 'settings', label: 'Configurações', icon: Settings, pro: false },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-black/50 z-20 transition-opacity md:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={toggleSidebar}
      />

      {/* Sidebar Container */}
      <aside 
        className={`
          fixed md:sticky top-0 left-0 z-30 h-full w-64 border-r transition-all duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          no-print flex flex-col
          ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}
        `}
      >
        <div className={`flex items-center justify-center h-16 border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-100'}`}>
          <Wallet className="w-8 h-8 text-primary-600 mr-2" />
          <span className={`text-xl font-bold tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
            FinFlow <span className="text-primary-500">Pro</span>
          </span>
        </div>

        <nav className="mt-6 px-4 space-y-2 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isLocked = item.pro && !isPro;

            return (
              <button
                key={item.id}
                onClick={() => {
                  if (!isLocked) {
                    setActiveTab(item.id);
                    if (window.innerWidth < 768) toggleSidebar();
                  } else {
                    alert("Ative a versão Pro para acessar este recurso!");
                  }
                }}
                className={`
                  w-full flex items-center justify-between px-4 py-3 text-sm font-medium rounded-xl transition-colors
                  ${isActive 
                    ? 'bg-primary-50 text-primary-700 shadow-sm dark:bg-primary-900/20 dark:text-primary-300' 
                    : isDarkMode 
                      ? 'text-slate-400 hover:bg-slate-700 hover:text-slate-200' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }
                  ${isLocked ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}
                `}
              >
                <div className="flex items-center">
                  <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400'}`} />
                  {item.label}
                </div>
                {isLocked && <Lock className="w-4 h-4 text-slate-400" />}
              </button>
            );
          })}
        </nav>

        <div className="p-4 space-y-4">
           {/* Dark Mode Toggle */}
           <button 
            onClick={toggleDarkMode}
            className={`w-full flex items-center justify-center gap-2 p-2 rounded-lg text-sm font-medium transition-colors border
              ${isDarkMode 
                ? 'border-slate-600 text-slate-300 hover:bg-slate-700' 
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'}
            `}
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {isDarkMode ? 'Modo Claro' : 'Modo Escuro'}
          </button>

          {/* Pro Toggle Card */}
          <div className={`
            relative overflow-hidden rounded-2xl p-4 text-white shadow-lg transition-all duration-500
            ${isPro 
              ? 'bg-gradient-to-br from-emerald-500 to-teal-700 shadow-emerald-500/20' 
              : 'bg-gradient-to-br from-slate-700 to-slate-800 shadow-slate-500/20'}
          `}>
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold flex items-center gap-2">
                <Crown className="w-5 h-5" />
                {isPro ? 'Pro Ativado' : 'Versão Free'}
              </h4>
            </div>
            <p className="text-xs text-white/80 mb-3">
              {isPro 
                ? 'Todos os recursos liberados.' 
                : 'Desbloqueie Metas, CSV e Modo Escuro.'}
            </p>
            <button 
              onClick={togglePro}
              className={`
                w-full py-2 rounded-lg text-xs font-bold transition-colors backdrop-blur-sm
                ${isPro 
                  ? 'bg-white/20 hover:bg-white/30 text-white' 
                  : 'bg-primary-600 hover:bg-primary-500 text-white'}
              `}
            >
              {isPro ? 'Gerenciar Assinatura' : 'Fazer Upgrade para Pro'}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;