import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

declare global {
  interface Window { webkitSpeechRecognition: any; SpeechRecognition: any; }
}

@Injectable({
  providedIn: 'root'
})
export class SpeechService {
  recognition: any = null;
  isSupported = false;

  finalTranscript$ = new BehaviorSubject<string>('');
  interimTranscript$ = new BehaviorSubject<string>(''); 
  listening$ = new BehaviorSubject<boolean>(false);

  constructor(private ngZone: NgZone) {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.isSupported = true;
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true; 
      this.recognition.lang = 'en-US';
      this.setupEvents();
    }
  }

  private setupEvents() {
    if (!this.recognition) return;

    this.recognition.onresult = (event: any) => {
      this.ngZone.run(() => {
        let interim = '';
        let final = this.finalTranscript$.value || '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const result = event.results[i];
          
          if (result.isFinal) {
            final += (result[0].transcript || '').trim() + ' '; 
            this.interimTranscript$.next(''); 
          } else {
            interim += result[0].transcript;
          }
        }

        if (final !== this.finalTranscript$.value) {
            this.finalTranscript$.next(final);
        }

        this.interimTranscript$.next(interim);
      });
    };

    this.recognition.onerror = (err: any) => {
      console.error('Speech recognition error', err);
      this.ngZone.run(() => {
        this.listening$.next(false);
        this.interimTranscript$.next('... Recognition stopped due to an error.');
      });
    };

    this.recognition.onend = () => {
      this.ngZone.run(() => {
        this.listening$.next(false);
        this.interimTranscript$.next('');
      });
    };
  }

  start(lang: string = 'en-US') {
    if (!this.isSupported) return;
    try {
      this.recognition.lang = lang;
      this.finalTranscript$.next('');
      this.interimTranscript$.next('');
      this.recognition.start();
      this.listening$.next(true);
    } catch (e) {
      console.warn(`${lang} not supported, falling back to English`);
      this.recognition.lang = 'en-US';
      this.recognition.start();
      this.listening$.next(true);
    }
  }

  stop() {
    if (!this.isSupported) return;
    this.recognition.stop();
    this.listening$.next(false);
  }
}