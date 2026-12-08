import axios from "axios";

export default async function GetTopbarData(email, token) {
    const apiCall = await axios.get(
        `https://app.vyaktimetrics.com/open/topbardata/${encodeURIComponent(email)}`,
        {
            headers: {
                Authorization: token,
                accept: "application/json",
            },
        }
    );

    return apiCall.data;
}