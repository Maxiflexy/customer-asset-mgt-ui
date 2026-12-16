import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { RiskLevel, RISK_META } from '../../models/portfolio.model';
import { LowerCasePipe, TitleCasePipe } from '@angular/common';
import { ReplacePipe } from '../../../../../shared/pipes/replace.pipe';

@Component({
  selector: 'app-product-card',
  imports: [MatIconModule, MatRadioModule, TitleCasePipe, ReplacePipe, LowerCasePipe],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
})
export class ProductCard {
  @Input() title = '';
  @Input() img = '';
  @Input() badge: string | undefined = undefined;
  @Input() risk: RiskLevel | null = null;
  @Input() selected = false;
  @Input() canSelect = false;

  @Output() cardSelected = new EventEmitter<void>();

  get riskLabel(): string {
    return this.risk ? RISK_META[this.risk].label : '';
  }
}
