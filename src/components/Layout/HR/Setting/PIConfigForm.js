import { useEffect, useRef, useState } from "react";
import { Toast } from "primereact/toast";
import { GetAllPIForm } from "../../../../services/HR/CandidateService";
import { Checkbox } from "primereact/checkbox";
import { TabView, TabPanel } from "primereact/tabview";
import { Panel } from 'primereact/panel';
import "./css/PIConfigForm.css";
import { InputSwitch } from "primereact/inputswitch";
import { Badge } from "primereact/badge";

const PIConfigForm = ({ OnAdd }) => {
    const [activeIndex, setActiveIndex] = useState(0);

    const listType = [

        { name: "Pre-Offer Document", code: 1 },
        { name: "Post-Offer Document", code: 2 },
        { name: "BGV Document", code: 3 },
    ];

    const toast = useRef(null);
    const [categories, setCategories] = useState([]);
    const [selected, setSelected] = useState({});
    const [selectedOptional, setSelectedOptional] = useState({});
    useEffect(() => {
        setSelected({});
        setSelectedOptional({})
        GetAllPIForm(activeIndex).then(data => {
            setCategories(data);
            const subcat = data?.map(p => ({ ...p, subCategories: p.subCategories.filter(pre => activeIndex === 0 ? pre.isPreOffer : activeIndex === 1 ? pre.isPostOffer : pre.isbgv) }))
            const updatedCat = subcat?.filter(p => p.subCategories.length > 0)
            updatedCat?.forEach(element => {
                const catsub = element.subCategories.map(el => el)
                catsub?.forEach(e => {
                    toggleSub(element.sectionID, e.formName, e.formID);
                })
            });
        })
    }, [activeIndex])
    useEffect(() => {
        if (!categories || categories.length === 0) return;
        const initSwitch = {};
        categories.forEach(cat => {
            initSwitch[cat.sectionID] = {};
            cat.subCategories.forEach(sub => {
                initSwitch[cat.sectionID][sub.formID] = sub.isOptional; // TRUE/FALSE from DB 
            });
        });
        setSelectedOptional(initSwitch);

    }, [categories]);
    const toggleSub = (catId, subName, subId) => {
        setSelected(prev => {
            const current = prev[catId] || [];
            const isChecked = current.includes(subName);
            if (isChecked) {
                setSelectedOptional(prevSwitch => ({
                    ...prevSwitch,
                    [catId]: {
                        ...prevSwitch[catId],
                        [subId]: false
                    }
                }));
                return {
                    ...prev,
                    [catId]: current.filter(x => x !== subName)
                };
            }
            return {
                ...prev,
                [catId]: [...current, subName]
            };
        });
    };
    const toggleSwitch = (catId, subId) => {
        setSelectedOptional(prev => ({
            ...prev,
            [catId]: {
                ...prev[catId],
                [subId]: !prev[catId]?.[subId]
            }
        }));
    };
    const toggleParent = (cat) => {
        setSelected(prev => {
            const current = prev[cat.sectionID] || [];
            const subNames = cat.subCategories.map(s => s.formName);

            const allSelected = current.length === subNames.length;
            setSelectedOptional(prevSwitch => {
                const updated = { ...prevSwitch };
                if (updated[cat.sectionID]) {
                    Object.keys(updated[cat.sectionID]).forEach(subId => {
                        updated[cat.sectionID][subId] = false;   // OFF all switches
                    });
                }
                return updated;
            });

            return {
                ...prev,
                [cat.sectionID]: allSelected ? [] : subNames
            };
        });
    };

    const handelSubmit = (e) => {
        e.preventDefault();

        const finalData = [];

        categories.forEach(cat => {
            cat.subCategories.forEach(sub => {
                finalData.push({
                    FormID: sub.formID,
                    IsOptional: selectedOptional[cat.sectionID]?.[sub.formID] || false,
                    IsPre: (activeIndex === 0 && selected[cat.sectionID]?.includes(sub.formName)) ? true : false,
                    IsPost: (activeIndex === 1 && selected[cat.sectionID]?.includes(sub.formName)) ? true : false,
                    ISBGV: (activeIndex === 2 && selected[cat.sectionID]?.includes(sub.formName)) ? true : false,
                });
            });
        });

        OnAdd(finalData);
    }

    const headerTemplate = (cat) => {
        return (
            <div className="p-panel-header py-2 bg-light d-flex justify-content-between">
                <div className="d-flex align-items-center gap-2">
                    <Checkbox inputId={cat.sectionName} name={cat.sectionName} value="allDetails" onChange={() => toggleParent(cat)} checked={selected[cat.sectionID]?.length === cat.subCategories.length} />
                    <label htmlFor={cat.sectionName} className="fs-6 fw-bold">{cat.sectionTitle}</label>
                </div>
            </div>
        );
    };
    return (
        <>
            <Toast ref={toast} />
            <div className="pi-config-form">
                <div className="capsule-tab-wrapper">
                    <TabView
                        activeIndex={activeIndex}
                        onTabChange={(e) => setActiveIndex(e.index)}
                        className="capsule-tabs"
                    >
                        {listType.map(tab => (
                            <TabPanel header={tab.name} key={tab.code}>
                                <div>
                                    {categories.map(cat => (
                                        <Panel headerTemplate={headerTemplate(cat)} key={cat.sectionID} className="bg-light mb-3" >
                                            <div className="row justify-content-start align-items-start">
                                                {cat.subCategories.map(sub => {
                                                    const isSubSelected = selected[cat.sectionID]?.includes(sub.formName);
                                                    const isSwitchOn = selectedOptional[cat.sectionID]?.[sub.formID] || false;
                                                    return (

                                                        <div className="col" key={sub.formID} >
                                                            <div className="d-flex flex-column align-items-start gap-2">
                                                                <div>
                                                                    <Checkbox inputId={sub.formName} name={sub.formName} value={sub.formName} checked={isSubSelected}
                                                                        onChange={() => toggleSub(cat.sectionID, sub.formName, sub.formID)} />
                                                                    <label htmlFor={sub.formName} className="ms-2">
                                                                        {sub.subFormTitle}
                                                                    </label>
                                                                </div>
                                                                {(activeIndex === 0 || activeIndex === 1) && (<div className="d-flex align-items-center justify-content-start ms-0 optional-chk">
                                                                    <div className="d-flex align-items-center gap-2">
                                                                        <div className="d-flex align-items-center justify-content-center">
                                                                            <InputSwitch checked={isSwitchOn}
                                                                                disabled={!selected[cat.sectionID]?.includes(sub.formName)}
                                                                                onChange={() => toggleSwitch(cat.sectionID, sub.formID)} />
                                                                            <small>Optional</small>
                                                                        </div>
                                                                        {

                                                                            (activeIndex === 0 && sub.isSelected) && <Badge value="Post-Offer" ></Badge>
                                                                        }
                                                                        {(activeIndex === 1 && sub.isSelected) && <Badge value="Pre-Offer" ></Badge>
                                                                        }
                                                                    </div>
                                                                </div>)}
                                                            </div>

                                                        </div>
                                                    )
                                                })}

                                            </div>
                                        </Panel>
                                    ))}
                                </div>
                                <button
                                    type="button"
                                    className="btn btn-dark rounded-1"
                                    onClick={(e) => handelSubmit(e)}
                                >
                                    Submit
                                </button>
                            </TabPanel>
                        ))}
                    </TabView>
                </div>
            </div>
        </>
    );
}
export default PIConfigForm;