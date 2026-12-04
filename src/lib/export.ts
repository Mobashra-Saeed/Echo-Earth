import { jsPDF } from "jspdf";
import type { AppState, PersonaType } from "../types";

const PERSONA_LABELS: Record<PersonaType, string> = {
  citizen: "Citizen Perspective",
  government: "Government Perspective",
  business: "Business Perspective",
  scientist: "Scientist Perspective",
};

const CONFIDENCE_FILL: Record<string, [number, number, number]> = {
  optimistic: [16, 185, 129], // emerald-500
  contested: [245, 158, 11], // amber-500
  adversarial: [239, 68, 68], // red-500
};

const PAGE_W_MM = 210;
const MARGIN = 16;
const CONTENT_W = PAGE_W_MM - MARGIN * 2;
const PAGE_BOTTOM = 275;
const HEADER_BAND_H = 34;

const FONT_COLOR = "#1e293b";
const MUTED_COLOR = "#64748b";
const PRIMARY_COLOR = "#0d9488";
const PRIMARY_RGB: [number, number, number] = [13, 148, 136];
const PRIMARY_TINT_RGB: [number, number, number] = [236, 253, 250];

function formatDate(): string {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date());
}

export function buildReportText(state: AppState): string {
  const scenario = state.scenarios.find(
    (s) => s.id === state.selectedScenarioId
  );
  if (!scenario) return "No scenario selected.";

  const lines: string[] = [];
  lines.push("━".repeat(50));
  lines.push("  ECHOEARTH AI — DECISION REPORT");
  lines.push(`  Generated: ${formatDate()}`);
  lines.push("━".repeat(50));
  lines.push("");
  lines.push("DECISION");
  lines.push("─".repeat(50));
  lines.push(`  ${state.decision}`);
  lines.push("");
  lines.push("SELECTED SCENARIO");
  lines.push("─".repeat(50));
  lines.push(`  ${scenario.title}`);
  lines.push(`  Confidence: ${scenario.confidenceLabel.toUpperCase()}`);
  lines.push("");
  lines.push(`  ${scenario.narrative}`);
  lines.push("");
  lines.push("  Assumptions:");
  scenario.assumptions.forEach((a, i) => {
    lines.push(`    ${i + 1}. ${a}`);
  });
  lines.push("");

  lines.push("PERSONA PERSPECTIVES");
  lines.push("─".repeat(50));
  lines.push("");

  (Object.entries(state.histories) as [PersonaType, typeof state.histories[PersonaType]][]).forEach(
    ([persona, messages]) => {
      if (messages.length === 0) {
        lines.push(`  ${PERSONA_LABELS[persona]}: No conversation recorded.`);
        lines.push("");
        return;
      }

      lines.push(`  ${PERSONA_LABELS[persona]}:`);
      messages.forEach((m) => {
        const sender = m.role === "user" ? "You" : PERSONA_LABELS[persona];
        lines.push(`    ${sender}: ${m.content}`);
      });
      lines.push("");
    }
  );

  lines.push("━".repeat(50));
  lines.push("  Generated with EchoEarth AI");
  lines.push("━".repeat(50));

  return lines.join("\n");
}

export async function copyReportToClipboard(state: AppState): Promise<void> {
  const text = buildReportText(state);
  await navigator.clipboard.writeText(text);
}

export function downloadPDF(state: AppState): void {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  let y = HEADER_BAND_H + 14;

  function drawHeaderBand(isFirstPage: boolean) {
    if (isFirstPage) {
      doc.setFillColor(...PRIMARY_RGB);
      doc.rect(0, 0, PAGE_W_MM, HEADER_BAND_H, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(19);
      doc.setTextColor("#ffffff");
      doc.text("EchoEarth AI", MARGIN, 16);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10.5);
      doc.setTextColor(230, 250, 247);
      doc.text("Decision Report", MARGIN, 23);

      doc.setFontSize(8.5);
      doc.setTextColor(200, 235, 230);
      doc.text(`Generated ${formatDate()}`, MARGIN, 29);
    } else {
      doc.setFillColor(...PRIMARY_RGB);
      doc.rect(0, 0, PAGE_W_MM, 10, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor("#ffffff");
      doc.text("EchoEarth AI — Decision Report", MARGIN, 6.5);
    }
  }

  function newPage() {
    doc.addPage();
    drawHeaderBand(false);
    y = 20;
  }

  function ensureSpace(needed: number) {
    if (y + needed > PAGE_BOTTOM) newPage();
  }

  function renderText(
    text: string,
    size: number,
    color: string,
    isBold = false,
    indent = 0,
  ) {
    doc.setFont("helvetica", isBold ? "bold" : "normal");
    doc.setFontSize(size);
    doc.setTextColor(color);

    const maxW = CONTENT_W - indent;
    const lines = doc.splitTextToSize(text, maxW);

    lines.forEach((line: string) => {
      ensureSpace(size * 0.5);
      doc.text(line, MARGIN + indent, y);
      y += size * 0.48;
    });
  }

  function sectionHeading(text: string) {
    ensureSpace(14);
    doc.setFillColor(...PRIMARY_RGB);
    doc.rect(MARGIN, y - 3.6, 3, 5, "F");
    renderText(text, 12.5, FONT_COLOR, true, 6);
    y += 3;
  }

  function divider() {
    ensureSpace(6);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(MARGIN, y, PAGE_W_MM - MARGIN, y);
    y += 6;
  }

  function spacer(mm = 2) {
    y += mm;
  }

  function confidencePill(label: string) {
    const fill = CONFIDENCE_FILL[label] ?? [148, 163, 184];
    const text = label.toUpperCase();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    const textW = doc.getTextWidth(text);
    const pillW = textW + 8;
    const pillH = 6;

    ensureSpace(pillH + 2);
    doc.setFillColor(fill[0], fill[1], fill[2]);
    doc.roundedRect(MARGIN, y - 4.4, pillW, pillH, 1.5, 1.5, "F");
    doc.setTextColor("#ffffff");
    doc.text(text, MARGIN + 4, y);
    y += pillH + 2;
  }

  drawHeaderBand(true);

  sectionHeading("Decision");
  spacer(1);
  renderText(state.decision, 11, FONT_COLOR, false, 6);
  spacer(5);
  divider();

  const scenario = state.scenarios.find(
    (s) => s.id === state.selectedScenarioId,
  );
  if (scenario) {
    sectionHeading("Selected Scenario");
    spacer(1);
    renderText(scenario.title, 13, PRIMARY_COLOR, true, 6);
    spacer(1.5);
    confidencePill(scenario.confidenceLabel);
    spacer(1);
    renderText(scenario.narrative, 10, "#334155", false, 6);
    spacer(3);
    renderText("Assumptions", 10, FONT_COLOR, true, 6);
    spacer(1);
    scenario.assumptions.forEach((a) => {
      ensureSpace(6);
      doc.setFillColor(...PRIMARY_RGB);
      doc.circle(MARGIN + 8, y - 1.3, 0.8, "F");
      renderText(a, 9.5, "#334155", false, 12);
      spacer(0.5);
    });
    spacer(4);
    divider();
  }

  sectionHeading("Persona Perspectives");
  spacer(2);

  (
    Object.entries(state.histories) as [
      PersonaType,
      typeof state.histories[PersonaType],
    ][]
  ).forEach(([persona, messages]) => {
    if (messages.length === 0) {
      renderText(
        `${PERSONA_LABELS[persona]} — No conversation recorded.`,
        9.5,
        MUTED_COLOR,
        false,
        6,
      );
      spacer(2);
      return;
    }

    ensureSpace(12);
    doc.setFillColor(...PRIMARY_TINT_RGB);
    doc.roundedRect(MARGIN, y - 4.4, CONTENT_W, 8, 1.5, 1.5, "F");
    renderText(PERSONA_LABELS[persona], 10.5, PRIMARY_COLOR, true, 4);
    spacer(3);

    messages.forEach((m) => {
      const prefix = m.role === "user" ? "You: " : "";
      const color = m.role === "user" ? PRIMARY_COLOR : "#334155";
      renderText(`${prefix}${m.content}`, 9.5, color, false, 6);
      spacer(1);
    });
    spacer(4);
  });

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...PRIMARY_RGB);
    doc.setLineWidth(0.4);
    doc.line(MARGIN, 285, PAGE_W_MM - MARGIN, 285);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(PRIMARY_COLOR);
    doc.text("Generated with EchoEarth AI", MARGIN, 290);
    doc.setTextColor("#94a3b8");
    doc.text(`Page ${i} of ${totalPages}`, PAGE_W_MM - MARGIN, 290, {
      align: "right",
    });
  }

  doc.save("echoearth-decision-report.pdf");
}