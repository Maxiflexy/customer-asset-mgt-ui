import { Component, Input } from '@angular/core';
import { AvatarSelection } from '../../../shared/models/profile.models';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-photo-preview',
  imports: [MatIcon],
  templateUrl: './photo-preview.html',
  styleUrl: './photo-preview.scss',
})
export class PhotoPreview {
  @Input({ required: true }) selection!: AvatarSelection;
}
