import { useRoute, Link } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { 
  useGetCourse, 
  useListModules, 
  useListContents,
  useMarkModuleComplete,
  useCreateContent,
  getListContentsQueryKey,
  getListMyProgressQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { 
  ArrowLeft, 
  CheckCircle, 
  FileText, 
  Video, 
  Image as ImageIcon, 
  FileBox,
  ChevronRight,
  Plus
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export function ModuleViewer() {
  const [, params] = useRoute("/courses/:courseId/modules/:moduleId");
  const courseId = parseInt(params?.courseId || "0");
  const moduleId = parseInt(params?.moduleId || "0");
  
  const { user } = useAuth();
  const isAdminOrTutor = user?.role === "admin" || user?.role === "tutor";
  const queryClient = useQueryClient();

  const { data: course } = useGetCourse(courseId, { query: { enabled: !!courseId }});
  const { data: modules } = useListModules(courseId, { query: { enabled: !!courseId }});
  const { data: contents, isLoading } = useListContents(moduleId, { query: { enabled: !!moduleId }});
  
  const { mutate: markComplete, isPending: isMarking } = useMarkModuleComplete({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListMyProgressQueryKey() });
        // Optional: show a toast here
      }
    }
  });

  const [activeContentId, setActiveContentId] = useState<number | null>(null);
  const [isAddContentOpen, setIsAddContentOpen] = useState(false);

  // Set first content as active initially
  const activeContent = useMemo(() => {
    if (!contents || contents.length === 0) return null;
    if (activeContentId) return contents.find(c => c.id === activeContentId) || contents[0];
    return contents[0];
  }, [contents, activeContentId]);

  const currentModule = modules?.find(m => m.id === moduleId);
  
  // Find prev/next modules for navigation
  const currentModuleIndex = modules?.findIndex(m => m.id === moduleId) ?? -1;
  const nextModule = currentModuleIndex >= 0 && currentModuleIndex < (modules?.length || 0) - 1 ? modules![currentModuleIndex + 1] : null;

  if (isLoading) return <div className="h-screen flex items-center justify-center text-primary font-bold animate-pulse">Loading content...</div>;

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] -m-4 md:-m-8 bg-background">
      {/* Top Bar */}
      <header className="h-16 shrink-0 border-b border-border/50 bg-card px-6 flex items-center justify-between z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <Link href={`/courses/${courseId}`} className="text-muted-foreground hover:text-primary transition-colors p-2 -ml-2 rounded-lg hover:bg-muted">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="h-6 w-px bg-border/60 hidden md:block"></div>
          <div>
            <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{course?.title}</h2>
            <h1 className="text-base font-bold font-display text-foreground leading-tight truncate max-w-[200px] md:max-w-md">
              {currentModule?.title}
            </h1>
          </div>
        </div>
        
        <Button 
          onClick={() => markComplete({ data: { courseId, moduleId } })}
          disabled={isMarking}
          className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold rounded-xl shadow-lg shadow-accent/20"
        >
          <CheckCircle className="mr-2 h-4 w-4" />
          {isMarking ? "Saving..." : "Complete Module"}
        </Button>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Contents List */}
        <aside className="w-64 shrink-0 border-r border-border/50 bg-muted/10 overflow-y-auto hidden md:flex flex-col">
          <div className="p-4 border-b border-border/50 flex justify-between items-center bg-card">
            <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Module Content</h3>
            {isAdminOrTutor && (
              <AddContentDialog moduleId={moduleId} open={isAddContentOpen} onOpenChange={setIsAddContentOpen} />
            )}
          </div>
          <nav className="p-3 space-y-1">
            {contents?.map((content, idx) => (
              <button
                key={content.id}
                onClick={() => setActiveContentId(content.id)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-all ${
                  (activeContent?.id === content.id) 
                    ? "bg-primary text-primary-foreground font-semibold shadow-md" 
                    : "hover:bg-muted text-foreground/80 font-medium"
                }`}
              >
                <ContentIcon type={content.contentType} active={activeContent?.id === content.id} />
                <span className="truncate text-sm flex-1">{content.title}</span>
              </button>
            ))}
            {contents?.length === 0 && (
              <div className="text-center p-4 text-sm text-muted-foreground">No content added yet.</div>
            )}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto bg-card relative">
          {activeContent ? (
            <div className="max-w-4xl mx-auto p-6 md:p-12 pb-24">
              <motion.div
                key={activeContent.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="mb-8">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase tracking-wider mb-4">
                    <ContentIcon type={activeContent.contentType} active={false} />
                    {activeContent.contentType}
                  </div>
                  <h1 className="text-3xl md:text-4xl font-extrabold font-display text-foreground leading-tight">
                    {activeContent.title}
                  </h1>
                </div>

                <div className="prose prose-lg max-w-none prose-headings:font-display prose-headings:text-primary prose-a:text-accent prose-img:rounded-2xl">
                  <ContentRenderer content={activeContent} />
                </div>
              </motion.div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground p-8 text-center">
              <FileBox className="h-16 w-16 mb-4 opacity-20" />
              <p className="text-lg font-display font-bold">Select a content item from the sidebar to begin.</p>
              {isAdminOrTutor && <p className="mt-2">Or add new content to this module.</p>}
            </div>
          )}

          {/* Next Module Navigation */}
          {nextModule && (
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background via-background/90 to-transparent flex justify-end pointer-events-none">
              <Link href={`/courses/${courseId}/modules/${nextModule.id}`} className="pointer-events-auto flex items-center gap-3 bg-card border border-border/60 hover:border-primary/50 shadow-lg px-6 py-4 rounded-2xl group transition-all hover:shadow-xl hover:-translate-y-1">
                <div className="text-right">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Next Module</p>
                  <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{nextModule.title}</p>
                </div>
                <div className="h-10 w-10 bg-primary/10 text-primary rounded-full flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                  <ChevronRight className="h-5 w-5" />
                </div>
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function ContentIcon({ type, active }: { type: string, active?: boolean }) {
  const props = { className: `h-4 w-4 shrink-0 ${active ? "text-primary-foreground/80" : "text-primary/60"}` };
  switch(type) {
    case 'text': return <FileText {...props} />;
    case 'video': return <Video {...props} />;
    case 'image': return <ImageIcon {...props} />;
    case 'pdf': return <FileBox {...props} />;
    default: return <FileText {...props} />;
  }
}

function ContentRenderer({ content }: { content: any }) {
  switch(content.contentType) {
    case 'text':
      return <ReactMarkdown>{content.body || ""}</ReactMarkdown>;
    case 'video':
      // Very basic handling - assume youtube/vimeo embed url or direct mp4
      if (content.url?.includes('youtube') || content.url?.includes('vimeo')) {
        return (
          <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-xl border border-border/50">
            <iframe src={content.url} className="w-full h-full" allowFullScreen></iframe>
          </div>
        );
      }
      return (
        <video src={content.url} controls className="w-full rounded-2xl shadow-xl border border-border/50">
          Your browser does not support the video tag.
        </video>
      );
    case 'image':
      return <img src={content.url} alt={content.title} className="w-full rounded-2xl shadow-xl border border-border/50 object-cover" />;
    case 'pdf':
      return (
        <div className="aspect-[3/4] w-full max-w-3xl mx-auto rounded-2xl overflow-hidden shadow-xl border border-border/50">
          <iframe src={content.url} className="w-full h-full"></iframe>
        </div>
      );
    default:
      return <div>Unsupported content type.</div>;
  }
}

function AddContentDialog({ moduleId, open, onOpenChange }: { moduleId: number, open: boolean, onOpenChange: (o: boolean) => void }) {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useCreateContent({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListContentsQueryKey(moduleId) });
        onOpenChange(false);
      }
    }
  });

  const [formData, setFormData] = useState({ title: "", contentType: "text" as any, body: "", url: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate({ moduleId, data: formData });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <button className="p-1.5 hover:bg-muted text-muted-foreground hover:text-foreground rounded-md transition-colors">
          <Plus className="h-4 w-4" />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display font-bold">Add Content</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <label className="text-sm font-bold">Type</label>
            <select 
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.contentType}
              onChange={e => setFormData({...formData, contentType: e.target.value as any})}
            >
              <option value="text">Rich Text (Markdown)</option>
              <option value="video">Video URL</option>
              <option value="image">Image URL</option>
              <option value="pdf">PDF URL</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold">Title</label>
            <Input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
          </div>
          
          {formData.contentType === 'text' ? (
            <div className="space-y-2">
              <label className="text-sm font-bold">Markdown Content</label>
              <textarea 
                className="w-full min-h-[150px] p-3 rounded-md border border-input bg-transparent text-sm font-mono focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                value={formData.body} 
                onChange={e => setFormData({...formData, body: e.target.value})} 
                placeholder="# Heading&#10;Write content here..."
              />
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-sm font-bold">Media URL</label>
              <Input required type="url" placeholder="https://..." value={formData.url} onChange={e => setFormData({...formData, url: e.target.value})} />
            </div>
          )}
          
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending} className="bg-primary text-primary-foreground font-bold">
              {isPending ? "Saving..." : "Add Content"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
