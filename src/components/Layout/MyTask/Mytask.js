import React, { useEffect, useState } from "react";
import DatatablMytask from "./DatatablMytask";
import { useSelector } from "react-redux";
import { GetDropdown } from "../../../services/common/commonService";
import AddVendorSidebar from "./AddVendorSidebar";
import JD from "../JD";
import { GetTask } from "../../../services/task/TaskServices";
import { ConfirmDialog } from "primereact/confirmdialog";
import AddProfile from "../AddProf/AddProfile";

const Mytask = () => {
  const [jobCode, setJobCode] = useState(null);
  const [vendorOptions, setVendorOptions] = useState([]);
  const [tableData, setTableData] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [jdVisible, setJdVisible] = useState(false);
  const [addProfileVisible, setAddProfileVisible] = useState(false);
  const { currentRole } = useSelector((state) => state.auth);

  useEffect(() => {
    GetTask('').then((data) => {
      setTableData(data);
    });

    GetDropdown(["Vendor"]).then((data) => {
      setVendorOptions(data[0]);
    });
  }, [currentRole]);

  const handelJobSearch = (searchJobCode) => {
    GetTask(searchJobCode).then((data) => {
      setTableData(data);
    });
  }
  const handelResetSearch = () => {
    GetTask('').then((data) => {
      setTableData(data);
    });
  }

  return (
    <>
      <ConfirmDialog />
      <div className="container-fluid">
        <div className="row h-100">
          <div className="col-sm-12 col-xl-12">
            <div className="card-body p-0">
              <DatatablMytask
                data={tableData}
                isOpen={isOpen}
                setIsOpen={setIsOpen}
                setJobCode={setJobCode}
                setJdVisible={setJdVisible}
                setAddProfileVisible={setAddProfileVisible}
                onSearch={handelJobSearch}
                onReset={handelResetSearch}
              />
              {currentRole === "PMG" && (
                <AddVendorSidebar
                  options={vendorOptions}
                  isOpen={isOpen}
                  setIsOpen={setIsOpen}
                  JobCode={jobCode}
                />
              )}
              <JD
                jobCode={jobCode}
                jdVisible={jdVisible}
                setJdVisible={setJdVisible}
              />
              <AddProfile
                jobcode={jobCode}
                isVisible={addProfileVisible}
                setIsVisible={setAddProfileVisible}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Mytask;
