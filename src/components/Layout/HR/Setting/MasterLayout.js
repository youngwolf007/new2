import React from "react";
import { ScrollTop } from "primereact/scrolltop";

const MasterLayout = ({ children }) => {
  return (
    <>
      <div className="container-fluid">{children}</div>
      <ScrollTop
        target="parent"
        threshold={100}
        className="border-round bg-primary"
        icon="pi pi-arrow-up text-base"
      />
    </>
  );
};

export default MasterLayout;
