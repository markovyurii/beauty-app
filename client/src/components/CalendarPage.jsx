import React from 'react';
import { ChevronLeft, ChevronRight, Coffee, CalendarCheck } from 'lucide-react';

function CalendarPage({
  analytics,
  currentDate,
  changeMonth,
  getDaysInMonth,
  selectedDate,
  handleDayClick,
  monthStats,
  daysOff,
}) {
  return (
    <div className="space-y-4 animate-fade-in">
      {/* БЛОК ФІНАНСІВ */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-md shadow-slate-100/40 dark:shadow-none">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-pink-50/60 dark:bg-slate-800/70 p-3 rounded-xl border border-pink-100/50 dark:border-slate-700/50">
            <p className="text-[10px] font-bold text-slate-400 uppercase">
              День ({new Date(selectedDate).getDate()})
            </p>
            <div className="text-lg font-black text-pink-600 mt-0.5">
              {analytics.day?.total || 0} ₴
            </div>
          </div>
          <div className="bg-pink-50/60 dark:bg-slate-800/70 p-3 rounded-xl border border-pink-100/50 dark:border-slate-700/50">
            <p className="text-[10px] font-bold text-slate-400 uppercase">
              Весь місяць
            </p>
            <div className="text-lg font-black text-pink-600 mt-0.5">
              {analytics.month?.total || 0} ₴
            </div>
          </div>
        </div>
      </div>

      {/* СІТКА МІСЯЦЯ */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs">
        <div className="flex justify-between items-center mb-4">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            className="p-1 px-3 bg-slate-100 rounded-lg font-bold text-sm cursor-pointer hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ChevronLeft size={18} />
          </button>
          <h2 className="font-black text-slate-700 capitalize dark:text-slate-100">
            {currentDate.toLocaleString('uk-UA', {
              month: 'long',
              year: 'numeric',
            })}
          </h2>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            className="p-1 px-3 bg-slate-100 rounded-lg font-bold text-sm cursor-pointer hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-slate-400 mb-2">
          <div>Пн</div>
          <div>Вт</div>
          <div>Ср</div>
          <div>Чт</div>
          <div>Пт</div>
          <div>Сб</div>
          <div>Нд</div>
        </div>
        <div className="grid grid-cols-7 gap-x-1 gap-y-4">
          {getDaysInMonth().map((day, idx) => {
            if (!day) return <div key={`empty-${idx}`}></div>;
            const dayNum = day.getDate();
            const tzOffset = day.getTimezoneOffset() * 60000;
            const dateStr = new Date(day.getTime() - tzOffset)
              .toISOString()
              .split('T')[0];
            const isSelected = dateStr === selectedDate;
            const isDayOff = daysOff?.includes(dateStr);
            const count = monthStats[dayNum] || 0;

            return (
              <div
                key={dateStr}
                className="relative flex flex-col items-center"
              >
                <button
                  type="button"
                  onClick={() => handleDayClick(day)}
                  className={`w-10 h-10 text-sm font-bold rounded-xl transition-all cursor-pointer flex flex-col items-center justify-center ${
                    isSelected
                      ? 'bg-pink-600 text-white shadow-md shadow-pink-200 dark:shadow-none scale-105'
                      : isDayOff
                        ? 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/40'
                        : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className="leading-none">{dayNum}</span>
                  {isDayOff && (
                    <span
                      className={`w-1 h-1 rounded-full mt-1 ${
                        isSelected ? 'bg-white' : 'bg-red-500'
                      }`}
                    ></span>
                  )}
                </button>
                {count > 0 && (
                  <span
                    className={`absolute -bottom-2 text-[9px] font-black px-1.5 py-0.2 rounded-full border ${isSelected ? 'bg-white text-pink-600 border-pink-100' : 'bg-pink-500 text-white border-white dark:border-slate-900'}`}
                  >
                    {count}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default CalendarPage;
