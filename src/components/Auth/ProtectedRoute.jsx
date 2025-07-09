import React from "react";
import { useEffect } from "react";
import { useAuth } from "./AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import { MessageContext } from "../FlashMessages/MessageContext.jsx";
import { useContext } from "react";
import { identity } from "../../api/api.js";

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
  }, [requiredAuthLevel]);

  return <>{user && user.permissions >= requiredAuthLevel && children}</>;
}
