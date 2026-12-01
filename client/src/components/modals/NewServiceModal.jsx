import React from 'react';
import { Sparkles, X } from 'lucide-react';

const NewServiceModal = ({
  isOpen,
  onClose,
  handleAddService,
  setName,
  name,
  setPrice,
  price,
  setDuration,
  duration,
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-900 dark:border dark:border-slate-800 w-full max-w-sm rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-md font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <Sparkles size={16} className="text-pink-600" /> Додати послугу в
            прайс
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 font-bold cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleAddService} className="space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Назва послуги"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-pink-500 focus:bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:focus:bg-slate-800"
          />
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            placeholder="Ціна (₴)"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-pink-500 focus:bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:focus:bg-slate-800"
          />

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
              Тривалість процедури
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-pink-500 focus:bg-white bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:focus:bg-slate-800"
            >
              <option
                className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                value="30"
              >
                30 хвилин
              </option>
              <option
                className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                value="60"
              >
                1 година
              </option>
              <option
                className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                value="90"
              >
                1.5 години
              </option>
              <option
                className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                value="120"
              >
                2 години
              </option>
              <option
                className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                value="150"
              >
                2.5 години
              </option>
              <option
                className="bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                value="180"
              >
                3 години
              </option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-pink-600 hover:bg-pink-700 text-white text-sm font-bold py-2.5 rounded-xl cursor-pointer transition-all"
          >
            Зберегти в прайс
          </button>
        </form>
      </div>
    </div>
  );
};

export default NewServiceModal;
