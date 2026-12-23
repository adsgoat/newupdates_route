import axios from "axios";

export default async function DeleteUser(token, email) {
    const apiCall = await axios.delete(
        `https://app.vyaktimetrics.com/userrole/users?email=${email}`,
        {
            headers: {
                Authorization: token,
            },
        }
    );

    return apiCall.data;
}