import { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';
import { socket } from '../services/socket';

export const useAuth = () => {
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const login = (newToken) => {
        localStorage.setItem('token', newToken);
        setToken(newToken);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setCurrentUser(null);
        setLoading(false); // ✅ Ensure loading stops
    };

    useEffect(() => {
        const loadUser = async () => {
            if (!token) {
                setLoading(false);
                return;
            }
            
            // Try to fetch profile
            const data = await apiRequest('/me', 'GET', null, token);
            
            if (data && data.public) {
                setCurrentUser({ ...data.public, bio: data.public.bio || "No bio yet", userId: data.public.userId });
                // Connect socket
                socket.emit("join_room", String(data.public.userId));
            } else {
                // ✅ Token is invalid or server error -> Log out to fix white screen
                console.log("Session invalid, logging out");
                logout();
            }
            setLoading(false);
        };
        loadUser();
    }, [token]);

    return { token, currentUser, loading, login, logout };
};