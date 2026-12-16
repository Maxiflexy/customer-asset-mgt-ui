import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { NgxPaginationModule } from 'ngx-pagination';

@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.html',
  styleUrls: ['./pagination.scss'],
  imports: [NgxPaginationModule],
})
export class PaginationComponent implements OnInit {
  @Input() element: number = 0;

  @Input() start: number = 0;
  @Input() end: number = 0;
  @Input() id!: string;
  @Input() total: number = 0;
  @Output() changePage = new EventEmitter();
  constructor() {}

  ngOnInit(): void {}

  paged(event: any) {
    this.changePage.emit(event);
  }
}
