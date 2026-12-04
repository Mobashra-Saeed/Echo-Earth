import { useNavigate } from "react-router-dom";
import { Globe, Home, ArrowRight, ArrowLeft } from "lucide-react";

export default function NotFoundScreen() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 pt-20 pb-16 animate-fade-in">
      <div className="w-full max-w-xl mx-auto text-center">
        {/* Radar / signal-lost visual */}
        <div
          className="relative w-40 h-40 sm:w-48 sm:h-48 mx-auto mb-8 animate-slide-up"
          aria-hidden="true"
        >
          {/* Orbit rings */}
          <div className="absolute inset-0 rounded-full border border-primary/15" />
          <div className="absolute inset-[18%] rounded-full border border-primary/10" />
          <div className="absolute inset-[36%] rounded-full border border-primary/10" />

          {/* Sweep */}
          <div
            className="absolute inset-0 rounded-full animate-spin"
            style={{ animationDuration: "8s" }}
          >
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  "conic-gradient(from 0deg, transparent 0deg, var(--color-glow) 55deg, transparent 110deg)",
              }}
            />
          </div>

          {/* Center globe */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-primary/12 ring-1 ring-primary/25 flex items-center justify-center animate-pulse-soft shadow-sm">
              <Globe size={24} className="text-primary" />
            </div>
          </div>
        </div>

        {/* Headline */}
        <div className="animate-slide-up stagger-1">
          <span
            aria-hidden="true"
            className="font-heading text-7xl sm:text-8xl font-extrabold tracking-tight leading-none gradient-text select-none"
          >
            404
          </span>
          <div className="heading-lines-stacked">
            <span />
            <span />
          </div>

          <h1 className="font-heading text-xl sm:text-2xl font-bold text-foreground">
            Page not found
          </h1>
          <p className="text-muted text-sm sm:text-base max-w-md mx-auto leading-relaxed mt-3">
            The page you&rsquo;re looking for has drifted off the map &mdash; it may
            have moved, been renamed, or never existed.
          </p>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 animate-slide-up stagger-3">
          <button
            onClick={() => navigate("/")}
            className="btn-primary w-full sm:w-auto"
            title="Return to the EchoEarth AI homepage"
            aria-label="Go back to the EchoEarth AI homepage"
          >
            <Home size={18} />
            Back to EchoEarth AI
            <ArrowRight size={16} />
          </button>
          <button
            onClick={() => window.history.back()}
            className="btn-secondary w-full sm:w-auto"
            title="Go back to the page you were on"
            aria-label="Go back to the previous page"
          >
            <ArrowLeft size={16} />
            Go back
          </button>
        </div>
      </div>
    </div>
  );
}
