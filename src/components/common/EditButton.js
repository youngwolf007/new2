import React from "react";

const EDIT_PEN_SRC = (process.env.PUBLIC_URL || "") + "/assets/img/edit-pen.svg";

const EditButton = React.memo(({ onClick, className = "ms-3" }) => (
  <i className={`edit-btn ${className}`} onClick={onClick}>
    <img src={EDIT_PEN_SRC} alt="edit" />
  </i>
));

EditButton.displayName = "EditButton";

export default EditButton;
