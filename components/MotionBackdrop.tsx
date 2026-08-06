/** Shared drifting orbs + grid used on home and vote pages. */
export default function MotionBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="home-orb-a absolute -left-[18%] top-[-12%] h-[70vh] w-[70vh] rounded-full bg-[radial-gradient(circle_at_center,rgba(62,207,191,0.55)_0%,rgba(62,207,191,0.18)_42%,transparent_70%)] blur-3xl" />
      <div className="home-orb-b absolute -right-[12%] bottom-[-8%] h-[62vh] w-[62vh] rounded-full bg-[radial-gradient(circle_at_center,rgba(232,163,92,0.48)_0%,rgba(232,163,92,0.14)_45%,transparent_72%)] blur-3xl" />
      <div className="absolute left-[35%] top-[40%] h-[40vh] w-[40vh] rounded-full bg-[radial-gradient(circle_at_center,rgba(120,160,255,0.2),transparent_68%)] blur-3xl opacity-80" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_35%_25%,transparent_0%,rgba(7,9,13,0.35)_55%,var(--ink)_88%)]" />
      <div
        className="absolute inset-0 opacity-[0.09]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.65) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.65) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage:
            "radial-gradient(ellipse at 40% 30%, black 0%, transparent 75%)",
        }}
      />
    </div>
  );
}
