import { useRoute, Link } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { 
  useGetCourse, 
  useListModules, 
  useCreateModule,
  useListEvaluations,
  getListModulesQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { motion } from "framer-motion";
import { 
  ArrowLeft, 
  PlayCircle, 
  Plus, 
  FileText, 
  CheckCircle,
  LayoutTemplate,
  Trophy
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";

export function CourseDetail() {
  const [, params] = useRoute("/courses/:id");
  const courseId = parseInt(params?.id || "0");
  const { user } = useAuth();
  const isAdminOrTutor = user?.role === "admin" || user?.role === "tutor";

  const { data: course, isLoading: isCourseLoading } = useGetCourse(courseId, { query: { enabled: !!courseId }});
  const { data: modules, isLoading: isModulesLoading } = useListModules(courseId, { query: { enabled: !!courseId }});
  const { data: evaluations } = useListEvaluations(courseId, { query: { enabled: !!courseId }});

  const [isModuleCreateOpen, setIsModuleCreateOpen] = useState(false);

  if (isCourseLoading || isModulesLoading) {
    return <div className="h-[60vh] flex items-center justify-center animate-pulse text-primary font-bold">Loading course details...</div>;
  }

  if (!course) {
    return <div className="p-8 text-center text-destructive">Course not found.</div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Back nav */}
      <Link href="/courses" className="inline-flex items-center text-sm font-semibold text-muted-foreground hover:text-primary transition-colors">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Catalog
      </Link>

      {/* Hero Section */}
      <div className="relative rounded-3xl overflow-hidden bg-primary shadow-2xl">
        <img 
          src={course.coverImageUrl || `${import.meta.env.BASE_URL}images/course-placeholder.png`} 
          alt={course.title}
          className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/80 to-transparent" />
        
        <div className="relative z-10 p-8 md:p-12 pt-32">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="px-3 py-1 bg-accent/20 text-accent border border-accent/30 rounded-full text-xs font-bold uppercase tracking-wider">
              {modules?.length || 0} Modules
            </span>
            {course.isPublished ? (
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full text-xs font-bold uppercase tracking-wider">Published</span>
            ) : (
              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full text-xs font-bold uppercase tracking-wider">Draft</span>
            )}
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold font-display text-primary-foreground leading-tight mb-4">
            {course.title}
          </h1>
          <p className="text-lg text-primary-foreground/80 max-w-3xl leading-relaxed">
            {course.description || "No description provided."}
          </p>
          
          <div className="mt-8 flex items-center gap-4">
            {modules && modules.length > 0 && (
              <Link href={`/courses/${course.id}/modules/${modules[0].id}`}>
                <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold h-14 px-8 rounded-xl shadow-lg shadow-accent/25 hover:-translate-y-0.5 transition-all text-base">
                  <PlayCircle className="mr-2 h-6 w-6" /> Start Learning
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Syllabus */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-border/50 pb-4">
            <h2 className="text-2xl font-bold font-display text-foreground flex items-center gap-2">
              <LayoutTemplate className="h-6 w-6 text-primary" />
              Course Syllabus
            </h2>
            {isAdminOrTutor && (
              <CreateModuleDialog courseId={courseId} open={isModuleCreateOpen} onOpenChange={setIsModuleCreateOpen} />
            )}
          </div>

          <div className="space-y-4">
            {modules?.map((module, idx) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }} 
                animate={{ opacity: 1, x: 0 }} 
                transition={{ delay: idx * 0.1 }}
                key={module.id}
              >
                <Link href={`/courses/${course.id}/modules/${module.id}`}>
                  <Card className="hover:border-primary/50 hover:shadow-md transition-all cursor-pointer group bg-card">
                    <CardContent className="p-5 flex items-center gap-5">
                      <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold font-display text-lg shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        {idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors truncate">
                          {module.title}
                        </h3>
                        {module.description && (
                          <p className="text-sm text-muted-foreground truncate">{module.description}</p>
                        )}
                      </div>
                      <div className="shrink-0 text-muted-foreground/50 group-hover:text-primary/70 transition-colors">
                        <ArrowRightIcon />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
            {modules?.length === 0 && (
              <div className="text-center py-12 bg-muted/30 rounded-2xl border-2 border-dashed border-border">
                <p className="text-muted-foreground font-semibold">No modules have been added yet.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Evaluations & Meta */}
        <div className="space-y-6">
          <div className="bg-muted/30 rounded-3xl p-6 border border-border/50">
            <h3 className="text-xl font-bold font-display text-foreground mb-4 flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              Evaluations
            </h3>
            <div className="space-y-3">
              {evaluations?.map(ev => (
                <Link key={ev.id} href={`/evaluations/${ev.id}`}>
                  <div className="flex items-center gap-3 p-3 bg-card rounded-xl border hover:border-primary/50 hover:shadow-sm transition-all cursor-pointer group">
                    <div className="p-2 bg-amber-500/10 text-amber-600 rounded-lg group-hover:bg-amber-500 group-hover:text-white transition-colors">
                      <FileText className="h-4 w-4" />
                    </div>
                    <span className="font-semibold text-sm flex-1">{ev.title}</span>
                  </div>
                </Link>
              ))}
              {evaluations?.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">No evaluations available.</p>
              )}
            </div>
            
            {/* If admin, button to add evaluation would go here (omitted for brevity, handled in admin panel usually or complex dialog) */}
          </div>
        </div>
      </div>
    </div>
  );
}

function ArrowRightIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
  )
}

function CreateModuleDialog({ courseId, open, onOpenChange }: { courseId: number, open: boolean, onOpenChange: (o: boolean) => void }) {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useCreateModule({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListModulesQueryKey(courseId) });
        onOpenChange(false);
      }
    }
  });

  const [formData, setFormData] = useState({ title: "", description: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate({ courseId, data: formData });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="gap-2 font-bold border-primary/20 text-primary hover:bg-primary/10">
          <Plus className="h-4 w-4" /> Add Module
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display font-bold text-xl">Add New Module</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <label className="text-sm font-bold">Module Title</label>
            <Input 
              required 
              value={formData.title} 
              onChange={e => setFormData({...formData, title: e.target.value})} 
              className="focus-visible:ring-primary"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold">Description</label>
            <textarea 
              className="w-full min-h-[80px] p-3 rounded-md border border-input bg-transparent text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
              value={formData.description} 
              onChange={e => setFormData({...formData, description: e.target.value})} 
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending} className="bg-primary text-primary-foreground font-bold">
              {isPending ? "Saving..." : "Save Module"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
