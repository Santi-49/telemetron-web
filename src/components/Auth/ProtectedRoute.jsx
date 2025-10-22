import React from "react";
import { useEffect } from "react";
import { useAuth } from "./AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import { MessageContext } from "../FlashMessages/MessageContext.jsx";
import { useContext } from "react";
import { identity } from "../../api/api.js";

/**
 * A component that protects a route, ensuring only users with a specific authentication level can access it.
 * If the user does not meet the requirements, they are redirected.
 *
 * @param {object} props - The component props.
 * @param {React.ReactNode} props.children - The component or page to render if the user is authorized.
 * @param {number} props.requiredAuthLevel - The minimum permission level required to access the route.
 * @param {string} [props.redirectTo] - The path to redirect to if the user is not authorized. Defaults to '/'.
 * @returns {React.ReactElement|null} The children if the user is authorized, otherwise null during the redirect.
 */
export default function ProtectedRoute({
  children,
  requiredAuthLevel,
  redirectTo,
}) {
  const { user, setUser } = useAuth();
  const { addMessage } = useContext(MessageContext);
  const navigate = useNavigate();

  useEffect(() => {
    const validateUserAccess = async () => {
      const id = await identity();
      if (!id) {
        console.warn("User not authenticated for this route, redirecting to login");
        navigate("/login");
      } else {
        setUser(id);
        if (id.permissions < requiredAuthLevel) {
          addMessage({
            type: "danger",
            text: "You do not have permission to access this page.",
          });
          navigate(redirectTo || "/", { replace: true });
        }
      }
    };
    validateUserAccess();
  }, [requiredAuthLevel, navigate, setUser, addMessage, redirectTo]);

  return <>{user && user.permissions >= requiredAuthLevel && children}</>;
}
