import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useState } from "react";
import { InputText } from "primereact/inputtext";
import { IconField } from "primereact/iconfield";
import { InputIcon } from "primereact/inputicon";

const ViewSearch = ({
  selectedRow,
  setSelectedRow,
  setViewModal,
  setSelectedUser,
}) => {
  const [globalFilter, setGlobalFilter] = useState(null);
  const header = (
    <div className="row align-items-center justify-content-end">
      <div className="col-6"></div>
      <div className="col-6 text-end d-flex justify-content-end">
        <IconField iconPosition="left" className="d-flex">
          <InputIcon className="pi pi-search" />
          <InputText
            type="search"
            onInput={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search..."
          />
        </IconField>
      </div>
    </div>
  );

  return (
    <>
      {/* DataTable */}
      <DataTable
        value={selectedRow}
        selectionMode="single"
        selection={setSelectedUser}
        onSelectionChange={(e) => {
          setSelectedUser(e.value);
          setSelectedRow(null);
          setViewModal(false);
        }}
        dataKey="employeeNumber"
        rows={10}
        rowsPerPageOptions={[5, 10, 25]}
        paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} users"
        globalFilter={globalFilter}
        header={header}
        className="p-datatable "
        normal
        scrollable
        emptyMessage="No record found"
        paginator
        rowHover
      >
        <Column field="userName" header="Name" sortable />
        <Column field="mySingleId" header="KnoxID" sortable />
        <Column field="emailId" header="Email" sortable />
      </DataTable>
    </>
  );
};

export default ViewSearch;
