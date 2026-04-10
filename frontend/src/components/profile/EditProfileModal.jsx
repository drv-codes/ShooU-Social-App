import React, { useState } from 'react';

const EditProfileModal = ({ user, token, onClose, onUpdate }) => {
    const [name, setName] = useState(user.realName);
    const [bio, setBio] = useState(user.bio || "");
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        setLoading(true);
        const formData = new FormData();
        formData.append('name', name);
        formData.append('bio', bio);
        if (file) formData.append('photo', file);

        const res = await fetch('http://localhost:5001/api/me/public', {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });
        
        const updatedData = await res.json();
        await onUpdate(updatedData);
        setLoading(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-sm rounded-3xl p-6">
                <h2 className="text-xl font-bold mb-4 text-black">Edit Profile</h2>
                <div className="space-y-4">
                    <div className="flex justify-center">
                        <div className="w-20 h-20 rounded-full bg-gray-200 overflow-hidden relative">
                            <img src={file ? URL.createObjectURL(file) : user.realAvatar} className="w-full h-full object-cover" />
                            <input type="file" onChange={e => setFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
                        </div>
                    </div>
                    <input value={name} onChange={e => setName(e.target.value)} placeholder="Name" className="w-full bg-gray-100 p-3 rounded-xl outline-none" />
                    <textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="Bio" className="w-full bg-gray-100 p-3 rounded-xl h-24 outline-none" />
                    <button onClick={handleSave} disabled={loading} className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold">
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button onClick={onClose} className="w-full text-gray-500 py-2">Cancel</button>
                </div>
            </div>
        </div>
    );
};
export default EditProfileModal;