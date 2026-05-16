import { Link } from "react-router-dom";
import { Leaf, Facebook, Instagram, Twitter, Phone, Mail, MapPin } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Footer() {
    const [email, setEmail] = useState("");
    const subscribe = (e) => {
        e.preventDefault();
        if (!email.includes("@")) {
            toast.error("Enter a valid email");
            return;
        }
        toast.success("Subscribed! Watch your inbox for offers.");
        setEmail("");
    };

    return (
        <footer className="bg-stone-900 text-stone-300 mt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
                <div className="space-y-4">
                    <Link to="/" className="flex items-center gap-2">
                        <span className="h-9 w-9 rounded-full bg-green-600 text-white grid place-items-center">
                            <Leaf size={18} />
                        </span>
                        <span className="font-heading text-xl font-bold text-white">Nandi Agro</span>
                    </Link>
                    <p className="text-sm text-stone-400 leading-relaxed">
                        Empowering Farmers with Quality Agricultural Solutions. Premium fertilizers, seeds and tools — delivered to your farm.
                    </p>
                    <div className="flex gap-2">
                        <a href="#" aria-label="Facebook" className="p-2 rounded-full bg-stone-800 hover:bg-green-700 transition-colors"><Facebook size={16} /></a>
                        <a href="#" aria-label="Instagram" className="p-2 rounded-full bg-stone-800 hover:bg-green-700 transition-colors"><Instagram size={16} /></a>
                        <a href="#" aria-label="Twitter" className="p-2 rounded-full bg-stone-800 hover:bg-green-700 transition-colors"><Twitter size={16} /></a>
                    </div>
                </div>
                <div>
                    <h4 className="font-heading text-white font-semibold mb-4">Shop</h4>
                    <ul className="space-y-2 text-sm">
                        <li><Link to="/products" className="hover:text-green-400">All Products</Link></li>
                        <li><Link to="/categories" className="hover:text-green-400">Categories</Link></li>
                        <li><Link to="/offers" className="hover:text-green-400">Seasonal Offers</Link></li>
                        <li><Link to="/wishlist" className="hover:text-green-400">Wishlist</Link></li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-heading text-white font-semibold mb-4">Contact</h4>
                    <ul className="space-y-3 text-sm">
                        <li className="flex items-start gap-2"><Phone size={14} className="mt-1 shrink-0" /> +91 98765 43210</li>
                        <li className="flex items-start gap-2"><Mail size={14} className="mt-1 shrink-0" /> hello@nandiagro.com</li>
                        <li className="flex items-start gap-2"><MapPin size={14} className="mt-1 shrink-0" /> Hyderabad, Telangana, India</li>
                    </ul>
                </div>
                <div>
                    <h4 className="font-heading text-white font-semibold mb-4">Newsletter</h4>
                    <p className="text-sm text-stone-400 mb-3">Get seasonal tips and exclusive offers.</p>
                    <form onSubmit={subscribe} className="flex gap-2">
                        <input
                            data-testid="newsletter-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Your email"
                            className="flex-1 px-4 py-2 rounded-full bg-stone-800 text-white text-sm placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                        <button data-testid="newsletter-submit" type="submit" className="px-4 py-2 rounded-full bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition-colors">
                            Join
                        </button>
                    </form>
                </div>
            </div>
            <div className="border-t border-stone-800">
                <div className="max-w-7xl mx-auto px-4 py-6 text-center text-xs text-stone-500">
                    © {new Date().getFullYear()} Nandi Agro. All rights reserved.
                </div>
            </div>
        </footer>
    );
}
