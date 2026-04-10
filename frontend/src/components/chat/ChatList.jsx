import React from 'react';
import { MessageCircle } from 'lucide-react';

const ChatList = ({ connections = [], onChatSelect, unreadCounts = {} }) => {
    return (
        <div className="px-4 mt-4">
            <h2 className="text-2xl font-bold mb-6 text-black">Messages</h2>
            {(!connections || connections.length === 0) ? (
                <div className="text-center text-gray-400 mt-10 p-6 bg-gray-50 rounded-2xl">
                    <p>No connections yet.</p>
                    <p className="text-sm mt-2">Go to the "Connect" tab to find peers!</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {connections.map(c => {
                        // Get unread count for this specific user
                        const unread = unreadCounts[c.userId] || 0;

                        return (
                            <div key={c._id} onClick={() => onChatSelect(c.userId)} className="p-4 rounded-2xl flex items-center gap-4 cursor-pointer bg-white shadow-sm border border-stone-100 hover:bg-stone-50 transition relative">
                                <img src={c.realAvatar || "https://via.placeholder.com/40"} className="w-12 h-12 rounded-full object-cover bg-gray-200" />
                                
                                <div className="flex-1">
                                    <div className="flex justify-between items-center">
                                        <div className="font-bold text-black">{c.realName}</div>
                                        
                                        {/* ✅ Red Badge Counter */}
                                        {unread > 0 && (
                                            <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm animate-pulse">
                                                {unread}
                                            </span>
                                        )}
                                    </div>

                                    {/* ✅ SUBTEXT LOGIC */}
                                    <div className={`text-xs flex items-center gap-1 mt-0.5 ${unread > 0 ? 'text-black font-bold' : 'text-green-600 font-medium'}`}>
                                        {unread > 0 ? (
                                            // Show "1 new message"
                                            <span>{unread} new message{unread > 1 ? 's' : ''}</span>
                                        ) : (
                                            // Show "Connected" in Green
                                            <span>Connected</span>
                                        )}
                                        <MessageCircle size={10}/>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
export default ChatList;