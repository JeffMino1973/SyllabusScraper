// URL Construction for Australian Curriculum Jurisdictions

// Jurisdiction-specific subject mappings (handles special naming conventions)
const SUBJECT_MAPPINGS: Record<string, Record<string, string>> = {
  AC: {
    "english": "english",
    "mathematics": "mathematics",
    "science": "science",
    "humanities-and-social-sciences-hass": "humanities-and-social-sciences",
    "the-arts": "the-arts",
    "technologies": "technologies",
    "health-and-physical-education": "health-and-physical-education",
    "languages": "languages",
  },
  NSW: {
    "english": "english/english-k-10-2022",
    "mathematics": "mathematics/mathematics-k-10",
    "science-and-technology": "science-technology/science-technology-k-6",
    "human-society-and-its-environment-hsie": "hsie/hsie-k-6",
    "creative-arts": "creative-arts/creative-arts-k-6",
    "personal-development-health-and-physical-education-pdhpe": "pdhpe/pdhpe-k-10",
    "languages": "languages",
  },
  VIC: {
    "english": "english",
    "mathematics": "mathematics",
    "science": "science",
    "humanities": "humanities",
    "the-arts": "the-arts",
    "technologies": "technologies",
    "health-and-physical-education": "health-and-physical-education",
    "languages": "languages",
  },
  QLD: {
    "english": "english",
    "mathematics": "mathematics",
    "science": "science",
    "humanities-and-social-sciences": "humanities-and-social-sciences",
    "the-arts": "the-arts",
    "technologies": "technologies",
    "health-and-physical-education": "health-and-physical-education",
    "languages": "languages",
  },
};

// Clean subject string for URL construction
function cleanSubjectSlug(subject: string): string {
  return subject
    .toLowerCase()
    .replace(/[(),]/g, '') // Remove parentheses and commas
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/--+/g, '-') // Replace multiple hyphens with single
    .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
}

export function constructCurriculumUrl(
  jurisdictionCode: string,
  subject: string,
  stage?: string
): string | null {
  const cleanedSubject = cleanSubjectSlug(subject);
  const subjectMappings = SUBJECT_MAPPINGS[jurisdictionCode];
  
  if (!subjectMappings) {
    return null; // Jurisdiction not supported
  }
  
  const subjectPath = subjectMappings[cleanedSubject];
  
  if (!subjectPath) {
    return null;
  }
  
  // Australian Curriculum (Federal)
  if (jurisdictionCode === "AC") {
    const baseUrl = "https://v9.australiancurriculum.edu.au/f-10-curriculum/learning-areas";
    if (stage) {
      return `${baseUrl}/${subjectPath}/${stage}`;
    }
    return `${baseUrl}/${subjectPath}`;
  }
  
  // New South Wales
  if (jurisdictionCode === "NSW") {
    const baseUrl = "https://curriculum.nsw.edu.au/learning-areas";
    if (stage) {
      return `${baseUrl}/${subjectPath}/content/${stage}`;
    }
    return `${baseUrl}/${subjectPath}`;
  }
  
  // Victoria
  if (jurisdictionCode === "VIC") {
    const baseUrl = "https://victoriancurriculum.vcaa.vic.edu.au";
    if (stage) {
      return `${baseUrl}/${subjectPath}/curriculum/f-10#${stage}`;
    }
    return `${baseUrl}/${subjectPath}/curriculum/f-10`;
  }
  
  // Queensland  
  if (jurisdictionCode === "QLD") {
    const baseUrl = "https://www.qcaa.qld.edu.au/p-10/aciq/curriculum";
    if (stage) {
      return `${baseUrl}/${subjectPath}/${stage}`;
    }
    return `${baseUrl}/${subjectPath}`;
  }
  
  return null;
}

export function getSupportedJurisdictionsForUrlConstruction(): string[] {
  return ["AC", "NSW", "VIC", "QLD"];
}
