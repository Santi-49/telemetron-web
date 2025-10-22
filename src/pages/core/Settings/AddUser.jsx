import { useEffect, useContext, useState } from "react";
import Form from "components/Form/Form.jsx";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { AuthContext } from "components/Auth/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { addUser } from "~/src/api/api.js";
import { useLoading } from 'components/LoadingContext';

/**
 * A page component for adding a new user to the system.
 * It provides a form for administrators to enter the new user's details,
 * including username, email, permissions, and an initial password.
 * The component handles form submission, calls the `addUser` API, and provides
 * feedback to the user upon success or failure. The permissions dropdown is
 * dynamically filtered based on the logged-in user's own permissions to
 * prevent privilege escalation.
 *
 * @returns {React.ReactElement} The Add User page component.
 */
export default function AddUser() {
  const navigate = useNavigate();
  const { start, stop } = useLoading();
  const { user, UpdateUser } = useContext(AuthContext);
  const { addMessage } = useContext(MessageContext);

  useEffect(() => {
    document.title = "Edit Details";
    clearInputFields();
  }, []);

  let path = ["Settings", "Manage Users", "Add User"];
  let dest = ["/settings", "/settings/users", "/settings/users/add"];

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
    const permission = event.target.permission.value;
    const password = event.target.password.value;

    if (!username){
      addMessage({ type: "danger", text: "Please enter the username" });
      return;
    }
    if (!password){
      addMessage({ type: "danger", text: "Please enter the password" });
      return;
    }

    const data = {
      username: username,
      email: email,
      permissions: permission,
      password: password,
    };

    start();
    const response = await addUser(data);
    stop();
    console.log("Response: ", response);
    if (response.status === 200) {
      addMessage({ type: "success", text: "User added successfully" });
      navigate("/settings/users")
    } else if (response.data && response.data.error) {
      addMessage({ type: "danger", text: response.data.error });
    } else {
      addMessage({ type: "danger", text: "Error adding User" });
    }
  };

  return (
    <>
      <Header_Route path={path} dest={dest} />
      <Form
        title={"Add New User"}
        action={HandleEditDetails}
        actionName="Add user"
        form={[
          {
            id: 1,
            label: "Username",
            type: "text",
            name: "username",
            placeholder: "username",
          },
          {
            id: 2,
            label: "Email",
            type: "email",
            name: "email",
            placeholder: "email (optional)",
          },
          {
            id: 3,
            label: "Permissions",
            type: "dropdown",
            name: "permission",
            defaultValue: 1,
            dissabled: false,
            options: [
              {
                value: 0,
                label: "Not Active",
                hidden: user.permissions <= -1,
              },
              { value: 1, label: "User", hidden: user.permissions <= 0 },
              {
                value: 2,
                label: "Super User",
                hidden: user.permissions <= 1,
              },
              {
                value: 3,
                label: "Moderator",
                hidden: user.permissions <= 2,
              },
              {
                value: 4,
                label: "Super Moderator",
                hidden: user.permissions <= 3,
              },
              { value: 5, label: "Admin", hidden: user.permissions <= 4 },
            ],
          },
          {
            id: 4,
            label: "Password",
            type: "password",
            name: "password",
            placeholder: "enter new user's password",
          },
        ]}
      />
    </>
  );
}
