import axios from "axios";

export default async function GetAllTabsData(token) {
    const apiCall = await axios.get(
        "https://app.vyaktimetrics.com/userrole/alltabs",
        {
            headers: {
                Authorization: token,
            },
        }
    );

    return apiCall.data;
}