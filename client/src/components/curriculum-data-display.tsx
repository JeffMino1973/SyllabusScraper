import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { BookText, GraduationCap, ListChecks, Award, Calendar, MapPin } from "lucide-react";
import type { CurriculumData } from "@shared/schema";

interface CurriculumDataDisplayProps {
  data: CurriculumData;
}

export function CurriculumDataDisplay({ data }: CurriculumDataDisplayProps) {
  return (
    <div className="space-y-8 pb-12">
      {/* Metadata Overview */}
      <section>
        <h3 className="text-2xl font-semibold text-foreground mb-6">Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.jurisdiction && (
            <Card className="hover-elevate" data-testid="card-jurisdiction">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <CardTitle className="text-xl">Jurisdiction</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold text-foreground">{data.jurisdiction}</p>
              </CardContent>
            </Card>
          )}

          {data.subject && (
            <Card className="hover-elevate" data-testid="card-subject">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <BookText className="h-5 w-5 text-primary" />
                  <CardTitle className="text-xl">Subject</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold text-foreground">{data.subject}</p>
              </CardContent>
            </Card>
          )}

          {data.yearLevel && (
            <Card className="hover-elevate" data-testid="card-year-level">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-primary" />
                  <CardTitle className="text-xl">Year Level</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold text-foreground">{data.yearLevel}</p>
              </CardContent>
            </Card>
          )}

          {data.metadata?.scrapedAt && (
            <Card className="hover-elevate" data-testid="card-scraped-at">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <CardTitle className="text-xl">Scraped At</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {new Date(data.metadata.scrapedAt).toLocaleString()}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {data.metadata && (
          <Card className="mt-6 hover-elevate" data-testid="card-metadata">
            <CardHeader>
              <CardTitle className="text-xl">Additional Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {data.metadata.title && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Title</p>
                  <p className="text-base text-foreground">{data.metadata.title}</p>
                </div>
              )}
              {data.metadata.strand && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Strand</p>
                  <Badge variant="secondary">{data.metadata.strand}</Badge>
                </div>
              )}
              {data.metadata.substrand && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Substrand</p>
                  <Badge variant="secondary">{data.metadata.substrand}</Badge>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </section>

      <Separator />

      {/* Content Descriptions */}
      {data.contentDescriptions && data.contentDescriptions.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-6">
            <ListChecks className="h-6 w-6 text-primary" />
            <h3 className="text-2xl font-semibold text-foreground">Content Descriptions</h3>
            <Badge variant="outline" className="ml-2">
              {data.contentDescriptions.length} items
            </Badge>
          </div>

          <div className="space-y-4">
            {data.contentDescriptions.map((content, index) => (
              <Card key={index} className="hover-elevate" data-testid={`card-content-${index}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <CardTitle className="text-lg">{content.code}</CardTitle>
                    <Badge variant="secondary">{index + 1}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-base text-foreground leading-relaxed">{content.description}</p>
                  
                  {content.elaborations && content.elaborations.length > 0 && (
                    <div className="pt-4 border-t">
                      <p className="text-sm font-medium text-muted-foreground mb-2">Elaborations:</p>
                      <ul className="space-y-2 list-disc list-inside">
                        {content.elaborations.map((elaboration, eIndex) => (
                          <li key={eIndex} className="text-sm text-muted-foreground">
                            {elaboration}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Achievement Standards */}
      {data.achievementStandards && data.achievementStandards.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-6">
            <Award className="h-6 w-6 text-primary" />
            <h3 className="text-2xl font-semibold text-foreground">Achievement Standards</h3>
            <Badge variant="outline" className="ml-2">
              {data.achievementStandards.length} levels
            </Badge>
          </div>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="font-semibold">Level</TableHead>
                    <TableHead className="font-semibold">Description</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.achievementStandards.map((standard, index) => (
                    <TableRow key={index} className="hover-elevate" data-testid={`row-achievement-${index}`}>
                      <TableCell className="font-medium">
                        <Badge variant="outline">{standard.level}</Badge>
                      </TableCell>
                      <TableCell className="text-sm leading-relaxed">{standard.description}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </section>
      )}

      {/* Raw URL */}
      <section>
        <Card className="bg-muted/30">
          <CardHeader>
            <CardTitle className="text-lg">Source URL</CardTitle>
          </CardHeader>
          <CardContent>
            <a
              href={data.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline break-all"
              data-testid="link-source-url"
            >
              {data.url}
            </a>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
