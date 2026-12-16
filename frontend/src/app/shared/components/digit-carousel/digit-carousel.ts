import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  OnInit,
  SimpleChanges,
  inject,
  signal,
} from '@angular/core';

interface DigitCarouselColumn {
  kind: 'digit' | 'static';
  char?: string;
  indexFromRight: number;
  from: number;
  to: number;
  current: number;
}

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

const STRIP = [...DIGITS, ...DIGITS];
const SETTLE_BUFFER_MS = 400;
const COLUMN_STAGGER_MS = 40;

@Component({
  selector: 'app-digit-carousel',
  templateUrl: './digit-carousel.html',
  styleUrl: './digit-carousel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DigitCarousel implements OnInit, OnDestroy {
  @Input() value: number | string = 0;
  @Input() currencySymbol = '';
  @Input() decimals = 0;
  @Input() duration = 900;

  readonly strip = STRIP;
  readonly columns = signal<DigitCarouselColumn[]>([]);
  readonly settled = signal(true);
  readonly ariaLabel = signal('');

  private readonly host = inject(ElementRef<HTMLElement>);

  private rafId: number | null = null;
  private settleTimer: ReturnType<typeof setTimeout> | null = null;
  private settledOffsets: number[] = [];

  ngOnInit(): void {
    if (this.columns().length === 0) {
      this.animateTo(this.normalizeValue(this.value));
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['value']) {
      this.animateTo(this.normalizeValue(this.value));
    }
  }

  ngOnDestroy(): void {
    this.clearPendingPhases();
  }

  colDuration(col: DigitCarouselColumn): number {
    const distance = Math.abs(col.to - col.from);
    return Math.max(300, Math.round((distance / 10) * this.duration));
  }

  colDelay(col: DigitCarouselColumn): number {
    return col.indexFromRight * COLUMN_STAGGER_MS;
  }

  private normalizeValue(value: number | string): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  private formatValue(amount: number): string {
    const [intPart, decPart] = amount.toFixed(this.decimals).split('.');
    const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return decPart !== undefined ? `${grouped}.${decPart}` : grouped;
  }

  private get totalAnimationMs(): number {
    const columns = this.columns();
    return columns.reduce(
      (max, col) => Math.max(max, this.colDelay(col) + this.colDuration(col)),
      0,
    );
  }

  private animateTo(amount: number): void {
    this.clearPendingPhases();

    const formatted = this.formatValue(amount);
    const chars = formatted.split('');
    const nextColumns: DigitCarouselColumn[] = [];

    for (let i = 0; i < chars.length; i++) {
      const indexFromRight = chars.length - 1 - i;
      const char = chars[i];

      if (!/\d/.test(char)) {
        nextColumns.push({ kind: 'static', char, indexFromRight, from: 0, to: 0, current: 0 });
        continue;
      }

      const target = Number(char);
      const from = this.settledOffsets[indexFromRight] ?? 0;
      const fromDigit = from % 10;

      let distance = target - fromDigit;
      if (distance < 0) {
        distance += 10;
      }

      nextColumns.push({
        kind: 'digit',
        indexFromRight,
        from,
        to: from + distance,
        current: from,
      });
    }

    nextColumns.sort((a, b) => b.indexFromRight - a.indexFromRight);

    this.settled.set(true);
    this.columns.set(nextColumns);
    this.ariaLabel.set(`${this.currencySymbol}${formatted}`);

    this.host.nativeElement.offsetHeight;
    this.rafId = requestAnimationFrame(() => {
      this.rafId = null;
      this.settled.set(false);
      this.columns.set(
        this.columns().map((col) => (col.kind === 'digit' ? { ...col, current: col.to } : col)),
      );

      this.settleTimer = setTimeout(() => {
        this.settleTimer = null;
        const offsets: number[] = [];
        this.columns.set(
          this.columns().map((col) => {
            if (col.kind === 'digit') {
              const normalized = col.to % 10;
              offsets[col.indexFromRight] = normalized;
              return { ...col, current: normalized };
            }
            return col;
          }),
        );
        this.settledOffsets = offsets;
      }, this.totalAnimationMs + SETTLE_BUFFER_MS);
    });
  }

  private clearPendingPhases(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.settleTimer !== null) {
      clearTimeout(this.settleTimer);
      this.settleTimer = null;
    }
  }
}
