function DataTable({
  columns,
  data,
  emptyTitle = "No records available.",
  emptyDescription,
  rowKey = "id",
}) {
  return (
    <div className="table-shell">
      <div className="overflow-x-auto">
        <table className="table-base">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={column.align === "right" ? "!text-right" : ""}
                  scope="col"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center">
                  <p className="text-[14px] font-medium text-text-primary">{emptyTitle}</p>
                  {emptyDescription ? (
                    <p className="mt-1 text-[13px] text-text-secondary">{emptyDescription}</p>
                  ) : null}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr key={row[rowKey]} className="table-row-hover">
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={column.align === "right" ? "!text-right" : ""}
                    >
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;
