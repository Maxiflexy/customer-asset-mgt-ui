import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CustomButton, IconService, IIcon, PagedRequest, TabService } from '../../../shared';
import { ExploreInvestmentTab } from './explore-investment-tab/explore-investment-tab';
import { PortfolioTab } from './portfolio-tab/portfolio-tab';
import { PORTFOLIO_ROUTES } from '../../../core';
import { ActivatedRoute, Router } from '@angular/router';
import { PortfolioStore } from '../shared/store/portfolio.store';
import { IPortfolioTab } from '../shared/models/portfolio.model';

@Component({
  selector: 'app-portfolio-overview',
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatTooltipModule,
    CustomButton,
    PortfolioTab,
    ExploreInvestmentTab,
  ],
  templateUrl: './portfolio-overview.html',
  styleUrl: './portfolio-overview.scss',
})
export class PortfolioOverview implements OnInit, OnDestroy {
  private readonly iconService = inject(IconService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly tabService = inject<TabService<IPortfolioTab | null>>(TabService);
  readonly store = inject(PortfolioStore);

  readonly tabGroupId = 'PORTFOLIO';
  investmentRequest = new PagedRequest();

  readonly icons: IIcon[] = [
    {
      name: 'calculator',
      path: 'assets/icons/calculator.svg',
    },
    {
      name: 'document-download',
      path: 'assets/icons/document-download.svg',
    },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  async ngOnInit() {
    this.setDefaultActiveTab();
  }

  setDefaultActiveTab() {
    this.tabService.setTab(this.tabGroupId, 'portfolio');
  }

  goToInvestmentCalculator() {
    this.router.navigate([`../${PORTFOLIO_ROUTES.INVESTMENT_CALCULATOR}`], {
      relativeTo: this.route,
    });
  }

  ngOnDestroy(): void {
    this.tabService.setTab(this.tabGroupId, null);
  }
}
