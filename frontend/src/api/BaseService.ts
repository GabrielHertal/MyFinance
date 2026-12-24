import api from "./Api";

export class BaseService {
  protected get<TResponse, TParams = unknown>(
    url: string,
    params?: TParams
  ) {
    return api.get<TResponse>(url, { params });
  }

  protected post<TResponse, TBody = unknown>(
    url: string,
    data: TBody
  ) {
    return api.post<TResponse>(url, data);
  }

  protected put<TResponse, TBody = unknown, TParams = unknown>(
    url: string,
    data?: TBody,
    params?: TParams
) {
    return api.put<TResponse>(url, data, { params });
}

  protected delete<TResponse, TParams = unknown>(
    url: string,
    params?: TParams
  ) {
    return api.delete<TResponse>(url, { params });
  }
}