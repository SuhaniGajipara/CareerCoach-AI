import { useInterviews, useCreateInterview } from "@/hooks/use-interviews";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, Mic, ArrowRight, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { motion } from "framer-motion";

export default function InterviewList() {
  const { data: interviews, isLoading } = useInterviews();
  const createInterview = useCreateInterview();
  const [, setLocation] = useLocation();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    createInterview.mutate(
      { title },
      {
        onSuccess: (res) => {
          setOpen(false);
          setLocation(`/interviews/${res.id}`);
        },
      }
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Interview Practice</h1>
          <p className="text-muted-foreground mt-1">Hone your skills with AI-powered mock interviews</p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="shadow-lg shadow-primary/20">
              <Plus className="w-5 h-5 mr-2" /> New Session
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Start New Interview Session</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Session Title</label>
                <Input 
                  placeholder="e.g. Google Behavioral Round" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  autoFocus
                />
              </div>
              <Button type="submit" className="w-full" disabled={createInterview.isPending}>
                {createInterview.isPending ? "Creating..." : "Start Practice"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : interviews?.length === 0 ? (
        <Card className="p-12 text-center bg-gray-50/50 border-dashed">
          <Mic className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
          <h3 className="text-xl font-medium mb-2">No interviews yet</h3>
          <p className="text-muted-foreground mb-6">Start a new practice session to improve your speaking skills.</p>
          <Button onClick={() => setOpen(true)} variant="outline">
            Start Session
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4">
          {interviews?.map((interview) => (
            <Link key={interview.id} href={`/interviews/${interview.id}`}>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ scale: 1.01 }}
                transition={{ duration: 0.2 }}
              >
                <Card className="p-6 flex items-center justify-between cursor-pointer hover:border-primary/50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                      <Mic size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{interview.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {new Date(interview.createdAt).toLocaleDateString()} • {new Date(interview.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon">
                    <ArrowRight className="w-5 h-5 text-muted-foreground" />
                  </Button>
                </Card>
              </motion.div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
