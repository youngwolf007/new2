import React, { useRef } from "react";
import { ErrorMessage, Field} from "formik";
import { Button } from "primereact/button";
import Form from "react-bootstrap/Form";
import { getFileIcon, isViewSupportedFileType,getFileDisplayName } from "../../utils/fileUtils";
import "./css/file-uploader.css";

const FileUploadField = ({
  name = "Documents",
  label,
  readOnly,
  onFileDownload,
  onFileView,
  maxDocCount = 1,
  allowedDocTypes,
  maxDocSizeInKB,
  entryId,
  existingFilesLabel
}) => {
  const multiple = maxDocCount > 1;
  const fileInputRef = useRef(null);

  return (
    <Field name={name}>
      {({ form, field, meta }) => {
        const handleChange = (event) => {
          if (readOnly) return;
          const files = event.currentTarget.files;
          let selectedFiles = Array.from(files);
          if (multiple) {
            const updated = [...(field.value || []), ...selectedFiles].slice(
              0,
              maxDocCount
            );
            form.setFieldValue(name, updated);
          } else {
            // For single file mode, store as single File object (not array)
            // This maintains backward compatibility with existing validation schemas
            form.setFieldValue(name, selectedFiles[0] || null);
          }
        };

        const handleClear = () => {
          form.setFieldValue(name, multiple ? [] : null);
          if (fileInputRef.current) {
            fileInputRef.current.value = "";
          }
        };

        const handleRemoveInput = (fileToRemove) => {
          if (readOnly) return;
          const newValue = multiple
            ? field.value.filter((f) => f.name !== fileToRemove.name)
            : null;
          form.setFieldValue(name, newValue);
          if ((multiple && newValue.length === 0) || !multiple) {
            if (fileInputRef.current) {
              fileInputRef.current.value = "";
            }
          }
        };

        const existingFiles =
          entryId
            ? form.values.existingFiles?.[entryId] ?? []
            : form.values.existingFiles || [];
        
        // Calculate total file count (existing + new documents)
        const newDocuments = multiple 
          ? (Array.isArray(field.value) ? field.value.length : 0)
          : (field.value instanceof File ? 1 : 0);
        const totalFileCount = existingFiles.length + newDocuments;
        const isMaxReached = totalFileCount >= maxDocCount;
        const handleRemoveExisting = (fileName) => {
          if (readOnly) return;
          const newExistingFiles = existingFiles.filter((f) => f !== fileName);
          if (entryId) {
            const updatedExistingFiles = { ...form.values.existingFiles };
            updatedExistingFiles[entryId] = newExistingFiles;
            form.setFieldValue("existingFiles", updatedExistingFiles);
          } else {
            form.setFieldValue("existingFiles", newExistingFiles);
          }
          form.setFieldValue("RemovedFiles", [
            ...(form.values.RemovedFiles || []),
            fileName,
          ]);
        };

        return (
          <div className="file-upload-field mb-4">
            {/* Existing Files */}
            {Array.isArray(existingFiles) && existingFiles.length > 0  && (
              <div className="existing-files border rounded p-2 px-3 mb-3" style={{ backgroundColor: 'transparent' }}>
                <h6 className={`fw-semibold mb-1 ${readOnly ? '' : 'text-primary'}`}>
                  {existingFilesLabel || (readOnly ? (label || "Existing Documents") : "Previous Uploads")}
                </h6>
                <ul className="list-unstyled mb-0">
                  {existingFiles.map((doc, index) => (
                    <li
                      key={index}
                      className="d-flex align-items-center justify-content-between py-1 border-0"
                      style={{
                        flexWrap: window.innerWidth < 576 ? 'wrap' : 'nowrap',
                        gap: window.innerWidth < 576 ? '8px' : '0'
                      }}
                    >
                      <div
                        className="d-flex align-items-center gap-2 small"
                        style={{
                          flex: 1,
                          minWidth: window.innerWidth < 576 ? '100%' : 'auto',
                          wordBreak: 'break-word'
                        }}
                      >
                        {getFileIcon(doc)}
                        <span>{getFileDisplayName(doc)}</span>
                      </div>
                      <div
                        className="btn-group btn-group-sm"
                        style={{
                          flexShrink: 0,
                          display: 'flex',
                          gap: '4px'
                        }}
                      >
                        {isViewSupportedFileType(doc) && (
                          <Button
                            icon="pi pi-eye"
                            className="p-button-text text-secondary"
                            onClick={() => onFileView?.(doc)}
                            type="button"
                            tooltip="View"
                          />
                        )}
                        <Button
                          icon="pi pi-download"
                          className="p-button-text text-secondary"
                          onClick={() => onFileDownload?.(doc)}
                          type="button"
                          tooltip="Download"
                        />
                        {!readOnly && (
                          <Button
                            icon="pi pi-times-circle"
                            className="p-button-text text-danger"
                            onClick={() => handleRemoveExisting(doc)}
                            tooltip="Remove"
                          />
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Upload Field */}
            {!readOnly && (
              <>
                {label && (
                  <Form.Label htmlFor={name} className="fw-medium mb-1">
                    {label}
                  </Form.Label>
                )}
                <Form.Control
                  ref={fileInputRef}
                  inputId={name}
                  id={name}
                  type="file"
                  accept={allowedDocTypes}
                  multiple={multiple}
                  isInvalid={meta.touched && !!meta.error}
                  name={field.name}
                  onBlur={field.onBlur}
                  onChange={handleChange}
                  onAbort={handleClear}
                  className="custom-file-input"
                  disabled={isMaxReached}
                />
                <ErrorMessage
                  name={name}
                  component="div"
                  className="invalid-feedback d-block"
                />
                {/* Max count reached message */}
                {isMaxReached && (
                  <div className="text-warning small mt-1">
                    <i className="pi pi-info-circle me-1"></i>
                    Maximum file limit reached ({maxDocCount} files). Remove existing files to upload new ones.
                  </div>
                )}
                {/* Selected File Preview */}
                {field.value &&
                  (multiple ? (
                    Array.isArray(field.value) && field.value.length > 0 && (
                      <ul className="mt-2 small text-success ps-3">
                        {field.value.map((file, idx) => (
                          <li
                            key={idx}
                            className="d-flex align-items-center justify-content-between"
                          >
                            {file.name}
                            <Button
                              icon="pi pi-times-circle"
                              className="p-button-text text-danger"
                              onClick={() => handleRemoveInput(file)}
                            />
                          </li>
                        ))}
                      </ul>
                    )
                  ) : (
                    field.value instanceof File && (
                      <div className="mt-2 d-flex align-items-center justify-content-between small text-success">
                        <span>Selected: {field.value.name}</span>
                        <Button
                          icon="pi pi-times-circle"
                          className="p-button-text text-danger"
                          onClick={() => handleRemoveInput(field.value)}
                        />
                      </div>
                    )
                  ))}

                {/* Info */}
                <div className="upload-info text-muted mt-1">
                  {allowedDocTypes && (
                    <div>Allowed formats: {allowedDocTypes}</div>
                  )}
                  {maxDocSizeInKB && (
                    <div>Max size per file: {maxDocSizeInKB} KB</div>
                  )}
                  {maxDocCount && <div>Max files: {maxDocCount}</div>}
                </div>
              </>
            )}
          </div>
        );
      }}
    </Field>
  );
};

export default FileUploadField;
