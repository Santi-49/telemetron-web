import React from "react";
import { useAuth } from "./AuthContext.jsx";

export default function ProtectedComponent({ children, requiredAuthLevel }) {
  const { user } = useAuth();

  if ((!user || user.permissions < requiredAuthLevel) && requiredAuthLevel !== -1 || (user && requiredAuthLevel === -1)) {
    return null;
  }

  return <>{children}</>;
}
