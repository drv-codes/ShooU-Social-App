import React, { useState } from 'react';
import { Heart, MessageCircle, MoreHorizontal, Trash2 } from 'lucide-react';
import { apiRequest } from '../../services/api';

const FeedPost = ({ post, currentUserId, token, onDelete, onProfileClick }) => {
    const [liked, setLiked] = useState(post.isLiked);
    const [likesCount, setLikesCount] = useState(post.likes.length);
    const [showMenu, setShowMenu] = useState(false);

    const handleLike = async () => {
        const newLiked = !liked;
        setLiked(newLiked);
        setLikesCount(prev => newLiked ? prev + 1 : prev - 1);
        await apiRequest(`/posts/${post._id}/like`, 'PUT', null, token);
    };

    const handleDelete = async () => {
        if(confirm("Delete this post?")) {
            await apiRequest(`/posts/${post._id}`, 'DELETE', null, token);
            onDelete(); // Refresh feed
        }
    };

    const isVideo = post.type === 'video' || (post.image && (post.image.endsWith('.mp4') || post.image.endsWith('.mov')));

    return (
        <div className="bg-white p-4 rounded-2xl shadow-sm mb-4 border border-stone-100">
            {/* ✅ CLICKABLE HEADER */}
            <div className="flex justify-between items-start mb-3">
                <div 
                    onClick={() => onProfileClick(post.userId)} 
                    className="flex items-center gap-3 cursor-pointer group"
                >
                    <img 
                        src={post.user?.avatar || "https://via.placeholder.com/150"} 
                        className="w-10 h-10 rounded-full object-cover border border-gray-200 group-hover:opacity-80 transition" 
                    />
                    <div>
                        <div className="font-bold text-sm text-black group-hover:text-indigo-600 transition">
                            {post.user?.name || "Unknown"}
                        </div>
                        <div className="text-xs text-stone-400">
                            {new Date(post.time).toLocaleDateString()}
                        </div>
                    </div>
                </div>

                {/* Menu */}
                <div className="relative">
                    <button onClick={() => setShowMenu(!showMenu)} className="text-stone-400 p-1">
                        <MoreHorizontal size={20} />
                    </button>
                    {showMenu && post.userId === currentUserId && (
                        <div className="absolute right-0 top-8 bg-white shadow-lg border rounded-xl p-2 z-10 w-32 animate-in fade-in">
                            <button onClick={handleDelete} className="flex items-center gap-2 text-red-500 text-sm p-2 hover:bg-red-50 w-full rounded-lg">
                                <Trash2 size={14}/> Delete
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Caption */}
            {post.caption && <p className="text-sm text-stone-800 mb-3 px-1">{post.caption}</p>}

            {/* Media */}
            {post.image && (
                <div className="rounded-xl overflow-hidden mb-4 bg-black border border-stone-100">
                    {isVideo ? (
                        <video src={post.image} controls className="w-full max-h-96 object-contain" />
                    ) : (
                        <img src={post.image} className="w-full max-h-96 object-contain" />
                    )}
                </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-6 px-1">
                <button onClick={handleLike} className="flex items-center gap-2 group">
                    <Heart size={22} className={`transition-all ${liked ? 'fill-red-500 text-red-500 scale-110' : 'text-stone-400 group-hover:text-red-400'}`} />
                    <span className={`text-sm font-bold ${liked ? 'text-red-500' : 'text-stone-500'}`}>{likesCount}</span>
                </button>
                <button className="flex items-center gap-2 group">
                    <MessageCircle size={22} className="text-stone-400 group-hover:text-indigo-500 transition-colors" />
                    <span className="text-sm font-bold text-stone-500">{post.comments?.length || 0}</span>
                </button>
            </div>
        </div>
    );
};

export default FeedPost;