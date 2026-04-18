import { SmokeyBackground, LoginForm } from '../components/ui/login-form'

export default function Login() {
  return (
    <main className="relative w-screen h-screen overflow-hidden" style={{ background: "#080C14" }}>

      {/* ── Layer 1: WebGL smokey shader ── */}
      <SmokeyBackground color="#00E5A0" />

      {/* ── Layer 2: Animated CSS orbs ── */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        {/* Top-right large teal orb */}
        <div style={{
          position: "absolute", width: 640, height: 640, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(0,229,160,0.13) 0%, transparent 65%)",
          top: -180, right: -120,
          animation: "orb-drift-a 14s ease-in-out infinite",
        }} />
        {/* Bottom-left cyan orb */}
        <div style={{
          position: "absolute", width: 500, height: 500, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(0,180,216,0.10) 0%, transparent 65%)",
          bottom: -160, left: -100,
          animation: "orb-drift-b 18s ease-in-out infinite",
        }} />
        {/* Center subtle green glow */}
        <div style={{
          position: "absolute", width: 700, height: 400, borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(0,229,160,0.04) 0%, transparent 70%)",
          top: "40%", left: "50%", transform: "translate(-50%,-50%)",
          animation: "orb-drift-c 22s ease-in-out infinite",
        }} />
      </div>

      {/* ── Layer 3: Noise vignette ── */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden style={{
        background: "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 30%, rgba(8,12,20,0.75) 100%)",
      }} />

      {/* ── Layer 4: Card ── */}
      <div className="relative z-10 flex items-center justify-center w-full h-full p-4">
        <LoginForm />
      </div>
    </main>
  )
}
