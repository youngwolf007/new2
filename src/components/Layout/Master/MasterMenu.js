import React from "react";
import NavItem from "../../Header/Menubar/Navitem/NavItem";

const MasterMenu = () => {
  const subMenu = [
    {
      label: "Manage User",
      to: "/master/usermaster",
    },
    {
      label: "Manage Department",
      to: "/master/Department",
    },
    {
      label: "Manage Company",
      to: "/master/Company",
    },
    {
      label: "Manage Certificate",
      to: "/master/Certificate",
    },
    {
      label: "Manage ApprovalMatrix",
      to: "/master/ApprovalMatrix",
    },
    {
      label: "Manage Designation",
      to: "/master/Designation",
    },
    {
      label: "Manage Location",
      to: "/master/Location",
    },
    {
      label: "Manage Qualification",
      to: "/master/Qualification",
    },
    {
      label: "Manage RequestType",
      to: "/master/RequestType",
    },
    {
      label: "Manage Role",
      to: "/master/Role",
    },
    {
      label: "Manage Skill",
      to: "/master/Skill",
    },
    {
      label: "Manage UserType",
      to: "/master/UserType",
    },
    {
      label: "Manage WorkEnvironment",
      to: "/master/WorkEnvironment",
    },
    {
      label: "Manage Vendor",
      to: "/master/Vendor",
    },
  ];

  return (
    <nav className="navbar navbar-sub navbar-expand-lg navbar-light bg-white border-bottom py-0 ">
      <div className="container-fluid d-flex justify-content-start">
        <ul className="navbar-nav navbar-nav-sub">
          <li className="nav-close">
            <button className="btn-nav-close">
              <i className="ri-close-circle-line fs-2"></i>
            </button>
          </li>
          {subMenu?.map((item, index) => {
            return <NavItem key={`${item.label}-${index}`} item={item} />;
          })}
        </ul>
      </div>
    </nav>
  );
};

export default MasterMenu;
