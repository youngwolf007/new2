import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { ProfileEvaluationLog } from "../../../services/profile/profileServices";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Tooltip } from "primereact/tooltip";
import { dateConverter } from "../../../utils/commonUtils";

const ProfileLog = ({ selectedRow }) => {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    // Status list

    ProfileEvaluationLog(selectedRow?.jobApplicationCode).then((res) => {
      if (res !== null) {
        setProducts(res);
      }
    });
  }, []);

  const truncateText = (text, maxLength = 15) => {
    return text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
  };

  const remarkTemplate = (rowData) => {
    return (
      <>
        <Tooltip target=".custome" />
        <div className="d-flex justify-content-start flex-column nowrapCls">
          <span
            className="custome"
            data-pr-tooltip={rowData.remark}
            data-pr-position="top"
          >
            {truncateText(rowData.remark, 20)}
          </span>
        </div>
      </>
    );
  };

  const dataTable = (rowData) => {
    return dateConverter(rowData.createdDate);
  };

  return (
    <>
      <div className="row">
        <div className="card">
          <DataTable
            value={products}
            resizableColumns
            className="p-datatable "
            normal
            paginator
            rows={10}
            emptyMessage="No record found"
          >
            <Column />
            <Column field="status" header="Status" />
            <Column field="remark" header="Remark" body={remarkTemplate} />
            <Column field="role" header="Role" />
            <Column field="createdBy" header="Created By" />
            <Column field="createdDate" header="Date" body={dataTable} />
          </DataTable>
        </div>
      </div>
    </>
  );
};

export default ProfileLog;