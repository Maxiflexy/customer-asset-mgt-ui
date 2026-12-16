import {
  Component,
  inject,
  signal,
  computed,
  OnInit,
  OnDestroy,
  ChangeDetectorRef,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  CURRENCIES,
  CurrencyOption,
  CustomButton,
  TabService,
  BackButton,
  PagedRequest,
  NoContent,
} from '../../../../shared';
import { ProductCard } from '../../shared/components/product-card/product-card';
import { ApiResponse, PORTFOLIO_ROUTES } from '../../../../core';
import { InvestProduct } from '../../shared/models/portfolio.model';
import { InvestProductRow } from '../components/invest-product-row/invest-product-row';
import { PortfolioStore } from '../../shared/store/portfolio.store';
import {
  mapProductCategories,
  mapProductsToInvestProducts,
} from '../../shared/models/portfolio.mapper';
import { BaseTableComponent } from '../../../../shared/components/base-table/base-table-component';
import { GetProductResponse } from '../../shared/models/portfolio.api.model';
import { PortfolioService } from '../../shared/service/portfolio.service';
import { finalize, tap } from 'rxjs';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination';
import { NgxPaginationModule } from 'ngx-pagination';

@Component({
  selector: 'app-invest-home',
  imports: [
    CustomButton,
    ProductCard,
    InvestProductRow,
    BackButton,
    PaginationComponent,
    NoContent,
    NgxPaginationModule,
  ],
  templateUrl: './invest-home.html',
  styleUrl: './invest-home.scss',
})
export class InvestHome
  extends BaseTableComponent<GetProductResponse>
  implements OnInit, OnDestroy
{
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly portfolioService = inject(PortfolioService);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly tabService = inject<TabService<string | null>>(TabService);
  readonly store = inject(PortfolioStore);

  readonly currencies = CURRENCIES;
  selectedCurrency: CurrencyOption = CURRENCIES[0];

  readonly currencyTabGroupId = 'INVEST_CURRENCY';
  readonly selectedCategoryId = signal<string>('all');

  loadingCategories = signal(true);

  readonly products = signal<InvestProduct[]>([]);

  categories = computed(() => {
    const categories = this.store.productCategories() || [];

    const mapped = mapProductCategories(categories);

    if (!!mapped.length) {
      mapped.unshift({
        id: 'all',
        title: 'All Investment',
        risk: null,
        img: 'assets/images/products/all-investment.png',
        categoryClass: '',
      });
    }
    return mapped;
  });

  productRequest = new PagedRequest();

  async ngOnInit() {
    this.tabService.setTab(this.currencyTabGroupId, 'NGN');
    this.getProducts();
    await this.getProductCategories();
  }

  async getProductCategories() {
    try {
      this.loadingCategories.set(true);
      const pagedRequest = new PagedRequest();
      pagedRequest.paginated = false;
      await this.store.getProductCategories(pagedRequest);
      this.loadingCategories.set(false);
    } catch (error) {
      console.error('Failed to get product categories', error);
    }
  }

  getProducts(filter?: Record<string, string>) {
    this.loadDataCallBack = (pageNumber: number, pageSize: number) => {
      this.productRequest.pageNumber = pageNumber;
      this.productRequest.pageSize = pageSize;
      return this.portfolioService.getProducts({ ...this.productRequest, ...filter }).pipe(
        finalize(() => this.cdr.markForCheck()),
        tap((res: any) => {
          const response = res as ApiResponse<{ content: GetProductResponse[] }>;
          const products = response.data?.content;
          const mapped = mapProductsToInvestProducts(products);
          this.products.set(mapped);
        }),
      ) as any;
    };
    this.loadData();
  }

  ngOnDestroy(): void {
    this.tabService.setTab(this.currencyTabGroupId, null);
  }

  selectCurrency(code: string): void {
    this.selectedCurrency = this.currencies.find((c) => c.code === code) ?? this.currencies[0];
    this.tabService.setTab(this.currencyTabGroupId, code);
  }

  selectCategory(id: string, categoryClass: string): void {
    this.selectedCategoryId.set(id);

    const filter: any = {};
    if (categoryClass !== '') filter.categoryClass = categoryClass;
    this.getProducts(filter);
  }

  onProductSelected(product: InvestProduct): void {
    this.router.navigate([`../${PORTFOLIO_ROUTES.INVEST.PRODUCT_DETAILS(product.id)}`], {
      relativeTo: this.route,
    });
  }
}
