// Australian Curriculum Jurisdictions

export interface Jurisdiction {
  code: string;
  name: string;
  domains: string[];
}

export const JURISDICTIONS: Jurisdiction[] = [
  {
    code: "AC",
    name: "Australian Curriculum",
    domains: ["australiancurriculum.edu.au", "v9.australiancurriculum.edu.au"],
  },
  {
    code: "NSW",
    name: "New South Wales",
    domains: ["educationstandards.nsw.edu.au", "curriculum.nsw.edu.au", "syllabus.nesa.nsw.edu.au"],
  },
  {
    code: "VIC",
    name: "Victoria",
    domains: ["victoriancurriculum.vcaa.vic.edu.au", "vcaa.vic.edu.au"],
  },
  {
    code: "QLD",
    name: "Queensland",
    domains: ["qcaa.qld.edu.au", "australiancurriculum.com.au"],
  },
  {
    code: "SA",
    name: "South Australia",
    domains: ["education.sa.gov.au"],
  },
  {
    code: "WA",
    name: "Western Australia",
    domains: ["k10outline.scsa.wa.edu.au", "scsa.wa.edu.au"],
  },
  {
    code: "TAS",
    name: "Tasmania",
    domains: ["tasc.tas.gov.au", "education.tas.gov.au"],
  },
  {
    code: "ACT",
    name: "Australian Capital Territory",
    domains: ["education.act.gov.au"],
  },
  {
    code: "NT",
    name: "Northern Territory",
    domains: ["education.nt.gov.au"],
  },
];

export function detectJurisdiction(url: string): Jurisdiction | null {
  try {
    const parsedUrl = new URL(url);
    const hostname = parsedUrl.hostname.toLowerCase();
    
    for (const jurisdiction of JURISDICTIONS) {
      for (const domain of jurisdiction.domains) {
        // Check if hostname matches domain or is a subdomain of it
        if (hostname === domain || hostname.endsWith('.' + domain)) {
          return jurisdiction;
        }
      }
    }
    
    return null;
  } catch (error) {
    // Invalid URL format
    return null;
  }
}

export function isValidAustralianCurriculumUrl(url: string): boolean {
  return detectJurisdiction(url) !== null;
}
