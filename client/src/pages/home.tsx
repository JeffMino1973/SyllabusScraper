import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Search, Download, ExternalLink, Loader2, CheckCircle2, AlertTriangle, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { CurriculumDataDisplay } from "@/components/curriculum-data-display";
import { EmptyState } from "@/components/empty-state";
import { scrapeRequestSchema, type ScrapeRequest, type CurriculumData } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { CURRICULUM_METADATA, getJurisdictionOptions, getCurriculumMetadata } from "@shared/curriculum-metadata";

export default function Home() {
  const [scrapedData, setScrapedData] = useState<CurriculumData | null>(null);
  const [progress, setProgress] = useState(0);

  const [selectedJurisdiction, setSelectedJurisdiction] = useState<string>("");

  const form = useForm<ScrapeRequest>({
    resolver: zodResolver(scrapeRequestSchema),
    defaultValues: {
      url: "",
      jurisdiction: "",
      subject: "",
      stage: "",
    },
  });

  // Get available subjects and stages based on selected jurisdiction
  const selectedMetadata = selectedJurisdiction 
    ? getCurriculumMetadata(selectedJurisdiction)
    : null;

  const scrapeMutation = useMutation({
    mutationFn: async (data: ScrapeRequest) => {
      setProgress(10);
      const res = await apiRequest("POST", "/api/scrape", data);
      const response = await res.json() as { success: boolean; data?: CurriculumData; error?: string };
      setProgress(100);
      return response;
    },
    onSuccess: (response) => {
      if (response.success && response.data) {
        setScrapedData(response.data);
      } else {
        // Clear data if success is false
        setScrapedData(null);
      }
    },
    onError: () => {
      setProgress(0);
      setScrapedData(null);
    },
  });

  const handleExport = async (format: "json" | "csv") => {
    if (!scrapedData) return;
    
    try {
      const res = await apiRequest("POST", "/api/export", {
        format,
        data: scrapedData,
      });
      const response = await res.json() as { success: boolean; content?: string; filename?: string; error?: string };

      if (response.success && response.content) {
        const blob = new Blob([response.content], {
          type: format === "json" ? "application/json" : "text/csv",
        });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = response.filename || `curriculum-data.${format}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  const onSubmit = (data: ScrapeRequest) => {
    setProgress(0);
    setScrapedData(null);
    scrapeMutation.mutate(data);
  };

  const exampleUrls = [
    {
      label: "AC - Mathematics Year 5",
      url: "https://v9.australiancurriculum.edu.au/f-10-curriculum/learning-areas/mathematics/year-5",
      jurisdiction: "Australian Curriculum",
    },
    {
      label: "NSW - English Stage 3",
      url: "https://curriculum.nsw.edu.au/learning-areas/english/english-k-10-2022/content/stage-3",
      jurisdiction: "New South Wales",
    },
    {
      label: "VIC - Science Level 5",
      url: "https://victoriancurriculum.vcaa.vic.edu.au/science/curriculum/f-10",
      jurisdiction: "Victoria",
    },
    {
      label: "QLD - Mathematics",
      url: "https://www.qcaa.qld.edu.au/p-10/aciq/curriculum/mathematics",
      jurisdiction: "Queensland",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            <h1 className="text-lg font-semibold text-foreground">Australian Curriculum Scraper</h1>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://australiancurriculum.edu.au"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
              data-testid="link-official-site"
            >
              Official Site
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Input Section */}
        <section className="py-12">
          <div className="max-w-4xl mx-auto text-center mb-8">
            <h2 className="text-4xl font-bold text-foreground mb-4">
              Scrape Australian Curriculum Data
            </h2>
            <p className="text-base text-muted-foreground max-w-2xl mx-auto">
              Extract comprehensive curriculum information from <strong>all Australian states and territories</strong> - 
              including the Australian Curriculum, NSW, VIC, QLD, SA, WA, TAS, ACT, and NT curriculum websites.
            </p>
          </div>

          <div className="max-w-4xl mx-auto">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Jurisdiction, Subject, and Stage Selection */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="jurisdiction"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium">State/Territory</FormLabel>
                        <Select
                          onValueChange={(value) => {
                            field.onChange(value);
                            setSelectedJurisdiction(value);
                            // Clear subject and stage when jurisdiction changes
                            form.setValue("subject", "");
                            form.setValue("stage", "");
                          }}
                          value={field.value}
                          disabled={scrapeMutation.isPending}
                        >
                          <FormControl>
                            <SelectTrigger data-testid="select-jurisdiction">
                              <SelectValue placeholder="Select state..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {getJurisdictionOptions().map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium">Subject/KLA</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                          disabled={scrapeMutation.isPending || !selectedJurisdiction}
                        >
                          <FormControl>
                            <SelectTrigger data-testid="select-subject">
                              <SelectValue placeholder="Select subject..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {selectedMetadata?.subjects.map((subject) => (
                              <SelectItem key={subject} value={subject.toLowerCase().replace(/\s+/g, '-')}>
                                {subject}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="stage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium">Year/Stage/Level</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                          disabled={scrapeMutation.isPending || !selectedJurisdiction}
                        >
                          <FormControl>
                            <SelectTrigger data-testid="select-stage">
                              <SelectValue placeholder="Select year..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {selectedMetadata?.stages.map((stage) => (
                              <SelectItem key={stage.value} value={stage.value}>
                                {stage.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* OR Separator */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <Separator className="w-full" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">Or enter URL directly</span>
                  </div>
                </div>

                {/* URL Input */}
                <FormField
                  control={form.control}
                  name="url"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium">Curriculum Page URL</FormLabel>
                      <FormControl>
                        <div className="flex gap-2">
                          <Input
                            {...field}
                            placeholder="https://v9.australiancurriculum.edu.au/..."
                            className="h-12 text-base"
                            disabled={scrapeMutation.isPending}
                            data-testid="input-url"
                          />
                          <Button
                            type="submit"
                            size="default"
                            disabled={scrapeMutation.isPending}
                            className="h-12 px-6"
                            data-testid="button-scrape"
                          >
                            {scrapeMutation.isPending ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Scraping...
                              </>
                            ) : (
                              <>
                                <Search className="h-4 w-4 mr-2" />
                                Start Scraping
                              </>
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormDescription className="text-xs">
                        Enter a URL from any Australian curriculum website (Federal, State, or Territory)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </form>
            </Form>

            {/* Example URLs */}
            <div className="mt-6">
              <p className="text-sm font-medium text-muted-foreground mb-2">
                Quick examples from different jurisdictions:
              </p>
              <div className="flex flex-wrap gap-2">
                {exampleUrls.map((example, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    size="sm"
                    onClick={() => form.setValue("url", example.url)}
                    disabled={scrapeMutation.isPending}
                    data-testid={`button-example-${index}`}
                    title={example.jurisdiction}
                  >
                    {example.label}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Progress Bar */}
        {scrapeMutation.isPending && (
          <section className="max-w-4xl mx-auto mb-8">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-foreground">Extracting curriculum data...</p>
                <p className="text-sm text-muted-foreground">{progress}%</p>
              </div>
              <Progress value={progress} className="h-2" data-testid="progress-scraping" />
            </div>
          </section>
        )}

        {/* Success Message */}
        {scrapeMutation.isSuccess && !scrapeMutation.isPending && scrapedData && (
          <section className="max-w-4xl mx-auto mb-8">
            <Alert className="border-green-500/50 bg-green-50 dark:bg-green-950/20" data-testid="alert-success">
              <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
              <AlertDescription className="text-green-800 dark:text-green-300">
                Successfully scraped curriculum data! Review the results below.
              </AlertDescription>
            </Alert>
          </section>
        )}

        {/* Error Message */}
        {scrapeMutation.isError && (
          <section className="max-w-4xl mx-auto mb-8">
            <Alert variant="destructive" data-testid="alert-error">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {scrapeMutation.error instanceof Error
                  ? scrapeMutation.error.message
                  : "Failed to scrape the URL. Please check the URL and try again."}
              </AlertDescription>
            </Alert>
          </section>
        )}

        {/* Export Toolbar - Sticky when data is present */}
        {scrapedData && (
          <section className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b mb-8 py-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-foreground">Scraped Results</h3>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="default"
                  onClick={() => handleExport("json")}
                  data-testid="button-export-json"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export as JSON
                </Button>
                <Button
                  variant="secondary"
                  size="default"
                  onClick={() => handleExport("csv")}
                  data-testid="button-export-csv"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export as CSV
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* Results Display */}
        {scrapedData ? (
          <CurriculumDataDisplay data={scrapedData} />
        ) : !scrapeMutation.isPending && !scrapeMutation.isError && (
          <EmptyState />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t mt-12 py-8 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-2">About</h4>
              <p className="text-xs text-muted-foreground">
                A powerful tool for extracting and analyzing Australian curriculum data.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-2">Resources</h4>
              <ul className="space-y-1">
                <li>
                  <a
                    href="https://australiancurriculum.edu.au"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Australian Curriculum
                  </a>
                </li>
                <li>
                  <a
                    href="https://v9.australiancurriculum.edu.au"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Version 9 Curriculum
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-2">Legal</h4>
              <p className="text-xs text-muted-foreground">
                This tool is for educational purposes. Please respect copyright and terms of use.
              </p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center">
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} Australian Curriculum Scraper. Built for educators and researchers.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
