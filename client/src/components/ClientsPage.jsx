import React, { useEffect } from 'react';
import {
  Users,
  Phone,
  Clock,
  Trash2,
  ChevronUp,
  ChevronDown,
  FileText,
} from 'lucide-react';

function ClientsPage({
  clients,
  expandedClientId,
  setExpandedClientId,
  handleUpdateClientNotes,
  handleDeleteClient,
  loadClientsData,
}) {
  useEffect(() => {
    if (loadClientsData) loadClientsData();
  }, []);
  return (
    <div className="space-y-3 animate-fade-in">
      <h2 className=" flex items-center gap-2 text-lg font-black text-slate-800 dark:text-slate-100 px-1">
        <Users size={20} className="text-pink-600" /> Картки клієнток (
        {clients.length})
      </h2>

      {clients.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl text-center text-slate-400 text-sm border border-slate-100 dark:border-slate-800">
          Список порожній. Клієнти з'являться автоматично при записі візитів!
        </div>
      ) : (
        clients.map((client) => {
          const isExpanded = expandedClientId === client._id;
          return (
            <div
              key={client._id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-2xs overflow-hidden transition-all"
            >
              {/* Заголовок */}
              <div
                onClick={() =>
                  setExpandedClientId(isExpanded ? null : client._id)
                }
                className="p-4 flex justify-between items-center cursor-pointer hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div>
                  <h3 className="font-black text-slate-800 dark:text-slate-100 text-base leading-tight">
                    {client.name}
                  </h3>
                  <span className="flex items-center gap-1.5 items-center text-xs text-slate-400 font-medium">
                    <Phone size={12} className="text-pink-600" /> {client.phone}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className=" flex gap-1 justify-between items-center bg-pink-50 text-pink-600 font-bold text-[10px] px-2 py-0.5 rounded-lg border border-pink-100/30 dark:bg-pink-950/50 dark:border-pink-800/30">
                    <Clock size={11} /> {client.totalVisits} візитів
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteClient(client._id);
                    }}
                    className="text-slate-300 hover:text-red-500 text-xs p-1 cursor-pointer transition-colors"
                  >
                    <Trash2 size={15} />
                  </button>
                  <span className="text-slate-300 text-xs">
                    {isExpanded ? (
                      <ChevronUp size={16} />
                    ) : (
                      <ChevronDown size={16} />
                    )}
                  </span>
                </div>
              </div>

              {/* Розгорнуті деталі */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-2 border-t border-slate-50 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/40 space-y-4">
                  <div className="flex justify-between items-center text-xs font-semibold text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-100 dark:border-slate-800 ">
                    <span>Загальний чек клієнтки:</span>
                    <span className="font-black text-pink-600 text-sm">
                      {client.totalSpent} ₴
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <Clock size={11} /> Історія візитів (
                      {client.appointments?.length || 0})
                    </label>
                    {client.appointments?.length === 0 ? (
                      <p className="text-slate-300 text-xs italic pl-1">
                        Історія порожня...
                      </p>
                    ) : (
                      <div className="space-y-1 max-h-[120px] overflow-y-auto pr-1">
                        {client.appointments.map((app) => (
                          <div
                            key={app._id}
                            className="flex justify-between items-center p-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 text-xs"
                          >
                            <div>
                              <span className="font-bold text-slate-700  dark:text-slate-400  block">
                                {app.serviceName}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {new Date(app.date).toLocaleDateString(
                                  'uk-UA',
                                  {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                  },
                                )}
                              </span>
                            </div>
                            <span className="font-extrabold text-pink-600   px-2 py-0.5 rounded-md">
                              {app.finalPrice} ₴
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="flex items-center gap-1 text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">
                      <FileText size={12} /> Особисті бʼюті-нотатки
                    </label>
                    <textarea
                      value={client.notes}
                      onChange={(e) =>
                        handleUpdateClientNotes(client._id, e.target.value)
                      }
                      placeholder="Кава з молоком..."
                      rows={3}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-700 dark:text-slate-200 focus:outline-hidden focus:border-pink-500"
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

export default ClientsPage;
