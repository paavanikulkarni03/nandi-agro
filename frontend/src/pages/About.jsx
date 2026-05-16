import { Leaf, Target, Heart, Users } from "lucide-react";

const TEAM = [
    { name: "Anil Reddy", role: "Founder & CEO", avatar: "AR" },
    { name: "Priya Kulkarni", role: "Head of Agronomy", avatar: "PK" },
    { name: "Suresh Naidu", role: "Operations Lead", avatar: "SN" },
];

export default function About() {
    return (
        <div data-testid="about-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <section className="grid lg:grid-cols-2 gap-12 items-center">
                <div>
                    <span className="text-green-700 font-semibold text-sm uppercase tracking-wider">About Nandi Agro</span>
                    <h1 className="font-heading text-4xl sm:text-5xl font-bold text-stone-900 mt-3 leading-tight">
                        Growing a sustainable future with Indian farmers
                    </h1>
                    <p className="text-stone-700 mt-5 leading-relaxed">
                        Nandi Agro was born from a simple belief — every farmer deserves access to quality inputs, fair prices and expert guidance.
                        For over a decade, we've worked alongside farmers across India to deliver authentic fertilizers, certified seeds and
                        modern tools that drive real yield improvements.
                    </p>
                </div>
                <img src="https://images.unsplash.com/photo-1495107334309-fcf20504a5ab?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NTZ8MHwxfHNlYXJjaHwxfHxsdXNoJTIwZ3JlZW4lMjBmYXJtJTIwY3JvcCUyMGxhbmRzY2FwZSUyMHN1bnxlbnwwfHx8fDE3Nzg3NjcyNDN8MA&ixlib=rb-4.1.0&q=85" alt="Our farm" className="rounded-3xl h-96 w-full object-cover" />
            </section>

            <section className="grid md:grid-cols-2 gap-6 mt-20">
                <div className="bg-white rounded-3xl border border-stone-200 p-8">
                    <Target className="text-green-700" size={28} />
                    <h3 className="font-heading text-2xl font-bold mt-4">Our Mission</h3>
                    <p className="text-stone-700 mt-3">To empower every Indian farmer with reliable, high-quality agricultural inputs and the knowledge to use them effectively — improving yields and livelihoods.</p>
                </div>
                <div className="bg-white rounded-3xl border border-stone-200 p-8">
                    <Heart className="text-green-700" size={28} />
                    <h3 className="font-heading text-2xl font-bold mt-4">Our Vision</h3>
                    <p className="text-stone-700 mt-3">A thriving, sustainable agricultural ecosystem where farmers prosper, soil health is restored, and India leads the world in regenerative farming.</p>
                </div>
            </section>

            <section className="mt-20">
                <h2 className="font-heading text-3xl font-bold text-center">Why Choose Nandi Agro</h2>
                <div className="grid md:grid-cols-3 gap-6 mt-10">
                    {[
                        { icon: Leaf, title: "Authentic Products", text: "Every product is sourced from licensed manufacturers and quality-tested." },
                        { icon: Users, title: "Farmer-First Pricing", text: "Direct sourcing means lower prices and bigger savings for you." },
                        { icon: Target, title: "Expert Guidance", text: "Free AI + agronomist support for every customer, every season." },
                    ].map((f, i) => (
                        <div key={i} className="bg-green-50/50 border border-green-100 rounded-3xl p-7">
                            <div className="h-12 w-12 rounded-full bg-green-700 text-white grid place-items-center"><f.icon size={20} /></div>
                            <h4 className="font-heading text-lg font-bold mt-4">{f.title}</h4>
                            <p className="text-stone-700 text-sm mt-2">{f.text}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="mt-20 mb-10">
                <h2 className="font-heading text-3xl font-bold text-center">Meet the Team</h2>
                <div className="grid sm:grid-cols-3 gap-6 mt-10 max-w-4xl mx-auto">
                    {TEAM.map((t) => (
                        <div key={t.name} className="bg-white rounded-3xl border border-stone-200 p-6 text-center">
                            <div className="h-20 w-20 rounded-full bg-green-700 text-white text-2xl font-bold grid place-items-center mx-auto">{t.avatar}</div>
                            <h4 className="font-heading font-bold mt-4">{t.name}</h4>
                            <p className="text-sm text-stone-600">{t.role}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
