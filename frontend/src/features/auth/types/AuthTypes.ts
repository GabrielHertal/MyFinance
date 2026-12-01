export interface RegisterRequest{
    Nome:string
    Email:string
    Password:string
}

export interface RegisterResponse{
    UserId:string
    Token:string
}

export interface LoginRequest {
    email: string
    password: string
}

export interface LoginResponse {
    sucess: boolean
    status_code: number
    accessToken: string
    refreshToken: string
    expiresIn: number
    userId: string
}

export interface RefreshTokenRequest{
    userId: string
    refreshToken: string
}