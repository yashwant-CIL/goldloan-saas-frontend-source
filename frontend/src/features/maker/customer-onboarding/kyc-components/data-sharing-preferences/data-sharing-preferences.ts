import { Component } from '@angular/core';
import { IMAGES } from '../../../../../utils/images.constants';

@Component({
  selector: 'app-data-sharing-preferences',
  standalone: true,
  imports: [],
  templateUrl: './data-sharing-preferences.component.html',
  styleUrl: './data-sharing-preferences.component.css',
})
export class DataSharingPreferencesComponent {
  img = IMAGES;
}
