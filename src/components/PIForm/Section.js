import React, { useRef, useState, useEffect } from "react";
import FormWrapper from "./FormWrapper";
import { Button } from "primereact/button";

export default function Section({
  section,
  mode,
  currentSubFormUID,
  onSubFormSelect,
  currentSectionIndex,
  setCurrentSectionIndex,
  onFormSubmit,
  onFinalSubmit,
  onFormSkip,
  onFormAccept,
  onFormReject,
  onFormCancel,
  onFetchFormData,
  onUpdate,
  statusMap = {},
  totalSections = 0,
  submitting = false,
  longscroll = false,
  shouldFilterForms = false,
  isExpanded = false,
  onToggleExpand,
  sectionIndex,
  activeFilter = "all",
  onFileView, // Add file view handler prop
  onFileDownload, // Add file download handler prop
  onNavigateToSection, // Add navigation handler prop
  hasPrevVisibleSection, // Add helper function to check if there's a previous section with visible forms
  hasNextVisibleSection,// Add helper function to check if there's a next section with visible forms
  showToast,
  submissionIssues = [],
  declarationLocked = false,
}) {
  const [formStates, setFormStates] = useState({});

  const containerRef = useRef(null);

  // Sync form states with statusMap
  useEffect(() => {
    if (section?.sectionUID && statusMap[section.sectionUID]) {
      setFormStates(statusMap[section.sectionUID]);
    }
  }, [section?.sectionUID, statusMap]);

  useEffect(() => {
    // Only run if a specific subForm is selected
    if (!currentSubFormUID) return; 

    // Find the element for the active subform
    const activeFormId = `form-${currentSubFormUID}`;
    const activeFormElement = document.getElementById(activeFormId);

    if (activeFormElement) {
      // Find the main scrollable container (defined in PIFormRenderer.js)
      const mainContentScroll = document.querySelector('.main-content-scroll');
      
      if (mainContentScroll) {
          // Calculate the position relative to the scroll container
          const containerRect = mainContentScroll.getBoundingClientRect();
          const elementRect = activeFormElement.getBoundingClientRect();
          
          // Calculate the target scroll position (element's top relative to scroll container's top)
          // Adjust by -20 for a small buffer/padding
          const targetScrollTop = mainContentScroll.scrollTop + elementRect.top - containerRect.top;

          mainContentScroll.scrollTo({
              top: targetScrollTop - 20, 
              behavior: 'smooth'
          });
      } else {
        // Fallback (e.g., if class name changes or main container is window)
        activeFormElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [currentSubFormUID, section.sectionUID]);

  // Mode-based read-only logic
  const isReadOnly = !(mode === "fill" || mode === "update");
  const isEditable = !isReadOnly;

  const sortSubForms = (forms = []) => {
    const sorted = [...forms].sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));
    const declarationForms = sorted.filter((f) => f.formName === "Declaration");
    const otherForms = sorted.filter((f) => f.formName !== "Declaration");
    return [...otherForms, ...declarationForms];
  };
  // Filter visible subforms based on activeFilter
  const getVisibleSubForms = () => {
    if (!section?.subForms) return [];

    console.log('Section filtering:', {
      sectionUID: section.sectionUID,
      activeFilter,
      shouldFilterForms,
      mode,
      totalForms: section.subForms.length
    });

    // If shouldFilterForms is true, use activeFilter for filtering
    if (shouldFilterForms) {
      const filtered = section.subForms.filter((f) => {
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
          // For "all" filter, show all forms that have a status (not pending submission)
          return status && status !== "pending submission";
        }
        
        // Default: show all forms
        return true;
      });
      
      console.log('Filtered forms count:', filtered.length);
      //return sortSubForms(filtered);
      return filtered;
    }

    // If not filtering, show all forms
    console.log('Not filtering, showing all forms');
    //return sortSubForms(section.subForms);
    return section.subForms; 
  };


  const visibleSubForms = getVisibleSubForms();

  // Adjusted scrollToNextForm to scroll the main container
  const scrollToNextForm = () => {
    if (!visibleSubForms || visibleSubForms.length === 0) return;
    
    // Find the index of the current form in the visible forms
    const currentFormIndex = visibleSubForms.findIndex(
      (f) => f.formUID === currentSubFormUID
    );
    
    // If current form is found and there's a next form, scroll to it
    if (currentFormIndex !== -1 && currentFormIndex < visibleSubForms.length - 1) {
      const nextForm = visibleSubForms[currentFormIndex + 1];
      const nextFormId = `form-${nextForm.formUID}`;
      const nextFormElement = document.getElementById(nextFormId);
      
      if (nextFormElement) {
        const mainContentScroll = document.querySelector('.main-content-scroll');
        if (mainContentScroll) {
          const containerRect = mainContentScroll.getBoundingClientRect();
          const elementRect = nextFormElement.getBoundingClientRect();
          const targetScrollTop = mainContentScroll.scrollTop + elementRect.top - containerRect.top;

          mainContentScroll.scrollTo({
              top: targetScrollTop - 20,
              behavior: 'smooth'
          });
        } else {
           nextFormElement.scrollIntoView({ behavior: "smooth" });
        }
        
        // Also update the current subform UID to the next form
        onSubFormSelect(nextForm.formUID);
      }
    } else if (currentFormIndex !== -1 && currentFormIndex === visibleSubForms.length - 1) {
      // If we're at the last form in this section, try to go to the next section
      if (hasNextVisibleSection && typeof hasNextVisibleSection === 'function' && hasNextVisibleSection()) {
        onNavigateToSection?.(currentSectionIndex + 1);
      }
    }
  };

  const handleFormSubmit = async (formName, values) => {
    await onFormSubmit(section.sectionUID, formName, values);
    // Give a short delay for status update to propagate before scrolling
    //setTimeout(scrollToNextForm, 100);
    setTimeout(() => {
      scrollToNextForm();
    }, 100);
  };
  const handleFinalSubmit = async (formName, values) => {
    await onFinalSubmit(section.sectionUID, formName, values);
    // Give a short delay for status update to propagate before scrolling
    //setTimeout(scrollToNextForm, 100);
    setTimeout(() => {
      scrollToNextForm();
    }, 100);
  };
  const handleFormSkip = (formUID) => {
    onFormSkip?.(section.sectionUID, formUID);
    // Give a short delay for status update to propagate before scrolling
    //setTimeout(scrollToNextForm, 100);
    setTimeout(() => {
      scrollToNextForm();
    }, 100);
  };

  const handleFormAccept = async (formUID,formName,remarks) => {
    await onFormAccept(section.sectionUID, formUID,formName,remarks);
  };

  const handleFormReject = async (formUID,formName,remarks) => {
    await onFormReject(section.sectionUID, formUID,formName,remarks);
  };



  if (!section) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-600">No section selected</h2>
          <p className="text-gray-500">Please select a section from the sidebar</p>
        </div>
      </div>
    );
  }

  // In longscroll mode, don't render sections with no visible forms
  if (longscroll && visibleSubForms.length === 0) {
    return null;
  }

  // Render as accordion in longscroll mode
  if (longscroll) {
    return (
      <div ref={containerRef} className="accordion-item section-accordion">
        <h2 className="accordion-header" id={`heading-section-${sectionIndex}`}>
          <button
            className={`accordion-button ${!isExpanded ? "collapsed" : ""}`}
            type="button"
            onClick={() => onToggleExpand?.(sectionIndex)}
            aria-expanded={isExpanded ? "true" : "false"}
            aria-controls={`collapse-section-${sectionIndex}`}
          >
            <div className="d-flex justify-content-between w-100 align-items-center">
              <div>
                <span className="fw-bold">{section.title}</span>
                {section.description && (
                  <span className="ms-2 text-muted small">- {section.description}</span>
                )}
              </div>
            </div>
          </button>
        </h2>
        <div
          id={`collapse-section-${sectionIndex}`}
          className={`accordion-collapse collapse ${isExpanded ? "show" : ""}`}
          aria-labelledby={`heading-section-${sectionIndex}`}
        >
          <div className="accordion-body">
            {/* Forms List */}
            {visibleSubForms.length === 0 ? (
              <div className="text-center py-4 text-muted small">
                {shouldFilterForms && (mode === "fill" || mode === "update")
                  ? "All forms in this section are completed!"
                  : "No forms available in this section."}
              </div>
            ) : (
              visibleSubForms.map((form) => {
                const formStatus = statusMap[section.sectionUID]?.[form.formUID] ?? null;
                const isActive = currentSubFormUID === form.formUID;
                // const isDeclaration = form.formName === "Declaration";
                // const isLocked = isDeclaration && declarationLocked;
                return (
                  <div
                    key={form.formUID}
                    id={`form-${form.formUID}`}
                    className={`subform-card`}
                    onClick={() => onSubFormSelect(form.formUID)}
                  >
                    {/* {isLocked && (
                      <div className="alert alert-info mb-2">
                        Complete all other forms before filling the declaration.
                      </div>
                    )} */}
                    <FormWrapper
                      formUID={form.formUID}
                      formName={form.formName}
                      formConfig={{
                        formUID: form.formUID,
                        title: form?.title,
                        description: form?.description,
                        isOptional: form.isOptional ?? false,
                        isDocRequired: form.isDocRequired ?? false,
                        allowedDocTypes: form.allowedDocTypes,
                        maxDocSizeInKB: form.maxDocSizeInKB,
                        maxDocCount: form.maxDocCount,
                        jsonData:form?.JsonData ?? form?.jsonData,
                        documents: form?.documents,
                        status: formStatus,
                        remarks: form?.remarks
                      }}
                      mode={mode}
                      initialValues={form.initialValues ?? {}}
                      readOnly={!isEditable}
                      onSubmit={async (formName, values) => await handleFormSubmit(formName, values)}
                      onFinalSubmit={async (formName, values) => await handleFinalSubmit(formName, values)}
                      onSkip={() => handleFormSkip(form.formUID)}
                      onAccept={async (remarks) =>  await handleFormAccept(form.formUID,form.formName,remarks)}
                      onReject={async (remarks) => await handleFormReject(form.formUID,form.formName, remarks)}
                      onFetchFormData={onFetchFormData}
                      onUpdate={onUpdate}
                      onCancel={onFormCancel}
                      scrollToNextForm={scrollToNextForm}
                      isActive={isActive}
                      submitting={submitting}
                      onFileView={onFileView} // Pass file view handler up
                      onFileDownload={onFileDownload} // Pass file download handler up
                      longscroll={longscroll}
                      showToast={showToast} // Pass the toast function
                      // submissionIssues={submissionIssues}
                      // declarationLocked={isLocked}
                    />
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  }

  // Normal mode rendering
  return (
    <div ref={containerRef} >
      {/* Section Header */}
      {/* <div className="d-flex justify-content-between align-items-start section-header">
        <div>
          <h5 className="mb-1 text-dark fw-bold">{section.title}</h5>
          {section.description && (
            <p className="text-muted small mb-0">{section.description}</p>
          )}
        </div>

      </div> */}

      {/* Forms List */}
      {visibleSubForms.length === 0 ? (
        <div className="text-center py-4 text-muted small">
            {shouldFilterForms && (mode === "fill" || mode === "update")
              ? "All forms in this section are completed!"
              : "No forms available in this section."}
        </div>
      ) : (
        visibleSubForms.map((form) => {
          const formStatus = statusMap[section.sectionUID]?.[form.formUID] ?? null;
          const isActive = currentSubFormUID === form.formUID;
          const isDeclaration = form.formName === "Declaration";
          const isLocked = isDeclaration && declarationLocked;
          return (
            <div
              key={form.formUID}
              id={`form-${form.formUID}`}
              className={`subform-card`}
              onClick={() => onSubFormSelect(form.formUID)} 
            >
              {/* {isLocked && (
                <div className="alert alert-info mb-2">
                  Complete all other forms before filling the declaration.
                </div>
              )} */}
              <FormWrapper
                formUID={form.formUID}
                formName={form.formName}
                formConfig={{
                  formUID: form.formUID,
                  title: form?.title,
                  description: form?.description,
                  isOptional: form.isOptional ?? false,
                  isDocRequired: form.isDocRequired ?? false,
                  allowedDocTypes: form.allowedDocTypes,
                  maxDocCount: form.maxDocCount,
                  maxDocSize: 1000 * (form.maxDocSizeInKB ?? 0),
                  jsonData: form?.jsonData,
                  documents: form?.documents,
                  status: formStatus,
                  remarks: form?.remarks
                }}
                mode={mode}
                initialValues={form.initialValues ?? {}}
                readOnly={!isEditable}
                onSubmit={async (formName,values) => await handleFormSubmit(formName, values)}
                onFinalSubmit={async (formName, values) => await handleFinalSubmit(formName, values)}
                onSkip={() => handleFormSkip(form.formUID)}
                onAccept={async (remarks) => await handleFormAccept(form.formUID,form.formName,remarks)}
                onReject={async (remarks) => await handleFormReject(form.formUID,form.formName, remarks)}
                onFetchFormData={onFetchFormData}
                onUpdate={onUpdate}
                onCancel={onFormCancel}
                scrollToNextForm={scrollToNextForm}
                isActive={isActive}
                submitting={submitting}
                onFileView={onFileView} // Pass file view handler up
                onFileDownload={onFileDownload} // Pass file download handler up
                longscroll={longscroll}
                showToast={showToast} // Pass the toast function
                submissionIssues={submissionIssues}
                declarationLocked={isLocked}
              />
            </div>
          );
        })
      )}

      {/* Section Navigation - Hidden in longscroll mode */}
      {!longscroll && (
        <div className="section-navigation">
          <div className="section-nav-buttons">
            <Button
              type="button"
              label={window.innerWidth < 576 ? "Previous" : "Previous Section"}
              icon="pi pi-arrow-left"
              className="prev-section-btn"
              onClick={() => onNavigateToSection?.(currentSectionIndex - 1)}
              disabled={currentSectionIndex === 0 || (hasPrevVisibleSection && typeof hasPrevVisibleSection === 'function' && !hasPrevVisibleSection())}
            />

            <Button
              type="button"
              label={window.innerWidth < 576 ? "Next" : "Next Section"}
              iconPos="right"
              icon="pi pi-arrow-right"
              className="next-section-btn"
              onClick={() => onNavigateToSection?.(currentSectionIndex + 1)}
              disabled={currentSectionIndex >= totalSections - 1 || (hasNextVisibleSection && typeof hasNextVisibleSection === 'function' && !hasNextVisibleSection())}
            />
          </div>
        </div>
      )}
    </div>
  );
}