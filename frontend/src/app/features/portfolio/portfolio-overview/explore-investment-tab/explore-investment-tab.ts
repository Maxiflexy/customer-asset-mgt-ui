import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import {
  CurrencyOption,
  CURRENCIES,
  CustomButton,
  SectionHeader,
  TabService,
  CurrencyType,
  PagedRequest,
} from '../../../../shared';
import { ProductCard } from '../../shared/components/product-card/product-card';
import { PORTFOLIO_ROUTES, ROUTE_PATHS } from '../../../../core';
import { ActivatedRoute, Router } from '@angular/router';
import { ExploreTab, ExploreProduct, CategoryCard } from '../../shared/models/portfolio.model';
import { PortfolioStore } from '../../shared/store/portfolio.store';
import {
  mapInvestmentsToInvestmentRow,
  mapProductCategories,
  mapProductsToExploreProducts,
} from '../../shared/models/portfolio.mapper';

@Component({
  selector: 'app-explore-investment-tab',
  imports: [CustomButton, SectionHeader, ProductCard],
  templateUrl: './explore-investment-tab.html',
  styleUrl: './explore-investment-tab.scss',
})
export class ExploreInvestmentTab implements OnInit, OnDestroy {
  readonly tabService = inject<TabService<ExploreTab>>(TabService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(PortfolioStore);

  readonly currencies = CURRENCIES;
  selectedCurrency: CurrencyOption = CURRENCIES[0];
  readonly selectedCurrencyCode = signal<CurrencyType>('NGN');

  readonly currencyTabGroupId = 'EXPLORE_CURRENCY';

  readonly suggestedProducts = computed(() => {
    const activeCurrency = this.selectedCurrencyCode();
    const products = this.store.products() || [];
    const filtered = products.filter(
      (p) => p.currency?.toUpperCase() === activeCurrency.toUpperCase(),
    );
    return mapProductsToExploreProducts(filtered);
  });
  investments = computed(() => {
    const investments = this.store.investments();
    if (!investments || investments.length === 0) {
      return [];
    }

    return mapInvestmentsToInvestmentRow(investments);
  });

  categories = computed(() => {
    const categories = this.store.productCategories();
    if (!categories || categories.length === 0) {
      return [];
    }

    return mapProductCategories(categories);
  });

  getSelectedCurrencyCode(): CurrencyType {
    return this.selectedCurrencyCode();
  }

  async ngOnInit(): Promise<void> {
    this.tabService.setTab(this.currencyTabGroupId, 'NGN');

    if (!this.store.products()) {
      await this.getProducts();
    }
    if (!this.store.productCategories()) {
      await this.getProductCategories();
    }
  }

  ngOnDestroy(): void {
    this.tabService.setTab(this.currencyTabGroupId, null);
  }

  async getProducts() {
    try {
      await this.store.getProducts();
    } catch (error) {
      console.error('Failed to fetch products', error);
    }
  }

  async getProductCategories() {
    try {
      const pagedRequest = new PagedRequest();
      pagedRequest.paginated = false;
      await this.store.getProductCategories(pagedRequest);
    } catch (error) {
      console.error('Failed to fetch product category', error);
    }
  }

  selectCurrency(code: string): void {
    this.selectedCurrency = this.currencies.find((c) => c.code === code) ?? this.currencies[0];
    this.selectedCurrencyCode.set(code as CurrencyType);
    this.tabService.setTab(this.currencyTabGroupId, code);
  }

  viewAllSuggested(): void {
    // Navigate to full product listing
    this.router.navigate([`../${PORTFOLIO_ROUTES.INVEST.ROOT}`], { relativeTo: this.route });
  }

  viewAllInvestments(): void {
    this.router.navigate([`../${PORTFOLIO_ROUTES.MY_INVESTMENTS}`], { relativeTo: this.route });
  }

  viewSingleInvestment(id: string): void {
    this.router.navigate([`../${PORTFOLIO_ROUTES.MY_INVESTMENTS}`, id], { relativeTo: this.route });
  }

  onProductSelected(product: ExploreProduct): void {
    this.router.navigate([
      `${ROUTE_PATHS.ROOT}/${ROUTE_PATHS.PORTFOLIO.INVEST.PRODUCT_DETAILS(product.id)}`,
    ]);

    // Navigate to product details
  }

  onCategorySelected(category: CategoryCard): void {
    // Navigate to category listing
  }
}
