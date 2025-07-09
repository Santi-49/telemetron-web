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

// Create contexts
const AuthLoadingContext = createContext(true);
const AuthContext = createContext();

// Public routes that don't require authentication
const publicRoutes = ["/login", "/privacy", "/cookie-policy", "/", "/settings", "/about"];

// Provider component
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
          const error = new Error("User not authenticated");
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

// Custom hooks for consuming the contexts
const useAuth = () => useContext(AuthContext);
const useAuthLoading = () => useContext(AuthLoadingContext);

export { AuthProvider, AuthContext, useAuth, useAuthLoading };
