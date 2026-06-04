import React, { useState } from "react";
import { useEffect } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";

const resolveLinkPath = (childTo, parentTo) => `${parentTo}/${childTo}`;

const NavItemHeader = (props) => {
  const { item } = props;
  const { label, Icon, to: headerToPath, children, key } = item;

  const location = useLocation();

  const [expanded, setExpand] = useState(
    location.pathname.includes(headerToPath)
  );
  const btnAddClasst = document.getElementsByClassName("abc");
  const onParentChange = (e) => {
    const parentLi = e.target.closest("li");
    const parentUl = parentLi?.parentElement?.parentElement;
  };
  const onExpandChange = (e) => {
    e.preventDefault();
    setExpand((expanded) => !expanded);
  };
  useEffect(() => {
    setExpand(expanded);
  }, []);
  return (
    <>
      <li className="nav-item" key={props.item}>
        <NavLink
          key={props.item}
          className={({ isActive }) =>
            !isActive ? "active nav-link" : "nav-link"
          }
          onClick={onExpandChange}
        >
          {label}
        </NavLink>

        {expanded && (
          <ul className="dropdown">
            {children.map((item, index) => {
              const key = `${item?.label}-${index}`;

              const { label, Icon, children } = item;

              if (children) {
                return (
                  <NavItemHeader
                    key={key}
                    item={{
                      ...item,
                      to: resolveLinkPath(item?.to, props.item.to),
                    }}
                  />
                );
              }

              return (
                <li className="nav-item" key={key}>
                  <Link
                    key={index}
                    className="nav-link abc"
                    to={resolveLinkPath(item.to, props.item.to)}
                    onClick={onParentChange}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </li>
    </>
  );
};

export default NavItemHeader;
