import { useEffect, useContext } from "react";
import Form from "components/Form/Form.jsx";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { AuthContext } from "components/Auth/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { editDetails } from "~/src/api/api.js";
import { useLoading } from 'components/LoadingContext';

/**
 * A page component that allows the currently authenticated user to edit their own details,
 * such as username and email.
 * The form is pre-filled with the user's current information as placeholders.
 * On submission, it calls the `editDetails` API and provides user feedback via flash messages.
 * The user's permission level is displayed but is disabled.
 *
 * @returns {React.ReactElement} The Edit Details page component.
 */
export default function Edit_Details() {
  const { user, UpdateUser } = useContext(AuthContext);
  const { addMessage } = useContext(MessageContext);
  const { start, stop } = useLoading();
  useEffect(() => {
    document.title = "Edit Details";
    clearInputFields();
  }, []);

  let path = ["Settings", "Edit Details"];
  let dest = ["/settings", "/settings/edit-details"];

  const clearInputFields = () => {
    setTimeout(() => {
      const form = document.querySelector("form");
      if (form) {
        form.reset();
      }
    }, 700);
  };

  const HandleEditDetails = async (event) => {
    event.preventDefault();
    const username = event.target.username.value;
    const email = event.target.email.value;

    const data = {
      username: username,
      email: email,
    };

    start();
    const response = await editDetails(data);
    stop();
    console.log("Response: ", response);
    if (response.status === 200) {
      addMessage({ type: "success", text: "Details updated successfully" });
      clearInputFields();
      UpdateUser();
    } else if (response.data && response.data.error) {
      addMessage({ type: "danger", text: response.data.error });
    } else {
      addMessage({ type: "danger", text: "Error updating details" });
    }
  };

  return (
    <>
      <Header_Route path={path} dest={dest} />
      <Form
        title="Edit Details"
        action={HandleEditDetails}
        actionName="Edit"
        form={[
          {
            id: 1,
            label: "Username",
            type: "text",
            name: "username",
            placeholder: user.username,
          },
          {
            id: 2,
            label: "Email",
            type: "email",
            name: "email",
            placeholder: user.email,
          },
          {
            id: 3,
            label: "Permissions",
            type: "dropdown",
            name: "permission",
            defaultValue: user.permissions,
            dissabled: true,
            options: [
              {
                value: 0,
                label: "Not Active",
              },
              { value: 1, label: "User" },
              {
                value: 2,
                label: "Super User",
              },
              {
                value: 3,
                label: "Moderator",
              },
              {
                value: 4,
                label: "Super Moderator",
              },
              { value: 5, label: "Admin" },
            ],
          },
        ]}
      />
    </>
  );
}
