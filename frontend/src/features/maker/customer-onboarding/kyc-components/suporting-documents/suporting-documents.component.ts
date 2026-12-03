import { Component } from '@angular/core';
import {
  DropdownComponent,
  DropdownOption,
} from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import {
  UploadinputComponent,
  UploadFile,
} from '../../../../../shared/components/atomic/uploadinput/uploadinput.component';
import { IMAGES } from '../../../../../utils/images.constants';

@Component({
  selector: 'app-suporting-documents',
  standalone: true,
  imports: [DropdownComponent, UploadinputComponent],
  templateUrl: './suporting-documents.component.html',
  styleUrl: './suporting-documents.component.css',
})
export class SuportingDocumentsComponent {
  img = IMAGES;
  selectedDocType: string | null = null;

  documentOptions: DropdownOption[] = [
    { label: 'Electricity Bill', value: 'electricity_bill' },
    { label: 'Bank Statement', value: 'bank_statement' },
    { label: 'Rent Agreement', value: 'rent_agreement' },
    { label: 'Passport Copy', value: 'passport_copy' },
  ];

  onFileSelected(files: UploadFile[]) {
    console.log('Supporting document uploaded:', files);
  }
}
