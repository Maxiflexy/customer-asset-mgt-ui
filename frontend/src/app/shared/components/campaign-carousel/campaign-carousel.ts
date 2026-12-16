import { ChangeDetectionStrategy, Component, ElementRef, ViewChild, computed, effect, input, signal } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { Campaign } from '../../models';

@Component({
  selector: 'app-campaign-carousel',
  imports: [MatIcon],
  templateUrl: './campaign-carousel.html',
  styleUrl: './campaign-carousel.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampaignCarousel {
  readonly campaigns = input<Campaign[]>([]);
  readonly loading = input(false);

  readonly activeIndex = signal(0);
  readonly slideCount = computed(() => this.campaigns().length);

  @ViewChild('track', { static: false }) private track?: ElementRef<HTMLElement>;

  readonly paused = signal(false);

  constructor() {
    effect((onCleanup) => {
      const shouldAutoplay = this.slideCount() > 1 && !this.paused() && !this.loading();

      let timerId: ReturnType<typeof setInterval> | null = null;
      if (shouldAutoplay) {
        timerId = setInterval(() => this.next(), 6000);
      }

      onCleanup(() => {
        if (timerId !== null) {
          clearInterval(timerId);
          timerId = null;
        }
      });
    });
  }

  onScroll(): void {
    const trackElement = this.track?.nativeElement;
    if (!trackElement) {
      return;
    }

    const slideWidth = trackElement.clientWidth;
    if (slideWidth <= 0) {
      return;
    }

    const nextIndex = Math.round(trackElement.scrollLeft / slideWidth);
    const maxIndex = Math.max(this.slideCount() - 1, 0);
    this.activeIndex.set(Math.min(Math.max(nextIndex, 0), maxIndex));
  }

  prev(): void {
    const count = this.slideCount();
    if (count < 2) {
      return;
    }

    this.goTo((this.activeIndex() - 1 + count) % count);
  }

  next(): void {
    const count = this.slideCount();
    if (count < 2) {
      return;
    }

    this.goTo((this.activeIndex() + 1) % count);
  }

  goTo(index: number): void {
    const count = this.slideCount();
    if (count < 2) {
      return;
    }

    const targetIndex = ((index % count) + count) % count;
    const trackElement = this.track?.nativeElement;
    if (!trackElement) {
      return;
    }

    const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';

    trackElement.scrollTo({ left: targetIndex * trackElement.clientWidth, behavior });
    this.activeIndex.set(targetIndex);
  }
}
