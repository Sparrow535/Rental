export default function AuthLayout({ title, subtitle, sideImage, children }) {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-slate-50 flex items-center">
      <div className="container">
        <div className="grid gap-8 lg:grid-cols-2 items-stretch">
          {/* Left: form card (consistent sizing) */}
          <div className="mx-auto w-full max-w-md bg-white shadow-md rounded-xl p-8 flex flex-col justify-center min-h-[540px]">
            <h2 className="text-3xl font-semibold text-slate-800">{title}</h2>
            {subtitle && (
              <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
            )}
            <div className="mt-6">{children}</div>
          </div>

          {/* Right: image card (same fixed min height & radius) */}
          <div className="hidden lg:block relative rounded-xl overflow-hidden shadow-md max-h-[540px]">
            <img
              src={sideImage}
              alt=""
              className="h-full w-full object-cover object-center"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-900/30 to-slate-900/10" />
          </div>
        </div>
      </div>
    </div>
  );
}
