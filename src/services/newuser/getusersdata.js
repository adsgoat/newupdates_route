import axios from "axios";

export default async function GetUsersData(token) {
    const apiCall = await axios.get(
        "https://app.vyaktimetrics.com/userrole/users",
        {
            headers: {
                Authorization: token,
            },
        }
    );

    return apiCall.data;
}