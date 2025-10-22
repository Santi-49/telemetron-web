import React from "react";
import { useAuth } from "./AuthContext.jsx";

/**
 * A component that conditionally renders its children based on the user's authentication level.
 * It can be used to show or hide UI elements for users with specific permissions.
 *
 * @param {object} props - The component props.
 * @param {React.ReactNode} props.children - The content to render if the authentication check passes.
 * @param {number} props.requiredAuthLevel - The minimum permission level required to display the component.
 *   - Use a positive integer for standard permission checks.
 *   - Use `-1` to display the component only to unauthenticated users.
 * @returns {React.ReactElement|null} The children if the user meets the required authentication level, otherwise null.
 */
export default function ProtectedComponent({ children, requiredAuthLevel }) {
  const { user } = useAuth();

  if ((!user || user.permissions < requiredAuthLevel) && requiredAuthLevel !== -1 || (user && requiredAuthLevel === -1)) {
    return null;
  }

  return <>{children}</>;
}
