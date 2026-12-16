import { Component } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ApiResponse } from '../../../core';
import { DownloadUtil } from '../../utils/file-download.util';
import { PagedResult } from '../../models/api/pagination.api.model';

@Component({
  selector: 'app-base-table-component',
  template: '',
})
export class BaseTableComponent<T> {
  public start: number = 0;
  public end: number = 0;
  public total: number = 0;
  public element!: number;
  public currentPage!: number;
  public page = 0;
  public pageSize = 10;
  public emptyData!: boolean;
  public loadingData!: boolean;
  public data: Array<T> = [];
  public pagedResult!: PagedResult<any>;
  public loadDataCallBack!: (
    page: number,
    pageSize: number,
  ) => Observable<ApiResponse<PagedResult<T>>>;

  public loadFileDownload!: (fileType: string) => Observable<BlobPart>;
  public paginator: any;
  public fileType!: string;
  public fileTitle!: string;
  public loadDataFromSearchCallBack: any;

  constructor() {
    this.paginator = {
      itemsPerPage: this.pageSize,
      currentPage: 0,
      totalItems: 0,
    };
  }

  private loadDataCallbackHandler(response: ApiResponse<PagedResult<T>>) {
    this.loadingData = false;

    if (response.data && Array.isArray(response.data.content)) {
      this.pagedResult = response.data;
      this.data = response.data.content;

      this.loadingData = false;

      this.total = this.pagedResult.totalElements;
      this.element = this.pagedResult.totalPages;
      this.currentPage = this.pagedResult.number;

      this.start = this.page * this.pageSize + 1;
      this.end = this.page * this.pageSize + this.data.length;

      this.paginator.currentPage = this.pagedResult.number + 1;
      this.paginator.totalItems = this.pagedResult.totalElements;
      this.paginator.totalPages = this.pagedResult.totalPages;
    } else {
      this.start = 0;
      this.end = 0;
      this.emptyData = true;
    }
  }

  public loadData() {
    this.emptyData = false;
    this.loadingData = true;

    this.loadDataCallBack(this.page, this.pageSize).subscribe({
      next: (response: ApiResponse<PagedResult<T>>) => {
        this.loadDataCallbackHandler(response);
      },
      error: (err: ApiResponse<any>) => {
        this.loadingData = false;
        this.emptyData = true;
        return of([]);
      },
    });
  }

  public downloadFile() {
    this.loadingData = true;
    this.loadFileDownload(this.fileType).subscribe({
      next: (response: any) => {
        this.loadingData = false;
        DownloadUtil.fileDownload(this.fileTitle, this.fileType, response);
      },
      error: (error: any) => {
        this.loadingData = false;
        console.log(error);
      },
    });
  }

  public pageChanged(pageInfo: number) {
    // pageInfo comes 1-based from ngx-pagination; convert to 0-based for the API.
    const requestedPage = pageInfo - 1;
    if (requestedPage === this.page) {
      return;
    }

    this.page = requestedPage;
    this.paginator.currentPage = pageInfo;

    this.loadData();
  }
}
