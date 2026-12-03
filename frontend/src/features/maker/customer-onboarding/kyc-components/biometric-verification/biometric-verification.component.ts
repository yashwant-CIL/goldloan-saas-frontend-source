import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  HostListener,
  PLATFORM_ID,
  inject,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  UploadinputComponent,
  UploadFile,
} from '../../../../../shared/components/atomic/uploadinput/uploadinput.component';
import {
  InfoBoxComponent,
  InfoItem,
} from '../../../../../shared/components/molecules/info-box/info-box.component';
import { IMAGES } from '../../../../../utils/images.constants';

@Component({
  selector: 'app-biometric-verification',
  standalone: true,
  imports: [InfoBoxComponent, UploadinputComponent],
  templateUrl: './biometric-verification.component.html',
  styleUrl: './biometric-verification.component.css',
})
export class BiometricVerificationComponent implements AfterViewInit {
  @ViewChild('signaturePad') signaturePad!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private isDrawing = false;
  signatureMode: 'draw' | 'upload' = 'draw';

  img = IMAGES;
  signTips: InfoItem[] = [
    { text: 'Sign naturally as you would on paper' },
    { text: 'Ensure signature is clearly visible' },
    { text: 'Use the clear button to start over' },
    { text: 'Your signature will be securely stored' },
  ];

  private platformId = inject(PLATFORM_ID);

  setSignatureMode(mode: 'draw' | 'upload') {
    this.signatureMode = mode;
    // Slight delay to allow DOM to update before initializing canvas when switching back to draw mode
    if (mode === 'draw' && isPlatformBrowser(this.platformId)) {
      setTimeout(() => this.initCanvas(), 0);
    }
  }

  photoGuidelines: InfoItem[] = [
    { text: 'Face the camera directly with good lighting' },
    { text: 'Remove glasses and face coverings' },
    { text: 'Ensure your entire face is visible' },
    { text: 'Use a plain background if possible' },
  ];

  ngAfterViewInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.initCanvas();
    }
  }

  @HostListener('window:resize')
  onResize() {
    if (isPlatformBrowser(this.platformId)) {
      this.initCanvas();
    }
  }

  private initCanvas() {
    if (!this.signaturePad) return;

    const canvas = this.signaturePad.nativeElement;
    const parent = canvas.parentElement;

    if (parent) {
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    }

    const context = canvas.getContext('2d');
    if (context) {
      this.ctx = context;
      this.ctx.lineWidth = 2;
      this.ctx.lineCap = 'round';
      this.ctx.strokeStyle = '#000';
    }
  }

  // Drawing Events
  startDrawing(event: MouseEvent | TouchEvent) {
    this.isDrawing = true;
    const pos = this.getEventPos(event);
    this.ctx.beginPath();
    this.ctx.moveTo(pos.x, pos.y);
  }

  draw(event: MouseEvent | TouchEvent) {
    if (!this.isDrawing) return;
    event.preventDefault(); // Prevent scrolling on touch
    const pos = this.getEventPos(event);
    this.ctx.lineTo(pos.x, pos.y);
    this.ctx.stroke();
  }

  stopDrawing() {
    this.isDrawing = false;
    this.ctx.closePath();
  }

  clearSignature() {
    const canvas = this.signaturePad.nativeElement;
    this.ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  private getEventPos(event: MouseEvent | TouchEvent) {
    const canvas = this.signaturePad.nativeElement;
    const rect = canvas.getBoundingClientRect();

    let clientX, clientY;

    if (event instanceof MouseEvent) {
      clientX = event.clientX;
      clientY = event.clientY;
    } else {
      clientX = event.touches[0].clientX;
      clientY = event.touches[0].clientY;
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }

  onPhotoUpload(files: UploadFile[]) {
    console.log('Photo uploaded:', files);
  }

  onSignatureUpload(files: UploadFile[]) {
    console.log('Signature uploaded:', files);
  }

  openCamera() {
    console.log('Open camera triggered');
    alert('Camera functionality to be implemented');
  }
}
