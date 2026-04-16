import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Overlays() {
  const overlays = [
    { id: 1, name: "Coin Jar", type: "Goal", status: "Active" },
    { id: 2, name: "Gift Cannon", type: "Alert", status: "Inactive" },
    { id: 3, name: "Like Fountain", type: "Animation", status: "Active" },
    { id: 4, name: "Top Gifters", type: "Ranking", status: "Active" },
    { id: 5, name: "Fading Snow", type: "Effect", status: "Inactive" },
    { id: 6, name: "Song Request", type: "Widget", status: "Active" },
  ];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-serif font-bold text-primary">Overlays</h1>
        <Button>Create New</Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {overlays.map(overlay => (
          <Card key={overlay.id} className="overflow-hidden group hover:border-primary transition-colors">
            <div className="h-32 bg-muted/30 flex items-center justify-center border-b border-border group-hover:bg-muted/50 transition-colors">
              <span className="text-muted-foreground text-sm font-mono">Preview not available</span>
            </div>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">{overlay.name}</CardTitle>
                <Badge variant={overlay.status === "Active" ? "default" : "secondary"}>
                  {overlay.status}
                </Badge>
              </div>
              <CardDescription>{overlay.type}</CardDescription>
            </CardHeader>
            <CardContent className="flex gap-2 pt-4">
              <Button variant="secondary" className="flex-1" size="sm">Edit</Button>
              <Button variant="outline" className="flex-1" size="sm">Copy URL</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}