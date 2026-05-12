
import React, { useState, useEffect } from 'react';

interface HeaderProps {
  onAdminClick: () => void;
  onThemeChange: (theme: 'gold' | 'red' | 'black' | 'turquoise') => void;
  currentTheme: string;
  labels: {
    home: string;
    admin: string;
    teachers: string;
    schedules: string;
    stats: string;
    events: string;
  };
  schoolName: string;
}

const Header: React.FC<HeaderProps> = ({ onAdminClick, onThemeChange, currentTheme, labels, schoolName }) => {
  const [scrolled, setScrolled] = useState(false);

  const themes = [
    { id: 'gold', color: '#D4AF37', label: 'ذهبي' },
    { id: 'turquoise', color: '#1abc9c', label: 'فيروزي' },
    { id: 'red', color: '#e11d48', label: 'أحمر' },
    { id: 'black', color: '#000000', label: 'أسود' },
  ] as const;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-4 pt-4 pb-2 ${
        scrolled ? 'translate-y-[-10px]' : 'translate-y-0'
      }`}
    >
      <div className={`container mx-auto rounded-[2rem] transition-all duration-500 border ${
        scrolled 
        ? 'bg-white/80 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] border-white/50 py-3' 
        : 'bg-indigo-900 shadow-xl border-indigo-800 py-4'
      }`}>
        <div className="px-6 flex justify-between items-center text-white">
          <div 
            className="flex items-center gap-4 cursor-pointer group" 
            onClick={() => window.scrollTo({top:0, behavior:'smooth'})}
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl transition-all duration-500 ${
              scrolled ? 'bg-indigo-900 text-white shadow-lg' : 'bg-white text-indigo-900 rotate-3 shadow-2xl'
            }`}>
              {schoolName ? schoolName[0] : 'ق'}
            </div>
            <div className={`hidden sm:block transition-colors duration-500 ${scrolled ? 'text-indigo-900' : 'text-white'}`}>
              <h1 className="text-xl font-black tracking-tight leading-none">{schoolName}</h1>
              <div className="flex flex-col">
                <p className="text-[10px] font-bold opacity-60 tracking-[0.2em] uppercase mt-0.5">البوابة الرسمية</p>
                <p className="text-sm font-black opacity-100 text-white mt-1">تصميم احمد اياد النعيمي</p>
              </div>
            </div>
          </div>
          
          <nav className="flex items-center gap-6">
            {/* Theme Toggle */}
            <div className={`flex items-center gap-1.5 p-1 rounded-full border transition-all duration-500 ${scrolled ? 'bg-indigo-50 border-indigo-100' : 'bg-white/10 border-white/20'}`}>
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => onThemeChange(t.id)}
                  title={t.label}
                  className={`w-6 h-6 rounded-full border-2 transition-all hover:scale-110 ${currentTheme === t.id ? 'border-indigo-500 shadow-md ring-2 ring-indigo-500/20' : 'border-transparent opacity-60 hover:opacity-100'}`}
                  style={{ backgroundColor: t.color }}
                />
              ))}
            </div>

            <ul className={`hidden lg:flex gap-10 text-sm font-black transition-colors duration-500 ${
              scrolled ? 'text-indigo-900' : 'text-indigo-100'
            }`}>
              {[
                {id: 'home', l: labels.home},
                {id: 'events', l: labels.events},
                {id: 'admin', l: labels.admin},
                {id: 'teachers', l: labels.teachers},
                {id: 'schedules', l: labels.schedules},
              ].map(item => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="hover:text-amber-500 transition-colors relative group py-2">
                    {item.l}
                    <span className="absolute bottom-0 left-1/2 w-0 h-1 bg-amber-500 rounded-full transition-all group-hover:w-full group-hover:left-0"></span>
                  </a>
                </li>
              ))}
            </ul>
            
            <button 
              onClick={onAdminClick}
              className={`px-6 py-3 rounded-2xl text-xs font-black transition-all active:scale-95 flex items-center gap-2 group ${
                scrolled 
                ? 'bg-indigo-900 text-white hover:bg-black shadow-xl shadow-indigo-100' 
                : 'bg-amber-500 text-indigo-900 hover:bg-white shadow-xl shadow-indigo-900/40'
              }`}
            >
              <span className={`transition-transform duration-500 group-hover:rotate-180`}>⚙️</span>
              <span className="hidden sm:inline">لوحة الإدارة</span>
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
