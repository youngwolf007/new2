import React from 'react';
import { Eye, PencilSquare, Lock, ChevronLeft, CheckCircleFill } from 'react-bootstrap-icons';

export default function Navbar({ 
  mode = "view", 
  role = "candidate",
  onModeChange,
  onSidebarToggle,
  showSidebarToggle = false,
  sidebarOpen = true,
  Title,
  Description,
  activeFilter = "all",
  disableModeChange=false
}) {
  
  const handleModeChange = (newMode) => {
    onModeChange?.(newMode);
  };

  const isFilling = mode === "fill";
  const isUpdating = mode === "update";
  const isViewing = mode === "view";
  const isReviewing = mode === "review";

  // Unified edit/lock toggle logic
  const showEditButton = isViewing; // Show edit icon in view mode
  const showLockButton = isUpdating || isReviewing; // Show lock icon in update/review mode

  // --- Dynamic Mode Indicator Content ---
  let modeIndicator = {
    text: 'View Only Mode',
    icon: <Lock size={16} />,
    className: 'mode-indicator-view'
  };

  if (isFilling) {
    modeIndicator = {
      text: 'Filling Mode',
      icon: <PencilSquare size={16} />,
      className: 'mode-indicator-edit' 
    };
  } else if (isUpdating) {
    modeIndicator = {
      text: 'Edit Mode Enabled',
      icon: <PencilSquare size={16} />,
      className: 'mode-indicator-edit' 
    };
  } else if (isReviewing) {
    modeIndicator = {
      text: 'HR Review Mode',
      icon: <CheckCircleFill size={16} />, 
      className: 'mode-indicator-review'
    };
  }

  return (
    <>


      {/* Main Navbar Structure (using mode-header class) */}
      <div className="mode-header">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: window.innerWidth < 768 ? 'flex-start' : 'center',
          flexWrap: 'wrap',
          gap: window.innerWidth < 576 ? '8px' : '16px'
        }}>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            {/* Sidebar Toggle Button */}
            {showSidebarToggle && (
              <button
                onClick={onSidebarToggle}
                className="sidebar-toggle-btn me-3"
                aria-label={sidebarOpen ? "Collapse Sidebar" : "Expand Sidebar"}
              >
                <ChevronLeft
                  size={window.innerWidth < 576 ? 20 : 24}
                  className={`sidebar-toggle-icon ${!sidebarOpen ? 'rotated' : ''}`}
                />
              </button>
            )}

            {/* Title and Subtitle (like in your FormPage) */}
            <div >
              <h1 className="mode-title">{Title ? `${Title} Form` : "Personal Information"}</h1>
              {Description && window.innerWidth >= 576 && <p className="mode-subtitle mb-0">
                {Description}
              </p>}
            </div>
          </div>

          {/* Mode Controls Section */}
          {!disableModeChange && (
            <div className="mode-controls" style={{ 
              width: window.innerWidth < 768 ? '100%' : 'auto',
              justifyContent: window.innerWidth < 768 ? 'flex-start' : 'flex-end'
            }}>
              
              {/* {//Mode Indicator - Not changed, as it's a display element}
              <div className={`mode-indicator ${modeIndicator.className}`}>
                {modeIndicator.icon}
                {modeIndicator.text}
              </div> */}

              {/* Unified Edit/Lock Toggle Control */}
              {showEditButton && (
                <button
                  onClick={() => {
                    // Edit icon clicked: change to update mode for candidate, review mode for HR
                    const newMode = role === "candidate" ? "update" : "review";
                    handleModeChange(newMode);
                  }}
                  className="mode-btn mode-btn-primary"
                  title={role === "candidate" ? "Enable Edit Mode" : "Enable Review Mode"}
                >
                  <PencilSquare size={16} />
                  {role === "candidate" ? "Edit" : "Review"}
                </button>
              )}
              
              {showLockButton && (
                <button
                  onClick={() => handleModeChange("view")}
                  className="mode-btn mode-btn-dark"
                  title="Switch to View Mode"
                >
                  <Lock size={16} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}