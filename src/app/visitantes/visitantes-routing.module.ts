import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RegistroComponent } from './registro/registro.component';
import { ExitoComponent } from './exito/exito.component';

const routes: Routes = [
  { path:'registro', component: RegistroComponent },
  { path:'exito', component: ExitoComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VisitantesRoutingModule { }
