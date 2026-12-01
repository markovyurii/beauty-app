import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  CheckCircle2,
  User,
  Sparkles,
  Phone,
} from 'lucide-react';
import { PublicApi } from '../services/publicApi';

const BookingPage = () => {
  // Довідники з бази
  const [masters, setMasters] = useState([]);
  const [services, setServices] = useState([]);
  const [slotsData, setSlotsData] = useState({ isDayOff: false, slots: [] });

  // Вибір клієнта
  const [selectedMaster, setSelectedMaster] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0],
  );
  const [selectedTime, setSelectedTime] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');

  // Стани інтерфейсу
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdClientId, setCreatedClientId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const [searchParams] = useSearchParams();
  const preselectedMasterId = searchParams.get('masterId');
  const preselectedServiceId = searchParams.get('serviceId');

  // 1. Завантажуємо майстрів при відкритті сторінки та обираємо з URL (якщо є)
  useEffect(() => {
    PublicApi.getMasters()
      .then((data) => {
        if (Array.isArray(data)) {
          setMasters(data);
          if (preselectedMasterId) {
            const found = data.find((m) => m._id === preselectedMasterId);
            if (found) setSelectedMaster(found);
          }
        }
      })
      .catch(() => setErrorMsg('Не вдалося завантажити список майстрів'));
  }, [preselectedMasterId]);

  // 2. Коли обрали майстра — завантажуємо його послуги та обираємо з URL (якщо є)
  useEffect(() => {
    if (!selectedMaster) return;
    setSelectedService(null);
    setSelectedTime('');
    PublicApi.getServices(selectedMaster._id)
      .then((data) => {
        if (Array.isArray(data)) {
          setServices(data);
          if (preselectedServiceId) {
            const foundService = data.find(
              (s) => s._id === preselectedServiceId,
            );
            if (foundService) setSelectedService(foundService);
          }
        }
      })
      .catch(() => setErrorMsg('Не вдалося завантажити прайс майстра'));
  }, [selectedMaster, preselectedServiceId]);

  // 3. Коли обрали майстра і дату — завантажуємо вільні слоти
  useEffect(() => {
    if (!selectedMaster || !selectedDate) return;
    setSelectedTime('');
    setLoadingSlots(true);
    PublicApi.getSlots(selectedMaster._id, selectedDate)
      .then((data) => setSlotsData(data))
      .catch(() => setErrorMsg('Помилка перевірки вільного часу'))
      .finally(() => setLoadingSlots(false));
  }, [selectedMaster, selectedDate]);

  // 4. Відправка запису
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!selectedMaster || !selectedService || !selectedDate || !selectedTime) {
      setErrorMsg('Будь ласка, оберіть майстра, послугу, дату та час');
      return;
    }
    setSubmitting(true);
    try {
      const res = await PublicApi.bookAppointment({
        masterId: selectedMaster._id,
        serviceId: selectedService._id,
        date: selectedDate,
        time: selectedTime,
        clientName,
        clientPhone,
      });
      if (res?.appointment) {
        setCreatedClientId(res.clientId);
        setIsSuccess(true);
      } else {
        setErrorMsg(res?.message || 'Не вдалося створити запис');
      }
    } catch (err) {
      setErrorMsg('Помилка зʼєднання із сервером. Спробуйте ще раз.');
    } finally {
      setSubmitting(false);
    }
  };

  // Екран успішного запису
  if (isSuccess) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans">
        <div className="bg-white max-w-md w-full rounded-3xl border border-slate-100 p-8 shadow-xl text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto">
            <CheckCircle2 size={36} />
          </div>
          <h2 className="text-2xl font-black text-slate-900">
            Ви успішно записані!
          </h2>
          <p className="text-sm text-slate-500 leading-relaxed">
            Чекаємо на вас у <strong>Студії 23</strong> (м. Тернопіль).
          </p>
          <div className="bg-slate-50 rounded-2xl p-4 text-left text-xs space-y-2 border border-slate-100">
            <div className="flex justify-between">
              <span className="text-slate-400">Майстер:</span>
              <span className="font-bold text-slate-800">
                {selectedMaster?.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Послуга:</span>
              <span className="font-bold text-slate-800">
                {selectedService?.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Дата та час:</span>
              <span className="font-bold text-pink-600">
                {selectedDate} о {selectedTime}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Вартість:</span>
              <span className="font-extrabold text-slate-900">
                {selectedService?.price} ₴
              </span>
            </div>
          </div>
          {createdClientId && (
            <a
              href={`https://t.me/studio23_ternopil_bot?start=client_${createdClientId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-sm transition-colors"
            >
              🔔 Отримувати сповіщення в Telegram
            </a>
          )}
          <Link
            to="/site"
            className="block w-full py-3 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-bold text-sm transition-colors"
          >
            Повернутися на головну
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-16">
      {/* Шапка */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link
            to="/site"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-pink-600 transition-colors"
          >
            <ArrowLeft size={16} /> На сайт студії
          </Link>
          <span className="text-sm font-black text-pink-600">
            Студія 23 • Онлайн-запис
          </span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-8 space-y-6">
        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-xs font-bold">
            {errorMsg}
          </div>
        )}

        {/* КРОК 1: ВИБІР МАЙСТРА */}
        <section className="bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs space-y-3">
          <h2 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 text-xs flex items-center justify-center font-black">
              1
            </span>
            Оберіть майстра
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {masters.map((m) => {
              const isSelected = selectedMaster?._id === m._id;
              return (
                <button
                  key={m._id}
                  type="button"
                  onClick={() => setSelectedMaster(m)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                    isSelected
                      ? 'border-pink-600 bg-pink-50/60 ring-2 ring-pink-100'
                      : 'border-slate-200 hover:border-pink-300'
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-pink-600 text-white font-black text-sm flex items-center justify-center shrink-0">
                    {m.name.charAt(0)}
                  </div>
                  <span className="font-bold text-xs text-slate-800 truncate">
                    {m.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* КРОК 2: ВИБІР ПОСЛУГИ */}
        {selectedMaster && (
          <section className="bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs space-y-3">
            <h2 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 text-xs flex items-center justify-center font-black">
                2
              </span>
              Оберіть процедуру
            </h2>
            {services.length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                У цього майстра ще не додано послуг у прайс.
              </p>
            ) : (
              <div className="space-y-2">
                {services.map((s) => {
                  const isSelected = selectedService?._id === s._id;
                  return (
                    <button
                      key={s._id}
                      type="button"
                      onClick={() => setSelectedService(s)}
                      className={`w-full p-3.5 rounded-xl border text-left transition-all cursor-pointer flex justify-between items-center ${
                        isSelected
                          ? 'border-pink-600 bg-pink-50/60 ring-2 ring-pink-100'
                          : 'border-slate-200 hover:border-pink-300'
                      }`}
                    >
                      <div>
                        <p className="font-bold text-xs sm:text-sm text-slate-800">
                          {s.name}
                        </p>
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                          <Clock size={11} /> {s.duration} хв
                        </span>
                      </div>
                      <span className="font-black text-pink-600 text-sm">
                        {s.price} ₴
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* КРОК 3: ДАТА ТА ЧАС */}
        {selectedService && (
          <section className="bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs space-y-4">
            <h2 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 text-xs flex items-center justify-center font-black">
                3
              </span>
              Оберіть дату та вільний час
            </h2>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                Дата візиту
              </label>
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full sm:w-auto px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden focus:border-pink-500"
              />
            </div>

            {loadingSlots ? (
              <p className="text-xs text-slate-400">
                Перевіряємо вільні віконця...
              </p>
            ) : slotsData.isDayOff ? (
              <p className="text-xs font-bold text-amber-600 bg-amber-50 p-3 rounded-xl">
                На жаль, у майстра вихідний у цей день. Оберіть іншу дату.
              </p>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {(slotsData?.slots || []).map((slot) => (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={slot.isBusy}
                    onClick={() => setSelectedTime(slot.time)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      slot.isBusy
                        ? 'bg-slate-100 text-slate-300 border-slate-100 cursor-not-allowed line-through'
                        : selectedTime === slot.time
                          ? 'bg-pink-600 text-white border-pink-600 shadow-xs cursor-pointer'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-pink-400 cursor-pointer'
                    }`}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {/* КРОК 4: КОНТАКТИ КЛІЄНТА */}
        {selectedTime && (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs space-y-4"
          >
            <h2 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 text-xs flex items-center justify-center font-black">
                4
              </span>
              Ваші контакти для підтвердження
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  Ваше імʼя
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Наприклад, Оксана"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-pink-500 focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">
                  Номер телефону
                </label>
                <input
                  type="tel"
                  required
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="098 000 00 00"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:border-pink-500 focus:bg-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-sm py-3.5 rounded-2xl shadow-lg shadow-pink-200 transition-all cursor-pointer disabled:opacity-50"
            >
              {submitting
                ? 'Записуємо...'
                : `Підтвердити запис на ${selectedTime}`}
            </button>
          </form>
        )}
      </main>
    </div>
  );
};

export default BookingPage;
