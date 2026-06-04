import EmployeeUserForm from "./UserForms/EmployeeUserForm";
import VendorUserForm from "./UserForms/VendorUserForm";

const UserForm = ({ setReRenderKey, eType, selectedCompany }) => {
  return (
    <>
      {eType?.title === "Employee" && (
        <EmployeeUserForm setReRenderKey={setReRenderKey} selectedCompany={selectedCompany} />
      )}
      {(eType?.title === "Vendor" || eType?.title === "BGV Vendor") && (
        <VendorUserForm setReRenderKey={setReRenderKey} eType={eType} />
      )}
    </>
  );
};

export default UserForm;
