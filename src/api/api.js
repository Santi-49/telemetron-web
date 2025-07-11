import axios from 'axios';
import { string } from 'prop-types';
import { 
    generateCacheKey, 
    getCachedResponse, 
    setCachedResponse, 
    clearAllCache 
} from './cache';
import e from 'cors';

// Add a global variable to store addMessage
let globalAddMessage = null;

// Function to set the global addMessage
export const setGlobalAddMessage = (addMessage) => {
    globalAddMessage = addMessage;
};

// Improvements for src/api/api.js

// 1. Use a more robust error handling system
const handleApiError = (error, endpoint) => {
    console.error(`Error in ${endpoint}:`, error);
    if (!error.response) {
        return { 
            status: 503, 
            data: { message: 'Server is offline or unreachable' } 
        };
    }
    return error.response;
};

// 2. Add request timeout
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    timeout: 30000 // 10 second timeout
});

// Export cache management function for external use
export const clearApiCache = clearAllCache;

// Add a request interceptor to include the token in the headers
api.interceptors.request.use(async config => {
    // Skip adding authorization header for login requests
    if (config.url === '/login') {
        return config;
    }

    // Check for cached response for GET requests only
    if (config.method === 'get') {
        const cacheKey = generateCacheKey(config);
        const cachedResponse = await getCachedResponse(cacheKey);
        
        // If we have a valid cached response, use it
        if (cachedResponse) {
            // Return a promise that resolves with the cached response
            // Note: We use a special property to identify this as a cached response
            return Promise.reject({
                cached: true,
                response: cachedResponse.data,
                statusCode: cachedResponse.statusCode
            });
        }
    }
    
    // Add token to request headers if available
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
}, error => {
    return Promise.reject(error);
});

// Update the response interceptor to handle response logic
api.interceptors.response.use(async response => {
    const data = response.data;

    // Check if this response should be cached
    const cacheTimeout = response.headers['api-cache'];
    if (cacheTimeout && response.config.method === 'get') {
        const timeoutSeconds = parseInt(cacheTimeout);
        if (!isNaN(timeoutSeconds) && timeoutSeconds > 0) {
            const cacheKey = generateCacheKey(response.config);
            await setCachedResponse(cacheKey, response.data, timeoutSeconds, response.status);
        }
    }

    // Handle messages if the API returned one
    if (data && data.type && globalAddMessage) {
        globalAddMessage({ type: data.type, text: data.message });
    } else if (!data) {
        console.error('No data received: server internal error', response);
        if (globalAddMessage) {
            globalAddMessage({ type: 'danger', text: 'Server internal error' });
        }
    }

    return response;
}, error => {
    // Handle cached responses - this is our custom flow for cache hits
    if (error.cached && error.response) {
        return Promise.resolve({ 
            data: error.response, 
            cached: true, 
            status: error.statusCode || 200 
        });
    }

    // Handle connection and auth errors
    if (!error.response) {
        console.error('Server is offline or unreachable.');
        if (globalAddMessage) {
            globalAddMessage({ type: 'danger', text: 'Could not connect to the server' });
        }
    } else if (error.response.status === 401 && error.response.data.msg === "Token has expired") {
        console.warn('Token has expired. Removing from local storage.');
        localStorage.removeItem('token');
        // Clear cache when token expires
        clearAllCache();
    } else if (error.response && error.response.data && error.response.data.error && globalAddMessage) {
        globalAddMessage({ type: 'info', text: error.response.data.error });
    }
    
    return Promise.reject(error);
});

const getData = async (endpoint) => {
    try {
        const response = await api.get(endpoint);
        return response;
    } catch (error) {
        return handleApiError(error, endpoint);
    }
};

const putData = async (endpoint, payload) => {
    try {
        return await api.put(endpoint, payload);
    } catch (error) {
        return handleApiError(error, endpoint);
    }
};

const postData = async (endpoint, payload) => {
    try {
        return await api.post(endpoint, payload);
    } catch (error) {
        console.error(endpoint, 'Error posting data:', error);
        return error.response;
    }
};

const deleteData = async (endpoint) => {
    try {
        return await api.delete(endpoint);
    } catch (error) {
        console.error(endpoint, 'Error deleting data:', error);
        return error.response;
    }
};

export const login = async (data) => {
    console.log("Login data: ", data);
    const response = await postData('/login', data);

    if (response.data && response.data.access_token) {
        localStorage.setItem('token', response.data.access_token);
        console.log("Token stored: ", response.data.access_token);
    }

    return response;
};

export const identity = async () => {
    const response = await getData('/id');
    if (response && response.data && response.data.user) {
        return response.data.user;
    } else {
        return null;
    }
};

export const logout = async () => {
    try {
        const response = await api.post('/logout');
        localStorage.removeItem('token');
        
        // Clear all cached API responses
        await clearAllCache();
        
        // Reset axios defaults to clear any cached headers
        delete api.defaults.headers.common['Authorization'];
        
        return response;
    } catch (error) {
        console.error('Logout error:', error);
        // Still remove token and clear caches even if logout request fails
        localStorage.removeItem('token');
        await clearAllCache();
        
        return handleApiError(error, '/logout');
    }
};

export const changeTheme = async (data) => {
    const response = await postData('/change_theme', data);
    if (response && response.request && response.request.status === 200) {
        return response.data.user;
    } else {
        return null;
    }
};

export const editDetails = async (data) => {
    const response = await postData('/change_user_details', data);
    return response;
};

export const changePassword = async (data) => {
    const response = await postData('/change_password', data);
    return response;
};

export const getUsers = async () => {
    const response = await getData('/get_users');
    return response;
};

export const getUser = async (id) => {
    const response = await getData('/get_user/' + id);
    return response;
};

export const editUser = async (id, data) => {
    const response = await postData('/edit_user/' + id, data);
    return response;
};

export const addUser = async (data) => {
    const response = await postData('/add_user', data);
    return response;
};

export const getLogs = async () => {
    const response = await getData('/get_logs');
    return response;
};

export const deleteLog = async (id) => {
    const response = await deleteData('/delete_log/' + id);
    return response;
};

export const deleteAllLogs = async () => {
    const response = await deleteData('/delete_all_logs');
    return response;
};

export const getUsage = async () => {
    const response = await getData('/get_usage');
    return response;
};

export const getDevices = async () => {
    const response = await getData('/device');
    return response;
};

export const updateDevices = async (data) => {
    const response = await putData('/device', data);
    return response;
};

export const getTracks = async () => {
    const response = await getData('/track');
    return response;
};

export const deleteTrack = async (id) => {
    const response = await deleteData('/track/' + id);
    return response;
};

export const getTrack = async (id) => {
    const response = await getData('/track/' + id);
    return response;
};

export const getTrackGPX = async (id) => {
    try {
        const response = await api.get(`/track/${id}?file=true`);
        return response;
    } catch (error) {
        console.error('Error fetching GPX:', error);
        return handleApiError(error, `/track/${id}`);
    }
};

export const postTrack = async (track, file) => {
    const formData = new FormData();
    formData.append('name', track.name);
    formData.append('location', track.location);
    if (track.checkpoints) {
        formData.append('checkpoints', JSON.stringify(track.checkpoints));
    }
    if (track.sectors) {
        formData.append('sectors', JSON.stringify(track.sectors));
    }
    formData.append('file', file);
    try {
        const response = await api.post('/track', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response;
    } catch (error) {
        console.error('Error posting track:', error);
        return handleApiError(error, '/track');
    }
};

export const getSessions = async () => {
    const response = await getData('/session');
    return response;
};

export const getSession = async (id) => {
    const response = await getData('/session/' + id);
    return response;
};

export const createSession = async (data) => {
    const response = await postData('/session', data);
    return response;
};

export const createLiveSession = async (data) => {
    const response = await postData('/live_session', data);
    return response;
};

export const deleteSession = async (id) => {
    const response = await deleteData('/session/' + id);
    return response;
};

export const getLiveSession = async () => {
    const response = await getData('/live_session');
    return response;
};

export const putLiveSession = async (data) => {
    const response = await putData('/live_session', data);
    return response;
};

export const connectStream = (updateSession, setSession, session, addMessage, setLiveData, onError) => {
    const eventSource = new EventSource(import.meta.env.VITE_API_URL + '/live_stream');

    eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        console.log('EventSource message:', data);
        if (data.event && updateSession) {
            updateSession(data.event, data.payload || {}, setSession, session, addMessage, setLiveData);
        }
    };

    eventSource.onerror = (error) => {
        console.error('EventSource error:', error);
        if (onError) {
            onError(error);
        }
        eventSource.close();
    };

    // Return disconnect function for cleanup
    return () => {
        eventSource.close();
        console.log('EventSource connection closed');
    };
};

export const deleteLiveSession = async () => {
    const response = await deleteData('/live_session');
    return response;
}