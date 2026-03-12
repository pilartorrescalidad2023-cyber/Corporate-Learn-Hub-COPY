import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { useListCourses, useCreateCourse } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListCoursesQueryKey } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Search, Plus, BookOpen, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";

export function Courses() {
  const { user } = useAuth();
  const isAdminOrTutor = user?.role === "admin" || user?.role === "tutor";
  
  const { data: courses, isLoading, error } = useListCourses();
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const filteredCourses = courses?.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (c.description?.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold font-display text-foreground tracking-tight">Course Catalog</h1>
          <p className="text-muted-foreground mt-2 text-lg">Explore training materials to advance your career.</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Search courses..." 
              className="pl-10 bg-card border-border/60 shadow-sm h-12 rounded-xl focus-visible:ring-accent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          {isAdminOrTutor && (
            <CreateCourseDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} />
          )}
        </div>
      </div>

      {/* Course Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="rounded-2xl border bg-card h-[380px] animate-pulse">
              <div className="h-48 bg-muted rounded-t-2xl w-full"></div>
              <div className="p-5 space-y-4">
                <div className="h-6 bg-muted rounded w-3/4"></div>
                <div className="h-4 bg-muted rounded w-full"></div>
                <div className="h-4 bg-muted rounded w-5/6"></div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-destructive/10 text-destructive p-6 rounded-2xl flex items-center gap-3">
          <AlertCircle className="h-6 w-6" />
          <p className="font-semibold">Failed to load courses. Please try again later.</p>
        </div>
      ) : filteredCourses?.length === 0 ? (
        <div className="bg-muted/30 border-2 border-dashed border-border p-12 rounded-3xl text-center flex flex-col items-center">
          <BookOpen className="h-16 w-16 text-muted-foreground/50 mb-4" />
          <h3 className="text-xl font-bold font-display text-foreground">No courses found</h3>
          <p className="text-muted-foreground mt-2">Try adjusting your search terms.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredCourses?.map((course, i) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              key={course.id}
            >
              <Link href={`/courses/${course.id}`}>
                <Card className="h-full cursor-pointer group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-border/60 overflow-hidden flex flex-col bg-card">
                  <div className="relative h-48 overflow-hidden bg-muted">
                    <img 
                      src={course.coverImageUrl || `${import.meta.env.BASE_URL}images/course-placeholder.png`} 
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    {!course.isPublished && (
                      <Badge className="absolute top-3 right-3 bg-amber-500 text-white border-none shadow-lg">Draft</Badge>
                    )}
                  </div>
                  <CardContent className="p-6 flex-1 flex flex-col">
                    <h3 className="text-xl font-bold font-display text-foreground line-clamp-2 mb-2 group-hover:text-primary transition-colors">
                      {course.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
                      {course.description || "No description provided for this course."}
                    </p>
                    <div className="flex items-center gap-4 text-xs font-semibold text-muted-foreground pt-4 border-t border-border/50">
                      <div className="flex items-center gap-1.5">
                        <Clock className="h-4 w-4 text-primary/70" />
                        <span>Self-paced</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

// Sub-component for Dialog to keep things clean
function CreateCourseDialog({ open, onOpenChange }: { open: boolean, onOpenChange: (o: boolean) => void }) {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useCreateCourse({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCoursesQueryKey() });
        onOpenChange(false);
      }
    }
  });

  const [formData, setFormData] = useState({ title: "", description: "", coverImageUrl: "", isPublished: false });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate({ data: formData });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="h-12 px-6 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg font-bold gap-2">
          <Plus className="h-5 w-5" /> Create Course
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden bg-card border-none shadow-2xl rounded-2xl">
        <div className="bg-primary p-6 text-primary-foreground">
          <DialogTitle className="text-2xl font-bold font-display">New Course</DialogTitle>
          <DialogDescription className="text-primary-foreground/70 mt-1 text-sm">
            Set up the foundation for a new learning experience.
          </DialogDescription>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground">Course Title</label>
            <Input 
              required 
              placeholder="e.g. Advanced Leadership Skills" 
              className="bg-muted/50 border-transparent focus-visible:ring-accent focus-visible:border-accent"
              value={formData.title} 
              onChange={e => setFormData({...formData, title: e.target.value})} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground">Description</label>
            <textarea 
              className="w-full min-h-[100px] p-3 rounded-lg border-transparent bg-muted/50 focus:outline-none focus:ring-2 focus:ring-accent text-sm"
              placeholder="Provide a brief overview of what participants will learn..."
              value={formData.description} 
              onChange={e => setFormData({...formData, description: e.target.value})} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-foreground">Cover Image URL (Optional)</label>
            <Input 
              placeholder="https://images.unsplash.com/..." 
              className="bg-muted/50 border-transparent"
              value={formData.coverImageUrl} 
              onChange={e => setFormData({...formData, coverImageUrl: e.target.value})} 
            />
          </div>
          <div className="flex items-center gap-3 pt-2">
            <input 
              type="checkbox" 
              id="publish"
              className="h-5 w-5 rounded border-gray-300 text-accent focus:ring-accent"
              checked={formData.isPublished}
              onChange={e => setFormData({...formData, isPublished: e.target.checked})}
            />
            <label htmlFor="publish" className="text-sm font-semibold text-foreground cursor-pointer">
              Publish immediately
            </label>
          </div>
          <DialogFooter className="pt-4 border-t border-border/50">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending} className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold px-6">
              {isPending ? "Creating..." : "Create Course"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
