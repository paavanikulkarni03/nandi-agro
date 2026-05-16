import { Link, useLocation, useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

export default function OrderSuccess() {
    const { state } = useLocation();
    const { id } = useParams();
    const order = state?.order;

    return (
        <div data-testid="order-success-page" className="max-w-3xl mx-auto px-4 py-20 text-center">
            <div className="h-24 w-24 rounded-full bg-green-100 grid place-items-center mx-auto">
                <CheckCircle2 size={56} className="text-green-700" />
            </div>
            <h1 className="font-heading text-4xl font-bold mt-6">Order Confirmed!</h1>
            <p className="text-stone-600 mt-3">Thank you for shopping with Nandi Agro. Your order has been placed.</p>
            <div className="mt-6 bg-white rounded-2xl border border-stone-200 p-6 text-left max-w-md mx-auto">
                <div className="flex justify-between text-sm"><span className="text-stone-600">Order ID</span><span className="font-mono font-medium" data-testid="order-id">{id?.slice(0, 8).toUpperCase()}</span></div>
                {order && (
                    <>
                        <div className="flex justify-between text-sm mt-2"><span className="text-stone-600">Payment</span><span className="font-medium uppercase">{order.payment_method}</span></div>
                        <div className="flex justify-between text-sm mt-2"><span className="text-stone-600">Total</span><span className="font-bold">₹{order.total}</span></div>
                    </>
                )}
            </div>
            <div className="mt-8 flex gap-3 justify-center">
                <Link to="/products"><button className="px-6 py-3 rounded-full bg-green-700 hover:bg-green-800 text-white font-semibold">Continue Shopping</button></Link>
                <Link to="/"><button className="px-6 py-3 rounded-full border border-stone-300 text-stone-700 hover:bg-stone-50 font-semibold">Back Home</button></Link>
            </div>
        </div>
    );
}
