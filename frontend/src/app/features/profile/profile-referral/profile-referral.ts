import { Component, inject, OnInit } from '@angular/core';
import {
  BackButton,
  CustomCopyButton,
  NoContent,
  SectionHeader,
  SmSpinner,
} from '../../../shared';
import { ProfileStore } from '../shared/store/profile.store';
import { MatIcon } from '@angular/material/icon';
import { AvatarComponent } from 'ngx-avatars';
@Component({
  selector: 'app-profile-referral',
  imports: [BackButton, MatIcon, AvatarComponent, NoContent, CustomCopyButton, SmSpinner, SectionHeader],
  templateUrl: './profile-referral.html',
  styleUrl: './profile-referral.scss',
})
export class ProfileReferral implements OnInit {
  readonly store = inject(ProfileStore);

  ngOnInit() {
    this.store.getReferrals();
  }

  get referralCode() {
    return this.store.referrals()?.referralCode ?? '';
  }

  get totalReferred() {
    return this.store.referrals()?.totalReferred ?? 0;
  }

  get referredCustomers() {
    return this.store.referrals()?.referredCustomers?.content ?? [];
  }

  get referralLink() {
    if (!this.referralCode) return '';
    return `${window.location.origin}/ref/${this.referralCode}`;
  }
}
