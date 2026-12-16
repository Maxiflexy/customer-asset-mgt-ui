import { inject, Injectable } from '@angular/core';
import { ConfigService } from '../../config.service';
import { ApiService } from '../../core';

@Injectable({
  providedIn: 'root',
})
export class FileService {
  private readonly configService = inject(ConfigService);
  private readonly serviceUrl = `${this.configService.ROOT_SERVICE_BASE_URL}/api/v1/customer`;
  private readonly apiService = inject(ApiService);

  uploadFile = (file: FormData, requestParams: any) => {
    const url = `${this.serviceUrl}/files`;
    return this.apiService.postFormDataAuth(url, file, { params: requestParams });
  };
}
