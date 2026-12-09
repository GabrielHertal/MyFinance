export interface RegisterRequest{
    Nome:string
    Email:string
    Password:string
}
export interface RegisterTokenResponse{
    sucess: boolean
    status_code: number
    accessToken: string
    refreshToken: string
    expiresIn: number
    userId: string 
}
export interface RegisterResponse{
    token : RegisterTokenResponse
}
export interface RegisterResponseError{
    code: number
    sumary: string
    message: string
}

export interface LoginRequest {
    Email: string
    Password: string
}

export interface LoginTokenResponse{
    sucess: boolean
    status_code: number
    accessToken: string
    refreshToken: string
    expiresIn: number
    userId: string 
}
export interface LoginResponse {
    token: LoginTokenResponse
    userId: string
}

export interface RefreshTokenRequest{
    userId: string
    refreshToken: string
}