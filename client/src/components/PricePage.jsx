import { React, useState } from 'react';
import { Tag, Plus, Clock, Trash2, Edit, Check } from 'lucide-react';

function PricePage({
  services,
  setIsNewServicePopupOpen,
  handleDeleteService,
  handleUpdateService = { handleUpdateService },
}) {
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const startEditing = (service) => {
    setEditingId(service._id);
    setEditPrice(service.price);
  };
  return (
    <div className="bg-white dark:bg-slate-900 dark:border-slate-800 p-5 rounded-2xl border border-slate-100 shadow-xs space-y-4 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="flex items-center gap-1.5 justify-center text-lg dark:text-slate-100 font-black text-slate-800">
          <Tag size={20} className="text-pink-600" /> Поточний прайс
        </h2>
        <button
          type="button"
          onClick={() => setIsNewServicePopupOpen(true)}
          className="bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold px-3 py-2 rounded-xl cursor-pointer transition-all shadow-xs shadow-pink-100 dark:shadow-none flex items-center gap-1.5 justify-center"
        >
          <Plus size={16} className="text-white" /> Нова послуга
        </button>
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {services.length === 0 ? (
          <p className="text-slate-400 text-center py-4 text-sm">
            Прайс порожній...
          </p>
        ) : (
          services.map((s) => (
            <div key={s._id} className="flex justify-between items-center py-3">
              <div>
                <p className="font-bold text-slate-800 text-sm dark:text-slate-100">
                  {s.name}
                </p>
                <span className=" w-fit flex items-center  self-start gap-1 text-[10px] text-slate-400 font-bold bg-slate-100 dark:bg-slate-800 dark:text-slate-400 px-1.5 py-0.5 rounded-md">
                  <Clock size={12} /> {s.duration || 60} хв
                </span>
              </div>
              <div className="flex items-center gap-3">
                {editingId === s._id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      className="w-16 px-2 py-0.5 text-xs rounded-lg text-right font-bold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 focus:ring-2 focus:ring-pink-500"
                    />
                    <button
                      type="button"
                      className=" p-1.5 cursor-pointer transition-colors"
                      onClick={() => {
                        handleUpdateService(s._id, {
                          price: Number(editPrice),
                        });
                        setEditingId(null);
                      }}
                    >
                      <Check
                        size={15}
                        className="text-pink-600 cursor-pointer"
                      />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-pink-600 text-sm">
                      {s.price} ₴
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(s._id);
                        setEditPrice(s.price);
                      }}
                      className="text-slate-300  text-xs p-1  cursor-pointer transition-colors"
                    >
                      <Edit size={15} />
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => handleDeleteService(s._id)}
                  className="text-slate-300  text-xs p-1  cursor-pointer transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default PricePage;
