import Buble_Element from "components/Buble_Element/Buble_Element";
import { useEffect } from "react";
import ProtectedComponent from "components/Auth/ProtectedComponent.jsx";


/**
 * Renders the main settings page, which provides navigation to various account and application management sections.
 * It uses `ProtectedComponent` to conditionally display administrative options like "Manage Users" or "See Logs"
 * based on the user's authentication level.
 *
 * @param {object} props - The component props.
 * @param {() => void} props.toggleTheme - A function passed down to a child component to toggle the application's theme.
 * @returns {React.ReactElement} The Settings page component.
 */
export default function Settings({ toggleTheme }) {
  useEffect(() => {
    document.title = "Settings";
  }, []);

  return (
    <div>
      <header>
        <h1>Settings</h1>
      </header>
      < ProtectedComponent requiredAuthLevel={1}>
      <h2>Account</h2>
      <div className="buble-container">
        <Buble_Element
          title="Change Password"
          text="This option allows you tho change the password given the old one."
          ima_src="ima/password.svg"
          route="/settings/change-password"
        />
        <Buble_Element
          title="Edit Details"
          text="This option allows you tho change the details of the account such as name, email, etc."
          ima_src="ima/edit.svg"
          route="/settings/edit-details"
        />
      </div>
      </ProtectedComponent>
      <h2>App</h2>
      <div className="buble-container">
        <Buble_Element
          title="Change Theme"
          text="This option allows you tho change the theme of the application from light to dark."
          ima_src="ima/theme.svg"
          onClick={toggleTheme}
        />
        < ProtectedComponent requiredAuthLevel={3}>
          <Buble_Element
            title="Manage Users"
            text="This option allows you to manage the users of the application."
            ima_src="ima/users.svg"
            route="/settings/users"
          />
        </ProtectedComponent>
        < ProtectedComponent requiredAuthLevel={4}>
        <Buble_Element
          title="See Logs"
          text="This option allows you to see the logs of the application."
          ima_src="ima/logs.svg"
          route="/settings/logs"
        />
        </ProtectedComponent>
        < ProtectedComponent requiredAuthLevel={2}>
          <Buble_Element
            title="Manage Devices"
            text="This option allows you to manage the devices of the application."
            ima_src="ima/device.svg"
            route="/settings/devices"
          />
        </ProtectedComponent>
        < ProtectedComponent requiredAuthLevel={2}>
          <Buble_Element
            title="Manage Tracks"
            text="This option allows you to manage the tracks of the application."
            ima_src="ima/track.svg"
            route="/settings/tracks"
          />
        </ProtectedComponent>
      </div>
    </div>
  );
}
