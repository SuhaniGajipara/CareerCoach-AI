import { VoiceInterview } from "@/components/VoiceInterview";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function InterviewSession() {
  const [, params] = useRoute("/interviews/:id");
  const id = parseInt(params?.id || "0");

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6 flex items-center gap-4">
        <Link href="/interviews">
          <Button variant="ghost" size="sm" className="gap-2 pl-0 hover:pl-2 transition-all">
            <ArrowLeft className="w-4 h-4" /> Back to List
          </Button>
        </Link>
        <h1 className="text-2xl font-display font-bold">Live Practice Session</h1>
      </div>
      
      <VoiceInterview conversationId={id} />
    </div>
  );
}
