import { Observable } from 'rxjs';

export interface IAlertModal {
  title: string;
  subtitle: string;
  img: string;
  solidBtnText: string;
  solidBtnClass?: string;
  outlineBtnText?: string;
  outlineBtnClick?: () => void;
  solidBtnClick?: () => void;
}

export interface DownloadStatementDates {
  startDate: string;
  endDate: string;
}

export interface IDownloadStatementModalData {
  title?: string;
  startDate?: string;
  endDate?: string;
  onDownload?: (dates: DownloadStatementDates) => Promise<any> | Observable<any> | void;
}
