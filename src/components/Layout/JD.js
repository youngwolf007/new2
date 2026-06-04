import { useEffect, useState } from "react";
import { Dialog } from "primereact/dialog";
import { GetJD } from "../../services/common/commonService";
import { Divider } from 'primereact/divider';
import Loader from "../Loader";

const JD = ({ jobCode, jdVisible, setJdVisible }) => {
  const [jdDetail, setJdDetail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  // Fetch JD from API
  useEffect(() => {
    const fetchJD = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Replace with your actual API endpoint
        const resp = await GetJD(jobCode);
        setJdDetail(resp);  

      } catch (err) {
        console.error("Failed to fetch JD:", err);
        setError("Failed to load JD. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    if(jdVisible)fetchJD();
  }, [jobCode]);
  const headerElement = (
    <div className="d-flex justify-content-start jobNames">
      <span className="text-muted">Job Title:</span>
      <span className="jobTitle">{jdDetail?.jobTitle}({jdDetail?.jobCode})</span>
    </div>
  );
  return (
    <>
    {isLoading ? <Loader />: 
        <Dialog visible={jdVisible} header={headerElement} modal maximizable style={{ width: '80vw' }} onHide={() => { if (!jdVisible) return; setJdVisible(false); }}>
          <div >
            <div className="row align-items-middle">
              <div className="col-4">
                <label><strong>Designation:</strong> </label>
                <p>{jdDetail?.designation}</p>
              </div>
              <div className="col-4">
                <label><strong>Location:</strong> </label>
                <p>{jdDetail?.location}</p>
              </div>
              <div className="col-4">
                <label><strong>
                  Number of Positions:</strong> </label>
                <p>
                  {jdDetail?.postions}
                </p>
              </div>
              <div className="col-4">
                <label><strong>
                  Experience:</strong> </label>
                <p>
                  {jdDetail?.minExp} ~ {jdDetail?.maxExp}  {jdDetail?.expUnit}
                </p>
              </div>

              <div className="col-4">
                <label><strong>
                  Work Environment:</strong> </label>
                <p>
                  {jdDetail?.workEnvironment}
                </p>
              </div>
              {jdDetail?.certification && <div className="col-4">
                <label><strong>
                  Certification :</strong> </label>
                <p>
                  {jdDetail?.certification}
                </p>
              </div>}
              <Divider />
              <div className="col-12">
                <h5 className="innerTxt">Qualifications:</h5>
                <p>
                  {jdDetail?.qualification} or equvalent
                </p>
              </div>
              <div className="col-12"><h5 className="innerTxt">Required Skills:</h5></div>
              <div className="col-6">
                <label><strong>
                  Primary Skills:</strong> </label>
                <p>
                  {jdDetail?.primarySkill}
                </p>
              </div>

              <div className="col-6">
                <label><strong>
                  Secondary Skills:</strong> </label>

                <p>
                  {jdDetail?.secondarySkill}
                </p>
              </div>

              <div className="col-12">
                <h5 className="innerTxt">Roles & Responsibilities:</h5>

                <div style={{ marginLeft: '26px' }} dangerouslySetInnerHTML={{ __html: jdDetail?.responsibilities }}></div>

              </div>
              {jdDetail?.requirements && <div className="col-12">
                <h5 className="innerTxt">Other Requirements:</h5>
                <div style={{ marginLeft: '26px' }} dangerouslySetInnerHTML={{ __html: jdDetail?.requirements }}></div>
              </div>}
            </div>
          </div>
        </Dialog>
    }
    </>
  );

};
export default JD;