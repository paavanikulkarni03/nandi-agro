import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, Star, ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

export default function ProductCard({ product, index = 0 }) {
    const { addItem } = useCart();
    const { toggle, has } = useWishlist();
    const off = product.mrp && product.mrp > product.price
        ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
        : 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.4, delay: (index % 8) * 0.04 }}
            className="group bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            data-testid={`product-card-${product.id}`}
        >
            <Link to={`/products/${product.id}`} className="block relative aspect-square overflow-hidden bg-stone-50">
                <img
                    src={product.images?.[0]}
                    alt={product.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {off > 0 && (
                    <span className="absolute top-3 left-3 bg-red-700 text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                        {off}% OFF
                    </span>
                )}
                <button
                    onClick={(e) => { e.preventDefault(); toggle(product.id, product.name); }}
                    data-testid={`wishlist-toggle-${product.id}`}
                    aria-label="Toggle wishlist"
                    className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur hover:bg-white shadow-sm transition-colors"
                >
                    <Heart size={16} className={has(product.id) ? "fill-red-600 text-red-600" : "text-stone-700"} />
                </button>
            </Link>
            <div className="p-5">
                <p className="text-xs text-green-700 font-semibold uppercase tracking-wide">{product.brand}</p>
                <Link to={`/products/${product.id}`}>
                    <h3 className="font-heading font-semibold text-stone-900 mt-1 line-clamp-2 min-h-[3rem] hover:text-green-700 transition-colors">
                        {product.name}
                    </h3>
                </Link>
                <div className="flex items-center gap-1 mt-2 text-sm">
                    <Star size={14} className="fill-amber-400 text-amber-400" />
                    <span className="font-medium text-stone-800">{product.rating || 4.5}</span>
                    <span className="text-stone-500">({product.rating_count || 0})</span>
                </div>
                <div className="flex items-end justify-between mt-3">
                    <div>
                        <div className="font-heading text-xl font-bold text-stone-900">₹{product.price}</div>
                        {product.mrp > product.price && (
                            <div className="text-xs text-stone-500 line-through">₹{product.mrp}</div>
                        )}
                    </div>
                    <button
                        onClick={() => addItem(product, 1)}
                        data-testid={`add-to-cart-${product.id}`}
                        className="p-2.5 rounded-full bg-green-700 hover:bg-green-800 text-white transition-colors"
                        aria-label="Add to cart"
                    >
                        <ShoppingCart size={16} />
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
