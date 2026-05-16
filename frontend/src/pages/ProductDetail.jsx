import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Star, Heart, ShoppingCart, Zap, Loader2, Check, Truck, Leaf } from "lucide-react";
import { api } from "../lib/api";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";
import { toast } from "sonner";

export default function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [activeImg, setActiveImg] = useState(0);
    const [qty, setQty] = useState(1);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const { addItem } = useCart();
    const { toggle, has } = useWishlist();
    const { user } = useAuth();

    useEffect(() => {
        setProduct(null);
        api.get(`/products/${id}`).then(({ data }) => setProduct(data)).catch(() => setProduct(false));
    }, [id]);

    const buyNow = () => {
        if (!product) return;
        addItem(product, qty);
        navigate("/checkout");
    };

    const submitReview = async (e) => {
        e.preventDefault();
        if (!user || !user.id) {
            toast.error("Please login to write a review");
            return;
        }
        try {
            const { data } = await api.post(`/products/${id}/reviews`, { rating, comment });
            setProduct((p) => ({ ...p, reviews: [data, ...(p.reviews || [])] }));
            setComment("");
            toast.success("Review submitted");
        } catch (e) {
            toast.error("Could not submit review");
        }
    };

    if (product === null) return <div className="min-h-[60vh] grid place-items-center"><Loader2 className="animate-spin text-green-700" /></div>;
    if (!product) return <div className="max-w-7xl mx-auto px-4 py-20 text-center text-stone-600">Product not found</div>;

    const off = product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;

    return (
        <div data-testid="product-detail-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid lg:grid-cols-2 gap-10">
                <div>
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="aspect-square rounded-3xl overflow-hidden bg-stone-50 border border-stone-200">
                        <img src={product.images?.[activeImg]} alt={product.name} className="w-full h-full object-cover" />
                    </motion.div>
                    <div className="flex gap-3 mt-4">
                        {product.images?.map((img, i) => (
                            <button
                                key={i}
                                onClick={() => setActiveImg(i)}
                                className={`h-20 w-20 rounded-xl overflow-hidden border-2 ${activeImg === i ? "border-green-700" : "border-stone-200"}`}
                            >
                                <img src={img} alt={`view ${i}`} className="w-full h-full object-cover" />
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                    <p className="text-green-700 font-semibold text-sm uppercase tracking-wide">{product.brand}</p>
                    <h1 className="font-heading text-3xl sm:text-4xl font-bold text-stone-900 mt-2">{product.name}</h1>
                    <div className="flex items-center gap-3 mt-3">
                        <div className="flex items-center gap-1 text-sm">
                            <Star size={16} className="fill-amber-400 text-amber-400" />
                            <span className="font-semibold">{product.rating || 4.5}</span>
                            <span className="text-stone-500">({product.rating_count || 0} reviews)</span>
                        </div>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${product.stock > 0 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                            {product.stock > 0 ? `In stock (${product.stock})` : "Out of stock"}
                        </span>
                    </div>

                    <div className="flex items-end gap-3 mt-6">
                        <div className="font-heading text-4xl font-bold text-stone-900">₹{product.price}</div>
                        {product.mrp > product.price && (
                            <>
                                <div className="text-stone-500 line-through pb-1">₹{product.mrp}</div>
                                <div className="text-red-700 font-semibold pb-1">{off}% off</div>
                            </>
                        )}
                    </div>

                    <p className="mt-6 text-stone-700 leading-relaxed">{product.description}</p>

                    <div className="mt-6 grid grid-cols-2 gap-3">
                        <div className="flex items-start gap-2 bg-green-50 p-3 rounded-2xl">
                            <Leaf className="text-green-700 shrink-0" size={18} />
                            <div>
                                <div className="text-xs font-semibold text-green-900">Ingredients</div>
                                <div className="text-xs text-stone-700">{product.ingredients}</div>
                            </div>
                        </div>
                        <div className="flex items-start gap-2 bg-amber-50 p-3 rounded-2xl">
                            <Truck className="text-amber-700 shrink-0" size={18} />
                            <div>
                                <div className="text-xs font-semibold text-amber-900">Usage</div>
                                <div className="text-xs text-stone-700">{product.usage}</div>
                            </div>
                        </div>
                    </div>

                    {product.benefits?.length > 0 && (
                        <div className="mt-6">
                            <h4 className="font-heading font-semibold mb-2">Key Benefits</h4>
                            <ul className="space-y-1">
                                {product.benefits.map((b, i) => (
                                    <li key={i} className="flex items-center gap-2 text-sm text-stone-700">
                                        <Check size={14} className="text-green-700" /> {b}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="mt-8 flex items-center gap-3">
                        <div className="flex items-center bg-stone-100 rounded-full">
                            <button onClick={() => setQty(Math.max(1, qty - 1))} data-testid="qty-decrease" className="h-10 w-10 grid place-items-center hover:bg-stone-200 rounded-full">−</button>
                            <span data-testid="qty-value" className="w-10 text-center font-semibold">{qty}</span>
                            <button onClick={() => setQty(qty + 1)} data-testid="qty-increase" className="h-10 w-10 grid place-items-center hover:bg-stone-200 rounded-full">+</button>
                        </div>
                        <button
                            onClick={() => addItem(product, qty)}
                            disabled={product.stock <= 0}
                            data-testid="add-to-cart-btn"
                            className="flex-1 sm:flex-none px-6 py-3 rounded-full bg-green-700 hover:bg-green-800 disabled:bg-stone-300 text-white font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                        >
                            <ShoppingCart size={18} /> Add to Cart
                        </button>
                        <button
                            onClick={buyNow}
                            disabled={product.stock <= 0}
                            data-testid="buy-now-btn"
                            className="flex-1 sm:flex-none px-6 py-3 rounded-full bg-amber-600 hover:bg-amber-700 disabled:bg-stone-300 text-white font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                        >
                            <Zap size={18} /> Buy Now
                        </button>
                        <button
                            onClick={() => toggle(product.id, product.name)}
                            data-testid="wishlist-btn"
                            className="h-12 w-12 rounded-full border border-stone-300 grid place-items-center hover:bg-red-50 transition-colors"
                            aria-label="Add to wishlist"
                        >
                            <Heart size={18} className={has(product.id) ? "fill-red-600 text-red-600" : "text-stone-700"} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Reviews */}
            <section className="mt-20">
                <h2 className="font-heading text-2xl font-bold text-stone-900 mb-6">Customer Reviews</h2>
                <form onSubmit={submitReview} className="bg-white rounded-2xl border border-stone-200 p-6 mb-6">
                    <div className="flex items-center gap-1 mb-3">
                        {[1,2,3,4,5].map(n => (
                            <button type="button" key={n} onClick={() => setRating(n)}>
                                <Star size={22} className={n <= rating ? "fill-amber-400 text-amber-400" : "text-stone-300"} />
                            </button>
                        ))}
                    </div>
                    <textarea
                        data-testid="review-comment"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share your experience..."
                        rows={3}
                        className="w-full px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none"
                    />
                    <button data-testid="submit-review-btn" type="submit" className="mt-3 px-5 py-2 rounded-full bg-green-700 hover:bg-green-800 text-white text-sm font-semibold">Submit Review</button>
                </form>
                <div className="space-y-4">
                    {(product.reviews || []).length === 0 && <p className="text-stone-500 text-sm">No reviews yet. Be the first to review!</p>}
                    {product.reviews?.map((r) => (
                        <div key={r.id} className="bg-white rounded-2xl border border-stone-200 p-5">
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="font-semibold text-stone-900">{r.user_name}</div>
                                    <div className="flex items-center gap-0.5 mt-1">
                                        {[1,2,3,4,5].map(n => <Star key={n} size={12} className={n <= r.rating ? "fill-amber-400 text-amber-400" : "text-stone-300"} />)}
                                    </div>
                                </div>
                            </div>
                            <p className="text-stone-700 mt-2 text-sm">{r.comment}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Related */}
            {product.related?.length > 0 && (
                <section className="mt-20">
                    <h2 className="font-heading text-2xl font-bold text-stone-900 mb-8">Related Products</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {product.related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
                    </div>
                </section>
            )}
        </div>
    );
}
