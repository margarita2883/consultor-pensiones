import axios from "axios";
import * as cheerio from "cheerio";
import { ScrapedContent } from "@/types";

const SOURCES = [
  {
    url: "https://www.spensiones.cl/portal/orientacion/596/w3-propertyvalue-6067.html",
    title: "Superintendencia de Pensiones - Reforma Previsional",
  },
  {
    url: "https://www.previsionsocial.gob.cl/sps/reforma-previsional/",
    title: "Ministerio de Previsión Social - Reforma",
  },
  {
    url: "https://reformaprevisional.gob.cl",
    title: "Sitio Oficial Reforma Previsional Chile",
  },
];

async function fetchPage(url: string): Promise<string> {
  const response = await axios.get(url, {
    timeout: 10000,
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; PensionConsultorBot/1.0; +https://consultor-pensiones.cl)",
      Accept: "text/html,application/xhtml+xml",
      "Accept-Language": "es-CL,es;q=0.9",
    },
  });
  return response.data;
}

function extractText(html: string): string {
  const $ = cheerio.load(html);
  $("script, style, nav, footer, header, .menu, .sidebar, .ads").remove();
  const text = $("main, article, .content, .reforma, body")
    .first()
    .text()
    .replace(/\s+/g, " ")
    .trim();
  return text.slice(0, 3000);
}

// Static knowledge about the reform as fallback/supplement
const REFORMA_CONOCIMIENTO_BASE = `
## REFORMA PREVISIONAL CHILE - Ley 21.735

### DATOS GENERALES:
- Aprobada por el Congreso el 29 de enero de 2025
- Promulgada por el Presidente Gabriel Boric
- Publicada en el Diario Oficial el 26 de marzo de 2025
- Fuentes: spensiones.cl, bcn.cl/leychile (idNorma=1212060), previsionsocial.gob.cl

### PUNTOS CLAVE DE LA REFORMA:

**1. NUEVO APORTE DEL EMPLEADOR (7% adicional):**
- Se crea un aporte adicional del EMPLEADOR de un 7% del salario imponible
- NO descuenta del sueldo del trabajador dependiente
- Implementación gradual: parte en 1% en agosto 2025, sube hasta 7% en agosto 2033
- Cronograma aproximado: agosto 2025 (1%), luego incrementos anuales hasta llegar al 7% en 2033
- La cotización del trabajador se mantiene en 10% (sin cambios para el empleado)

**2. DISTRIBUCIÓN DEL 7% ADICIONAL DEL EMPLEADOR:**
- 6% va directamente a la cuenta individual del trabajador en su AFP
- 1% va al Fondo Autónomo de Protección Previsional (FAPP), que financia beneficios del sistema de seguridad social

**3. FONDO AUTÓNOMO DE PROTECCIÓN PREVISIONAL (FAPP):**
- Es un fondo público autónomo, NO una AFP ni administradora de pensiones
- Financia los beneficios del nuevo sistema de seguridad social (Seguro Social Previsional)
- No reemplaza a las AFP; las AFPs siguen administrando las cuentas individuales

**4. SEGURO SOCIAL PREVISIONAL:**
- Nuevo componente solidario creado por la ley
- Beneficios comienzan en enero de 2026
- Incluye compensación por expectativa de vida para mujeres (ver punto 6)

**5. PENSIÓN GARANTIZADA UNIVERSAL (PGU):**
- La PGU aumenta gradualmente hasta $250.000 mensuales
- Aumento por tramos etarios:
  - Septiembre 2025: personas de 82 años o más
  - Septiembre 2026: personas de 75 años o más
  - Septiembre 2027: personas de 65 años o más
- Requisitos vigentes: 65 años de edad, 20 años de residencia en Chile, no tener pensión de vejez sobre el límite establecido

**6. MUJERES Y PENSIONES:**
- Compensación por Expectativa de Vida: las mujeres recibirán una compensación para equiparar su pensión a la de un hombre con el mismo ahorro y edad de jubilación (inicio enero 2026)
- Esta medida busca reducir la brecha de género en las pensiones
- La edad de jubilación se mantiene: 60 años para mujeres, 65 para hombres

**7. SEGURO DE LAGUNAS PREVISIONALES:**
- Nuevo seguro que cubre períodos sin cotización (lagunas previsionales)
- Vigencia desde el 1 de mayo de 2025

**8. AFP - CAMBIOS AL SISTEMA:**
- Se mantiene el sistema de capitalización individual (AFP)
- Las AFP actuales continúan: Capital, Cuprum, Habitat, Planvital, ProVida, Uno
- A partir de 2027 pueden ingresar nuevos tipos de administradores al mercado
- No se crea una AFP estatal; el FAPP es un fondo, no una administradora

**9. TRABAJADORES INDEPENDIENTES:**
- El aporte adicional del 7% del empleador NO aplica para trabajadores independientes
- Los independientes pueden realizar aportes voluntarios al sistema de seguridad social desde agosto 2025
- La obligatoriedad de cotizar para independientes (boletas de honorarios) continúa según normativa previa

**10. CRONOGRAMA GENERAL DE IMPLEMENTACIÓN:**
- 1 mayo 2025: Entra en vigencia el Seguro de Lagunas
- 1 agosto 2025: Comienza el aporte del empleador (primer 1%)
- Septiembre 2025: Primer aumento de PGU (personas 82+ años)
- Enero 2026: Comienzan beneficios del Seguro Social Previsional
- Septiembre 2026: Segundo aumento de PGU (personas 75+ años)
- 1 abril 2027: Implementación completa del sistema
- Septiembre 2027: Tercer aumento de PGU (personas 65+ años)
- Agosto 2033: El aporte del empleador alcanza el 7% definitivo

**11. FACTORES QUE AFECTAN TU PENSIÓN:**
- Saldo acumulado en AFP
- Edad de jubilación (65 hombres, 60 mujeres)
- Tablas de mortalidad
- Modalidad: retiro programado o renta vitalicia
- PGU como complemento (hasta $250.000)
- Años cotizados y lagunas previsionales

**12. PENSIONES DE REFERENCIA (2025):**
- PGU vigente: $214.296 mensuales (antes del aumento por reforma)
- Con la reforma la PGU llegará a $250.000 según el tramo etario

FUENTES OFICIALES: Superintendencia de Pensiones (spensiones.cl), Biblioteca del Congreso Nacional (bcn.cl), Ministerio de Previsión Social (previsionsocial.gob.cl), ChileAtiende
`;

export async function scrapeReformaInfo(): Promise<string> {
  const scraped: ScrapedContent[] = [];

  for (const source of SOURCES) {
    try {
      const html = await fetchPage(source.url);
      const text = extractText(html);
      if (text.length > 200) {
        scraped.push({
          source: source.url,
          title: source.title,
          content: text,
        });
      }
    } catch {
      // Fuente no disponible, continuamos
    }
  }

  let result = REFORMA_CONOCIMIENTO_BASE;

  if (scraped.length > 0) {
    result += "\n\n## INFORMACIÓN ADICIONAL SCRAPEADA:\n";
    for (const item of scraped) {
      result += `\n### ${item.title}\nFuente: ${item.source}\n${item.content.slice(0, 1500)}\n`;
    }
  }

  return result;
}
