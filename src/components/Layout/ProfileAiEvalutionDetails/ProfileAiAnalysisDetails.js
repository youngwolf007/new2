import { useState } from "react";
import HighlightedQualifications from "./HighlightedQualifications";
import { Divider } from "primereact/divider";
import { Knob } from "primereact/knob";
import { Dialog } from "primereact/dialog";
import { headerElement } from "../../../utils/commonUtils";

const ProfileAiAnalysisDetails = ({data,isVisible,setVisible}) => {
    // const [isLoading,setIsLoading]=useState(false);
    //console.log("Debug:", data);
    const profileAIEvaluation= JSON.parse(data.profileAIEvaluation);
    return (
      <Dialog visible={isVisible}  header={headerElement("Profile", "AI Analysis")} modal maximizable style={{ width: '80vw' }} onHide={() => { if (!isVisible) return; setVisible(false); }}>
        <div className="row OtherDetails pb-4">
          <div className="col-sm-6">
            <div className="card mb-3 border-0">
              <div className="headerCard py-2 rounded-3">
                <div className="d-flex justify-content-between">
                  <div className="col-sm-8">
                    <p className="name">{profileAIEvaluation?.name}</p>
                    <p className="smallData">
                      <i className="pi pi-at"></i>
                      {profileAIEvaluation?.email}
                    </p>
                    <p className="smallData">
                      <i className="pi pi-whatsapp"></i>
                      {profileAIEvaluation?.contactNumber}
                    </p>
                  </div>
                  <div className="col-sm-4 text-center">
                    <Knob
                      value={profileAIEvaluation?.overallScore * 10}
                      strokeWidth={9}
                      valueColor="#75BE2A"
                      valueTemplate={"{value}%"}
                    />
                    <small>Profile Match</small>
                  </div>
                </div>
              </div>
            </div>
            <h5 className="fs-6">Education Qualification</h5>
            <p className="m-0 text-wrap">
              <HighlightedQualifications
                qualifications={profileAIEvaluation?.qualifications}
              />
            </p>
            <Divider type="dashed" />
            <h5 className="fs-6">Experience</h5>
            <p className="m-0 text-wrap">
              {profileAIEvaluation?.relevantExperience}
            </p>
            <Divider type="dashed" />
            <h5 className="fs-6">Key Skills</h5>
            <p className="m-0 text-wrap">
              {profileAIEvaluation?.relevantSkills}
            </p>
          </div>
          <div className="col-sm-6">
            <h5 className="m-0">
              <strong>Scoring Reason</strong>
            </h5>
            <p className="m-0 text-wrap summaryTxt">
              {profileAIEvaluation?.result}
            </p>
          </div>
        </div>
    </Dialog>
    );
  };

export default ProfileAiAnalysisDetails;

