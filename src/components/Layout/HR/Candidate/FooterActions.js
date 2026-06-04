import React from "react";
import { Button } from "primereact/button";

export default function FooterActions({ onReject, onVerify }) {
    return (
        <div className="employee-docs__footer d-flex justify-content-end gap-2">
            <Button label="Notify to Candidate" severity="secondary" size="small"  onClick={onReject} />
            {/* <Button label="VERIFY Pradeep" severity="secondary" size="small" onClick={onVerify} /> */}
        </div>
    );
}