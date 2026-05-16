import { Link } from "react-router-dom";
import { Trash2, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function Cart() {
    const { items, updateQty, removeItem, subtotal } = useCart();
    const tax = +(subtotal * 0.05).toFixed(2);
    const shipping = subtotal > 999 || subtotal === 0 ? 0 : 49;
    const total = +(subtotal + tax + shipping).toFixed(2);

    if (items.length === 0) {
        return (
            <div data-testid="cart-empty" className="max-w-3xl mx-auto px-4 py-24 text-center">
                <div className="h-20 w-20 rounded-full bg-green-50 grid place-items-center mx-auto">
                    <ShoppingBag className="text-green-700" size={28} />
                </div>
                <h1 className="font-heading text-3xl font-bold mt-6">Your cart is empty</h1>
                <p className="text-stone-600 mt-2">Add fertilizers, seeds and tools to get started.</p>
                <Link to="/products" className="inline-block mt-6">
                    <button className="px-6 py-3 rounded-full bg-green-700 hover:bg-green-800 text-white font-semibold">Browse Products</button>
                </Link>
            </div>
        );
    }

    return (
        <div data-testid="cart-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="font-heading text-3xl sm:text-4xl font-bold mb-8">Your Cart ({items.length})</h1>
            <div className="grid lg:grid-cols-[1fr_360px] gap-8">
                <div className="space-y-4">
                    {items.map((i) => (
                        <div key={i.product_id} data-testid={`cart-item-${i.product_id}`} className="bg-white rounded-2xl border border-stone-200 p-4 flex gap-4">
                            <img src={i.image} alt={i.name} className="h-24 w-24 rounded-xl object-cover bg-stone-100" />
                            <div className="flex-1 flex flex-col">
                                <Link to={`/products/${i.product_id}`} className="font-heading font-semibold hover:text-green-700">{i.name}</Link>
                                <div className="text-stone-600 text-sm mt-1">₹{i.price} × {i.quantity}</div>
                                <div className="mt-auto flex items-center justify-between">
                                    <div className="flex items-center bg-stone-100 rounded-full">
                                        <button onClick={() => updateQty(i.product_id, i.quantity - 1)} className="h-8 w-8 grid place-items-center hover:bg-stone-200 rounded-full"><Minus size={14} /></button>
                                        <span className="w-8 text-center text-sm font-semibold">{i.quantity}</span>
                                        <button onClick={() => updateQty(i.product_id, i.quantity + 1)} className="h-8 w-8 grid place-items-center hover:bg-stone-200 rounded-full"><Plus size={14} /></button>
                                    </div>
                                    <button onClick={() => removeItem(i.product_id)} data-testid={`remove-${i.product_id}`} className="text-red-700 hover:bg-red-50 p-2 rounded-full"><Trash2 size={16} /></button>
                                </div>
                            </div>
                            <div className="font-heading font-bold text-stone-900">₹{(i.price * i.quantity).toFixed(2)}</div>
                        </div>
                    ))}
                </div>

                <aside className="bg-white rounded-2xl border border-stone-200 p-6 h-fit lg:sticky lg:top-20">
                    <h3 className="font-heading text-xl font-semibold mb-4">Order Summary</h3>
                    <dl className="space-y-2 text-sm">
                        <div className="flex justify-between"><dt className="text-stone-600">Subtotal</dt><dd data-testid="cart-subtotal">₹{subtotal.toFixed(2)}</dd></div>
                        <div className="flex justify-between"><dt className="text-stone-600">Tax (5%)</dt><dd>₹{tax.toFixed(2)}</dd></div>
                        <div className="flex justify-between"><dt className="text-stone-600">Shipping</dt><dd>{shipping === 0 ? "FREE" : `₹${shipping}`}</dd></div>
                    </dl>
                    <div className="border-t border-stone-200 my-4" />
                    <div className="flex justify-between font-heading text-xl font-bold"><span>Total</span><span data-testid="cart-total">₹{total.toFixed(2)}</span></div>
                    <Link to="/checkout">
                        <button data-testid="proceed-checkout-btn" className="w-full mt-6 px-6 py-3 rounded-full bg-green-700 hover:bg-green-800 text-white font-semibold transition-colors">
                            Proceed to Checkout
                        </button>
                    </Link>
                </aside>
            </div>
        </div>
    );
}
