import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Tooltip
} from 'recharts';
import { ArrowUpCircle, ArrowDownCircle, DollarSign, AlertCircle } from 'lucide-react';
import { Transaction, TransactionType, DashboardMetrics } from '../types';

interface DashboardProps {
  transactions: Transaction[];
  metrics: DashboardMetrics;
}

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#6366f1'];

const Dashboard: React.FC<DashboardProps> = ({ transactions, metrics }) => {
  
  // Calculate category data for Pie Chart
  const categoryData = useMemo(() => {
    const expenses = transactions.filter(t => t.type === TransactionType.EXPENSE);
    const grouped = expenses.reduce((acc, curr) => {
      acc[curr.category] = (acc[curr.category] || 0) + curr.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.keys(grouped).map(key => ({
      name: key,
      value: grouped[key]
    })).sort((a, b) => b.value - a.value);
  }, [transactions]);

  // Calculate monthly data for Bar Chart (Last 6 months simulated or just current month days)
  // For this demo, let's show last 7 days activity
  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });

    return last7Days.map(date => {
      const dayTransactions = transactions.filter(t => t.date === date);
      const income = dayTransactions
        .filter(t => t.type === TransactionType.INCOME)
        .reduce((sum, t) => sum + t.amount, 0);
      const expense = dayTransactions
        .filter(t => t.type === TransactionType.EXPENSE)
        .reduce((sum, t) => sum + t.amount, 0);
      
      return {
        name: new Date(date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
        Receita: income,
        Despesa: expense
      };
    });
  }, [transactions]);

  const upcomingBills = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return transactions
      .filter(t => t.type === TransactionType.EXPENSE && !t.paid && t.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 3);
  }, [transactions]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Visão Geral</h2>
        <p className="text-slate-500">Resumo financeiro deste mês</p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Saldo Total</p>
            <h3 className="text-2xl font-bold text-slate-800 mt-1">
              {metrics.balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </h3>
          </div>
          <div className="p-3 bg-primary-50 rounded-full">
            <DollarSign className="w-6 h-6 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Receitas</p>
            <h3 className="text-2xl font-bold text-emerald-600 mt-1">
              {metrics.totalIncome.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </h3>
          </div>
          <div className="p-3 bg-emerald-50 rounded-full">
            <ArrowUpCircle className="w-6 h-6 text-emerald-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Despesas</p>
            <h3 className="text-2xl font-bold text-rose-600 mt-1">
              {metrics.totalExpense.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </h3>
          </div>
          <div className="p-3 bg-rose-50 rounded-full">
            <ArrowDownCircle className="w-6 h-6 text-rose-600" />
          </div>
        </div>
      </div>

      {/* Main Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 lg:col-span-2">
          <h3 className="font-semibold text-slate-800 mb-6">Fluxo de Caixa (Últimos 7 dias)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{fill: '#f8fafc'}}
                />
                <Bar dataKey="Receita" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="Despesa" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories Pie Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="font-semibold text-slate-800 mb-6">Gastos por Categoria</h3>
          <div className="h-64 relative">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400 text-sm">
                Sem dados de despesas
              </div>
            )}
            {/* Custom Legend */}
            <div className="absolute bottom-0 left-0 w-full flex justify-center gap-2 flex-wrap">
               {/* Simplified legend for visuals */}
            </div>
          </div>
        </div>
      </div>

      {/* Alerts Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="font-semibold text-slate-800 mb-4 flex items-center">
          <AlertCircle className="w-5 h-5 text-amber-500 mr-2" />
          Contas a Pagar (Próximos dias)
        </h3>
        {upcomingBills.length > 0 ? (
          <div className="space-y-3">
            {upcomingBills.map(bill => (
              <div key={bill.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div className="flex items-center">
                  <div className="w-2 h-2 rounded-full bg-amber-500 mr-3"></div>
                  <div>
                    <p className="font-medium text-slate-800">{bill.description}</p>
                    <p className="text-xs text-slate-500">Vence em: {new Date(bill.date).toLocaleDateString('pt-BR')}</p>
                  </div>
                </div>
                <span className="font-bold text-slate-700">
                  {bill.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-500 text-sm">Nenhuma conta pendente para os próximos dias. Bom trabalho!</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;