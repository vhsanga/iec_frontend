import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {path:'', loadChildren: () => import('./index/index.module').then(m => m.IndexModule) },
  {path:'visitantes',  loadChildren: () => import('./visitantes/visitantes.module').then(m => m.VisitantesModule) }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
