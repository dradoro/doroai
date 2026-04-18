import React, { useState, useMemo, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type Uniforms = {
  [key: string]: {
    value: number[] | number[][] | number;
    type: string;
  };
};

interface ShaderProps {
  source: string;
  uniforms: {
    [key: string]: {
      value: number[] | number[][] | number;
      type: string;
    };
  };
  maxFps?: number;
}

interface SignInPageProps {
  className?: string;
}

export const CanvasRevealEffect = ({
  animationSpeed = 10,
  opacities = [0.3, 0.3, 0.3, 0.5, 0.5, 0.5, 0.8, 0.8, 0.8, 1],
  colors = [[0, 255, 255]],
  containerClassName,
  dotSize,
  showGradient = true,
  reverse = false,
}: {
  animationSpeed?: number;
  opacities?: number[];
  colors?: number[][];
  containerClassName?: string;
  dotSize?: number;
  showGradient?: boolean;
  reverse?: boolean;
}) => {
  return (
    <div className={cn("h-full relative w-full", containerClassName)}>
      <div className="h-full w-full">
        <DotMatrix
          colors={colors ?? [[0, 255, 255]]}
          dotSize={dotSize ?? 3}
          opacities={opacities ?? [0.3, 0.3, 0.3, 0.5, 0.5, 0.5, 0.8, 0.8, 0.8, 1]}
          shader={`
            ${reverse ? "u_reverse_active" : "false"}_;
            animation_speed_factor_${animationSpeed.toFixed(1)}_;
          `}
          center={["x", "y"]}
        />
      </div>
      {showGradient && (
        <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
      )}
    </div>
  );
};

interface DotMatrixProps {
  colors?: number[][];
  opacities?: number[];
  totalSize?: number;
  dotSize?: number;
  shader?: string;
  center?: ("x" | "y")[];
}

const DotMatrix: React.FC<DotMatrixProps> = ({
  colors = [[0, 0, 0]],
  opacities = [0.04, 0.04, 0.04, 0.04, 0.04, 0.08, 0.08, 0.08, 0.08, 0.14],
  totalSize = 20,
  dotSize = 2,
  shader = "",
  center = ["x", "y"],
}) => {
  const uniforms = React.useMemo(() => {
    let colorsArray = [colors[0], colors[0], colors[0], colors[0], colors[0], colors[0]];
    if (colors.length === 2) {
      colorsArray = [colors[0], colors[0], colors[0], colors[1], colors[1], colors[1]];
    } else if (colors.length === 3) {
      colorsArray = [colors[0], colors[0], colors[1], colors[1], colors[2], colors[2]];
    }
    return {
      u_colors: {
        value: colorsArray.map((color) => [color[0] / 255, color[1] / 255, color[2] / 255]),
        type: "uniform3fv",
      },
      u_opacities: { value: opacities, type: "uniform1fv" },
      u_total_size: { value: totalSize, type: "uniform1f" },
      u_dot_size: { value: dotSize, type: "uniform1f" },
      u_reverse: {
        value: shader.includes("u_reverse_active") ? 1 : 0,
        type: "uniform1i",
      },
    };
  }, [colors, opacities, totalSize, dotSize, shader]);

  return (
    <Shader
      source={`
        precision mediump float;
        in vec2 fragCoord;

        uniform float u_time;
        uniform float u_opacities[10];
        uniform vec3 u_colors[6];
        uniform float u_total_size;
        uniform float u_dot_size;
        uniform vec2 u_resolution;
        uniform int u_reverse;

        out vec4 fragColor;

        float PHI = 1.61803398874989484820459;
        float random(vec2 xy) {
            return fract(tan(distance(xy * PHI, xy) * 0.5) * xy.x);
        }
        float map(float value, float min1, float max1, float min2, float max2) {
            return min2 + (value - min1) * (max2 - min2) / (max1 - min1);
        }

        void main() {
            vec2 st = fragCoord.xy;
            ${center.includes("x") ? "st.x -= abs(floor((mod(u_resolution.x, u_total_size) - u_dot_size) * 0.5));" : ""}
            ${center.includes("y") ? "st.y -= abs(floor((mod(u_resolution.y, u_total_size) - u_dot_size) * 0.5));" : ""}

            float opacity = step(0.0, st.x);
            opacity *= step(0.0, st.y);

            vec2 st2 = vec2(int(st.x / u_total_size), int(st.y / u_total_size));

            float frequency = 5.0;
            float show_offset = random(st2);
            float rand = random(st2 * floor((u_time / frequency) + show_offset + frequency));
            opacity *= u_opacities[int(rand * 10.0)];
            opacity *= 1.0 - step(u_dot_size / u_total_size, fract(st.x / u_total_size));
            opacity *= 1.0 - step(u_dot_size / u_total_size, fract(st.y / u_total_size));

            vec3 color = u_colors[int(show_offset * 6.0)];

            float animation_speed_factor = 0.5;
            vec2 center_grid = u_resolution / 2.0 / u_total_size;
            float dist_from_center = distance(center_grid, st2);

            float timing_offset_intro = dist_from_center * 0.01 + (random(st2) * 0.15);
            float max_grid_dist = distance(center_grid, vec2(0.0, 0.0));
            float timing_offset_outro = (max_grid_dist - dist_from_center) * 0.02 + (random(st2 + 42.0) * 0.2);

            if (u_reverse == 1) {
                opacity *= 1.0 - step(timing_offset_outro, u_time * animation_speed_factor);
                opacity *= clamp((step(timing_offset_outro + 0.1, u_time * animation_speed_factor)) * 1.25, 1.0, 1.25);
            } else {
                opacity *= step(timing_offset_intro, u_time * animation_speed_factor);
                opacity *= clamp((1.0 - step(timing_offset_intro + 0.1, u_time * animation_speed_factor)) * 1.25, 1.0, 1.25);
            }

            fragColor = vec4(color, opacity);
            fragColor.rgb *= fragColor.a;
        }`}
      uniforms={uniforms}
      maxFps={60}
    />
  );
};

const ShaderMaterial = ({
  source,
  uniforms,
  maxFps = 60,
}: {
  source: string;
  maxFps?: number;
  uniforms: Uniforms;
}) => {
  const { size } = useThree();
  const ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const material: any = ref.current.material;
    material.uniforms.u_time.value = clock.getElapsedTime();
  });

  const getUniforms = () => {
    const preparedUniforms: any = {};
    for (const uniformName in uniforms) {
      const uniform: any = uniforms[uniformName];
      switch (uniform.type) {
        case "uniform1f":
          preparedUniforms[uniformName] = { value: uniform.value, type: "1f" };
          break;
        case "uniform1i":
          preparedUniforms[uniformName] = { value: uniform.value, type: "1i" };
          break;
        case "uniform3f":
          preparedUniforms[uniformName] = {
            value: new THREE.Vector3().fromArray(uniform.value as number[]),
            type: "3f",
          };
          break;
        case "uniform1fv":
          preparedUniforms[uniformName] = { value: uniform.value, type: "1fv" };
          break;
        case "uniform3fv":
          preparedUniforms[uniformName] = {
            value: (uniform.value as number[][]).map((v) => new THREE.Vector3().fromArray(v)),
            type: "3fv",
          };
          break;
        case "uniform2f":
          preparedUniforms[uniformName] = {
            value: new THREE.Vector2().fromArray(uniform.value as number[]),
            type: "2f",
          };
          break;
        default:
          console.error(`Invalid uniform type for '${uniformName}'.`);
      }
    }
    preparedUniforms["u_time"] = { value: 0, type: "1f" };
    preparedUniforms["u_resolution"] = {
      value: new THREE.Vector2(size.width * 2, size.height * 2),
    };
    return preparedUniforms;
  };

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: `
          precision mediump float;
          in vec2 coordinates;
          uniform vec2 u_resolution;
          out vec2 fragCoord;
          void main(){
            float x = position.x;
            float y = position.y;
            gl_Position = vec4(x, y, 0.0, 1.0);
            fragCoord = (position.xy + vec2(1.0)) * 0.5 * u_resolution;
            fragCoord.y = u_resolution.y - fragCoord.y;
          }
        `,
        fragmentShader: source,
        uniforms: getUniforms(),
        glslVersion: THREE.GLSL3,
        blending: THREE.CustomBlending,
        blendSrc: THREE.SrcAlphaFactor,
        blendDst: THREE.OneFactor,
      }),
    [size.width, size.height, source]
  );

  return (
    <mesh ref={ref}>
      <planeGeometry args={[2, 2]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
};

const Shader: React.FC<ShaderProps> = ({ source, uniforms, maxFps = 60 }) => {
  return (
    <Canvas className="absolute inset-0 h-full w-full">
      <ShaderMaterial source={source} uniforms={uniforms} maxFps={maxFps} />
    </Canvas>
  );
};

const ACCENT = "#00E5A0";
const ACCENT_DIM = "rgba(0,229,160,0.15)";
const ACCENT_BORDER = "rgba(0,229,160,0.3)";

export const SignInPage = ({ className }: SignInPageProps) => {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "code" | "success">("email");
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const codeInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [initialCanvasVisible, setInitialCanvasVisible] = useState(true);
  const [reverseCanvasVisible, setReverseCanvasVisible] = useState(false);

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) setStep("code");
  };

  useEffect(() => {
    if (step === "code") setTimeout(() => codeInputRefs.current[0]?.focus(), 500);
  }, [step]);

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    if (value && index < 5) codeInputRefs.current[index + 1]?.focus();
    if (index === 5 && value && newCode.every((d) => d.length === 1)) {
      setReverseCanvasVisible(true);
      setTimeout(() => setInitialCanvasVisible(false), 50);
      setTimeout(() => setStep("success"), 2000);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[index] && index > 0) codeInputRefs.current[index - 1]?.focus();
  };

  const handleBackClick = () => {
    setStep("email");
    setCode(["", "", "", "", "", ""]);
    setReverseCanvasVisible(false);
    setInitialCanvasVisible(true);
  };

  const legalLinks = ["CGU", "Politique de confidentialité", "Mentions légales"];

  return (
    <div className={cn("flex w-full flex-col min-h-screen bg-[#0A0E17] relative", className)}>

      {/* ── Background canvas ── */}
      <div className="absolute inset-0 z-0">
        {initialCanvasVisible && (
          <div className="absolute inset-0">
            <CanvasRevealEffect
              animationSpeed={3}
              containerClassName="bg-[#0A0E17]"
              colors={[[0, 229, 160], [0, 180, 216]]}
              dotSize={5}
              reverse={false}
            />
          </div>
        )}
        {reverseCanvasVisible && (
          <div className="absolute inset-0">
            <CanvasRevealEffect
              animationSpeed={4}
              containerClassName="bg-[#0A0E17]"
              colors={[[0, 229, 160], [0, 180, 216]]}
              dotSize={5}
              reverse={true}
            />
          </div>
        )}
        {/* Deep vignette so the form stays readable */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_50%,rgba(10,14,23,0.92)_0%,rgba(10,14,23,0.5)_60%,transparent_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0E17] via-transparent to-[#0A0E17] opacity-70" />
      </div>

      {/* ── Content ── */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4" style={{ paddingTop: 0 }}>
        <div className="w-full max-w-[400px]">
          <AnimatePresence mode="wait">

            {/* ═══ STEP 1 : Email ═══ */}
            {step === "email" && (
              <motion.div
                key="email-step"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                {/* Logo + titre */}
                <div className="text-center mb-8">
                  <div className="inline-flex items-center gap-3 mb-6">
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: "linear-gradient(135deg,#00E5A0,#00B4D8)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#0A0E17" strokeWidth="1.8">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                      </svg>
                    </div>
                    <span style={{ fontFamily: "'Space Mono',monospace", fontWeight: 700, fontSize: "1.2rem", color: "#E2E8F0" }}>doroai</span>
                  </div>
                  <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
                    Connexion
                  </h1>
                  <p className="text-[#94A3B8] text-base">
                    Détectez l'IA, protégez votre contenu.
                  </p>
                </div>

                {/* Card */}
                <div style={{ background: "rgba(17,24,39,0.7)", border: "1px solid rgba(30,41,59,0.9)", borderRadius: 20, padding: "32px 28px", backdropFilter: "blur(16px)" }}>
                  <div className="space-y-4">
                    {/* Google */}
                    <button
                      className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl font-medium text-sm transition-all duration-200"
                      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", color: "#E2E8F0" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.08)")}
                      onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.04)")}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      Continuer avec Google
                    </button>

                    <div className="flex items-center gap-3">
                      <div className="h-px flex-1" style={{ background: "rgba(30,41,59,1)" }} />
                      <span className="text-xs" style={{ color: "#475569" }}>ou par email</span>
                      <div className="h-px flex-1" style={{ background: "rgba(30,41,59,1)" }} />
                    </div>

                    {/* Email form */}
                    <form onSubmit={handleEmailSubmit} className="space-y-3">
                      <div className="relative">
                        <input
                          type="email"
                          placeholder="votre@email.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full py-3 pl-4 pr-12 rounded-xl text-sm text-white bg-transparent focus:outline-none"
                          style={{ border: `1px solid rgba(30,41,59,1)`, transition: "border-color 0.2s" }}
                          onFocus={e => (e.currentTarget.style.borderColor = ACCENT_BORDER)}
                          onBlur={e => (e.currentTarget.style.borderColor = "rgba(30,41,59,1)")}
                          required
                        />
                        <button
                          type="submit"
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 text-[#0A0E17] font-bold text-sm"
                          style={{ background: "linear-gradient(135deg,#00E5A0,#00B4D8)" }}
                        >
                          →
                        </button>
                      </div>
                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl font-semibold text-sm transition-all duration-200"
                        style={{ background: "linear-gradient(135deg,#00E5A0,#00B4D8)", color: "#0A0E17" }}
                        onMouseEnter={e => (e.currentTarget.style.opacity = "0.9")}
                        onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
                      >
                        Recevoir le code de connexion
                      </button>
                    </form>
                  </div>
                </div>

                <p className="text-center text-xs mt-6" style={{ color: "#475569" }}>
                  En continuant, vous acceptez nos{" "}
                  {legalLinks.map((t, i) => (
                    <React.Fragment key={t}>
                      <a href="#" style={{ color: "#64748B", textDecoration: "underline" }}
                        onMouseEnter={e => (e.currentTarget.style.color = ACCENT)}
                        onMouseLeave={e => (e.currentTarget.style.color = "#64748B")}
                      >{t}</a>
                      {i < legalLinks.length - 1 ? " · " : ""}
                    </React.Fragment>
                  ))}
                </p>
              </motion.div>
            )}

            {/* ═══ STEP 2 : Code OTP ═══ */}
            {step === "code" && (
              <motion.div
                key="code-step"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
              >
                <div className="text-center mb-8">
                  <div
                    className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-5"
                    style={{ background: ACCENT_DIM, border: `1px solid ${ACCENT_BORDER}` }}
                  >
                    <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke={ACCENT} strokeWidth="1.8">
                      <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                    </svg>
                  </div>
                  <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Code envoyé !</h1>
                  <p style={{ color: "#94A3B8" }} className="text-sm">
                    Vérifiez <span className="text-white font-medium">{email}</span>
                  </p>
                </div>

                <div style={{ background: "rgba(17,24,39,0.7)", border: "1px solid rgba(30,41,59,0.9)", borderRadius: 20, padding: "32px 28px", backdropFilter: "blur(16px)" }}>
                  {/* OTP inputs */}
                  <div className="flex items-center justify-center gap-2 mb-6">
                    {code.map((digit, i) => (
                      <div key={i} className="relative">
                        <input
                          ref={(el) => { codeInputRefs.current[i] = el; }}
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleCodeChange(i, e.target.value)}
                          onKeyDown={(e) => handleKeyDown(i, e)}
                          className="w-11 h-13 text-center text-xl font-bold bg-transparent text-white focus:outline-none rounded-xl"
                          style={{
                            height: 52,
                            border: digit ? `1.5px solid ${ACCENT}` : "1.5px solid rgba(30,41,59,1)",
                            background: digit ? ACCENT_DIM : "transparent",
                            caretColor: "transparent",
                            transition: "border-color 0.15s, background 0.15s",
                          }}
                        />
                        {!digit && (
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <span style={{ color: "#334155", fontSize: "1.2rem", fontWeight: 700 }}>·</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <motion.button
                      className="w-full py-3 rounded-xl font-semibold text-sm transition-all duration-300"
                      style={
                        code.every((d) => d !== "")
                          ? { background: "linear-gradient(135deg,#00E5A0,#00B4D8)", color: "#0A0E17" }
                          : { background: "rgba(30,41,59,0.6)", color: "#475569", cursor: "not-allowed" }
                      }
                      disabled={!code.every((d) => d !== "")}
                      whileTap={code.every((d) => d !== "") ? { scale: 0.98 } : {}}
                    >
                      Confirmer
                    </motion.button>
                    <motion.button
                      onClick={handleBackClick}
                      className="w-full py-3 rounded-xl font-medium text-sm transition-all duration-200"
                      style={{ background: "transparent", border: "1px solid rgba(30,41,59,1)", color: "#94A3B8" }}
                      whileHover={{ borderColor: "rgba(100,116,139,1)" }}
                      whileTap={{ scale: 0.98 }}
                    >
                      ← Modifier l'email
                    </motion.button>
                  </div>
                </div>

                <p className="text-center text-xs mt-5" style={{ color: "#475569" }}>
                  Pas reçu ?{" "}
                  <span
                    className="cursor-pointer transition-colors"
                    style={{ color: ACCENT }}
                    onClick={() => {}}
                  >
                    Renvoyer le code
                  </span>
                </p>
              </motion.div>
            )}

            {/* ═══ STEP 3 : Succès ═══ */}
            {step === "success" && (
              <motion.div
                key="success-step"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
                className="text-center"
              >
                <motion.div
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-6"
                  style={{ background: "linear-gradient(135deg,#00E5A0,#00B4D8)", boxShadow: "0 0 40px rgba(0,229,160,0.4)" }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" viewBox="0 0 20 20" fill="#0A0E17">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </motion.div>

                <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Connecté !</h1>
                <p className="mb-8" style={{ color: "#94A3B8" }}>Bienvenue sur doroai.</p>

                <motion.a
                  href="/detect"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="block w-full py-3.5 rounded-xl font-semibold text-sm text-center"
                  style={{ background: "linear-gradient(135deg,#00E5A0,#00B4D8)", color: "#0A0E17" }}
                >
                  Accéder au tableau de bord →
                </motion.a>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
