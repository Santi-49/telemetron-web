import axios from 'axios';

// Cache management constants
const CACHE_NAME = 'telemetron-api-cache';
const LOCALSTORAGE_PREFIX = 'api_cache_';

/**
 * Checks if Cache API is supported in the current environment
 * @returns {boolean} True if Cache API is supported
 */
export const isCacheSupported = () => {
    return 'caches' in window && window.isSecureContext;
};

/**
 * Generates a unique cache key for a request
 * @param {Object} config - Axios request config
 * @returns {string} Cache key
 */
export const generateCacheKey = (config) => {
    const url = config.baseURL + config.url;
    const params = config.params ? JSON.stringify(config.params) : '';
    return `${config.method}-${url}-${params}`;
};

/**
 * Creates a valid Request object for Cache API
 * @param {string} cacheKey - The cache key
 * @returns {Request} A valid Request object for Cache API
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
 * Gets a cached response
 * @param {string} cacheKey - The cache key
 * @returns {Promise<Object|null>} Cached response or null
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
 * Sets a cached response
 * @param {string} cacheKey - The cache key
 * @param {Object} response - The response to cache
 * @param {number} timeoutSeconds - Cache expiry time in seconds
 * @param {number} statusCode - The HTTP status code of the response
 * @returns {Promise<void>}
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
 * Gets a cached response from localStorage
 * @param {string} cacheKey - The cache key
 * @returns {Object|null} Cached response or null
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
 * Sets a cached response in localStorage
 * @param {string} cacheKey - The cache key
 * @param {Object} response - The response to cache
 * @param {number} timeoutSeconds - Cache expiry time in seconds
 * @param {number} statusCode - The HTTP status code of the response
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
 * Clears all cached responses
 * @returns {Promise<void>}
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
