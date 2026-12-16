import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BackButton } from '../../../shared';

@Component({
  selector: 'app-invest',
  imports: [RouterOutlet, BackButton],
  templateUrl: './invest.html',
  styleUrl: './invest.scss',
})
export class Invest {}
