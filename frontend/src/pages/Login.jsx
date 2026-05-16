import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loader2, Leaf } from "lucide-react";
import { toast } from "sonner";

export default function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        if (!email.includes("@")) { setError("Enter a valid email"); return; }
        if (password.length < 6) { setError("Password must be 6+ characters"); return; }
        setLoading(true);
        const res = await login(email, password);
        setLoading(false);
        if (res.ok) {
            toast.success("Welcome back!");
            navigate("/");
        } else {
            setError(res.error);
        }
    };

    return (
        <div data-testid="login-page" className="min-h-[80vh] grid place-items-center px-4 py-10">
            <div className="w-full max-w-md bg-white rounded-3xl border border-stone-200 shadow-sm p-8">
                <div className="flex items-center gap-2">
                    <span className="h-9 w-9 rounded-full bg-green-700 text-white grid place-items-center"><Leaf size={18} /></span>
                    <span className="font-heading text-xl font-bold text-green-900">Nandi Agro</span>
                </div>
                <h1 className="font-heading text-2xl font-bold mt-6">Welcome back</h1>
                <p className="text-stone-600 text-sm mt-1">Login to continue your shopping</p>
                <form onSubmit={submit} className="mt-6 space-y-3">
                    <input data-testid="login-email" type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                    <input data-testid="login-password" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                    {error && <p data-testid="login-error" className="text-sm text-red-700">{error}</p>}
                    <button data-testid="login-submit" type="submit" disabled={loading} className="w-full px-6 py-3 rounded-full bg-green-700 hover:bg-green-800 text-white font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60">
                        {loading && <Loader2 size={16} className="animate-spin" />}
                        Login
                    </button>
                </form>
                <p className="text-sm text-stone-600 mt-5 text-center">
                    Don't have an account? <Link to="/signup" className="text-green-700 font-semibold hover:underline">Sign up</Link>
                </p>
                <div className="mt-6 p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-600">
                    <p className="font-semibold mb-1">Demo accounts:</p>
                    <p>User: farmer@nandiagro.com / farmer123</p>
                    <p>Admin: admin@nandiagro.com / admin123</p>
                </div>
            </div>
        </div>
    );
}
