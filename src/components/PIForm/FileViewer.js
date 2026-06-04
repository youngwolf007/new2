import React, { useState, useEffect, useRef } from 'react';
import { isViewSupportedFileType,getContentType, getFileIcon } from '../../utils/fileUtils';
import Loader from '../Loader';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';

/**
 * FileViewer Component
 * @param {Object} props - Component props
 * @param {string} props.filename - The name of the file to view
 * @param {function} props.onLoad - Function to call when loading the viewer
 * @param {boolean} props.isOpen - Whether the viewer is open
 * @param {function} props.onClose - Function to call when closing the viewer
 */
const FileViewer = ({filename, onLoad, isOpen, onClose }) => {
  const [fileUrl, setFileUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [fileType, setFileType] = useState('');
  const [dialogWidth, setDialogWidth] = useState('80vw');
  const [dialogHeight, setDialogHeight] = useState('85vh');
  const contentRef = useRef(null);

  useEffect(() => {
    if (isOpen && filename) {
      loadFile();
    }

    // Cleanup function to revoke blob URL
    return () => {
      if (fileUrl) {
        window.URL.revokeObjectURL(fileUrl);
      }
    };
  }, [isOpen, filename]);

  useEffect(() => {
    // Adjust dialog size based on content after it's loaded
    if (fileUrl && contentRef.current && isOpen) {
      setTimeout(() => {
        adjustDialogSize();
      }, 100);
    }
  }, [fileUrl, isOpen]);

  const adjustDialogSize = () => {
    if (window.innerWidth < 768) {
      // For mobile devices, keep existing behavior
      setDialogWidth('95vw');
      setDialogHeight('90vh');
      return;
    }

    if (contentRef.current) {
      const content = contentRef.current;
      
      // For images, we can determine the natural size
      if (fileType.startsWith('image/')) {
        const img = content.querySelector('img');
        if (img && img.naturalWidth && img.naturalHeight) {
          // Calculate aspect ratio and fit within reasonable bounds
          const maxWidth = Math.min(window.innerWidth * 0.9, img.naturalWidth + 50);
          const maxHeight = Math.min(window.innerHeight * 0.85, img.naturalHeight + 100);
          
          setDialogWidth(`${Math.max(600, maxWidth)}px`);
          setDialogHeight(`${Math.max(400, maxHeight)}px`);
          return;
        }
      }
      
      // For other content types or when we can't determine size, use a reasonable default
      // but still larger than the previous fixed size
      setDialogWidth('90vw');
      setDialogHeight('90vh');
    }
  };

  const loadFile = async () => {
    setLoading(true);
    setError(null);
    
    try {
      if (!isViewSupportedFileType(filename)) {
        throw new Error('File type not supported for viewing. Supported formats: PDF, PNG, JPG, JPEG, GIF, WebP, SVG');
      }

      const url = await onLoad(filename);
      if (url == null){
        throw new Error("File Not Found");
      }
      setFileUrl(url);
      setFileType(getContentType(filename));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (fileUrl) {
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleClose = () => {
    if (fileUrl) {
      window.URL.revokeObjectURL(fileUrl);
      setFileUrl(null);
    }
    setError(null);
    setDialogWidth('80vw');
    setDialogHeight('85vh');
    onClose();
  };

  const headerElement = (
    <div className="d-flex justify-content-start jobNames">
      <span className="text-muted">{getFileIcon(filename)}{fileType}</span>
      <span className="filename">{filename}</span>
      <div className="flex items-center space-x-2">
            {/* {fileUrl && (
              <Button
                icon="pi pi-download"
                className="downloadBtn"
                onClick={() => handleDownload()}
                tooltip="download file"
                tooltipOptions={{ position: "top" }}
              />
            )} */}
      </div>
    </div>
  );

  return (
    <>
        {loading ? <Loader/>: 
        <Dialog 
          visible={isOpen} 
          header={headerElement} 
          modal 
          maximizable 
          style={{ 
            width: dialogWidth,
            height: dialogHeight,
            maxHeight: '90vh'
          }} 
          onHide={() => handleClose()}
        >
          <div ref={contentRef} className="flex-1 overflow-hidden">
          {loading && (
            <div className="flex items-center justify-center h-96">
              <Loader/>
            </div>
          )}
          {error && (
            <div className="flex items-center justify-center h-96">
              <div className="flex flex-col items-center space-y-4 text-red-600">
                <svg className="w-16 h-16 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <div className="text-center">
                  <p className="font-semibold">Error loading file</p>
                  <p className="text-sm text-gray-600 mt-1">{error}</p>
                </div>
                <button
                  onClick={loadFile}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}
          {fileUrl && !loading && !error && (
            <div className="h-full">
              {fileType === 'application/pdf' ? (
                <iframe
                  src={fileUrl}
                  className="w-full h-full border-0"
                  title={filename}
                />
              ) : fileType.startsWith('image/') ? (
                <div className="h-full flex items-center justify-center bg-gray-50 p-4">
                  <img
                    src={fileUrl}
                    alt={filename}
                    className="max-w-full max-h-full object-contain"
                    onLoad={adjustDialogSize}
                  />
                </div>
              ) : (
                <div className="flex items-center justify-center h-96">
                  <div className="text-center">
                    <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-gray-600">File type not supported for preview</p>
                    <Button
                      icon="pi pi-download"
                      className="downloadBtn"
                      onClick={() => handleDownload()}
                      tooltip="download file"
                      tooltipOptions={{ position: "top" }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
          </div>
        </Dialog>
    }
    </>
  );
};

export default FileViewer;