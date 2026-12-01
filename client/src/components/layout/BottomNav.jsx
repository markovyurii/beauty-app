import React from 'react';
import { NavLink } from 'react-router-dom';
import { Calendar, Users, Tag } from 'lucide-react';

const BottomNav = () => {
  return (
    <nav className=" dark:bg-slate-900  dark:border-slate-800 fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200/80 px-4 py-2.5 flex justify-around items-center z-40 shadow-xl shadow-slate-900/10">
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
  );
};

export default BottomNav;
