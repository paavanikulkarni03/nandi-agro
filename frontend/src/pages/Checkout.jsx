import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api, formatApiErrorDetail } from "../lib/api";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function Checkout() {
    const { items, clear, subtotal } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [address, setAddress] = useState({
        full_name: user?.name || "",
        phone: user?.phone || "",
        line1: "", line2: "", city: "", state: "", pincode: "",
    });
    const [payment, setPayment] = useState("cod");
    const [submitting, setSubmitting] = useState(false);

    const tax = +(subtotal * 0.05).toFixed(2);
    const shipping = subtotal > 999 ? 0 : 49;
    const total = +(subtotal + tax + shipping).toFixed(2);

    const onChange = (k) => (e) => setAddress({ ...address, [k]: e.target.value });

    const placeOrder = async (e) => {
        e.preventDefault();
        if (items.length === 0) { toast.error("Your cart is empty"); return; }
        for (const k of ["full_name", "phone", "line1", "city", "state", "pincode"]) {
            if (!address[k]) { toast.error(`Please fill ${k.replace("_", " ")}`); return; }
        }
        setSubmitting(true);
        try {
            const { data } = await api.post("/orders", {
                address,
                payment_method: payment,
                items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
            });
            clear();
            toast.success("Order placed successfully!");
            navigate(`/order-success/${data.id}`, { state: { order: data } });
        } catch (err) {
            toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Could not place order");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div data-testid="checkout-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="font-heading text-3xl sm:text-4xl font-bold mb-8">Checkout</h1>
            <form onSubmit={placeOrder} className="grid lg:grid-cols-[1fr_380px] gap-8">
                <div className="space-y-6">
                    <section className="bg-white rounded-2xl border border-stone-200 p-6">
                        <h2 className="font-heading text-xl font-semibold mb-4">Shipping Address</h2>
                        <div className="grid sm:grid-cols-2 gap-3">
                            <input data-testid="address-fullname" placeholder="Full Name" value={address.full_name} onChange={onChange("full_name")} className="px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                            <input data-testid="address-phone" placeholder="Phone Number" value={address.phone} onChange={onChange("phone")} className="px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                            <input data-testid="address-line1" placeholder="Address Line 1" value={address.line1} onChange={onChange("line1")} className="sm:col-span-2 px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                            <input placeholder="Address Line 2 (optional)" value={address.line2} onChange={onChange("line2")} className="sm:col-span-2 px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                            <input data-testid="address-city" placeholder="City" value={address.city} onChange={onChange("city")} className="px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                            <input data-testid="address-state" placeholder="State" value={address.state} onChange={onChange("state")} className="px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                            <input data-testid="address-pincode" placeholder="Pincode" value={address.pincode} onChange={onChange("pincode")} className="px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                        </div>
                    </section>

                    <section className="bg-white rounded-2xl border border-stone-200 p-6">
                        <h2 className="font-heading text-xl font-semibold mb-4">Payment Method</h2>
                        <div className="space-y-2">
                            {[
                                { id: "cod", label: "Cash on Delivery", sub: "Pay when you receive your order" },
                                { id: "upi", label: "UPI", sub: "Pay instantly via UPI" },
                                { id: "card", label: "Credit / Debit Card", sub: "Secure card payment" },
                            ].map((m) => (
                                <label key={m.id} data-testid={`payment-${m.id}`} className={`flex items-start gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${payment === m.id ? "border-green-700 bg-green-50/40" : "border-stone-200 hover:border-stone-300"}`}>
                                    <input type="radio" name="payment" checked={payment === m.id} onChange={() => setPayment(m.id)} className="mt-1 accent-green-700" />
                                    <div>
                                        <div className="font-semibold text-stone-900">{m.label}</div>
                                        <div className="text-xs text-stone-500">{m.sub}</div>
                                    </div>
                                </label>
                            ))}
                            <p className="text-xs text-amber-700 mt-2">⚠️ Mock payment — no real charges occur.</p>
                        </div>
                    </section>
                </div>

                <aside className="bg-white rounded-2xl border border-stone-200 p-6 h-fit lg:sticky lg:top-20">
                    <h3 className="font-heading text-xl font-semibold mb-4">Order Summary</h3>
                    <div className="space-y-3 max-h-60 overflow-auto mb-4">
                        {items.map((i) => (
                            <div key={i.product_id} className="flex justify-between text-sm">
                                <span className="text-stone-700">{i.name} × {i.quantity}</span>
                                <span className="font-medium">₹{(i.price * i.quantity).toFixed(2)}</span>
                            </div>
                        ))}
                    </div>
                    <dl className="space-y-2 text-sm border-t border-stone-200 pt-4">
                        <div className="flex justify-between"><dt className="text-stone-600">Subtotal</dt><dd>₹{subtotal.toFixed(2)}</dd></div>
                        <div className="flex justify-between"><dt className="text-stone-600">Tax</dt><dd>₹{tax.toFixed(2)}</dd></div>
                        <div className="flex justify-between"><dt className="text-stone-600">Shipping</dt><dd>{shipping === 0 ? "FREE" : `₹${shipping}`}</dd></div>
                    </dl>
                    <div className="border-t border-stone-200 mt-4 pt-4 flex justify-between font-heading text-xl font-bold"><span>Total</span><span>₹{total.toFixed(2)}</span></div>
                    <button
                        type="submit"
                        disabled={submitting}
                        data-testid="place-order-btn"
                        className="w-full mt-6 px-6 py-3 rounded-full bg-green-700 hover:bg-green-800 disabled:opacity-60 text-white font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                        {submitting && <Loader2 size={16} className="animate-spin" />}
                        Place Order
                    </button>
                </aside>
            </form>
        </div>
    );
}
