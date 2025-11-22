import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingDialogComponent } from './loading-dialog/loading-dialog.component';
import { MaterialModule } from '../material.module';
import { MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';



@NgModule({
  declarations: [
    LoadingDialogComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    MatDialogModule,
    MatProgressSpinnerModule
  ],
  exports: [LoadingDialogComponent]
})
export class ShareModule { }
