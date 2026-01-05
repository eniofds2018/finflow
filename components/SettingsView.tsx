import React from 'react';
import { Trash2, RefreshCw, AlertTriangle, Database } from 'lucide-react';

interface SettingsViewProps {
  onClearTransactions: () => void;
  onClearBudgets: () => void;
  onResetApp: () => void;
  isDarkMode: boolean;
  transactionCount: number;
}

const SettingsView: React.FC<SettingsViewProps> = ({ 
  onClearTransactions, 
  onClearBudgets, 
  onResetApp, 
  isDarkMode,
  transactionCount
}) => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Configurações</h2>
        <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Gerencie seus dados e preferências do aplicativo.</p>
      </div>

      <div className={`rounded-2xl shadow-sm border overflow-hidden ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
        <div className={`p-6 border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-100'}`}>
          <h3 className={`font-semibold flex items-center gap-2 ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
            <Database className="w-5 h-5 text-primary-500" />
            Gerenciamento de Dados
          </h3>
          <p className={`text-sm mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Ações irreversíveis para limpar ou resetar informações do FinFlow AI.
          </p>
        </div>

        <div className={`divide-y ${isDarkMode ? 'divide-slate-700' : 'divide-slate-100'}`}>
          {/* Clear Transactions */}
          <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h4 className={`font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>Limpar Transações</h4>
              <p className={`text-sm ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                Remove todos os {transactionCount} lançamentos de receitas e despesas registrados.
              </p>
            </div>
            <button 
              onClick={onClearTransactions}
              title="Excluir todas as transações"
              className="flex items-center justify-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors font-medium border border-rose-100 dark:bg-rose-900/20 dark:text-rose-400 dark:border-rose-900/30 dark:hover:bg-rose-900/40"
            >
              <Trash2 className="w-4 h-4" />
              Apagar Transações
            </button>
          </div>

          {/* Clear Budgets */}
          <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h4 className={`font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>Limpar Metas e Orçamentos</h4>
              <p className={`text-sm ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>
                Reseta todas as configurações de limites de gastos por categoria.
              </p>
            </div>
            <button 
              onClick={onClearBudgets}
              title="Resetar orçamentos definidos"
              className={`
                flex items-center justify-center gap-2 px-4 py-2 rounded-xl transition-colors font-medium border
                ${isDarkMode 
                  ? 'bg-slate-700 text-slate-300 border-slate-600 hover:bg-slate-600' 
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}
              `}
            >
              <RefreshCw className="w-4 h-4" />
              Resetar Metas
            </button>
          </div>

          {/* Full Reset */}
          <div className={`p-6 ${isDarkMode ? 'bg-rose-900/10' : 'bg-rose-50/50'}`}>
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-rose-100 rounded-lg text-rose-600 dark:bg-rose-900/30 dark:text-rose-400">
                   <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-rose-600 dark:text-rose-400">Zona de Perigo: Reset Geral</h4>
                  <p className={`text-sm mt-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    Esta ação apagará <strong>todos</strong> os dados (transações, metas, preferências) e retornará o aplicativo ao estado original de fábrica.
                  </p>
                </div>
              </div>
              <button 
                onClick={onResetApp}
                title="Apagar tudo e reiniciar"
                className="flex items-center justify-center gap-2 px-6 py-3 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition-colors font-bold shadow-lg shadow-rose-500/30"
              >
                Resetar Tudo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsView;