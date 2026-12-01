import React from 'react';
import { Pencil, X, CalendarCheck, Coffee, Clock, MessageCircle, Trash2 } from 'lucide-react';

const DayScheduleModal = ({
  isOpen,
  onClose,
  selectedDate,
  handleToggleDayOff,
  daysOff,
  handleFreeSlotClick,
  handleEditAppointment,
  daySchedule,
  setEditingAppointmentId,
  handleSendReminder,
  handleDeletedAppointment,
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-900 dark:border-slate-800 w-full max-w-sm rounded-2xl border border-slate-100 p-5 shadow-xl max-h-[85vh] flex flex-col">
        {/* Шапка попапу */}
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-2">
            <h3 className="font-black text-slate-800 dark:text-slate-100 text-sm uppercase tracking-wider">
              Розклад:{' '}
              {new Date(selectedDate).toLocaleDateString('uk-UA', {
                day: 'numeric',
                month: 'short',
              })}
            </h3>
            <button
              type="button"
              onClick={() => handleToggleDayOff(selectedDate)}
              className={`text-[10px] font-bold px-2 py-1 rounded-lg border cursor-pointer transition-colors ${
                daysOff.includes(selectedDate)
                  ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800/50'
                  : 'bg-slate-100 text-slate-500 border-slate-200 hover:text-red-500 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
              }`}
            >
              {daysOff.includes(selectedDate) ? (
                <span className="flex items-center gap-2 bg-emerald-50 text-emerald-600 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/50">
                  <CalendarCheck size={12} /> Зробити робочим
                </span>
              ) : (
                <span className="flex items-center gap-2 bg-red-50 text-red-600 border-red-200 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800/50">
                  <Coffee size={12} /> Зробити вихідним
                </span>
              )}
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              setEditingAppointmentId(null);
            }}
            className="text-slate-400 hover:text-slate-600 font-bold text-lg cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Цілодобова погодинна сітка годин */}
        <div className="space-y-1 overflow-y-auto flex-1 pr-1 bg-slate-50/50 p-2 rounded-xl border border-slate-100 dark:bg-slate-950/50 dark:border-slate-800">
          {daySchedule.map((slot, index) => {
            // ХИТРИЙ ФІЛЬТР: якщо цей слот зайнятий, і він є ДРУГИМ чи ТРЕТІМ годиною того самого візиту — пропускаємо його (ховаємо)
            if (slot.isBusy && slot.id) {
              const firstSlotIndex = daySchedule.findIndex(
                (t) => t.id === slot.id,
              );
              if (index !== firstSlotIndex) return null; // Ховаємо дублікат рядка
            }

            // Якщо слот вільний або це перша година візиту — рендеримо його
            if (!slot.isBusy) {
              const isDayOff = daysOff.includes(selectedDate);
              return (
                <div
                  key={slot.time}
                  onClick={() => !isDayOff && handleFreeSlotClick(slot.time)}
                  className={`flex justify-between items-center px-3 py-2 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-400 rounded-xl text-xs font-medium transition-all ${
                    isDayOff
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:border-pink-300 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="font-bold px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                      {slot.time}
                    </span>
                    <span className="italic text-[11px] text-slate-300 dark:text-slate-500">
                      {isDayOff
                        ? 'Вихідний день (запис закрито)'
                        : 'Вільна година (записати)'}
                    </span>
                  </div>
                </div>
              );
            }

            // Вираховуємо час завершення процедури для об'єднаної картки
            const clientSlots = daySchedule.filter((t) => t.id === slot.id);
            const lastSlotTime = clientSlots[clientSlots.length - 1].time;
            const [h, m] = lastSlotTime.split(':').map(Number);
            let endH = h;
            let endM = m + 30;
            if (endM >= 60) {
              endH += 1;
              endM = 0;
            }
            const endTime = `${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;
            return (
              <div
                key={slot.id}
                className="bg-pink-100/70 border border-pink-200/40 text-pink-900 rounded-xl p-3 flex justify-between items-center shadow-2xs relative overflow-hidden dark:bg-pink-950/40 dark:border-pink-800/40"
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-pink-500"></div>
                <div className="pl-1.5 space-y-1">
                  <span className="flex gap-2 items-center justify-center w-fit bg-pink-200 text-pink-700 dark:bg-pink-900/60 dark:text-pink-300 font-extrabold text-[9px] px-1.5 py-0.5 rounded-md tracking-wider">
                    <Clock size={11} /> {slot.time} - {endTime}
                  </span>
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-100 text-sm block leading-tight">
                      {slot.clientName}
                    </span>
                    <span className="text-[10px] text-pink-600 font-bold">
                      {slot.serviceName}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSendReminder(slot)}
                  title="Нагадати в месенджер"
                  className="text-slate-400 hover:text-blue-500 text-sm p-1 cursor-pointer transition-colors"
                >
                  <MessageCircle size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => handleEditAppointment(slot)}
                  className="text-slate-400 hover:text-amber-500 text-sm p-1 cursor-pointer transition-colors"
                  title="Редагувати запис"
                >
                  <Pencil size={15} />
                </button>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-700 dark:bg-slate-900 dark:text-slate-200 bg-white/80 px-2 py-0.5 rounded-md text-[11px]">
                    {slot.price} ₴
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeletedAppointment(slot.id)}
                    className="text-slate-400 hover:text-red-500 cursor-pointer p-1"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DayScheduleModal;
