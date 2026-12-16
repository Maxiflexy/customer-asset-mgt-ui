import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatAccordion, MatExpansionModule } from '@angular/material/expansion';
import { MatIcon } from '@angular/material/icon';
import { BackButton, CustomSearchInput, NoContent } from '../../shared';
import { FaqStore } from './store/faq.store';

@Component({
  selector: 'app-faq',
  imports: [BackButton, CustomSearchInput, NoContent, MatAccordion, MatExpansionModule, MatIcon],
  templateUrl: './faq.html',
  styleUrl: './faq.scss',
})
export class Faq implements OnInit {
  readonly store = inject(FaqStore);

  readonly searchQuery = signal('');

  readonly filteredFaqs = computed(() => {
    const faqs = this.store.faqs() ?? [];
    const query = this.searchQuery().trim().toLowerCase();

    if (!query) return faqs;

    return faqs.filter((faq) => faq.question.toLowerCase().includes(query));
  });

  onSearch(value: string) {
    this.searchQuery.set(value);
  }

  async ngOnInit() {
    await this.getFaqs();
  }

  async getFaqs() {
    if (this.store.faqs()?.length) return;

    try {
      await this.store.getFaqs();
    } catch (error) {
      console.error('Failed to fetch faqs', error);
    }
  }
}
