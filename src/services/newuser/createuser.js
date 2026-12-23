import axios from "axios";

export default async function CreateUser(token, body) {
    const apiCall = await axios.post(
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