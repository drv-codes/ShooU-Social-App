import React, { useState, useEffect, useRef } from 'react';
import { User, Lock, Smile, Send } from 'lucide-react';

const AnonChat = ({ connection, onBack }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [msgCount, setMsgCount] = useState(5);
    const scrollRef = useRef(null);
    const [level, setLevel] = useState(connection.level || 1);

    // Initial Greeting
    useEffect(() => {
        if (messages.length === 0) {
            setMessages([{ id: 'sys', sender: 'system', text: `You have ${msgCount} messages to connect. Make them count!` }]);
        }
    }, []);

    // Auto-scroll
    useEffect(() => {
        scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
    }, [messages]);

    const handleSend = () => {
        if (!input.trim()) return;
        
        // Add User Message
        const newMsg = { id: Date.now(), sender: 'me', text: input };
        setMessages(prev => [...prev, newMsg]);
        setInput('');

        // Gamification Logic from Prototype
        if (level === 1) {
            setMsgCount(prev => prev - 1);
            
            setTimeout(() => {
                // Mock Response
                setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'them', text: "Haha that's interesting." }]);
                
                // Upgrade Logic
                if (msgCount <= 1) {
                    setTimeout(() => {
                        setMessages(prev => [...prev, { id: Date.now() + 2, sender: 'system', text: "LEVEL 2 UNLOCKED: Name & 1 Photo!", isUpgrade: true }]);
                        setLevel(2);
                    }, 1500);
                }
            }, 1000);
        }
    };

    return (
        <div className="flex flex-col h-full bg-black text-white">
            {/* Chat Header */}
            <div className="px-4 py-4 border-b border-white/10 flex justify-between items-center bg-stone-900">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-800 overflow-hidden border border-white/20 flex items-center justify-center">
                        {level === 1 && <User size={20} className="text-gray-500" />}
                        {level >= 2 && <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80" className="w-full h-full object-cover" />}
                    </div>
                    <div>
                        <h3 className="font-bold">{level >= 2 ? "Emily R." : connection.nickname}</h3>
                        <p className="text-[10px] text-gray-400 uppercase tracking-widest">
                            {level === 1 ? 'Anonymous' : level === 2 ? 'Level 2' : 'Connected'}
                        </p>
                    </div>
                </div>
                {level < 3 && (
                    <div className="text-xs bg-white/10 px-3 py-1.5 rounded-full flex items-center gap-1">
                        <Lock size={12} /> Lvl {level}
                    </div>
                )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
                        {msg.isUpgrade ? (
                            <div className="w-full text-center my-4">
                                <span className="bg-purple-900/50 border border-purple-500/30 text-purple-200 text-xs py-1 px-4 rounded-full animate-pulse font-mono">
                                    {msg.text}
                                </span>
                            </div>
                        ) : msg.sender === 'system' ? (
                            <div className="w-full text-center text-xs text-gray-500 italic my-2">{msg.text}</div>
                        ) : (
                            <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${
                                msg.sender === 'me' ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-gray-800 text-gray-200 rounded-bl-none'
                            }`}>
                                {msg.text}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Input */}
            <div className="p-4 bg-black border-t border-white/10 flex items-center gap-3">
                <button className="text-gray-500"><Smile size={24} /></button>
                <input 
                    type="text" value={input} onChange={(e) => setInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 bg-gray-900 border-none rounded-full px-4 py-2 text-sm text-white focus:ring-1 focus:ring-purple-500 outline-none"
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                />
                <button onClick={handleSend} className="p-2 rounded-full bg-indigo-600 text-white"><Send size={18} /></button>
            </div>
        </div>
    );
};

export default AnonChat;