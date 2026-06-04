export default function DeclarationCard({ data }) {
    // Declaration text
    const declarationText ="I certify that the foregoing information is correct and to the best of my knowledge and belief and nothing has been concealed. If upon investigation, any of this information is found to be incomplete or inaccurate, I understand that I will be subject to dismissal at any time during my employment.";
    return (
        <div className="card declaration-card h-100">
            <div className="card-header custom-header">
                <span>Declaration</span>
            </div>
            <div className="card-body">
                <div className="declaration-content">
                    <div className="date-label">Date :  {data.DeclarationDate? new Date(data?.DeclarationDate).toISOString().split('T')[0] : 'N/A'}</div>
                    <p className="declaration-text my-3">{declarationText}</p>
                    <div className="acceptance-label">Agreed :  {data.DeclarationAgreed?'Yes':'No'}</div>
                </div>
            </div>
        </div>
    );
}