/**
 * API Utility Functions
 */

// Base API URL - you can configure this based on your environment
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || '';


/**
 * File Utility Functions
 * Handles file operations including renaming for better mapping in multi-row forms
 */

/**
 * Rename files with unique entry ID prefix for better mapping
 * @param {File[]} files - Array of files to rename
 * @param {string} entryId - Unique ID for the entry (UUID)
 * @returns {File[]} - Array of renamed files
 */
export const renameFilesWithEntryId = (files, entryId) => {
    if (!files || files.length === 0) return [];
    
    return files.map((file) => {
      // Get file extension
      const lastDotIndex = file.name.lastIndexOf('.');
      const nameWithoutExt = lastDotIndex > 0 ? file.name.substring(0, lastDotIndex) : file.name;
      const extension = lastDotIndex > 0 ? file.name.substring(lastDotIndex) : '';
      
      // Create new filename with format: {entryId}_{originalName}
      const newFileName = `${entryId}_${nameWithoutExt}${extension}`;
      
      // Create new File object with renamed file
      const renamedFile = new File([file], newFileName, {
        type: file.type,
        lastModified: file.lastModified
      });
      
      // Add original name as a custom property for reference
      renamedFile.originalName = file.name;
      renamedFile.entryId = entryId;  
      return renamedFile;
    });
  };


  /**
   * Map existing documents to their corresponding entries based on entryId prefix
   * This function is used in update/view/review modes to reconstruct the form structure
   * @param {string[]} documents - Array of document filenames from the server
   * @param {Object} formData - The form data object containing entries with entryId
   * @param {string} collectionField - The field name that contains the collection (e.g., 'employment', 'education')
   * @returns {Object} - Object mapping entryIds to document arrays
   */
  export const mapDocumentsToRows = (documents, formData = {}, collectionField = '') => {
    const mapping = {};
    
    // If formData and collectionField are provided, initialize mapping for all entries
    if (formData && collectionField) {
      const collectionArray = formData[collectionField];
      if (Array.isArray(collectionArray)) {
        // Initialize mapping for each entry using their entryId only
        collectionArray.forEach((entry, index) => {
          const entryId = entry.EntryId;
          if (entryId) {
            mapping[entryId] = [];
          }
          // Note: No fallback to index-based mapping - only entryId-based entries are supported
        });
      }
    }
    
    // Add documents to their corresponding entries
    documents.forEach((fileName) => {
      // Only support entryId-based naming convention: "{entryId}_{filename}.pdf" (UUID-based)
      const firstUnderscoreIndex = fileName.indexOf('_');
      
      if (firstUnderscoreIndex > 0) {
        const prefix = fileName.substring(0, firstUnderscoreIndex);
        
        // Check if prefix is a UUID (contains hyphens)
        const isUUID = prefix.includes('-');
        
        if (isUUID) {
          // UUID-based: use entryId as key
          const entryId = prefix;
          if (!mapping[entryId]) mapping[entryId] = [];
          mapping[entryId].push(fileName);
        }
        // Note: Legacy index-based mapping is no longer supported
      }
    });
    
    return mapping;
  };

  

/**
 * Builds initial form values with documents handling.
 * @param {Object} formConfig - The form config object.
 * @param {boolean} isCollection - Whether the form contains multiple rows/collections.
 * @param {string} mode - Mode of form: 'fill', 'update', 'view', 'review', etc.
 * @returns {Object} initialValues
 */
export const buildInitialValues = (
  formConfig = {},
  defaultValues = {},
  mode = 'view',
  isCollection = false,
  formType = '' // Pass any additional initial values here (like from backend)
) => {
  //console.log('buildInitialValues called with:', { formConfig, isCollection, mode }); // Debug log
if (mode === 'fill') {
  if(!!isCollection){
    let defaultVal= {
      [formType]:[defaultValues]
    };
    return defaultVal;
  }
  // For fill mode, we want to return the initial values but ensure documents are handled properly
  if (defaultValues.Documents !== undefined) {
    defaultValues.Documents = [];
  }
  return defaultValues;
}// No need to build initial values for fill mode
  
// 1. Extract JSON data from config
  let JsonData = {};
  if (formConfig.jsonData) {
    if (typeof formConfig.jsonData === 'string') {
      try {
        JsonData = JSON.parse(formConfig.jsonData);
      } catch (e) {
        console.error('Error parsing jsonData:', e);
        JsonData = defaultValues;
      }
    } else if (typeof formConfig.jsonData === 'object') {
      JsonData = formConfig.jsonData;
    }
  }
  else{
    JsonData=defaultValues; // fallback to default values if no jsondata present in formconfig or not valid json format 
  }

  // 2. Raw documents list
  const rawDocuments = formConfig?.documents
    ? formConfig.documents.split(',').map((d) => d.trim())
    : [];

  // 3. Build base initialValues
  const initialValues = {
    ...JsonData,
  };

  const existingFiles = isCollection
    ? mapDocumentsToRows(rawDocuments, JsonData, formType) // row-index based mapping
    : rawDocuments; // flat array
    initialValues.existingFiles = existingFiles;
  if (mode === 'update') {
    initialValues.RemovedFiles = [];
    initialValues.Documents = [];
  }
  //console.log('Final initialValues:'); // Debug log
  //console.log(initialValues); // Debug log


  return initialValues;
};

/**
 * Determine if a form is a collection form by examining the validation schema
 * @param {Object} validationSchema - The Yup validation schema
 * @param {string} formName - The name of the form
 * @returns {Object} - Object with isCollection boolean and collectionField name
 */
export const detectCollectionFromSchema = (validationSchema, formName) => {
  if (!validationSchema || !validationSchema.fields) {
    return { isCollection: false, collectionField: formName };
  }

  const fieldSchema = validationSchema.fields[formName];
  if (!fieldSchema) return { isCollection: false, collectionField: formName };

  const schemaType = fieldSchema?.type || fieldSchema?._type;

  return {
    isCollection: schemaType === 'array',
    collectionField: formName,
  };
};

  /**
   * Get MIME type based on file extension
   * @param {string} filename - Filename to determine MIME type
   * @returns {string} - MIME type string
   */
  export const getMimeTypeFromExtension = (filename) => {
    const extension = filename.split('.').pop()?.toLowerCase();
    
    const mimeTypes = {
      'pdf': 'application/pdf',
      'png': 'image/png',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'gif': 'image/gif',
      'doc': 'application/msword',
      'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'xls': 'application/vnd.ms-excel',
      'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    };
    
    return mimeTypes[extension] || 'application/octet-stream';
  };
    /**
   * Get extension name for file
   * @param {string} filename - File name properties)
   * @returns {string} - Display name for the file
   */
  export const getFileExtension = (filename) => {
      if (typeof filename !== 'string' || !filename) return null;
      const lastDotIndex = filename.lastIndexOf('.');
      if (lastDotIndex === -1) return null;
      return filename.substring(lastDotIndex).toLowerCase();
  };

  
  
  
/**
 * Download file from server
 * @param {string} formName - The name of the form
 * @param {string} formUID - The unique identifier of the form
 * @param {string} filename - The name of the file to download
 * @returns {Promise<void>}
 */
export const downloadFile = async (formName, formUID, filename) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/files/download`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Add any authentication headers if needed
        // 'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        formName,
        formUID,
        filename
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    
    document.body.appendChild(link);
    link.click();
    
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
  } catch (error) {
    console.error('Error downloading file:', error);
    throw new Error('Failed to download file. Please try again.');
  }
};



/**
 * Get the content type for a file based on its extension
 * @param {string} filename - The filename
 * @returns {string} - The content type
 */
export const getContentType = (filename) => {
  const extension = filename.split('.').pop().toLowerCase();
  const contentTypes = {
    'pdf': 'application/pdf',
    'png': 'image/png',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'gif': 'image/gif',
    'webp': 'image/webp',
    'svg': 'image/svg+xml'
  };
  
  return contentTypes[extension] || 'application/octet-stream';
};



/**
 * Get file icon based on file type
 * @param {string} filename - The filename
 * @returns {string} - Icon class name or emoji
 */
export const getFileIcon = (filename) => {
  const extension = filename.split('.').pop().toLowerCase();
  
  if (['pdf'].includes(extension)) {
    return '📄';
  } else if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(extension)) {
    return '🖼️';
  }
  
  return '📎';
};

/**
 * Format file size in human readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}; 



export const isViewSupportedFileType = (filename) => {
    const extension = filename.split('.').pop().toLowerCase();
    const supportedTypes = ['pdf', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'];
    return supportedTypes.includes(extension);
};

// src/utils/fileUtils.js

export const getFileDisplayName = (fileName) => {
  const cleanName = fileName.trim();
   const match = cleanName.match(
    /^[0-9a-fA-F-]{36}_(.+)$/
  );
  return match ? match[1] : cleanName;

};
