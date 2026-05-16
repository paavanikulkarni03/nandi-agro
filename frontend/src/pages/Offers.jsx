import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "../lib/api";

export default function Offers() {
    const [offers, setOffers] = useState([]);
    useEffect(() => { api.get("/offers").then(({ data }) => setOffers(data)).catch(() => {}); }, []);
    return (
        <div data-testid="offers-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="font-heading text-3xl sm:text-4xl font-bold">Seasonal Offers</h1>
            <p className="text-stone-600 mt-2">Limited-time deals, bundles and exclusive savings.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
                {offers.map((o, i) => (
                    <motion.div
                        key={o.id}
                        initial={{ opacity: 0, y: 16 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.05 }}
                        data-testid={`offer-${o.id}`}
                        className="relative rounded-3xl overflow-hidden border border-stone-200 group"
                    >
                        <img src={o.image} alt={o.title} className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                        <div className="absolute inset-0 p-6 flex flex-col justify-end text-white">
                            <span className="self-start px-3 py-1 rounded-full bg-white/20 backdrop-blur text-xs font-semibold">{o.badge}</span>
                            <h3 className="font-heading text-2xl font-bold mt-3">{o.title}</h3>
                            <p className="text-sm text-stone-100 mt-1">{o.description}</p>
                            <div className="flex items-center justify-between mt-4">
                                <span className="font-heading font-bold text-amber-300">{o.discount}</span>
                                <Link to={`/products?category=${o.category}`}>
                                    <button className="px-4 py-2 rounded-full bg-white text-green-800 font-semibold text-sm hover:bg-green-50">Shop Now</button>
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
