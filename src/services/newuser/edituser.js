import axios from "axios";

export default async function EditUser(token, body) {
    const apiCall = await axios.put(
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