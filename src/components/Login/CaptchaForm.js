import React, { useState, useCallback, useRef, forwardRef, useImperativeHandle } from 'react';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { getCaptcha } from '../../services/Captcha/captchaService';


export const CaptchaForm = forwardRef(({ onCaptchaChange, formFields = {} }, ref) => {
  const [captchaData, setCaptchaData] = useState({
    dntCaptchaImgUrl: "",
    dntCaptchaTextValue: "",
    dntCaptchaTokenValue: "",
    DNTCaptchaInputText: "",
    captchaHint: "Enter the answer",
  });
  const [captchaLoading, setCaptchaLoading] = useState(false);
  const [captchaError, setCaptchaError] = useState(false);
  
  // Track current context to skip redundant reloads
  const captchaContextRef = useRef({});

  const fetchCaptcha = useCallback(
    async (fields = formFields) => {
      if (!fields || Object.keys(fields).length === 0) return;

      // Build context from form fields
      //const context = buildContext(fields);

      // Skip reload if context hasn't changed
      //if (context === captchaContextRef.current) return;

      setCaptchaLoading(true);
      setCaptchaError(false);
      captchaContextRef.current = fields;

      try {
        const data = await getCaptcha(fields);
      
      if (data?.dntCaptchaImgUrl) {
        setCaptchaData({
          dntCaptchaImgUrl: data.dntCaptchaImgUrl,
          dntCaptchaTextValue: data.dntCaptchaTextValue,
          dntCaptchaTokenValue: data.dntCaptchaTokenValue,
          DNTCaptchaInputText: "",
          captchaHint: data.captchaHint || "Enter the answer",
        });

        onCaptchaChange({
          DNTCaptchaText: data.dntCaptchaTextValue,
          DNTCaptchaToken: data.dntCaptchaTokenValue,
          DNTCaptchaInputText: "",
        });
      } else {
        throw new Error('Invalid captcha response');
      }
    } catch (err) {
      console.error("CAPTCHA fetch error", err);
      setCaptchaError(true);
    } finally {
      setCaptchaLoading(false);
    }
  }, [formFields, onCaptchaChange]);

  const handleInputChange = (e) => {
    const input = e.target.value;
    setCaptchaData(prev => ({ ...prev, DNTCaptchaInputText: input }));

    onCaptchaChange({
      DNTCaptchaText: captchaData.dntCaptchaTextValue,
      DNTCaptchaToken: captchaData.dntCaptchaTokenValue,
      DNTCaptchaInputText: input,
    });
  };

  const handleRefresh = async() => {
      setCaptchaLoading(true);
      setCaptchaError(false);
      try {
        const data = await getCaptcha(captchaContextRef.current);
      
      if (data?.dntCaptchaImgUrl) {
        setCaptchaData({
          dntCaptchaImgUrl: data.dntCaptchaImgUrl,
          dntCaptchaTextValue: data.dntCaptchaTextValue,
          dntCaptchaTokenValue: data.dntCaptchaTokenValue,
          DNTCaptchaInputText: "",
          captchaHint: data.captchaHint || "Enter the answer",
        });

        onCaptchaChange({
          DNTCaptchaText: data.dntCaptchaTextValue,
          DNTCaptchaToken: data.dntCaptchaTokenValue,
          DNTCaptchaInputText: "",
        });
      } else {
        throw new Error('Invalid captcha response');
      }
    } catch (err) {
      console.error("CAPTCHA fetch error", err);
      setCaptchaError(true);
    } finally {
      setCaptchaLoading(false);
    }
  };

  useImperativeHandle(ref, () => ({
    refreshCaptcha: handleRefresh,
    loadCaptcha: fetchCaptcha,
  }));

  const captchaReady = captchaData.dntCaptchaImgUrl && !captchaLoading;

  if (!captchaReady) return null;

  return (
    <>
      <div className="input-group">
        {captchaLoading ? (
          <div style={{ padding: '15px', backgroundColor: '#f8f8f8', width: '25%' }}>
            Loading captcha...
          </div>
        ) : captchaError ? (
          <div style={{ padding: '15px', backgroundColor: '#ffebee', color: '#c62828', width: '25%' }}>
            Failed to load
          </div>
        ) : (
          <img
            src={captchaData.dntCaptchaImgUrl}
            alt="captcha"
            style={{
              height:"50px",
              objectFit: 'contain',
              backgroundColor: '#f8f8f8',
              width:'25%'
            }}
          />
        )}
        
        <span className='ms-2'>
          <Button
            icon="pi pi-refresh"
            className="downloadBtn"
            onClick={handleRefresh}
            tooltip="refresh captcha"
            tooltipOptions={{ position: "top" }}
            disabled={!captchaReady || captchaLoading}
          >
            <span className="ms-2">Re-Generate</span>
          </Button>
        </span>
      </div>
      
      <div className="row justify-content-md-center my-3">
        <div className="col-md-12">
          <InputText
            type="text"
            className="p-inputtext-lg w-100"
            name="DNTCaptchaInputText"
            placeholder="Enter the answer"
            value={captchaData.DNTCaptchaInputText}
            onChange={handleInputChange}
            autoComplete="off"
            maxLength={6}
            dir="ltr"
            disabled={!captchaReady || captchaLoading}
          />
        </div>
      </div>
    </>
  );
});
