import api from "./api";

export class BaseService {
  protected get<T>(url: string) {
    return api.get<T>(url);
  }

  protected post<TResponse, TBody = unknown>(
    url: string,
    data: TBody
  ) {
    return api.post<TResponse>(url, data);
  }

  protected put<TResponse, TBody = unknown>(
    url: string,
    data: TBody
  ) {
    return api.put<TResponse>(url, data);
  }

  protected delete<T>(url: string) {
    return api.delete<T>(url);
  }
}