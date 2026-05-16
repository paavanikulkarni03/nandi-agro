import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "../lib/api";

const CATEGORY_IMAGES = {
    "organic-fertilizers": "https://images.unsplash.com/photo-1763844599737-be3850c60cea?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODl8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwZmFybWluZyUyMHNvaWwlMjBoYW5kc3xlbnwwfHx8fDE3Nzg3NjcyNDR8MA&ixlib=rb-4.1.0&q=85",
    "chemical-fertilizers": "https://images.unsplash.com/photo-1529923123842-3310dfdc0b10?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTZ8MHwxfHNlYXJjaHwyfHxsdXNoJTIwZ3JlZW4lMjBmYXJtJTIwY3JvcCUyMGxhbmRzY2FwZSUyMHN1bnxlbnwwfHx8fDE3Nzg3NjcyNDN8MA&ixlib=rb-4.1.0&q=85",
    "bio-fertilizers": "https://images.unsplash.com/photo-1763844599737-be3850c60cea?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODl8MHwxfHNlYXJjaHwxfHxvcmdhbmljJTIwZmFybWluZyUyMHNvaWwlMjBoYW5kc3xlbnwwfHx8fDE3Nzg3NjcyNDR8MA&ixlib=rb-4.1.0&q=85",
    "pesticides": "https://images.unsplash.com/photo-1495107334309-fcf20504a5ab?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTZ8MHwxfHNlYXJjaHwxfHxsdXNoJTIwZ3JlZW4lMjBmYXJtJTIwY3JvcCUyMGxhbmRzY2FwZSUyMHN1bnxlbnwwfHx8fDE3Nzg3NjcyNDN8MA&ixlib=rb-4.1.0&q=85",
    "seeds": "https://images.unsplash.com/photo-1600841784377-45b805f54d34?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2MTJ8MHwxfHNlYXJjaHwyfHxzZWVkcyUyMGZhcm1pbmclMjBpc29sYXRlZHxlbnwwfHx8fDE3Nzg3NjcyNjl8MA&ixlib=rb-4.1.0&q=85",
    "gardening-tools": "https://images.unsplash.com/photo-1526381805515-3fec2d69e7cc?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwzfHxhZ3JpY3VsdHVyZSUyMGdhcmRlbmluZyUyMHRvb2xzJTIwY3JvcHN8ZW58MHx8fHwxNzc4NzY3MjQ0fDA&ixlib=rb-4.1.0&q=85",
};

export default function Categories() {
    const [cats, setCats] = useState([]);
    useEffect(() => { api.get("/categories").then(({ data }) => setCats(data)).catch(() => {}); }, []);
    return (
        <div data-testid="categories-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="font-heading text-3xl sm:text-4xl font-bold">Browse Categories</h1>
            <p className="text-stone-600 mt-2">Find exactly what your farm needs.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
                {cats.map((c, i) => (
                    <motion.div
                        key={c.slug}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.05 }}
                    >
                        <Link
                            to={`/products?category=${c.slug}`}
                            data-testid={`category-${c.slug}`}
                            className="group relative block rounded-3xl overflow-hidden border border-stone-200 shadow-sm hover:shadow-xl transition-all duration-300"
                        >
                            <img src={CATEGORY_IMAGES[c.slug]} alt={c.name} className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                            <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
                                <h3 className="font-heading text-2xl font-bold">{c.name}</h3>
                                <p className="text-sm text-stone-100 mt-1">{c.description}</p>
                            </div>
                        </Link>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
