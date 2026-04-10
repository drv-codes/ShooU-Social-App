import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Send, Paperclip, ArrowDown } from 'lucide-react'; 
import { apiRequest, uploadChatImage } from '../../services/api';
import { socket } from '../../services/socket';

const ChatWindow = ({ activeChatId, currentUserId, token, onBack }) => {
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState("");
    const [user, setUser] = useState(null);
    const [showScrollBtn, setShowScrollBtn] = useState(false); // ✅ Toggle Scroll Button
    const [unreadCount, setUnreadCount] = useState(0); // ✅ Count unseen messages below

    const messagesEndRef = useRef(null);
    const scrollContainerRef = useRef(null); // ✅ Ref for the scrollable container
    const fileInputRef = useRef(null); 

    // 1. Load Data
    useEffect(() => {
        const loadChat = async () => {
            const [userData, history] = await Promise.all([
                apiRequest(`/users/${activeChatId}`, 'GET', null, token),
                apiRequest(`/messages/${activeChatId}`, 'GET', null, token)
            ]);
            if (userData) setUser(userData);
            if (history) setMessages(history);
        };
        loadChat();
    }, [activeChatId, token]);

    // 2. Smart Auto-Scroll (Only if at bottom OR user just sent a message)
    useEffect(() => {
        if (messages.length === 0) return;

        const lastMsg = messages[messages.length - 1];
        const isMe = lastMsg?.sender === currentUserId;

        // If I sent it, or if I have NO unread messages (meaning I was at bottom), auto-scroll
        if (isMe || unreadCount === 0) {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, currentUserId]); // Removed 'unreadCount' dependency to prevent loops

    // 3. Socket Listener (With Unread Logic)
    useEffect(() => {
        const handleReceive = (msg) => {
            if (msg.sender === activeChatId || msg.recipient === activeChatId) {
                setMessages(prev => {
                    if (prev.some(m => m._id === msg._id)) return prev;
                    return [...prev, msg];
                });

                // ✅ Check if user is scrolled up
                const container = scrollContainerRef.current;
                if (container) {
                    // Calculate if user is near bottom (within 100px)
                    const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100;
                    
                    if (!isNearBottom) {
                        setUnreadCount(prev => prev + 1); // Increment Badge
                        setShowScrollBtn(true);
                    }
                }
            }
        };
        socket.on("receive_message", handleReceive);
        return () => socket.off("receive_message", handleReceive);
    }, [activeChatId]);

    // ✅ 4. Handle Scroll Events
    const handleScroll = () => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 100;

        // Show button if NOT at bottom
        setShowScrollBtn(!isNearBottom);

        // If user manually scrolls to bottom, clear unread count
        if (isNearBottom) {
            setUnreadCount(0);
        }
    };

    // ✅ 5. Scroll To Bottom Action
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        setUnreadCount(0);
        setShowScrollBtn(false);
    };

    const handleFileSelect = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const res = await uploadChatImage(file, token);
        if (res.url) sendMessage(null, res.url);
    };

    const sendMessage = (text = null, imageUrl = null) => {
        if (!text && !imageUrl) return;

        const tempMsg = {
            _id: Date.now().toString(),
            sender: currentUserId,
            recipient: activeChatId,
            text: text || "",
            image: imageUrl,
            createdAt: new Date().toISOString()
        };

        setMessages(prev => [...prev, tempMsg]);
        setUnreadCount(0); // Clear unread on send
        
        socket.emit("send_message", {
            senderId: currentUserId,
            receiverId: activeChatId,
            text: text || "",
            image: imageUrl
        });

        setInputText("");
    };

    if (!user) return <div className="p-4 text-center">Loading chat...</div>;

    return (
        <div className="fixed inset-0 z-50 bg-white flex flex-col h-full animate-in slide-in-from-right">
            {/* Header */}
            <div className="px-4 py-3 border-b flex items-center gap-3 bg-white/80 backdrop-blur-md">
                <button onClick={onBack}><ArrowLeft size={24} className="text-stone-600" /></button>
                <img src={user.photo || "https://via.placeholder.com/40"} className="w-10 h-10 rounded-full object-cover" />
                <div>
                    <div className="font-bold text-sm">{user.name}</div>
                    <div className="text-xs text-green-600 flex items-center gap-1">Online</div>
                </div>
            </div>

            {/* Messages Area (Scrollable) */}
            <div 
                className="flex-1 overflow-y-auto p-4 space-y-3 bg-stone-50"
                ref={scrollContainerRef} // ✅ Attach Ref
                onScroll={handleScroll}  // ✅ Attach Scroll Listener
            >
                {messages.map((msg, i) => {
                    const isMe = msg.sender === currentUserId;
                    return (
                        <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[75%] px-4 py-2 rounded-2xl text-sm ${
                                isMe ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-white border border-gray-200 text-black rounded-bl-none'
                            }`}>
                                {msg.image && (
                                    <div className="mb-2 rounded-lg overflow-hidden">
                                        {msg.image.endsWith('.mp4') ? (
                                            <video src={msg.image} controls className="max-w-full" />
                                        ) : (
                                            <img src={msg.image} alt="attachment" className="max-w-full" />
                                        )}
                                    </div>
                                )}
                                {msg.text && <div>{msg.text}</div>}
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* ✅ "NEW MESSAGES" FLOATING BUTTON */}
            {showScrollBtn && (
                <button 
                    onClick={scrollToBottom}
                    className="absolute bottom-20 right-4 bg-white shadow-xl border border-stone-200 text-indigo-600 px-4 py-2 rounded-full font-bold text-xs flex items-center gap-2 animate-in slide-in-from-bottom-5 hover:bg-stone-50 transition z-10"
                >
                    {unreadCount > 0 ? (
                        <span className="flex items-center gap-1 text-indigo-600">
                            {unreadCount} New Message{unreadCount > 1 ? 's' : ''}
                        </span>
                    ) : (
                        <span className="text-stone-500">Scroll Down</span>
                    )}
                    <ArrowDown size={14} className={unreadCount > 0 ? "text-indigo-600" : "text-stone-500"}/>
                </button>
            )}

            {/* Input Area */}
            <div className="p-4 bg-white border-t relative z-20">
                <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full">
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileSelect} 
                        className="hidden" 
                        accept="image/*,video/*"
                    />
                    <button onClick={() => fileInputRef.current?.click()} className="text-stone-400 hover:text-indigo-600 transition">
                        <Paperclip size={20} />
                    </button>

                    <input 
                        value={inputText}
                        onChange={e => setInputText(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && sendMessage(inputText)}
                        placeholder="Type a message..."
                        className="flex-1 bg-transparent outline-none text-sm text-black"
                    />
                    <button onClick={() => sendMessage(inputText)} className="text-indigo-600 font-bold p-1"><Send size={18} /></button>
                </div>
            </div>
        </div>
    );
};

export default ChatWindow;