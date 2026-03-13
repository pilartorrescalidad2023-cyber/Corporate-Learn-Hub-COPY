import { useAuth } from "@workspace/replit-auth-web";
import { Redirect } from "wouter";
import {
  useListUsers, useUpdateUser, useListActivityLog,
  useListCourses, useCreateCourse, useUpdateCourse, useDeleteCourse,
  getListUsersQueryKey, getListCoursesQueryKey,
} from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { format } from "date-fns";
import { es as esLocale } from "date-fns/locale";
import { Settings2, Users, Activity, BarChart3, BookOpen, Plus, Pencil, Trash2, Users2, Library, FileText, CheckSquare, TrendingUp } from "lucide-react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useT } from "@/i18n";

const API_BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export function AdminPanel() {
  const { user } = useAuth();
  const t = useT();

  if (user?.role !== "admin" && user?.role !== "tutor") {
    return <Redirect to="/dashboard" />;
  }

  const isAdmin = user?.role === "admin";

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="flex items-center gap-4 border-b border-border/50 pb-6">
        <div className="h-14 w-14 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
          <Settings2 className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold font-display text-foreground tracking-tight">{t.admin.title}</h1>
          <p className="text-muted-foreground mt-1">{t.admin.subtitle}</p>
        </div>
      </div>

      <Tabs defaultValue={isAdmin ? "stats" : "courses"} className="w-full">
        <TabsList className="bg-muted/50 p-1 rounded-xl flex w-full md:w-auto md:inline-flex mb-8 gap-1 flex-wrap h-auto">
          {isAdmin && (
            <TabsTrigger value="stats" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-primary py-2.5 px-5 font-bold flex items-center gap-2">
              <BarChart3 className="h-4 w-4" /> {t.admin.tabs.stats}
            </TabsTrigger>
          )}
          <TabsTrigger value="courses" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-primary py-2.5 px-5 font-bold flex items-center gap-2">
            <BookOpen className="h-4 w-4" /> {t.admin.tabs.courses}
          </TabsTrigger>
          <TabsTrigger value="users" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-primary py-2.5 px-5 font-bold flex items-center gap-2">
            <Users className="h-4 w-4" /> {t.admin.tabs.users}
          </TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="activity" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-primary py-2.5 px-5 font-bold flex items-center gap-2">
              <Activity className="h-4 w-4" /> {t.admin.tabs.activityLog}
            </TabsTrigger>
          )}
        </TabsList>

        {isAdmin && (
          <TabsContent value="stats" className="outline-none">
            <StatsTab />
          </TabsContent>
        )}

        <TabsContent value="courses" className="outline-none">
          <CoursesTab isAdmin={isAdmin} />
        </TabsContent>

        <TabsContent value="users" className="space-y-4 outline-none">
          <UsersTab isAdmin={isAdmin} />
        </TabsContent>

        {isAdmin && (
          <TabsContent value="activity" className="outline-none">
            <ActivityTab />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}

function StatsTab() {
  const t = useT();
  const s = t.admin.stats;

  const { data: stats, isLoading, isError } = useQuery({
    queryKey: ["platform-stats"],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/api/stats`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json() as Promise<{
        users: number; courses: number; modules: number;
        contents: number; completions: number; evaluationAttempts: number;
      }>;
    },
  });

  if (isLoading) return <div className="p-8 text-center text-primary font-bold animate-pulse">{s.loading}</div>;
  if (isError || !stats) return <div className="p-8 text-center text-destructive">{s.error}</div>;

  const statCards = [
    { label: s.totalUsers, value: stats.users, icon: Users2, color: "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400" },
    { label: s.totalCourses, value: stats.courses, icon: BookOpen, color: "bg-accent/10 text-accent" },
    { label: s.totalModules, value: stats.modules, icon: Library, color: "bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400" },
    { label: s.totalContents, value: stats.contents, icon: FileText, color: "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400" },
    { label: s.totalCompletions, value: stats.completions, icon: CheckSquare, color: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400" },
    { label: s.evaluationAttempts, value: stats.evaluationAttempts, icon: TrendingUp, color: "bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold font-display text-foreground mb-1">{s.title}</h2>
        <p className="text-sm text-muted-foreground">{s.subtitle}</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {statCards.map((card) => (
          <Card key={card.label} className="border-border/60 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6 flex items-center gap-4">
              <div className={`p-4 rounded-2xl ${card.color}`}>
                <card.icon className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1">{card.label}</p>
                <p className="text-4xl font-extrabold font-display text-foreground">{card.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function CoursesTab({ isAdmin }: { isAdmin: boolean }) {
  const t = useT();
  const c = t.admin.courses;
  const queryClient = useQueryClient();

  const { data: courses, isLoading } = useListCourses();
  const { mutate: deleteCourse, isPending: isDeleting } = useDeleteCourse({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListCoursesQueryKey() }),
    },
  });

  type CourseRow = { id: number; title: string; description?: string | null; coverImageUrl?: string | null; isPublished: boolean };
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseRow | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
  const [deleteConfirmTitle, setDeleteConfirmTitle] = useState("");

  if (isLoading) return <div className="p-8 text-center text-primary font-bold animate-pulse">{c.loadingCourses}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground font-semibold">{courses?.length || 0} cursos en total</span>
        {(isAdmin) && (
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold gap-2 rounded-xl shadow-sm"
          >
            <Plus className="h-4 w-4" /> {c.createCourse}
          </Button>
        )}
      </div>

      <Card className="border-border/60 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border/60">
              <tr>
                <th className="px-6 py-4 font-bold">{c.columnTitle}</th>
                <th className="px-6 py-4 font-bold">{c.columnStatus}</th>
                <th className="px-6 py-4 font-bold text-right">{c.columnActions}</th>
              </tr>
            </thead>
            <tbody>
              {courses?.map((course) => (
                <tr key={course.id} className="bg-card border-b border-border/40 hover:bg-muted/20 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-foreground">{course.title}</div>
                    {course.description && (
                      <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1 max-w-xs">{course.description}</div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {course.isPublished ? (
                      <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-none font-bold">{c.published}</Badge>
                    ) : (
                      <Badge variant="outline" className="text-amber-600 border-amber-300 font-bold">{c.draft}</Badge>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5 font-bold border-border/60 hover:border-primary/40 hover:text-primary"
                        onClick={() => setEditingCourse(course)}
                      >
                        <Pencil className="h-3.5 w-3.5" /> {c.editCourse}
                      </Button>
                      {isAdmin && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="gap-1.5 font-bold border-border/60 hover:border-destructive/40 hover:text-destructive text-destructive/80"
                          onClick={() => { setDeleteConfirmId(course.id); setDeleteConfirmTitle(course.title); }}
                        >
                          <Trash2 className="h-3.5 w-3.5" /> {c.deleteCourse}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {courses?.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-muted-foreground">{c.noCourses}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <CourseFormDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        mode="create"
      />

      {editingCourse && (
        <CourseFormDialog
          open={!!editingCourse}
          onOpenChange={(open) => { if (!open) setEditingCourse(null); }}
          mode="edit"
          course={editingCourse}
        />
      )}

      <Dialog open={deleteConfirmId !== null} onOpenChange={(open) => { if (!open) setDeleteConfirmId(null); }}>
        <DialogContent className="sm:max-w-[480px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display font-bold text-xl text-destructive flex items-center gap-2">
              <Trash2 className="h-5 w-5" /> {c.deleteCourse}
            </DialogTitle>
            <DialogDescription className="mt-2 text-sm text-foreground/80 leading-relaxed">
              {c.confirmDelete.replace("{{title}}", deleteConfirmTitle)}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4 gap-2">
            <Button variant="ghost" onClick={() => setDeleteConfirmId(null)}>
              {t.common.cancel}
            </Button>
            <Button
              variant="destructive"
              disabled={isDeleting}
              onClick={() => {
                if (deleteConfirmId !== null) {
                  deleteCourse({ courseId: deleteConfirmId });
                  setDeleteConfirmId(null);
                }
              }}
            >
              {isDeleting ? t.common.deleting : t.common.delete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CourseFormDialog({
  open, onOpenChange, mode, course
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  mode: "create" | "edit";
  course?: { id: number; title: string; description?: string | null; coverImageUrl?: string | null; isPublished: boolean };
}) {
  const t = useT();
  const d = t.courses.dialog;
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    title: course?.title ?? "",
    description: course?.description ?? "",
    coverImageUrl: course?.coverImageUrl ?? "",
    isPublished: course?.isPublished ?? false,
  });

  const { mutate: createCourse, isPending: isCreating } = useCreateCourse({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCoursesQueryKey() });
        onOpenChange(false);
      },
    },
  });

  const { mutate: updateCourse, isPending: isUpdating } = useUpdateCourse({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCoursesQueryKey() });
        onOpenChange(false);
      },
    },
  });

  const isPending = isCreating || isUpdating;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      title: formData.title,
      description: formData.description || undefined,
      coverImageUrl: formData.coverImageUrl || undefined,
      isPublished: formData.isPublished,
    };
    if (mode === "create") {
      createCourse({ data });
    } else if (course) {
      updateCourse({ courseId: course.id, data });
    }
  };

  const isEdit = mode === "edit";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] p-0 overflow-hidden bg-card border-none shadow-2xl rounded-2xl">
        <div className="bg-primary p-6 text-primary-foreground">
          <DialogTitle className="text-2xl font-bold font-display">{isEdit ? d.editTitle : d.title}</DialogTitle>
          <DialogDescription className="text-primary-foreground/70 mt-1 text-sm">
            {isEdit ? d.editDescription : d.description}
          </DialogDescription>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground">{d.courseTitle}</label>
            <Input
              required
              placeholder={d.courseTitlePlaceholder}
              className="bg-muted/50 border-transparent focus-visible:ring-accent"
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground">{d.descriptionLabel}</label>
            <textarea
              className="w-full min-h-[100px] p-3 rounded-lg border-transparent bg-muted/50 focus:outline-none focus:ring-2 focus:ring-accent text-sm"
              placeholder={d.descriptionPlaceholder}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground">{d.coverImageUrl} <span className="font-normal text-muted-foreground">({t.common.optional})</span></label>
            <Input
              placeholder={d.coverImageUrlPlaceholder}
              className="bg-muted/50 border-transparent"
              value={formData.coverImageUrl}
              onChange={e => setFormData({ ...formData, coverImageUrl: e.target.value })}
            />
          </div>
          <div className="flex items-center gap-3 pt-1">
            <input
              type="checkbox"
              id={`publish-${mode}`}
              className="h-5 w-5 rounded border-gray-300 text-accent focus:ring-accent"
              checked={formData.isPublished}
              onChange={e => setFormData({ ...formData, isPublished: e.target.checked })}
            />
            <label htmlFor={`publish-${mode}`} className="text-sm font-semibold text-foreground cursor-pointer">
              {d.publishImmediately}
            </label>
          </div>
          <DialogFooter className="pt-4 border-t border-border/50">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>{t.common.cancel}</Button>
            <Button type="submit" disabled={isPending} className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-6">
              {isPending ? (isEdit ? d.updating : d.creating) : (isEdit ? d.updateCourse : d.createCourse)}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function UsersTab({ isAdmin }: { isAdmin: boolean }) {
  const t = useT();
  const u = t.admin.users;
  const { data: users, isLoading } = useListUsers();
  const queryClient = useQueryClient();
  const { mutate: updateRole } = useUpdateUser({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() })
    }
  });

  if (isLoading) return <div className="p-8 text-center text-primary font-bold animate-pulse">{u.loadingUsers}</div>;

  return (
    <Card className="border-border/60 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border/60">
            <tr>
              <th className="px-6 py-4 font-bold">{u.columnUser}</th>
              <th className="px-6 py-4 font-bold">{u.columnEmail}</th>
              <th className="px-6 py-4 font-bold">{u.columnJoined}</th>
              <th className="px-6 py-4 font-bold text-right">{u.columnRole}</th>
            </tr>
          </thead>
          <tbody>
            {users?.map((usr) => (
              <tr key={usr.id} className="bg-card border-b border-border/40 hover:bg-muted/20 transition-colors">
                <td className="px-6 py-4 font-medium text-foreground">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0 text-base">
                      {usr.firstName?.[0] || 'U'}
                    </div>
                    <div>
                      <div className="font-semibold">{usr.firstName} {usr.lastName}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-muted-foreground">{usr.email || t.common.nA}</td>
                <td className="px-6 py-4 text-muted-foreground">
                  {format(new Date(usr.createdAt), "d MMM yyyy", { locale: esLocale })}
                </td>
                <td className="px-6 py-4 text-right">
                  {isAdmin ? (
                    <select
                      className="bg-muted border border-border/60 text-foreground text-xs rounded-lg focus:ring-primary focus:border-primary px-3 py-1.5 font-bold cursor-pointer outline-none"
                      value={usr.role}
                      onChange={(e) => updateRole({ userId: usr.id, data: { role: e.target.value as any } })}
                    >
                      <option value="participant">{u.roles.participant}</option>
                      <option value="tutor">{u.roles.tutor}</option>
                      <option value="admin">{u.roles.admin}</option>
                    </select>
                  ) : (
                    <span className="px-2.5 py-1 bg-muted rounded-md text-xs font-bold capitalize text-muted-foreground border border-border/60">
                      {u.roles[usr.role as keyof typeof u.roles] ?? usr.role}
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {users?.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">{u.noUsers}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function ActivityTab() {
  const t = useT();
  const a = t.admin.activity;
  const { data: logs, isLoading } = useListActivityLog();

  if (isLoading) return <div className="p-8 text-center text-primary font-bold animate-pulse">{a.loadingActivity}</div>;

  return (
    <Card className="border-border/60 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border/60">
            <tr>
              <th className="px-6 py-4 font-bold w-48">{a.columnTimestamp}</th>
              <th className="px-6 py-4 font-bold w-32">{a.columnUser}</th>
              <th className="px-6 py-4 font-bold">{a.columnAction}</th>
            </tr>
          </thead>
          <tbody>
            {logs?.map((log) => (
              <tr key={log.id} className="bg-card border-b border-border/40 hover:bg-muted/20 transition-colors">
                <td className="px-6 py-4 text-muted-foreground font-mono text-xs">
                  {format(new Date(log.createdAt), "dd/MM/yy HH:mm:ss")}
                </td>
                <td className="px-6 py-4 font-bold text-foreground">
                  #{log.userId}
                </td>
                <td className="px-6 py-4">
                  <span className="font-semibold text-primary">{log.action}</span>
                  {log.details && (
                    <p className="text-xs text-muted-foreground mt-1">{log.details}</p>
                  )}
                </td>
              </tr>
            ))}
            {logs?.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-12 text-center text-muted-foreground">{a.noActivity}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
