/**
 * Validates a single parsed profile row. Returns an errors object
 * where each key is a field name and value is the error message.
 * Empty object means the row is valid.
 */
export const validateRow = (row, role) => {
    debugger;
    const errors = {};

    // --- Name ---
    if (!row.name?.trim) {
        errors.name = "Full Name is mandatory";
    } else if (row.name.trim().length > 100) {
        errors.name = "Name is too long";
    }

    // --- Email ---
    if (!row.email?.trim()) {
        errors.email = "Email is mandatory";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email.trim())) {
        errors.email = "Enter a valid email";
    } else if (row.email.trim().length > 100) {
        errors.email = "Email is too long";
    }

    // --- Contact / Phone ---
    if (!row.contact?.toString().trim()) {
        errors.contact = "Phone is mandatory";
    } else if (row.contact.toString().trim().length > 10) {
        errors.contact = "Phone cannot exceed 10 digits";
    }

    // --- Location ---
    if (!row.location) {
        errors.location = "Location is mandatory";
    }

    // --- Total Experience ---
    if (row.totalExpValue == null || row.totalExpValue === "") {
        errors.totalExp = "Total Experience is mandatory";
    } else if (row.totalExpValue < 0) {
        errors.totalExp = "Experience cannot be negative";
    }
    if (!row.totalExpUnit) {
        errors.totalExp = "Experience Unit is mandatory";
    }

    // --- Relevant Experience ---
    if (row.relevantExpValue == null || row.relevantExpValue === "") {
        errors.relevantExp = "Relevant Experience is mandatory";
    } else if (row.relevantExpValue < 0) {
        errors.relevantExp = "Experience cannot be negative";
    }
    if (row.totalExpValue != null && row.relevantExpValue != null) {
        if (row.relevantExpValue > row.totalExpValue) {
            errors.relevantExp = "Relevant exp cannot exceed total exp";
        }
    }

    // --- Notice Period ---
    if (row.noticePeriodValue == null || row.noticePeriodValue === "") {
        errors.noticePeriod = "Notice Period is mandatory";
    } else if (row.noticePeriodValue < 0) {
        errors.noticePeriod = "Notice period cannot be negative";
    }
    if (!row.noticePeriodUnit) {
        errors.noticePeriod = "Notice Period Unit is mandatory";
    }

    // --- RateCard ---
    if (row.rateCardValue == null || row.rateCardValue === "") {
        errors.rateCard = "RateCard is mandatory";
    } else if (row.rateCardValue < 0) {
        errors.rateCard = "RateCard cannot be negative";
    }

    // --- Vendor (PMG only) ---
    if (role === "PMG" && !row.vendor) {
        errors.vendor = "Vendor is mandatory";
    }

    return errors;
};

/**
 * Maps a row from the UI data shape to the FormData shape expected
 * by the existing AddProfile API (Profile/AddProfileToJob).
 */
export const mapToAPI = (row, jobcode) => {
    debugger;
    const formData = new FormData();
    formData.append("JobCode", jobcode);
    formData.append("FullName", row.name || "");
    formData.append("Phone", (row.contact || "").toString());
    formData.append("Email", row.email || "");
    formData.append("LocationID", row.location?.id || Number(row.location) || 0);
    formData.append("Experience", row.totalExpValue ?? 0);
    formData.append("RelevantExperience", row.relevantExpValue ?? 0);
    formData.append("ExperienceUnit", row.totalExpUnit?.name || row.totalExpUnit || "Year");
    formData.append("NoticePeriod", row.noticePeriodValue ?? 0);
    formData.append("NoticePeriodUnit", row.noticePeriodUnit?.name || row.noticePeriodUnit || "Day");
    formData.append("RateCard", Number(row.rateCardValue) || 0);
    if (row.skills?.length) {
        formData.append("Skills", row.skills.join(", "));
    }
    if (row.vendor?.id) {
        formData.append("VendorID", Number(row.vendor.id));
    }
    if (row.fileId) {
        formData.append("Resume", row.fileId);
    }

    return formData;
};

/**
 * Check if a row has any validation errors.
 */
export const hasErrors = (errors) => {
    return errors && Object.keys(errors).length > 0;
};

/**
 * Derive row status from errors and duplicate flag.
 */
export const deriveStatus = (errors, duplicate) => {
    if (duplicate) return "duplicate";
    if (hasErrors(errors)) return "missing";
    return "valid";
};

/**
 * Single source of truth: a row is editable only when it has no
 * applicationCode and is not currently loading/parsing.
 */
export const isRowEditable = (row) => {
    if (row.isLoading) return false;
    if (row.applicationCode) return false;
    return true;
};
