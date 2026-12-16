import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomButton, SnackBarService } from '../../../../../shared';
import { KYC_PHASE_ONE_ROUTES } from '../../../../../core';
import { ConfigService } from '../../../../../config.service';
import { KycStore } from '../../../shared/store/kyc.store';

declare const Connect: any;
type VerificationState = 'idle' | 'running' | 'success' | 'error' | 'closed' | 'fetching_reference';

@Component({
  selector: 'app-face-verification-scan',
  imports: [CustomButton],
  templateUrl: './face-verification-scan.html',
  styleUrl: './face-verification-scan.scss',
})
export class FaceVerificationScan implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly snackbarService = inject(SnackBarService);
  private readonly configService = inject(ConfigService);
  private readonly store = inject(KycStore);

  state = signal<VerificationState>('idle');
  buttonLabel = computed(() => {
    switch (this.state()) {
      case 'success':
        return 'Proceed';
      case 'error':
        return 'Retry';
      default:
        return 'Verify my identify';
    }
  });

  buttonLoadingLabel = computed(() => {
    switch (this.state()) {
      case 'running':
        return 'Verifying…';
      case 'fetching_reference':
        return 'Please wait...';
      default:
        return '';
    }
  });

  config: any = {
    app_id: this.configService.appId,
    p_key: this.configService.pKey,
    type: 'workflow',
    config: {
      widget_id: this.configService.widgetId,
    },
  };

  async ngOnInit(): Promise<void> {
    try {
      if (!this.store.kycId()) {
        this.state.set('fetching_reference');
        await this.store.getKycProfile();
        this.state.set('idle');
      }

      this.config.reference_id = this.store.kycId();
    } catch (error) {
      console.error('Error retrieving reference from store:', error);
      this.state.set('idle');
    }
  }

  startVerification() {
    if (this.state() === 'running') return;

    if (this.state() === 'success') {
      this.router.navigate([`../../${KYC_PHASE_ONE_ROUTES.PERSONAL_INFORMATION}`], {
        relativeTo: this.route,
      });
      return;
    }

    const { appId, pKey, widgetId, dojahWidgetScriptUrl } = this.configService;
    if (!appId || !pKey || !widgetId || !dojahWidgetScriptUrl) {
      this.state.set('error');
      this.snackbarService.openSnackBar('Verification is not configured. Please contact support.', 'error');
      return;
    }

    this.state.set('running');

    // Callback just in case the script isn't loaded and
    // the component attempts to instantiate Connect before script loading completes.
    if (typeof Connect === 'undefined') {
      const script = document.createElement('script');
      script.src = dojahWidgetScriptUrl;
      script.async = true;
      script.onload = () => this.openWidget();
      script.onerror = () => {
        this.state.set('error');
        this.snackbarService.openSnackBar('Failed to load verification widget.', 'error');
      };
      document.body.appendChild(script);
    } else {
      this.openWidget();
    }
  }

  private openWidget() {
    const options = {
      ...this.config,
      onSuccess: (response: any) => {
        this.state.set('success');
        this.snackbarService.openSnackBar(response.message, 'success');
      },
      onError: (err: any) => {
        this.state.set('error');
        this.snackbarService.openSnackBar(err.message, 'error');
      },
      onClose: () => {
        if (this.state() === 'running') this.state.set('closed');
      },
    };

    const connect = new Connect(options);
    connect.setup();
    connect.open();
  }
}
