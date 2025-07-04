import Table from "components/Table/Table";
import { useEffect } from "react";

export default function Sessions() {
  useEffect(() => {
    document.title = "Sessions";
  }, []);

  let headers = ["Name", "Surname", "Age"];
  let cols = ["name", "surname", "age"];
  let data = [
    { name: "John", surname: "Doe", age: 30 },
    { name: "Jane", surname: "Doe", age: 25 },
    { name: "Mac", surname: "Smith", age: 35 },
  ];

  function onRowClick(row) {
    console.log(row);
  }

  return (
    <>
      <header>
        <h1>Sessions</h1>
      </header>
      <p>Welcome to the Sessions page!</p>
      <Table
        headers={headers}
        cols={cols}
        rows={data}
        onRowClick={onRowClick}
      />
    </>
  );
}
