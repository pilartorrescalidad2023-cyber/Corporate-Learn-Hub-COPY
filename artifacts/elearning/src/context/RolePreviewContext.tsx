import { createContext, useContext, useState } from "react";
import { useAuth } from "@workspace/replit-auth-web";

type Role = "admin" | "tutor" | "participant";

interface RolePreviewContextValue {
  previewRole: Role | null;
  setPreviewRole: (role: Role | null) => void;
  effectiveRole: Role;
  isPreviewActive: boolean;
}

const RolePreviewContext = createContext<RolePreviewContextValue>({
  previewRole: null,
  setPreviewRole: () => {},
  effectiveRole: "participant",
  isPreviewActive: false,
});

export function RolePreviewProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [previewRole, setPreviewRole] = useState<Role | null>(null);

  const actualRole = (user?.role as Role) || "participant";
  const effectiveRole = previewRole ?? actualRole;
  const isPreviewActive = previewRole !== null && previewRole !== actualRole;

  return (
    <RolePreviewContext.Provider value={{ previewRole, setPreviewRole, effectiveRole, isPreviewActive }}>
      {children}
    </RolePreviewContext.Provider>
  );
}

export function useRolePreview() {
  return useContext(RolePreviewContext);
}
