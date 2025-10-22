import axios from 'axios';

// Cache management constants
const CACHE_NAME = 'telemetron-api-cache';
const LOCALSTORAGE_PREFIX = 'api_cache_';

/**
 * Checks if the Cache API is supported in the current browser environment.
 * @returns {boolean} Returns `true` if the Cache API is supported, otherwise `false`.
 */
export const isCacheSupported = () => {
    return 'caches' in window && window.isSecureContext;
};

/**
 * Generates a unique cache key for an Axios request configuration.
 * @param {object} config - The Axios request configuration object.
 * @param {string} config.baseURL - The base URL of the request.
 * @param {string} config.url - The URL of the request.
 * @param {string} config.method - The HTTP method of the request.
 * @param {object} [config.params] - The URL parameters of the request.
 * @returns {string} A unique string to be used as a cache key.
 */
export const generateCacheKey = (config) => {
    const url = config.baseURL + config.url;
    const params = config.params ? JSON.stringify(config.params) : '';
    return `${config.method}-${url}-${params}`;
};

/**
 * Creates a `Request` object suitable for use with the Cache API from a cache key.
 * @param {string} cacheKey - The unique cache key generated for the request.
 * @returns {Request} A `Request` object that can be used for cache matching.
 */
const createCacheRequest = (cacheKey) => {
    // Extract the URL part from the cache key (remove the method prefix)
    const parts = cacheKey.split('-');
    const method = parts[0];
    
    // Handle URLs that might contain hyphens
    // Get everything after the method and before the params (which is the last part)
    const urlParts = parts.slice(1, parts.length - 1);
    const url = urlParts.join('-');
    
    const params = parts[parts.length - 1];
    
    // Create a unique URL for this request that's valid for Cache API
    return new Request(`${url}?cache_params=${encodeURIComponent(params)}&method=${method}`);
};

/**
 * Retrieves a cached response for a given cache key.
 * It first tries to use the Cache API and falls back to localStorage if not supported.
 * @param {string} cacheKey - The cache key for the response to retrieve.
 * @returns {Promise<object|null>} A promise that resolves to the cached response object (with `data` and `statusCode`) or `null` if not found or expired.
 */
export const getCachedResponse = async (cacheKey) => {
    try {
        if (isCacheSupported()) {
            const cache = await caches.open(CACHE_NAME);
            const request = createCacheRequest(cacheKey);
            const cachedResponse = await cache.match(request);
            
            if (cachedResponse) {
                const cacheData = await cachedResponse.json();
                const now = Date.now();
                
                if (cacheData.expiry && now < cacheData.expiry) {
                    return {
                        data: cacheData.response,
                        statusCode: cacheData.statusCode || 200 // Default to 200 for backward compatibility
                    };
                } else {
                    // Remove expired cache
                    await cache.delete(request);
                }
            }
        } else {
            // localStorage fallback
            return getLocalStorageCache(cacheKey);
        }
    } catch (error) {
        console.warn('Error reading from cache:', error);
    }
    return null;
};

/**
 * Stores a response in the cache.
 * It uses the Cache API if supported, otherwise falls back to localStorage.
 * @param {string} cacheKey - The unique key to store the response under.
 * @param {object} response - The response data to be cached.
 * @param {number} timeoutSeconds - The duration in seconds for which the cache is valid.
 * @param {number} [statusCode=200] - The HTTP status code of the response.
 * @returns {Promise<void>} A promise that resolves when the response has been cached.
 */
export const setCachedResponse = async (cacheKey, response, timeoutSeconds, statusCode = 200) => {
    if (!timeoutSeconds || timeoutSeconds <= 0) {
        return; // Don't cache if no valid timeout
    }
    
    try {
        if (isCacheSupported()) {
            const cache = await caches.open(CACHE_NAME);
            const expiry = Date.now() + (timeoutSeconds * 1000);
            const cacheData = {
                response: response,
                expiry: expiry,
                statusCode: statusCode
            };
            
            const cacheResponse = new Response(JSON.stringify(cacheData), {
                headers: { 'Content-Type': 'application/json' }
            });
            
            const request = createCacheRequest(cacheKey);
            await cache.put(request, cacheResponse);
        } else {
            // localStorage fallback
            setLocalStorageCache(cacheKey, response, timeoutSeconds, statusCode);
        }
    } catch (error) {
        console.warn('Error writing to cache:', error);
    }
};

/**
 * Retrieves a cached response from localStorage.
 * @param {string} cacheKey - The cache key for the response to retrieve.
 * @returns {object|null} The cached response object (with `data` and `statusCode`) or `null` if not found or expired.
 */
const getLocalStorageCache = (cacheKey) => {
    try {
        const cached = localStorage.getItem(`${LOCALSTORAGE_PREFIX}${cacheKey}`);
        if (cached) {
            const cacheData = JSON.parse(cached);
            if (Date.now() < cacheData.expiry) {
                return {
                    data: cacheData.response,
                    statusCode: cacheData.statusCode || 200 // Default to 200 for backward compatibility
                };
            } else {
                localStorage.removeItem(`${LOCALSTORAGE_PREFIX}${cacheKey}`);
            }
        }
    } catch (error) {
        console.warn('Error reading localStorage cache:', error);
    }
    return null;
};

/**
 * Stores a response in localStorage.
 * @param {string} cacheKey - The unique key to store the response under.
 * @param {object} response - The response data to be cached.
 * @param {number} timeoutSeconds - The duration in seconds for which the cache is valid.
 * @param {number} [statusCode=200] - The HTTP status code of the response.
 */
const setLocalStorageCache = (cacheKey, response, timeoutSeconds, statusCode = 200) => {
    try {
        const expiry = Date.now() + (timeoutSeconds * 1000);
        const cacheData = {
            response: response,
            expiry: expiry,
            statusCode: statusCode
        };
        localStorage.setItem(`${LOCALSTORAGE_PREFIX}${cacheKey}`, JSON.stringify(cacheData));
    } catch (error) {
        console.warn('localStorage cache failed:', error);
    }
};

/**
 * Clears all cached API responses from both the Cache API and localStorage.
 * @returns {Promise<void>} A promise that resolves when all caches have been cleared.
 */
export const clearAllCache = async () => {
    try {
        if (isCacheSupported()) {
            await caches.delete(CACHE_NAME);
        }
        
        // Clear localStorage cache as well
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
            if (key.startsWith(LOCALSTORAGE_PREFIX)) {
                localStorage.removeItem(key);
            }
        });
    } catch (error) {
        console.warn('Error clearing cache:', error);
    }
};
