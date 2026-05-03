import { NextRequest } from "next/server";
import { streamChatResponse } from "@/lib/claude";
import { ChatRequest } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { messages, profile, reformaContext } = body;

    if (!messages || !profile || reformaContext === undefined || reformaContext === null) {
      return new Response("Faltan datos requeridos", { status: 400 });
    }

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of streamChatResponse(
            messages,
            profile,
            reformaContext
          )) {
            controller.enqueue(encoder.encode(chunk));
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Error in chat route:", error);
    return new Response("Error interno del servidor", { status: 500 });
  }
}
