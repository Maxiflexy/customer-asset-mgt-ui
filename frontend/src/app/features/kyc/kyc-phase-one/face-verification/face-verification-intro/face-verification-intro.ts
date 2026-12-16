import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { KYC_PHASE_ONE_ROUTES } from '../../../../../core';
import { CustomButton } from '../../../../../shared';

@Component({
  selector: 'app-face-verification-intro',
  imports: [CustomButton],
  templateUrl: './face-verification-intro.html',
  styleUrl: './face-verification-intro.scss',
})
export class FaceVerificationIntro {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  goToFaceScan() {
    this.router.navigate([`../${KYC_PHASE_ONE_ROUTES.FACE_VERIFICATION.SCAN}`], {
      relativeTo: this.route,
    });
  }
}
