import { createContext } from 'react';

/**
 * @typedef {object} User
 * @property {string} first_name - The user's first name.
 * @property {string} last_name - The user's last name.
 * @property {string} email - The user's email address.
 * @property {string} role - The user's role.
 * @property {string} theme - The user's preferred theme.
 */

/**
 * @typedef {object} DataContextType
 * @property {User|null} user - The current user object.
 * @property {function} setUser - Function to update the user object.
 * @property {boolean} loading - Whether the application is in a loading state.
 * @property {function} setLoading - Function to set the loading state.
 * @property {object} liveData - Real-time data for live sessions.
 * @property {function} setLiveData - Function to update live data.
 * @property {object} session - The current session object.
 * @property {function} setSession - Function to update the session object.
 */

/**
 * React context for sharing application-wide data.
 *
 * @type {React.Context<DataContextType>}
 */
export const DataContext = createContext();