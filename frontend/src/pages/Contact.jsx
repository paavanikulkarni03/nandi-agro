import { useState } from "react";
import { Phone, Mail, MapPin, Send } from "lucide-react";
import { toast } from "sonner";

export default function Contact() {
    const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });

    const submit = (e) => {
        e.preventDefault();
        if (!form.name || !form.email.includes("@") || !form.message) {
            toast.error("Please fill all required fields");
            return;
        }
        toast.success("Thanks! We'll get back within 24 hours.");
        setForm({ name: "", email: "", phone: "", message: "" });
    };

    return (
        <div data-testid="contact-page" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="text-center max-w-2xl mx-auto">
                <h1 className="font-heading text-4xl sm:text-5xl font-bold">Get in Touch</h1>
                <p className="text-stone-600 mt-3">Questions about products, orders or partnerships? We're here to help.</p>
            </div>

            <div className="grid lg:grid-cols-[1fr_1.2fr] gap-8 mt-12">
                <div className="space-y-4">
                    {[
                        { icon: Phone, title: "Call Us", text: "+91 98765 43210", sub: "Mon–Sat, 9am–7pm IST" },
                        { icon: Mail, title: "Email Us", text: "hello@nandiagro.com", sub: "We reply within 24 hours" },
                        { icon: MapPin, title: "Visit Us", text: "Hi-Tech City, Hyderabad", sub: "Telangana, India 500081" },
                    ].map((c, i) => (
                        <div key={i} className="bg-white rounded-2xl border border-stone-200 p-5 flex gap-4">
                            <div className="h-12 w-12 rounded-2xl bg-green-50 text-green-700 grid place-items-center shrink-0"><c.icon size={20} /></div>
                            <div>
                                <h3 className="font-heading font-semibold">{c.title}</h3>
                                <p className="text-stone-900 font-medium mt-1">{c.text}</p>
                                <p className="text-xs text-stone-500">{c.sub}</p>
                            </div>
                        </div>
                    ))}
                    <div className="rounded-2xl overflow-hidden border border-stone-200 h-64">
                        <iframe
                            title="Office map"
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d243647.30097594905!2d78.39580615!3d17.4123487!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bcb99daeaebd2c7%3A0xae93b78392bafbc2!2sHyderabad%2C%20Telangana!5e0!3m2!1sen!2sin"
                            width="100%" height="100%" allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                        />
                    </div>
                </div>

                <form onSubmit={submit} className="bg-white rounded-3xl border border-stone-200 p-8 space-y-4 h-fit">
                    <h2 className="font-heading text-2xl font-bold">Send a Message</h2>
                    <div className="grid sm:grid-cols-2 gap-3">
                        <input data-testid="contact-name" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} placeholder="Your Name *" className="px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                        <input data-testid="contact-email" type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} placeholder="Email *" className="px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                    </div>
                    <input value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} placeholder="Phone (optional)" className="w-full px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                    <textarea data-testid="contact-message" value={form.message} onChange={(e) => setForm({...form, message: e.target.value})} rows={6} placeholder="How can we help? *" className="w-full px-4 py-3 rounded-xl bg-stone-100 text-sm focus:bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                    <button data-testid="contact-submit" type="submit" className="px-6 py-3 rounded-full bg-green-700 hover:bg-green-800 text-white font-semibold inline-flex items-center gap-2">
                        <Send size={16} /> Send Message
                    </button>
                </form>
            </div>
        </div>
    );
}
