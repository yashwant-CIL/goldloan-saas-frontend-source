import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
  effect,
  TemplateRef,
} from '@angular/core';

export interface Step {
  label: string;
  icon?: string; // CSS class or SVG path
  template: TemplateRef<unknown>;
  disabled?: boolean;
}

export interface StepperConfig {
  orientation?: 'horizontal' | 'vertical'; // Default horizontal
  primaryColor?: string;
  secondaryColor?: string;
  textColor?: string;
  activeTextColor?: string;
  fontFamily?: string;
  stepSize?: string; // size of the circle/indicator
  lineColor?: string;
}

@Component({
  selector: 'app-stepper',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stepper.component.html',
  styleUrl: './stepper.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StepperComponent {
  steps = input<Step[]>([]);
  config = input<StepperConfig>({
    orientation: 'horizontal',
    primaryColor: '#3b82f6', // blue-500
    secondaryColor: '#e5e7eb', // gray-200
    textColor: '#6b7280', // gray-500
    activeTextColor: '#111827', // gray-900
    lineColor: '#e5e7eb',
  });

  activeStepIndex = input<number>(0);
  renderContent = input<boolean>(true);

  stepChange = output<number>();

  currentStepIndex = signal(0);

  constructor() {
    effect(
      () => {
        const index = this.activeStepIndex();
        this.currentStepIndex.set(index);
      },
      { allowSignalWrites: true },
    );
  }

  isStepActive(index: number): boolean {
    return this.currentStepIndex() === index;
  }

  isStepCompleted(index: number): boolean {
    return this.currentStepIndex() > index;
  }

  goToStep(index: number) {
    if (this.steps()[index].disabled) return;
    this.currentStepIndex.set(index);
    this.stepChange.emit(index);
  }

  next() {
    if (this.currentStepIndex() < this.steps().length - 1) {
      this.goToStep(this.currentStepIndex() + 1);
    }
  }

  prev() {
    if (this.currentStepIndex() > 0) {
      this.goToStep(this.currentStepIndex() - 1);
    }
  }
}
