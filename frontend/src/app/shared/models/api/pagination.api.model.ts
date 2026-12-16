export interface PaginationDto {
  pageNumber: number;
  pageSize: number;
  paginated: boolean;
}

export class PagedRequest implements PaginationDto {
  pageNumber: number;
  pageSize: number;
  paginated: boolean;

  constructor(paginated: boolean = true, pageNumber: number = 0, pageSize: number = 10) {
    this.pageNumber = pageNumber;
    this.pageSize = pageSize;
    this.paginated = paginated;
  }
}

export class PagedResult<T> {
  public totalElements: number;

  public totalPages: number;

  public number: number;

  public content: Array<T>;

  public empty: boolean;

  public isFirstPage: boolean;

  public isLastPage: boolean;

  constructor(obj?: any) {
    this.content = [];
    this.number = (obj && obj.number) || 0;
    this.totalPages = (obj && obj.totalPages) || 0;
    this.totalElements = (obj && obj.totalElements) || 0;
    this.empty = (obj && obj.empty) || false;
    this.isFirstPage = (obj && obj.first) ?? true;
    this.isLastPage = (obj && obj.last) ?? true;
  }
}
