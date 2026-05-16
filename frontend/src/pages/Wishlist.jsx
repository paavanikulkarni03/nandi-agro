import { useEffect, useState } from "react";
import { useWishlist } from "../context/WishlistContext";
import { api } from "../lib/api";
import ProductCard from "../components/ProductCard";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

export default function Wishlist() {
    const { ids } = useWishlist();
    const [products, setProducts] = useState([]);

    useEffect(() => {
        if (ids.length === 0) { setProducts([]); return; }
        Promise.all(ids.map((id) => api.get(`/products/${id}`).then(r => r.data).catch(() => null)))
            .then((res) => setProducts(res.filter(Boolean)));
    }, [ids]);

    return (
        <div data-testid="wishlist-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="font-heading text-3xl sm:text-4xl font-bold">My Wishlist</h1>
            <p className="text-stone-600 mt-1 text-sm">{products.length} items saved</p>
            {products.length === 0 ? (
                <div className="text-center py-20">
                    <Heart size={48} className="text-stone-300 mx-auto" />
                    <p className="text-stone-600 mt-4">Your wishlist is empty.</p>
                    <Link to="/products"><button className="mt-4 px-6 py-3 rounded-full bg-green-700 hover:bg-green-800 text-white font-semibold">Browse Products</button></Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
                    {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
                </div>
            )}
        </div>
    );
}
