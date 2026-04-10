import React from 'react';
import { ArrowLeft } from 'lucide-react';
import FeedPost from './FeedPost';

const PostFocusModal = ({ post, currentUser, token, onClose, onDelete }) => {
    if (!post) return null;
    return (
        <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col animate-in fade-in duration-200">
            <div className="p-4 flex items-center gap-4 text-white border-b border-stone-800">
                <button onClick={onClose}><ArrowLeft size={24}/></button>
                <span className="font-bold">Post</span>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
                <FeedPost post={post} currentUserId={currentUser.userId} token={token} onDelete={(id) => { onDelete(id); onClose(); }} />
            </div>
        </div>
    );
};
export default PostFocusModal;