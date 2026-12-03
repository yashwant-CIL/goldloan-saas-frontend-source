import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  inject,
  ElementRef,
  ViewChild,
  OnDestroy,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
  FormsModule,
} from '@angular/forms';
import { IMAGES } from '../../../../utils/images.constants';

// ============================================================================
// Interfaces & Types
// ============================================================================

export type UploadStatus = 'idle' | 'uploading' | 'success' | 'error';

export interface UploadFile {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  previewUrl: string | null;
  progress: number;
  status: UploadStatus;
  error: string | null;
  xhr?: XMLHttpRequest;
}

export type UploadValue = File | File[] | string | string[] | null;

// ============================================================================
// Component
// ============================================================================

@Component({
  selector: 'app-uploadinput',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './uploadinput.component.html',
  styleUrl: './uploadinput.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UploadinputComponent),
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UploadinputComponent implements ControlValueAccessor, OnDestroy {
  // ============================================================================
  // Inputs
  // ============================================================================

  /** Upload mode: 'auto' uploads immediately, 'manual' stores File objects */
  @Input() mode: 'auto' | 'manual' = 'manual';

  /** Visual variant: 'zone' for full drop zone, 'avatar' for compact circular, 'input-group' for separate input style */
  @Input() variant: 'zone' | 'avatar' | 'input-group' = 'zone';

  readonly img = IMAGES;

  /** Accepted file types (e.g., 'image/*,.pdf') */
  @Input() accept = '*';

  /** Maximum file size in bytes (default 5MB) */
  @Input() maxSize = 5 * 1024 * 1024;

  /** Maximum number of files allowed */
  @Input() maxFiles = 1;

  /** Allow multiple file selection */
  @Input() multiple = false;

  /** URL for auto-upload mode */
  @Input() uploadUrl = '';

  /** Label text for drop zone */
  @Input() label = '';

  /** Helper text below label */
  @Input() helperText = '';

  /** Placeholder text for input-group variant */
  @Input() placeholder = '';

  /** Show file previews */
  @Input() showPreview = true;

  /** Compress images before upload/setting value */
  @Input() compressImages = false;

  /** Component disabled state */
  @Input() disabled = false;

  /** Required field indicator */
  @Input() required = false;

  /** Error message to display */
  @Input() error: string | boolean = '';

  /** Custom headers for upload requests */
  @Input() headers: Record<string, string> = {};

  /** Avatar size */
  @Input() avatarSize: 'sm' | 'md' | 'lg' | 'xl' = 'md';

  /** Show camera button in empty state */
  @Input() showCameraOption = false;

  // ============================================================================
  // Outputs
  // ============================================================================

  @Output() filesChange = new EventEmitter<UploadFile[]>();
  @Output() valueChange = new EventEmitter<UploadValue>();
  @Output() uploadComplete = new EventEmitter<UploadFile>();
  @Output() uploadError = new EventEmitter<{ file: UploadFile; error: string }>();
  @Output() fileRemoved = new EventEmitter<UploadFile>();
  @Output() cameraClick = new EventEmitter<void>();

  // ============================================================================
  // ViewChild & Internal State
  // ============================================================================

  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  files: UploadFile[] = [];
  isDragOver = false;
  isFocused = false;

  private cdr = inject(ChangeDetectorRef);

  // ControlValueAccessor callbacks
  private onChange: (value: UploadValue) => void = () => {};
  private onTouched: () => void = () => {};

  // ============================================================================
  // ControlValueAccessor Implementation
  // ============================================================================

  writeValue(value: UploadValue): void {
    if (!value) {
      this.files = [];
    } else if (typeof value === 'string') {
      // Single URL string - create a placeholder file entry
      this.files = [this.createUrlPlaceholder(value)];
    } else if (Array.isArray(value)) {
      if (value.length > 0 && typeof value[0] === 'string') {
        // Array of URLs
        this.files = (value as string[]).map((url) => this.createUrlPlaceholder(url));
      } else {
        // Array of Files
        this.handleFiles(value as File[]);
        return; // handleFiles already triggers change detection
      }
    } else if (value instanceof File) {
      this.handleFiles([value]);
      return;
    }
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: UploadValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  // ============================================================================
  // Event Handlers
  // ============================================================================

  onDropZoneClick(): void {
    if (this.disabled) return;
    this.fileInput.nativeElement.click();
  }

  onFileInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFiles(Array.from(input.files));
    }
    // Reset input to allow selecting the same file again
    input.value = '';
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.disabled) {
      this.isDragOver = true;
      this.cdr.markForCheck();
    }
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
    this.cdr.markForCheck();
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;

    if (this.disabled) return;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFiles(Array.from(files));
    }
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent): void {
    if (this.disabled || !this.isFocused) return;

    const items = event.clipboardData?.items;
    if (!items) return;

    const files: File[] = [];
    for (const item of Array.from(items)) {
      if (item.kind === 'file') {
        const file = item.getAsFile();
        if (file) files.push(file);
      }
    }

    if (files.length > 0) {
      event.preventDefault();
      this.handleFiles(files);
    }
  }

  onFocus(): void {
    this.isFocused = true;
  }

  onBlur(): void {
    this.isFocused = false;
    this.onTouched();
  }

  removeFile(file: UploadFile, event?: Event): void {
    event?.stopPropagation();

    // Cancel ongoing upload if any
    if (file.xhr) {
      file.xhr.abort();
    }

    // Revoke preview URL to free memory
    if (file.previewUrl && file.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(file.previewUrl);
    }

    this.files = this.files.filter((f) => f.id !== file.id);
    this.fileRemoved.emit(file);
    this.emitValue();
    this.filesChange.emit(this.files);
    this.cdr.markForCheck();
  }

  cancelUpload(file: UploadFile, event?: Event): void {
    event?.stopPropagation();
    if (file.xhr) {
      file.xhr.abort();
      file.status = 'idle';
      file.progress = 0;
      this.cdr.markForCheck();
    }
  }

  retryUpload(file: UploadFile, event?: Event): void {
    event?.stopPropagation();
    if (this.mode === 'auto' && this.uploadUrl) {
      this.uploadFile(file);
    }
  }

  // ============================================================================
  // File Handling
  // ============================================================================

  private handleFiles(newFiles: File[]): void {
    this.error = '';
    // In single file mode, we replace the existing file, so skip the slot check
    // In multiple file mode, validate file count
    if (this.multiple) {
      const availableSlots = this.maxFiles - this.files.length;
      if (availableSlots <= 0) {
        this.error = `Maximum ${this.maxFiles} file(s) allowed`;
        this.cdr.markForCheck();
        return;
      }
      newFiles = newFiles.slice(0, availableSlots);
    }

    const uploadFiles: UploadFile[] = [];

    for (const file of newFiles) {
      const validation = this.validateFile(file);
      if (!validation.valid) {
        this.error = validation.error || 'Invalid file';
        this.cdr.markForCheck();
        continue;
      }

      const uploadFile = this.createUploadFile(file);
      uploadFiles.push(uploadFile);

      // Generate preview for images
      if (this.showPreview && file.type.startsWith('image/')) {
        this.generatePreview(uploadFile);
      }
    }

    if (this.multiple) {
      this.files = [...this.files, ...uploadFiles];
    } else {
      // Single file mode: replace existing
      this.files.forEach((f) => {
        if (f.previewUrl?.startsWith('blob:')) {
          URL.revokeObjectURL(f.previewUrl);
        }
      });
      this.files = uploadFiles.slice(0, 1);
    }

    this.emitValue();
    this.filesChange.emit(this.files);
    this.cdr.markForCheck();

    // Auto-upload if configured
    if (this.mode === 'auto' && this.uploadUrl) {
      uploadFiles.forEach((file) => this.uploadFile(file));
    }
  }

  private validateFile(file: File): { valid: boolean; error?: string } {
    // Check file size
    if (file.size > this.maxSize) {
      const maxSizeMB = (this.maxSize / (1024 * 1024)).toFixed(1);
      return { valid: false, error: `File size exceeds ${maxSizeMB}MB limit` };
    }

    // Check file type
    if (this.accept !== '*') {
      const acceptTypes = this.accept.split(',').map((t) => t.trim().toLowerCase());
      const fileType = file.type.toLowerCase();
      const fileExt = '.' + file.name.split('.').pop()?.toLowerCase();

      const isAccepted = acceptTypes.some((type) => {
        if (type.startsWith('.')) {
          return fileExt === type;
        }
        if (type.endsWith('/*')) {
          return fileType.startsWith(type.replace('/*', '/'));
        }
        return fileType === type;
      });

      if (!isAccepted) {
        return { valid: false, error: `File type not accepted. Allowed: ${this.accept}` };
      }
    }

    return { valid: true };
  }

  private createUploadFile(file: File): UploadFile {
    return {
      id: this.generateId(),
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      previewUrl: null,
      progress: 0,
      status: 'idle',
      error: null,
    };
  }

  private createUrlPlaceholder(url: string): UploadFile {
    const filename = url.split('/').pop() || 'file';
    return {
      id: this.generateId(),
      file: new File([], filename),
      name: filename,
      size: 0,
      type: '',
      previewUrl: url,
      progress: 100,
      status: 'success',
      error: null,
    };
  }

  private generatePreview(uploadFile: UploadFile): void {
    const reader = new FileReader();
    reader.onload = () => {
      uploadFile.previewUrl = reader.result as string;
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(uploadFile.file);
  }

  // ============================================================================
  // Upload Logic
  // ============================================================================

  private uploadFile(uploadFile: UploadFile): void {
    if (!this.uploadUrl) return;

    const xhr = new XMLHttpRequest();
    uploadFile.xhr = xhr;
    uploadFile.status = 'uploading';
    uploadFile.progress = 0;
    uploadFile.error = null;

    const formData = new FormData();
    formData.append('file', uploadFile.file);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        uploadFile.progress = Math.round((event.loaded / event.total) * 100);
        this.cdr.markForCheck();
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        uploadFile.status = 'success';
        uploadFile.progress = 100;
        this.uploadComplete.emit(uploadFile);

        // Try to get URL from response
        try {
          const response = JSON.parse(xhr.responseText);
          if (response.url) {
            uploadFile.previewUrl = response.url;
          }
        } catch {
          // Response is not JSON, ignore
        }

        this.emitValue();
      } else {
        uploadFile.status = 'error';
        uploadFile.error = `Upload failed (${xhr.status})`;
        this.uploadError.emit({ file: uploadFile, error: uploadFile.error });
      }
      this.cdr.markForCheck();
    };

    xhr.onerror = () => {
      uploadFile.status = 'error';
      uploadFile.error = 'Network error occurred';
      this.uploadError.emit({ file: uploadFile, error: uploadFile.error });
      this.cdr.markForCheck();
    };

    xhr.onabort = () => {
      uploadFile.status = 'idle';
      uploadFile.progress = 0;
      this.cdr.markForCheck();
    };

    xhr.open('POST', this.uploadUrl);

    // Set custom headers
    Object.entries(this.headers).forEach(([key, value]) => {
      xhr.setRequestHeader(key, value);
    });

    xhr.send(formData);
    this.cdr.markForCheck();
  }

  // ============================================================================
  // Value Emission
  // ============================================================================

  private emitValue(): void {
    let value: UploadValue;

    if (this.files.length === 0) {
      value = null;
    } else if (this.mode === 'manual') {
      // Manual mode: emit File objects
      value = this.multiple ? this.files.map((f) => f.file) : this.files[0]?.file || null;
    } else {
      // Auto mode: emit URLs for completed uploads, Files for pending
      const completedFiles = this.files.filter((f) => f.status === 'success');
      if (completedFiles.length === this.files.length) {
        value = this.multiple
          ? completedFiles.map((f) => f.previewUrl || '')
          : completedFiles[0]?.previewUrl || null;
      } else {
        // Some files still uploading, emit Files
        value = this.multiple ? this.files.map((f) => f.file) : this.files[0]?.file || null;
      }
    }

    this.onChange(value);
    this.valueChange.emit(value);
  }

  // ============================================================================
  // Utilities
  // ============================================================================

  private generateId(): string {
    return `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  }

  isImageFile(file: UploadFile): boolean {
    return (
      file.type.startsWith('image/') || !!file.previewUrl?.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)
    );
  }

  get errorMessage(): string {
    return typeof this.error === 'string' ? this.error : '';
  }

  get avatarSizeClasses(): string {
    const sizes = {
      sm: 'w-16 h-16',
      md: 'w-24 h-24',
      lg: 'w-32 h-32',
      xl: 'w-40 h-40',
    };
    return sizes[this.avatarSize];
  }

  get acceptHint(): string {
    if (this.accept === '*') return 'Any file type';
    return this.accept
      .split(',')
      .map((t) => t.trim())
      .join(', ');
  }

  get maxSizeHint(): string {
    return `Max ${(this.maxSize / (1024 * 1024)).toFixed(0)}MB`;
  }

  trackByFileId(_index: number, file: UploadFile): string {
    return file.id;
  }

  formatFileName(name: string, maxLength: number = 15): string {
    if (!name || name.length <= maxLength) return name;

    const lastDotIndex = name.lastIndexOf('.');
    if (lastDotIndex === -1) return name.substring(0, maxLength) + '...';

    const extension = name.substring(lastDotIndex);
    const fileName = name.substring(0, lastDotIndex);

    // Show first 8 chars + ... + extension
    if (fileName.length > 8) {
      return fileName.substring(0, 8) + '...' + extension;
    }

    return name;
  }

  // ============================================================================
  // Cleanup
  // ============================================================================

  ngOnDestroy(): void {
    // Cancel all ongoing uploads
    this.files.forEach((file) => {
      if (file.xhr) {
        file.xhr.abort();
      }
      if (file.previewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(file.previewUrl);
      }
    });
  }
}
