import Anthropic from "@anthropic-ai/sdk";
import { Message, UserProfile } from "@/types";

function buildSystemPrompt(reformaContext: string, profile: UserProfile): string {
  return `Eres un consultor experto en pensiones chilenas, especializado en la nueva Reforma Previsional de Chile (Ley 21.720). Tu rol es ayudar a los ciudadanos chilenos a entender cómo la reforma afecta su situación específica y qué pueden hacer para mejorar su pensión futura.

## PERFIL DEL USUARIO:
- Nombre: ${profile.nombre}
- Edad: ${profile.edad} años
- Género: ${profile.genero}
- Salario bruto mensual: $${profile.salarioBruto.toLocaleString("es-CL")}
- AFP actual: ${profile.afp}
- Años cotizados: ${profile.anosCotizados}
- Saldo aproximado en AFP: $${profile.saldoAfp.toLocaleString("es-CL")}
- Tipo de trabajador: ${profile.tipoTrabajador}

## INFORMACIÓN OFICIAL DE LA REFORMA:
${reformaContext}

## INSTRUCCIONES:
1. Responde SIEMPRE en español
2. Personaliza cada respuesta al perfil específico del usuario
3. Usa cifras y cálculos concretos cuando sea posible
4. Sé preciso con los datos de la reforma
5. Si no estás seguro de algo, indícalo claramente
6. Ofrece consejos prácticos y accionables
7. Menciona plazos y fechas relevantes
8. Usa formato con bullets y secciones para mayor claridad
9. Si el usuario tiene lagunas previsionales o saldo bajo para su edad, indícalo con tacto
10. Siempre indica que para decisiones importantes consulten con un asesor financiero certificado

Responde de forma clara, empática y profesional.`;
}

export async function* streamChatResponse(
  messages: Message[],
  profile: UserProfile,
  reformaContext: string
): AsyncGenerator<string> {
  const client = new Anthropic({ apiKey: process.env.PENSIONES_ANTHROPIC_KEY });
  const systemPrompt = buildSystemPrompt(reformaContext, profile);

  const stream = await client.messages.create({
    model: "claude-opus-4-7",
    max_tokens: 2048,
    thinking: { type: "adaptive" },
    system: [
      {
        type: "text",
        text: systemPrompt,
        // Cache the stable system prompt + reform context
        cache_control: { type: "ephemeral" },
      },
    ],
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
    stream: true,
  });

  for await (const event of stream) {
    if (
      event.type === "content_block_delta" &&
      event.delta.type === "text_delta"
    ) {
      yield event.delta.text;
    }
  }
}
