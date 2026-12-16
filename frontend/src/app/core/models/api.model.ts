import { HttpHeaders, HttpContext, HttpParams } from '@angular/common/http';

export interface HttpOptions {
  headers?: HttpHeaders | { [header: string]: string | string[] };
  context?: HttpContext;
  observe?: any;
  params?:
    | HttpParams
    | { [param: string]: string | number | boolean | ReadonlyArray<string | number | boolean> };
  reportProgress?: boolean;
  responseType?: any;
  withCredentials?: boolean;
}

export interface ApiResponse<T> {
  data?: T;
  message?: string;
  status: number;
  error: any;
  statusText: string;
}
