import { useEffect, useState, useContext } from "react";
import { DataContext } from "../DataContext";
import Table from "./Table";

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
