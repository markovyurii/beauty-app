import React, { useState } from 'react';
import { UserPen, Sun, Moon, LogOut, Send } from 'lucide-react';

const Header = ({ user, isDarkMode, toggleTheme, handleLogout }) => {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  return (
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
            <button className=" flex gap-2 items-center justify-start px-3 py-1.5 text-xs font-bold text-slate-400 hover:text-pink-500 bg-slate-50 hover:bg-pink-50 px-3 py-1.5 rounded-xl border border-slate-100 cursor-pointer transition-colors dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300">
              <UserPen size={14} /> Редагувати профіль
            </button>
            <a
              href={`https://t.me/studio23_ternopil_bot?start=user_${user?.id || user?._id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex gap-2 items-center justify-start px-3 py-1.5 text-xs font-bold text-sky-600 hover:text-sky-700 bg-sky-50/70 hover:bg-sky-100 rounded-xl border border-sky-100 cursor-pointer transition-colors dark:bg-slate-900 dark:border-slate-700 dark:text-sky-400"
            >
              <Send size={14} /> Підключити Telegram
            </a>
            <button
              onClick={() => toggleTheme()}
              className="flex gap-2 items-center justify-start px-3 py-1.5 text-xs font-bold text-slate-400 hover:text-pink-500 bg-slate-50 hover:bg-pink-50 px-2.5 py-1 rounded-xl border border-slate-100 cursor-pointer transition-colors dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300"
            >
              {isDarkMode ? <Sun size={14} /> : <Moon size={14} />} Змінити тему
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
  );
};

export default Header;
