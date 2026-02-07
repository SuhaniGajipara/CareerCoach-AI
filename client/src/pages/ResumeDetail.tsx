import { useResume } from "@/hooks/use-resumes";
import { useRoute } from "wouter";
import { Loader2, CheckCircle, AlertTriangle, Lightbulb } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion } from "framer-motion";

export default function ResumeDetail() {
  const [, params] = useRoute("/resumes/:id");
  const id = parseInt(params?.id || "0");
  const { data: resume, isLoading } = useResume(id);

  if (isLoading) return <div className="flex justify-center items-center min-h-[50vh]"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;
  if (!resume) return <div className="text-center py-20">Resume not found</div>;

  const analysis = resume.analysis as any;

  // Animation variants
  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const item = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2">{resume.title}</h1>
        <p className="text-muted-foreground">Analysis Report</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content: Analysis */}
        <div className="lg:col-span-2 space-y-6">
          {analysis ? (
            <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
              {/* Summary */}
              <motion.div variants={item}>
                <Card className="border-l-4 border-l-primary shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Lightbulb className="w-5 h-5 text-primary" /> Executive Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="leading-relaxed text-muted-foreground">{analysis.summary}</p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Strengths */}
              <motion.div variants={item}>
                <Card className="border-l-4 border-l-green-500 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" /> Key Strengths
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="grid gap-3">
                      {analysis.strengths?.map((s: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-2 shrink-0"/>
                          {s}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Weaknesses */}
              <motion.div variants={item}>
                <Card className="border-l-4 border-l-amber-500 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-amber-500" /> Areas for Improvement
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="grid gap-3">
                      {analysis.weaknesses?.map((w: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0"/>
                          {w}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Suggestions */}
              <motion.div variants={item}>
                <Card className="bg-primary/5 border-primary/20">
                  <CardHeader>
                    <CardTitle className="text-lg text-primary">Actionable Suggestions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-4">
                      {analysis.suggestions?.map((s: string, i: number) => (
                        <li key={i} className="flex gap-4 p-3 bg-white rounded-lg shadow-sm border border-primary/10">
                          <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 font-bold text-xs">
                            {i + 1}
                          </div>
                          <p className="text-sm">{s}</p>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          ) : (
            <div className="p-8 text-center border rounded-xl bg-gray-50">
              <p>Analysis pending or failed. Please try again.</p>
            </div>
          )}
        </div>

        {/* Sidebar: Original Content */}
        <div>
          <Card className="h-full sticky top-24 max-h-[calc(100vh-8rem)] flex flex-col">
            <CardHeader className="border-b bg-gray-50/50 pb-4">
              <CardTitle className="text-sm uppercase tracking-wider text-muted-foreground">Original Text</CardTitle>
            </CardHeader>
            <ScrollArea className="flex-1 p-6">
              <pre className="whitespace-pre-wrap font-mono text-xs text-muted-foreground leading-relaxed">
                {resume.content}
              </pre>
            </ScrollArea>
          </Card>
        </div>
      </div>
    </div>
  );
}
