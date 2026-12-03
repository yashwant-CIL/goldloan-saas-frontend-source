import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule, RouterModule, IconComponent],
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss',
})
export class ButtonComponent {
  @Input() id: string = '';
  @Input() label: string = '';
  @Input() variant: 'primary' | 'secondary' | 'danger' | 'success' | 'outline' | 'ghost' =
    'primary';
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
  @Input() icon: string = '';
  @Input() iconPosition: 'left' | 'right' = 'left';
  @Input() disabled: boolean = false;
  @Input() loading: boolean = false;
  @Input() isFullWidth: boolean = false;
  @Input() rounded: 'md' | 'full' | 'none' = 'md';
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() href: string = '';
  @Input() target: string = '';
  @Input() ariaLabel: string = '';
  @Input() toolTip: string = '';
  @Input() stopPropagation: boolean = false;
  @Input() iconSize: string = '';
  @Input() className: string = ''; // For extra custom classes
  @Input() iconColor?: string;

  @Output() action = new EventEmitter<Event>();

  get iconClasses(): string {
    return this.iconSize || 'w-4 h-4';
  }

  get computedClasses(): string {
    const baseStyles =
      'inline-flex items-center justify-center font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

    const variants = {
      primary: 'btn-primary text-white focus:ring-blue-500',
      secondary: 'btn-secondary text-white focus:ring-gray-500',
      danger: 'btn-danger text-white focus:ring-red-500',
      success: 'btn-success text-white focus:ring-green-500',
      outline:
        'border border-gray-300 bg-transparent text-gray-700 hover:bg-gray-50 focus:ring-blue-500',
      ghost: 'bg-transparent text-gray-700 hover:bg-gray-100 focus:ring-gray-500',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-sm',
      md: 'px-4 py-2 text-base',
      lg: 'px-6 py-3 text-lg',
    };

    const roundness = {
      md: 'rounded-md',
      full: 'rounded-full',
      none: 'rounded-none',
    };

    // Adjust padding/gap if icon only or icon present
    const iconSpacing = {
      sm: 'gap-1.5',
      md: 'gap-2',
      lg: 'gap-2.5',
    };

    return [
      baseStyles,
      variants[this.variant],
      sizes[this.size],
      roundness[this.rounded],
      this.isFullWidth ? 'w-full' : '',
      this.label && (this.icon || this.loading) ? iconSpacing[this.size] : '',
      this.className,
    ]
      .filter(Boolean)
      .join(' ');
  }

  handleClick(event: Event) {
    if (this.disabled || this.loading) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (this.stopPropagation) {
      event.stopPropagation();
    }

    if (!this.href) {
      // Only emit if it's a button, for links routerLink handles nav usually,
      // but user might want click tracking.
      this.action.emit(event);
    }
  }
}
