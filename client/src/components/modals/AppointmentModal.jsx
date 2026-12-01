import React from 'react';
import { Pencil, CalendarPlus, X, Phone } from 'lucide-react';

const AppointmentModal = ({
  isOpen,
  onClose,
  editingAppointmentId,
  appointmentTime,
  clientName,
  setClientName,
  clientPhone,
  setClientPhone,
  setEditingAppointmentId,
  setSelectedService,
  appointmentDate,
  selectedDate,
  setAppointmentDate,
  setSelectedDate,
  handleAddAppointment,
  clients,
  daysOff,
  daySchedule,
  services,
  selectedService,
  handleServiceChange,
  appointmentPrice,
  setAppointmentPrice,
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-900 dark:border dark:border-slate-800 w-full max-w-sm rounded-2xl p-5 shadow-xl space-y-4 relative overflow-visible">
        <div className="flex justify-between items-center">
          <h2 className="text-md font-extrabold text-slate-800 dark:text-slate-100 flex  items-center gap-1.5">
            {editingAppointmentId ? (
              // Якщо ми редагуємо — просто пишемо чистий текст
              <span className="flex items-center gap-1.5">
                <Pencil size={16} /> Редагування запису
              </span>
            ) : (
              // Якщо створюємо новий — виводимо час, але страхуємося через "|| ''" на випадок порожнечі
              <span className="flex items-center gap-1.5">
                <CalendarPlus size={16} /> Запис на {appointmentTime || '09:00'}
              </span>
            )}
          </h2>
          <button
            type="button"
            onClick={() => {
              onClose();
              setClientName('');
              setClientPhone('');
              setEditingAppointmentId(null);
              setSelectedService(null);
            }}
            className="text-slate-400 hover:text-slate-600 font-bold cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleAddAppointment} className="space-y-3">
          {/* ПОЛЕ ІМЕНІ З ПІДКАЗКАМИ */}
          <div className="relative">
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
              Ім'я клієнта
            </label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              required
              placeholder="Введіть ім'я"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-pink-500 focus:bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:focus:bg-slate-800"
            />

            {/* ПІДКАЗКИ ПРИ ПОШУКУ ПО ІМЕНІ */}
            {clientName.length > 0 &&
              clients.filter((c) =>
                c.name.toLowerCase().includes(clientName.toLowerCase()),
              ).length > 0 &&
              !clients.some((c) => c.name === clientName) && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-100 rounded-xl shadow-lg z-50 max-h-[110px] overflow-y-auto divide-y divide-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:divide-slate-700">
                  {clients
                    .filter((c) =>
                      c.name.toLowerCase().includes(clientName.toLowerCase()),
                    )
                    .map((c) => (
                      <div
                        key={c._id}
                        onClick={() => {
                          setClientName(c.name);
                          setClientPhone(c.phone); // Підставляємо телефон
                        }}
                        className="px-3 py-2 text-xs hover:bg-pink-50/50 cursor-pointer flex justify-between items-center"
                      >
                        <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                          {c.name}
                        </span>
                        <span className="text-slate-400 flex items-center gap-1">
                          <Phone size={11} /> {c.phone}
                        </span>
                      </div>
                    ))}
                </div>
              )}
          </div>

          {/* ПОЛЕ ТЕЛЕФОНУ З ПІДКАЗКАМИ */}
          <div className="relative">
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
              Телефон
            </label>
            <input
              type="tel"
              value={clientPhone}
              onChange={(e) =>
                setClientPhone(e.target.value.replace(/\D/g, ''))
              }
              required
              maxLength="10"
              placeholder="380..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-pink-500 focus:bg-white font-medium dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:focus:bg-slate-800"
            />

            {/* ПІДКАЗКИ ПРИ ПОШУКУ ПО НОМЕРУ */}
            {clientPhone.length > 0 &&
              clients.filter((c) => c.phone.includes(clientPhone)).length > 0 &&
              !clients.some((c) => c.phone === clientPhone) && (
                <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-100 rounded-xl shadow-lg z-50 max-h-[110px] overflow-y-auto divide-y divide-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:divide-slate-700 ">
                  {clients
                    .filter((c) => c.phone.includes(clientPhone))
                    .map((c) => (
                      <div
                        key={c._id}
                        onClick={() => {
                          setClientName(c.name); // Автоматично підставляємо імʼя!
                          setClientPhone(c.phone);
                        }}
                        className="px-3 py-2 text-xs hover:bg-pink-50/50 cursor-pointer flex justify-between items-center"
                      >
                        <span className="font-bold text-slate-700 dark:text-slate-200">
                          {c.name}
                        </span>
                        <span className="text-slate-400 dark:text-slate-200 flex items-center gap-1">
                          <Phone size={11} /> +{c.phone}
                        </span>
                      </div>
                    ))}
                </div>
              )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                Дата візиту
              </label>
              <input
                type="date"
                value={appointmentDate || selectedDate} // Використовує поточну обрану датуcalend
                onChange={(e) => {
                  const newDate = e.target.value;
                  setAppointmentDate(newDate);
                  setSelectedDate(newDate);
                }}
                required
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-hidden focus:border-pink-500 focus:bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:focus:bg-slate-800 dark:[color-scheme:dark]"
              />
              {daysOff.includes(appointmentDate || selectedDate) && (
                <p className="text-[10px] font-bold text-red-500 mt-1">
                  Цей день позначено як вихідний
                </p>
              )}
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                Час візиту
              </label>
              <select
                value={appointmentTime || '09:00'}
                onChange={(e) => setAppointmentTime(e.target.value)}
                required
                className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-hidden focus:border-pink-500 focus:bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:focus:bg-slate-800"
              >
                {/* Генеруємо список робочих годин від 09:00 до 21:00 з кроком 30 хвилин для вибору */}
                {Array.from({ length: 25 }).map((_, i) => {
                  const h = Math.floor(i / 2) + 9;
                  const m = i % 2 === 0 ? '00' : '30';
                  const tStr = `${h.toString().padStart(2, '0')}:${m}`;
                  const matchingSlot = daySchedule.find(
                    (slot) => slot.time === tStr,
                  );
                  const isTimeBusy =
                    matchingSlot &&
                    matchingSlot.isBusy &&
                    matchingSlot.id !== editingAppointmentId;
                  return (
                    <option
                      key={tStr}
                      value={tStr}
                      disabled={isTimeBusy}
                      className={
                        isTimeBusy
                          ? 'text-slate-400 dark:text-slate-500 italic bg-white dark:bg-slate-800'
                          : 'text-slate-800 dark:text-slate-100 font-bold bg-white dark:bg-slate-800'
                      }
                    >
                      {tStr} {isTimeBusy ? '(Зайнято)' : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
              Оберіть послугу
            </label>
            <select
              value={selectedService || ''}
              onChange={(e) => handleServiceChange(e.target.value)}
              required
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-pink-500 focus:bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:focus:bg-slate-800"
            >
              <option value="" disabled>
                Оберіть послугу
              </option>
              {services.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.price} ₴)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
              Вартість візиту
            </label>
            <input
              type="number"
              value={appointmentPrice}
              onChange={(e) => setAppointmentPrice(e.target.value)}
              required
              placeholder="Введіть вартість"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-pink-600 focus:outline-hidden focus:border-pink-500 focus:bg-white dark:bg-slate-800 dark:border-slate-700 dark:text-slate-100 dark:focus:bg-slate-800"
            />
          </div>
          <button
            disabled={daysOff.includes(appointmentDate || selectedDate)}
            type="submit"
            className="w-full bg-pink-600 hover:bg-pink-700 text-white text-sm font-bold py-2.5 rounded-xl cursor-pointer shadow-xs shadow-pink-100 dark:shadow-none disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Зберегти запис
          </button>
        </form>
      </div>
    </div>
  );
};

export default AppointmentModal;
