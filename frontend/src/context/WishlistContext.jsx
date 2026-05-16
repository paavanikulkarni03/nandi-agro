import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { api } from "../lib/api";
import { toast } from "sonner";

const WishlistContext = createContext(null);
const KEY = "nandi_wishlist_v1";

export function WishlistProvider({ children }) {
    const { user } = useAuth();
    const [ids, setIds] = useState(() => {
        try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
    });

    useEffect(() => {
        localStorage.setItem(KEY, JSON.stringify(ids));
    }, [ids]);

    useEffect(() => {
        if (user && user.id) {
            api.get("/wishlist").then(({ data }) => setIds(data)).catch(() => {});
        }
    }, [user]);

    const toggle = async (product_id, name) => {
        if (user && user.id) {
            try {
                const { data } = await api.post(`/wishlist/${product_id}`);
                setIds(data);
                toast.success(data.includes(product_id) ? `${name || "Product"} added to wishlist` : `Removed from wishlist`);
                return;
            } catch (e) {}
        }
        setIds((prev) => {
            const has = prev.includes(product_id);
            toast.success(has ? "Removed from wishlist" : `${name || "Product"} added to wishlist`);
            return has ? prev.filter((i) => i !== product_id) : [...prev, product_id];
        });
    };

    const has = (product_id) => ids.includes(product_id);

    return (
        <WishlistContext.Provider value={{ ids, toggle, has }}>
            {children}
        </WishlistContext.Provider>
    );
}

export const useWishlist = () => useContext(WishlistContext);
