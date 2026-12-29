import axios from "axios";

export default async function UsersLogList(token) {
    // console.log(token);
    const apiCall = await axios.get("https://app.vyaktimetrics.com/userhistory/userlogs/list/v2", {
        headers:{
            Authorization: token
        }
    });
    const res = apiCall.data;
    return res;
}