import React from 'react';
import { Bell, User, Shield } from 'lucide-react';
import logo from '../../assets/logo.png'; 

const Header = ({ mode, toggleMode, notifications, onOpenNotifs }) => {
    // ✅ FIX: Only show dot if there is at least one UNREAD notification
    const hasUnread = notifications.some(n => !n.read);

    return (
        <div className={`fixed top-0 w-full px-5 py-4 flex justify-between items-center z-50 transition-all duration-500 backdrop-blur-md ${mode === 'velvet' ? 'bg-white/80 text-stone-900' : 'bg-black/60 text-white'}`}>
          <div className="flex items-center gap-3">
            <img src={logo} alt="ShooU" className="w-10 h-10 rounded-xl object-cover shadow-sm" />
            <span className="font-bold text-2xl tracking-tighter font-sans">ShooU</span>
          </div>
          <div onClick={toggleMode} className={`cursor-pointer w-16 h-8 rounded-full p-1 flex items-center relative ${mode === 'velvet' ? 'bg-stone-200' : 'bg-stone-800 border border-white/20'}`}>
                <div className={`w-6 h-6 rounded-full shadow-md transform transition-all duration-500 flex items-center justify-center z-10 ${mode === 'velvet' ? 'translate-x-8 bg-white text-indigo-600' : 'translate-x-0 bg-purple-600 text-white'}`}>
                    {mode === 'velvet' ? <User size={14} /> : <Shield size={14} />}
                </div>
          </div>
          <div onClick={onOpenNotifs} className="relative cursor-pointer">
              <Bell size={24} className={mode === 'velvet' ? 'text-stone-800' : 'text-white'} />
              {hasUnread && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
              )}
          </div>
        </div>
    );
};
export default Header;