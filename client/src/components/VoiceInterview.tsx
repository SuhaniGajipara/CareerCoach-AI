import { useState, useRef, useEffect } from "react";
import { useVoiceRecorder, useVoiceStream } from "@/replit_integrations/audio";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Mic, Square, Loader2, Volume2, User, Bot } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface VoiceInterviewProps {
  conversationId: number;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

export function VoiceInterview({ conversationId }: VoiceInterviewProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentTranscript, setCurrentTranscript] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const recorder = useVoiceRecorder();

  const stream = useVoiceStream({
    onUserTranscript: (text) => {
      setMessages(prev => [...prev, { role: 'user', content: text }]);
    },
    onTranscript: (text, full) => {
      setCurrentTranscript(full);
    },
    onComplete: (full) => {
      setMessages(prev => [...prev, { role: 'assistant', content: full }]);
      setCurrentTranscript("");
    },
    onError: (err) => {
      console.error("Streaming error:", err);
    }
  });

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, currentTranscript]);

  const toggleRecording = async () => {
    if (recorder.state === "recording") {
      const blob = await recorder.stopRecording();
      // Optimistically show processing state
      try {
        await stream.streamVoiceResponse(
          `/api/conversations/${conversationId}/messages`,
          blob
        );
      } catch (err) {
        console.error("Failed to send audio", err);
      }
    } else {
      await recorder.startRecording();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[600px]">
      <div className="lg:col-span-3 flex flex-col h-full bg-white/50 backdrop-blur-sm rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="flex-1 p-6 overflow-hidden relative">
          <ScrollArea className="h-full pr-4">
            <div className="space-y-6">
              {messages.length === 0 && (
                <div className="text-center text-muted-foreground py-20">
                  <Bot className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p className="text-lg font-medium">Start your interview session</p>
                  <p className="text-sm">Click the microphone button to begin speaking.</p>
                </div>
              )}
              
              {messages.map((msg, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={idx} 
                  className={cn(
                    "flex gap-4 max-w-[80%]",
                    msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                    msg.role === 'user' ? "bg-primary text-white" : "bg-secondary text-secondary-foreground"
                  )}>
                    {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                  </div>
                  <div className={cn(
                    "p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
                    msg.role === 'user' 
                      ? "bg-primary text-primary-foreground rounded-tr-none" 
                      : "bg-white border border-border rounded-tl-none"
                  )}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}

              {/* Streaming Assistant Response */}
              {currentTranscript && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-4 max-w-[80%]"
                >
                  <div className="w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center shrink-0">
                    <Bot size={14} />
                  </div>
                  <div className="p-4 rounded-2xl text-sm leading-relaxed shadow-sm bg-white border border-border rounded-tl-none">
                    {currentTranscript}
                    <span className="inline-block w-1.5 h-3 ml-1 bg-primary animate-pulse"/>
                  </div>
                </motion.div>
              )}
              
              <div ref={scrollRef} />
            </div>
          </ScrollArea>
        </div>

        <div className="p-6 border-t border-border bg-white/80 backdrop-blur-md">
          <div className="flex items-center justify-center gap-4">
            <div className="flex-1 flex justify-center">
              <Button
                size="lg"
                variant={recorder.state === "recording" ? "destructive" : "default"}
                onClick={toggleRecording}
                className={cn(
                  "h-16 w-16 rounded-full shadow-lg transition-all duration-300",
                  recorder.state === "recording" ? "scale-110 shadow-red-500/20" : "hover:scale-105 shadow-primary/25"
                )}
              >
                {recorder.state === "recording" ? (
                  <Square className="w-6 h-6 fill-current" />
                ) : (
                  <Mic className="w-6 h-6" />
                )}
              </Button>
            </div>
          </div>
          <div className="text-center mt-4 h-6">
            {recorder.state === "recording" && (
              <span className="text-sm text-destructive font-medium animate-pulse flex items-center justify-center gap-2">
                <span className="w-2 h-2 rounded-full bg-destructive"/>
                Recording...
              </span>
            )}
             {stream.playbackState === "playing" && (
              <span className="text-sm text-primary font-medium flex items-center justify-center gap-2">
                <Volume2 className="w-4 h-4 animate-bounce" />
                Coach is speaking...
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="hidden lg:block">
        <Card className="h-full p-6 bg-secondary/30 border-0">
          <h3 className="font-display font-bold text-lg mb-4">Tips for Success</h3>
          <ul className="space-y-4 text-sm text-muted-foreground">
            <li className="flex gap-3">
              <span className="w-6 h-6 rounded-full bg-background border flex items-center justify-center shrink-0 font-bold text-xs">1</span>
              Speak clearly and at a moderate pace.
            </li>
            <li className="flex gap-3">
              <span className="w-6 h-6 rounded-full bg-background border flex items-center justify-center shrink-0 font-bold text-xs">2</span>
              Structure your answers using the STAR method (Situation, Task, Action, Result).
            </li>
            <li className="flex gap-3">
              <span className="w-6 h-6 rounded-full bg-background border flex items-center justify-center shrink-0 font-bold text-xs">3</span>
              Listen carefully to the AI coach's feedback.
            </li>
            <li className="flex gap-3">
              <span className="w-6 h-6 rounded-full bg-background border flex items-center justify-center shrink-0 font-bold text-xs">4</span>
              Don't rush—take a moment to think before responding.
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
