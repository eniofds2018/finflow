import React from 'react';
import { Transaction, TransactionType } from '../types';

interface CalendarViewProps {
  transactions: Transaction[];
}

const CalendarView: React.FC<CalendarViewProps> = ({ transactions }) => {
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).getDay(); // 0 is Sunday
  
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  const getDayTransactions = (day: number) => {
    const dateStr = new Date(today.getFullYear(), today.getMonth(), day).toISOString().split('T')[0];
    return transactions.filter(t => t.date === dateStr);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Agenda Financeira</h2>
        <p className="text-slate-500">
          {today.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 overflow-x-auto">
        <div className="min-w-[700px]">
          <div className="grid grid-cols-7 mb-4">
            {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
              <div key={d} className="text-center text-sm font-semibold text-slate-400 uppercase tracking-wider">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-4">
            {blanks.map(i => <div key={`blank-${i}`} className="h-28" />)}
            
            {days.map(day => {
              const dayTrans = getDayTransactions(day);
              const totalIncome = dayTrans
                .filter(t => t.type === TransactionType.INCOME)
                .reduce((acc, t) => acc + t.amount, 0);
              const totalExpense = dayTrans
                .filter(t => t.type === TransactionType.EXPENSE)
                .reduce((acc, t) => acc + t.amount, 0);

              return (
                <div key={day} className="h-32 border border-slate-100 rounded-xl p-2 flex flex-col hover:border-primary-200 transition-colors bg-slate-50/50">
                  <span className="text-sm font-bold text-slate-700 mb-2">{day}</span>
                  <div className="flex-1 space-y-1 overflow-y-auto custom-scrollbar">
                    {dayTrans.slice(0, 3).map(t => (
                      <div key={t.id} className="text-xs truncate px-1.5 py-0.5 rounded-md flex items-center gap-1"
                        style={{ 
                          backgroundColor: t.type === TransactionType.INCOME ? '#d1fae5' : '#fee2e2',
                          color: t.type === TransactionType.INCOME ? '#065f46' : '#991b1b'
                        }}
                      >
                         <div className={`w-1.5 h-1.5 rounded-full ${t.type === TransactionType.INCOME ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                         {t.description}
                      </div>
                    ))}
                    {dayTrans.length > 3 && (
                      <div className="text-[10px] text-slate-400 text-center">+ {dayTrans.length - 3} mais</div>
                    )}
                  </div>
                  
                  {/* Totals Indicators */}
                  {(totalIncome > 0 || totalExpense > 0) && (
                    <div className="mt-1 flex gap-1 justify-end">
                       {totalIncome > 0 && <div className="w-2 h-2 rounded-full bg-emerald-500" title={`Receita: ${totalIncome}`}></div>}
                       {totalExpense > 0 && <div className="w-2 h-2 rounded-full bg-rose-500" title={`Despesa: ${totalExpense}`}></div>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;