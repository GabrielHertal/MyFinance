import type { InternalAxiosRequestConfig } from "axios";
export type RefreshResponse = {
    token: {
        accessToken: string;
        accessTokenExpiresAtUtc: string;
        RefreshToken:string;
        RefreshTokenExpiresAtUtc:string;
    };
};
export type RetryableRequestConfig = InternalAxiosRequestConfig &{
    _retry?:boolean;
}

export interface RefreshTokenRequest{
    userId: string
    RefreshToken:string
}