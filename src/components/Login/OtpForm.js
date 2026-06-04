import React, { useState } from 'react';
import { formatTime } from '../../utils/commonUtils';
import { InputNumber } from 'primereact/inputnumber';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
export const OtpForm = ({expiryTimer,reciever,onSubmit, isSubmitting}) => {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const handleChange = (e) => {
    if(error)setError('');
    setOtp(e.target.value);
  };
  const handleOtpSubmit = () => {
    if (!otp.match(/^\d{6}$/)) {
      setError('OTP must be a 6-digit number');
    } else {
      setError('');
      onSubmit(otp);
      setOtp('');
    }
  };
  return (
    <div className="afterOtp">
      <div className="d-flex justify-content-start controlBox">
        <small className="m-0">
          <span className="text-muted">Enter the OTP sent to</span>{' '}
          <strong>{reciever}</strong>
        </small>
      </div>
      <div className="row justify-content-md-center g-2 my-3">
        <small className="m-0">
          <p aria-live='polite'>
            OTP is {expiryTimer>0 ? `valid for ${formatTime(expiryTimer)}s` : 'expired'}
          </p>
          </small>
        <div className="col-md-6">
          <InputText
            type="text"
            inputMode='numeric'
            className="form-control form-control-sm"
            id="exampleFormControlInput1"
            placeholder="Enter OTP"
            value={otp}
            onChange={handleChange}
            invalid={!!error}
          />
        </div>
        <div className="col-md-6">
          <Button
            className="btn btn-dark rounded-5 w-100"
            type="button"
            onClick={handleOtpSubmit}
          >
           {isSubmitting ? (
                <i
                  className="pi pi-spin pi-spinner"
                  style={{ fontSize: "1rem" }}
                ></i>
              ) : (
                "submit"
              )}

          </Button>
        </div>
        {error && <small className="p-error">{error}</small>}
      </div>
    </div>

  );

};

