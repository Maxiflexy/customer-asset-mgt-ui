import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  Output,
  SimpleChanges,
  signal,
} from '@angular/core';
import { NgxOtpInputComponent } from 'ngx-otp-input';

@Component({
  selector: 'app-custom-otp',
  imports: [NgxOtpInputComponent],
  templateUrl: './custom-otp.html',
  styleUrl: './custom-otp.scss',
})
export class CustomOtp implements OnInit, OnChanges, OnDestroy {
  @Input() mask = false;
  @Input() length = 6;
  @Input() showResendTimer = false;
  @Input() timerDuration = 30;
  @Input() autofocus = false;
  @Input() resending = false;
  @Output() otpChange = new EventEmitter<string>();
  @Output() resend = new EventEmitter<void>();

  countdown = signal<number>(30);
  private timerInterval: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    if (this.showResendTimer) {
      this.startCountdown();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['showResendTimer']) {
      if (this.showResendTimer) {
        this.startCountdown();
      } else {
        this.stopCountdown();
      }
    }
  }

  startCountdown(): void {
    this.stopCountdown();
    this.countdown.set(this.timerDuration);
    this.timerInterval = setInterval(() => {
      this.countdown.update((prev) => {
        if (prev <= 1) {
          this.stopCountdown();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }

  stopCountdown(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  onOtpChange($event: { value: string; isComplete: boolean }) {
    this.otpChange.emit($event.value);
  }

  onResend() {
    if (this.countdown() === 0) {
      this.resend.emit();
      // call the startCountdown() from the parent
    }
  }

  ngOnDestroy(): void {
    this.stopCountdown();
  }
}
