import React from 'react';
// import { Card } from 'primereact/card';

export default function StatCard({ title, value, icon, color }) {
    return (
        <div className="stat-card">
            <div className="stat-content">
                <p className="label">{title}</p>
                <h3>{value}</h3>
            </div>
            <i className={`icon ${color}`}>
                <img alt={`${icon}`} src={process.env.PUBLIC_URL + `/assets/img/${icon}.svg`} />
            </i>
        </div>
    );
}