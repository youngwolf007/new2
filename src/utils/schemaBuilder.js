import * as yup from "yup";
import { getFileExtension } from "./fileUtils";
export const fileUploadSchema = ({
  isRequired = false,
  maxFileSizeInKB = 5 * 1024, // 5MB default
  maxCount = 1, // single file by default
  allowedFileTypes = "*", // Accept all file types by default
  entryId = null // For collection forms, specify entryId to check existingFiles[entryId]
}) => {
  const baseSchema = yup
    .mixed()
    .nullable()
    .test(
      "fileSize",
      `File must be smaller than ${maxFileSizeInKB} KB`,
      (file) => {
        if (!file || !file.size) return true; // Allow empty files for size check
        return file.size <= maxFileSizeInKB * 1024;
      }
    )
    .test(
      "fileType",
      `Unsupported file type. Allowed types are: ${allowedFileTypes}`,
      (file) => {
        if (!file || !file.size) return true;// Allow empty files for type check
        if (allowedFileTypes === "*") return true;
        const allowedExtensions = allowedFileTypes.split(",");
        const fileExt = getFileExtension(file.name);
        if (!fileExt) return false; // If we can't get extension, reject the file
        return allowedExtensions.some(ext => ext.trim().toLowerCase() === fileExt);
      }
    );
  if (maxCount === 1) {
    // Single file
    return baseSchema
      .test(
        "existingFilesRequired",
        "File is required",
        function(value) {
          if (!isRequired) return true;
          
          // Get existing files from form context
          const formValues = this.parent;
          let existingFiles = [];
          
          if (entryId && formValues.existingFiles && formValues.existingFiles[entryId]) {
            // Collection form: check existingFiles[entryId]
            existingFiles = formValues.existingFiles[entryId] || [];
          } else if (!entryId && formValues.existingFiles) {
            // Non-collection form: check existingFiles directly
            existingFiles = Array.isArray(formValues.existingFiles) 
              ? formValues.existingFiles 
              : [];
          }
          
          // Check if we have existing files or new file
          const hasExistingFiles = existingFiles.length > 0;
          const hasNewFile = value instanceof File;
          
          return hasExistingFiles || hasNewFile;
        }
      )
      .test(
        `You can upload at most ${maxCount} files`,
        function(value) {
          // Get existing files from form context
          const formValues = this.parent;
          let existingFiles = [];
          
          if (entryId && formValues.existingFiles && formValues.existingFiles[entryId]) {
            // Collection form: check existingFiles[entryId]
            existingFiles = formValues.existingFiles[entryId] || [];
          } else if (!entryId && formValues.existingFiles) {
            // Non-collection form: check existingFiles directly
            existingFiles = Array.isArray(formValues.existingFiles) 
              ? formValues.existingFiles 
              : [];
          }
          
          // Count total files (existing + new)
          const existingCount = existingFiles.length;
          const newFileCount = value instanceof File ? 1 : 0;
          const totalCount = existingCount + newFileCount;
          
          return totalCount <= maxCount;
        }
      );
  }
  // Multiple files
  return yup
    .array()
    .nullable()
    .test(
      "At least one file is required",
      function(value) {
        if (!isRequired) return true;
        
        // Get existing files from form context
        const formValues = this.parent;
        let existingFiles = [];
        
        if (entryId && formValues.existingFiles && formValues.existingFiles[entryId]) {
          // Collection form: check existingFiles[entryId]
          existingFiles = formValues.existingFiles[entryId] || [];
        } else if (!entryId && formValues.existingFiles) {
          // Non-collection form: check existingFiles directly
          existingFiles = Array.isArray(formValues.existingFiles) 
            ? formValues.existingFiles 
            : [];
        }
        
        // Check if we have existing files or new files
        const hasExistingFiles = existingFiles.length > 0;
        const hasNewFiles = Array.isArray(value) && value.length > 0;
        
        return hasExistingFiles || hasNewFiles;
      }
    )
    .test(
      "existingFilesMaxCount",
      `You can upload at most ${maxCount} files`,
      function(value) {
        // Get existing files from form context
        const formValues = this.parent;
        let existingFiles = [];
        
        if (entryId && formValues.existingFiles && formValues.existingFiles[entryId]) {
          // Collection form: check existingFiles[entryId]
          existingFiles = formValues.existingFiles[entryId] || [];
        } else if (!entryId && formValues.existingFiles) {
          // Non-collection form: check existingFiles directly
          existingFiles = Array.isArray(formValues.existingFiles) 
            ? formValues.existingFiles 
            : [];
        }
        
        // Count total files (existing + new)
        const existingCount = existingFiles.length;
        const newFilesCount = Array.isArray(value) ? value.length : 0;
        const totalCount = existingCount + newFilesCount;
        
        return totalCount <= maxCount;
      }
    )
    .of(baseSchema);
};
/**
 * Build validation schema with conditional validation
 * @param {Object} fieldSchema - Base field schema
 * @param {Object} formConfig - Form configuration (optional for display/review modes)
 * @param {string} mode - Form mode (fill/update/display/review)
 * @returns {Object} - Yup validation schema
 */
export function buildValidationSchema(fieldSchema, mode) {
    let schema = fieldSchema;
      // Reviewer verify mode → if Reject chosen, reason required
    if(mode==="review"){
      // schema for review actions
      const reviewSchema = yup.object({
        remarks: yup.string().when("decision", {
          is: "reject",
          then: (s) => 
            s.required("Remarks are required when rejecting")
              .min(3, 'Remarks must be at least 3 characters long')
              .max(500, 'Remarks must not exceed 500 characters')
              .matches(/^[a-zA-Z0-9\s.,!?;:\-(){}[\]/\\]*$/, 'Remarks contain invalid characters'),
        }).when("decision", {
          is: "accept",
          then: (s) => 
            s.nullable()
              .max(500, 'Remarks must not exceed 500 characters')
              .matches(/^[a-zA-Z0-9\s.,!?;:\-(){}[\]/\\]*$/, 'Remarks contain invalid characters'),
        }),
        decision: yup.string().oneOf(["accept", "reject", ""], "Invalid decision"),
      });
      return reviewSchema;
    }
    // else if(mode === "fill" || mode === "update"){
    //   // Handle isOptional at subform level
    //   if (formConfig?.isOptional ) {
    //     // If skipping is allowed, make fields optional
    //     schema = schema.notRequired();
    //   }
    //   return schema;
    // }
    else return schema;
}






  // Helper to create a validation schema for partial updates (ignores array length constraints)
  // Export this function so it can be used in FormWrapper.js
  export const buildPartialValidationSchema = (originalSchema) => {
    // If no schema provided, return a generic empty object schema
    if (!originalSchema) return yup.object().shape({});

    // Access the internal 'fields' property.
    const fields = originalSchema.fields;

    // If fields don't exist, return the original or a clone.
    if (!fields || typeof fields !== 'object') {
      return originalSchema.clone ? originalSchema.clone() : originalSchema;
    }

    // Create a new object definition by iterating over existing fields
    const partialFields = Object.keys(fields).reduce((acc, key) => {
      const fieldSchema = fields[key];
      
      // Clone the field to avoid mutating the original schema reference
      let clonedField = fieldSchema.clone();

      // Check if this field is an array type
      if (clonedField.type === 'array') {
        // Create a new array schema without min/max constraints but keep item validation
        clonedField = yup.array().of(yup.object().shape(clonedField.innerType.fields));
      }

      acc[key] = clonedField;
      return acc;
    }, {});

    // Return a new Yup object schema with the modified fields
    return yup.object().shape(partialFields);
  };
