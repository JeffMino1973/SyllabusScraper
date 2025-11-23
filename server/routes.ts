import type { Express } from "express";
import { createServer, type Server } from "http";
import { scrapeAustralianCurriculum } from "./scraper";
import { exportToJSON, exportToCSV } from "./export";
import { scrapeRequestSchema, exportRequestSchema } from "@shared/schema";
import { isValidAustralianCurriculumUrl } from "./jurisdictions";
import { constructCurriculumUrl, getSupportedJurisdictionsForUrlConstruction } from "./url-constructor";

export async function registerRoutes(app: Express): Promise<Server> {
  // Scrape endpoint
  app.post("/api/scrape", async (req, res) => {
    try {
      const validatedData = scrapeRequestSchema.parse(req.body);
      
      let urlToScrape: string;
      
      // Check if URL was provided directly
      if (validatedData.url && validatedData.url.trim().length > 0) {
        urlToScrape = validatedData.url;
        
        // Validate that it's an Australian Curriculum URL (any state/territory)
        if (!isValidAustralianCurriculumUrl(urlToScrape)) {
          return res.status(400).json({
            success: false,
            error: "Please provide a URL from an Australian curriculum website (Federal, State, or Territory curriculum site)",
          });
        }
      } 
      // Otherwise, user selected from dropdowns
      else if (validatedData.jurisdiction && validatedData.subject) {
        const constructedUrl = constructCurriculumUrl(
          validatedData.jurisdiction,
          validatedData.subject,
          validatedData.stage
        );
        
        if (!constructedUrl) {
          const supportedJurisdictions = getSupportedJurisdictionsForUrlConstruction();
          return res.status(400).json({
            success: false,
            error: `URL construction is currently supported for: ${supportedJurisdictions.join(', ')}. For other jurisdictions, please enter a direct URL.`,
          });
        }
        
        urlToScrape = constructedUrl;
      } 
      else {
        return res.status(400).json({
          success: false,
          error: "Please either provide a URL or select jurisdiction and subject",
        });
      }

      const data = await scrapeAustralianCurriculum(urlToScrape);

      return res.json({
        success: true,
        data,
      });
    } catch (error) {
      console.error("Scraping error:", error);
      
      // Return 400 for validation errors, 500 for server errors
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({
          success: false,
          error: "Invalid request data",
        });
      }
      
      return res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to scrape the URL",
      });
    }
  });

  // Export endpoint
  app.post("/api/export", async (req, res) => {
    try {
      const validatedData = exportRequestSchema.parse(req.body);
      const { format, data } = validatedData;

      let content: string;
      let filename: string;

      if (format === "json") {
        content = exportToJSON(data);
        filename = `curriculum-data-${Date.now()}.json`;
      } else {
        content = exportToCSV(data);
        filename = `curriculum-data-${Date.now()}.csv`;
      }

      return res.json({
        success: true,
        content,
        filename,
      });
    } catch (error) {
      console.error("Export error:", error);
      
      // Return 400 for validation errors, 500 for server errors
      if (error instanceof Error && error.name === "ZodError") {
        return res.status(400).json({
          success: false,
          error: "Invalid export request data",
        });
      }
      
      return res.status(500).json({
        success: false,
        error: error instanceof Error ? error.message : "Failed to export data",
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
