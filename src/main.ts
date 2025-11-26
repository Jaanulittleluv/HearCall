import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { App } from './app/app';
import { LiveCaptionComponent } from './app/components/live-caption/live-caption';
import { importProvidersFrom } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

bootstrapApplication(App, {
  providers: [
    importProvidersFrom(FontAwesomeModule),
    provideRouter([
      { path: '', component: LiveCaptionComponent },       
      { path: '**', redirectTo: '' }                   
    ])
  ]
});
