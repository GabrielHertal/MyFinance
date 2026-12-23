import axios from "axios";

const TokenApi = axios.create({
    baseURL: import.meta.env.URL_API,
    withCredentials: true,
});

export default TokenApi;