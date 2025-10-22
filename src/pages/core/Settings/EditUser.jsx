import { useEffect, useContext, useState } from "react";
import Form from "components/Form/Form.jsx";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { AuthContext } from "components/Auth/AuthContext.jsx";
import { useNavigate, useParams } from "react-router-dom";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { getUser, editUser } from "~/src/api/api.js";
import { useLoading } from 'components/LoadingContext';

/**
 * A page component for administrators to edit another user's details.
 * It fetches the target user's data based on the ID from the URL. The form allows
 * modification of username, email, permissions, and password.
 * It includes security checks to prevent users from editing themselves or others
 * with equal or higher permission levels. The available permissions in the dropdown
 * are also limited by the logged-in administrator's own permissions.
 *
 * @returns {React.ReactElement} The Edit User page component.
 */
export default function Edit_User() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, UpdateUser } = useContext(AuthContext);
  const { addMessage } = useContext(MessageContext);
  const { start, stop } = useLoading();
  const [user2, setUser2] = useState({
    id: null,
    username: "Loading...",
    email: null,
    permissions: null,
  });

  const fetchUser = async () => {
    // id must be a number
    const idNum = parseInt(id, 10);
    if (isNaN(idNum)) {
      addMessage({ type: "danger", text: "Invalid user ID" });
      navigate("/settings/users");
      return;
    }
    start();
    const result = await getUser(id);
    stop();
    if (result.status === 200) {
      setUser2(result.data.user);
      //console.log("User2 details: ", user2);
    } else {
      addMessage({ type: "danger", text: "Error fetching user details" });
    }
  };

  useEffect(() => {
    document.title = "Edit User";
    fetchUser();
    if (parseInt(id, 10) === user.id){
      addMessage({ type: "danger", text: "You cannot edit yourself here" });
      navigate("/settings/users")
    }
    clearInputFields();
  }, [id]);

  let path = ["Settings", "Manage Users", user2.username];
  let dest = [
    "/settings",
    "/settings/users",
    `/settings/users/edit/${id}`,
  ];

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

    const data = {
      username: username,
      email: email,
      permissions: permission,
      password: password,
    };

    start();
    const response = await editUser(id, data);
    stop();
    console.log("Response: ", response);
    if (response.status === 200) {
      addMessage({ type: "success", text: "Details updated successfully" });
      navigate("/settings/users");
    } else if (response.data && response.data.error) {
      addMessage({ type: "danger", text: response.data.error });
    } else {
      addMessage({ type: "danger", text: "Error updating details" });
    }
  };

  const diss = user2.permissions >= user.permissions;

  return (
    <>
      <Header_Route path={path} dest={dest} />
      {user2.id && (
        <Form
          title={"Edit Details of " + user2.username}
          action={HandleEditDetails}
          actionName="Edit"
          form={[
            {
              id: 1,
              label: "Username",
              type: "text",
              name: "username",
              placeholder: user2.username,
              dissabled: diss,
            },
            {
              id: 2,
              label: "Email",
              type: "email",
              name: "email",
              placeholder: user2.email,
              dissabled: diss,
            },
            {
              id: 3,
              label: "Permissions",
              type: "dropdown",
              name: "permission",
              defaultValue: user2.permissions,
              dissabled: diss,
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
              dissabled: diss,
            },
          ]}
        />
      )}
    </>
  );
}
