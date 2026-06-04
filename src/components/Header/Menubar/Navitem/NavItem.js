import React from "react";
import { NavLink } from "react-router-dom";
import NavItemHeader from "./NavItemHeader";

const NavItem = (props) => {
  const { label, Icon, to, children, key } = props.item;

  if (children) {
    return <NavItemHeader item={props.item} key={props.item} />;
  }

  return (
    <li className="nav-item" key={key}>
      <NavLink
        exact="true"
        to={to}
        key={key}
        className={({ isActive }) =>
          isActive ? "active nav-link" : "nav-link"
        }
      >
        {label}
      </NavLink>
    </li>
  );
};

export default NavItem;
