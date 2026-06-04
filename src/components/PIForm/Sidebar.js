import React, { useEffect, useState } from "react";
import { CheckCircle, ClockFill, Circle, ChevronDown, ChevronRight, DoorClosedFill, XCircle } from "react-bootstrap-icons";

// --- UTILITY FUNCTIONS (Outside Component) ---

const iconForStatus = (status, isActive) => {
  // if (isActive) {
  //   return <Circle className="step-icon active-icon" />;
  // }
  switch (status) {
    case "accepted":
      return <CheckCircle className="step-icon accepted" />;
    case "completed":
      return <CheckCircle className="step-icon completed" />;
    case "pending":
      return <ClockFill className="step-icon pending" />;
    // case "rejected":
    //   return <XCircle className="step-icon rejected" />;
    case "untouched":
    default:
      return <Circle className="step-icon untouched" />;
  }
};

const mapStatusToTemplate = (status) => {
  if (status === "accepted" || status === "skipped") return "accepted";
  if(status ==="pending") return "completed";
  if (status === "rejected" || status === "pending submission") return "pending";
  return "untouched";
};

const calculateSectionStatus = (section, statusMap, visitedSections, mode, currentSectionIndex, sectionIndex) => {
  const sectionUID = section.sectionUID;
  
  const isCurrentSection = currentSectionIndex === sectionIndex;
  const isVisited = visitedSections.has(sectionUID);
  if (!section.subForms || section.subForms.length === 0) return "completed";

  const statuses = section.subForms.map(f => {
    const status = statusMap[sectionUID]?.[f.formUID];
    return {
      raw: status,
    };
  });
    // Special rule: If all subforms are accepted and this is not the current section, mark as accepted
  const allAccepted = statuses.every(s => s.raw === "accepted");
  if (allAccepted && !isCurrentSection) {
    return "accepted";
  }

    // HR Mode: Section is completed only if all subforms are "accepted"
  if (mode === "review") {
    if (allAccepted) {
      return "accepted";
    }
    // If not visited, return untouched (preserving previous logic for all other cases)
    if (!isVisited) {
      return "untouched";
    }
    return "pending";
  }
  // Special rule: If all subforms are pending and this is not the current section, mark as completed
  const allCompleted = statuses.every(s => s.raw === "pending" || s.raw === "skipped" || s.raw === "accepted");
  if (allCompleted && !isCurrentSection) {
    return "completed";
  }
  // If not visited, return untouched (preserving previous logic for all other cases)
  if (!isVisited) {
    return "untouched";
  }
  // Candidate Mode: Section is completed if no subforms are "pending submission" or "rejected"
  const isPendingOrRejected = statuses.some(s => 
    s.raw === null || s.raw === "pending submission" || s.raw === "rejected"
  );
  
  if (isPendingOrRejected) {
    return "pending";
  }

  return "completed";
};

// --- COMPONENT START ---

export default function Sidebar({
  sections,
  currentSectionIndex,
  currentSubFormUID,
  onSectionChange,
  onSubFormChange,
  statusMap,
  mode,
  shouldFilterForms = false,
  visitedSections,
  role = "candidate",
  activeFilter = "all",
}) {
  // console.log('Sidebar received visitedSections:', Array.from(visitedSections));
  
  const initialSectionUID = sections.length > currentSectionIndex ? sections[currentSectionIndex].sectionUID : null;
  const [expandedSections, setExpandedSections] = useState(
    initialSectionUID ? [initialSectionUID] : []
  );
  
  // Keep only the active section expanded, collapse all others
  useEffect(() => {
    const activeSectionUID = sections[currentSectionIndex]?.sectionUID;
    if (activeSectionUID) {
      setExpandedSections([activeSectionUID]);
    }
  }, [currentSectionIndex, sections]);

  const toggleSection = (sectionUID) => {
    // Only allow expanding/collapsing, but keep only one section expanded at a time
    setExpandedSections(prev => 
      prev.includes(sectionUID) 
        ? [] // Collapse if clicking the same section
        : [sectionUID] // Expand only this section, collapse others
    );
  };
  const styleBlock = `
  .portal-sidebar {
    width: 320px;
    border-right: 1px solid #e5e5e5;
    /* Reduced top/bottom padding */
    padding: 16px 16px; 
    background: #fafafa;
    height: 100vh;
    overflow-y: auto;
    font-family: Inter, "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial;
  }

  .progress-steps {
    list-style: none;
    /* Reduced margin */
    margin: 0;
    padding: 0;
    position: relative;
  }

  /* Master Vertical Line */
  .progress-steps::before {
    content: "";
    position: absolute;
    /* Adjusted top offset for tighter steps */
    top: 24px; 
    left: 12px;
    /* Thinner line for elegance */
    width: 1px; 
    /* Adjusted height calculation */
    height: calc(100% - 24px); 
    background: #e0e0e0;
    z-index: 0;
  }

  /* Vertical line segment for each section */
  .progress-steps > li {
    position: relative;
  }

  .progress-steps > li:not(:last-child)::after {
    content: "";
    position: absolute;
    /* Adjusted top offset for tighter steps */
    top: 24px; 
    left: 12px;
    /* Thinner line for elegance */
    width: 1px; 
    bottom: 0;
    background: #e0e0e0;
    z-index: 1;
  }

  .progress-steps > li.completed:not(:last-child)::after,
  .progress-steps > li.active:not(:last-child)::after {
    background: #0d6efd;
  }
  
  /* Special handling for last section if it's active/completed */
  .progress-steps > li:last-child.completed::after,
  .progress-steps > li:last-child.active::after {
    content: "";
    position: absolute;
    /* Adjusted top offset for tighter steps */
    top: 24px; 
    left: 12px;
    /* Thinner line for elegance */
    width: 1px; 
    bottom: 0;
    background: #0d6efd;
    z-index: 1;
  }

  .progress-step {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    /* Tighter vertical padding */
    padding: 6px 4px 6px 0; 
    cursor: pointer;
    position: relative;
    transition: all 0.2s ease;
    z-index: 1;
  }

  .progress-step:hover {
    background: rgba(13, 110, 253, 0.05);
    border-radius: 6px;
    padding-left: 4px;
  }

  .icon-wrapper {
    /* Reduced width for a more compact look */
    width: 24px; 
    display: flex;
    justify-content: center;
    flex-shrink: 0;
    position: relative;
    z-index: 2;
    background: #fafafa;
  }

  .step-icon {
    /* Maintained size */
    font-size: 18px; 
  }

  .step-icon.completed {
    color: #28a745;
  }

  .step-icon.pending {
    color: #ffc107;
  }

  .step-icon.accepted {
    color: #198754;
  }

  .step-icon.untouched {
    color: #9e9e9e;
  }

  .step-icon.active-icon {
    color: #0d6efd;
  }

  .step-text {
    flex: 1;
    min-width: 0;
  }

  .step-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .step-title-wrapper {
    flex: 1;
    min-width: 0;
  }

  .step-title {
    /* Font size maintained as requested */
    font-size: 14px; 
    font-weight: 500;
    color: #222;
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .step-badge {
    background-color: #dc3545;
    color: white;
    border-radius: 10px;
    padding: 2px 6px;
    font-size: 12px;
  }

  .progress-step.active .step-title {
    color: #0d6efd;
    font-weight: 700;
  }

  .step-subtitle {
    font-size: 12px;
    color: #777;
    /* Reduced top margin for tighter text */
    margin-top: 0px; 
  }

  .progress-step.active .step-subtitle {
    color: #0d6efd;
  }

  /* Subforms */
  .subforms-list {
    list-style: none;
    /* Reduced top/bottom margin */
    margin: 4px 0 4px 0; 
    padding: 0;
    position: relative;
  }

  .subform-item {
    /* Reduced vertical padding */
    padding: 3px 0 3px 36px; 
    cursor: pointer;
    position: relative;
    display: flex;
    align-items: center;
    /* Tighter gap */
    gap: 6px; 
    transition: all 0.2s ease;
  }

  .subform-item:hover {
    background: rgba(13, 110, 253, 0.05);
    border-radius: 4px;
    margin-left: -4px;
    /* Adjusted padding-left to match new list item padding */
    padding-left: 40px; 
  }

  /* Horizontal connector from main line to subform */
  .subform-item::before {
    content: "";
    position: absolute;
    /* Adjusted left position to align with new icon-wrapper width */
    left: 10px; 
    top: 50%;
    width: 16px;
    /* Slimmer line */
    height: 1px; 
    background: #e0e0e0;
    z-index: 1;
  }
  
  .subform-item.active::before {
    background: #0d6efd;
  }

  .subform-indicator {
    /* Reduced size for a more subtle look and to save space */
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
    position: relative;
    z-index: 2;
  }

  .subform-indicator.completed {
    background: #28a745;
  }

  .subform-indicator.pending {
    background: #ffc107;
  }

  .subform-indicator.untouched {
    background: #dee2e6;
  }

  .subform-item.active .subform-indicator {
    /* Adjusted active size to be slightly larger than the new base size */
    width: 8px;
    height: 8px;
    border: 2px solid #0d6efd;
    background: #fff;
  }

  .subform-title {
    /* Slightly smaller font for better vertical elegance */
    font-size: 12.5px;
    color: #555;
    font-weight: 500;
  }

  .subform-item.active .subform-title {
    color: #0d6efd;
    font-weight: 600;
  }
  
  .optional-text {
    font-size: 11px;
    color: #6c757d;
    background: #e9ecef;
    padding: 1px 6px;
    border-radius: 4px;
    margin-left: auto; 
  }
  
  .subform-item.active .optional-text {
    background: #b3d4ff;
    color: #0d6efd;
  }

  @media (max-width: 991px) {
    .portal-sidebar {
      width: 100%;
      height: auto;
      border-right: none;
      border-bottom: 1px solid #e5e5e5;
    }
  }
`;
  const filterSubForms = (section) => {
    if (!section.subForms) return [];
    
    // If shouldFilterForms is true, use activeFilter for filtering
    if (shouldFilterForms) {
      return section.subForms.filter((f) => {
        const status = statusMap[section.sectionUID]?.[f.formUID] ?? null;

        // Filter based on activeFilter
        if (activeFilter === "accepted") {
          return status === "accepted";
        } else if (activeFilter === "rejected") {
          return status === "rejected";
        } else if (activeFilter === "pending") {
          return status === "pending";
        } else if (activeFilter === "pending_submission") {
          return !status || status === "pending submission";
        } else if (activeFilter === "all") {
          return status && status !== "pending submission";
        }
        
        // Default: show all forms
        return true;
      });
    }

    // If not filtering, show all forms
    return section.subForms;
  };

  return (
    <aside className="portal-sidebar">


      <ul className="progress-steps">
        {sections.map((section, sectionIndex) => {
          const sectionUID = section.sectionUID;
          const isActiveSection = currentSectionIndex === sectionIndex;
          const isExpanded = expandedSections.includes(sectionUID);
          const subForms = filterSubForms(section);
          const hasSubforms = subForms.length > 0;
          
          const sectionStatus = calculateSectionStatus(section, statusMap, visitedSections, mode, currentSectionIndex, sectionIndex); 
          const isSectionLinkActive = isActiveSection;
          
          // Section should be treated as active if it's the current section (even with subform selected)
          const isSectionActive = isActiveSection;
          
          // Calculate count of rejected subforms
          let rejectedCount = 0;
          if (section.subForms && statusMap[section.sectionUID]) {
            rejectedCount = section.subForms.filter(subform => {
              const status = statusMap[section.sectionUID][subform.formUID];
              return status === "rejected";
            }).length;
          }
          
          // Hide sections with no visible forms
          if (!hasSubforms) {
            return null;
          }
          
          return (
            <li key={sectionUID} className={`${isSectionActive ? "active" : ""} ${sectionStatus}`}>
              <div
                className={`progress-step ${isSectionLinkActive ? "active" : ""} ${sectionStatus}`}
                onClick={() => {
                  toggleSection(sectionUID);
                  onSectionChange(sectionIndex);
                }}
              >
                <div className="icon-wrapper">
                  {iconForStatus(sectionStatus, isSectionLinkActive)}
                </div>
                <div className="step-text">
                  <div className="step-header">
                    <div className="step-title-wrapper">
                      <div className="step-title">
                        {section.title} 
                        {rejectedCount > 0 && (
                          <span className="step-badge">
                            {rejectedCount}
                          </span>
                        )}
                      </div>
                      {section.description && (
                        <div className="step-subtitle">{section.description}</div>
                      )}
                    </div>
                    {hasSubforms && (
                      <div className="expand-icon">
                        {isExpanded ? <ChevronDown /> : <ChevronRight />}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Subforms */}
              {hasSubforms && isExpanded && (
                <ul className="subforms-list">
                  {subForms.map((subform) => {
                    const subformUID = subform.formUID;
                    const isSubformActive = isActiveSection && subformUID === currentSubFormUID;
                    const subformStatus = mapStatusToTemplate(statusMap[sectionUID]?.[subformUID]);
                    
                    return (
                      <li
                        key={subformUID}
                        className={`subform-item ${isSubformActive ? "active" : ""}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSubFormChange(subformUID);
                        }}
                      >
                        <div className={`subform-indicator ${subformStatus}`}></div>
                        
                        <div className="subform-title">{subform.title}</div>
                        
                        {subform.isOptional && (
                          <span className="optional-text">Optional</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}