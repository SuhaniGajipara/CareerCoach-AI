import { useResumes, useCreateResume } from "@/hooks/use-resumes";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Plus, FileText, ChevronRight, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { motion } from "framer-motion";

const resumeSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(50, "Please paste at least 50 characters of your resume"),
});

export default function ResumeList() {
  const { data: resumes, isLoading } = useResumes();
  const createResume = useCreateResume();
  const [, setLocation] = useLocation();
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof resumeSchema>>({
    resolver: zodResolver(resumeSchema),
    defaultValues: { title: "", content: "" },
  });

  const onSubmit = (data: z.infer<typeof resumeSchema>) => {
    createResume.mutate(
      { ...data, analyze: true },
      {
        onSuccess: (res) => {
          setOpen(false);
          setLocation(`/resumes/${res.id}`);
        },
      }
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold">Resumes</h1>
          <p className="text-muted-foreground mt-1">Manage and analyze your professional profiles</p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="shadow-lg shadow-primary/20">
              <Plus className="w-5 h-5 mr-2" /> New Analysis
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Upload Resume Text</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Resume Title (e.g., "Software Engineer 2024")</FormLabel>
                      <Input placeholder="My Professional Resume" {...field} />
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Paste Resume Content</FormLabel>
                      <Textarea 
                        placeholder="Paste the full text of your resume here..." 
                        className="min-h-[200px] font-mono text-sm"
                        {...field} 
                      />
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={createResume.isPending}>
                  {createResume.isPending ? "Analyzing..." : "Analyze Resume"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : resumes?.length === 0 ? (
        <Card className="p-12 text-center bg-gray-50/50 border-dashed">
          <FileText className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
          <h3 className="text-xl font-medium mb-2">No resumes yet</h3>
          <p className="text-muted-foreground mb-6">Upload your first resume to get AI-powered insights.</p>
          <Button onClick={() => setOpen(true)} variant="outline">
            Upload Resume
          </Button>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resumes?.map((resume) => (
            <Link key={resume.id} href={`/resumes/${resume.id}`}>
              <motion.div
                whileHover={{ y: -5 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Card className="p-6 cursor-pointer hover:border-primary/50 transition-colors h-full flex flex-col">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <FileText size={20} />
                    </div>
                    <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded-full">
                      {new Date(resume.createdAt || "").toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="font-bold text-lg mb-2 line-clamp-1">{resume.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
                    {resume.content}
                  </p>
                  <div className="flex items-center text-primary text-sm font-medium mt-auto">
                    View Analysis <ChevronRight className="w-4 h-4 ml-1" />
                  </div>
                </Card>
              </motion.div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
