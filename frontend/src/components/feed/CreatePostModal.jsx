import React, { useState, useRef } from 'react';
import { X, Image as ImageIcon, Edit2 } from 'lucide-react';

const CreatePostModal = ({ onClose, onUpload }) => {
    const [file, setFile] = useState(null);
    const [caption, setCaption] = useState("");
    const [preview, setPreview] = useState(null);
    const [isVideo, setIsVideo] = useState(false);
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef(null);

    const handleFile = (e) => {
        const f = e.target.files[0];
        if (f) {
            setFile(f);
            setPreview(URL.createObjectURL(f));
            setIsVideo(f.type.startsWith('video/'));
        }
    };

    const handlePost = async () => {
        if (!file && !caption) return;
        setLoading(true);
        await onUpload(file, caption);
        setLoading(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] bg-black/90 flex flex-col p-4">
            <div className="flex justify-between items-center mb-4 text-white">
                <button onClick={onClose}><X size={24}/></button>
                <span className="font-bold">New Post</span>
                <button onClick={handlePost} disabled={loading} className="text-indigo-400 font-bold disabled:opacity-50">{loading ? 'Posting...' : 'Share'}</button>
            </div>
            <div className="flex-1 bg-stone-900 rounded-2xl overflow-hidden relative flex items-center justify-center border border-stone-800">
                {preview ? (isVideo ? <video src={preview} controls className="w-full h-full object-contain" /> : <img src={preview} className="w-full h-full object-contain" />) : (
                    <div onClick={() => fileInputRef.current.click()} className="text-center cursor-pointer">
                        <ImageIcon size={48} className="mx-auto text-stone-600 mb-2"/>
                        <p className="text-stone-500 text-sm">Select photo or video</p>
                    </div>
                )}
            </div>
            {preview && <div className="mt-2 flex justify-end"><button onClick={() => fileInputRef.current.click()} className="text-xs text-stone-400 flex items-center gap-1"><Edit2 size={12}/> Change File</button></div>}
            <input type="file" ref={fileInputRef} onChange={handleFile} accept="image/*,video/*" className="hidden" />
            <div className="mt-4"><textarea value={caption} onChange={e => setCaption(e.target.value)} placeholder="Caption..." className="w-full bg-stone-900 text-white p-4 rounded-xl outline-none" /></div>
        </div>
    );
};
export default CreatePostModal;