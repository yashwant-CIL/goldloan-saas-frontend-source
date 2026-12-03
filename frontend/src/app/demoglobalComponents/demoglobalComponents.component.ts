import { Component, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputboxComponent } from '../../shared/components/atomic/inputbox/inputbox.component';
import { ButtonComponent } from '../../shared/components/atomic/buttons/button.component';
import { DropdownComponent } from '../../shared/components/atomic/dropdowns/dropdown.component';
import { CheckboxComponent } from '../../shared/components/atomic/checkbox/checkbox.component';
import { CardComponent } from '../../shared/components/molecules/cards/card.component';
import { RadiobuttonComponent } from '../../shared/components/atomic/radiobutton/radiobutton.component';
import { ToggleswitchComponent } from '../../shared/components/atomic/toggleswitch/toggleswitch.component';
import {
  UploadinputComponent,
  UploadFile,
} from '../../shared/components/atomic/uploadinput/uploadinput.component';
import { DateinputComponent } from '../../shared/components/atomic/dateinput/dateinput.component';
import { ToastService } from '../../shared/services/toast.service';
import { delay, of, throwError } from 'rxjs';
import { IconComponent } from '../../shared/components/atomic/icon/icon.component';
import { IMAGES } from '../../utils/images.constants';

@Component({
  selector: 'app-demoglobal-components',
  standalone: true,
  imports: [
    CommonModule,
    InputboxComponent,
    ButtonComponent,
    DropdownComponent,
    CheckboxComponent,
    RadiobuttonComponent,
    CardComponent,
    ToggleswitchComponent,
    UploadinputComponent,
    DateinputComponent,
    ReactiveFormsModule,
    IconComponent,
  ],
  templateUrl: './demoglobalComponents.component.html',
  styleUrl: './demoglobalComponents.component.scss',
})
export class DemoglobalComponentsComponent {
  img = IMAGES;

  // Form Controls for Demo
  defaultInput = new FormControl('');
  passwordInput = new FormControl('');
  errorInput = new FormControl('', [Validators.required]);
  successInput = new FormControl('Valid Input');
  disabledInput = new FormControl({ value: 'Disabled Value', disabled: true });
  readonlyInput = new FormControl('Read-only Value');
  iconInput = new FormControl('');
  loadingInput = new FormControl('');

  // Dropdown Data
  countryOptions = [
    { label: 'India', value: 'IN', icon: 'https://flagcdn.com/w20/in.png' },
    { label: 'United States', value: 'US', icon: 'https://flagcdn.com/w20/us.png' },
    { label: 'United Kingdom', value: 'UK', icon: 'https://flagcdn.com/w20/gb.png' },
    { label: 'Canada', value: 'CA', icon: 'https://flagcdn.com/w20/ca.png' },
    { label: 'Australia', value: 'AU', icon: 'https://flagcdn.com/w20/au.png' },
    { label: 'Germany', value: 'DE', icon: 'https://flagcdn.com/w20/de.png' },
    { label: 'France', value: 'FR', icon: 'https://flagcdn.com/w20/fr.png' },
    { label: 'Japan', value: 'JP', icon: 'https://flagcdn.com/w20/jp.png' },
    { label: 'Brazil', value: 'BR', icon: 'https://flagcdn.com/w20/br.png' },
    { label: 'South Africa', value: 'ZA', icon: 'https://flagcdn.com/w20/za.png' },
    { label: 'Russia', value: 'RU', icon: 'https://flagcdn.com/w20/ru.png' },
    { label: 'China', value: 'CN', icon: 'https://flagcdn.com/w20/cn.png' },
    { label: 'Italy', value: 'IT', icon: 'https://flagcdn.com/w20/it.png' },
    { label: 'Spain', value: 'ES', icon: 'https://flagcdn.com/w20/es.png' },
    { label: 'Mexico', value: 'MX', icon: 'https://flagcdn.com/w20/mx.png' },
    { label: 'South Korea', value: 'KR', icon: 'https://flagcdn.com/w20/kr.png' },
  ];

  statusOptions = [
    { label: 'Active', value: 'active' },
    { label: 'Pending', value: 'pending' },
    { label: 'Inactive', value: 'inactive' },
  ];

  dropdownControl = new FormControl('');
  multiSelectControl = new FormControl([]);
  searchableControl = new FormControl('');
  // Checkbox Controls
  checkboxControl = new FormControl(false);
  indeterminateControl = new FormControl(false);
  disabledCheckboxControl = new FormControl({ value: true, disabled: true });

  // Radio Controls
  radioControl = new FormControl('primary');
  sizeControl = new FormControl('md');

  // Radio Options Configuration
  colorOptions = [
    { label: 'Primary', value: 'primary' },
    { label: 'Secondary', value: 'secondary' },
    { label: 'Success', value: 'success' },
    { label: 'Danger', value: 'danger' },
  ];

  sizeOptions = [
    { label: 'Small', value: 'sm' },
    { label: 'Medium', value: 'md' },
    { label: 'Large', value: 'lg' },
  ];

  paymentOptions = [
    { label: 'Credit Card', value: 'credit_card' },
    { label: 'Bank Transfer', value: 'bank_transfer' },
    { label: 'UPI', value: 'upi' },
  ];

  // Editable Dropdown Demo
  fruitControl = new FormControl('');
  fruitOptions = [
    { label: 'Apple', value: 'Apple' },
    { label: 'Banana', value: 'Banana' },
    { label: 'Orange', value: 'Orange' },
  ];

  isLoading = false;

  // Toggle Switch Controls
  basicToggle = new FormControl(false);
  themeToggle = new FormControl(false);
  notificationsToggle = new FormControl(true);
  billingToggle = new FormControl(false);
  publicToggle = new FormControl(false);
  isToggleLoading = false;
  disabledToggle = new FormControl({ value: true, disabled: true });

  // File Upload Controls
  singleFileControl = new FormControl<File | null>(null);
  multiFileControl = new FormControl<File[]>([]);
  avatarControl = new FormControl<File | null>(null);
  uploadedFiles: UploadFile[] = [];

  // Date Input Demo
  dateControl1 = new FormControl<Date | null>(null);
  dateControl2 = new FormControl<Date | null>(null);
  dateControl3 = new FormControl<Date | null>(null);
  rangeControl = new FormControl<{ start: Date; end: Date } | null>(null);
  quickSelectControl = new FormControl<{ start: Date; end: Date } | null>(null);

  minDate = new Date();
  maxDate = new Date();

  disableWeekends = (date: Date): boolean => {
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  // Card Demo Logic
  isCardLoading = true;

  constructor() {
    this.maxDate.setDate(this.minDate.getDate() + 7);
    this.errorInput.markAsTouched(); // Trigger error state

    // Simulate loading for card
    setTimeout(() => {
      this.isCardLoading = false;
    }, 3000);
  }

  onCardClick() {
    alert('Card clicked!');
  }

  toggleLoading() {
    this.isLoading = !this.isLoading;
  }

  // Demo State for ValueChange
  demoValues: Record<string, unknown> = {
    input: '',
    dropdown: null,
    checkbox: false,
    toggle: false,
    radio: null,
  };

  onDemoValueChange(key: string, value: unknown) {
    this.demoValues[key] = value;
    console.log(`Demo: ${key} changed to:`, value);
  }

  onSelectionChange(key: string, event: unknown) {
    console.log(`Demo: ${key} selection changed to:`, event);
  }

  onRightIconClick() {
    console.log('Right icon clicked!');
    alert('Right icon clicked!');
  }

  // --- Stateless Form Features Demo ---
  @ViewChild('demoInput') demoInput!: InputboxComponent;

  demoValidators = [Validators.required, Validators.minLength(3)];

  resetDemoInput() {
    this.demoInput.reset();
  }

  toggleDemoDisable() {
    if (this.demoInput.disabled) {
      this.demoInput.enable();
    } else {
      this.demoInput.disable();
    }
  }

  markDemoDirty() {
    this.demoInput.markAsDirty();
  }

  setDemoError() {
    this.demoInput.setErrors({ customError: 'This is a manually set error' });
  }

  patchDemoValue() {
    this.demoInput.patchValue('New Value');
  }
  // ------------------------------------

  // Real-time Radio Example
  paymentMethodControl = new FormControl('');

  resetPaymentSelection() {
    this.paymentMethodControl.reset();
  }

  // Toggle Switch Methods
  toggleSwitchLoading() {
    this.isToggleLoading = !this.isToggleLoading;
  }

  onBeforeToggleChange(event: {
    currentValue: boolean;
    proposedValue: boolean;
    confirm: () => void;
    cancel: () => void;
  }) {
    const confirmed = confirm(
      `Are you sure you want to ${event.proposedValue ? 'make this public' : 'make this private'}?`,
    );
    if (confirmed) {
      event.confirm();
    } else {
      event.cancel();
    }
  }

  // Toast Demo Methods
  private toastService = inject(ToastService);

  showSuccessToast() {
    this.toastService.success('Operation completed successfully!', {
      description: 'Your changes have been saved.',
    });
  }

  showErrorToast() {
    this.toastService.error('Something went wrong', {
      description: 'Please try again later.',
    });
  }

  showWarningToast() {
    this.toastService.warning('Warning: Low disk space', {
      description: 'Consider freeing up some space.',
    });
  }

  showInfoToast() {
    this.toastService.info('New update available', {
      description: 'Click here to learn more.',
    });
  }

  showActionableToast() {
    this.toastService.show({
      title: 'Item deleted',
      description: 'The item has been moved to trash.',
      type: 'default',
      action: {
        label: 'Undo',
        onClick: () => {
          this.toastService.success('Item restored!');
        },
      },
    });
  }

  showRichToast() {
    this.toastService.show({
      title: 'Payment Successful',
      description: 'Your payment of $99.00 has been processed.',
      type: 'success',
      theme: 'rich',
    });
  }

  showStackingDemo() {
    // Trigger multiple toasts to demonstrate stacking
    this.toastService.info('First notification');
    setTimeout(() => this.toastService.success('Second notification'), 200);
    setTimeout(() => this.toastService.warning('Third notification'), 400);
    setTimeout(() => this.toastService.error('Fourth notification'), 600);
  }

  showPromiseToast() {
    // Simulate an async operation
    const uploadOperation$ = of({ fileName: 'document.pdf' }).pipe(delay(2500));

    this.toastService.promise(uploadOperation$, {
      loading: 'Uploading file...',
      success: (data) => `${data.fileName} uploaded successfully!`,
      error: () => 'Upload failed. Please try again.',
    });
  }

  showPromiseErrorToast() {
    // Simulate a failed async operation
    const failedOperation$ = of(null).pipe(
      delay(2000),
      // Switch to error after delay
    );

    // Using throwError for demo
    const errorOp$ = throwError(() => new Error('Network error')).pipe(delay(2000));

    this.toastService.promise(of(null).pipe(delay(2000)), {
      loading: 'Processing payment...',
      success: () => 'Payment completed!',
      error: () => 'Payment failed!',
    });

    // Show error after simulated delay
    setTimeout(() => {
      this.toastService.error('Payment failed!', {
        description: 'Your card was declined.',
        theme: 'rich',
      });
    }, 2100);
  }

  dismissAllToasts() {
    this.toastService.dismissAll();
  }
}
