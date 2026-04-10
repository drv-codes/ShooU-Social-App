import React, { useState } from 'react';
import { Shield, Zap, X } from 'lucide-react';

export const AnonSetupModal = ({ onClose, onComplete }) => {
    return (
        <div className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-stone-900 border border-white/10 w-full max-w-md rounded-3xl p-6 text-white shadow-2xl">
                <div className="flex justify-between items-center mb-2">
                    <h2 className="text-2xl font-bold">Create Anon ID</h2>
                    <button onClick={onClose}><X size={20} className="text-gray-500"/></button>
                </div>
                <p className="text-gray-400 text-sm mb-6">Before entering Vibe Mode, set up your hidden persona.</p>
                <div className="space-y-4">
                    <div>
                        <label className="text-xs uppercase text-gray-500 font-bold tracking-wider">Nickname</label>
                        <input type="text" placeholder="e.g. NeonRider" className="w-full bg-black/50 border border-white/10 rounded-xl p-3 mt-1 text-white outline-none focus:border-purple-500 transition" />
                    </div>
                    <div>
                        <label className="text-xs uppercase text-gray-500 font-bold tracking-wider">The Hook</label>
                        <textarea placeholder="e.g. I can beat anyone at Mario Kart." className="w-full bg-black/50 border border-white/10 rounded-xl p-3 mt-1 text-white h-20 outline-none focus:border-purple-500 transition" />
                    </div>
                </div>
                <button onClick={onComplete} className="w-full bg-white text-black font-bold py-3 rounded-xl mt-8 hover:bg-gray-200 transition">Enter Vibe Mode</button>
            </div>
        </div>
    );
};

export const AnonCard = ({ onConnect }) => {
    // Mock Data from your prototype
    const profile = {
        id: 'a1',
        nickname: 'StarGazer_99',
        gender: 'Female',
        traits: ['Creative', 'Introvert', 'Coffee Addict'],
        hook: "I know the best hidden spot on campus rooftop."
    };

    return (
        <div className="w-full max-w-sm mx-auto bg-gradient-to-br from-gray-900 to-black border border-purple-500/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden mt-10">
            <div className="absolute top-0 right-0 p-4 opacity-10 text-purple-500">
                <Shield size={120} />
            </div>
            
            <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                    <div className="bg-purple-900/40 px-3 py-1 rounded-full text-purple-300 text-xs font-mono border border-purple-500/20">
                        Match ID: #{profile.id.toUpperCase()}
                    </div>
                    <div className="text-gray-400 text-xs">{profile.gender}</div>
                </div>

                <h2 className="text-3xl font-bold text-white mb-2 font-mono">{profile.nickname}</h2>
                
                <div className="flex flex-wrap gap-2 mb-6">
                    {profile.traits.map(t => (
                        <span key={t} className="bg-white/10 text-white/80 text-xs px-2 py-1 rounded-md">
                            {t}
                        </span>
                    ))}
                </div>

                <div className="bg-white/5 p-4 rounded-xl border-l-2 border-purple-500 mb-8">
                    <p className="text-lg italic text-gray-300">"{profile.hook}"</p>
                </div>

                <button 
                    onClick={() => onConnect(profile)}
                    className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl font-bold text-white shadow-lg shadow-purple-900/50 active:scale-95 transition-transform flex items-center justify-center gap-2"
                >
                    <Zap size={20} fill="currentColor" />
                    Send Signal
                </button>
                <p className="text-center text-xs text-gray-500 mt-3">
                    Start with 5 messages to impress.
                </p>
            </div>
        </div>
    );
};