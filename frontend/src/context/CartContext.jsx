import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";

const CartContext = createContext(null);
const KEY = "nandi_cart_v1";

export function CartProvider({ children }) {
    const [items, setItems] = useState(() => {
        try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
    });

    useEffect(() => {
        localStorage.setItem(KEY, JSON.stringify(items));
    }, [items]);

    const addItem = (product, qty = 1) => {
        setItems((prev) => {
            const found = prev.find((i) => i.product_id === product.id);
            if (found) {
                return prev.map((i) => i.product_id === product.id ? { ...i, quantity: i.quantity + qty } : i);
            }
            return [...prev, {
                product_id: product.id,
                name: product.name,
                price: product.price,
                image: product.images?.[0],
                quantity: qty,
                stock: product.stock,
            }];
        });
        toast.success(`${product.name} added to cart`);
    };

    const updateQty = (product_id, quantity) => {
        if (quantity <= 0) return removeItem(product_id);
        setItems((prev) => prev.map((i) => i.product_id === product_id ? { ...i, quantity } : i));
    };

    const removeItem = (product_id) => {
        setItems((prev) => prev.filter((i) => i.product_id !== product_id));
    };

    const clear = () => setItems([]);

    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const count = items.reduce((s, i) => s + i.quantity, 0);

    return (
        <CartContext.Provider value={{ items, addItem, updateQty, removeItem, clear, subtotal, count }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);
