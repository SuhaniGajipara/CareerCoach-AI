import { useAuth } from "@/hooks/use-auth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Mic, FileText, ArrowRight, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { user } = useAuth();

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 text-center max-w-2xl mx-auto"
      >
        <h1 className="text-4xl md:text-5xl font-display font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
          Hello, {user?.username}
        </h1>
        <p className="text-lg text-muted-foreground">
          Ready to accelerate your career? Choose a tool below to get started.
        </p>
      </motion.div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto"
      >
        <motion.div variants={item}>
          <Card className="h-full p-8 hover:shadow-xl transition-all duration-300 border-border/60 bg-gradient-to-b from-white to-blue-50/50 group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <FileText size={120} />
            </div>
            <div className="relative z-10 flex flex-col h-full">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-6">
                <FileText size={24} />
              </div>
              <h2 className="text-2xl font-bold mb-3 font-display">Resume Analyzer</h2>
              <p className="text-muted-foreground mb-8 flex-1">
                Get instant, AI-powered feedback on your resume. Identify strengths, fix weaknesses, and optimize for ATS.
              </p>
              <Link href="/resumes">
                <Button className="w-full group-hover:translate-x-1 transition-transform" size="lg">
                  Analyze Resume <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>

        <motion.div variants={item}>
          <Card className="h-full p-8 hover:shadow-xl transition-all duration-300 border-border/60 bg-gradient-to-b from-white to-purple-50/50 group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Mic size={120} />
            </div>
            <div className="relative z-10 flex flex-col h-full">
              <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-6">
                <Mic size={24} />
              </div>
              <h2 className="text-2xl font-bold mb-3 font-display">Interview Coach</h2>
              <p className="text-muted-foreground mb-8 flex-1">
                Practice behavioral interviews with a realistic AI voice coach. Receive real-time feedback on your answers.
              </p>
              <Link href="/interviews">
                <Button variant="secondary" className="w-full group-hover:translate-x-1 transition-transform bg-white border border-border/50 hover:bg-gray-50" size="lg">
                  Start Practice <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </Card>
        </motion.div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-16 text-center"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 text-indigo-700 text-sm font-medium border border-indigo-100">
          <Sparkles size={14} />
          Powered by GPT-5 & Advanced Voice AI
        </div>
      </motion.div>
    </div>
  );
}
