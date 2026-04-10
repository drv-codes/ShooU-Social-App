import React, { useState, useEffect } from 'react';
import { ArrowLeft, MessageCircle, Lock, Grid, Users, Video as VideoIcon, X } from 'lucide-react';
import { apiRequest } from '../../services/api';

const UserProfileView = ({ userId, token, onBack, onMessage, onConnect, onAccept, onRemove, onNavigate }) => {
    const [user, setUser] = useState(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showPeersModal, setShowPeersModal] = useState(false);
    const [peersList, setPeersList] = useState([]);
    const [loadingPeers, setLoadingPeers] = useState(false);

    const loadData = async () => {
        setLoading(true);
        const userData = await apiRequest(`/users/${userId}`, 'GET', null, token);
        if (userData) setUser(userData);

        const userPosts = await apiRequest(`/posts/user/${userId}`, 'GET', null, token);
        if (userPosts) setPosts(userPosts || []);
        setLoading(false);
    };

    useEffect(() => { loadData(); }, [userId, token]);

    const handleShowPeers = async () => {
        setLoadingPeers(true);
        setShowPeersModal(true);
        
        try {
            const data = await apiRequest(`/users/${userId}/peers`, 'GET', null, token);
            setPeersList(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error("Failed to load peers", e);
        } finally {
            setLoadingPeers(false);
        }
    };

    if (loading) return <div className="p-10 text-center text-gray-500">Loading Profile...</div>;
    if (!user) return <div className="p-10 text-center text-red-500">User not found</div>;

    const handleAction = async () => {
        if (user.connectionStatus === 'none') { await onConnect(userId); setUser(p => ({...p, connectionStatus: 'pending_sent'})); }
        else if (user.connectionStatus === 'pending_received') { await onAccept(userId); setUser(p => ({...p, connectionStatus: 'connected'})); loadData(); }
        else if (user.connectionStatus === 'connected') { 
            if(confirm("Remove this peer?")) { await onRemove(userId); setUser(p => ({...p, connectionStatus: 'none'})); loadData(); } 
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-stone-50 pt-16 pb-20 overflow-y-auto animate-in slide-in-from-right">
             <div className="px-4">
                 <button onClick={onBack} className="mb-4 flex items-center gap-1 text-stone-600"><ArrowLeft size={20}/> Back</button>
                 
                 <div className="text-center">
                     <img src={user.photo || "https://via.placeholder.com/150"} className="w-24 h-24 rounded-full mx-auto border-4 border-white shadow-sm object-cover" />
                     <h2 className="text-xl font-bold mt-3 text-black">{user.name}</h2>
                     <p className="text-stone-500 text-sm">@{user.username}</p>
                     <p className="mt-2 text-sm px-6 text-stone-700">{user.bio || "No bio yet"}</p>
                 </div>

                 <div className="flex justify-center gap-8 mt-6 pb-6 border-b border-gray-200">
                     <div className="text-center">
                         <div className="font-bold text-lg text-black">{user.postsCount || 0}</div>
                         <div className="text-xs text-gray-500 flex items-center gap-1 justify-center">Posts <Grid size={12}/></div>
                     </div>
                     
                     {/* ✅ CLICKABLE PEERS BUTTON */}
                     <button 
                         onClick={handleShowPeers} 
                         className="text-center cursor-pointer hover:bg-gray-100 rounded-lg px-4 transition"
                     >
                         <div className="font-bold text-lg text-black">{user.peersCount || 0}</div>
                         <div className="text-xs text-gray-500 flex items-center gap-1 justify-center">Peers <Users size={12}/></div>
                     </button>
                 </div>

                 <div className="flex justify-center gap-4 mt-8">
                     <button 
                        onClick={handleAction} 
                        disabled={user.connectionStatus === 'pending_sent'} 
                        className={`px-8 py-3 rounded-xl font-bold transition-all ${
                            user.connectionStatus === 'connected' ? 'bg-red-50 text-red-500 border border-red-200' : 
                            user.connectionStatus === 'pending_received' ? 'bg-indigo-600 text-white shadow-lg' : 
                            user.connectionStatus === 'pending_sent' ? 'bg-gray-300 text-gray-500' : 'bg-black text-white shadow-lg'
                        }`}
                     >
                        {user.connectionStatus === 'connected' ? 'Remove Peer' : 
                         user.connectionStatus === 'pending_sent' ? 'Request Sent' : 
                         user.connectionStatus === 'pending_received' ? 'Accept Request' : 'Connect'}
                     </button>
                     {user.connectionStatus === 'connected' && (
                        <button onClick={() => onMessage(userId)} className="p-3 bg-indigo-100 text-indigo-600 rounded-xl"><MessageCircle size={24} /></button>
                     )}
                 </div>

                 <div className="mt-10">
                     <h3 className="font-bold text-lg mb-4 text-black">Posts</h3>
                     {(user.connectionStatus === 'connected' || userId === user.userId) ? (
                         posts.length > 0 ? (
                             <div className="grid grid-cols-3 gap-1">
                                 {posts.map(p => (
                                     <div key={p._id} className="aspect-square bg-gray-200 overflow-hidden relative">
                                         { (p.type === 'video' || (p.image && (p.image.endsWith('.mp4') || p.image.endsWith('.mov')))) ? (
                                             <>
                                                <video src={p.image} className="w-full h-full object-cover pointer-events-none"/>
                                                <div className="absolute top-1 right-1"><VideoIcon size={12} className="text-white drop-shadow-md" /></div>
                                             </>
                                         ) : (
                                             p.image ? <img src={p.image} className="w-full h-full object-cover"/> : <div className="p-2 text-[8px] flex items-center justify-center h-full bg-white">{p.caption}</div>
                                         )}
                                     </div>
                                 ))}
                             </div>
                         ) : <div className="text-center text-gray-400 py-10">No posts shared yet.</div>
                     ) : (
                         <div className="text-center py-10 bg-gray-100 rounded-2xl">
                             <Lock size={32} className="mx-auto text-gray-400 mb-2"/>
                             <p className="text-gray-500 text-sm">Connect to see posts</p>
                         </div>
                     )}
                 </div>
             </div>

             {showPeersModal && (
                 <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4 animate-in fade-in">
                     <div className="bg-white rounded-3xl w-full max-w-sm max-h-[80vh] overflow-hidden flex flex-col shadow-2xl">
                         <div className="p-4 border-b flex justify-between items-center">
                             <h3 className="font-bold text-lg">Peers</h3>
                             <button onClick={() => setShowPeersModal(false)}><X size={20} className="text-gray-400 hover:text-black"/></button>
                         </div>
                         <div className="overflow-y-auto p-4 space-y-3">
                             {loadingPeers ? (
                                 <div className="text-center text-gray-400 py-8">Loading peers...</div>
                             ) : peersList.length === 0 ? (
                                 <div className="text-center text-gray-400 py-8">No peers yet.</div>
                             ) : (
                                 peersList.map(peer => (
                                     <div 
                                        key={peer._id} 
                                        onClick={() => { setShowPeersModal(false); onNavigate(peer.userId); }}
                                        className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-xl cursor-pointer transition"
                                     >
                                         <img src={peer.photo || "https://via.placeholder.com/40"} className="w-10 h-10 rounded-full object-cover" />
                                         <div>
                                             <div className="font-bold text-sm text-black">{peer.name}</div>
                                             <div className="text-xs text-gray-500">@{peer.username}</div>
                                         </div>
                                     </div>
                                 ))
                             )}
                         </div>
                     </div>
                 </div>
             )}
        </div>
    );
};
export default UserProfileView;