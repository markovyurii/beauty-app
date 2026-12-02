import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicApi } from '../services/publicApi';
import {
  Sparkles,
  Calendar,
  MapPin,
  Clock,
  Camera,
  Phone,
  ShieldCheck,
  Award,
} from 'lucide-react';

const LandingPage = () => {
  const [masters, setMasters] = useState([]);
  useEffect(() => {
    PublicApi.getMasters()
      .then((data) => {
        if (Array.isArray(data)) setMasters(data);
      })
      .catch((err) => console.error('Помилка завантаження майстрів', err));
  }, []);

  const [popularServices, setPopularServices] = useState([]);
  useEffect(() => {
    PublicApi.getPopularServices()
      .then((data) => {
        if (Array.isArray(data)) setPopularServices(data);
      })
      .catch((err) =>
        console.error('Помилка завантаження популярних сервісів', err),
      );
  }, []);

  const FEATURES = [
    {
      icon: ShieldCheck,
      title: '100% Стерильність',
      desc: 'Сухожарова обробка інструментів та одноразові витратники для кожної гості.',
    },
    {
      icon: Award,
      title: 'Топові матеріали',
      desc: 'Працюємо лише на сертифікованих преміум-брендах для стійкого результату.',
    },
    {
      icon: Clock,
      title: 'Зручний онлайн-запис',
      desc: 'Обирайте свого майстра та вільне віконце за 30 секунд у будь-який час доби.',
    },
  ];

  const POPULAR_SERVICES = [
    {
      name: 'Комплекс: зняття + манікюр + гель-лак',
      duration: '90 ',
      price: '650 ',
    },
    { name: 'Нарощування нігтів (гель)', duration: '150 х', price: '950 ' },
    {
      name: 'Педикюр комплексний (пальчики + стопа)',
      duration: '90 ',
      price: '750 ',
    },
    { name: 'Корекція та фарбування брів', duration: '60 ', price: '400 ' },
  ];

  const MASTERS = [
    {
      name: 'Аліна',
      role: 'Топ-майстер нігтьового сервісу',
      exp: 'Досвід 4 роки',
    },
    {
      name: 'Олена',
      role: 'Майстер манікюру та педикюру',
      exp: 'Досвід 3 роки',
    },
    { name: 'Ірина', role: 'Бровіст-стиліст', exp: 'Досвід 2 роки' },
  ];

  const displayedServices =
    popularServices.length > 0 ? popularServices : POPULAR_SERVICES;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Шапка сайту */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-black text-pink-600 tracking-tight leading-none">
              Студія 23
            </h1>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              Простір краси • Тернопіль
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-xs font-bold text-slate-500 hover:text-pink-600 transition-colors"
            >
              Для майстрів
            </Link>
            <Link
              to="/booking"
              className="bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-xs transition-all"
            >
              Записатися
            </Link>
          </div>
        </div>
      </header>

      {/* Головний блок (Hero) */}
      <main className="max-w-5xl mx-auto px-4 py-12 space-y-12">
        <section className="text-center max-w-2xl mx-auto space-y-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-100 text-pink-700 text-xs font-extrabold">
            <Sparkles size={14} /> Онлайн-запис 24/7 у Тернополі
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
            Підкресли свою природну красу в{' '}
            <span className="text-pink-600">Студії 23</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-500 leading-relaxed">
            Затишна атмосфера, стерильність, досвідчені майстри та зручний вибір
            часу без дзвінків і очікування.
          </p>
          <div className="pt-2">
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 bg-pink-600 hover:bg-pink-700 text-white font-extrabold text-sm px-6 py-3.5 rounded-2xl shadow-lg shadow-pink-200 transition-all"
            >
              <Calendar size={18} /> Обрати процедуру та час
            </Link>
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl sm:text-3xl text-center font-black text-slate-900 tracking-tight">
            Чому обирають <span className="text-pink-600">Студію 23</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl border border-slate-100 p-5 shadow-2xs hover:border-pink-200 transition-all space-y-3"
                >
                  <div className="w-11 h-11 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center">
                    <Icon size={22} />
                  </div>
                  <h3 className="font-extrabold text-slate-800 text-base">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                Популярні послуги
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-1">
                Орієнтовна тривалість та вартість процедур
              </p>
            </div>
            <Link
              to="/booking"
              className="text-xs font-extrabold text-pink-600 hover:text-pink-700"
            >
              Увесь прайс →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {displayedServices.map((service) => (
              <div
                key={service.name}
                className="bg-white rounded-2xl border border-slate-100 p-4 shadow-2xs flex justify-between items-center gap-3 hover:border-pink-200 transition-all"
              >
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-800 text-sm leading-snug">
                    {service.name}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                    <Clock size={12} /> {service.duration} хв
                  </span>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <span className="font-black text-pink-600 text-base">
                    {service.price} грн
                  </span>
                  <Link
                    className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-pink-50 text-pink-600 hover:bg-pink-600 hover:text-white transition-colors"
                    to={
                      service.masterId
                        ? `/booking?masterId=${service.masterId}&serviceId=${service._id}`
                        : '/booking'
                    }
                  >
                    Записатися
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight text-center">
            Команда майстрів
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {masters.map((master, idx) => (
  <div
    key={master._id}
    className="group relative bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-pink-500/10 hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center"
  >
    {/* Аватар з мʼяким ореолом */}
    <div className="relative mb-4">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-pink-500/25 group-hover:scale-105 transition-transform duration-300">
        {master.name.charAt(0).toUpperCase()}
      </div>
    </div>

    {/* Імʼя та спеціалізація */}
    <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
      {master.name}
    </h3>
    <p className="text-xs font-medium text-slate-500 mt-1">
      {master.specialization || MASTERS[idx]?.role || 'Майстер Студії 23'}
    </p>

    {/* Бейдж досвіду */}
    <span className="mt-3.5 inline-flex items-center px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-pink-50 text-pink-600 border border-pink-100">
      {master.exp || MASTERS[idx]?.exp || 'Досвідчений майстер'}
    </span>

    {/* Кнопка переходу на запис */}
    <Link
      to={`/booking?masterId=${master._id}`}
      className="mt-6 w-full py-3 px-4 rounded-2xl bg-slate-900 group-hover:bg-pink-600 text-white text-xs font-bold tracking-wide transition-colors duration-300 shadow-sm"
    >
      Обрати майстра →
    </Link>
  </div>
))}

          </div>
        </section>
      </main>

      {/* Підвал (Контакти) */}
      <footer className="border-t border-slate-200/70 bg-white mt-16 py-8">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-2">
            <MapPin size={15} className="text-pink-600" />
            <span>м. Тернопіль</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock size={15} className="text-pink-600" />
            <span>Щодня з 09:00 до 21:00</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="tel:+380000000000"
              className="flex items-center gap-1 hover:text-pink-600"
            >
              <Phone size={14} /> Зателефонувати
            </a>
            <a
              href="#instagram"
              className="flex items-center gap-1 hover:text-pink-600"
            >
              <Camera size={14} /> Instagram
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
