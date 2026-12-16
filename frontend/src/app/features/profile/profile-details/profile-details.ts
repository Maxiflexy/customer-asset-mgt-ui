import { Component, inject } from '@angular/core';
import { BackButton } from '../../../shared';
import { DetailItem } from '../shared/models/profile.models';
import { ActivatedRoute, Router } from '@angular/router';
import { PROFILE_ROUTES } from '../../../core';
import { ProfileStore } from '../shared/store/profile.store';
import { AvatarComponent } from 'ngx-avatars';
import moment from 'moment';

@Component({
  selector: 'app-profile-details',
  imports: [BackButton, AvatarComponent],
  templateUrl: './profile-details.html',
  styleUrl: './profile-details.scss',
})
export class ProfileDetails {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(ProfileStore);

  get bio(): DetailItem[] {
    const user = this.store.user();
    const formattedDob = user?.dateOfBirth
      ? moment(user.dateOfBirth).isValid()
        ? moment(user.dateOfBirth).format('DD/MM/YYYY')
        : user.dateOfBirth
      : '-';

    return [
      { label: 'First name', value: user?.firstName || '-' },
      { label: 'Last name', value: user?.lastName || '-' },
      { label: 'Date of birth', value: formattedDob },
    ];
  }

  get contact(): DetailItem[] {
    const user = this.store.user();
    return [
      { label: 'Email address', value: user?.email || '-' },
      { label: 'Phone number', value: user?.phoneNumber || '-' },
      { label: 'Address', value: user?.residentialAddress || '-' },
      { label: 'Next of kin', value: user?.nextOfKinName || '-' },
    ];
  }

  get userFullname() {
    const user = this.store.user();
    if (!user) return '-';
    const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
    return fullName || '-';
  }

  goToPhotoUpload() {
    this.router.navigate([`../${PROFILE_ROUTES.UPLOAD_PHOTO}`], { relativeTo: this.route });
  }
}
