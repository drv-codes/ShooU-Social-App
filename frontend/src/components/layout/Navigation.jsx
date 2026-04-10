import React from 'react';
import { Home, Zap, MessageCircle, User } from 'lucide-react';

const Navigation = ({ activeTab, setActiveTab, unreadCount }) => (
    <div className="fixed bottom-0 w-full pb-6 pt-3 px-6 flex justify-between items-end bg-white/90 border-t border-stone-200 backdrop-blur-xl z-50 text-stone-600">
      {[{ id: 'feed', icon: Home, label: 'Feed' }, 
        { id: 'connect', icon: Zap, label: 'Connect' }, 
        { id: 'chat', icon: MessageCircle, label: 'Chats' }, 
        { id: 'profile', icon: User, label: 'Profile' }
      ].map((item) => (
        <button 
            key={item.id} 
            onClick={() => setActiveTab(item.id)} 
            className={`relative flex flex-col items-center gap-1 transition-all duration-300 ${activeTab === item.id ? 'text-indigo-600 scale-110' : 'hover:text-stone-400'}`}
        >
          <div className="relative">
              <item.icon size={24} strokeWidth={activeTab === item.id ? 2.5 : 2} />
              
              {/* ✅ RED BADGE FOR UNREAD CHATS */}
              {item.id === 'chat' && unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 rounded-full text-[9px] flex items-center justify-center text-white font-bold border border-white animate-bounce">
                      {unreadCount}
                  </span>
              )}
          </div>
          <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
        </button>
      ))}
    </div>
);
export default Navigation;