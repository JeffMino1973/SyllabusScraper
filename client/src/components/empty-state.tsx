import { FileSearch } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4" data-testid="empty-state">
      <div className="rounded-full bg-muted p-6 mb-4">
        <FileSearch className="h-12 w-12 text-muted-foreground" />
      </div>
      <h3 className="text-2xl font-semibold text-foreground mb-2">No Data Yet</h3>
      <p className="text-base text-muted-foreground text-center max-w-md">
        Select your state/territory, subject, and year level from the dropdowns above, 
        or enter a curriculum page URL directly to extract curriculum data.
      </p>
      <div className="mt-6 p-4 bg-muted/50 rounded-lg max-w-lg">
        <p className="text-sm text-muted-foreground">
          <strong className="text-foreground">Supported jurisdictions:</strong> Australian Curriculum, NSW, VIC, QLD, SA, WA, TAS, ACT, NT
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          <strong className="text-foreground">Tip:</strong> Try one of the example URLs to see how it works!
        </p>
      </div>
    </div>
  );
}
