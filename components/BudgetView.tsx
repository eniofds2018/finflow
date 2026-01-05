import React, { useState, useMemo } from 'react';
import { Save, AlertTriangle, CheckCircle, TrendingUp } from 'lucide-react';
import { Transaction, TransactionType, Category, Budget } from '../types';

interface BudgetViewProps {
  transactions: Transaction[];
  budgets: Budget[];
  onSaveBudget: (budget: Budget) => void;
  isDarkMode: boolean;
}

const BudgetView: React.FC<BudgetViewProps> = ({ transactions, budgets, onSaveBudget, isDarkMode }) => {
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [tempLimit, setTempLimit] = useState<string>('');

  // Calculate spending per category for the current month
  const categorySpending = useMemo(() => {
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    return transactions
      .filter(t => t.type === TransactionType.EXPENSE && t.date.startsWith(currentMonth))
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);
  }, [transactions]);

  const handleEditClick = (category: Category, currentLimit: number) => {
    setEditingCategory(category);
    setTempLimit(currentLimit.toString());
  };

  const handleSaveClick = (category: Category) => {
    onSaveBudget({
      category,
      limit: parseFloat(tempLimit) || 0
    });
    setEditingCategory(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Metas e Orçamentos</h2>
        <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Defina limites de gastos mensais por categoria.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.values(Category).map((category) => {
          const budget = budgets.find(b => b.category === category);
          const limit = budget ? budget.limit : 0;
          const spent = categorySpending[category] || 0;
          const percentage = limit > 0 ? (spent / limit) * 100 : 0;
          
          let progressColor = 'bg-emerald-500';
          let textColor = 'text-emerald-600';
          if (percentage >= 100) {
            progressColor = 'bg-rose-500';
            textColor = 'text-rose-600';
          } else if (percentage >= 75) {
            progressColor = 'bg-amber-500';
            textColor = 'text-amber-600';
          }

          const isEditing = editingCategory === category;

          return (
            <div 
              key={category} 
              className={`
                rounded-2xl p-6 shadow-sm border transition-all
                ${isDarkMode 
                  ? 'bg-slate-800 border-slate-700' 
                  : 'bg-white border-slate-100 hover:shadow-md'}
              `}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className={`font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>{category}</h3>
                  <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    Gasto atual: {spent.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </p>
                </div>
                {percentage >= 100 && limit > 0 && (
                   <AlertTriangle className="w-5 h-5 text-rose-500 animate-pulse" title="Limite excedido!" />
                )}
                {percentage < 100 && limit > 0 && (
                   <CheckCircle className="w-5 h-5 text-emerald-500" title="Dentro da meta" />
                )}
                 {limit === 0 && (
                   <TrendingUp className="w-5 h-5 text-slate-300" title="Sem meta definida" />
                )}
              </div>

              {/* Progress Bar */}
              <div className={`w-full h-3 rounded-full mb-4 ${isDarkMode ? 'bg-slate-700' : 'bg-slate-100'}`}>
                <div 
                  className={`h-3 rounded-full transition-all duration-500 ${limit > 0 ? progressColor : 'bg-slate-300'}`}
                  style={{ width: `${Math.min(percentage, 100)}%` }}
                ></div>
              </div>

              {/* Edit/View Limit Section */}
              <div className="flex items-center justify-between mt-2">
                {isEditing ? (
                  <div className="flex items-center gap-2 w-full">
                    <span className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>R$</span>
                    <input 
                      type="number" 
                      value={tempLimit}
                      onChange={(e) => setTempLimit(e.target.value)}
                      className={`
                        w-full px-2 py-1 text-sm border rounded outline-none
                        ${isDarkMode 
                          ? 'bg-slate-700 border-slate-600 text-white focus:border-primary-500' 
                          : 'bg-white border-slate-200 text-slate-800 focus:border-primary-500'}
                      `}
                      autoFocus
                    />
                    <button 
                      onClick={() => handleSaveClick(category)}
                      className="p-1.5 bg-primary-600 text-white rounded hover:bg-primary-700 transition-colors"
                    >
                      <Save className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div 
                    onClick={() => handleEditClick(category, limit)}
                    className="flex items-center justify-between w-full cursor-pointer group"
                  >
                    <span className={`text-sm font-medium ${limit > 0 ? textColor : 'text-slate-400'}`}>
                      {limit > 0 
                        ? `Meta: ${limit.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}` 
                        : 'Definir Meta'}
                    </span>
                    <span className={`text-xs underline opacity-0 group-hover:opacity-100 transition-opacity ${isDarkMode ? 'text-primary-400' : 'text-primary-600'}`}>
                      Editar
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BudgetView;