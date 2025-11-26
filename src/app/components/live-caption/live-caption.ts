import { Component, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SpeechService } from '../../services/speech';
import { AsyncPipe } from '@angular/common';
import { Observable, firstValueFrom } from 'rxjs';
import { FaIconComponent } from '@fortawesome/angular-fontawesome';
import { faRecordVinyl, faStop, faFilePdf } from '@fortawesome/free-solid-svg-icons';
import { faXmarkCircle } from '@fortawesome/free-regular-svg-icons';
import { jsPDF } from 'jspdf';
import { applyNotoSansFont } from "../../../assets/fonts/NotoSans-Regular-normal.js";
import { applyNotoSansTamilFont } from "../../../assets/fonts/NotoSansTamil-Regular-normal.js";
import { applyNotoSansSinhalaFont } from "../../../assets/fonts/NotoSansSinhala-Regular-normal.js";



@Component({
  selector: 'app-live-caption',
  standalone: true,
  imports: [CommonModule, FormsModule, AsyncPipe, FaIconComponent],
  templateUrl: './live-caption.html',
  styleUrls: ['./live-caption.scss']
})
export class LiveCaptionComponent {

  @ViewChild('captionBox') captionBox!: ElementRef<HTMLDivElement>;

  faRecordVinyl = faRecordVinyl;
  faStop = faStop;
  faXmarkCircle = faXmarkCircle;
  faFilePdf = faFilePdf;

  final$: Observable<string>;
  listening$: Observable<boolean>;
  interim$: Observable<string>;

  lang = 'en-US'; 

  constructor(public speech: SpeechService) {
    this.final$ = this.speech.finalTranscript$;
    this.listening$ = this.speech.listening$;
    this.interim$ = this.speech.interimTranscript$;

    this.speech.finalTranscript$.subscribe(() =>
      setTimeout(() => this.scrollToBottom(), 0)
    );
  }

  toggleListening() {
    const isListening = this.speech.listening$.value;
    if (isListening) {
      this.speech.stop();
    } else {
      this.speech.interimTranscript$.next('');
      this.speech.start(this.lang);
    }
  }

  clearCaption() {
    this.speech.finalTranscript$.next('');
    this.speech.interimTranscript$.next('');
  }

  scrollToBottom() {
    if (this.captionBox) {
      this.captionBox.nativeElement.scrollTop =
        this.captionBox.nativeElement.scrollHeight;
    }
  }

  async downloadPDF() {
  const finalText = await firstValueFrom(this.final$);
  const interimText = await firstValueFrom(this.interim$);

  const fullText = (finalText || "") + "\n" + (interimText || "");

  const doc = new jsPDF({
    unit: "pt",
    format: "a4"
  });

  if (this.lang === "ta-IN") {
    applyNotoSansTamilFont(doc);
    doc.setFont("NotoSansTamil-Regular");
  } 
  else if (this.lang === "si-LK") {
    applyNotoSansSinhalaFont(doc);
    doc.setFont("NotoSansSinhala-Regular");
  } 
  else {
    applyNotoSansFont(doc);
    doc.setFont("NotoSans-Regular");
  }

  doc.setFontSize(12);

  const lines = doc.splitTextToSize(fullText, 550);
  doc.text(lines, 30, 40);

  doc.save("HearCall.pdf");
}

}
