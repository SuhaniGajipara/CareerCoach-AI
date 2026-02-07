import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { Navigation } from "@/components/Navigation";
import { Loader2 } from "lucide-react";

import AuthPage from "@/pages/Auth";
import Dashboard from "@/pages/Dashboard";
import ResumeList from "@/pages/ResumeList";
import ResumeDetail from "@/pages/ResumeDetail";
import InterviewList from "@/pages/InterviewList";
import InterviewSession from "@/pages/InterviewSession";
import NotFound from "@/pages/not-found";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/auth" />;
  }

  return (
    <>
      <Navigation />
      <Component />
    </>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <Route path="/">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/resumes">
        <ProtectedRoute component={ResumeList} />
      </Route>
      <Route path="/resumes/:id">
        <ProtectedRoute component={ResumeDetail} />
      </Route>
      <Route path="/interviews">
        <ProtectedRoute component={InterviewList} />
      </Route>
      <Route path="/interviews/:id">
        <ProtectedRoute component={InterviewSession} />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Router />
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
