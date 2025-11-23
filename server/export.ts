import type { CurriculumData } from "@shared/schema";

export function exportToJSON(data: CurriculumData): string {
  return JSON.stringify(data, null, 2);
}

export function exportToCSV(data: CurriculumData): string {
  const lines: string[] = [];

  // Header row
  lines.push("Section,Key,Value");

  // Basic information
  lines.push(`Metadata,URL,"${escapeCSV(data.url)}"`);
  if (data.subject) {
    lines.push(`Metadata,Subject,"${escapeCSV(data.subject)}"`);
  }
  if (data.yearLevel) {
    lines.push(`Metadata,Year Level,"${escapeCSV(data.yearLevel)}"`);
  }
  if (data.metadata?.title) {
    lines.push(`Metadata,Title,"${escapeCSV(data.metadata.title)}"`);
  }
  if (data.metadata?.strand) {
    lines.push(`Metadata,Strand,"${escapeCSV(data.metadata.strand)}"`);
  }
  if (data.metadata?.substrand) {
    lines.push(`Metadata,Substrand,"${escapeCSV(data.metadata.substrand)}"`);
  }
  if (data.metadata?.scrapedAt) {
    lines.push(`Metadata,Scraped At,"${escapeCSV(data.metadata.scrapedAt)}"`);
  }

  lines.push(""); // Empty line for separation

  // Content Descriptions
  if (data.contentDescriptions && data.contentDescriptions.length > 0) {
    lines.push("Content Descriptions,Code,Description");
    data.contentDescriptions.forEach((content) => {
      lines.push(`Content Description,"${escapeCSV(content.code)}","${escapeCSV(content.description)}"`);
      if (content.elaborations && content.elaborations.length > 0) {
        content.elaborations.forEach((elaboration) => {
          lines.push(`Elaboration,"","${escapeCSV(elaboration)}"`);
        });
      }
    });
    lines.push(""); // Empty line for separation
  }

  // Achievement Standards
  if (data.achievementStandards && data.achievementStandards.length > 0) {
    lines.push("Achievement Standards,Level,Description");
    data.achievementStandards.forEach((standard) => {
      lines.push(`Achievement Standard,"${escapeCSV(standard.level)}","${escapeCSV(standard.description)}"`);
    });
  }

  return lines.join("\n");
}

function escapeCSV(value: string): string {
  if (typeof value !== "string") return "";
  // Escape quotes by doubling them and handle line breaks
  return value.replace(/"/g, '""').replace(/\n/g, " ").replace(/\r/g, "");
}
