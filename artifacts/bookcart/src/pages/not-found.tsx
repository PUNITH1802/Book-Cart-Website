import { Link } from "wouter";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center">
        <BookOpen className="w-20 h-20 text-muted-foreground/30 mx-auto mb-6" />
        <h1 className="font-serif text-6xl font-bold text-muted-foreground/30 mb-2">404</h1>
        <h2 className="font-serif text-xl font-semibold mb-2">Page Not Found</h2>
        <p className="text-muted-foreground mb-8">Looks like this page got lost in the library.</p>
        <Link href="/"><Button>Go Home</Button></Link>
      </div>
    </div>
  );
}
