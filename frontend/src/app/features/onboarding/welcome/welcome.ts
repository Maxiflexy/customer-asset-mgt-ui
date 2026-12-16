import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ONBOARDING_EXISTING_ROUTES, ONBOARDING_NEW_ROUTES } from '../../../core';
import { OptionCard } from '../../../shared';

@Component({
  selector: 'app-welcome',
  imports: [MatIconModule, OptionCard],
  templateUrl: './welcome.html',
  styleUrl: './welcome.scss',
})
export class Welcome {
  readonly newRoute = `../${ONBOARDING_NEW_ROUTES.ROOT}`;
  readonly existingRoute = `../${ONBOARDING_EXISTING_ROUTES.ROOT}`;
}
