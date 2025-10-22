import React, {
  useState,
  useEffect,
  useContext,
  createContext,
  useCallback,
  useMemo,
} from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { identity, logout } from "../../api/api";
import { MessageContext } from "../FlashMessages/MessageContext";

/**
 * @typedef {object} User
 * @property {string} first_name - The user's first name.
 * @property {string} last_name - The user's last name.
 * @property {string} email - The user's email address.
 * @property {string} role - The user's role.
 * @property {number} permissions - The user's permission level.
 */

/**
 * @typedef {object} AuthContextType
 * @property {User|null} user - The current authenticated user object.
 * @property {React.Dispatch<React.SetStateAction<User|null>>} setUser - Function to set the user.
 * @property {() => Promise<User|null>} updateUser - Function to refetch the user's identity.
 * @property {boolean} isLoading - Whether the authentication state is currently being loaded.
 * @property {() => void} logoutUser - Function to log the user out.
 * @property {boolean} isLoggedOut - Flag indicating if the user has been logged out.
 */

/**
 * Context for providing authentication loading state.
 * @type {React.Context<boolean>}
 */
const AuthLoadingContext = createContext(true);

/**
 * Context for providing authentication data and functions.
 * @type {React.Context<AuthContextType>}
 */
const AuthContext = createContext();

// Public routes that don't require authentication
const publicRoutes = ["/login", "/privacy", "/cookie-policy", "/", "/settings", "/about"];

/**
 * Provides authentication state and logic to the application.
 * It manages the user's session, handles login and logout, and protects routes.
 * @param {object} props - The component props.
 * @param {React.ReactNode} props.children - The child components to be wrapped by the provider.
 * @returns {React.ReactElement} The AuthProvider component.
 */
function AuthProvider({ children }) {
  const { addMessage } = useContext(MessageContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedOut, setIsLoggedOut] = useState(false);

  // Use useCallback for functions that are passed as props
  const fetchIdentity = useCallback(async () => {
    // Skip identity check on public pages to prevent unnecessary API calls
    if (publicRoutes.includes(location.pathname)) {
      setIsLoading(false);
      return null;
    }

    setIsLoading(true);
    try {
      const id = await identity();
      if (!id) {
        if (!publicRoutes.includes(location.pathname)) {
          console.warn("User not authenticated, redirecting to login");
          // trigger an error to trace the issue
          new Error("User not authenticated");
          navigate("/login");
        }
        return null;
      } else if (id.permissions === 0) {
        logoutUser();
        addMessage({ type: "danger", text: "Your account is not active" });
        return null;
      } else {
        setUser(id);
        setIsLoggedOut(false);
        return id;
      }
    } catch (error) {
      console.error("Error fetching identity:", error);
      // Only redirect to login if not on a public route and we have a protected route
      // This prevents redirecting when there's an error but the route doesn't require authentication
      if (!publicRoutes.includes(location.pathname)) {
        // If we're in ProtectedRoute or a route that explicitly requires auth, we'll handle redirection there
        setUser(null);
        navigate("/login");
      }
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [navigate, addMessage, location.pathname]);

  const logoutUser = useCallback(() => {
    logout();
    setUser(null);
    setIsLoggedOut(true);
    navigate("/login");
  }, [navigate]);

  const updateUser = useCallback(() => {
    return fetchIdentity();
  }, [fetchIdentity]);

  // Initial identity check
  useEffect(() => {
    if (!isLoggedOut) {
      fetchIdentity();
    }
  }, [fetchIdentity, isLoggedOut]);

  // Check if path changes and we're not on a public page
  useEffect(() => {
    if (
      !user &&
      !isLoading &&
      !publicRoutes.includes(location.pathname) &&
      !isLoggedOut
    ) {
      fetchIdentity();
    }
  }, [location.pathname, user, isLoading, fetchIdentity, isLoggedOut]);

  // Create memoized context value
  const contextValue = useMemo(
    () => ({
      user,
      setUser,
      updateUser,
      isLoading,
      logoutUser,
      isLoggedOut,
    }),
    [user, updateUser, isLoading, logoutUser, isLoggedOut]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      <AuthLoadingContext.Provider value={isLoading}>
        {publicRoutes.includes(location.pathname) || user || isLoading
          ? children
          : null}
      </AuthLoadingContext.Provider>
    </AuthContext.Provider>
  );
}

/**
 * Custom hook for accessing the authentication context.
 * Provides user data and authentication-related functions.
 * @returns {AuthContextType} The authentication context value.
 */
const useAuth = () => useContext(AuthContext);

/**
 * Custom hook for accessing the authentication loading state.
 * @returns {boolean} `true` if the authentication state is being loaded, otherwise `false`.
 */
const useAuthLoading = () => useContext(AuthLoadingContext);

export { AuthProvider, AuthContext, useAuth, useAuthLoading };
