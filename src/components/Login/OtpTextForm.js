import React, { useState } from 'react';
import { InputOtp } from 'primereact/inputotp';
import { formatTime } from '../../utils/commonUtils';
import { Button } from 'primereact/button';
export default function OtpTextForm({expiryTimer,reciever,onSubmit, isSubmitting, onResendOtp, isLoading,resendTimer,toast}) {
    const [otp, setOtp] = useState('');
    const [error, setError] = useState('');
    const customInput = ({ events, props }) => {
        const inputElement = (
            <input
                {...events}
                type="text"
                className="custom-otp-input-sample"
                value={props.value || ''}
                aria-label={props['aria-label']}
                data-index={props['data-index']}
                
            />
        );
        if (props['data-index'] === 2) {
            return (
                <>
                    {inputElement}
                    <div className="px-3">
                        <i className="pi pi-minus" />
                    </div>
                </>
            );
        }
        return inputElement;
    };
    const handleOtpSubmit = () => {
    if (otp.length < 6)
    {
        toast.current?.show({
          severity: 'warn',
          summary: 'OTP Wrong',
          detail: 'OTP must be a 6-digit number'
        });
         setError('OTP must be a 6-digit number'); 
    }
    if (!otp.match(/^\d{6}$/)) {
      setError('OTP must be a 6-digit number');
    } else {
      setError('');
      onSubmit(otp);
      setOtp('');
    }
    };
    return (
        <div className="w-100 d-flex flex justify-content-center">
            <div className="d-flex flex-column align-items-center">
                <p className="font-bold text-xl mb-2">Authenticate Your Account</p>
                <p className=" text-secondary mb-3">Please enter the code sent to your Email.</p>
                <InputOtp value={otp} onChange={(e) => setOtp(e.value)} integerOnly length={6} />
                <div className="my-3 w-100">
                    <small >
                        <p className=''> OTP is {expiryTimer>0 ? `valid for ${formatTime(expiryTimer)}s` : 'expired'}</p>                    </small>
                </div>
                <div className="d-flex flex justify-content-between mt-2 align-self-stretch">
                 <Button link className="p-0" onClick={onResendOtp} disabled={isLoading || resendTimer>0}>{ resendTimer>0 ? `Send OTP in ${formatTime(resendTimer)}`:'Resend Code'}</Button>

                     <Button type="button" onClick={handleOtpSubmit}>
                               {isSubmitting ? (
                                    <i
                                      className="pi pi-spin pi-spinner"
                                      style={{ fontSize: "1rem" }}
                                    ></i>
                                  ) : (
                                    "Submit"
                                  )}
                    
                              </Button>
                    {/* <Button label="Submit Code"></Button> */}
                </div>
            </div>
        </div>
    );
}
