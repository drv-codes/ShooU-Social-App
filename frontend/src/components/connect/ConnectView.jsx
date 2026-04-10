import React, { useState, useEffect } from 'react';
import { Search as SearchIcon, UserCheck, UserPlus, Clock, Check } from 'lucide-react';
import { apiRequest } from '../../services/api';

const ConnectView = ({ token, onProfileClick }) => {
    const [query, setQuery] = useState("");
    const [users, setUsers] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(false);

    // Initial Load
    useEffect(() => {
        loadSuggestions();
    }, [token]);

    const loadSuggestions = async () => {
        const data = await apiRequest('/users/suggestions', 'GET', null, token);
        if (data && Array.isArray(data)) setSuggestions(data);
    };

    const handleSearch = async (val) => {
        setQuery(val);
        if (val.length > 0) {
            setLoading(true);
            const data = await apiRequest(`/users/search?q=${val}`, 'GET', null, token);
            setUsers(data || []);
            setLoading(false);
        } else {
            setUsers([]);
        }
    };

    // ✅ ROBUST ACTION HANDLER
    const handleAction = async (user, e) => {
        e.stopPropagation(); // Stop clicking the profile row

        // 1. Determine Action Type
        const isAccepting = user.connectionStatus === 'pending_received';
        const endpoint = isAccepting 
            ? `/connect/${user.userId}/accept` 
            : `/connect/${user.userId}`;
        
        const newStatus = isAccepting ? 'connected' : 'pending_sent';

        // 2. OPTIMISTIC UPDATE (Visuals change instantly)
        const updateList = (list) => list.map(u => 
            u.userId === user.userId ? { ...u, connectionStatus: newStatus } : u
        );
        
        if (query) setUsers(prev => updateList(prev));
        else setSuggestions(prev => updateList(prev));

        // 3. Send to Server
        try {
            await apiRequest(endpoint, 'POST', null, token);
        } catch (err) {
            console.error("Action failed:", err);
            // Ideally revert state here if needed
        }
    };

    // Helper to render the correct button
    const renderButton = (user) => {
        const status = user.connectionStatus;

        if (status === 'connected') {
            return (
                <button disabled className="bg-green-100 text-green-700 px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1">
                    <UserCheck size={14}/> Peer
                </button>
            );
        }
        if (status === 'pending_sent') {
            return (
                <button disabled className="bg-gray-100 text-gray-500 px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1">
                    <Clock size={14}/> Sent
                </button>
            );
        }
        if (status === 'pending_received') {
            return (
                <button 
                    onClick={(e) => handleAction(user, e)}
                    className="bg-indigo-600 text-white px-6 py-1.5 rounded-full text-xs font-bold shadow-md active:scale-95 flex items-center gap-1"
                >
                    <Check size={14}/> Accept
                </button>
            );
        }
        // Default: Connect
        return (
            <button 
                onClick={(e) => handleAction(user, e)}
                className="bg-black text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-md active:scale-95 flex items-center gap-1"
            >
                <UserPlus size={14}/> Connect
            </button>
        );
    };

    const list = query ? users : suggestions;

    return (
        <div className="px-4 mt-4">
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold mb-4 text-black">Find People</h2>
                
                {/* Search Input */}
                <div className="relative mb-6 flex gap-2">
                    <div className="relative flex-1">
                        <SearchIcon className="absolute left-3 top-3.5 text-gray-400" size={18}/>
                        <input 
                            value={query} 
                            onChange={e => handleSearch(e.target.value)} 
                            placeholder="Search..." 
                            className="w-full bg-gray-100 pl-10 pr-4 py-3 rounded-xl outline-none text-black" 
                        />
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">
                        {query ? 'Results' : 'Suggested for you'}
                    </h3>
                    
                    {loading && <div className="text-center text-gray-400 text-sm">Searching...</div>}

                    {list.map(user => (
                        <div key={user._id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                            <div onClick={() => onProfileClick(user.userId)} className="flex items-center gap-3 flex-1">
                                <img src={user.photo || "https://via.placeholder.com/40"} className="w-10 h-10 rounded-full object-cover" />
                                <div>
                                    <div className="font-bold text-sm text-black">{user.name}</div>
                                    <div className="text-xs text-gray-500">@{user.username}</div>
                                </div>
                            </div>
                            
                            {/* Render Dynamic Button */}
                            {renderButton(user)}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ConnectView;