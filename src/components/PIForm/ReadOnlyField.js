import React from 'react';

/**
 * Reusable component for rendering dropdown values as text in read-only mode
 * @param {*} value - The current field value
 * @param {Array} options - Array of {label, value} objects
 * @returns {JSX.Element}
 */
export const ReadOnlyDropdown = ({ value, options }) => {
  const displayValue = options.find(opt => opt.value === value)?.label || value || '-';
  
  return (
    <div className="form-control form-control-sm bg-light border-0">
      {displayValue}
    </div>
  );
};

/**
 * Reusable component for rendering boolean values as Yes/No in read-only mode
 * @param {boolean} value - The boolean value
 * @returns {JSX.Element}
 */
export const ReadOnlyBoolean = ({ value }) => {
  const displayValue = value === true ? 'Yes' : value === false ? 'No' : '-';
  
  return (
    <div className="form-control form-control-sm bg-light border-0">
      {displayValue}
    </div>
  );
};

/**
 * Reusable component for rendering text values in read-only mode
 * @param {string} value - The text value
 * @returns {JSX.Element}
 */
export const ReadOnlyText = ({ value }) => {
  return (
    <div className="form-control form-control-sm bg-light border-0">
      {value || '-'}
    </div>
  );
};

/**
 * Reusable component for rendering date values in read-only mode
 * @param {string} value - The date value (ISO format)
 * @param {string} format - Optional format ('date', 'datetime', 'time')
 * @returns {JSX.Element}
 */
export const ReadOnlyDate = ({ value, format = 'date' }) => {
  let displayValue = '-';
  
  if (value) {
    try {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        if (format === 'date') {
          displayValue = date.toLocaleDateString('en-IN');
        } else if (format === 'datetime') {
          displayValue = date.toLocaleString('en-IN');
        } else if (format === 'time') {
          displayValue = date.toLocaleTimeString('en-IN');
        }
      }
    } catch (e) {
      displayValue = value;
    }
  }
  
  return (
    <div className="form-control form-control-sm bg-light border-0">
      {displayValue}
    </div>
  );
};

/**
 * Reusable component for rendering number values in read-only mode
 * @param {number} value - The number value
 * @param {string} prefix - Optional prefix (e.g., '₹', '$')
 * @param {string} suffix - Optional suffix (e.g., '%', 'kg')
 * @returns {JSX.Element}
 */
export const ReadOnlyNumber = ({ value, prefix = '', suffix = '' }) => {
  const displayValue = value !== null && value !== undefined && value !== '' 
    ? `${prefix}${value}${suffix}` 
    : '-';
  
  return (
    <div className="form-control form-control-sm bg-light border-0">
      {displayValue}
    </div>
  );
};

/**
 * Reusable component for rendering array values as comma-separated text in read-only mode
 * @param {Array} value - Array of values
 * @param {string} separator - Separator string (default: ', ')
 * @returns {JSX.Element}
 */
export const ReadOnlyArray = ({ value, separator = ', ' }) => {
  const displayValue = Array.isArray(value) && value.length > 0 
    ? value.join(separator) 
    : '-';
  
  return (
    <div className="form-control form-control-sm bg-light border-0">
      {displayValue}
    </div>
  );
};

/**
 * Generic read-only field wrapper
 * Automatically determines the type and renders appropriately
 * @param {*} value - The field value
 * @param {string} type - Field type ('text', 'boolean', 'dropdown', 'date', 'number', 'array')
 * @param {Object} options - Additional options (e.g., dropdown options, prefix, suffix)
 * @returns {JSX.Element}
 */
export const ReadOnlyField = ({ value, type = 'text', options = {} }) => {
  switch (type) {
    case 'boolean':
      return <ReadOnlyBoolean value={value} />;
    
    case 'dropdown':
      return <ReadOnlyDropdown value={value} options={options.dropdownOptions || []} />;
    
    case 'date':
      return <ReadOnlyDate value={value} format={options.format} />;
    
    case 'number':
      return <ReadOnlyNumber value={value} prefix={options.prefix} suffix={options.suffix} />;
    
    case 'array':
      return <ReadOnlyArray value={value} separator={options.separator} />;
    
    case 'text':
    default:
      return <ReadOnlyText value={value} />;
  }
};

export default ReadOnlyField;
