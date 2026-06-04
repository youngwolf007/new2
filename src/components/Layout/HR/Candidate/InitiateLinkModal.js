import React from "react";
import { Dialog } from "primereact/dialog";
import { RadioButton } from "primereact/radiobutton";
import { Button } from "primereact/button";


export default function InitiateLinkModal({ visible, onHide, selectedIds ,onInitiateSelectedCandidate}) {
    const [selectedDoc, setSelectedDoc] = React.useState("pre");
    const InitiateHandler = async () => {
        onHide();
        const resp = onInitiateSelectedCandidate(selectedDoc, selectedIds)
    }
    const footer = (
        <div className="d-flex justify-content-end">
            <Button
                label="Continue"
                onClick={InitiateHandler}
            />
        </div>
    );

    return (
        <Dialog
            header="Initiate Link"
            visible={visible}
            onHide={onHide}
            footer={footer}
            style={{ width: "400px" }}
            closable
            modal
            className="initiate-link-modal"
        >
            <div className="p-field-radiobutton">
                <RadioButton
                    inputId="pre"
                    name="docType"
                    value="pre"
                    onChange={(e) => setSelectedDoc(e.value)}
                    checked={selectedDoc === "pre"}
                />
                <label htmlFor="pre" className="ms-2">Pre Offer Documents</label>
            </div>
            <div className="p-field-radiobutton mt-3">
                <RadioButton
                    inputId="post"
                    name="docType"
                    value="post"
                    onChange={(e) => setSelectedDoc(e.value)}
                    checked={selectedDoc === "post"}
                />
                <label htmlFor="post" className="ms-2">Post Offer Documents</label>
            </div>
        </Dialog>
    );
}