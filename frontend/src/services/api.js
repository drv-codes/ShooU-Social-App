const BASE_URL = 'http://localhost:5001/api';

export const apiRequest = async (endpoint, method = 'GET', body = null, token = null) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const config = {
        method,
        headers,
        body: body ? JSON.stringify(body) : null
    };

    try {
        const res = await fetch(`${BASE_URL}${endpoint}`, config);
        const data = await res.json();
        
        // Even if status is 400/500, return data so Auth.jsx can show the error message
        return data; 
    } catch (err) {
        console.error("API Request Failed:", err);
        return { error: "Connection Error. Check Backend Console." };
    }
};

export const uploadFile = async (file, caption, token) => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('caption', caption);

    const res = await fetch(`${BASE_URL}/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
    });
    return await res.json();
};

// ... existing imports and functions

// ✅ NEW HELPER: Upload Chat Image
export const uploadChatImage = async (file, token) => {
    const formData = new FormData();
    formData.append('image', file);

    try {
        const res = await fetch(`${BASE_URL}/chat/upload`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` },
            body: formData
        });
        return await res.json();
    } catch (e) {
        return { error: "Upload failed" };
    }
};