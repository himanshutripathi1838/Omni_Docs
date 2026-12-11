import { Link, NavLink } from "react-router-dom";
import { FileText, Rocket } from "lucide-react";

const navItems = [
  { to: "/upload", label: "Upload" },
  { to: "/batch", label: "Batch" },
  { to: "/editor", label: "Editor" },
  { to: "/pricing", label: "Pricing" },
];

export default function Navbar() {

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-900 text-white">
            <FileText size={21} aria-hidden="true" />
          </span>
          <span>
            <span className="block text-lg font-extrabold">OmniDocs</span>
            <span className="hidden text-xs font-medium text-slate-500 sm:block">One place for every document.</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm font-semibold transition ${
                  isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link className="btn-primary" to="/upload">
            <Rocket size={17} aria-hidden="true" />
            Start Editing
          </Link>
        </div>
      </nav>
    </header>
  );
}
