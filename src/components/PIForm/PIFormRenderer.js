import Sidebar from "./Sidebar";
import Section from "./Section"; // Assuming Section component exists and handles form rendering
import Navbar from "./Navbar"; // Assuming Navbar component exists
import React, { useState, useEffect, useCallback, useMemo } from "react";
import "./css/candidatePortal.css";
import "./css/piform.css";
import CandidateHeaderNew from "./CandidateHeaderNew";
import FileViewer from "./FileViewer";
import { Toast } from "primereact/toast";
import { string } from "yup";
import { ConfirmDialog } from "primereact/confirmdialog";

export default function PIFormRenderer({
  onFetchFormData,
  onFetchFile, // Add onFetchFile prop
  role = "candidate",
  onSaveForm,
  onUpdateForm,
  onCancelForm,
  onFetchSubFormData,
  onFormVerify,
  longscroll = false,
  employee = {
    fullName: "Karan Kumar",
    email: "karan.kumar@samsung.com",
    phone: "9858585988",
    id: "6753154",
    date: "08-June-2025",
    status: "Pending",
    documentType: "pre",
  },
  initialFilter,
  onFinalSubmit,
  disableFilterChange = false,
  disableModeChange = false,
  initialMode = "none",
}) {
  // Calculate initialFilter if not provided
  const calculatedInitialFilter =
    initialFilter !== undefined
      ? initialFilter
      : (() => {
          const employeeStatus = employee?.status;
          console.log(employeeStatus);
          if (role === "candidate") {
            if (
              employeeStatus === "Pending" ||
              employeeStatus === "Initiated"
            ) {
              return "pending_submission";
            } else if (employeeStatus === "Rejected") {
              return "rejected";
            } else {
              return "all";
            }
          } else if (role === "hr") {
            if (employeeStatus === "Accepted") {
              return "all";
            } else {
              return "pending";
            }
          }

          return "all"; // Default fallback
        })();

  const calculateInitialMode = (filter) => {
    if (filter === "pending_submission") {
      if (role === "candidate") return "fill";
      else if (role === "hr") return "review";
    } else if (filter === "rejected") {
      return role === "candidate" ? "update" : "view";
    } else if (filter === "none") {
      if (role === "hr" && initialMode === "review") return initialMode;
      else if (
        role === "candidate" &&
        (initialMode === "update" || initialMode === "fill")
      )
        return initialMode;
    }
    return "view";
  };
  const initialMode2 = calculateInitialMode(calculatedInitialFilter);
  const [sectionsData, setSectionsData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [currentSubFormUID, setCurrentSubFormUID] = useState("");
  const [statusMap, setStatusMap] = useState({});
  const [visitedSections, setVisitedSections] = useState(new Set());
  const [mode, setMode] = useState(initialMode2);
  const [sidebarOpen, setSidebarOpen] = useState(role === "hr" ? false : true);
  const [visibleSectionIndex, setVisibleSectionIndex] = useState(0);
  const [expandedSectionIndex, setExpandedSectionIndex] = useState(0);
  const [activeFilter, setActiveFilter] = useState(calculatedInitialFilter);
  const [selectedFile, setSelectedFile] = useState(null); // File viewer state
  const [viewerOpen, setViewerOpen] = useState(false); // File viewer state
  const toast = React.useRef(null);

  // Ensure sectionsData is always an array
  const safeSectionsData = Array.isArray(sectionsData) ? sectionsData : [];

  // // --- Helper Function: Check if forms should be filtered ---
  // const shouldFilterForms = useCallback(() => {
  //   return (mode === "fill" || mode === "update" || mode === "review");
  // }, [activeFilter, mode]);

  // --- Utility Function: Get first allowed subform ---
  const getFirstAllowedSubFormUID = useCallback(
    (section, statusMap, mode, filter = "all") => {
      if (!section?.subForms) return null;
      const allowedSubForms = section.subForms.filter((f) => {
        const status = statusMap[section.sectionUID]?.[f.formUID] ?? null;

        // Apply filter-based logic
        if (filter === "accepted") {
          return status === "accepted";
        } else if (filter === "rejected") {
          return status === "rejected";
        } else if (filter === "pending") {
          return status === "pending"; //&& f.formName!=="Declaration";
        } else if (filter === "pending_submission") {
          return !status || status === "pending submission";
        } else if (filter === "all") {
          return status && status !== "pending submission";
        } else if (filter === "none") {
          return true;
        }
        // Default: show all forms
        return true;
      });
      return allowedSubForms[0]?.formUID;
    },
    []
  );

  // --- Load Data Effect ---
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await onFetchFormData();
        // Ensure data is always an array, even if null/undefined is returned
        //setSectionsData(Array.isArray(data) ? data : []);
        const normalizedSections = (Array.isArray(data) ? data : []).map(
          (section) => ({
            ...section,
            subForms: [...(section.subForms || [])].sort(
              (a, b) => (a.sequence ?? 0) - (b.sequence ?? 0)
            ),
          })
        );
        const declarationSections = normalizedSections.filter((section) =>
          (section.subForms || []).some(
            (form) => form.formName === "Declaration"
          )
        );
        const otherSections = normalizedSections.filter(
          (section) =>
            !(section.subForms || []).some(
              (form) => form.formName === "Declaration"
            )
        );
        const orderedSections = [...otherSections, ...declarationSections];
        setSectionsData(orderedSections);
        // Initialize status map from existing form data
        const initialStatusMap = {};
        if (orderedSections) {
          data.forEach((section) => {
            initialStatusMap[section.sectionUID] = {};
            section.subForms?.forEach((form) => {
              initialStatusMap[section.sectionUID][form.formUID] = form.status
                ? form.status.toLowerCase()
                : "pending submission";
            });
          });
        }
        setStatusMap(initialStatusMap);
      } catch (error) {
        console.error("Error loading data:", error);
        setError(error.message || "Error loading form data. Please try again.");
        // Set sectionsData to empty array on error
        setSectionsData([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [onFetchFormData, activeFilter]);

  // --- Initialize Current Form Effect (runs after data load) ---
  useEffect(() => {
    // Only run on initial load when no sections have been visited
    if (sectionsData && sectionsData.length > 0 && visitedSections.size === 0) {
      // Find the first section with visible forms based on the current filter
      let firstSectionIndex = -1;
      let firstSection = null;

      // Search through all sections to find the first one with visible forms
      for (let i = 0; i < safeSectionsData.length; i++) {
        if (hasVisibleForms(safeSectionsData[i])) {
          firstSectionIndex = i;
          firstSection = safeSectionsData[i];
          break;
        }
      }

      // If we found a section with visible forms, use it
      if (firstSectionIndex !== -1 && firstSection) {
        const firstUID = getFirstAllowedSubFormUID(
          firstSection,
          statusMap,
          mode,
          activeFilter
        );

        setCurrentSectionIndex(firstSectionIndex);
        if (firstUID) setCurrentSubFormUID(firstUID);
        else setCurrentSubFormUID("");

        // Mark the initial section as visited so its status is calculated immediately
        setVisitedSections((prev) => {
          const newSet = new Set(prev);
          newSet.add(firstSection.sectionUID);
          return newSet;
        });

        // In longscroll mode, also expand this section
        if (!!longscroll) {
          setExpandedSectionIndex(firstSectionIndex);
        }
      } else {
        // Fallback to first section if no sections have visible forms
        const initialSectionIndex = 0;
        const initialSection = safeSectionsData[initialSectionIndex];
        const firstUID = getFirstAllowedSubFormUID(
          initialSection,
          statusMap,
          mode,
          activeFilter
        );

        setCurrentSectionIndex(initialSectionIndex);
        if (firstUID) setCurrentSubFormUID(firstUID);
        else setCurrentSubFormUID("");

        // Mark the initial section as visited so its status is calculated immediately
        setVisitedSections((prev) => {
          const newSet = new Set(prev);
          newSet.add(initialSection.sectionUID);
          return newSet;
        });
      }
    }
  }, [
    safeSectionsData?.length,
    visitedSections.size,
    activeFilter,
    mode,
    statusMap,
    longscroll,
  ]);

  // --- Mode Sync Effect ---
  useEffect(() => {
    setMode(initialMode2);
  }, [initialMode2]);

  // --- Handle form navigation when status changes ---
  useEffect(() => {
    // Skip if no current form or no sections
    if (!currentSubFormUID || !safeSectionsData || !safeSectionsData.length)
      return;

    // Get current section inside the effect
    const currentSection = safeSectionsData[currentSectionIndex];
    if (!currentSection) return;

    // Check if current form still matches the active filter
    const currentFormStatus =
      statusMap[currentSection.sectionUID]?.[currentSubFormUID];
    let formMatchesFilter = true;

    if (activeFilter === "accepted") {
      formMatchesFilter = currentFormStatus === "accepted";
    } else if (activeFilter === "rejected") {
      formMatchesFilter = currentFormStatus === "rejected";
    } else if (activeFilter === "pending") {
      formMatchesFilter = currentFormStatus === "pending";
    } else if (activeFilter === "pending_submission") {
      formMatchesFilter =
        !currentFormStatus || currentFormStatus === "pending submission";
    } else if (activeFilter === "all") {
      formMatchesFilter =
        !!currentFormStatus && currentFormStatus !== "pending submission";
    } else if (activeFilter === "none") {
      formMatchesFilter = true;
    }
    // If current form no longer matches filter, navigate to next available form
    if (!formMatchesFilter) {
      console.log(
        "Current form no longer matches filter, finding next form..."
      );

      // Try to find next form in current section
      const nextUID = getFirstAllowedSubFormUID(
        currentSection,
        statusMap,
        mode,
        activeFilter
      );

      if (nextUID && nextUID !== currentSubFormUID) {
        console.log("Found next form in current section:", nextUID);
        setCurrentSubFormUID(nextUID);
      } else {
        // Try to find next section with forms
        const nextSectionIndex = safeSectionsData?.findIndex((section, idx) => {
          if (idx <= currentSectionIndex) return false;
          const uid = getFirstAllowedSubFormUID(
            section,
            statusMap,
            mode,
            activeFilter
          );
          return uid !== null;
        });

        if (nextSectionIndex !== -1) {
          console.log("Moving to next section:", nextSectionIndex);
          const nextSection = safeSectionsData[nextSectionIndex];
          const nextUID = getFirstAllowedSubFormUID(
            nextSection,
            statusMap,
            mode,
            activeFilter
          );
          setCurrentSectionIndex(nextSectionIndex);
          setCurrentSubFormUID(nextUID || "");
        } else {
          console.log("No more forms available for this filter");
        }
      }
    }
  }, [
    statusMap,
    currentSubFormUID,
    activeFilter,
    mode,
    safeSectionsData,
    currentSectionIndex,
    getFirstAllowedSubFormUID,
  ]);

  // --- Auto-expand first available section in longscroll mode (only on filter change) ---
  useEffect(() => {
    console.log("Auto-expand effect running:", {
      longscroll,
      sectionsDataLength: safeSectionsData?.length,
      activeFilter,
    });

    if (!!longscroll && safeSectionsData && safeSectionsData.length > 0) {
      // Find the first section with visible forms using the same logic as Section component
      let firstAvailableSectionIndex = -1;

      // Search through all sections to find the first one with visible forms
      for (let i = 0; i < safeSectionsData.length; i++) {
        if (hasVisibleForms(safeSectionsData[i])) {
          firstAvailableSectionIndex = i;
          break;
        }
      }

      console.log("First available section index:", firstAvailableSectionIndex);

      if (firstAvailableSectionIndex !== -1) {
        console.log("Setting expanded section to:", firstAvailableSectionIndex);
        setExpandedSectionIndex(firstAvailableSectionIndex);
      } else {
        // If no sections are visible, expand the first section as fallback
        console.log(
          "No visible sections found, expanding first section as fallback"
        );
        setExpandedSectionIndex(0);
      }
    }
    // Only run on activeFilter change or initial load (sectionsData.length change)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilter, safeSectionsData?.length, longscroll]);

  // --- Effect to handle filter changes and select first available section/subform ---
  useEffect(() => {
    // This effect runs when activeFilter changes
    console.log("Filter effect triggered:", activeFilter);

    // Find the first section with visible forms for the current filter
    let firstSectionWithForms = -1;
    let targetSection = null;

    // Search through all sections to find the first one with visible forms
    for (let i = 0; i < safeSectionsData.length; i++) {
      if (hasVisibleForms(safeSectionsData[i])) {
        firstSectionWithForms = i;
        targetSection = safeSectionsData[i];
        break;
      }
    }

    console.log("First section with forms (effect):", firstSectionWithForms);

    if (firstSectionWithForms !== -1 && targetSection) {
      // Get the first allowed subform for this section
      const firstUID = getFirstAllowedSubFormUID(
        targetSection,
        statusMap,
        mode,
        activeFilter
      );

      console.log("First form UID (effect):", firstUID);

      // Update state with the first available section and subform
      setCurrentSectionIndex(firstSectionWithForms);
      setCurrentSubFormUID(firstUID || "");

      // In longscroll mode, also expand this section
      if (!!longscroll) {
        setExpandedSectionIndex(firstSectionWithForms);
      }

      // Mark section as visited
      const sectionUID = targetSection.sectionUID;
      if (sectionUID) {
        setVisitedSections((prev) => {
          const newSet = new Set(prev);
          newSet.add(sectionUID);
          console.log(
            "Section marked as visited:",
            sectionUID,
            "All visited sections:",
            Array.from(newSet)
          );
          return newSet;
        });
      }
    } else if (safeSectionsData.length > 0) {
      console.warn(
        "No sections found with forms for filter (effect):",
        activeFilter
      );
      // Reset to initial state if no sections are available
      setCurrentSectionIndex(0);
      setCurrentSubFormUID("");
      if (!!longscroll) {
        setExpandedSectionIndex(0);
      }
    }
  }, [activeFilter, safeSectionsData, mode, longscroll]);

  // --- Scroll Detection Effect (longscroll mode) ---
  useEffect(() => {
    if (!longscroll || !safeSectionsData || safeSectionsData.length === 0)
      return;

    const timer = setTimeout(() => {
      const mainContentElement = document.querySelector(".main-content-scroll");
      if (!mainContentElement) return;

      const handleScroll = () => {
        const sections = safeSectionsData
          .map((_, index) => document.getElementById(`section-${index}`))
          .filter(Boolean);

        if (sections.length === 0) return;

        const scrollTop = mainContentElement.scrollTop;
        const containerHeight = mainContentElement.clientHeight;
        const scrollPosition = scrollTop + containerHeight / 2;

        let currentVisibleIndex = 0;

        for (let i = sections.length - 1; i >= 0; i--) {
          const section = sections[i];
          const sectionTop = section.offsetTop;

          if (scrollPosition >= sectionTop) {
            currentVisibleIndex = i;
            break;
          }
        }

        setVisibleSectionIndex(currentVisibleIndex);
      };

      mainContentElement.addEventListener("scroll", handleScroll);
      handleScroll();

      return () =>
        mainContentElement.removeEventListener("scroll", handleScroll);
    }, 100);

    return () => clearTimeout(timer);
  }, [longscroll, safeSectionsData]);

  // --- Helper Functions ---

  const currentSection = safeSectionsData[currentSectionIndex];

  const updateStatus = (sectionUID, formUID, status) => {
    setStatusMap((prev) => ({
      ...prev,
      [sectionUID]: {
        ...(prev[sectionUID] || {}),
        [formUID]: status.toLowerCase(),
      },
    }));
  };

  // --- Unified Sidebar Navigation Handler (Updated for visitedSections) ---
  const handleSidebarNavigation = (sectionIndex, subFormUID) => {
    const sectionUID = safeSectionsData[sectionIndex]?.sectionUID;

    // 1. Mark Section as Visited (always add, even if already visited)
    if (sectionUID) {
      setVisitedSections((prev) => {
        const newSet = new Set(prev);
        newSet.add(sectionUID);
        // console.log('Section marked as visited:', sectionUID, 'All visited sections:', Array.from(newSet));
        return newSet;
      });
    }

    // 2. Update State
    setCurrentSectionIndex(sectionIndex);
    setCurrentSubFormUID(subFormUID || "");

    // 3. Handle Longscroll Logic
    if (!!longscroll) {
      // Expand the selected section in accordion
      setExpandedSectionIndex(sectionIndex);

      // Scroll to section after a short delay to allow accordion to expand
      setTimeout(() => {
        const sectionElement = document.getElementById(
          `section-${sectionIndex}`
        );
        const mainContentElement = document.querySelector(
          ".main-content-scroll"
        );

        if (sectionElement && mainContentElement) {
          const sectionTop = sectionElement.offsetTop;
          mainContentElement.scrollTo({
            top: sectionTop - 20,
            behavior: "smooth",
          });
        }
      }, 100);

      setVisibleSectionIndex(sectionIndex);
    }
  };

  // --- Handler for section navigation (marks section as visited) ---
  const handleSectionIndexChange = (newIndex) => {
    if (newIndex < 0 || newIndex >= safeSectionsData.length) return;

    // Find the next valid section with visible forms
    let targetIndex = newIndex;

    // If moving forward, find next section with visible forms
    if (newIndex > currentSectionIndex) {
      for (let i = newIndex; i < safeSectionsData.length; i++) {
        if (hasVisibleForms(safeSectionsData[i])) {
          targetIndex = i;
          break;
        }
      }
    }
    // If moving backward, find previous section with visible forms
    else if (newIndex < currentSectionIndex) {
      for (let i = newIndex; i >= 0; i--) {
        if (hasVisibleForms(safeSectionsData[i])) {
          targetIndex = i;
          break;
        }
      }
    }
    // If staying on same index, just check if current section has visible forms
    else {
      if (!hasVisibleForms(safeSectionsData[newIndex])) {
        // Try to find any section with visible forms
        let found = false;
        // First try forward
        for (let i = newIndex + 1; i < safeSectionsData.length; i++) {
          if (hasVisibleForms(safeSectionsData[i])) {
            targetIndex = i;
            found = true;
            break;
          }
        }
        // Then try backward
        if (!found) {
          for (let i = newIndex - 1; i >= 0; i--) {
            if (hasVisibleForms(safeSectionsData[i])) {
              targetIndex = i;
              found = true;
              break;
            }
          }
        }
        // If still not found, return
        if (!found) {
          return;
        }
      }
    }

    // If no valid section found, return
    if (!hasVisibleForms(safeSectionsData[targetIndex])) {
      return;
    }

    const sectionUID = safeSectionsData[targetIndex]?.sectionUID;

    // Mark the section as visited
    if (sectionUID) {
      setVisitedSections((prev) => {
        const newSet = new Set(prev);
        newSet.add(sectionUID);
        // console.log('Section marked as visited (via navigation):', sectionUID, 'All visited sections:', Array.from(newSet));
        return newSet;
      });
    }

    setCurrentSectionIndex(targetIndex);

    // In longscroll mode, expand the accordion for this section
    if (!!longscroll) {
      setExpandedSectionIndex(targetIndex);
    }

    // Get first allowed subform for the new section
    const newSection = safeSectionsData[targetIndex];
    const firstUID = getFirstAllowedSubFormUID(
      newSection,
      statusMap,
      mode,
      activeFilter
    );
    setCurrentSubFormUID(firstUID || "");
  };

  // --- Handler for subform selection (marks parent section as visited) ---
  const handleSubFormSelect = (formUID) => {
    // Find which section contains this subform
    const sectionIndex = safeSectionsData.findIndex((section) =>
      section.subForms.some((form) => form.formUID === formUID)
    );

    if (sectionIndex !== -1) {
      const sectionUID = safeSectionsData[sectionIndex]?.sectionUID;

      // Mark the section as visited
      if (sectionUID) {
        setVisitedSections((prev) => {
          const newSet = new Set(prev);
          newSet.add(sectionUID);
          // console.log('Section marked as visited (via subform):', sectionUID, 'All visited sections:', Array.from(newSet));
          return newSet;
        });
      }

      // Update the current section index if it changed
      if (sectionIndex !== currentSectionIndex) {
        setCurrentSectionIndex(sectionIndex);
      }

      // In longscroll mode, expand the accordion for this section
      if (!!longscroll) {
        setExpandedSectionIndex(sectionIndex);
      }
    }

    // Update the current subform
    setCurrentSubFormUID(formUID);
  };

  // --- Helper to check if a section has visible forms ---
  const hasVisibleForms = (section) => {
    if (!section?.subForms) return false;

    // Apply the same filtering logic as in Section.js and Sidebar.js
    const visibleForms = section.subForms.filter((f) => {
      const status = statusMap[section.sectionUID]?.[f.formUID] ?? null;

      if (activeFilter === "accepted") {
        return status === "accepted";
      } else if (activeFilter === "rejected") {
        return status === "rejected";
      } else if (activeFilter === "pending") {
        return status === "pending"; //&& f.formName!=="Declaration";
      } else if (activeFilter === "pending_submission") {
        return !status || status === "pending submission";
      } else if (activeFilter === "all") {
        return status && status !== "pending submission";
      }

      return true;
    });

    return visibleForms.length > 0;
  };

  // --- Handler for accordion toggle in longscroll mode ---
  const handleToggleExpand = (sectionIndex) => {
    // Toggle: if clicking the same section, close it; otherwise open the new one
    const willExpand = expandedSectionIndex !== sectionIndex;
    setExpandedSectionIndex((prevIndex) =>
      prevIndex === sectionIndex ? -1 : sectionIndex
    );

    // When expanding, update current section and visible section for sidebar sync
    if (willExpand) {
      setCurrentSectionIndex(sectionIndex);
      setVisibleSectionIndex(sectionIndex);

      // Get first allowed subform for the section
      const section = safeSectionsData[sectionIndex];
      const firstUID = getFirstAllowedSubFormUID(
        section,
        statusMap,
        mode,
        activeFilter
      );
      setCurrentSubFormUID(firstUID || "");
    }

    // Mark section as visited when expanded
    const sectionUID = safeSectionsData[sectionIndex]?.sectionUID;
    if (sectionUID) {
      setVisitedSections((prev) => {
        const newSet = new Set(prev);
        newSet.add(sectionUID);
        return newSet;
      });
    }
  };
  // --- Form Handlers ---

  const showToast = (severity, summary, detail) => {
    if (toast && toast.current) {
      toast.current.show({ severity, summary, detail });
    }
  };

  const handleFileView = (fileInfo) => {
    setSelectedFile(fileInfo);
    setViewerOpen(true);
  };

  const handleFileLoad = async (filename) => {
    if (!selectedFile) return null;

    try {
      // Use the onFetchFile prop instead of directly calling getFile
      const url = await onFetchFile(
        selectedFile.formName,
        selectedFile.formUID,
        filename
      );
      if (url == null) {
        // Handle error in FileViewer component
        return null;
      }
      return url;
    } catch (error) {
      console.error("Error loading file:", error);
      return null;
    }
  };

  const handleFileDownload = async (fileInfo) => {
    const { formName, formUID, filename } = fileInfo;
    try {
      // Use the onFetchFile prop instead of directly calling getFile
      const url = await onFetchFile(formName, formUID, filename);
      if (url == null) {
        // Handle error - perhaps show a toast notification
        return;
      }

      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error downloading file:", error);
      // Handle error - perhaps show a toast notification
    }
  };

  const handleFormSubmit = async (sectionUID, formName, values) => {
    try {
      setSubmitting(true);
      const formUID = values.get("FormUID");

      if (mode === "fill" || mode === "update") {
        const action = mode === "fill" ? onSaveForm : onUpdateForm;
        await action(formName, values);
        updateStatus(sectionUID, formUID, "pending");

        // Show success toast
        toast.current?.show({
          severity: "success",
          summary: "Success",
          detail: "Form submitted successfully!",
        });
      }
    } catch (error) {
      console.error("Form submission failed:", error);
      //setError(error.message);

      // Show error toast
      toast.current?.show({
        severity: "error",
        summary: "Submission Failed",
        detail:
          error.message || "Something went wrong while submitting the form.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinalSubmit = async (sectionUID, formName, values) => {
    try {
      setSubmitting(true);
      const formUID = values.get("FormUID");
      await onFinalSubmit(formName, values);
      updateStatus(sectionUID, formUID, "pending");

      // Show success toast
      toast.current?.show({
        severity: "success",
        summary: "Success",
        detail: "Form submitted successfully!",
      });
    } catch (error) {
      console.error("Form submission failed:", error);
      //setError(error.message);

      // Show error toast
      toast.current?.show({
        severity: "error",
        summary: "Submission Failed",
        detail:
          error.message || "Something went wrong while submitting the form.",
      });
    } finally {
      setSubmitting(false);
      window.location.reload();
    }
  };
  const handleFormCancel = async (formUID) => {
    try {
      setSubmitting(true);
      await onCancelForm?.(formUID);
      // Optionally reload data or update status

      // Show success toast
      toast.current?.show({
        severity: "success",
        summary: "Cancelled",
        detail: "Form changes have been discarded.",
      });
    } catch (error) {
      console.error("Form cancel failed:", error);
      //setError(error.message);

      // Show error toast
      toast.current?.show({
        severity: "error",
        summary: "Cancellation Failed",
        detail:
          error.message || "Something went wrong while cancelling the form.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormSkip = (sectionUID, formUID) => {
    updateStatus(sectionUID, formUID, "skipped");
  };

  const handleFormAccept = async (sectionUID, formUID, formName, remarks) => {
    try {
      await onFormVerify(formName, formUID, true, remarks);
      updateStatus(sectionUID, formUID, "accepted");
      // Show success toast
      toast.current?.show({
        severity: "success",
        summary: "Approved",
        detail: "Form has been accepted successfully.",
      });
    } catch (e) {
      console.error("Error accepting form", e);
      // Show error toast
      toast.current?.show({
        severity: "error",
        summary: "Failed",
        detail: e.message || "Something went wrong while accepting the form.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormReject = async (sectionUID, formUID, formName, remarks) => {
    try {
      if (!remarks || remarks.trim() === "") {
        toast.current?.show({
          severity: "error",
          summary: "Failed",
          detail: "Please provide reason for rejection",
        });
        return;
      }
      await onFormVerify(formName, formUID, false, remarks);
      updateStatus(sectionUID, formUID, "rejected");
      // Show success toast
      toast.current?.show({
        severity: "warn",
        summary: "Rejected",
        detail: remarks || "Form has been rejected.",
      });
    } catch (e) {
      console.error("Error accepting form", e);
      // Show error toast
      toast.current?.show({
        severity: "error",
        summary: "Failed",
        detail: e.message || "Something went wrong while accepting the form.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // --- Calculate Stats (Must be before conditional returns) ---
  // Calculate stats for CandidateHeader - Memoized to only recalculate when statusMap or sectionsData changes
  const stats = useMemo(() => {
    let all = 0,
      total = 0,
      accepted = 0,
      rejected = 0,
      pending = 0,
      pending_submission = 0;

    safeSectionsData?.forEach((section) => {
      section.subForms?.forEach((form) => {
        const status =
          statusMap[section.sectionUID]?.[form.formUID]?.toLowerCase();

        if (status === "accepted") {
          accepted++;
          total++; // Count as submitted
          all++;
        } else if (status === "rejected") {
          rejected++;
          total++; // Count as submitted
          all++;
        } else if (status === "pending") {
          pending++;
          total++; // Count as submitted
          all++;
        } else if (!status || status === "pending submission") {
          pending_submission++;
          all++;
        }
      });
    });

    console.log("Stats recalculated:", {
      all,
      total,
      accepted,
      rejected,
      pending,
      pending_submission,
    });
    return { all, total, accepted, rejected, pending, pending_submission };
  }, [safeSectionsData, statusMap]); // Only recalculate when statusMap or safeSectionsData changes

  // Track subforms that are not ready for final submission
  const submissionIssues = useMemo(() => {
    const issues = [];
    sectionsData.forEach((section) => {
      section.subForms?.forEach((form) => {
        const status = statusMap[section.sectionUID]?.[form.formUID];
        if (
          !status ||
          status === "pending submission" ||
          status === "rejected"
        ) {
          issues.push({
            sectionUID: section.sectionUID,
            sectionTitle: section.title || section.sectionName,
            formUID: form.formUID,
            formName: form.formName,
            title: form.title || form.formName,
            status: status || "pending submission",
          });
        }
      });
    });
    return issues;
  }, [sectionsData, statusMap]);
  const blockingIssues = submissionIssues.filter(
    (issue) =>
      (!issue ||
        issue.status === "pending submission" ||
        issue.status === "rejected" ||
        !issue.status) &&
      issue?.formName !== "Declaration"
  );
  // Declaration should only unlock when every other subform is ready
  const declarationLocked = useMemo(() => {
    return submissionIssues.some(
      (issue) =>
        issue.formName !== "Declaration" && issue.formUID !== "declaration-form"
    );
  }, [submissionIssues]);

  // Determine if there is anything to show in the sidebar for the current filter/mode
  const hasSidebarItems = useMemo(() => {
    if (!sectionsData.length) return false;

    return sectionsData.some((section) => {
      if (!section?.subForms || section.subForms.length === 0) return false;

      // Apply same visibility rules as elsewhere
      if (activeFilter === "accepted") {
        return section.subForms.some((form) => {
          const status = statusMap[section.sectionUID]?.[form.formUID] ?? null;
          return status === "accepted";
        });
      } else if (activeFilter === "rejected") {
        return section.subForms.some((form) => {
          const status = statusMap[section.sectionUID]?.[form.formUID] ?? null;
          return status === "rejected";
        });
      } else if (activeFilter === "pending") {
        return section.subForms.some((form) => {
          const status = statusMap[section.sectionUID]?.[form.formUID] ?? null;
          return status === "pending";
        });
      } else if (activeFilter === "pending_submission") {
        return section.subForms.some((form) => {
          const status = statusMap[section.sectionUID]?.[form.formUID] ?? null;
          return !status || status === "pending submission";
        });
      } else if (activeFilter === "all") {
        return section.subForms.some((form) => {
          const status = statusMap[section.sectionUID]?.[form.formUID] ?? null;
          return !!status && status !== "pending submission";
        });
      }

      // Default: any subform counts
      return section.subForms.length > 0;
    });
  }, [sectionsData, statusMap, activeFilter]);

  // If there are no sidebar items, force sidebar closed
  useEffect(() => {
    if (!hasSidebarItems && sidebarOpen) {
      setSidebarOpen(false);
    } else if (hasSidebarItems && role === "candidate" && !sidebarOpen) {
      setSidebarOpen(true);
    }
  }, [hasSidebarItems]);

  // --- Responsive Sidebar Effect ---
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        // For HR role, keep sidebar closed by default even on desktop
        setSidebarOpen(role === "hr" ? false : !!hasSidebarItems);
      } else {
        setSidebarOpen(false);
      }
    };

    // Set initial state based on screen size
    handleResize();

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [role, hasSidebarItems]);
  // --- Filter Handler ---
  const handleFilterChange = (filter) => {
    console.log("Filter changed to:", filter);

    // Determine the appropriate mode based on filter and role
    const newMode = calculateInitialMode(filter);

    console.log("New mode:", newMode);

    // Update filter and mode together
    setActiveFilter(filter);
    setMode(newMode);
  };

  // In longscroll mode, use currentSectionIndex for sidebar sync (reflects accordion state)
  const activeSectionIndex = currentSectionIndex;

  // --- Render Logic ---

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading form data...</p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <p className="font-bold">Error Loading Data</p>
            <p>{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`candidate-docs container-fluid ${
        !!longscroll ? "overflow-auto" : "overflow-hidden"
      }`}
    >
      <ConfirmDialog />
      <Toast ref={toast} position="top-right" />
      <div className="row">
        <div className="col-12">
          <CandidateHeaderNew
            employee={employee}
            role={role}
            stats={stats}
            onFilterChange={handleFilterChange}
            activeFilter={activeFilter}
            disableFilterChange={disableFilterChange}
          />
        </div>
        <div className="col-12">
          <div className="d-flex flex-row vh-100 w-100 ">
            {/* <div
            className="d-flex flex-row w-100" style={longscroll? {height:'100%'}:{height:'67vh'}}
          > */}
            {/* Sidebar Panel */}
            <div
              className={`sidebar-panel ${
                sidebarOpen && hasSidebarItems ? "open" : "closed"
              }`}
              style={{
                // width: sidebarOpen ? '400px' : '0px',
                // minWidth: sidebarOpen ? '400px' : '0px',
                // maxWidth: sidebarOpen ? '400px' : '0px',
                flexShrink: 0,
                overflow: "hidden",
                transition: "all 0.3s ease",
                position: window.innerWidth < 768 ? "fixed" : "relative",
                zIndex: window.innerWidth < 768 ? 1050 : 30,
              }}
            >
              <div className="h-full">
                {!!hasSidebarItems && (
                  <Sidebar
                    sections={safeSectionsData}
                    currentSectionIndex={activeSectionIndex}
                    currentSubFormUID={currentSubFormUID}
                    // Mapped sidebar handlers to the unified navigation function
                    onSectionChange={(idx) =>
                      handleSidebarNavigation(idx, null)
                    }
                    onSubFormChange={(formUID) => {
                      const sectionIndex = safeSectionsData.findIndex(
                        (section) =>
                          section.subForms.some(
                            (form) => form.formUID === formUID
                          )
                      );
                      if (sectionIndex !== -1) {
                        handleSidebarNavigation(sectionIndex, formUID);
                      }
                    }}
                    statusMap={statusMap}
                    mode={mode}
                    shouldFilterForms={activeFilter === "none" ? false : true}
                    visitedSections={visitedSections}
                    role={role}
                    activeFilter={activeFilter}
                  />
                )}
              </div>
            </div>

            {/* Main Content */}
            <div
              className="flex-1 flex flex-col overflow-hidden min-w-0 relative"
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
                minWidth: 0,
              }}
            >
              {role === "candidate" ? (
                <Navbar
                  mode={mode}
                  role={role}
                  onModeChange={(newMode) => {
                    // Limit mode changes based on active filter
                    if (activeFilter === "all") {
                      if (newMode === "view" || newMode === "update") {
                        setMode(newMode);
                      }
                    } else if (activeFilter === "rejected") {
                      if (newMode === "view" || newMode === "update") {
                        setMode(newMode);
                      }
                    } else if (
                      activeFilter === "accepted" ||
                      activeFilter === "pending" ||
                      activeFilter === "pending_submission"
                    ) {
                      // No mode changes allowed for these filters
                      return;
                    } else {
                      if (
                        newMode === "fill" ||
                        newMode === "view" ||
                        newMode === "update"
                      ) {
                        setMode(newMode);
                      }
                    }
                  }}
                  onSidebarToggle={() => setSidebarOpen(!sidebarOpen)}
                  showSidebarToggle={!!hasSidebarItems}
                  sidebarOpen={sidebarOpen}
                  Title={currentSection?.title}
                  Description={currentSection?.description}
                  activeFilter={activeFilter}
                  disableModeChange={disableModeChange}
                />
              ) : (
                <Navbar
                  mode={mode}
                  role={role}
                  onModeChange={(newMode) => {
                    // HR mode changes
                    if (newMode === "view" || newMode === "review") {
                      setMode(newMode);
                    }
                  }}
                  onSidebarToggle={() => setSidebarOpen(!sidebarOpen)}
                  showSidebarToggle={!!hasSidebarItems}
                  sidebarOpen={sidebarOpen}
                  activeFilter={activeFilter}
                  disableModeChange={disableModeChange}
                />
              )}

              <div className="flex-grow-1 overflow-auto main-content-scroll">
                <>
                  {longscroll ? (
                    // Longscroll Mode: Renders all sections as accordion
                    <div className="accordion" id="sectionsAccordion">
                      {safeSectionsData.map((section, sectionIndex) => {
                        // Check if section has any visible forms based on current filter
                        if (!hasVisibleForms(section)) {
                          return null;
                        }

                        return (
                          <Section
                            key={section.sectionUID}
                            section={section}
                            currentSubFormUID={currentSubFormUID}
                            onSubFormSelect={handleSubFormSelect}
                            currentSectionIndex={sectionIndex}
                            setCurrentSectionIndex={handleSectionIndexChange}
                            mode={mode}
                            statusMap={statusMap}
                            totalSections={safeSectionsData.length}
                            onFormSubmit={handleFormSubmit}
                            onFinalSubmit={handleFinalSubmit}
                            onFormSkip={handleFormSkip}
                            onFormAccept={async (
                              sectionUID,
                              formUID,
                              formName,
                              remarks
                            ) =>
                              await handleFormAccept(
                                sectionUID,
                                formUID,
                                formName,
                                remarks
                              )
                            }
                            onFormReject={async (
                              sectionUID,
                              formUID,
                              formName,
                              remarks
                            ) =>
                              await handleFormReject(
                                sectionUID,
                                formUID,
                                formName,
                                remarks
                              )
                            }
                            onFormCancel={handleFormCancel}
                            onFetchFormData={onFetchSubFormData}
                            onUpdate={onUpdateForm}
                            submitting={submitting}
                            longscroll={longscroll}
                            shouldFilterForms={
                              activeFilter === "none" ? false : true
                            }
                            isExpanded={expandedSectionIndex === sectionIndex}
                            onToggleExpand={handleToggleExpand}
                            sectionIndex={sectionIndex}
                            activeFilter={activeFilter}
                            onFileView={handleFileView} // Pass file view handler down
                            onFileDownload={handleFileDownload} // Pass file download handler down
                            showToast={showToast} // Pass the toast function
                            hasPrevVisibleSection={() => {
                              for (let i = sectionIndex - 1; i >= 0; i--) {
                                if (hasVisibleForms(safeSectionsData[i])) {
                                  return true;
                                }
                              }
                              return false;
                            }}
                            hasNextVisibleSection={() => {
                              for (
                                let i = sectionIndex + 1;
                                i < safeSectionsData.length;
                                i++
                              ) {
                                if (hasVisibleForms(safeSectionsData[i])) {
                                  return true;
                                }
                              }
                              return false;
                            }}
                            submissionIssues={blockingIssues}
                            declarationLocked={declarationLocked}
                          />
                        );
                      })}

                      {/* Show message if no sections are visible after filtering */}
                      {safeSectionsData.length > 0 &&
                        !safeSectionsData.some((section) =>
                          hasVisibleForms(section)
                        ) && (
                          <div className="text-center py-4 text-muted small">
                            No sections match the current filter criteria.
                          </div>
                        )}
                    </div>
                  ) : (
                    // Normal (Paged) Mode: Renders only the current section
                    <>
                      {currentSection &&
                      safeSectionsData &&
                      hasVisibleForms(currentSection) ? (
                        <Section
                          key={currentSection.sectionUID}
                          section={currentSection}
                          currentSubFormUID={currentSubFormUID}
                          onSubFormSelect={handleSubFormSelect}
                          currentSectionIndex={activeSectionIndex}
                          setCurrentSectionIndex={handleSectionIndexChange}
                          mode={mode}
                          statusMap={statusMap}
                          totalSections={safeSectionsData.length}
                          onFormSubmit={handleFormSubmit}
                          onFinalSubmit={handleFinalSubmit}
                          onFormSkip={handleFormSkip}
                          onFormAccept={async (
                            sectionUID,
                            formUID,
                            formName,
                            remarks
                          ) =>
                            await handleFormAccept(
                              sectionUID,
                              formUID,
                              formName,
                              remarks
                            )
                          }
                          onFormReject={async (
                            sectionUID,
                            formUID,
                            formName,
                            remarks
                          ) =>
                            await handleFormReject(
                              sectionUID,
                              formUID,
                              formName,
                              remarks
                            )
                          }
                          onFormCancel={handleFormCancel}
                          onFetchFormData={onFetchSubFormData}
                          onUpdate={onUpdateForm}
                          submitting={submitting}
                          longscroll={longscroll}
                          shouldFilterForms={
                            activeFilter === "none" ? false : true
                          }
                          activeFilter={activeFilter}
                          onFileView={handleFileView} // Pass file view handler down
                          onFileDownload={handleFileDownload} // Pass file download handler down
                          onNavigateToSection={handleSectionIndexChange} // Pass navigation handler down
                          showToast={showToast} // Pass the toast function
                          hasPrevVisibleSection={() => {
                            for (let i = activeSectionIndex - 1; i >= 0; i--) {
                              if (hasVisibleForms(safeSectionsData[i])) {
                                return true;
                              }
                            }
                            return false;
                          }}
                          hasNextVisibleSection={() => {
                            for (
                              let i = activeSectionIndex + 1;
                              i < safeSectionsData.length;
                              i++
                            ) {
                              if (hasVisibleForms(safeSectionsData[i])) {
                                return true;
                              }
                            }
                            return false;
                          }}
                          submissionIssues={blockingIssues}
                          declarationLocked={declarationLocked}
                        />
                      ) : (
                        // Show message if no sections are visible after filtering
                        <div className="text-center py-4 text-muted small">
                          No sections match the current filter criteria.
                        </div>
                      )}
                    </>
                  )}
                </>
              </div>
            </div>

            {/* Mobile Overlay */}
            {sidebarOpen && window.innerWidth < 768 && (
              <div
                className="sidebar-overlay"
                style={{
                  position: "fixed",
                  inset: 0,
                  backgroundColor: "rgba(0, 0, 0, 0.5)",
                  zIndex: 1040,
                }}
                onClick={() => setSidebarOpen(false)}
              />
            )}

            {/* File Viewer Modal */}
            {selectedFile && (
              <FileViewer
                filename={selectedFile.filename}
                onLoad={handleFileLoad}
                isOpen={viewerOpen}
                onClose={() => {
                  setViewerOpen(false);
                  setSelectedFile(null);
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
