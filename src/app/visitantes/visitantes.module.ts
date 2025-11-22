import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { VisitantesRoutingModule } from './visitantes-routing.module';
import { RegistroComponent } from './registro/registro.component';
import { MaterialModule } from '../material.module';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { ExitoComponent } from './exito/exito.component';


@NgModule({
  declarations: [
    RegistroComponent,
    ExitoComponent
  ],
  imports: [
    CommonModule,
    VisitantesRoutingModule,
    MaterialModule,
    FormsModule
  ]
})
export class VisitantesModule { }
