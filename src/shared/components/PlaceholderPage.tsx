import { Badge, getProjectStatusBadge } from "./Badge";
import { Card, CardContent } from "./Card";

interface PlaceholderPageProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
}

export function PlaceholderPage({
  title,
  description = "Halaman ini masih dalam pengembangan dan akan segera hadir.",
  icon,
}: PlaceholderPageProps) {
  return (
    <div className="flex h-full items-center justify-center p-8">
      <Card variant="elevated" className="w-full max-w-md text-center">
        <CardContent className="py-12">
          <div className="mb-4 text-6xl">{icon || "🚧"}</div>
          <h2 className="mb-2 text-xl font-semibold text-fg-primary">{title}</h2>
          <p className="text-fg-secondary">{description}</p>
          <div className="mt-6 flex items-center justify-center gap-2">
            <Badge variant="default" size="sm">
              Post-MVP
            </Badge>
            <Badge variant={getProjectStatusBadge("dihentikan")} size="sm">
              Dihentikan
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
