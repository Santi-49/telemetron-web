import { useEffect, useState, useContext } from "react";
import { DataContext } from "../DataContext";
import Table from "./Table";

/**
 * A wrapper component that connects the main `Table` component to the `DataContext`.
 * It retrieves all the necessary props for the table—such as `headers`, `cols`, `rows`,
 * `isLoading`, and various handlers—from the context. This pattern allows the `Table`
 * to be used in layouts like GridStack where direct prop drilling is complex.
 *
 * @returns {React.ReactElement} The `Table` component populated with data and configuration from the context.
 */
export default function WrappedTable() {
  // Get data from context
  const context = useContext(DataContext);

  return (
    <Table
      headers={context.headers}
      cols={context.cols}
      rows={context.rows}
      isLoading={context.isLoading}
      loading_length={10}
      onRowClick={context.onRowClick}
      filter_types={context.filter_types}
      columnRenderers={context.columnRenderers}
      getRowClassName={context.getRowClassName}
    />
  );
}
