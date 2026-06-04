import React from 'react';
import { useLocation } from 'react-router-dom';
import './css/noaccess.css';

export const AccessDenied = () => {
    // Get query parameters from the URL
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const testParam = queryParams.get('test');
    
    return (
        <div style={{ position: 'relative', minHeight: '100vh' }}>
            <svg
                viewBox="0 0 960 540"
                xmlns="http://www.w3.org/2000/svg"
                xmlnsXlink="http://www.w3.org/1999/xlink"
                version="1.1"
                style={{
                    position: 'fixed',
                    left: 0,
                    bottom: '-10rem',
                    minWidth: '100vw',
                    minHeight: '100vh'
                }}
                preserveAspectRatio="none"
            >
                <rect x="0" y="0" width="960" height="540" fill="var(--surface-ground)"></rect>
                <path
                    d="M0 331L26.7 321C53.3 311 106.7 291 160 291C213.3 291 266.7 311 320 329.5C373.3 348 426.7 365 480 373.2C533.3 381.3 586.7 380.7 640 373.8C693.3 367 746.7 354 800 341.2C853.3 328.3 906.7 315.7 933.3 309.3L960 303L960 541L933.3 541C906.7 541 853.3 541 800 541C746.7 541 693.3 541 640 541C586.7 541 533.3 541 480 541C426.7 541 373.3 541 320 541C266.7 541 213.3 541 160 541C106.7 541 53.3 541 26.7 541L0 541Z"
                    fill="var(--purple-500)"
                    strokeLinecap="round"
                    strokeLinejoin="miter"
                ></path>
            </svg>
            <div className="access-denied-container">
                <div className="access-denied-content">
                    <div className="access-denied-title">Access Denied</div>
                    <p className="access-denied-message">{testParam || "You don't have the permissions to access this page"}</p>
                    {/* <button className="access-denied-button">
                        Go to Dashboard
                    </button> */}
                </div>
            </div>
        </div>
    );
};
