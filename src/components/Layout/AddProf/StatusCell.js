import React from "react";
import { Tag } from "primereact/tag";

export const StatusCell = ({ row }) => {
    if (row.status === "duplicate") return <Tag value="Duplicate" severity="danger" />;
    if (row.status === "parsing") return <Tag value="Parsing..." severity="info" />;
    if (row.status === "error") return <Tag value="Parse Failed" severity="danger" />;
    if (row.status === "missing") return <Tag value="Missing Data" severity="warning" />;
    return <Tag value="Valid" severity="success" />;
};
