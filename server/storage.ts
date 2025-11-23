// Storage interface for curriculum scraper
// This app doesn't require persistent storage as it scrapes data on-demand
// Storage interface kept minimal for future extensions

export interface IStorage {
  // Add storage methods here if needed for caching scraped data
}

export class MemStorage implements IStorage {
  constructor() {
    // Initialize storage if needed
  }
}

export const storage = new MemStorage();
