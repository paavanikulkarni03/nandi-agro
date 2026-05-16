import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ShoppingCart, Heart, User, Menu, X, Leaf, LogOut, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { Button } from "./ui/button";

const NAV = [
    { to: "/", label: "Home" },
    { to: "/products", label: "Products" },
    { to: "/categories", label: "Categories" },
    { to: "/offers", label: "Offers" },
    { to: "/about", label: "About Us" },
    { to: "/contact", label: "Contact" },
];

export default function Navbar() {
    const { user, logout } = useAuth();
    const { count } = useCart();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [q, setQ] = useState("");

    const onSearch = (e) => {
        e.preventDefault();
        if (q.trim()) {
            navigate(`/products?q=${encodeURIComponent(q.trim())}`);
            setOpen(false);
        }
    };

    return (
        <header className="sticky top-0 z-40 backdrop-blur-xl bg-white/75 border-b border-stone-200/70">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-4">
                <Link to="/" data-testid="logo-link" className="flex items-center gap-2 shrink-0">
                    <span className="h-9 w-9 rounded-full bg-green-700 text-white grid place-items-center">
                        <Leaf size={18} />
                    </span>
                    <span className="font-heading text-xl font-bold text-green-900">Nandi Agro</span>
                </Link>

                <nav className="hidden lg:flex items-center gap-1 ml-4">
                    {NAV.map((n) => (
                        <NavLink
                            key={n.to}
                            to={n.to}
                            data-testid={`nav-${n.label.toLowerCase().replace(/\s+/g, "-")}`}
                            className={({ isActive }) =>
                                `px-3 py-2 text-sm font-medium rounded-full transition-colors ${
                                    isActive ? "text-green-800 bg-green-50" : "text-stone-700 hover:text-green-700 hover:bg-green-50/60"
                                }`
                            }
                        >
                            {n.label}
                        </NavLink>
                    ))}
                </nav>

                <form onSubmit={onSearch} className="hidden md:flex flex-1 max-w-sm ml-auto">
                    <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
                        <input
                            data-testid="navbar-search-input"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder="Search fertilizers, seeds..."
                            className="w-full pl-9 pr-3 py-2 rounded-full bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none"
                        />
                    </div>
                </form>

                <div className="flex items-center gap-1 ml-auto md:ml-0">
                    <Link to="/wishlist" data-testid="nav-wishlist" className="p-2 rounded-full hover:bg-green-50 text-stone-700 hidden sm:inline-flex">
                        <Heart size={20} />
                    </Link>
                    <Link to="/cart" data-testid="nav-cart" className="relative p-2 rounded-full hover:bg-green-50 text-stone-700">
                        <ShoppingCart size={20} />
                        {count > 0 && (
                            <span data-testid="cart-count-badge" className="absolute -top-0.5 -right-0.5 bg-green-700 text-white text-[10px] font-bold rounded-full h-5 w-5 grid place-items-center">
                                {count}
                            </span>
                        )}
                    </Link>
                    {user && user.id ? (
                        <div className="hidden sm:flex items-center gap-2 ml-1">
                            <span data-testid="user-name" className="text-sm text-stone-700 max-w-[120px] truncate">Hi, {user.name?.split(" ")[0]}</span>
                            <Button onClick={logout} data-testid="logout-btn" variant="ghost" size="sm" className="rounded-full text-stone-700">
                                <LogOut size={16} />
                            </Button>
                        </div>
                    ) : (
                        <Link to="/login" data-testid="nav-login" className="hidden sm:inline-flex">
                            <Button variant="ghost" size="sm" className="rounded-full">
                                <User size={16} className="mr-1" /> Login
                            </Button>
                        </Link>
                    )}
                    <button
                        data-testid="mobile-menu-toggle"
                        className="lg:hidden p-2 rounded-full hover:bg-green-50"
                        onClick={() => setOpen(!open)}
                    >
                        {open ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </div>

            {open && (
                <div data-testid="mobile-menu" className="lg:hidden border-t border-stone-200 bg-white">
                    <div className="px-4 py-4 space-y-1">
                        <form onSubmit={onSearch} className="mb-3 md:hidden">
                            <input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Search..."
                                className="w-full px-4 py-2 rounded-full bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none"
                            />
                        </form>
                        {NAV.map((n) => (
                            <NavLink
                                key={n.to}
                                to={n.to}
                                onClick={() => setOpen(false)}
                                className={({ isActive }) =>
                                    `block px-3 py-2 rounded-lg text-sm font-medium ${
                                        isActive ? "text-green-800 bg-green-50" : "text-stone-700 hover:bg-green-50/60"
                                    }`
                                }
                            >
                                {n.label}
                            </NavLink>
                        ))}
                        {user && user.id ? (
                            <button onClick={() => { logout(); setOpen(false); }} className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-stone-700 hover:bg-red-50">
                                Logout ({user.name})
                            </button>
                        ) : (
                            <Link onClick={() => setOpen(false)} to="/login" className="block px-3 py-2 rounded-lg text-sm font-medium text-green-700 hover:bg-green-50">
                                Login / Sign up
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
