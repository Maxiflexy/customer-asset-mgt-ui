import { Component, inject, signal } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { BackButton, CustomButton, CustomInput, ChipGroup } from '../../../shared';
import {
  INVESTING_EXPERIENCE_OPTIONS,
  INVESTMENT_KNOWLEDGE_OPTIONS,
  INVESTMENT_OBJECTIVE_OPTIONS,
  INVESTMENT_TIMEFRAME_OPTIONS,
} from '../shared/models/portfolio.model';
import { PORTFOLIO_ROUTES } from '../../../core';
import { form, required, submit, SchemaPathTree, PathKind } from '@angular/forms/signals';
import { MatError } from '@angular/material/input';
import { InvestmentExperienceDto } from '../../kyc/shared/models/kyc.api.model';
import { KycStore } from '../../kyc/shared/store/kyc.store';

@Component({
  selector: 'app-investment-experience',
  imports: [CustomInput, CustomButton, BackButton, ChipGroup, MatError],
  templateUrl: './investment-experience.html',
  styleUrl: './investment-experience.scss',
})
export class InvestmentExperience {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly kycStore = inject(KycStore);

  readonly investmentObjectiveOptions = INVESTMENT_OBJECTIVE_OPTIONS;
  readonly knowledgeOptions = INVESTMENT_KNOWLEDGE_OPTIONS;
  readonly durationOptions = INVESTING_EXPERIENCE_OPTIONS;
  readonly tenureOptions = INVESTMENT_TIMEFRAME_OPTIONS;

  readonly investmentExperienceForm = form(
    signal<InvestmentExperienceDto>({
      investmentObjective: '' as any,
      investmentKnowledge: '' as any,
      investingExperience: '' as any,
      investmentTimeFrame: '' as any,
    }),
    this.defineSchema,
  );

  defineSchema(schemaPath: SchemaPathTree<InvestmentExperienceDto, PathKind.Root>) {
    required(schemaPath.investmentObjective, { message: 'Investment objective is required' });
    required(schemaPath.investmentKnowledge, { message: 'Investment knowledge is required' });
    required(schemaPath.investingExperience, { message: 'Investing experience is required' });
    required(schemaPath.investmentTimeFrame, { message: 'Investment time frame is required' });
  }

  async onSubmit() {
    await submit(this.investmentExperienceForm, async (f) => {
      try {
        const payload: InvestmentExperienceDto = f().value();
        await this.kycStore.updateInvestmentExperience(payload);
        this.router.navigate([`../${PORTFOLIO_ROUTES.OVERVIEW}`], { relativeTo: this.route });
      } catch (error) {
        console.error('Failed to submit investment experience:', error);
      }
    });
  }
}
