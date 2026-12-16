import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BackButton } from '../../../shared';

@Component({
  selector: 'app-profile-bank-details',
  imports: [BackButton, RouterOutlet],
  templateUrl: './profile-bank-details.html',
  styleUrl: './profile-bank-details.scss',
})
export class ProfileBankDetails {}
