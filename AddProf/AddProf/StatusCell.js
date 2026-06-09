import React from "react";
import { Tag } from "primereact/tag";

export const StatusCell = ({ row }) => {
    if (row.duplicate) return <Tag value="Overwrite" severity="danger" />;
    if (row.status === "missing") return <Tag value="Missing Data" severity="warning" />;
    return <Tag value="Valid" severity="shortlist" />;
};
