import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SnackBar } from '../components';

@Injectable({ providedIn: 'root' })
export class SnackBarService {
  constructor(private _snackBar: MatSnackBar) {}

  duration = 4000;

  openSnackBar(message: string, panelClass: 'success' | 'error' | string) {
    this._snackBar.openFromComponent(SnackBar, {
      data: { message, type: panelClass },
      duration: this.duration,
      verticalPosition: 'top',
      horizontalPosition: 'center',
      panelClass: [panelClass],
    });
  }
}
