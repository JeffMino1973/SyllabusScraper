import { z } from "zod";

// Curriculum Data Schema
export const curriculumDataSchema = z.object({
  url: z.string().url(),
  jurisdiction: z.string().optional(), // e.g., "Australian Curriculum", "NSW", "VIC", "QLD", etc.
  subject: z.string().optional(),
  yearLevel: z.string().optional(),
  contentDescriptions: z.array(z.object({
    code: z.string(),
    description: z.string(),
    elaborations: z.array(z.string()).optional(),
  })).optional(),
  achievementStandards: z.array(z.object({
    level: z.string(),
    description: z.string(),
  })).optional(),
  metadata: z.object({
    title: z.string().optional(),
    strand: z.string().optional(),
    substrand: z.string().optional(),
    scrapedAt: z.string().optional(),
  }).optional(),
  rawData: z.any().optional(),
});

export const scrapeRequestSchema = z.object({
  url: z.string().optional(),
  jurisdiction: z.string().optional(),
  subject: z.string().optional(),
  stage: z.string().optional(),
}).refine(
  (data) => {
    if (data.url && data.url.trim().length > 0) {
      try {
        new URL(data.url);
        return true;
      } catch {
        return false;
      }
    }
    return data.jurisdiction && data.subject;
  },
  {
    message: "Either provide a valid URL or select jurisdiction and subject",
    path: ["url"],
  }
);

export const exportRequestSchema = z.object({
  format: z.enum(["json", "csv"]),
  data: curriculumDataSchema,
});

export type CurriculumData = z.infer<typeof curriculumDataSchema>;
export type ScrapeRequest = z.infer<typeof scrapeRequestSchema>;
export type ExportRequest = z.infer<typeof exportRequestSchema>;

// Response types
export type ScrapeResponse = {
  success: boolean;
  data?: CurriculumData;
  error?: string;
};

export type ExportResponse = {
  success: boolean;
  filename?: string;
  content?: string;
  error?: string;
};
