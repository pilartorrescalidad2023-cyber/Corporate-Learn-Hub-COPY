import { useAuth } from "@workspace/replit-auth-web";
import { useListMyProgress, useListCourses } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { BookOpen, Trophy, CheckCircle2, PlayCircle, Clock } from "lucide-react";
import { Link } from "wouter";
import { useT } from "@/i18n";

export function Dashboard() {
  const { user } = useAuth();
  const t = useT();

  const { data: progressData, isLoading: isProgressLoading } = useListMyProgress();
  const { data: courses, isLoading: isCoursesLoading } = useListCourses();

  const isLoading = isProgressLoading || isCoursesLoading;

  if (isLoading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
      </div>
    );
  }

  const completedModules = progressData?.length || 0;
  const enrolledCoursesCount = courses?.slice(0, 3).length || 0;

  const welcomeName = user?.firstName || t.roles.participant;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-primary/5 p-6 rounded-2xl border border-primary/10">
        <div>
          <h1 className="text-3xl font-extrabold font-display text-primary tracking-tight">
            {t.dashboard.welcomeBack.replace("{{name}}", welcomeName)}
          </h1>
          <p className="text-muted-foreground mt-2 text-lg">
            {t.dashboard.subtitle}
          </p>
        </div>
        <Link href="/courses" className="shrink-0 bg-accent text-accent-foreground px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl hover:bg-accent/90 transition-all flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          {t.dashboard.browseCatalog}
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="shadow-sm border-border/60 hover:shadow-md transition-shadow">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-2xl text-blue-600 dark:text-blue-400">
              <BookOpen className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">{t.dashboard.activeCourses}</p>
              <h3 className="text-3xl font-extrabold font-display text-foreground">{enrolledCoursesCount}</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border/60 hover:shadow-md transition-shadow">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 bg-accent/10 rounded-2xl text-accent">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">{t.dashboard.modulesCompleted}</p>
              <h3 className="text-3xl font-extrabold font-display text-foreground">{completedModules}</h3>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-border/60 hover:shadow-md transition-shadow">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-4 bg-amber-100 dark:bg-amber-900/30 rounded-2xl text-amber-600 dark:text-amber-400">
              <Trophy className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">{t.dashboard.learningScore}</p>
              <h3 className="text-3xl font-extrabold font-display text-foreground">
                {completedModules * 50} <span className="text-sm text-muted-foreground font-normal">{t.dashboard.pts}</span>
              </h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-2xl font-bold font-display text-foreground mb-6 flex items-center gap-2">
          <Clock className="text-primary h-6 w-6" />
          {t.dashboard.continueLearning}
        </h2>

        {courses && courses.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {courses.slice(0, 2).map((course) => (
              <Card key={course.id} className="overflow-hidden border-border/60 hover:border-primary/30 shadow-sm hover:shadow-lg transition-all group">
                <div className="flex flex-col sm:flex-row h-full">
                  <div className="sm:w-48 h-40 sm:h-auto bg-muted relative shrink-0">
                    <img
                      src={course.coverImageUrl || `${import.meta.env.BASE_URL}images/course-placeholder.png`}
                      alt={course.title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent sm:hidden" />
                  </div>
                  <div className="p-6 flex flex-col flex-1 bg-card">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold font-display text-foreground leading-tight line-clamp-2 mb-2 group-hover:text-primary transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {course.description || t.dashboard.noDescription}
                      </p>
                    </div>

                    <div className="mt-6 space-y-3">
                      <div className="flex justify-between text-xs font-bold text-muted-foreground">
                        <span>{t.dashboard.progress}</span>
                        <span className="text-primary">35%</span>
                      </div>
                      <Progress value={35} className="h-2 bg-primary/10" indicatorClassName="bg-primary" />

                      <Link href={`/courses/${course.id}`} className="mt-4 w-full flex items-center justify-center gap-2 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground py-2.5 rounded-lg font-bold transition-colors">
                        <PlayCircle className="h-5 w-5" />
                        {t.dashboard.resumeCourse}
                      </Link>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-muted/50 border-dashed border-2">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="bg-background p-4 rounded-full shadow-sm mb-4">
                <BookOpen className="h-10 w-10 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-bold text-foreground font-display">{t.dashboard.noActiveCourses}</h3>
              <p className="text-muted-foreground max-w-md mt-2 mb-6">
                {t.dashboard.noActiveCoursesDesc}
              </p>
              <Link href="/courses" className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-semibold hover:bg-primary/90 transition-colors">
                {t.dashboard.browseCatalog}
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </motion.div>
  );
}
