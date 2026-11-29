export const errMsg = (e) => e?.response?.data?.message || e?.message || "Something went wrong";
