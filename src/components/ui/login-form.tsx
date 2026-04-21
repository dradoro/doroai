import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, ArrowRight, Eye, EyeOff } from "lucide-react";
import { supabase } from "@/lib/supabase";

// ─── WebGL shaders ────────────────────────────────────────────────────────────

const vertexSmokeySource = `
  attribute vec4 a_position;
  void main() { gl_Position = a_position; }
`;

const fragmentSmokeySource = `
precision mediump float;
uniform vec2 iResolution;
uniform float iTime;
uniform vec2 iMouse;
uniform vec3 u_color;

void mainImage(out vec4 fragColor, in vec2 fragCoord){
    vec2 centeredUV = (2.0 * fragCoord - iResolution.xy) / min(iResolution.x, iResolution.y);
    float time = iTime * 0.4;
    vec2 mouse = iMouse / iResolution;
    vec2 ripple = 2.0 * mouse - 1.0;
    vec2 d = centeredUV;
    for (float i = 1.0; i < 7.0; i++) {
        d.x += 0.4 / i * cos(i * 2.0 * d.y + time + ripple.x * 3.14);
        d.y += 0.4 / i * cos(i * 2.0 * d.x + time + ripple.y * 3.14);
    }
    float wave = abs(sin(d.x + d.y + time));
    float glow = smoothstep(0.9, 0.1, wave) * 0.55;
    fragColor = vec4(u_color * glow, 1.0);
}
void main() { mainImage(gl_FragColor, gl_FragCoord.xy); }
`;

// ─── SmokeyBackground ─────────────────────────────────────────────────────────

interface SmokeyBackgroundProps {
  color?: string;
  className?: string;
}

export function SmokeyBackground({
  color = "#00E5A0",
  className = "",
}: SmokeyBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const hoverRef = useRef(false);

  const hexToRgb = (hex: string): [number, number, number] => [
    parseInt(hex.slice(1, 3), 16) / 255,
    parseInt(hex.slice(3, 5), 16) / 255,
    parseInt(hex.slice(5, 7), 16) / 255,
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl");
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vertexSmokeySource));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragmentSmokeySource));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(prog, "a_position");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const uRes   = gl.getUniformLocation(prog, "iResolution");
    const uTime  = gl.getUniformLocation(prog, "iTime");
    const uMouse = gl.getUniformLocation(prog, "iMouse");
    const uColor = gl.getUniformLocation(prog, "u_color");
    gl.uniform3f(uColor, ...hexToRgb(color));

    const t0 = Date.now();
    let raf: number;
    const draw = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = w; canvas.height = h;
      gl.viewport(0, 0, w, h);
      const t = (Date.now() - t0) / 1000;
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, t);
      gl.uniform2f(uMouse,
        hoverRef.current ? mouseRef.current.x : w / 2,
        hoverRef.current ? h - mouseRef.current.y : h / 2,
      );
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      raf = requestAnimationFrame(draw);
    };

    const onMove  = (e: MouseEvent) => { const r = canvas.getBoundingClientRect(); mouseRef.current = { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const onEnter = () => { hoverRef.current = true; };
    const onLeave = () => { hoverRef.current = false; };
    canvas.addEventListener("mousemove",  onMove);
    canvas.addEventListener("mouseenter", onEnter);
    canvas.addEventListener("mouseleave", onLeave);
    draw();

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("mousemove",  onMove);
      canvas.removeEventListener("mouseenter", onEnter);
      canvas.removeEventListener("mouseleave", onLeave);
    };
  }, [color]);

  return (
    <div className={`absolute inset-0 w-full h-full overflow-hidden ${className}`}>
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}

// ─── InputField ───────────────────────────────────────────────────────────────

interface InputFieldProps {
  id: string;
  label: string;
  type?: string;
  placeholder: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  rightSlot?: React.ReactNode;
}

function InputField({ id, label, type = "text", placeholder, icon, value, onChange, rightSlot }: InputFieldProps) {
  const [focused, setFocused] = useState(false);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-medium" style={{ color: "#94A3B8" }}>
        {label}
      </label>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          height: 48,
          paddingLeft: 14,
          paddingRight: 14,
          gap: 10,
          borderRadius: 12,
          background: "rgba(10,14,23,0.6)",
          border: `1.5px solid ${focused ? "#00E5A0" : "rgba(30,41,59,0.9)"}`,
          boxShadow: focused ? "0 0 0 3px rgba(0,229,160,0.08)" : "none",
          transition: "border-color 0.2s, box-shadow 0.2s",
        }}
      >
        <span style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 18,
          flexShrink: 0,
          color: focused ? "#00E5A0" : "#475569",
          transition: "color 0.2s",
        }}>
          {icon}
        </span>
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            outline: "none",
            fontSize: 14,
            color: "#E2E8F0",
          }}
        />
        {rightSlot}
      </div>
    </div>
  );
}

// ─── LoginForm ────────────────────────────────────────────────────────────────

export function LoginForm() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw]     = useState(false);
  const [mode, setMode]         = useState<"login" | "signup">("login");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate("/dashboard");
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setError("Vérifiez votre email pour confirmer votre inscription.");
      }
    } catch (err: any) {
      setError(err.message ?? "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) setError(error.message);
  };

  return (
    <div
      className="w-full flex flex-col gap-6"
      style={{
        maxWidth: 420,
        background: "rgba(13,18,30,0.82)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: "1px solid rgba(0,229,160,0.14)",
        borderRadius: 24,
        padding: "40px 36px",
        boxShadow: "0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,229,160,0.06) inset",
      }}
    >
      {/* ── Logo ── */}
      <div className="flex flex-col items-center gap-3">
        <div
          className="flex items-center justify-center"
          style={{ width: 52, height: 52, borderRadius: 14, background: "linear-gradient(135deg,#00E5A0,#00B4D8)", boxShadow: "0 8px 24px rgba(0,229,160,0.3)" }}
        >
          <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="#0A0E17" strokeWidth="1.8">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
          </svg>
        </div>
        <span style={{ fontFamily: "'Space Mono',monospace", fontWeight: 700, fontSize: "1.05rem", color: "#E2E8F0", letterSpacing: "0.02em" }}>
          doroai
        </span>
      </div>

      {/* ── Heading ── */}
      <div className="text-center">
        <h2 className="text-[1.75rem] font-bold text-white tracking-tight leading-tight">
          {mode === "login" ? "Bon retour" : "Créer un compte"}
        </h2>
        <p className="mt-1.5 text-sm" style={{ color: "#64748B" }}>
          {mode === "login" ? "Connectez-vous pour continuer" : "Rejoignez doroai gratuitement"}
        </p>
      </div>

      {/* ── Error / info banner ── */}
      {error && (
        <div style={{
          padding: "10px 14px", borderRadius: 10, fontSize: "0.82rem",
          background: error.includes("Vérifiez") ? "rgba(0,229,160,0.08)" : "rgba(239,68,68,0.08)",
          border: `1px solid ${error.includes("Vérifiez") ? "rgba(0,229,160,0.25)" : "rgba(239,68,68,0.25)"}`,
          color: error.includes("Vérifiez") ? "#00E5A0" : "#F87171",
        }}>
          {error}
        </div>
      )}

      {/* ── Form ── */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">

        {/* Email */}
        <InputField
          id="email"
          label="Adresse email"
          type="email"
          placeholder="vous@exemple.com"
          icon={<Mail size={16} />}
          value={email}
          onChange={setEmail}
        />

        {/* Password */}
        <InputField
          id="password"
          label="Mot de passe"
          type={showPw ? "text" : "password"}
          placeholder="••••••••"
          icon={<Lock size={16} />}
          value={password}
          onChange={setPassword}
          rightSlot={
            <button
              type="button"
              onClick={() => setShowPw(p => !p)}
              className="flex-shrink-0 transition-colors"
              style={{ color: "#475569" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#00E5A0")}
              onMouseLeave={e => (e.currentTarget.style.color = "#475569")}
            >
              {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          }
        />

        {/* Forgot password */}
        <div className="flex justify-end -mt-1">
          <a
            href="#"
            className="text-xs transition-colors"
            style={{ color: "#475569" }}
            onMouseEnter={e => (e.currentTarget.style.color = "#00E5A0")}
            onMouseLeave={e => (e.currentTarget.style.color = "#475569")}
          >
            Mot de passe oublié ?
          </a>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="group relative w-full flex items-center justify-center gap-2 font-semibold text-sm rounded-xl transition-all duration-200 overflow-hidden"
          style={{
            height: 48,
            background: loading ? "rgba(0,229,160,0.5)" : "linear-gradient(135deg,#00E5A0 0%,#00B4D8 100%)",
            color: "#0A0E17",
            boxShadow: "0 4px 20px rgba(0,229,160,0.3)",
            cursor: loading ? "not-allowed" : "pointer",
          }}
          onMouseEnter={e => { if (!loading) e.currentTarget.style.boxShadow = "0 8px 30px rgba(0,229,160,0.45)"; }}
          onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,229,160,0.3)")}
        >
          {loading ? "Chargement…" : mode === "login" ? "Se connecter" : "S'inscrire"}
          {!loading && <ArrowRight size={16} className="transform group-hover:translate-x-0.5 transition-transform duration-200" />}
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="flex-1 h-px" style={{ background: "rgba(30,41,59,0.9)" }} />
          <span className="text-[11px] font-medium tracking-widest" style={{ color: "#334155" }}>
            OU CONTINUER AVEC
          </span>
          <div className="flex-1 h-px" style={{ background: "rgba(30,41,59,0.9)" }} />
        </div>

        {/* Google */}
        <button
          type="button"
          onClick={handleGoogle}
          className="w-full flex items-center justify-center gap-3 font-medium text-sm rounded-xl transition-all duration-200"
          style={{
            height: 48,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.09)",
            color: "#CBD5E1",
            cursor: "pointer",
          }}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.16)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)"; }}
        >
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039L38.802 8.841C34.553 4.806 29.613 2.5 24 2.5C11.983 2.5 2.5 11.983 2.5 24s9.483 21.5 21.5 21.5S45.5 36.017 45.5 24c0-1.538-.135-3.022-.389-4.417z"/>
            <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12.5 24 12.5c3.059 0 5.842 1.154 7.961 3.039l5.839-5.841C34.553 4.806 29.613 2.5 24 2.5C16.318 2.5 9.642 6.723 6.306 14.691z"/>
            <path fill="#4CAF50" d="M24 45.5c5.613 0 10.553-2.306 14.802-6.341l-5.839-5.841C30.842 35.846 27.059 38 24 38c-5.039 0-9.345-2.608-11.124-6.481l-6.571 4.819C9.642 41.277 16.318 45.5 24 45.5z"/>
            <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l5.839 5.841C44.196 35.123 45.5 29.837 45.5 24c0-1.538-.135-3.022-.389-4.417z"/>
          </svg>
          Continuer avec Google
        </button>
      </form>

      {/* ── Footer ── */}
      <p className="text-center text-xs" style={{ color: "#475569" }}>
        {mode === "login" ? "Pas encore de compte ?" : "Déjà un compte ?"}{" "}
        <button
          type="button"
          onClick={() => { setMode(m => m === "login" ? "signup" : "login"); setError(null); }}
          className="font-semibold transition-colors"
          style={{ color: "#00E5A0", background: "none", border: "none", cursor: "pointer", padding: 0 }}
          onMouseEnter={e => (e.currentTarget.style.color = "#00B4D8")}
          onMouseLeave={e => (e.currentTarget.style.color = "#00E5A0")}
        >
          {mode === "login" ? "S'inscrire" : "Se connecter"}
        </button>
      </p>
    </div>
  );
}
