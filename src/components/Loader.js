import React from "react";

const Loader = React.memo(() => (
    <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.5)", color: "white", fontSize: "24px", zIndex: 1 }}>
        <i className="pi pi-spin pi-spinner" style={{ fontSize: '3rem' }}></i>
    </div>
));




export default Loader;