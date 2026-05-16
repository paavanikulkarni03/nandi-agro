import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Leaf, Truck, ShieldCheck, Award, Star } from "lucide-react";
import { api } from "../lib/api";
import ProductCard from "../components/ProductCard";

const HERO_BG = "https://images.unsplash.com/photo-1495107334309-fcf20504a5ab?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTZ8MHwxfHNlYXJjaHwxfHxsdXNoJTIwZ3JlZW4lMjBmYXJtJTIwY3JvcCUyMGxhbmRzY2FwZSUyMHN1bnxlbnwwfHx8fDE3Nzg3NjcyNDN8MA&ixlib=rb-4.1.0&q=85";

const CATEGORY_IMAGES = {
    "organic-fertilizers": "https://images.unsplash.com/photo-1763844599737-be3850c60cea?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODl8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwZmFybWluZyUyMHNvaWwlMjBoYW5kc3xlbnwwfHx8fDE3Nzg3NjcyNDR8MA&ixlib=rb-4.1.0&q=85",
    "chemical-fertilizers": "https://images.unsplash.com/photo-1529923123842-3310dfdc0b10?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTZ8MHwxfHNlYXJjaHwyfHxsdXNoJTIwZ3JlZW4lMjBmYXJtJTIwY3JvcCUyMGxhbmRzY2FwZSUyMHN1bnxlbnwwfHx8fDE3Nzg3NjcyNDN8MA&ixlib=rb-4.1.0&q=85",
    "bio-fertilizers": "https://images.unsplash.com/photo-1763844599737-be3850c60cea?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODl8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwZmFybWluZyUyMHNvaWwlMjBoYW5kc3xlbnwwfHx8fDE3Nzg3NjcyNDR8MA&ixlib=rb-4.1.0&q=85",
    "pesticides": "https://images.unsplash.com/photo-1495107334309-fcf20504a5ab?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTZ8MHwxfHNlYXJjaHwxfHxsdXNoJTIwZ3JlZW4lMjBmYXJtJTIwY3JvcCUyMGxhbmRzY2FwZSUyMHN1bnxlbnwwfHx8fDE3Nzg3NjcyNDN8MA&ixlib=rb-4.1.0&q=85",
    "seeds": "https://images.unsplash.com/photo-1600841784377-45b805f54d34?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MTJ8MHwxfHNlYXJjaHwyfHxzZWVkcyUyMGZhcm1pbmclMjBpc29sYXRlZHxlbnwwfHx8fDE3Nzg3NjcyNjl8MA&ixlib=rb-4.1.0&q=85",
    "gardening-tools": "https://images.unsplash.com/photo-1526381805515-3fec2d69e7cc?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwzfHxhZ3JpY3VsdHVyZSUyMGdhcmRlbmluZyUyMHRvb2xzJTIwY3JvcHN8ZW58MHx8fHwxNzc4NzY3MjQ0fDA&ixlib=rb-4.1.0&q=85",
};

const TESTIMONIALS = [
    { name: "Ramesh Patil", role: "Cotton farmer, Maharashtra", text: "Nandi Agro's vermicompost transformed my soil. Yield is up 30% this season.", avatar: "RP" },
    { name: "Lakshmi Reddy", role: "Tomato grower, Andhra Pradesh", text: "Fast delivery, genuine products and the chatbot actually answered my pest question correctly!", avatar: "LR" },
    { name: "Joseph Thomas", role: "Spice farmer, Kerala", text: "Switched to their bio-fertilizers — my pepper vines have never looked healthier.", avatar: "JT" },
];

export default function Home() {
    const [categories, setCategories] = useState([]);
    const [featured, setFeatured] = useState([]);

    useEffect(() => {
        api.get("/categories").then(({ data }) => setCategories(data)).catch(() => {});
        api.get("/products/featured").then(({ data }) => setFeatured(data)).catch(() => {});
    }, []);

    return (
        <div data-testid="home-page">
            {/* HERO */}
            <section className="relative isolate min-h-[88vh] flex items-center overflow-hidden">
                <img src={HERO_BG} alt="Farm landscape" className="absolute inset-0 w-full h-full object-cover -z-10" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/20 -z-10" />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 w-full">
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                        className="max-w-2xl text-white"
                    >
                        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur border border-white/20 text-sm">
                            <Leaf size={14} /> Trusted by 12,000+ Indian farmers
                        </span>
                        <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold mt-6 leading-[1.05]">
                            Empowering Farmers with <span className="text-green-300">Quality</span> Agricultural Solutions
                        </h1>
                        <p className="mt-6 text-lg text-stone-100/90 max-w-xl">
                            Premium fertilizers, certified seeds, modern tools and expert advice — everything your farm needs, delivered to your doorstep.
                        </p>
                        <div className="flex flex-wrap gap-3 mt-8">
                            <Link to="/products" data-testid="hero-shop-now">
                                <button className="px-7 py-3.5 rounded-full bg-green-600 hover:bg-green-700 text-white font-semibold inline-flex items-center gap-2 transition-colors">
                                    Shop Now <ArrowRight size={18} />
                                </button>
                            </Link>
                            <Link to="/categories" data-testid="hero-explore-categories">
                                <button className="px-7 py-3.5 rounded-full bg-white/10 backdrop-blur border border-white/30 hover:bg-white/20 text-white font-semibold transition-colors">
                                    Explore Categories
                                </button>
                            </Link>
                        </div>
                        <div className="grid grid-cols-3 gap-6 mt-12 max-w-md">
                            <div><div className="font-heading text-2xl font-bold">10K+</div><div className="text-xs text-stone-200">Orders Delivered</div></div>
                            <div><div className="font-heading text-2xl font-bold">120+</div><div className="text-xs text-stone-200">Products</div></div>
                            <div><div className="font-heading text-2xl font-bold">4.8★</div><div className="text-xs text-stone-200">Avg. Rating</div></div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* FEATURE STRIP */}
            <section className="border-y border-stone-200 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 py-8">
                    {[
                        { icon: Truck, title: "Free delivery", sub: "On orders over ₹999" },
                        { icon: ShieldCheck, title: "Genuine products", sub: "100% authentic & tested" },
                        { icon: Award, title: "Expert support", sub: "AI + agronomist advice" },
                        { icon: Leaf, title: "Eco-friendly", sub: "Organic options available" },
                    ].map((f, i) => (
                        <div key={i} className="flex items-center gap-3">
                            <div className="h-11 w-11 rounded-full bg-green-50 text-green-700 grid place-items-center"><f.icon size={20} /></div>
                            <div>
                                <div className="font-heading font-semibold text-sm">{f.title}</div>
                                <div className="text-xs text-stone-500">{f.sub}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* CATEGORIES */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
                <div className="flex items-end justify-between gap-4 mb-10">
                    <div>
                        <p className="text-green-700 font-semibold text-sm uppercase tracking-wider">Shop by category</p>
                        <h2 className="font-heading text-3xl sm:text-4xl font-bold text-stone-900 mt-2">Featured Categories</h2>
                    </div>
                    <Link to="/categories" className="text-green-700 font-medium text-sm hidden sm:inline-flex items-center gap-1">
                        View all <ArrowRight size={14} />
                    </Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {categories.map((c, i) => (
                        <motion.div
                            key={c.slug}
                            initial={{ opacity: 0, y: 16 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: i * 0.05 }}
                        >
                            <Link
                                to={`/products?category=${c.slug}`}
                                data-testid={`category-card-${c.slug}`}
                                className="group block bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300"
                            >
                                <div className="aspect-square overflow-hidden bg-stone-50">
                                    <img src={CATEGORY_IMAGES[c.slug]} alt={c.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                </div>
                                <div className="p-4">
                                    <h3 className="font-heading font-semibold text-sm text-stone-900 group-hover:text-green-700 transition-colors">{c.name}</h3>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* SEASONAL OFFER BANNER */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-green-800 via-green-700 to-emerald-600 text-white p-10 sm:p-16">
                    <div className="absolute inset-0 opacity-20 bg-grain" />
                    <div className="relative max-w-2xl">
                        <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-xs font-semibold uppercase tracking-wider">Monsoon Sale</span>
                        <h2 className="font-heading text-3xl sm:text-5xl font-bold mt-4">Up to 25% off on Fertilizers</h2>
                        <p className="mt-4 text-green-50 max-w-lg">Prepare your soil for the rainy season. Stock up now and save big on bestsellers.</p>
                        <Link to="/offers" className="inline-block mt-6">
                            <button data-testid="offers-banner-cta" className="px-6 py-3 rounded-full bg-white text-green-800 font-semibold hover:bg-green-50 transition-colors">
                                View All Offers
                            </button>
                        </Link>
                    </div>
                </div>
            </section>

            {/* RECOMMENDED */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
                <div className="flex items-end justify-between gap-4 mb-10">
                    <div>
                        <p className="text-green-700 font-semibold text-sm uppercase tracking-wider">Bestsellers</p>
                        <h2 className="font-heading text-3xl sm:text-4xl font-bold text-stone-900 mt-2">Recommended Products</h2>
                    </div>
                    <Link to="/products" className="text-green-700 font-medium text-sm hidden sm:inline-flex items-center gap-1">
                        See all <ArrowRight size={14} />
                    </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {featured.slice(0, 8).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
                </div>
            </section>

            {/* TESTIMONIALS */}
            <section className="bg-green-50/60 border-y border-green-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
                    <div className="text-center mb-12">
                        <p className="text-green-700 font-semibold text-sm uppercase tracking-wider">Trusted by farmers</p>
                        <h2 className="font-heading text-3xl sm:text-4xl font-bold text-stone-900 mt-2">What Our Customers Say</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {TESTIMONIALS.map((t, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.4, delay: i * 0.08 }}
                                className="bg-white p-7 rounded-3xl border border-stone-200 shadow-sm"
                            >
                                <div className="flex gap-1 text-amber-400 mb-3">
                                    {[1,2,3,4,5].map(n => <Star key={n} size={14} className="fill-amber-400" />)}
                                </div>
                                <p className="text-stone-700 leading-relaxed">"{t.text}"</p>
                                <div className="flex items-center gap-3 mt-5">
                                    <div className="h-10 w-10 rounded-full bg-green-700 text-white grid place-items-center font-semibold text-sm">{t.avatar}</div>
                                    <div>
                                        <div className="font-semibold text-sm text-stone-900">{t.name}</div>
                                        <div className="text-xs text-stone-500">{t.role}</div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
