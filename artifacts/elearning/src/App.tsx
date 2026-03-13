import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@workspace/replit-auth-web";
import { useMemo } from "react";
import { I18nContext, locales, type Locale } from "./i18n";
import { RolePreviewProvider } from "./context/RolePreviewContext";

import { Layout } from "./components/Layout";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Courses } from "./pages/Courses";
import { CourseDetail } from "./pages/CourseDetail";
import { ModuleViewer } from "./pages/ModuleViewer";
import { Evaluation } from "./pages/Evaluation";
import { AdminPanel } from "./pages/admin/AdminPanel";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

const LOCALE: Locale = "es";

function I18nProvider({ children }: { children: React.ReactNode }) {
  const value = useMemo(() => ({ t: locales[LOCALE], locale: LOCALE }), []);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <Layout>
      <Component />
    </Layout>
  );
}

const DashboardRoute = () => <ProtectedRoute component={Dashboard} />;
const CoursesRoute = () => <ProtectedRoute component={Courses} />;
const CourseDetailRoute = () => <ProtectedRoute component={CourseDetail} />;
const ModuleViewerRoute = () => <ProtectedRoute component={ModuleViewer} />;
const EvaluationRoute = () => <ProtectedRoute component={Evaluation} />;
const AdminPanelRoute = () => <ProtectedRoute component={AdminPanel} />;

function Router() {
  return (
    <Switch>
      <Route path="/" component={Login} />
      <Route path="/login" component={Login} />
      <Route path="/dashboard" component={DashboardRoute} />
      <Route path="/courses" component={CoursesRoute} />
      <Route path="/courses/:id" component={CourseDetailRoute} />
      <Route path="/courses/:courseId/modules/:moduleId" component={ModuleViewerRoute} />
      <Route path="/evaluations/:id" component={EvaluationRoute} />
      <Route path="/admin" component={AdminPanelRoute} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <I18nProvider>
      <QueryClientProvider client={queryClient}>
        <RolePreviewProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </RolePreviewProvider>
      </QueryClientProvider>
    </I18nProvider>
  );
}

export default App;
