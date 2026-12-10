import type { InternalAxiosRequestConfig } from "axios";
export type RefreshResponse = {
    token: {
        accessToken: string;
        accessTokenExpiresAtUtc: string;
    };
};
export type RetryableRequestConfig = InternalAxiosRequestConfig &{
    _retry?:boolean;
}