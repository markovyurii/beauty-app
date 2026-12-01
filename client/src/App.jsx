import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { serviceApi } from './services/serviceApi';
import { appointmentApi } from './services/appointmentApi';
import { clientApi } from './services/clientApi';
import { calendarApi } from './services/calendarApi';
import CalendarPage from './pages/CalendarPage';
import ClientsPage from './pages/ClientsPage';
import PricePage from './pages/PricePage';
import AuthPage from './pages/AuthPage';
import LandingPage from './pages/LandingPage';
import BookingPage from './pages/BookingPage';
import Header from './components/layout/Header';
import BottomNav from './components/layout/BottomNav';
import NewServiceModal from './components/modals/NewServiceModal';
import AppointmentModal from './components/modals/AppointmentModal';
import DayScheduleModal from './components/modals/DayScheduleModal';

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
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
        calendarApi.getAnalytics(date),
        calendarApi.getDaySchedule(date),
      ]);

      setAnalytics(resAnalytics);
      setDaySchedule(resSchedule);
    } catch (error) {
      console.error('Помилка завантаження даних:', error);
    }
  };

  // Завантаження статистики місяця

  const loadMonthStats = async () => {
    try {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const res = await calendarApi.getMonthStats(year, month);
      setMonthStats(res);
    } catch (error) {
      console.error('Помилка завантаження статистики місяця:', error);
    }
  };
  // Завантаження списку клієнтів із бази

  const loadClientsData = async () => {
    try {
      const data = await clientApi.getClients();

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
    serviceApi.getServices().then((data) => setServices(data));
    loadClientsData();
    calendarApi.getDaysOff().then((data) => {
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
      const responce = await serviceApi.createService({
        name,
        price: Number(price),
        duration: Number(duration),
      });
      if (responce.ok) {
        setName('');
        setPrice('');
        setDuration('60');
        setIsNewServicePopupOpen(false);
        loadData(selectedDate);
        setServices(await serviceApi.getServices());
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
      const appointmentData = {
        clientName,
        clientPhone,
        date: fullDateTime,
        serviceId: selectedService,
        customPrice: appointmentPrice,
      };
      const responce = isEditing
        ? await appointmentApi.updateAppointment(
            editingAppointmentId,
            appointmentData,
          )
        : await appointmentApi.createAppointment(appointmentData);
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
      const res = await appointmentApi.deleteAppointment(id);
      if (res.ok) loadData(selectedDate);
      loadMonthStats();
    } catch (error) {
      console.error(error);
    }
  };

  const handleToggleDayOff = async (date) => {
    try {
      const data = await calendarApi.toggleDayOff(date);
      if (Array.isArray(data?.daysOff)) {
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
      const res = await serviceApi.updateService(id, updatedData);
      if (res.ok) {
        // Оновлюємо список послуг на екрані
        setServices(await serviceApi.getServices());
      }
    } catch (error) {
      console.error('Помилка оновлення послуги:', error);
    }
  };

  const handleDeleteService = async (id) => {
    if (!window.confirm('Видалити цю послугу з прайс-листа?')) return;
    try {
      const res = await serviceApi.deleteService(id);
      if (res.ok) {
        // Оновлюємо список послуг на екрані
        setServices(await serviceApi.getServices());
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
      const res = await clientApi.deleteClient(id);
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
      const cleanPhone = slot.clientPhone.replace(/\D/g, '');
      window.open(
        `viber://chat?number=${encodeURIComponent(slot.clientPhone)}&draft=${encodedText}`,
        '_blank',
      );
      setTimeout(() => {
        window.open(
          `https://viber.click/${cleanPhone}?text=${encodedText}`,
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
      await clientApi.updateNotes(clientId, newNotes);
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

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/site" element={<LandingPage />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route
          path="*"
          element={
            !user ? (
              <AuthPage onLoginSuccess={(userData) => setUser(userData)} />
            ) : (
              <div
                className={`min-h-screen antialiased p-4 font-sans transition-colors ${
                  isDarkMode
                    ? 'bg-slate-950 text-slate-100'
                    : 'bg-slate-100 text-slate-800'
                }`}
              >
                <div className="max-w-md mx-auto px-4 pt-4 space-y-4">
                  <Header
                    user={user}
                    isDarkMode={isDarkMode}
                    toggleTheme={toggleTheme}
                    handleLogout={handleLogout}
                  />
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
                  <DayScheduleModal
                    isOpen={isDayPopupOpen}
                    onClose={() => setIsDayPopupOpen(false)}
                    setEditingAppointmentId={setEditingAppointmentId}
                    daySchedule={daySchedule}
                    selectedDate={selectedDate}
                    handleFreeSlotClick={handleFreeSlotClick}
                    handleEditAppointment={handleEditAppointment}
                    handleDeletedAppointment={handleDeletedAppointment}
                    handleSendReminder={handleSendReminder}
                    daysOff={daysOff}
                    handleToggleDayOff={handleToggleDayOff}
                  />

                  {/* ========================================== */}
                  {/* POPUP №2: ФОРМА ШВИДКОГО ЗАПИСУ КЛІЄНТА     */}
                  {/* ========================================== */}
                  <AppointmentModal
                    isOpen={isAppointmentPopupOpen}
                    editingAppointmentId={editingAppointmentId}
                    appointmentTime={appointmentTime}
                    onClose={() => setIsAppointmentPopupOpen(false)}
                    setClientName={setClientName}
                    setClientPhone={setClientPhone}
                    setEditingAppointmentId={setEditingAppointmentId}
                    setSelectedService={setSelectedService}
                    handleAddAppointment={handleAddAppointment}
                    clientName={clientName}
                    clients={clients}
                    clientPhone={clientPhone}
                    selectedService={selectedService}
                    handleServiceChange={handleServiceChange}
                    appointmentPrice={appointmentPrice}
                    setAppointmentPrice={setAppointmentPrice}
                    setAppointmentDate={setAppointmentDate}
                    setSelectedDate={setSelectedDate}
                    setAppointmentTime={setAppointmentTime}
                    appointmentDate={appointmentDate}
                    selectedDate={selectedDate}
                    daysOff={daysOff}
                    daySchedule={daySchedule}
                    services={services}
                  />

                  {/* POPUP №3: ФОРМА СТВОРЕННЯ НОВОЇ ПОСЛУГИ   */}
                  <NewServiceModal
                    isOpen={isNewServicePopupOpen}
                    onClose={() => setIsNewServicePopupOpen(false)}
                    name={name}
                    setName={setName}
                    price={price}
                    setPrice={setPrice}
                    duration={duration}
                    setDuration={setDuration}
                    handleAddService={handleAddService}
                  />
                  {/*  НАВІГАЦІЙНЕ МЕНЮ */}
                  <BottomNav />
                </div>
              </div>
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
