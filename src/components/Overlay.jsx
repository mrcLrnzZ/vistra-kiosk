export default function Overlay({ title, detail, children }) {
  return (
    <div className="fixed inset-0 z-40 grid animate-fade place-items-center bg-slate-800/75 text-center" role="alert">
      <div className="mt-20 animate-rise rounded-[3rem] bg-white px-24 py-16 shadow-2xl">
        <h2 className="text-7xl font-bold tracking-tight">{title}</h2>
        <p className="mt-6 text-4xl text-soft">{detail}</p>
        {children && <p className="mt-10 text-3xl">{children}</p>}
      </div>
    </div>
  );
}
