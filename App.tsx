import React, { useState, useEffect, useMemo } from 'react';
import { Menu, Plus, Sparkles } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TransactionModal from './components/TransactionModal';
import CalendarView from './components/CalendarView';
import Reports from './components/Reports';
import BudgetView from './components/BudgetView';
import SettingsView from './components/SettingsView';
import { Transaction, TransactionType, Category, DashboardMetrics, Budget } from './types';
import { getFinancialAdvice } from './services/geminiService';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // State for editing
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  
  // Pro Features State - Defaulting to TRUE as requested
  const [isPro, setIsPro] = useState<boolean>(() => {
    const saved = localStorage.getItem('finflow_is_pro');
    return saved !== null ? saved === 'true' : true; 
  });
  
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('finflow_dark_mode') === 'true';
  });

  // Transactions - Defaulting to EMPTY array
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('finflow_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('finflow_budgets');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [aiAdvice, setAiAdvice] = useState<string>("");
  const [loadingAi, setLoadingAi] = useState(false);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('finflow_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('finflow_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('finflow_is_pro', String(isPro));
    if (!isPro && activeTab === 'goals') {
      setActiveTab('dashboard');
    }
  }, [isPro, activeTab]);

  useEffect(() => {
    localStorage.setItem('finflow_dark_mode', String(isDarkMode));
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const metrics: DashboardMetrics = useMemo(() => {
    const totalIncome = transactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((acc, t) => acc + t.amount, 0);
    const totalExpense = transactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((acc, t) => acc + t.amount, 0);
    
    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense
    };
  }, [transactions]);

  // Handle Save (Create or Update)
  const handleSaveTransaction = (transactionData: Omit<Transaction, 'id'>) => {
    if (editingTransaction) {
      // Update existing
      setTransactions(prev => prev.map(t => 
        t.id === editingTransaction.id 
          ? { ...transactionData, id: editingTransaction.id }
          : t
      ));
      setEditingTransaction(null);
    } else {
      // Create new
      const transaction: Transaction = {
        ...transactionData,
        id: crypto.randomUUID(),
      };
      setTransactions(prev => [...prev, transaction]);
    }
    setIsModalOpen(false);
  };

  const handleEditTransaction = (id: string) => {
    const transactionToEdit = transactions.find(t => t.id === id);
    if (transactionToEdit) {
      setEditingTransaction(transactionToEdit);
      setIsModalOpen(true);
    }
  };

  const handleDeleteTransaction = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este lançamento?')) {
      setTransactions(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleSaveBudget = (newBudget: Budget) => {
    setBudgets(prev => {
      const existing = prev.filter(b => b.category !== newBudget.category);
      return [...existing, newBudget];
    });
  };

  const handleGenerateAdvice = async () => {
    setLoadingAi(true);
    setAiAdvice("");
    const advice = await getFinancialAdvice(transactions);
    setAiAdvice(advice);
    setLoadingAi(false);
  };

  // --- Data Management Handlers ---
  const handleClearTransactions = () => {
    if (transactions.length === 0) {
      alert("Não há transações para apagar.");
      return;
    }
    if (confirm("Tem certeza que deseja apagar TODAS as transações? Esta ação não pode ser desfeita.")) {
      setTransactions([]);
      alert("Todas as transações foram apagadas com sucesso.");
    }
  };

  const handleClearBudgets = () => {
    if (budgets.length === 0) {
      alert("Não há metas configuradas para resetar.");
      return;
    }
    if (confirm("Tem certeza que deseja resetar todas as metas e orçamentos?")) {
      setBudgets([]);
      alert("Todas as metas foram resetadas.");
    }
  };

  const handleResetApp = () => {
    const code = Math.floor(1000 + Math.random() * 9000);
    const userInput = prompt(`PERIGO: Isso apagará TODOS os dados (transações, metas, preferências) e o app voltará ao estado inicial.\n\nPara confirmar, digite o código: ${code}`);
    
    if (userInput === String(code)) {
      // Use removeItem for specific keys to be safer than clear() in shared environments
      localStorage.removeItem('finflow_transactions');
      localStorage.removeItem('finflow_budgets');
      localStorage.removeItem('finflow_is_pro');
      localStorage.removeItem('finflow_dark_mode');
      
      // Reload to apply changes immediately
      window.location.reload();
    } else {
      if (userInput !== null) alert("Código incorreto. Ação cancelada.");
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTransaction(null); // Clear editing state when closing without saving
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard transactions={transactions} metrics={metrics} />;
      case 'calendar':
        return <CalendarView transactions={transactions} />;
      case 'reports':
        return (
          <Reports 
            transactions={transactions} 
            onDelete={handleDeleteTransaction}
            onEdit={handleEditTransaction}
            isPro={isPro}
            isDarkMode={isDarkMode}
          />
        );
      case 'goals':
        return isPro ? (
          <BudgetView 
            transactions={transactions} 
            budgets={budgets} 
            onSaveBudget={handleSaveBudget}
            isDarkMode={isDarkMode}
          />
        ) : null;
      case 'analysis':
        return (
          <div className="space-y-6">
            <div>
              <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                Consultor Financeiro IA
              </h2>
              <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Insights inteligentes baseados nos seus gastos com Google Gemini.
              </p>
            </div>
            
            <div className={`
              p-8 rounded-2xl shadow-sm border text-center
              ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}
            `}>
              {!aiAdvice && !loadingAi && (
                <div className="py-12">
                   <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${isDarkMode ? 'bg-primary-900/50' : 'bg-primary-100'}`}>
                     <Sparkles className="w-8 h-8 text-primary-600" />
                   </div>
                   <h3 className={`text-lg font-medium mb-2 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                     Descubra como otimizar seu dinheiro
                   </h3>
                   <p className={`max-w-md mx-auto mb-6 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                     Nossa IA analisa suas receitas e despesas para oferecer dicas personalizadas de economia.
                   </p>
                   <button 
                    onClick={handleGenerateAdvice}
                    className="px-6 py-3 bg-gradient-to-r from-primary-600 to-indigo-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all hover:-translate-y-1"
                   >
                     Gerar Análise Financeira
                   </button>
                </div>
              )}

              {loadingAi && (
                <div className="py-12 flex flex-col items-center">
                  <div className="w-12 h-12 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin mb-4"></div>
                  <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-600'} animate-pulse`}>
                    Consultando o oráculo financeiro...
                  </p>
                </div>
              )}

              {aiAdvice && !loadingAi && (
                 <div className={`text-left animate-fade-in p-6 rounded-xl border ${isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                    <div className={`prose max-w-none whitespace-pre-line ${isDarkMode ? 'prose-invert' : 'prose-slate'}`}>
                      {aiAdvice}
                    </div>
                    <div className="mt-6 text-center">
                      <button onClick={handleGenerateAdvice} className="text-primary-600 font-medium hover:underline text-sm">
                        Gerar nova análise
                      </button>
                    </div>
                 </div>
              )}
            </div>
          </div>
        );
      case 'settings':
        return (
          <SettingsView
            onClearTransactions={handleClearTransactions}
            onClearBudgets={handleClearBudgets}
            onResetApp={handleResetApp}
            isDarkMode={isDarkMode}
            transactionCount={transactions.length}
          />
        );
      default:
        return <Dashboard transactions={transactions} metrics={metrics} />;
    }
  };

  return (
    <div className={`min-h-screen flex font-sans transition-colors duration-300 ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={sidebarOpen} 
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        isPro={isPro}
        togglePro={() => setIsPro(!isPro)}
        isDarkMode={isDarkMode}
        toggleDarkMode={() => setIsDarkMode(!isDarkMode)}
      />

      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className={`md:hidden border-b px-4 py-3 flex items-center justify-between z-10 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
          <button onClick={() => setSidebarOpen(true)} className={`p-2 ${isDarkMode ? 'text-slate-200' : 'text-slate-600'}`}>
            <Menu className="w-6 h-6" />
          </button>
          <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>FinFlow AI</span>
          <div className="w-10" /> {/* Spacer */}
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-8 relative">
          <div className="max-w-7xl mx-auto pb-24">
             {renderContent()}
          </div>
        </div>

        {/* Floating Action Button - Hide on Settings page */}
        {activeTab !== 'settings' && (
          <button
            onClick={() => {
              setEditingTransaction(null); // Ensure fresh create mode
              setIsModalOpen(true);
            }}
            className="fixed bottom-6 right-6 md:bottom-8 md:right-8 w-14 h-14 bg-primary-600 text-white rounded-full shadow-xl shadow-primary-600/40 flex items-center justify-center hover:bg-primary-700 transition-all hover:scale-110 active:scale-95 z-40 no-print"
            title="Nova Transação"
          >
            <Plus className="w-8 h-8" />
          </button>
        )}
      </main>

      <TransactionModal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        onSave={handleSaveTransaction}
        transactionToEdit={editingTransaction}
      />
    </div>
  );
}

export default App;