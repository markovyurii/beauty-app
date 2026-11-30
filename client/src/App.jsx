import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import {
  Calendar,
  Users,
  Tag,
  LogOut,
  Moon,
  Sun,
  UserPen,
  X,
  Clock,
  MessageCircle,
  Pencil,
  Trash2,
  CalendarPlus,
  Phone,
  Sparkles,
  Coffee,
  CalendarCheck,
} from 'lucide-react';

import { API, authFetch } from './api';
import CalendarPage from './components/CalendarPage';
import ClientsPage from './components/ClientsPage';
import PricePage from './components/PricePage';
import AuthPage from './components/AuthPage';

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  }); // Стейт для відкриття/закриття меню профілю (вихід, налаштування)

  // Стейт для вихідного дня (для календаря)
  const [daysOff, setDaysOff] = useState([]);

  // Дані з бази
  const [services, setServices] = useState([]);
  const [analytics, setAnalytics] = useState({
    day: { total: 0 },
    month: { total: 0 },
  });
  const [appointmentDate, setAppointmentDate] = useState('');
  const [daySchedule, setDaySchedule] = useState([]);
  const [monthStats, setMonthStats] = useState({});
  const [clients, setClients] = useState([]);

  // Календарні стейти
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0],
  );

  // Стейт для розгортання картки конкретного клієнта (зберігаємо його ID)
  const [expandedClientId, setExpandedClientId] = useState(null);

  // Модальні вікна (Попапи)
  const [isDayPopupOpen, setIsDayPopupOpen] = useState(false);
  const [isNewServicePopupOpen, setIsNewServicePopupOpen] = useState(false);
  const [isAppointmentPopupOpen, setIsAppointmentPopupOpen] = useState(false);

  // Стейти для форми ДОДАВАННЯ ПОСЛУГ (Прайс)
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('60');

  // Стейти для форми ЗАПИСУ КЛІЄНТА
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [appointmentPrice, setAppointmentPrice] = useState('');
  const [editingAppointmentId, setEditingAppointmentId] = useState(null);

  // Функція перемикання теми
  const toggleTheme = () => {
    setIsDarkMode((prev) => {
      const nextTheme = !prev;
      localStorage.setItem('theme', nextTheme ? 'dark' : 'light');
      return nextTheme;
    });
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  // Завантаження денних даних
  const loadData = async (date) => {
    try {
      const [resAnalytics, resSchedule] = await Promise.all([
        authFetch(`${API.ANALYTICS}?date=${date}`),
        authFetch(`${API.CALENDAR}/day?date=${date}`),
      ]);

      setAnalytics(await resAnalytics.json());
      setDaySchedule(await resSchedule.json());
    } catch (error) {
      console.error('Помилка завантаження даних:', error);
    }
  };

  // Завантаження статистики місяця

  const loadMonthStats = async () => {
    try {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const res = await authFetch(
        `${API.CALENDAR}/month-stats?year=${year}&month=${month}`,
      );
      setMonthStats(await res.json());
    } catch (error) {
      console.error('Помилка завантаження статистики місяця:', error);
    }
  };
  // Завантаження списку клієнтів із бази

  const loadClientsData = async () => {
    try {
      const res = await authFetch(API.CLIENTS);

      if (!res.ok) {
        throw new Error(`Помилка завантаження клієнтів: ${res.status}`);
      }

      const data = await res.json();

      if (!Array.isArray(data)) {
        throw new Error('API клієнтів повернув не масив');
      }

      setClients(data);
    } catch (error) {
      console.error('Помилка завантаження клієнтів:', error);
    }
  };

  // Базові завантаження при старті
  useEffect(() => {
    if (!user) return;
    authFetch(API.SERVICES)
      .then((res) => res.json())
      .then((data) => setServices(data));
    loadClientsData();
    authFetch(`${API.CALENDAR}/day-off`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.daysOff)) {
          setDaysOff(data.daysOff);
        }
      });
  }, [user]);

  useEffect(() => {
    if (!user) return;
    loadData(selectedDate);
  }, [selectedDate, user]);

  useEffect(() => {
    if (!user) return;
    loadMonthStats();
  }, [currentDate, user]);

  // Функції календаря
  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const date = new Date(year, month, 1);
    const days = [];

    let startDay = date.getDay();
    if (startDay === 0) startDay = 7;
    for (let i = 1; i < startDay; i++) {
      days.push(null);
    }

    while (date.getMonth() === month) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  };

  const changeMonth = (offset) => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1),
    );
  };

  const handleDayClick = (day) => {
    if (!day) return;
    const tzOffset = day.getTimezoneOffset() * 60000;
    const localISODate = new Date(day.getTime() - tzOffset)
      .toISOString()
      .split('T')[0];
    setSelectedDate(localISODate);
    setIsDayPopupOpen(true);
  };

  const handleFreeSlotClick = (time) => {
    setEditingAppointmentId(null);
    setAppointmentTime(time); // Автоматично підставляємо обрану годину в форму
    loadClientsData();
    setAppointmentDate(selectedDate);
    setIsAppointmentPopupOpen(true); // Відкриваємо попап запису клієнта
  };
  const handleServiceChange = (serviceId) => {
    setSelectedService(serviceId);
    const foundService = services.find((s) => s._id === serviceId);
    if (foundService) setAppointmentPrice(foundService.price);
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    try {
      const responce = await authFetch(API.SERVICES, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          price: Number(price),
          duration: Number(duration),
        }),
      });
      if (responce.ok) {
        setName('');
        setPrice('');
        setDuration('60');
        setIsNewServicePopupOpen(false);
        loadData(selectedDate);
        const r = await authFetch(API.SERVICES);
        setServices(await r.json());
      }
    } catch (error) {
      console.error('Помилка створення послуги:', error);
    }
  };

  const handleAddAppointment = async (e) => {
    e.preventDefault();
    try {
      const fullDateTime = `${appointmentDate || selectedDate}T${appointmentTime}:00`;
      const isEditing = editingAppointmentId && editingAppointmentId !== null;
      const url = isEditing
        ? `${API.APPOINTMENTS}/${editingAppointmentId}`
        : API.APPOINTMENTS;
      const method = isEditing ? 'PUT' : 'POST';
      const responce = await authFetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName,
          clientPhone,
          date: fullDateTime,
          serviceId: selectedService,
          customPrice: appointmentPrice,
        }),
      });
      if (responce.ok) {
        setClientName('');
        setClientPhone('');
        setSelectedService('');
        setAppointmentPrice('');
        setAppointmentTime('');
        setIsAppointmentPopupOpen(false);
        setDaySchedule([]);
        await loadData(selectedDate);
        await loadMonthStats();
        await loadClientsData();
        setEditingAppointmentId(null);
      } else {
        const errData = await responce.json();
        console.error(errData.message || 'Цей день є вихідним!');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeletedAppointment = async (id) => {
    if (!window.confirm('Видалити цей запис клієнта?')) return;
    try {
      const res = await authFetch(`${API.APPOINTMENTS}/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) loadData(selectedDate);
      loadMonthStats();
    } catch (error) {
      console.error(error);
    }
  };

  const handleToggleDayOff = async (date) => {
    try {
      const res = await authFetch(`${API.CALENDAR}/toggle-day-off`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date }),
      });
      if (res.ok) {
        const data = await res.json();
        setDaysOff(data.daysOff);
      }
    } catch (error) {
      console.error('Помилка зміни вихідного дня:', error);
    }
  };

  const handleEditAppointment = (appointment) => {
    setEditingAppointmentId(appointment.id);
    setClientName(appointment.clientName);
    setClientPhone(appointment.clientPhone);
    setAppointmentTime(appointment.time || '09:00');
    setAppointmentDate(selectedDate);
    const foundService = services.find(
      (s) => s.name === appointment.serviceName,
    );
    if (foundService) setSelectedService(foundService._id);
    setAppointmentPrice(appointment.price);
    setIsAppointmentPopupOpen(true);
  };

  const handleUpdateService = async (id, updatedData) => {
    try {
      const res = await authFetch(`${API.SERVICES}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData),
      });
      if (res.ok) {
        // Оновлюємо список послуг на екрані
        const r = await authFetch(API.SERVICES);
        setServices(await r.json());
      }
    } catch (error) {
      console.error('Помилка оновлення послуги:', error);
    }
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm('Видалити цю послугу з прайс-листа?')) return;
    try {
      const res = await authFetch(`${API.SERVICES}/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        // Оновлюємо список послуг на екрані
        const r = await authFetch(API.SERVICES);
        setServices(await r.json());
      }
    } catch (error) {
      console.error('Помилка видалення послуги:', error);
    }
  };

  const handleDeleteClient = async (id) => {
    if (
      !window.confirm(
        'Видалити цю клієнтку? Увага: всі її візити та історія також будуть видалені!',
      )
    )
      return;
    try {
      const res = await authFetch(`${API.CLIENTS}/${id}`, { method: 'DELETE' });
      if (res.ok) {
        loadClientsData();
        loadMonthStats();
      }
    } catch (error) {
      console.error('Помилка видалення клієнтки:', error);
    }
  };

  // Нагадування в месенджери
  const handleSendReminder = (slot) => {
    const formattedDate = new Date(selectedDate).toLocaleDateString('uk-UA', {
      day: 'numeric',
      month: 'short',
    });
    const message = `Привіт, ${slot.clientName}! Нагадую про наш запис на послугу ${slot.serviceName} - ${formattedDate} о ${slot.time}. Чекатиму на вас!`;
    const encodedText = encodeURIComponent(message);
    if (slot.clientPhone) {
      window.open(
        `viber://chat?number=${encodeURIComponent(slot.clientPhone)}&draft=${encodedText}`,
        '_blank',
      );
      console.log(encodedText);
      setTimeout(() => {
        window.open(
          `https://viber.click{cleanPhone}?text=${encodedText}`,
          '_blank',
        );
      }, 300);
    } else {
      alert('У цього клієнта немає номера телефону!');
    }
  };

  //Збереження оновлених нотаток клієнта в базу (викликається при розфокусуванні або зміні тексту)
  const handleUpdateClientNotes = async (clientId, newNotes) => {
    try {
      setClients((prev) =>
        prev.map((c) => (c._id === clientId ? { ...c, notes: newNotes } : c)),
      );
      await authFetch(`${API.CLIENTS}/${clientId}/notes`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: newNotes }),
      });
    } catch (error) {
      console.error('Не вдалося зберегти нотатки:', error);
    }
  };

  //Функція виходу з кабінету майстра
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (!user) {
    return <AuthPage onLoginSuccess={(userData) => setUser(userData)} />;
  }
  return (
    <BrowserRouter>
      <div
        className={`min-h-screen antialiased p-4 font-sans transition-colors ${
          isDarkMode
            ? 'bg-slate-950 text-slate-100'
            : 'bg-slate-100 text-slate-800'
        }`}
      >
        <div className="max-w-md mx-auto px-4 pt-4 space-y-4">
          <header className="flex justify-between items-center px-4 py-3 rounded-2xl border shadow-2xs bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800">
            <div>
              <h1 className="text-lg font-black tracking-tight text-pink-600 leading-none">
                Студія 23
              </h1>
              <p className="text-[11px] text-slate-400 font-medium mt-1">
                Кабінет майстра
              </p>
            </div>

            <div className="flex items-center gap-2.5 relative ">
              <span
                className="w-8 h-8 rounded-full bg-pink-600 text-white font-black flex items-center justify-center cursor-pointer"
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              >
                {user.name.charAt(0).toUpperCase()}
              </span>
              {isProfileMenuOpen && (
                <div
                  className="flex flex-col  top-full p-2 gap-1 absolute right-0 mt-2 w-48 rounded-2xl shadow-xl border z-50 bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700"
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                >
                  <button className=" flex gap-2 items-center justify-start px-3 py-1.5 text-xs font-bold text-slate-400 hover:text-pink-500 bg-slate-50 hover:bg-pink-50 px-2.5 py-1 rounded-xl border border-slate-100 cursor-pointer transition-colors dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300">
                    <UserPen size={14} /> Редагувати профіль
                  </button>
                  <button
                    onClick={() => toggleTheme()}
                    className="flex gap-2 items-centerjustify-start px-3 py-1.5 text-xs font-bold text-slate-400 hover:text-pink-500 bg-slate-50 hover:bg-pink-50 px-2.5 py-1 rounded-xl border border-slate-100 cursor-pointer transition-colors dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300"
                  >
                    {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}{' '}
                    Змінити тему
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    title="Вийти з акаунта"
                    className=" flex gap-2 items-center justify-start px-3 py-1.5 text-xs font-bold text-slate-400 hover:text-pink-500 bg-slate-50 hover:bg-pink-50 px-2.5 py-1 rounded-xl border border-slate-100 cursor-pointer transition-colors dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300"
                  >
                    <LogOut size={14} /> Вийти
                  </button>
                </div>
              )}
            </div>
          </header>
          <Routes>
            <Route
              path="/"
              element={
                <CalendarPage
                  analytics={analytics}
                  currentDate={currentDate}
                  changeMonth={changeMonth}
                  getDaysInMonth={getDaysInMonth}
                  selectedDate={selectedDate}
                  handleDayClick={handleDayClick}
                  monthStats={monthStats}
                  daysOff={daysOff}
                />
              }
            />
            <Route
              path="/clients"
              element={
                <ClientsPage
                  clients={clients}
                  expandedClientId={expandedClientId}
                  setExpandedClientId={setExpandedClientId}
                  handleUpdateClientNotes={handleUpdateClientNotes}
                  handleDeleteClient={handleDeleteClient}
                  loadClientsData={loadClientsData}
                />
              }
            />
            <Route
              path="/price"
              element={
                <PricePage
                  services={services}
                  setIsNewServicePopupOpen={setIsNewServicePopupOpen}
                  handleDeleteService={handleDeleteService}
                  handleUpdateService={handleUpdateService}
                />
              }
            />
          </Routes>
          {/* POPUP №1: СІТКА ГОДИН З ОБʼЄДНАННЯМ ЗАЙНЯТИХ */}
          {/* ========================================== */}
          {isDayPopupOpen && (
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
                      setIsDayPopupOpen(false);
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
                          onClick={() =>
                            !isDayOff && handleFreeSlotClick(slot.time)
                          }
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
                    const clientSlots = daySchedule.filter(
                      (t) => t.id === slot.id,
                    );
                    const lastSlotTime =
                      clientSlots[clientSlots.length - 1].time;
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
          )}

          {/* ========================================== */}
          {/* POPUP №2: ФОРМА ШВИДКОГО ЗАПИСУ КЛІЄНТА     */}
          {/* ========================================== */}
          {isAppointmentPopupOpen && (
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
                        <CalendarPlus size={16} /> Запис на{' '}
                        {appointmentTime || '09:00'}
                      </span>
                    )}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setIsAppointmentPopupOpen(false);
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
                              c.name
                                .toLowerCase()
                                .includes(clientName.toLowerCase()),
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
                      clients.filter((c) => c.phone.includes(clientPhone))
                        .length > 0 &&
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
          )}

          {/* ========================================== */}
          {/* POPUP №3: ФОРМА СТВОРЕННЯ НОВОЇ ПОСЛУГИ   */}
          {/* ========================================== */}
          {isNewServicePopupOpen && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-slate-900 dark:border dark:border-slate-800 w-full max-w-sm rounded-2xl p-5 shadow-xl space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="text-md font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <Sparkles size={16} className="text-pink-600" /> Додати
                    послугу в прайс
                  </h2>
                  <button
                    type="button"
                    onClick={() => setIsNewServicePopupOpen(false)}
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
          )}
          {/* ПРОФЕСІЙНЕ НАВІГАЦІЙНЕ МЕНЮ НА NAVLINK    */}
          {/* ========================================== */}
          <nav className="bg-white dark:bg-slate-900 border-t border-slate-200/80 dark:border-slate-800 fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200/80 px-4 py-2.5 flex justify-around items-center z-40 shadow-xl shadow-slate-900/10">
            {/* Кнопка сторінки Календаря (Головна) */}
            <NavLink
              to="/"
              className={({
                isActive,
              }) => `flex flex-col items-center gap-0.5 text-[11px] font-bold transition-all cursor-pointer 
      ${isActive ? 'text-pink-600 scale-105' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <span className="text-lg">
                <Calendar size={20} />
              </span>{' '}
              Календар
            </NavLink>

            {/* Кнопка сторінки Бази Клієнток */}
            <NavLink
              to="/clients"
              className={({
                isActive,
              }) => `flex flex-col items-center gap-0.5 text-[11px] font-bold transition-all cursor-pointer 
      ${isActive ? 'text-pink-600 scale-105' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <span className="text-lg">
                <Users size={20} />
              </span>{' '}
              Клієнти
            </NavLink>

            {/* Кнопка сторінки Прайс-листа */}
            <NavLink
              to="/price"
              className={({
                isActive,
              }) => `flex flex-col items-center gap-0.5 text-[11px] font-bold transition-all cursor-pointer 
      ${isActive ? 'text-pink-600 scale-105' : 'text-slate-400 hover:text-slate-600'}`}
            >
              <span className="text-lg">
                <Tag size={20} />
              </span>{' '}
              Прайс-лист
            </NavLink>
          </nav>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
