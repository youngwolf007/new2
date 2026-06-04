import axiosInstance from "../api/axiosInstance";

export const GetJobByVendor = async (status) => {
    const res = await axiosInstance.postRequest(
        `/Vendor/GetJobByVendor?status=` + status
    );

    if (res?.isSuccess) return res.result;
    else return null;
};

export const GetJobStatus = async () => {
    const res = await axiosInstance.postRequest(
        `/Vendor/GetJobStatus`
    );

    if (res?.isSuccess) return res.result;
    else return null;
};