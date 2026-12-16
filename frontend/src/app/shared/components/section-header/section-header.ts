import { Component, EventEmitter, Input, Output, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-section-header',
  imports: [MatIcon],
  templateUrl: './section-header.html',
  styleUrl: './section-header.scss',
})
export class SectionHeader {
  @Input({ required: true }) title = '';
  @Input() seeAllText = '';
  @Output() clickSeeAll = new EventEmitter<void>();

  onClickSeeAll() {
    this.clickSeeAll.emit();
  }
}
