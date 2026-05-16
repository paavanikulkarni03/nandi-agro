import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loader2, Leaf } from "lucide-react";
import { toast } from "sonner";

export default function Signup() {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        if (form.name.length < 2) { setError("Name too short"); return; }
        if (!form.email.includes("@")) { setError("Enter a valid email"); return; }
        if (!/^\+?\d{10,15}$/.test(form.phone.replace(/\s/g, ""))) { setError("Enter a valid phone"); return; }
        if (form.password.length < 6) { setError("Password must be 6+ characters"); return; }
        setLoading(true);
        const res = await register(form);
        setLoading(false);
        if (res.ok) {
            toast.success("Account created!");
            navigate("/");
        } else {
            setError(res.error);
        }
    };

    return (
        <div data-testid="signup-page" className="min-h-[80vh] grid place-items-center px-4 py-10">
            <div className="w-full max-w-md bg-white rounded-3xl border border-stone-200 shadow-sm p-8">
                <div className="flex items-center gap-2">
                    <span className="h-9 w-9 rounded-full bg-green-700 text-white grid place-items-center"><Leaf size={18} /></span>
                    <span className="font-heading text-xl font-bold text-green-900">Nandi Agro</span>
                </div>
                <h1 className="font-heading text-2xl font-bold mt-6">Create your account</h1>
                <p className="text-stone-600 text-sm mt-1">Join thousands of farmers — it's free</p>
                <form onSubmit={submit} className="mt-6 space-y-3">
                    <input data-testid="signup-name" placeholder="Full Name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                    <input data-testid="signup-email" type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                    <input data-testid="signup-phone" placeholder="Phone (e.g. +919876543210)" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                    <input data-testid="signup-password" type="password" placeholder="Password (6+ chars)" value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                    {error && <p data-testid="signup-error" className="text-sm text-red-700">{error}</p>}
                    <button data-testid="signup-submit" type="submit" disabled={loading} className="w-full px-6 py-3 rounded-full bg-green-700 hover:bg-green-800 text-white font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60">
                        {loading && <Loader2 size={16} className="animate-spin" />}
                        Create Account
                    </button>
                </form>
                <p className="text-sm text-stone-600 mt-5 text-center">
                    Already have an account? <Link to="/login" className="text-green-700 font-semibold hover:underline">Login</Link>
                </p>
            </div>
        </div>
    );
}
