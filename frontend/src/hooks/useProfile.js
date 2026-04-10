import { useState, useEffect } from 'react';
import { apiRequest } from '../services/api';

export const useProfile = (userId, token) => {
    const [profile, setProfile] = useState(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    const refreshProfile = async () => {
        if (!userId || !token) return;
        setLoading(true);
        
        const [userData, userPosts] = await Promise.all([
            apiRequest(`/users/${userId}`, 'GET', null, token),
            apiRequest(`/posts/user/${userId}`, 'GET', null, token)
        ]);

        if (userData) setProfile(userData);
        if (userPosts) setPosts(userPosts);
        setLoading(false);
    };

    useEffect(() => {
        refreshProfile();
    }, [userId, token]);

    return { profile, posts, loading, refreshProfile };
};