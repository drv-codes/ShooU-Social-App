import React from 'react';
import { X } from 'lucide-react';

const NotificationPanel = ({ notifications, onClose, onAccept }) => (
    <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex justify-end">
        <div className="w-80 bg-white h-full shadow-2xl p-4 overflow-y-auto animate-in slide-in-from-right duration-300">
            <div className="flex justify-between items-center mb-6">
                <h2 className="font-bold text-lg text-black">Notifications</h2>
                <button onClick={onClose}><X size={20} className="text-black"/></button>
            </div>
            {notifications.length === 0 ? <p className="text-gray-400 text-sm text-center">No new updates.</p> : (
                <div className="space-y-4">
                    {notifications.map(n => (
                        <div key={n._id} className="flex gap-3 items-start p-3 bg-gray-50 rounded-xl">
                            <img src={n.senderAvatar || "https://via.placeholder.com/40"} className="w-10 h-10 rounded-full object-cover" />
                            <div className="flex-1">
                                <p className="text-sm text-black"><span className="font-bold">{n.senderName}</span> {n.text}</p>
                                {n.type === 'request' && !n.read && (
                                    <button 
                                        onClick={() => onAccept(n.senderId, n._id)}
                                        className="mt-2 w-full bg-indigo-600 text-white text-xs py-2 rounded-lg font-bold hover:bg-indigo-700"
                                    >
                                        Accept Request
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    </div>
);
export default NotificationPanel;