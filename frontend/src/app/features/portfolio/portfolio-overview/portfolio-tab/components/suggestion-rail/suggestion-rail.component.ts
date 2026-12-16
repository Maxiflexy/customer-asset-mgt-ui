import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { IconService, SectionHeader } from '../../../../../../shared';
import { SuggestionCard, RISK_META, RiskLevel } from '../../../../shared/models/portfolio.model';

@Component({
  selector: 'app-suggestion-rail',
  standalone: true,
  imports: [CommonModule, MatIconModule, SectionHeader],
  templateUrl: './suggestion-rail.component.html',
  styleUrls: ['./suggestion-rail.component.scss'],
})
export class SuggestionRailComponent {
  private readonly iconService = inject(IconService);

  @Input() suggestions: SuggestionCard[] = [];

  @Output() cardSelected = new EventEmitter<SuggestionCard>();
  @Output() seeAll = new EventEmitter<void>();

  readonly riskMeta = RISK_META;

  private readonly icons = [
    {
      name: 'verified',
      path: 'assets/icons/verified.svg',
    },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  riskLabel(risk: RiskLevel | null): string {
    return risk ? this.riskMeta[risk].label : '';
  }

  riskIcon(risk: RiskLevel | null): string {
    return risk ? this.riskMeta[risk].icon : '';
  }
}
