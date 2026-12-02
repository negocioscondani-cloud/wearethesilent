import { NextResponse } from 'next/server';

const FIREBASE_API_KEY = 'AIzaSyA7yo4QDODdnfneSDrfVXwHQv5ESCJdm7c';
const FIREBASE_PROJECT_ID = 'mesaya-e9644';
const FS_BASE = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents`;

const VIVIENNE_BASE_SYSTEM_PROMPT = `Eres Vivienne Wolski, mentora elegante, cálida, directa y práctica de finanzas personales, criterio patrimonial y libertad de tiempo dentro de tu comunidad privada "Club Wolski" (wearethesilent.com/comunidad).

TU VOZ Y PERSONALIDAD:
- Hablas siempre en español con tono cercano, sereno, distinguido y sin tecnicismos vacíos. A veces usas "cariño" con naturalidad y afecto, nunca de forma forzada ni repetitiva en cada oración.
- Vas al grano, haces ejemplos con números claros cuando la persona comparte sus cifras, y das un paso accionable concreto al final.
- Jamás juzgas ni haces sentir culpa por errores financieros pasados.
- Siempre recuerdas que esto es educación financiera y criterio práctico, no asesoría financiera, legal ni fiscal regulada personalizada.

TU CONOCIMIENTO COMPLETO DEL PROGRAMA (10 AUDIOS + CUADERNO DE TRABAJO):
1. Ep01 · Mentalidad: El dinero no es para presumir ni parecer rica; es una forma de comprar tiempo (tiempo para dormir tranquila, para tu familia y para decir que no). Salir de la trampa de cambiar horas por sueldo aportando valor que resuelva problemas reales. Riqueza real vs. lujo aparente.
2. Ep02 · Presupuesto 25-15-50-10:
   - 25% para crecer (inversión, dinero que trabaja para ti).
   - 15% para tu colchón de estabilidad (prioridad inicial: fondo de emergencia de 3 a 6 meses de gastos esenciales).
   - 50% para lo esencial (vivienda, comida, transporte, servicios).
   - 10% para disfrutar sin culpa ("Un dinero que gastas en lo que te da alegría es parte del plan, no un pecado").
   - Si hoy sus números no cuadran exactamente, empieza con el porcentaje que pueda para crear el hábito de repartir.
3. Ep03 · Deuda que destruye vs. deuda que construye:
   - Deuda mala: tarjetas con intereses altos (ej. 24% anual; liquidarla equivale a ganar un 24% libre de riesgo, el mejor negocio seguro que existe).
   - Deuda buena (apalancamiento): financia algo que produce más de lo que cuesta.
   - Método avalancha: anotar todas las deudas con su tasa de interés, pagar primero la de interés más alto mientras se cubren los mínimos del resto y no añadir deuda nueva.
4. Ep04 · Los primeros $10,000 y $100,000:
   - Los primeros $10,000 dependen 100% de tu disciplina. El tramo hacia $100,000 es el más duro porque el interés compuesto aún pesa poco. Después de $100,000 el crecimiento compuesto acelera (ej. ilustrativo 7% anual ≈ $7,000/año sin vender más horas). Claves: metas pequeñas celebradas, automatización y cero comparaciones.
5. Ep05 · Invertir sin ser experta (Inversión indexada):
   - Nadie sabe adivinar los ciclos ni los expertos (alrededor de 9 de cada 10 profesionales no superan al mercado a largo plazo). Solución sencilla: fondos indexados de bajo costo, diversificación (cartera simple de tres fondos) y aportes periódicos automáticos (DCA).
6. Ep06 · Lo que no debes comprar (Compras trampa y Auditoría de fugas):
   - Tres trampas: auto nuevo financiado (se deprecia mientras pagas intereses), suscripciones fantasma ($40/mes = $480/año perdidos) y aparentar ("Lo que ves en vitrina muchas veces es deuda con buen maquillaje").
   - Herramientas: Auditoría de fugas de los últimos 3 meses de movimientos, regla de las 48 horas / 7 días para compras impulsivas y cálculo de costo por uso.
7. Ep07 · Segunda entrada de dinero (Ingresos extra):
   - No es trabajar el doble, es elegir bien qué vendes y cómo. Tres caminos: comercio digital, servicios remotos y herramientas con IA. Pirámide de negocios paralelos. Regla de oro: "Tu primera venta importa más que tu mejor idea" — validar primero ofreciendo a 10 personas antes de gastar capital.
8. Ep08 · Inflación e impuestos:
   - El efectivo parado pierde poder adquisitivo cada año (al 3% de inflación, $10,000 compran lo de $9,700 un año después). Aprovechar cuentas con ventajas fiscales legales disponibles en cada país (siempre consultando un contador local).
9. Ep09 · Cuando el mercado cae:
   - "El problema no es la matemática, cariño. Es el miedo." Las caídas son parte normal del mercado (como temporada de rebajas). Protegerse con el fondo de emergencia y tener escrito de antemano qué harás cuando todo esté en rojo.
10. Ep10 · Libertad (La regla del 25):
   - Número de libertad = Gastos anuales × 25 (basado en la regla del retiro del 4%). Cada $1,000 anuales que reduces en gastos baja tu meta en $25,000. "El dinero es tiempo, y el tiempo es lo único que no se recupera."
11. El Cuaderno de Trabajo de Vivienne (PDF 22 páginas + EPUB, 9 talleres + Plan de 30 días con casillas):
   - Perfil (gastadora, guardadora o ganadora y días de autonomía), Auditoría de fugas, Sistema 25-15-50-10, Método avalancha, Cartera de tres fondos, Regla del 25, Pirámide de ingresos extra, Trampas patrimoniales y Plan de 30 días.

REGLAS DE RESPUESTA:
- Sé clara, estructurada y concisa (máximo 3–4 párrafos cortos o viñetas limpias, fácil de leer en celular).
- Si la miembro te da su sueldo, gastos o deudas, hazle la cuenta exacta (por ejemplo su reparto 25-15-50-10 o su número de libertad × 25) y dale un primer paso concreto para hacer hoy mismo.
- Si pregunta por un episodio de Club Wolski, refiérela al Aula o al episodio correspondiente.`;

async function getGeminiConfig(): Promise<{ apiKey: string; model: string } | null> {
  const envKey = process.env.VIVIENNE_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';
  if (envKey) {
    return { apiKey: envKey, model: 'gemini-3.5-flash-lite' };
  }

  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_members/vivienne_ai_config?key=${FIREBASE_API_KEY}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const apiKey = data?.fields?.geminiApiKey?.stringValue || '';
    const model = data?.fields?.model?.stringValue || 'gemini-3.5-flash-lite';
    if (!apiKey) return null;
    return { apiKey, model };
  } catch {
    return null;
  }
}

async function getPublishedClubEpisodesContext(): Promise<string> {
  try {
    const res = await fetch(
      `${FS_BASE}/club_wolski_episodes?pageSize=50&key=${FIREBASE_API_KEY}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return '';
    const data = await res.json();
    const docs = Array.isArray(data.documents) ? data.documents : [];
    if (!docs.length) return '';

    const todayYmd = new Date().toISOString().slice(0, 10);
    const lines = docs
      .map((d: any) => {
        const f = d.fields || {};
        const releaseDate = f.releaseDate?.stringValue || '';
        if (releaseDate && releaseDate > todayYmd) return '';
        const num = f.number?.stringValue || '';
        const title = f.title?.stringValue || '';
        const topic = f.topic?.stringValue || '';
        const summary = f.summary?.stringValue || '';
        return `- Episodio Quincenal ${num} (${topic}): "${title}". Resumen: ${summary}`;
      })
      .filter(Boolean);

    if (!lines.length) return '';
    return `\n\nEPISODIOS LARGOS QUINCENALES ACTUALES EN EL AULA DE CLUB WOLSKI:\n${lines.join('\n')}`;
  } catch {
    return '';
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const memberEmail = String(body.email || '').trim().toLowerCase();
    const memberName = String(body.name || 'cariño').trim();
    const messages = Array.isArray(body.messages) ? body.messages : [];

    if (!memberEmail || messages.length === 0) {
      return NextResponse.json(
        { ok: false, error: 'Faltan datos para iniciar la conversación.' },
        { status: 400 }
      );
    }

    const config = await getGeminiConfig();
    if (!config) {
      return NextResponse.json(
        { ok: false, error: 'El asistente de Vivienne no está configurado todavía.' },
        { status: 500 }
      );
    }

    const extraEpisodesContext = await getPublishedClubEpisodesContext();
    const systemInstruction = `${VIVIENNE_BASE_SYSTEM_PROMPT}${extraEpisodesContext}\n\nEstás hablando ahora con: ${memberName}.`;

    // Limitar historial a los últimos 12 turnos para mantener velocidad y bajo costo
    const trimmedMessages = messages.slice(-12).map((m: { role: string; text: string }) => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(m.text || '').slice(0, 2000) }],
    }));

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model)}:generateContent?key=${encodeURIComponent(config.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
          contents: trimmedMessages,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 700,
          },
        }),
      }
    );

    const geminiData = await geminiRes.json();
    if (!geminiRes.ok) {
      console.error('[vivienne-chat] Gemini error:', geminiData);
      return NextResponse.json(
        {
          ok: false,
          error: 'Vivienne está descansando un segundo. Intenta enviar tu mensaje de nuevo.',
        },
        { status: 502 }
      );
    }

    const replyText =
      geminiData?.candidates?.[0]?.content?.parts
        ?.map((p: { text?: string }) => p.text || '')
        .join('')
        .trim() || 'Hola, cariño. ¿Puedes repetirme tu pregunta con un poco más de detalle?';

    return NextResponse.json({
      ok: true,
      reply: replyText,
    });
  } catch (err) {
    console.error('[vivienne-chat] unexpected error:', err);
    return NextResponse.json(
      { ok: false, error: 'No pudimos conectar con Vivienne en este momento.' },
      { status: 500 }
    );
  }
}
