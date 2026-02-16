import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md mx-auto shadow-2xl border-border/50">
        <CardContent className="pt-6 text-center space-y-6">
          <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
            <AlertCircle className="h-10 w-10 text-destructive" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-display font-bold text-foreground">
              404 Quest Failed
            </h1>
            <p className="text-muted-foreground">
              The path you are looking for does not exist in this realm.
            </p>
          </div>

          <Link href="/" className="block">
            <Button className="w-full" size="lg">
              Return to Safety
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
