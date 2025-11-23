# Design Guidelines: Australian Curriculum Scraper Web App

## Design Approach

**Selected Approach:** Design System - Material Design inspired with clean data-focused aesthetics

**Rationale:** This is a utility-focused application prioritizing efficiency, data organization, and usability. The interface needs to handle complex curriculum data while maintaining clarity and ease of use.

---

## Core Design Elements

### Typography

**Font Family:** Inter (via Google Fonts CDN)

**Hierarchy:**
- **Page Title:** 2.5rem, font-bold (text-4xl)
- **Section Headers:** 1.875rem, font-semibold (text-3xl)
- **Subsection Headers:** 1.5rem, font-semibold (text-2xl)
- **Card Titles:** 1.25rem, font-medium (text-xl)
- **Body Text:** 1rem, font-normal (text-base)
- **Labels/Meta:** 0.875rem, font-medium (text-sm)
- **Helper Text:** 0.75rem, font-normal (text-xs)

### Layout System

**Spacing Units:** Use Tailwind units of **2, 4, 6, 8, and 12** for consistent rhythm
- Small gaps: `gap-2` (0.5rem)
- Standard padding: `p-4` or `p-6`
- Section spacing: `py-8` or `py-12`
- Large margins: `mb-8` or `mt-12`

**Container Strategy:**
- Main container: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- Form containers: `max-w-4xl`
- Data display: Full width within main container

---

## Component Library

### 1. Header/Navigation
- **Structure:** Full-width banner with app title, optional navigation links
- **Height:** `h-16` with centered content
- **Elements:** Logo/title (left), utility links (right) - e.g., "Documentation", "About"
- **Borders:** Bottom border for visual separation

### 2. URL Input Section (Hero Alternative)
- **Layout:** Centered, max-width container with prominent input area
- **Components:**
  - Large heading: "Scrape Australian Curriculum Data"
  - Description text explaining functionality
  - URL input field with label "Enter Curriculum Page URL"
  - Primary action button "Start Scraping"
  - Quick links to example URLs or common curriculum pages
- **Spacing:** `py-12` top/bottom padding

### 3. Input Forms
- **Text Inputs:**
  - Border: 2px solid, rounded corners `rounded-lg`
  - Padding: `px-4 py-3`
  - Full width with appropriate max-width
  - Focus state: thicker border, subtle shadow
  - Labels: Above input, `mb-2`
  
- **Buttons:**
  - Primary: Solid fill, `px-6 py-3`, `rounded-lg`, font-medium
  - Secondary: Outlined, same sizing
  - Height: `h-12` for consistency
  - Icons: Use Heroicons (CDN), placed left of text

### 4. Status/Loading Indicators
- **Progress Bar:** Linear, full-width within container, `h-2`, `rounded-full`
- **Status Messages:** Alert-style cards with icon + text
- **Spinner:** Centered, `h-8 w-8` for inline states

### 5. Data Display Cards
- **Structure:** Card-based layout for curriculum elements
- **Card Styling:**
  - Border: 1px, `rounded-xl`
  - Padding: `p-6`
  - Shadow: Subtle elevation `shadow-sm` with hover `shadow-md`
  - Grid layout: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`

- **Card Content:**
  - Header with icon + title
  - Key-value pairs for metadata (Subject, Year Level, etc.)
  - Content description in readable paragraphs
  - Dividers between sections within cards

### 6. Data Tables
- **Structure:** Responsive table for achievement standards/detailed data
- **Styling:**
  - Header row: Medium font weight, bottom border
  - Data rows: Padding `px-4 py-3`, alternating subtle background
  - Borders: Bottom borders for row separation
  - Hover state: Slight background change
- **Mobile:** Stack table data vertically using definition list pattern

### 7. Export Controls
- **Placement:** Sticky top toolbar when data is displayed
- **Components:**
  - "Export as JSON" button (secondary style)
  - "Export as CSV" button (secondary style)
  - Download icon (Heroicons: `arrow-down-tray`)
  - Grouped with `gap-2`

### 8. Empty/Error States
- **Empty State:**
  - Centered container with icon (Heroicons: `document-magnifying-glass`)
  - Heading: "No Data Yet"
  - Instructional text with clear next steps
  
- **Error State:**
  - Alert box with icon (Heroicons: `exclamation-triangle`)
  - Error message in readable text
  - Retry button

### 9. Footer
- **Content:** Links to Australian Curriculum official site, GitHub repo, terms
- **Layout:** Multi-column on desktop, stacked on mobile
- **Spacing:** `py-8` with top border

---

## Page Structure

### Main Application View
1. **Header** (fixed or static)
2. **Input Section** - Prominent, centered (`py-12`)
3. **Status Area** - Conditionally shown when scraping
4. **Export Toolbar** - Sticky when results present
5. **Results Section** - Grid of data cards + tables
   - Subject Information Cards
   - Year Level Breakdown
   - Content Descriptions (table format)
   - Achievement Standards (table format)
6. **Footer**

---

## Icons
**Library:** Heroicons (via CDN)
**Usage:**
- Search/scrape: `magnifying-glass`
- Download: `arrow-down-tray`
- Success: `check-circle`
- Error: `exclamation-triangle`
- Loading: `arrow-path` (spinning)
- External link: `arrow-top-right-on-square`

---

## Responsive Behavior
- **Mobile (< 768px):** Single column, stacked cards, simplified tables
- **Tablet (768px - 1024px):** 2-column grids, full-width tables
- **Desktop (> 1024px):** 3-column grids, multi-column layouts

---

## Key Design Principles
1. **Data Clarity:** Information is king - clean typography, ample spacing
2. **Progressive Disclosure:** Show complexity only when needed
3. **Immediate Feedback:** Clear loading, success, and error states
4. **Scannable Content:** Cards and tables for quick data parsing
5. **Professional Aesthetic:** Educational tool requires trustworthy, clean design