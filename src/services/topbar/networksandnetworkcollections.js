import axios from "axios";

export default async function GetNetworksAndNetworkCollections(token) {
    const apiCall = await axios.get(
        `https://app.vyaktimetrics.com/open/networks/networkcollections`,
        {
            headers: {
                Authorization: token,
                accept: "application/json",
            },
        }
    );

    return apiCall.data;
}