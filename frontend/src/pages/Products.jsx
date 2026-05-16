import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Loader2, SlidersHorizontal } from "lucide-react";
import { api } from "../lib/api";
import ProductCard from "../components/ProductCard";

const SORTS = [
    { value: "newest", label: "Newest" },
    { value: "price_asc", label: "Price: Low to High" },
    { value: "price_desc", label: "Price: High to Low" },
    { value: "rating", label: "Best Rated" },
];

export default function Products() {
    const [params, setParams] = useSearchParams();
    const [items, setItems] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [categories, setCategories] = useState([]);
    const [showFilters, setShowFilters] = useState(false);

    const q = params.get("q") || "";
    const category = params.get("category") || "all";
    const sort = params.get("sort") || "newest";
    const inStock = params.get("in_stock") === "1";
    const minPrice = params.get("min_price") || "";
    const maxPrice = params.get("max_price") || "";
    const page = parseInt(params.get("page") || "1", 10);
    const pageSize = 12;

    useEffect(() => {
        api.get("/categories").then(({ data }) => setCategories(data)).catch(() => {});
    }, []);

    useEffect(() => {
        setLoading(true);
        const queryParams = { sort, page, page_size: pageSize };
        if (q) queryParams.q = q;
        if (category !== "all") queryParams.category = category;
        if (inStock) queryParams.in_stock = true;
        if (minPrice) queryParams.min_price = minPrice;
        if (maxPrice) queryParams.max_price = maxPrice;
        api.get("/products", { params: queryParams })
            .then(({ data }) => { setItems(data.items); setTotal(data.total); })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [q, category, sort, inStock, minPrice, maxPrice, page]);

    const update = (key, value) => {
        const next = new URLSearchParams(params);
        if (value === "" || value == null || value === false) next.delete(key);
        else next.set(key, value === true ? "1" : value);
        if (key !== "page") next.set("page", "1");
        setParams(next);
    };

    const totalPages = Math.max(1, Math.ceil(total / pageSize));

    return (
        <div data-testid="products-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-end justify-between gap-4 mb-8">
                <div>
                    <h1 className="font-heading text-3xl sm:text-4xl font-bold text-stone-900">All Products</h1>
                    <p className="text-stone-600 mt-1 text-sm">{total} products available</p>
                </div>
                <button
                    onClick={() => setShowFilters(!showFilters)}
                    data-testid="toggle-filters-btn"
                    className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-full border border-stone-300 text-sm"
                >
                    <SlidersHorizontal size={14} /> Filters
                </button>
            </div>

            <div className="grid lg:grid-cols-[260px_1fr] gap-8">
                <aside className={`${showFilters ? "block" : "hidden"} lg:block space-y-6 lg:sticky lg:top-20 self-start`}>
                    <div className="bg-white rounded-2xl border border-stone-200 p-5">
                        <h3 className="font-heading font-semibold mb-3">Category</h3>
                        <div className="space-y-2">
                            <button
                                onClick={() => update("category", "all")}
                                className={`block w-full text-left text-sm px-3 py-1.5 rounded-lg ${category === "all" ? "bg-green-50 text-green-800 font-medium" : "text-stone-700 hover:bg-stone-50"}`}
                            >All Categories</button>
                            {categories.map((c) => (
                                <button
                                    key={c.slug}
                                    onClick={() => update("category", c.slug)}
                                    data-testid={`filter-category-${c.slug}`}
                                    className={`block w-full text-left text-sm px-3 py-1.5 rounded-lg ${category === c.slug ? "bg-green-50 text-green-800 font-medium" : "text-stone-700 hover:bg-stone-50"}`}
                                >{c.name}</button>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-stone-200 p-5">
                        <h3 className="font-heading font-semibold mb-3">Price Range</h3>
                        <div className="flex gap-2">
                            <input
                                type="number" placeholder="Min" value={minPrice}
                                onChange={(e) => update("min_price", e.target.value)}
                                className="w-full px-3 py-2 rounded-lg bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none"
                            />
                            <input
                                type="number" placeholder="Max" value={maxPrice}
                                onChange={(e) => update("max_price", e.target.value)}
                                className="w-full px-3 py-2 rounded-lg bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none"
                            />
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-stone-200 p-5">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox" checked={inStock} onChange={(e) => update("in_stock", e.target.checked)}
                                data-testid="filter-instock"
                                className="h-4 w-4 accent-green-700"
                            />
                            <span className="text-sm font-medium">In stock only</span>
                        </label>
                    </div>
                </aside>

                <div>
                    <div className="flex justify-end mb-4">
                        <select
                            value={sort}
                            onChange={(e) => update("sort", e.target.value)}
                            data-testid="sort-select"
                            className="px-4 py-2 rounded-full bg-white border border-stone-300 text-sm focus:ring-2 focus:ring-green-500 outline-none"
                        >
                            {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                    </div>
                    {loading ? (
                        <div className="py-20 grid place-items-center">
                            <Loader2 size={32} className="animate-spin text-green-700" />
                        </div>
                    ) : items.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center">
                            <p className="text-stone-600">No products match your filters.</p>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
                            </div>
                            {totalPages > 1 && (
                                <div className="flex justify-center items-center gap-2 mt-12">
                                    {Array.from({ length: totalPages }).map((_, i) => (
                                        <button
                                            key={i}
                                            onClick={() => update("page", i + 1)}
                                            data-testid={`page-${i+1}`}
                                            className={`h-9 w-9 rounded-full text-sm font-medium ${page === i + 1 ? "bg-green-700 text-white" : "bg-white border border-stone-300 hover:bg-green-50"}`}
                                        >{i + 1}</button>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
