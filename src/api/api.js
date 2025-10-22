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

/**
 * Sets a global function for displaying messages to the user.
 * This is used to allow the API layer to trigger UI messages.
 * @param {function} addMessage - The function to be called for displaying messages.
 * It should accept an object with 'type' and 'text' properties.
 */
export const setGlobalAddMessage = (addMessage) => {
    globalAddMessage = addMessage;
};

// Improvements for src/api/api.js

/**
 * Handles API errors in a standardized way.
 * Logs the error and returns a structured error response.
 * @param {Error} error - The error object caught from an API call.
 * @param {string} endpoint - The API endpoint where the error occurred.
 * @returns {object} An object representing the error response.
 */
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

/**
 * Clears the entire API response cache.
 * This is an alias for the `clearAllCache` function from `cache.js`.
 */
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

/**
 * Performs a GET request to the specified endpoint.
 * @param {string} endpoint - The API endpoint to send the GET request to.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
const getData = async (endpoint) => {
    try {
        const response = await api.get(endpoint);
        return response;
    } catch (error) {
        return handleApiError(error, endpoint);
    }
};

/**
 * Performs a PUT request to the specified endpoint.
 * @param {string} endpoint - The API endpoint to send the PUT request to.
 * @param {object} payload - The data to send in the request body.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
const putData = async (endpoint, payload) => {
    try {
        return await api.put(endpoint, payload);
    } catch (error) {
        return handleApiError(error, endpoint);
    }
};

/**
 * Performs a POST request to the specified endpoint.
 * @param {string} endpoint - The API endpoint to send the POST request to.
 * @param {object} payload - The data to send in the request body.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
const postData = async (endpoint, payload) => {
    try {
        return await api.post(endpoint, payload);
    } catch (error) {
        console.error(endpoint, 'Error posting data:', error);
        return error.response;
    }
};

/**
 * Performs a DELETE request to the specified endpoint.
 * @param {string} endpoint - The API endpoint to send the DELETE request to.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
const deleteData = async (endpoint) => {
    try {
        return await api.delete(endpoint);
    } catch (error) {
        console.error(endpoint, 'Error deleting data:', error);
        return error.response;
    }
};

/**
 * Logs in a user.
 * @param {object} data - The user's login credentials.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
export const login = async (data) => {
    console.log("Login data: ", data);
    const response = await postData('/login', data);

    if (response.data && response.data.access_token) {
        localStorage.setItem('token', response.data.access_token);
        console.log("Token stored: ", response.data.access_token);
    }

    return response;
};

/**
 * Fetches the current user's identity.
 * @returns {Promise<object|null>} A promise that resolves with the user object, or null if not found.
 */
export const identity = async () => {
    const response = await getData('/id');
    if (response && response.data && response.data.user) {
        return response.data.user;
    } else {
        return null;
    }
};

/**
 * Logs out the current user.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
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

/**
 * Changes the theme for the current user.
 * @param {object} data - The theme data to be saved.
 * @returns {Promise<object|null>} A promise that resolves with the updated user object, or null on failure.
 */
export const changeTheme = async (data) => {
    const response = await postData('/change_theme', data);
    if (response && response.request && response.request.status === 200) {
        return response.data.user;
    } else {
        return null;
    }
};

/**
 * Edits the details of the current user.
 * @param {object} data - The user details to be updated.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
export const editDetails = async (data) => {
    const response = await postData('/change_user_details', data);
    return response;
};

/**
 * Changes the password for the current user.
 * @param {object} data - The new password data.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
export const changePassword = async (data) => {
    const response = await postData('/change_password', data);
    return response;
};

/**
 * Fetches a list of all users.
 * @returns {Promise<object>} A promise that resolves with the response from the API containing the list of users.
 */
export const getUsers = async () => {
    const response = await getData('/get_users');
    return response;
};

/**
 * Fetches a single user by their ID.
 * @param {string} id - The ID of the user to fetch.
 * @returns {Promise<object>} A promise that resolves with the response from the API containing the user data.
 */
export const getUser = async (id) => {
    const response = await getData('/get_user/' + id);
    return response;
};

/**
 * Edits a user's details.
 * @param {string} id - The ID of the user to edit.
 * @param {object} data - The updated user data.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
export const editUser = async (id, data) => {
    const response = await postData('/edit_user/' + id, data);
    return response;
};

/**
 * Adds a new user.
 * @param {object} data - The data for the new user.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
export const addUser = async (data) => {
    const response = await postData('/add_user', data);
    return response;
};

/**
 * Fetches all logs.
 * @returns {Promise<object>} A promise that resolves with the response from the API containing the logs.
 */
export const getLogs = async () => {
    const response = await getData('/get_logs');
    return response;
};

/**
 * Deletes a single log by its ID.
 * @param {string} id - The ID of the log to delete.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
export const deleteLog = async (id) => {
    const response = await deleteData('/delete_log/' + id);
    return response;
};

/**
 * Deletes all logs.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
export const deleteAllLogs = async () => {
    const response = await deleteData('/delete_all_logs');
    return response;
};

/**
 * Fetches usage statistics.
 * @returns {Promise<object>} A promise that resolves with the response from the API containing usage data.
 */
export const getUsage = async () => {
    const response = await getData('/get_usage');
    return response;
};

/**
 * Fetches a list of all devices.
 * @returns {Promise<object>} A promise that resolves with the response from the API containing the list of devices.
 */
export const getDevices = async () => {
    const response = await getData('/device');
    return response;
};

/**
 * Updates devices.
 * @param {object} data - The data for the devices to be updated.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
export const updateDevices = async (data) => {
    const response = await putData('/device', data);
    return response;
};

/**
 * Fetches a list of all tracks.
 * @returns {Promise<object>} A promise that resolves with the response from the API containing the list of tracks.
 */
export const getTracks = async () => {
    const response = await getData('/track');
    return response;
};

/**
 * Deletes a track by its ID.
 * @param {string} id - The ID of the track to delete.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
export const deleteTrack = async (id) => {
    const response = await deleteData('/track/' + id);
    return response;
};

/**
 * Fetches a single track by its ID.
 * @param {string} id - The ID of the track to fetch.
 * @returns {Promise<object>} A promise that resolves with the response from the API containing the track data.
 */
export const getTrack = async (id) => {
    const response = await getData('/track/' + id);
    return response;
};

/**
 * Fetches the GPX file for a track.
 * @param {string} id - The ID of the track to fetch the GPX file for.
 * @returns {Promise<object>} A promise that resolves with the response from the API containing the GPX file.
 */
export const getTrackGPX = async (id) => {
    try {
        const response = await api.get(`/track/${id}?file=true`);
        return response;
    } catch (error) {
        console.error('Error fetching GPX:', error);
        return handleApiError(error, `/track/${id}`);
    }
};

/**
 * Creates a new track.
 * @param {object} track - The track data.
 * @param {File} file - The GPX file for the track.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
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

/**
 * Fetches a list of all sessions.
 * @returns {Promise<object>} A promise that resolves with the response from the API containing the list of sessions.
 */
export const getSessions = async () => {
    const response = await getData('/session');
    return response;
};

/**
 * Fetches a single session by its ID.
 * @param {string} id - The ID of the session to fetch.
 * @returns {Promise<object>} A promise that resolves with the response from the API containing the session data.
 */
export const getSession = async (id) => {
    const response = await getData('/session/' + id);
    return response;
};

/**
 * Creates a new session.
 * @param {object} data - The data for the new session.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
export const createSession = async (data) => {
    const response = await postData('/session', data);
    return response;
};

/**
 * Creates a new live session.
 * @param {object} data - The data for the new live session.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
export const createLiveSession = async (data) => {
    const response = await postData('/live_session', data);
    return response;
};

/**
 * Deletes a session by its ID.
 * @param {string} id - The ID of the session to delete.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
export const deleteSession = async (id) => {
    const response = await deleteData('/session/' + id);
    return response;
};

/**
 * Fetches the current live session.
 * @returns {Promise<object>} A promise that resolves with the response from the API containing the live session data.
 */
export const getLiveSession = async () => {
    const response = await getData('/live_session');
    return response;
};

/**
 * Updates the current live session.
 * @param {object} data - The data to update the live session with.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
export const putLiveSession = async (data) => {
    const response = await putData('/live_session', data);
    return response;
};

/**
 * Connects to the live stream for real-time updates.
 * @param {function} updateSession - Callback function to update the session state.
 * @param {function} setSession - Callback function to set the session state.
 * @param {object} session - The current session object.
 * @param {function} addMessage - Callback function to display messages to the user.
 * @param {function} setLiveData - Callback function to set live data.
 * @param {function} onError - Callback function to handle errors.
 * @returns {function} A function to disconnect from the event stream.
 */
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

/**
 * Deletes the current live session.
 * @returns {Promise<object>} A promise that resolves with the response from the API.
 */
export const deleteLiveSession = async () => {
    const response = await deleteData('/live_session');
    return response;
}