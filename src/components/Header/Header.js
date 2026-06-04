import React, { useEffect } from "react";
import Menubar from "./Menubar/Menubar";
import { MenuSidebar, ScriptFun } from "../../scripts/index.js";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Avatar } from "primereact/avatar";
import { setSelectedRole } from "../../features/Auth/roleSlice.js";
import { SwitchRole } from "../../services/auth/authService";

// import TemplateDemo from "../Layout/Master/TemplateDemo";

const Header = () => {
  const { user, roles, currentRole } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    MenuSidebar();
    ScriptFun();
  }, [navigate]);

  const handelRole = async (role) => {
    await SwitchRole(role);
    dispatch(setSelectedRole({ role }));
    navigate("/");
  };
  const handleLogout = () => {
    navigate("/logout");
  };
  const getFirstLetter = (fname) => {
    return fname?.trim()?.charAt(0)?.toUpperCase() || "?";
  };
  const LOGO_SRC = (process.env.PUBLIC_URL || '') + '/assets/img/logo.svg';

  return (
    <>
      <header className="navbar navbar-expand-lg navbar-light bg-white  py-0 border-bottom">
        <div className="container-fluid d-flex justify-content-between">
          <div className="d-flex align-items-center">
            <button className="navbar-toggler" onClick={MenuSidebar}>
              <i className="pi pi-bars" aria-hidden="true"></i>
            </button>
            <a
              className="navbar-brand ms-3 d-flex justify-content-center align-items-center"
              href="#"
            >
              <img
                key={"logo"}
                src={LOGO_SRC}
                alt="logo"
              />
            </a>
          </div>
          <ul className="navbar-nav ms-auto d-flex flex-row justify-content-end align-items-center rightMenu namelogo">
            {/* <li className="nav-item d-none d-md-block">
              <div className="search-container">
                <form action="/search" method="get">
                  <input
                    className="search expandright"
                    id="searchright"
                    type="search" 
                    name="q"
                    placeholder="Search"
                  />
                  <label className="button searchbutton" htmlFor="searchright">
                    <i className="ri-search-line fs-5"></i>
                  </label>
                </form>
              </div>
            </li> */}
            {/* <li className="nav-item dropdown">
              <a
                className="nav-link dropdown-toggle position-relative p-0"
                href="#"
                id="navbarDropdown"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <i className="ri-notification-3-line fs-5"></i>
                <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger border border-light rounded-circle">
                  <span className="visually-hidden"> </span>
                </span>
              </a>
              <ul
                className="dropdown-menu  dropdown-menu-end"
                aria-labelledby="navbarDropdown"
              >
                <li>
                  <a href="#" className="top-text-block">
                    <div className="top-text-heading">
                      You have <b>3 new themes</b> trending
                    </div>
                    <div className="top-text-light">15 minutes ago</div>
                  </a>
                </li>
                <li>
                  <a href="#" className="top-text-block">
                    <div className="top-text-heading">
                      New asset recommendations in <b>Gaming Laptop</b>
                    </div>
                    <div className="top-text-light">2 hours ago</div>
                  </a>
                </li>
                <li>
                  <a href="#" className="top-text-block">
                    <div className="top-text-heading">
                      New asset recommendations in <b>5 themes</b>
                    </div>
                    <div className="top-text-light">4 hours ago</div>
                  </a>
                </li>
              </ul>
            </li> */}
            <li className="nav-item dropdown" key="nav-item dropdown">
              <a
                className="nav-link dropdown-toggle bsb-dropdown-toggle-caret-disable d-flex align-items-center"
                href="#"
                id="navbarDropdown"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                <div className="d-none d-md-block me-1">
                  <div className="nameComb">
                    <span className="fName">{user}</span>
                  </div>
                  <div className="text-end">
                    <span className="role">
                      <small>{currentRole}</small>
                    </span>
                  </div>
                </div>
                <div>
                  <Avatar
                    label={getFirstLetter(user)}
                    style={{ backgroundColor: "#9c27b0", color: "#ffffff" }}
                    shape="circle"
                  />
                  {/* <span className="profileImage"></span> */}
                </div>
              </a>
              <ul
                className="dropdown-menu  dropdown-menu-end"
                aria-labelledby="navbarDropdown"
              >
                {roles
                  ?.filter((item) => item !== currentRole)
                  ?.map((item) => (
                    <li
                      onClick={() => handelRole(item)}
                      style={{ cursor: "pointer" }}
                      key={item.id}
                    >
                      <span className="dropdown-item" key={item.id + "span"}>
                        <i className="pi pi-user me-2"></i>
                        {item}
                      </span>
                    </li>
                  ))}
                {roles.length > 1 && (
                  <li key="dropdown-divider">
                    <hr className="dropdown-divider" />
                  </li>
                )}
                <li onClick={() => handleLogout()} key="Log-out">
                  <span className="dropdown-item" style={{ cursor: "pointer" }}>
                    <i className="pi pi-sign-out me-2"></i> Log Out
                  </span>
                </li>
              </ul>
            </li>
          </ul>
        </div>
      </header>
      {/* // Navbar */}

      <nav className="navbar navbar-sub navbar-expand-lg navbar-light bg-white border-bottom py-0 ">
        <div className="container-fluid d-flex justify-content-start">
          <ul className="navbar-nav navbar-nav-sub">
            <li className="nav-close" key="nav-close">
              <button className="btn-nav-close">
                <i className="ri-close-circle-line fs-2"></i>
              </button>
            </li>
            <Menubar />
          </ul>
        </div>
      </nav>
    </>
  );
};
export default Header;
