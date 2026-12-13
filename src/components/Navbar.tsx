import { User } from "firebase/auth";
import { ShoppingBag, User as UserIcon } from "lucide-react";

export type ActiveTab =
  | "marketplace"
  | "dashboard"
  | "vendors"
  | "studio"
  | "vscode";

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  cartCount: number;
  onOpenCart: () => void;
  user: User | null;
  onOpenAuth: () => void;
}

export function Navbar({
  activeTab,
  onSelectTab,
  cartCount,
  onOpenCart,
  user,
  onOpenAuth,
}: NavbarProps) {
  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: "marketplace", label: "Catalog" },
    { id: "dashboard", label: "Dashboard" },
    { id: "vendors", label: "Vendors" },
    { id: "studio", label: "Label Studio" },
    { id: "vscode", label: "VS Code" },
  ];

  const userLabel = user
    ? (user.displayName || user.email?.split("@")[0] || "Account").split(" ")[0]
    : "Login";

  return (
    <header className="sticky top-0 z-30 border-b border-[#DCE6D9] bg-[#FBFDF9]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-6 py-4">
        <button
          type="button"
          onClick={() => onSelectTab("marketplace")}
          className="font-display text-2xl font-semibold tracking-tight text-[#14331F] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B6B3A]"
        >
          FreshMart
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#476350]"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`whitespace-nowrap shrink-0 pb-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B6B3A] ${
                  isActive
                    ? "text-[#14331F] border-b-2 border-[#1B6B3A]"
                    : "hover:text-[#14331F]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#344E3D] hover:text-[#14331F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <UserIcon className="h-4 w-4 text-[#1B6B3A]" aria-hidden="true" />
            <span className="max-w-[100px] truncate">{userLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1B6B3A] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#14532D] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6B3A]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Bag</span>
            <span className="font-mono text-xs tabular-nums">({cartCount})</span>
          </button>
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center gap-5 overflow-x-auto border-t border-[#E8EFE5] px-6 py-2.5 text-xs font-medium text-[#476350]"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`whitespace-nowrap shrink-0 cursor-pointer ${
                isActive ? "font-semibold text-[#1B6B3A]" : "hover:text-[#14331F]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
