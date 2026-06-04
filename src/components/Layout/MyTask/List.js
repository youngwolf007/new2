import React from "react";
import { InputSwitch } from "primereact/inputswitch";

export default function List({ item, toggleSwitch }) {
  return (
    <div
      className="d-flex justify-content-between align-items-center px-3 border-bottom"
      key={item.id}
    >
      <label>{item.title}</label>
      <InputSwitch
        checked={item.isChecked}
        onChange={() => toggleSwitch(item.id)}
      />
    </div>
  );
}
