/**
 * Mock API services for AddProfile demo/presentation.
 * Drop-in replacements for the real service functions.
 * Each function simulates network latency with realistic delays.
 */

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const jitter = (base, variance) => base + Math.random() * variance;

// ─── Static mock data ───────────────────────────────────────────────────────

export const MOCK_LOCATIONS = [
    { id: 1, title: "Hyderabad" },
    { id: 2, title: "Bangalore" },
    { id: 3, title: "Mumbai" },
    { id: 4, title: "Chennai" },
    { id: 5, title: "Pune" },
    { id: 6, title: "Delhi" },
    { id: 7, title: "Kolkata" },
    { id: 8, title: "Ahmedabad" },
];

export const MOCK_SKILLS = [
    { title: "React" }, { title: "Angular" }, { title: "Vue.js" },
    { title: "Node.js" }, { title: "JavaScript" }, { title: "TypeScript" },
    { title: "Python" }, { title: "Java" }, { title: "C#" }, { title: ".NET" },
    { title: "SQL" }, { title: "MongoDB" }, { title: "PostgreSQL" },
    { title: "AWS" }, { title: "Azure" }, { title: "Docker" },
    { title: "Kubernetes" }, { title: "Spring Boot" }, { title: "Django" },
    { title: "REST APIs" }, { title: "GraphQL" }, { title: "Redux" },
    { title: "Microservices" }, { title: "Jenkins" }, { title: "Git" },
];

export const MOCK_VENDORS = [
    { id: 101, title: "TechRecruit Solutions" },
    { id: 102, title: "CodeHire Inc." },
    { id: 103, title: "TalentBridge" },
    { id: 104, title: "ProStaff Solutions" },
    { id: 105, title: "HireEdge Consultants" },
];

/**
 * Simulated extracted resume data.
 * Candidate at index 2 (Amit Kumar) intentionally has no contactNumber
 * and sparse skills — demonstrates the "Missing Data" / validation-error flow
 * that the user must fix before saving.
 */
const MOCK_CANDIDATES = [
    {
        name: "Rahul Sharma",
        email: "rahul.sharma@techmail.com",
        contactNumber: "9876543210",
        totalExperience: 6,
        relevantExperienceYears: 4,
        relevantSkills: "React, JavaScript, TypeScript, Node.js, Redux",
    },
    {
        name: "Priya Singh",
        email: "priya.singh@devhub.com",
        contactNumber: "8765432109",
        totalExperience: 4,
        relevantExperienceYears: 3,
        relevantSkills: "Java, Spring Boot, Microservices, SQL, AWS",
    },
    {
        // Intentionally incomplete — no contact, no skills → triggers "Missing Data" status
        name: "Amit Kumar",
        email: "amit.kumar@codebase.in",
        contactNumber: "",
        totalExperience: 8,
        relevantExperienceYears: 5,
        relevantSkills: "",
    },
    {
        name: "Sneha Patel",
        email: "sneha.patel@softworks.com",
        contactNumber: "9988776655",
        totalExperience: 3,
        relevantExperienceYears: 2,
        relevantSkills: ".NET, C#, Azure, SQL Server, REST APIs",
    },
    {
        name: "Vikram Nair",
        email: "vikram.nair@itpros.io",
        contactNumber: "9123456780",
        totalExperience: 10,
        relevantExperienceYears: 7,
        relevantSkills: "Angular, TypeScript, Node.js, MongoDB, Kubernetes",
    },
    {
        name: "Kavya Reddy",
        email: "kavya.reddy@apextech.com",
        contactNumber: "7890123456",
        totalExperience: 2,
        relevantExperienceYears: 1,
        relevantSkills: "Python, Django, PostgreSQL, Docker, Git",
    },
];

// ─── Module-level state (reset via resetMockState) ──────────────────────────

let candidateIndex = 0;
let fileIdCounter = 1000;

/** Call this when the dialog is closed to reset the candidate rotation. */
export const resetMockState = () => {
    candidateIndex = 0;
};

// ─── Mock service implementations ───────────────────────────────────────────

/**
 * Matches signature: GetDropdown(["Location", "PrimarySkills"])
 * Returns [locationArray, skillsArray] matching the order of keys.
 */
export const GetDropdown = async (keys) => {
    await delay(350);
    return keys.map((key) => {
        if (key === "Location") return MOCK_LOCATIONS;
        if (key === "PrimarySkills") return MOCK_SKILLS;
        return [];
    });
};

/**
 * Matches signature: GetVendorsByJobId(jobcode)
 */
export const GetVendorsByJobId = async (_jobcode) => {
    await delay(300);
    return MOCK_VENDORS;
};

/**
 * Matches signature: UploadFile(formData)
 * Returns the same shape the real API returns so AddProfile.js
 * can read uploadResult.result.fileId / .originalFileName unchanged.
 */
export const UploadFile = async (formData) => {
    await delay(jitter(1000, 800));
    const file = formData.get("File");
    const fileId = `MOCK-FILE-${fileIdCounter++}`;
    return {
        isSuccess: true,
        result: {
            fileId,
            originalFileName: file?.name || "resume.pdf",
        },
    };
};

/**
 * Matches signature: ExtractResumeDetails({ fileId, jobCode })
 * Cycles through MOCK_CANDIDATES so each uploaded file yields a different person.
 * Returns the unwrapped result (same as the real service: res.result).
 */
export const ExtractResumeDetails = async ({ fileId, jobCode }) => {
    await delay(jitter(2000, 1200));
    const candidate = MOCK_CANDIDATES[candidateIndex % MOCK_CANDIDATES.length];
    candidateIndex++;
    return { ...candidate };
};

/**
 * Matches signature: AddProfile(formData)  [aliased as postProfile in AddProfile.js]
 * Returns the same shape the real API returns.
 */
export const AddProfile = async (formData) => {
    await delay(jitter(700, 400));
    return {
        isSuccess: true,
        result: {
            applicationCode: `APP-DEMO-${Date.now()}`,
        },
    };
};
