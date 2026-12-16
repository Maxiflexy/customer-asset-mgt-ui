import { HttpResponse } from '@angular/common/http';

export class DownloadUtil {
  static fileDownload(title: string, type: string, data: any) {
    let a = document.createElement('a');
    let file, fileURL;

    switch (type) {
      case 'pdf':
        file = new Blob([data], { type: 'application/pdf' });
        fileURL = URL.createObjectURL(file);
        a.href = fileURL;
        a.target = '_blank';
        a.download = `${
          title + new Date().toDateString() + ' ' + new Date().toLocaleTimeString()
        }.pdf`;
        document.body.appendChild(a);
        a.click();
        break;
      case 'csv':
        file = new Blob([data], { type: 'application/csv' });
        fileURL = URL.createObjectURL(file);
        a.href = fileURL;
        a.target = '_blank';
        a.download = `${
          title + new Date().toDateString() + ' ' + new Date().toLocaleTimeString()
        }.csv`;
        document.body.appendChild(a);
        a.click();
        break;
      case 'excel':
        file = new Blob([data], { type: 'application/xlsx' });
        fileURL = URL.createObjectURL(file);
        a.href = fileURL;
        a.target = '_blank';
        a.download = `${
          title + new Date().toDateString() + ' ' + new Date().toLocaleTimeString()
        }.xlsx`;
        document.body.appendChild(a);
        a.click();
        break;
      default:
        return;
    }
  }

  static extractFilename(response: HttpResponse<Blob>): string | null {
    const disposition = response.headers.get('content-disposition');
    if (!disposition) return null;
    const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
    return match ? match[1].replace(/['"]/g, '') : null;
  }
}
