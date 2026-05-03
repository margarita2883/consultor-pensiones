export interface UserProfile {
  nombre: string;
  edad: number;
  genero: "masculino" | "femenino";
  salarioBruto: number;
  afp: string;
  anosCotizados: number;
  saldoAfp: number;
  tipoTrabajador: "dependiente" | "independiente";
}

export interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  messages: Message[];
  profile: UserProfile;
  reformaContext: string;
}

export interface ScrapedContent {
  source: string;
  title: string;
  content: string;
}
