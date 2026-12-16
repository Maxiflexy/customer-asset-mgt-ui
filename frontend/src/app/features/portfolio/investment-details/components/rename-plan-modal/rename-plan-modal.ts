import { Component } from '@angular/core';
import { ContentModal, CustomInput, CustomButton } from '../../../../../shared';

@Component({
  selector: 'app-rename-plan-modal',
  imports: [ContentModal, CustomInput, CustomButton],
  templateUrl: './rename-plan-modal.html',
  styleUrl: './rename-plan-modal.scss',
})
export class RenamePlanModal {}
