// Mock API utilities for form operations

export const saveForm = async (formName, formUID, sectionUID, values, documents = []) => {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock successful response
    return {
      success: true,
      data: {
        formUID,
        sectionUID,
        status: 'pending',
        message: 'Form saved successfully'
      }
    };
  } catch (error) {
    return {
      success: false,
      message: 'Failed to save form'
    };
  }
};

export const updateForm = async (formName, formUID, sectionUID, values, documents = [], removedDocuments = []) => {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock successful response
    return {
      success: true,
      data: {
        formUID,
        sectionUID,
        status: 'pending',
        remarks: 'Form updated successfully',
        message: 'Form updated successfully'
      }
    };
  } catch (error) {
    return {
      success: false,
      message: 'Failed to update form'
    };
  }
};

export const reviewForm = async (formName, formUID, action, reviewData = {}) => {
  try {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock successful response
    return {
      success: true,
      data: {
        formUID,
        action, // 'approve' or 'reject'
        status: action === 'approve' ? 'approved' : 'rejected',
        remarks: reviewData.message || `Form ${action}ed by reviewer`,
        message: `Form ${action}ed successfully`
      }
    };
  } catch (error) {
    return {
      success: false,
      message: `Failed to ${action} form`
    };
  }
};