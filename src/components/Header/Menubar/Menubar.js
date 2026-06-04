import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { MegaMenu } from 'primereact/megamenu';
import { useLocation, useNavigate } from 'react-router-dom';
import { GetSubMenuByRole } from "../../../services/common/commonService";
const Menubar = () => {
  const { menu, currentRole } = useSelector((state) => state.auth); 
  const [allMenuItems, setAllMenuItems] = useState({});
  const navigate = useNavigate(); // ✅ Only here — valid hook use
  const location = useLocation();
  const chunkArray = (arr, chunkSize) => {
    const result = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
      result.push(arr.slice(i, i + chunkSize));
    }
    return result;
  };

  useEffect(() => {
    const loadMenu = async () => {
      try {
      const res = await GetSubMenuByRole();
      const menuMap = res.reduce((acc, item) => {
      const key = item.masterMenuName; 
      if (!acc[key]) {
        acc[key] = [];
      }

      acc[key].push({
        label: item.label,
        to: item.to,
        icon: item.icon
      });

      return acc;
    }, {});

        setAllMenuItems(menuMap);
        
      }
      catch (err)
      {
        console.log(err);
          
        }
 
  };

  loadMenu();
}, [menu,currentRole]);

  const icons = {
    'Dashboard': 'pi pi-home',
    'Furniture': 'pi pi-box',
    'Requisition': 'pi pi-ticket',
    'Profile Master': 'pi pi-bolt',
    'Master': 'pi pi-cog',
    'My Task': 'pi pi-bell',
    'Candidate Analysis': 'pi pi-hammer'
  };

  // Generate fallback label from 'to' path
  const generateLabel = (to) => {
    if (!to) return 'Item';
    const last = to.split('/').filter(Boolean).pop();
    return last?.replace(/-/g, ' ').replace(/^\w/, c => c.toUpperCase()) || 'Item';
  };

  // Check if a route is active
  const isActive = (path) => location.pathname === path;

  // Build submenu with max 5 items per column, no group labels
  const buildSubMenu = (items) => {
    const formatted = items.map(child => ({
      ...child,
      label: child.label || generateLabel(child.to),
      className: isActive(child.to) ? 'active-subitem' : '',
      command: () => {
        if (child.to) navigate(child.to);
      }
    }));

    const chunks = chunkArray(formatted, 5);
    return chunks.map(chunk => [{ items: chunk }]); // single group per column
  };

  // Build MegaMenu model
  const menuModel = menu.map(menu => {
    const subItems = allMenuItems[menu.label];
    // Check if any submenu item matches current route
    const isParentActive =
      subItems &&
      subItems.some(item => isActive(item.to));

    return {
      label: menu.label,
      icon: icons[menu.label] || 'pi pi-box',
      items: subItems ? buildSubMenu(subItems) : undefined,
      className: isActive(menu.to) || isParentActive ? 'active-menu' : '',
      command: () => {
        if (!subItems && menu.to) {
          navigate(menu.to);
        }
      }
    };
  });
  return (
    <>
      <MegaMenu model={menuModel} orientation="horizontal" breakpoint="960px" className="myMenu" />
    </>
  );
};

export default Menubar;
