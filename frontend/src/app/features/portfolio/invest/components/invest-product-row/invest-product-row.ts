import { Component, EventEmitter, Input, Output } from '@angular/core';
import { InvestProduct, RISK_META } from '../../../shared/models/portfolio.model';
import { ReplacePipe } from '../../../../../shared/pipes/replace.pipe';
import { TitleCasePipe } from '@angular/common';

@Component({
  selector: 'app-invest-product-row',
  templateUrl: './invest-product-row.html',
  styleUrl: './invest-product-row.scss',
  imports: [ReplacePipe, TitleCasePipe],
})
export class InvestProductRow {
  @Input() product!: InvestProduct;

  @Output() rowSelected = new EventEmitter<InvestProduct>();

  get riskLabel(): string {
    return this.product.risk ? (RISK_META[this.product.risk]?.label ?? '') : '';
  }
}
