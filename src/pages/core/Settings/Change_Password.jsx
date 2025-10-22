import { useEffect } from "react";
import Form from "components/Form/Form.jsx";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { useContext } from "react";
import { changePassword } from "~/src/api/api.js";
import { useLoading } from 'components/LoadingContext';

/**
 * A page component that provides a form for the currently logged-in user to change their password.
 * It validates that the new password and confirmation match and calls the `changePassword` API.
 * User feedback is provided via flash messages.
 *
 * @returns {React.ReactElement} The Change Password page component.
 */
export default function Change_Password() {
  const { addMessage } = useContext(MessageContext);
  const { start, stop } = useLoading();
  useEffect(() => {
    document.title = "Change Password";
  }, []);

  let path = ["Settings", "Change Password"];
  let dest = ["/settings", "/settings/change-password"];

  const HandlePasswordChange = async (event) => {
    event.preventDefault();
    const currentPassword = event.target["current-password"].value;
    const newPassword = event.target["new-password"].value;
    const confirmPassword = event.target["confirm-password"].value;

    if (currentPassword === "") {
      addMessage({
        type: "danger",
        text: "Please enter your current password.",
      });
      return;
    }
    if (newPassword === "") {
      addMessage({ type: "danger", text: "Please enter your new password" });
      return;
    }
    if (confirmPassword === "") {
      addMessage({ type: "danger", text: "Please confirm your new password" });
      return;
    }
    if (newPassword !== confirmPassword) {
      addMessage({
        type: "danger",
        text: "New password and confirmation do not match",
      });
      return;
    }

    const data = {
      old_password: currentPassword,
      new_password: newPassword,
    };

    start();
    const response = await changePassword(data);
    stop();
    if (response.status === 200) {
      addMessage({ type: "success", text: "Password changed successfully" });
      event.target.reset(); // Clear the input fields after successful change
    }
    else if (response.data && response.data.error) {
      addMessage({ type: "danger", text: response.data.error });
    } else {
      addMessage({ type: "danger", text: "Error changing password" });
    }

  };

  return (
    <>
      <Header_Route path={path} dest={dest} />
      <Form
        title="Change Password"
        action={HandlePasswordChange}
        actionName="Change Password"
        form={[
          {
            id: 1,
            label: "Current Password",
            type: "password",
            name: "current-password",
            placeholder: "Enter your current password",
          },
          {
            id: 2,
            label: "New Password",
            type: "password",
            name: "new-password",
            placeholder: "Enter your new password",
          },
          {
            id: 3,
            label: "Confirm Password",
            type: "password",
            name: "confirm-password",
            placeholder: "Confirm your new password",
          },
        ]}
      />
    </>
  );
}
