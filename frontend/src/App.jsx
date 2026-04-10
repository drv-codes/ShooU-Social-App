import React, { useState, useEffect } from 'react';
import Auth from './Auth';
import { socket } from './services/socket';
import { LogOut, Grid, Users, Edit2, Image as ImageIcon, MessageCircle, X } from 'lucide-react';
import { apiRequest, uploadFile } from './services/api';

// Modules
import Header from './components/layout/Header';
import Navigation from './components/layout/Navigation';
import NotificationPanel from './components/layout/NotificationPanel';
import FeedPost from './components/feed/FeedPost';
import CreatePostModal from './components/feed/CreatePostModal';
import PostFocusModal from './components/feed/PostFocusModal';
import ConnectView from './components/connect/ConnectView';
import ChatList from './components/chat/ChatList';
import ChatWindow from './components/chat/ChatWindow';
import UserProfileView from './components/profile/UserProfileView';
import EditProfileModal from './components/profile/EditProfileModal';

const App = () => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [activeTab, setActiveTab] = useState('feed');
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Data State
  const [feedPosts, setFeedPosts] = useState([]); 
  const [myPosts, setMyPosts] = useState([]);
  const [connections, setConnections] = useState([]); 
  const [notifications, setNotifications] = useState([]);
  const [suggestions, setSuggestions] = useState([]); 
  
  // Chat Notification State
  const [unreadPerUser, setUnreadPerUser] = useState({}); 
  const [unreadMsgCount, setUnreadMsgCount] = useState(0); 
  const [toast, setToast] = useState(null); 

  // UI State
  const [viewingProfileId, setViewingProfileId] = useState(null);
  const [activeChatId, setActiveChatId] = useState(null);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [viewingPost, setViewingPost] = useState(null);
  const [textPostContent, setTextPostContent] = useState("");
  const [feedFilter, setFeedFilter] = useState('all');

  // ✅ NEW: State for "My Peers" Modal
  const [showMyPeersModal, setShowMyPeersModal] = useState(false);

  const handleLogin = (t) => { localStorage.setItem('token', t); setToken(t); };
  const logout = () => { localStorage.removeItem('token'); setToken(null); setCurrentUser(null); setIsLoading(false); };

  const refreshData = async () => {
      if (!token) { setIsLoading(false); return; }
      try {
          const meRes = await apiRequest('/me', 'GET', null, token);
          if (meRes && meRes.public) {
              setCurrentUser({ ...meRes.public, bio: meRes.public.bio || "No bio yet", userId: meRes.public.userId });
          } else { throw new Error("Invalid Session"); }

          const [feed, my, conn, sugg, notif] = await Promise.all([
              apiRequest('/feed', 'GET', null, token),
              apiRequest('/posts/my', 'GET', null, token),
              apiRequest('/connections', 'GET', null, token),
              apiRequest('/users/suggestions', 'GET', null, token),
              apiRequest('/notifications', 'GET', null, token)
          ]);

          if(feed) setFeedPosts(feed);
          if(my) setMyPosts(my);
          if(conn) setConnections(conn);
          if(sugg) setSuggestions(sugg);
          if(notif) setNotifications(notif);
      } catch (e) {
          console.error("Data Load Error:", e);
          logout();
      } finally { setIsLoading(false); }
  };

  useEffect(() => { refreshData(); }, [token]);

  const openChat = (userId) => {
      setActiveChatId(userId);
      setUnreadPerUser(prev => ({ ...prev, [userId]: 0 }));
      setToast(null);
      setActiveTab('chat');
  };

  useEffect(() => {
      if (!currentUser) return;
      socket.emit("join_room", String(currentUser.userId));
      
      const handleUpdate = () => {
          apiRequest('/notifications', 'GET', null, token).then(setNotifications);
          apiRequest('/connections', 'GET', null, token).then(setConnections);
      };

      const handleIncomingMessage = (msg) => {
          if (activeChatId !== msg.sender) {
              setUnreadPerUser(prev => ({ ...prev, [msg.sender]: (prev[msg.sender] || 0) + 1 }));
              if (activeTab !== 'chat') setUnreadMsgCount(prev => prev + 1);

              const sender = connections.find(c => c.userId === msg.sender);
              setToast({ senderName: sender ? sender.realName : "Someone", text: msg.text, senderId: msg.sender });
              setTimeout(() => setToast(null), 4000);
          }
      };

      socket.on("new_notification", handleUpdate);
      socket.on("receive_message", handleIncomingMessage);

      return () => {
          socket.off("new_notification", handleUpdate);
          socket.off("receive_message", handleIncomingMessage);
      };
  }, [currentUser, token, activeTab, activeChatId, connections]);

  const switchTab = (tab) => { setActiveTab(tab); if (tab === 'chat') setUnreadMsgCount(0); };
  const handleConnect = async (id) => { await apiRequest(`/connect/${id}`, 'POST', null, token); refreshData(); };
  const handleAccept = async (id) => { await apiRequest(`/connect/${id}/accept`, 'POST', null, token); refreshData(); };
  const handleRemove = async (id) => { await apiRequest(`/connect/${id}`, 'DELETE', null, token); refreshData(); };
  const handlePost = async (file, caption) => { await uploadFile(file, caption, token); refreshData(); };
  const handleTextPost = async () => { await apiRequest('/upload', 'POST', { caption: textPostContent }, token); setTextPostContent(""); refreshData(); };
  const handleOpenNotifs = async () => { if (!showNotifPanel) { setNotifications(prev => prev.map(n => ({ ...n, read: true }))); await apiRequest('/notifications/read', 'PUT', null, token); } setShowNotifPanel(!showNotifPanel); };

  const renderContent = () => {
      if (viewingProfileId) {
          return (
              <UserProfileView 
                  userId={viewingProfileId} 
                  token={token} 
                  onBack={() => setViewingProfileId(null)}
                  onConnect={handleConnect}
                  onAccept={handleAccept}
                  onRemove={handleRemove}
                  onNavigate={(id) => setViewingProfileId(id)}
                  onMessage={(id) => { openChat(id); setViewingProfileId(null); }}
              />
          );
      }

      if (activeTab === 'chat') return activeChatId ? <ChatWindow activeChatId={activeChatId} currentUserId={currentUser.userId} token={token} onBack={() => setActiveChatId(null)} /> : <ChatList connections={connections} onChatSelect={openChat} unreadCounts={unreadPerUser} />;
      if (activeTab === 'connect') return <ConnectView token={token} suggestions={suggestions} onProfileClick={setViewingProfileId} onConnect={handleConnect} onAccept={handleAccept} />;

      if (activeTab === 'feed') {
          const filtered = feedPosts.filter(p => feedFilter === 'all' ? true : feedFilter === 'posts' ? p.image : !p.image);
          return (
              <>
                  <div className="bg-white p-4 rounded-2xl shadow-sm mb-4 flex gap-3 items-center">
                      <img src={currentUser.photo || "https://via.placeholder.com/150"} className="w-10 h-10 rounded-full object-cover" />
                      <div className="flex-1 flex items-center bg-stone-100 rounded-full px-4 py-2">
                          <input value={textPostContent} onChange={e => setTextPostContent(e.target.value)} placeholder="Share a thought..." className="bg-transparent flex-1 outline-none text-sm" />
                          <div onClick={() => setShowCreatePost(true)} className="text-stone-400 cursor-pointer"><ImageIcon size={20} /></div>
                      </div>
                      {textPostContent && <button onClick={handleTextPost} className="bg-indigo-600 text-white px-4 py-2 rounded-full text-xs font-bold">Post</button>}
                  </div>
                  <div className="flex gap-2 mb-6">
                      {['all', 'posts', 'thoughts'].map(f => <button key={f} onClick={() => setFeedFilter(f)} className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize ${feedFilter === f ? 'bg-black text-white' : 'bg-white border text-gray-500'}`}>{f}</button>)}
                  </div>
                  {filtered.map(post => <FeedPost key={post._id} post={post} currentUserId={currentUser.userId} token={token} onDelete={refreshData} onProfileClick={(id) => setViewingProfileId(id)} />)}
              </>
          );
      }

      if (activeTab === 'profile') {
          return (
              <div className="text-center pt-6 relative">
                  <div className="relative inline-block">
                      <img src={currentUser.photo || "https://via.placeholder.com/150"} className="w-24 h-24 rounded-full mx-auto border-4 border-white shadow-sm object-cover" />
                      <button onClick={() => setShowEditProfile(true)} className="absolute bottom-0 right-0 bg-black text-white p-2 rounded-full border border-white hover:bg-stone-800 transition"><Edit2 size={12}/></button>
                  </div>
                  <h2 className="text-xl font-bold mt-2">{currentUser.name}</h2>
                  <p className="text-stone-500 text-sm">@{currentUser.username}</p>
                  
                  <div className="flex justify-center gap-8 my-6 border-b pb-6">
                      <div className="text-center">
                          <div className="font-bold text-lg">{myPosts.length}</div>
                          <div className="text-xs opacity-50 flex gap-1 justify-center">Posts <Grid size={12}/></div>
                      </div>
                      
                      {/* ✅ CLICKABLE MY PEERS */}
                      <div 
                          onClick={() => setShowMyPeersModal(true)}
                          className="text-center cursor-pointer hover:bg-gray-100 rounded-lg px-4 transition select-none"
                      >
                          <div className="font-bold text-lg">{connections.length}</div>
                          <div className="text-xs opacity-50 flex gap-1 justify-center">Peers <Users size={12}/></div>
                      </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1">
                      {myPosts.map(p => <div key={p._id} className="aspect-square bg-gray-200 overflow-hidden relative" onClick={() => setViewingPost(p)}>{p.image ? ( (p.type === 'video' || p.image.endsWith('.mp4')) ? <video src={p.image} className="w-full h-full object-cover"/> : <img src={p.image} className="w-full h-full object-cover"/> ) : <div className="p-2 text-[8px] text-center flex items-center justify-center h-full bg-white">{p.caption}</div>}</div>)}
                  </div>
                  <button onClick={logout} className="mt-12 text-red-500 text-sm flex items-center justify-center gap-2 w-full"><LogOut size={16}/> Logout</button>

                  {/* ✅ MY PEERS MODAL */}
                  {showMyPeersModal && (
                    <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4 animate-in fade-in">
                        <div className="bg-white rounded-3xl w-full max-w-sm max-h-[80vh] overflow-hidden flex flex-col shadow-2xl relative">
                            <div className="p-4 border-b flex justify-between items-center bg-white">
                                <h3 className="font-bold text-lg text-black">My Peers</h3>
                                <button onClick={() => setShowMyPeersModal(false)}><X size={20} className="text-gray-400 hover:text-black"/></button>
                            </div>
                            <div className="overflow-y-auto p-4 space-y-3 bg-white">
                                {connections.length === 0 ? (
                                    <div className="text-center text-gray-400 py-8">No peers yet.</div>
                                ) : (
                                    connections.map(peer => (
                                        <div 
                                          key={peer._id} 
                                          onClick={() => { setShowMyPeersModal(false); setViewingProfileId(peer.userId); }}
                                          className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-xl cursor-pointer transition border border-transparent hover:border-gray-100"
                                        >
                                            <img src={peer.realAvatar || "https://via.placeholder.com/40"} className="w-10 h-10 rounded-full object-cover" />
                                            <div>
                                                <div className="font-bold text-sm text-black">{peer.realName}</div>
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
      }
      return null;
  };

  if (!token) return <Auth onLogin={handleLogin} />;
  if (isLoading) return <div className="h-screen bg-stone-50 flex items-center justify-center text-stone-400">Loading...</div>;
  if (!currentUser) return <Auth onLogin={handleLogin} />;

  return (
    <div className="h-screen w-full bg-stone-50 font-sans overflow-hidden">
        {!(activeTab === 'chat' && activeChatId) && <Header mode="velvet" toggleMode={()=>{}} notifications={notifications} onOpenNotifs={handleOpenNotifs} />}
        {toast && <div onClick={() => openChat(toast.senderId)} className="fixed top-20 left-4 right-4 bg-white/95 backdrop-blur-md shadow-2xl p-4 rounded-2xl border border-stone-100 z-[100] animate-in slide-in-from-top cursor-pointer flex items-center gap-4"><div className="bg-indigo-100 p-2 rounded-full text-indigo-600"><MessageCircle size={20} /></div><div className="flex-1"><div className="font-bold text-sm text-black">{toast.senderName}</div><div className="text-xs text-gray-500 truncate">{toast.text}</div></div><button onClick={(e) => { e.stopPropagation(); setToast(null); }} className="p-1 hover:bg-gray-100 rounded-full text-gray-400"><X size={16} /></button></div>}
        {showCreatePost && <CreatePostModal onClose={() => setShowCreatePost(false)} onUpload={handlePost} />}
        {showEditProfile && <EditProfileModal user={currentUser} token={token} onClose={() => setShowEditProfile(false)} onUpdate={refreshData} />}
        {viewingPost && <PostFocusModal post={viewingPost} currentUser={currentUser} token={token} onClose={() => setViewingPost(null)} onDelete={refreshData} />}
        {showNotifPanel && <NotificationPanel notifications={notifications} onClose={() => setShowNotifPanel(false)} onAccept={handleAccept} />}
        <div className="h-full overflow-y-auto pb-24 pt-20 px-4 max-w-md mx-auto">{renderContent()}</div>
        {!(activeTab === 'chat' && activeChatId) && <Navigation activeTab={activeTab} setActiveTab={switchTab} unreadCount={unreadMsgCount} />}
    </div>
  );
};
export default App;