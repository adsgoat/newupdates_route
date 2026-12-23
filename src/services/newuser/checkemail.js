import axios from "axios";

export default async function CheckUser(token, body) {
    const apiCall = await axios.patch(
        `https://app.vyaktimetrics.com/userrole/users`,
        body,
        {
            headers: {
                Authorization: token,
            },
        }
    );

    return apiCall.data;
}