import React, { useState } from 'react';
import { apiRequest } from './services/api';
import { Shield } from 'lucide-react';

const Auth = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async () => {
        setLoading(true);
        setError("");
        const endpoint = isLogin ? '/auth/login' : '/auth/signup';
        const body = isLogin ? { email, password } : { email, password, name, username };

        const data = await apiRequest(endpoint, 'POST', body);
        
        if (data && data.token) {
            onLogin(data.token);
        } else {
            setError(data?.error || "Authentication failed.");
        }
        setLoading(false);
    };

    return (
        <div className="h-screen w-full bg-black flex items-center justify-center p-6">
            <div className="w-full max-w-sm bg-stone-900 border border-stone-800 p-8 rounded-3xl">
                <div className="flex justify-center mb-6"><Shield size={32} className="text-white"/></div>
                <h2 className="text-2xl font-bold text-white text-center mb-2">{isLogin ? "Welcome" : "Join"}</h2>
                {error && <div className="text-red-400 text-xs text-center mb-4">{error}</div>}
                <div className="space-y-3">
                    {!isLogin && <><input value={name} onChange={e => setName(e.target.value)} placeholder="Name" className="w-full p-3 rounded-xl bg-black text-white border-stone-800"/><input value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" className="w-full p-3 rounded-xl bg-black text-white border-stone-800"/></>}
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" className="w-full p-3 rounded-xl bg-black text-white border-stone-800"/>
                    <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="w-full p-3 rounded-xl bg-black text-white border-stone-800"/>
                </div>
                <button onClick={handleSubmit} disabled={loading} className="w-full mt-6 bg-white text-black font-bold py-3 rounded-xl">{loading ? "..." : (isLogin ? "Sign In" : "Sign Up")}</button>
                <button onClick={() => setIsLogin(!isLogin)} className="w-full mt-4 text-stone-500 text-sm">Switch to {isLogin ? "Sign Up" : "Sign In"}</button>
            </div>
        </div>
    );
};
export default Auth;