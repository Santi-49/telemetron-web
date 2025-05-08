import React from "react";
import { useAuth } from "./AuthContext.jsx";

export default function ProtectedComponent({ children, requiredAuthLevel }) {
  const { user } = useAuth();

  if (!user || user.permissions < requiredAuthLevel) {
    return null;
  }

  return <>{children}</>;
}
