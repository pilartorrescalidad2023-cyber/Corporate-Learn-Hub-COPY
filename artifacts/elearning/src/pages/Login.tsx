import { useAuth } from "@workspace/replit-auth-web";
import { Button } from "@/components/ui/button";
import { GraduationCap, ArrowRight, ShieldCheck, Zap, Globe } from "lucide-react";
import { motion } from "framer-motion";
import { Redirect } from "wouter";
import { useT } from "@/i18n";

export function Login() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const t = useT();

  if (isLoading) return null;
  if (isAuthenticated) return <Redirect to="/dashboard" />;

  const features = [
    { icon: ShieldCheck, label: t.auth.secure },
    { icon: Zap, label: t.auth.fast },
    { icon: Globe, label: t.auth.accessible },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background font-sans overflow-hidden">
      <div className="relative hidden md:flex md:w-5/12 lg:w-1/2 flex-col justify-between p-12 overflow-hidden bg-primary">
        <img
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`}
          alt="Fondo abstracto"
          className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/80 to-transparent z-0" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="bg-accent p-2.5 rounded-xl shadow-lg shadow-accent/20">
            <GraduationCap className="h-8 w-8 text-primary-foreground" />
          </div>
          <span className="text-2xl font-bold font-display text-primary-foreground tracking-tight">
            VOI E-Learning
          </span>
        </div>

        <div className="relative z-10 mt-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h1 className="text-4xl lg:text-5xl font-extrabold font-display text-primary-foreground leading-tight mb-6">
              {t.auth.tagline.split(" ").slice(0, 3).join(" ")} <br />
              <span className="text-accent">{t.auth.tagline.split(" ").slice(3).join(" ")}</span>
            </h1>
            <p className="text-lg text-primary-foreground/80 max-w-md font-medium leading-relaxed">
              {t.auth.taglineSubtitle}
            </p>
          </motion.div>

          <div className="flex gap-6 mt-12">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.4 + i * 0.1 }}
                className="flex items-center gap-2 text-primary-foreground/70"
              >
                <feature.icon className="h-5 w-5 text-accent" />
                <span className="text-sm font-semibold">{feature.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-12 relative bg-background">
        <div className="md:hidden flex flex-col items-center mb-12">
          <div className="bg-primary p-3 rounded-2xl shadow-xl shadow-primary/20 mb-4">
            <GraduationCap className="h-10 w-10 text-accent" />
          </div>
          <h1 className="text-3xl font-extrabold font-display text-primary">VOI Learn</h1>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md bg-card rounded-3xl shadow-xl shadow-primary/5 border border-border/50 p-8 sm:p-10"
        >
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-foreground font-display mb-3">{t.auth.welcomeBack}</h2>
            <p className="text-muted-foreground">{t.auth.signInSubtitle}</p>
          </div>

          <div className="space-y-6">
            <Button
              size="lg"
              className="w-full h-14 text-base font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all group"
              onClick={() => login()}
            >
              {t.auth.signInButton}
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-4 text-muted-foreground font-semibold">{t.auth.ssoLabel}</span>
              </div>
            </div>

            <p className="text-center text-xs text-muted-foreground">
              {t.auth.termsNotice}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
