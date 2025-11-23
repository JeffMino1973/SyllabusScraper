import axios from "axios";
import * as cheerio from "cheerio";
import type { CurriculumData } from "@shared/schema";
import { detectJurisdiction } from "./jurisdictions";

export async function scrapeAustralianCurriculum(url: string): Promise<CurriculumData> {
  try {
    // Detect jurisdiction
    const jurisdiction = detectJurisdiction(url);
    
    // Fetch the HTML content
    const response = await axios.get(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      timeout: 30000,
    });

    const html = response.data;
    const $ = cheerio.load(html);

    // Extract metadata
    const title = $("h1").first().text().trim() || $("title").text().trim();
    
    // Try to extract subject from URL or page content
    const urlParts = url.toLowerCase().split("/");
    const subjectIndex = urlParts.indexOf("learning-areas");
    const subject = subjectIndex !== -1 && urlParts[subjectIndex + 1]
      ? urlParts[subjectIndex + 1].replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase())
      : extractSubjectFromPage($);

    // Try to extract year level from URL or page content
    const yearLevelIndex = urlParts.findIndex(part => part.startsWith("year-") || part.match(/^(foundation|f)$/i));
    const yearLevel = yearLevelIndex !== -1
      ? urlParts[yearLevelIndex].replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase())
      : extractYearLevelFromPage($);

    // Extract strand and substrand
    const strand = extractStrand($);
    const substrand = extractSubstrand($);

    // Extract content descriptions (with jurisdiction awareness)
    const contentDescriptions = extractContentDescriptions($, jurisdiction?.code);

    // Extract achievement standards (with jurisdiction awareness)
    const achievementStandards = extractAchievementStandards($, jurisdiction?.code);

    return {
      url,
      jurisdiction: jurisdiction?.name || "Unknown",
      subject: subject || undefined,
      yearLevel: yearLevel || undefined,
      contentDescriptions: contentDescriptions.length > 0 ? contentDescriptions : undefined,
      achievementStandards: achievementStandards.length > 0 ? achievementStandards : undefined,
      metadata: {
        title: title || undefined,
        strand: strand || undefined,
        substrand: substrand || undefined,
        scrapedAt: new Date().toISOString(),
      },
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        throw new Error("Page not found. Please check the URL and try again.");
      } else if (error.code === "ENOTFOUND") {
        throw new Error("Unable to reach the website. Please check your internet connection.");
      } else if (error.code === "ETIMEDOUT") {
        throw new Error("Request timed out. The server took too long to respond.");
      }
    }
    throw new Error("Failed to scrape the URL. Please ensure it's a valid Australian Curriculum page.");
  }
}

function extractSubjectFromPage($: cheerio.CheerioAPI): string | null {
  // Try common selectors for subject information
  const subjectSelectors = [
    ".learning-area-title",
    ".subject-title",
    '[class*="subject"]',
    '[data-subject]',
  ];

  for (const selector of subjectSelectors) {
    const text = $(selector).first().text().trim();
    if (text) return text;
  }

  return null;
}

function extractYearLevelFromPage($: cheerio.CheerioAPI): string | null {
  // Try common selectors for year level
  const yearSelectors = [
    ".year-level",
    '[class*="year"]',
    '[data-year]',
  ];

  for (const selector of yearSelectors) {
    const text = $(selector).first().text().trim();
    if (text && /year|foundation/i.test(text)) return text;
  }

  return null;
}

function extractStrand($: cheerio.CheerioAPI): string | null {
  const strandSelectors = [
    ".strand-title",
    '[class*="strand"]',
    ".breadcrumb a:contains('Strand')",
  ];

  for (const selector of strandSelectors) {
    const text = $(selector).first().text().trim();
    if (text) return text;
  }

  return null;
}

function extractSubstrand($: cheerio.CheerioAPI): string | null {
  const substrandSelectors = [
    ".substrand-title",
    '[class*="substrand"]',
  ];

  for (const selector of substrandSelectors) {
    const text = $(selector).first().text().trim();
    if (text) return text;
  }

  return null;
}

function extractContentDescriptions($: cheerio.CheerioAPI, jurisdictionCode?: string): Array<{
  code: string;
  description: string;
  elaborations?: string[];
}> {
  const contentDescriptions: Array<{
    code: string;
    description: string;
    elaborations?: string[];
  }> = [];

  // Jurisdiction-specific extraction logic
  if (jurisdictionCode === "NSW") {
    // NSW has a unique structure with outcomes and content groups
    // Structure: Heading -> Outcome Code (e.g., EN3-OLC-01) -> Description -> Subheading -> Content points
    const navigationTerms = [
      "overview", "rationale", "aim", "outcomes", "content", "assessment", 
      "glossary", "teaching", "learning", "stage 1", "stage 2", "stage 3", 
      "stage 4", "stage 5", "early stage", "download", "file type", "file size",
      "loading", "expand", "close message", "give us your feedback",
      "learning areas", "stages", "about", "search", "select a language",
      "view side-by-side", "no results found", "cancel", "done"
    ];
    
    let currentOutcomeCode: string | null = null;
    
    $("ul li, ol li").each((_, element) => {
      const $li = $(element);
      const text = $li.text().trim();
      const lowerText = text.toLowerCase();
      
      // Check if this is an outcome code (e.g., EN3-OLC-01, MA3-RQF-01)
      const outcomeCodeMatch = text.match(/^([A-Z]{2,}\d+-[A-Z]+-\d+)/);
      if (outcomeCodeMatch) {
        currentOutcomeCode = outcomeCodeMatch[1];
        return; // Skip to next item
      }
      
      // Skip if too short
      if (text.length < 60) return;
      
      // Skip if contains any navigation terms
      const hasNavTerm = navigationTerms.some(term => lowerText.includes(term));
      if (hasNavTerm) return;
      
      // Skip if has download links or is in a navigation structure
      if ($li.find("a[href*='/file/']").length > 0) return;
      if ($li.find("a").length > 1) return; // Multiple links suggests navigation
      
      // Skip if it looks like a table row or file listing
      if (text.includes("Word") || text.includes("PDF") || text.includes("KB") || text.includes("MB")) return;
      
      // Must start with a capital letter and contain some lowercase (actual content)
      if (!/^[A-Z]/.test(text) || !/[a-z]/.test(text)) return;
      
      // This is actual content - use the current outcome code
      contentDescriptions.push({
        code: currentOutcomeCode || `CD-${contentDescriptions.length + 1}`,
        description: text,
      });
    });
    
    if (contentDescriptions.length > 0) {
      return contentDescriptions;
    }
  }

  // Jurisdiction-specific selectors (for other jurisdictions)
  const jurisdictionSelectors: Record<string, string[]> = {
    VIC: [".curriculum-content", ".content-description", '[class*="curriculum"]'],
    QLD: [".descriptor", ".achievement-standard", '[class*="descriptor"]'],
  };

  // Generic selectors (fallback)
  const genericSelectors = [
    ".content-description",
    '[class*="content-description"]',
    ".cd-item",
    '[data-content-description]',
    ".learning-outcome",
    ".descriptor",
  ];

  // Use jurisdiction-specific selectors first, then fall back to generic
  const selectorsToTry = [
    ...(jurisdictionCode && jurisdictionSelectors[jurisdictionCode] ? jurisdictionSelectors[jurisdictionCode] : []),
    ...genericSelectors,
  ];

  let found = false;
  for (const selector of selectorsToTry) {
    const items = $(selector);
    if (items.length > 0) {
      items.each((_, element) => {
        const $el = $(element);
        const code = $el.find(".code, [class*='code'], strong:first, b:first").first().text().trim() ||
                     $el.attr("data-code") ||
                     $el.find("[class*='code']").first().text().trim();
        const description = $el.find(".description, [class*='description'], p").first().text().trim() ||
                           $el.text().replace(code, "").trim();
        
        // Extract elaborations if present
        const elaborations: string[] = [];
        $el.find(".elaboration, [class*='elaboration'], li").each((_, elab) => {
          const elabText = $(elab).text().trim();
          if (elabText && elabText !== description && elabText.length > 10) {
            elaborations.push(elabText);
          }
        });

        if ((code || description) && description.length > 10) {
          contentDescriptions.push({
            code: code || `CD-${contentDescriptions.length + 1}`,
            description: description || "No description available",
            elaborations: elaborations.length > 0 ? elaborations : undefined,
          });
          found = true;
        }
      });
      if (found && contentDescriptions.length > 0) break;
    }
  }

  // Fallback: look for any structured content that might be curriculum content
  if (contentDescriptions.length === 0) {
    $("article, .main-content, .curriculum-content, main").find("h3, h4, h5").each((index, element) => {
      const $heading = $(element);
      const code = $heading.text().trim();
      const $next = $heading.next();
      const description = $next.is("p, div") ? $next.text().trim() : "";
      
      if (code && description && description.length > 20) {
        contentDescriptions.push({
          code,
          description,
        });
      }
    });
  }

  return contentDescriptions;
}

function extractAchievementStandards($: cheerio.CheerioAPI, jurisdictionCode?: string): Array<{
  level: string;
  description: string;
}> {
  const achievementStandards: Array<{
    level: string;
    description: string;
  }> = [];

  // Jurisdiction-specific selectors
  const jurisdictionSelectors: Record<string, string[]> = {
    NSW: [".stage", ".grade-description", '[class*="stage"]'],
    VIC: [".level", ".progression-point", '[class*="level"]'],
    QLD: [".band", ".standard-descriptor", '[class*="band"]'],
  };

  // Generic selectors
  const genericSelectors = [
    ".achievement-standard",
    '[class*="achievement-standard"]',
    ".standard-item",
    '[data-achievement-standard]',
    ".grade-level",
    ".proficiency",
  ];

  const selectorsToTry = [
    ...(jurisdictionCode && jurisdictionSelectors[jurisdictionCode] ? jurisdictionSelectors[jurisdictionCode] : []),
    ...genericSelectors,
  ];

  let found = false;
  for (const selector of selectorsToTry) {
    const items = $(selector);
    if (items.length > 0) {
      items.each((_, element) => {
        const $el = $(element);
        const level = $el.find(".level, [class*='level'], strong:first, b:first").first().text().trim() ||
                     $el.attr("data-level");
        const description = $el.find(".description, [class*='description'], p").first().text().trim() ||
                           $el.text().replace(level || "", "").trim();

        if ((level || description) && description.length > 10) {
          achievementStandards.push({
            level: level || `Level ${achievementStandards.length + 1}`,
            description: description || "No description available",
          });
          found = true;
        }
      });
      if (found && achievementStandards.length > 0) break;
    }
  }

  // Fallback: look for tables that might contain achievement standards
  if (achievementStandards.length === 0) {
    $("table").each((_, table) => {
      const $table = $(table);
      const headerText = $table.find("th").text().toLowerCase();
      const hasStandardHeader = headerText.includes("achievement") ||
                                headerText.includes("standard") ||
                                headerText.includes("level") ||
                                headerText.includes("grade");
      
      if (hasStandardHeader) {
        $table.find("tbody tr").each((_, row) => {
          const $row = $(row);
          const cells = $row.find("td");
          if (cells.length >= 2) {
            const level = cells.eq(0).text().trim();
            const description = cells.eq(1).text().trim();
            if (level && description && description.length > 10) {
              achievementStandards.push({
                level,
                description,
              });
            }
          }
        });
      }
    });
  }

  return achievementStandards;
}
