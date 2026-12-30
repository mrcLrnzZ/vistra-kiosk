// Gradients, not CSS blur: live blurs would compete with gesture detection for the GPU.
const glow = (rgb, strength) => ({
  background: `radial-gradient(closest-side, rgb(${rgb} / ${strength}), rgb(${rgb} / ${strength * 0.55}) 45%, rgb(${rgb} / 0))`,
});

/** Soft drifting glows behind every screen. */
export default function AmbientBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="animate-drift absolute -left-[22rem] -top-[26rem] h-[70rem] w-[70rem]" style={glow('94 234 212', 0.65)} />
      <div className="animate-drift absolute -right-[20rem] -top-[10rem] h-[62rem] w-[62rem] [animation-delay:-6s]" style={glow('125 211 252', 0.6)} />
      <div className="animate-drift absolute -bottom-[34rem] left-[18%] h-[62rem] w-[76rem] [animation-delay:-12s]" style={glow('110 231 183', 0.5)} />
    </div>
  );
}
