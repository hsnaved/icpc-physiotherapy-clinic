import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, User, LogOut, LayoutDashboard, Settings, Leaf } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useEffect, useState } from "react";

const scrollTo = (id: string) => {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
};

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const appointmentPath = user?.role === "admin" ? "/admin-booking" : "/book";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goSection = (id: string) => {
    setOpen(false);
    if (path !== "/") {
      navigate({ to: "/", hash: id });
      setTimeout(() => scrollTo(id), 250);
    } else {
      scrollTo(id);
    }
  };

  const navItems = [
    { label: "Home", id: "hero" },
    { label: "Services", id: "services" },
    { label: "Doctors", id: "doctors" },
    { label: "About", id: "about" },
  ];

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all ${
        scrolled ? "bg-background/80 backdrop-blur-lg border-b border-border" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8 md:py-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="grid size-10 place-items-center rounded-full ring-2 ring-brand-green/30 bg-white text-brand-green transition-transform group-hover:scale-105">
            <Leaf className="size-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">IndoCanadian</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((n) => (
            <button
              key={n.id}
              onClick={() => goSection(n.id)}
              className="rounded-full px-4 py-2 text-sm text-foreground/80 hover:text-foreground hover:bg-accent transition"
            >
              {n.label}
            </button>
          ))}
          {user?.role === "customer" && (
            <Link
              to="/dashboard"
              className="rounded-full px-4 py-2 text-sm text-foreground/80 hover:text-foreground hover:bg-accent transition"
            >
              My Dashboard
            </Link>
          )}
          {user?.role === "admin" && (
            <Link
              to="/admin"
              className="rounded-full px-4 py-2 text-sm text-foreground/80 hover:text-foreground hover:bg-accent transition"
            >
              Dashboard
            </Link>
          )}
        </nav>

        <div className="hidden lg:flex items-center gap-2">
          {!user ? (
            <>
              <Button asChild variant="ghost" className="rounded-full">
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild className="rounded-full shadow-soft">
                <Link to={appointmentPath}>Book Appointment</Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild className="rounded-full shadow-soft">
                <Link to={appointmentPath}>Book Appointment</Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="grid size-10 place-items-center rounded-full bg-mint text-mint-foreground font-semibold hover:opacity-90">
                    {user.name.charAt(0).toUpperCase()}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-2 text-xs text-muted-foreground">
                    Signed in as
                    <div className="text-sm font-medium text-foreground truncate">{user.email}</div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to={user.role === "admin" ? "/admin" : "/dashboard"}>
                      <LayoutDashboard className="size-4" /> Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/profile">
                      <Settings className="size-4" /> Profile Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>
                    <LogOut className="size-4" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden rounded-full">
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-80">
            <div className="mt-8 flex flex-col gap-1">
              {navItems.map((n) => (
                <button
                  key={n.id}
                  onClick={() => goSection(n.id)}
                  className="rounded-lg px-4 py-3 text-left text-base hover:bg-accent"
                >
                  {n.label}
                </button>
              ))}
              {user?.role === "customer" && (
                <Link
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-4 py-3 hover:bg-accent"
                >
                  My Dashboard
                </Link>
              )}
              {user?.role === "admin" && (
                <Link
                  to="/admin"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-4 py-3 hover:bg-accent"
                >
                  Admin Dashboard
                </Link>
              )}
              <div className="mt-4 flex flex-col gap-2 border-t pt-4">
                {!user ? (
                  <>
                    <Button asChild variant="outline" className="rounded-full">
                      <Link to="/login" onClick={() => setOpen(false)}>
                        Login
                      </Link>
                    </Button>
                    <Button asChild className="rounded-full">
                      <Link to={appointmentPath} onClick={() => setOpen(false)}>Book Appointment</Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/profile"
                      onClick={() => setOpen(false)}
                      className="rounded-lg px-4 py-3 flex items-center gap-2 hover:bg-accent"
                    >
                      <User className="size-4" /> Profile
                    </Link>
                    <Button variant="outline" className="rounded-full" onClick={logout}>
                      <LogOut className="size-4" /> Logout
                    </Button>
                  </>
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
