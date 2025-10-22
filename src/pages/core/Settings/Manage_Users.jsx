import { useEffect, useContext, useState } from "react";
import Table from "components/Table/Table.jsx";
import Header_Route from "components/Header_Route/Header_Route.jsx";
import { getUsers } from "~/src/api/api.js";
import { MessageContext } from "components/FlashMessages/MessageContext.jsx";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "components/Auth/AuthContext.jsx";
import { useLoading } from 'components/LoadingContext';

/**
 * A page for managing users.
 * It displays a list of all users in a filterable table. Administrators can
 * click on a user to navigate to the edit page or click the "Add User" button
 * to navigate to the user creation page. It prevents users from navigating
 * to edit their own profile from this page.
 *
 * @returns {React.ReactElement} The Manage Users page component.
 */
export default function Users() {
  const { addMessage } = useContext(MessageContext);
  const navigate = useNavigate();
  const { start, stop } = useLoading();
  const colsheader = ["id", "Username", "Email", "Role", "Permissions"];
  const colsdata = ["id", "username", "email", "role", "permissions"];
  const [users, setUsers] = useState(null);
  const { user } = useContext(AuthContext);
  const filters = {
    id: { type: "number"},
    username: { type: "select"},
    email: { type: "text"},
    role: { type: "select"},
    permissions: { type: "number"},
  };

  useEffect(() => {
    document.title = "Manage Users";
    const fetchUsers = async () => {
      start();
      const result = await getUsers();
      if (result.status === 200) {
        setUsers(result.data.users);
      } else {
        addMessage({ type: "danger", text: "Error fetching users" });
      }
      stop();
    };
    fetchUsers();

  }, []);

  const onRowClick = (row) => {
    console.log("Row clicked", row);
    //console.log(`/settings/users/edit/${row.id}`);
    if (user.id === row["id"]) {
      addMessage({ type: "danger", text: "You cannot edit yourself here" });
    } else {
      navigate("/settings/users/edit/" + row["id"]);
    }
  };

  const Handle_Add_User = () => {
    console.log("Button clicked");
    navigate("/settings/users/add");
  };

  let path = ["Settings", "Manage Users"];
  let dest = ["/settings", "/settings/users"];


  return (
    <>
      <Header_Route
        path={path}
        dest={dest}
        buttons={[
          {
            label: "Add User",
            onClick: Handle_Add_User,
            className: "btn btn-primary",
          },
        ]}
      />
      <Table
        filter_types={filters}
        headers={colsheader}
        cols={colsdata}
        rows={users}
        onRowClick={onRowClick}
        isLoading={!(users)}
        loading_length={10}
      />
    </>
  );
}
