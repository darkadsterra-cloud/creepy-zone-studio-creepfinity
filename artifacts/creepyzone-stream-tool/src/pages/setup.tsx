import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useStore } from "@/hooks/use-store";

export default function Setup() {
  const [username, setUsername] = useStore("cz_username", "");
  const [autoConnect, setAutoConnect] = useStore("cz_autoconnect", false);
  const [pointsName, setPointsName] = useStore("cz_points_name", "Souls");
  const [pointsPerMinute, setPointsPerMinute] = useStore("cz_points_per_minute", 10);

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-serif font-bold mb-6 text-primary">Setup & Connection</h1>
      
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>TikTok Connection</CardTitle>
            <CardDescription>Connect your TikTok account to receive live events.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">TikTok Username</Label>
              <Input 
                id="username" 
                placeholder="@username" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="flex items-center space-x-2">
              <Switch 
                id="auto-connect" 
                checked={autoConnect}
                onCheckedChange={setAutoConnect}
              />
              <Label htmlFor="auto-connect">Auto-connect on startup</Label>
            </div>
            <Button className="w-full sm:w-auto mt-4" variant="default">Connect</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Points System</CardTitle>
            <CardDescription>Configure how viewers earn points.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="points-name">Currency Name</Label>
              <Input 
                id="points-name" 
                value={pointsName}
                onChange={(e) => setPointsName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="points-rate">Points per minute watched</Label>
              <Input 
                id="points-rate" 
                type="number"
                value={pointsPerMinute}
                onChange={(e) => setPointsPerMinute(Number(e.target.value))}
              />
            </div>
            <Button className="w-full sm:w-auto mt-4" variant="secondary">Save Settings</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}