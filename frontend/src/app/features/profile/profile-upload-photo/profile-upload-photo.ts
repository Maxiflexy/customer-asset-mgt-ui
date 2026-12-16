import { Component, computed, ElementRef, inject, OnInit, signal, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BackButton, CustomButton, IconService, IIcon, SnackBarService } from '../../../shared';
import { PROFILE_ROUTES } from '../../../core';
import { FileUploadProgressService } from '../../../shared/services/file-upload-progress.service';
import { AvatarSelection } from '../shared/models/profile.models';
import { ProfileStore } from '../shared/store/profile.store';
import { AvatarOption } from './components/avatar-option/avatar-option';
import { IconActionTile } from './components/icon-action-tile/icon-action-tile';
import { PhotoPreview } from './components/photo-preview/photo-preview';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

@Component({
  selector: 'app-profile-upload-photo',
  imports: [BackButton, PhotoPreview, AvatarOption, IconActionTile, CustomButton],
  templateUrl: './profile-upload-photo.html',
  styleUrl: './profile-upload-photo.scss',
})
export class ProfileUploadPhoto implements OnInit {
  private readonly iconService = inject(IconService);
  private readonly snackbarService = inject(SnackBarService);
  private readonly fileUploadService = inject(FileUploadProgressService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(ProfileStore);

  @ViewChild('galleryInput') private galleryInput!: ElementRef<HTMLInputElement>;
  @ViewChild('cameraInput') private cameraInput!: ElementRef<HTMLInputElement>;

  readonly selectedFile = signal<File | null>(null);
  readonly previewUrl = signal<string | null>(null);
  readonly selectedId = signal<'user-photo' | null>('user-photo');

  readonly previewSelection = computed<AvatarSelection>(() => {
    const url = this.previewUrl();
    return url ? { type: 'photo', url } : { type: 'none' };
  });

  readonly hasProfilePicture = computed(
    () => this.store.profilePicture()?.hasProfilePicture === true,
  );

  readonly isSamePicture = computed(() => {
    const file = this.selectedFile();
    const preview = this.previewUrl();
    const current = this.store.profilePictureUrl();
    return Boolean(file && preview && current && preview === current);
  });

  readonly canSave = computed(
    () =>
      Boolean(this.selectedFile()) &&
      !this.isSamePicture() &&
      !this.store.uploadingProfilePicture(),
  );

  icons: IIcon[] = [
    { name: 'camera', path: 'assets/icons/camera.svg' },
    { name: 'close-circle', path: 'assets/icons/close-circle.svg' },
    { name: 'add', path: 'assets/icons/add.svg' },
  ];

  constructor() {
    this.iconService.registerIcons(this.icons);
  }

  async ngOnInit() {
    if (!this.store.profilePicture()) {
      try {
        await this.store.getProfilePicture();
      } catch (error) {
        console.error('Failed to load profile picture', error);
      }
    }

    const currentUrl = this.store.profilePictureUrl();
    if (currentUrl && !this.previewUrl()) {
      this.previewUrl.set(currentUrl);
    }
  }

  selectUserPhoto(): void {
    this.selectedId.set('user-photo');
  }

  openGallery(): void {
    this.galleryInput.nativeElement.click();
  }

  openCamera(): void {
    this.cameraInput.nativeElement.click();
  }

  async onFileChosen(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.snackbarService.openSnackBar('Please choose an image file', 'error');
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      this.snackbarService.openSnackBar('Image must be 5 MB or smaller', 'error');
      return;
    }

    try {
      const dataUrl = await this.fileUploadService.fileToBase64(file);
      this.selectedFile.set(file);
      this.previewUrl.set(dataUrl);
      this.selectedId.set('user-photo');
    } catch (error) {
      console.error('Failed to read selected image', error);
      this.snackbarService.openSnackBar('Could not read the selected image', 'error');
    }
  }

  async save(): Promise<void> {
    const file = this.selectedFile();
    if (!file || !this.canSave()) return;

    try {
      await this.store.uploadProfilePicture(file);
      await this.router.navigate([`../${PROFILE_ROUTES.PROFILE_DETAILS}`], {
        relativeTo: this.route,
      });
    } catch (error) {
      console.error('Failed to upload profile picture', error);
    }
  }

  async removePhoto(): Promise<void> {
    if (!this.hasProfilePicture() || this.store.deletingProfilePicture()) return;

    try {
      await this.store.deleteProfilePicture();
      this.selectedFile.set(null);
      this.previewUrl.set(null);
      this.selectedId.set(null);
    } catch (error) {
      console.error('Failed to remove profile picture', error);
    }
  }
}
