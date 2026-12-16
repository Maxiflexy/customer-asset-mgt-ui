import { Component, inject, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SupportStore } from './store/support.store';

@Component({
  selector: 'app-support',
  imports: [RouterModule],
  templateUrl: './support.html',
  styleUrl: './support.scss',
})
export class Support implements OnInit {
  private readonly store = inject(SupportStore);

  async ngOnInit() {
    if (this.store.settingsLoaded()) return;

    try {
      await this.store.getSupportSettings();
    } catch (error) {
      console.error('Failed to fetch support settings', error);
    }
  }
}
