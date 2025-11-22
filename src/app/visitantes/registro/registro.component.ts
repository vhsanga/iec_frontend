import { ChangeDetectorRef, Component, ElementRef, OnInit, ViewChild } from "@angular/core";
import { NgForm } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";
import { environment } from "../../../environments/environment";
import { MatDialog } from "@angular/material/dialog";
import { LoadingDialogComponent } from "../../share/loading-dialog/loading-dialog.component";

@Component({
  selector: "app-registro",
  standalone: false,
  templateUrl: "./registro.component.html",
  styleUrl: "./registro.component.css",
})
export class RegistroComponent implements OnInit {
  @ViewChild('videoElement', { static: false }) videoElement!: ElementRef<HTMLVideoElement>;
  @ViewChild("canvasElement") canvasElement!: ElementRef<HTMLCanvasElement>;
  

  private entradaApiUrl = `${environment.apiUrl}/visitantes/entrada`;
  private imagenApiUrl = `${environment.apiUrl}/visitantes/imagen`;

  

  // Variables de estado
  cameraActive: boolean = false;
  fotoDataUrl: string | null = null;
  fotoFile: File | null = null;
  videoStream: MediaStream | null = null;

  // Simulación de los miembros disponibles para el mat-select
  miembrosDisponibles = [
    { id: 1, nombre: "Diácono de turno" },
    { id: 2, nombre: "Pastor" },
    // Asume que estos IDs coinciden con tu tabla 'miembros'
  ];

  constructor(private http: HttpClient, private router: Router, private dialog: MatDialog, private cdr: ChangeDetectorRef) {} // Inyecta HttpClient

  ngOnInit(): void {
    // Aquí puedes cargar la lista real de miembros desde tu API de NestJS
    // this.cargarMiembros();
  }

  onSubmit(formData: any) {

    const dialogRef = this.dialog.open(LoadingDialogComponent, {
            disableClose: true, // Evita que el usuario cierre el diálogo haciendo clic fuera
            width: '350px' 
        });
    
    // 1. PREPARAR DATOS DE ENTRADA (JSON)
    const visitanteData = {
      nombres: formData.nombres,
      cedula: formData.cedula,
      institucion: formData.institucion || "",
      motivo: formData.motivo || "",
      // Convertir a número antes de enviar, ya que viene como string del formulario
      idMiembroRecibe: parseInt(formData.idMiembroRecibe, 10),
    };

    // 🚨 PRIMER PASO: Registrar la entrada (JSON)
    this.http
      .post<{ id: number }>(this.entradaApiUrl, visitanteData)
      .subscribe({
        next: (response) => {
          const nuevoVisitanteId = response.id;

          if (!nuevoVisitanteId) {
            alert(
              "Error: La API de entrada no devolvió el ID del visitante para la foto.",
            );
            console.error("API response missing ID:", response);
            return;
          }
          if (this.fotoFile) {
            // 2. PREPARAR DATOS DE LA IMAGEN (FormData)
            console.log(
              `Visitante registrado con ID: ${nuevoVisitanteId}. Subiendo foto...`,
            );

            const fotoFormData = new FormData();
            // Adjuntar el archivo de la foto
            fotoFormData.append("img", this.fotoFile, this.fotoFile.name);
            const imagenUrlCompleta = `${this.imagenApiUrl}/${nuevoVisitanteId}`;
            // 🚨 SEGUNDO PASO: Subir la imagen (multipart/form-data)
            this.http.post(imagenUrlCompleta, fotoFormData).subscribe({
              next: (imagenResponse) => {
                // ÉXITO COMPLETO
                // Aquí puedes resetear todo el formulario y variables de cámara
                dialogRef.close();
                this.router.navigate(['/visitantes/exito']);
              },
              error: (imagenError) => {
                // ERROR CRÍTICO: El visitante existe, pero la foto no.
                alert(
                  "⚠️ Error CRÍTICO: El visitante se registró, pero FALLÓ la subida de la foto.",
                );
                console.error("Error al subir la imagen:", imagenError);
              },
            });
          }else{
            dialogRef.close();
            this.router.navigate(['/visitantes/exito']);
          }
        },
        error: (entradaError) => {
          // ERROR AL REGISTRAR DATOS INICIALES
          dialogRef.close();
          alert(
            `❌ Error al registrar la entrada: ${entradaError.error?.message || "Verifique la consola."}`,
          );
          console.error("Error en la API de entrada:", entradaError);
        },
      });
  }

  async toggleCamera() {
    if (this.cameraActive) {
      // Detener la cámara
      this.stopCamera();
    } else {
      // Iniciar la cámara
      await this.startCamera();
    }
  }

  async startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Tu navegador no soporta el acceso a la cámara.");
      return;
    }

    try {
      this.videoStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user" },
        });

        // 🚨 CAMBIO 1: Activar la bandera *antes* de intentar usar el elemento
        this.cameraActive = true; 
        
        // El *ngIf ahora hace que el elemento exista, pero debemos esperar
        // el próximo ciclo de detección de cambios de Angular.
        
        // 🚨 CAMBIO 2: Esperar el próximo tick del DOM para que el elemento exista
        await new Promise(resolve => setTimeout(resolve, 0)); 
        
        // 🚨 CAMBIO 3: Verificar si el elemento ahora existe
        if (this.videoElement && this.videoElement.nativeElement) {
            this.videoElement.nativeElement.srcObject = this.videoStream;
            this.fotoDataUrl = null; // Limpiar preview anterior
        } else {
            // Esto ocurre si, a pesar de activar cameraActive=true, el elemento no aparece.
            console.error("Referencia del elemento video no encontrada después de activar la cámara.");
            this.stopCamera(); // Detener el stream si no se puede mostrar
        }
    } catch (error) {
      console.error("Error al acceder a la cámara:", error);
      alert(error);
    }
  }

  stopCamera() {
    if (this.videoStream) {
      this.videoStream.getTracks().forEach((track) => track.stop());
      this.videoStream = null;
    }
    this.cameraActive = false;
  }

  takePhoto() {
    if (!this.videoElement || !this.videoElement.nativeElement) return;

    const video = this.videoElement.nativeElement;
    const canvas = this.canvasElement.nativeElement;

    // Establecer dimensiones del canvas 
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Dibujar el frame de video actual en el canvas
    const context = canvas.getContext('2d');
    if (context) {
         context.drawImage(video, 0, 0, canvas.width, canvas.height);
    }

    // 1. Obtener Data URL para la vista previa
    this.fotoDataUrl = canvas.toDataURL('image/jpeg');

    // 2. Convertir a Blob/File para enviarlo al backend
    canvas.toBlob((blob) => {
        if (blob) {
            this.fotoFile = new File([blob], `visitante_${Date.now()}.jpg`, { type: 'image/jpeg' });
        }
        
        // Detener la cámara
        this.stopCamera(); 
        
        // 🚨 FORZAR DETECCIÓN DE CAMBIOS AQUÍ 🚨
        // Esto le dice a Angular que revise la plantilla y renderice la imagen
        // ya que this.fotoDataUrl ha sido actualizado.
        this.cdr.detectChanges(); 

    }, 'image/jpeg', 0.9); // Calidad JPEG al 90%// Calidad JPEG al 90%
  }
}
