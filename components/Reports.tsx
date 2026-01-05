import React from 'react';
import { Download, Share2, Printer, Search, Trash2, FileSpreadsheet, Pencil } from 'lucide-react';
import { Transaction, TransactionType } from '../types';

interface ReportsProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  isPro: boolean;
  isDarkMode: boolean;
}

const Reports: React.FC<ReportsProps> = ({ transactions, onDelete, onEdit, isPro, isDarkMode }) => {
  const [filter, setFilter] = React.useState('');

  const filteredTransactions = transactions.filter(t => 
    t.description.toLowerCase().includes(filter.toLowerCase()) ||
    t.category.toLowerCase().includes(filter.toLowerCase())
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    const text = `Meu Relatório Financeiro - FinFlow AI\n\nTotal de transações: ${transactions.length}\nGerado em: ${new Date().toLocaleDateString()}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Relatório Financeiro',
          text: text,
          url: window.location.href,
        });
      } catch (err) {
        console.log('Error sharing', err);
      }
    } else {
      alert('Compartilhamento não suportado neste navegador. Dados copiados para área de transferência.');
      navigator.clipboard.writeText(text);
    }
  };

  const handleExportCSV = () => {
    if (!isPro) {
      alert("Recurso disponível apenas na versão Pro!");
      return;
    }

    const headers = ['ID,Data,Descricao,Categoria,Tipo,Valor,Pago'];
    const rows = filteredTransactions.map(t => 
      `${t.id},${t.date},"${t.description}",${t.category},${t.type},${t.amount},${t.paid ? 'Sim' : 'Nao'}`
    );
    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `relatorio_financeiro_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Relatórios Detalhados</h2>
          <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Histórico completo de transações</p>
        </div>
        
        <div className="flex items-center gap-2 no-print flex-wrap">
          <button 
            onClick={handleShare}
            className={`
              p-2 rounded-lg transition-all border
              ${isDarkMode 
                ? 'text-slate-300 hover:bg-slate-700 border-transparent hover:border-slate-600' 
                : 'text-slate-600 hover:bg-white hover:shadow-sm border-transparent hover:border-slate-200'}
            `}
            title="Compartilhar"
          >
            <Share2 className="w-5 h-5" />
          </button>
          
          <button 
            onClick={handleExportCSV}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg transition-colors shadow-sm border
              ${!isPro ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'}
              ${isDarkMode 
                ? 'bg-slate-700 border-slate-600 text-emerald-400' 
                : 'bg-white border-slate-200 text-emerald-600 hover:bg-emerald-50'}
            `}
            title={!isPro ? "Disponível na versão Pro" : "Exportar CSV"}
          >
            <FileSpreadsheet className="w-4 h-4" />
            CSV (Pro)
          </button>

          <button 
            onClick={handlePrint}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg transition-colors shadow-sm border
              ${isDarkMode 
                ? 'bg-slate-700 border-slate-600 text-slate-200 hover:bg-slate-600' 
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}
            `}
          >
            <Printer className="w-4 h-4" />
            Imprimir / PDF
          </button>
        </div>
      </div>

      <div className={`
        rounded-2xl shadow-sm border overflow-hidden
        ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}
      `}>
        {/* Toolbar */}
        <div className={`
          p-4 border-b flex items-center justify-between
          ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50/50 border-slate-100'}
        `}>
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Buscar por descrição ou categoria..." 
                className={`
                  w-full pl-10 pr-4 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                  ${isDarkMode 
                    ? 'bg-slate-900 border-slate-600 text-white placeholder-slate-500' 
                    : 'bg-white border-slate-200 text-slate-900'}
                `}
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </div>
            <div className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              {filteredTransactions.length} registros
            </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className={`
              font-medium border-b
              ${isDarkMode ? 'bg-slate-900/50 text-slate-400 border-slate-700' : 'bg-slate-50 text-slate-500 border-slate-100'}
            `}>
              <tr>
                <th className="px-6 py-4">Data</th>
                <th className="px-6 py-4">Descrição</th>
                <th className="px-6 py-4">Categoria</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Valor</th>
                <th className="px-6 py-4 text-center no-print">Ações</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${isDarkMode ? 'divide-slate-700' : 'divide-slate-100'}`}>
              {filteredTransactions.map((t) => (
                <tr key={t.id} className={`transition-colors group ${isDarkMode ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50/50'}`}>
                  <td className={`px-6 py-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {new Date(t.date).toLocaleDateString('pt-BR')}
                  </td>
                  <td className={`px-6 py-4 font-medium ${isDarkMode ? 'text-slate-200' : 'text-slate-800'}`}>
                    {t.description}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`
                      px-2.5 py-1 rounded-full text-xs font-medium border
                      ${isDarkMode 
                        ? 'bg-slate-700 text-slate-300 border-slate-600' 
                        : 'bg-slate-100 text-slate-600 border-slate-200'}
                    `}>
                      {t.category}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                     {t.type === TransactionType.EXPENSE ? (
                       t.paid ? (
                         <span className="text-xs text-emerald-500 flex items-center gap-1 font-medium">Pago</span>
                       ) : (
                         <span className="text-xs text-amber-500 flex items-center gap-1 font-medium">Pendente</span>
                       )
                     ) : (
                       <span className="text-xs text-emerald-500 flex items-center gap-1 font-medium">Recebido</span>
                     )}
                  </td>
                  <td className={`px-6 py-4 text-right font-bold ${
                    t.type === TransactionType.INCOME ? 'text-emerald-500' : 'text-rose-500'
                  }`}>
                    {t.type === TransactionType.EXPENSE ? '-' : '+'}
                    {t.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </td>
                  <td className="px-6 py-4 text-center no-print">
                    <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => onEdit(t.id)}
                        className={`
                          p-1.5 rounded-lg transition-colors
                          ${isDarkMode 
                            ? 'text-slate-400 hover:text-primary-400 hover:bg-primary-900/20' 
                            : 'text-slate-400 hover:text-primary-600 hover:bg-primary-50'}
                        `}
                        title="Editar"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => onDelete(t.id)}
                        className={`
                          p-1.5 rounded-lg transition-colors
                          ${isDarkMode 
                            ? 'text-slate-500 hover:text-rose-400 hover:bg-rose-900/20' 
                            : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'}
                        `}
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className={`px-6 py-12 text-center ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                    Nenhuma transação encontrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;