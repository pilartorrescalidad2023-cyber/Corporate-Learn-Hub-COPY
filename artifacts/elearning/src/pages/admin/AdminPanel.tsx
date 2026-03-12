import { useAuth } from "@workspace/replit-auth-web";
import { Redirect } from "wouter";
import { useListUsers, useUpdateUser, useListActivityLog } from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";
import { ShieldCheck, Users, Activity, Settings2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListUsersQueryKey } from "@workspace/api-client-react";

export function AdminPanel() {
  const { user } = useAuth();
  
  if (user?.role !== "admin" && user?.role !== "tutor") {
    return <Redirect to="/dashboard" />;
  }

  const isAdmin = user?.role === "admin";

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex items-center gap-4 border-b border-border/50 pb-6">
        <div className="h-14 w-14 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
          <Settings2 className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold font-display text-foreground tracking-tight">System Administration</h1>
          <p className="text-muted-foreground mt-1">Manage users, oversee courses, and monitor platform activity.</p>
        </div>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="bg-muted/50 p-1 rounded-xl flex w-full md:w-auto md:inline-flex mb-8">
          <TabsTrigger value="users" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-primary py-2.5 px-6 font-bold flex items-center gap-2">
            <Users className="h-4 w-4" /> Users
          </TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="activity" className="rounded-lg data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:text-primary py-2.5 px-6 font-bold flex items-center gap-2">
              <Activity className="h-4 w-4" /> Activity Log
            </TabsTrigger>
          )}
        </TabsList>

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

function UsersTab({ isAdmin }: { isAdmin: boolean }) {
  const { data: users, isLoading } = useListUsers();
  const queryClient = useQueryClient();
  const { mutate: updateRole } = useUpdateUser({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getListUsersQueryKey() })
    }
  });

  if (isLoading) return <div className="p-8 text-center text-primary font-bold animate-pulse">Loading users...</div>;

  return (
    <Card className="border-border/60 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border/60">
            <tr>
              <th className="px-6 py-4 font-bold">User</th>
              <th className="px-6 py-4 font-bold">Email</th>
              <th className="px-6 py-4 font-bold">Joined</th>
              <th className="px-6 py-4 font-bold text-right">Role</th>
            </tr>
          </thead>
          <tbody>
            {users?.map((u) => (
              <tr key={u.id} className="bg-card border-b border-border/40 hover:bg-muted/20 transition-colors">
                <td className="px-6 py-4 font-medium text-foreground flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                    {u.firstName?.[0] || 'U'}
                  </div>
                  {u.firstName} {u.lastName}
                </td>
                <td className="px-6 py-4 text-muted-foreground">{u.email || 'N/A'}</td>
                <td className="px-6 py-4 text-muted-foreground">
                  {format(new Date(u.createdAt), "MMM d, yyyy")}
                </td>
                <td className="px-6 py-4 text-right">
                  {isAdmin ? (
                    <select 
                      className="bg-muted border border-border/60 text-foreground text-xs rounded-lg focus:ring-primary focus:border-primary px-3 py-1.5 font-bold cursor-pointer outline-none"
                      value={u.role}
                      onChange={(e) => updateRole({ userId: u.id, data: { role: e.target.value as any } })}
                    >
                      <option value="participant">Participant</option>
                      <option value="tutor">Tutor</option>
                      <option value="admin">Admin</option>
                    </select>
                  ) : (
                    <span className="px-2.5 py-1 bg-muted rounded-md text-xs font-bold capitalize text-muted-foreground border border-border/60">
                      {u.role}
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {users?.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">No users found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function ActivityTab() {
  const { data: logs, isLoading } = useListActivityLog();

  if (isLoading) return <div className="p-8 text-center text-primary font-bold animate-pulse">Loading activity...</div>;

  return (
    <Card className="border-border/60 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border/60">
            <tr>
              <th className="px-6 py-4 font-bold w-48">Timestamp</th>
              <th className="px-6 py-4 font-bold w-32">User ID</th>
              <th className="px-6 py-4 font-bold">Action</th>
            </tr>
          </thead>
          <tbody>
            {logs?.map((log) => (
              <tr key={log.id} className="bg-card border-b border-border/40 hover:bg-muted/20 transition-colors">
                <td className="px-6 py-4 text-muted-foreground font-mono text-xs">
                  {format(new Date(log.createdAt), "MM/dd/yy HH:mm:ss")}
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
                <td colSpan={3} className="px-6 py-12 text-center text-muted-foreground">No activity recorded yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
