"use client";

import { setupRestaurant } from "@/app/actions/setup";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardInner, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Storefront, Palette, Receipt, CheckCircle } from "@phosphor-icons/react";

export default function SetupPage() {
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    theme_color: "#f59e0b",
    default_language: "fr",
    currency: "DZD",
    receipt_header: "Welcome to our restaurant!",
    receipt_footer: "Thank you for your visit!",
  });

  const updateForm = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const nextStep = () => {
    if (step === 1 && (!formData.name || !formData.address)) {
      setError("Please fill all required fields.");
      return;
    }
    setError(null);
    setStep((s) => s + 1);
  };

  const prevStep = () => setStep((s) => s - 1);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    
    const fd = new FormData();
    Object.entries(formData).forEach(([key, value]) => fd.append(key, value));

    const result = await setupRestaurant(fd);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-[560px]">
        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8 px-4">
          {[
            { id: 1, title: "Basics", icon: <Storefront size={24} /> },
            { id: 2, title: "Design", icon: <Palette size={24} /> },
            { id: 3, title: "Receipts", icon: <Receipt size={24} /> },
          ].map((s) => (
            <div key={s.id} className="flex flex-col items-center gap-2">
              <div
                className={`h-12 w-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                  step >= s.id
                    ? "bg-primary text-white shadow-[0_4px_14px_0_rgba(245,158,11,0.39)]"
                    : "bg-muted text-muted-foreground border border-border"
                }`}
              >
                {step > s.id ? <CheckCircle size={24} weight="fill" /> : s.icon}
              </div>
              <span className={`text-xs font-medium ${step >= s.id ? "text-foreground" : "text-muted-foreground"}`}>
                {s.title}
              </span>
            </div>
          ))}
          {/* Progress Lines */}
          <div className="absolute left-[50%] top-6 h-px w-[60%] -translate-x-[50%] bg-border -z-10 hidden sm:block">
            <div 
              className="h-full bg-primary transition-all duration-500 ease-in-out"
              style={{ width: `${(step - 1) * 50}%` }}
            />
          </div>
        </div>

        <Card>
          <CardInner>
            <CardHeader>
              <CardTitle className="text-3xl tracking-tighter">
                {step === 1 && "Let's set up your restaurant"}
                {step === 2 && "Customize your brand"}
                {step === 3 && "Configure your receipts"}
              </CardTitle>
              <CardDescription>
                {step === 1 && "Tell us about your business."}
                {step === 2 && "Make the platform feel like yours."}
                {step === 3 && "What your customers will see."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {step === 1 && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="space-y-2">
                      <label className="text-sm font-medium ml-1">Restaurant Name</label>
                      <Input name="name" value={formData.name} onChange={updateForm} placeholder="Le Petit Café" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium ml-1">Address</label>
                      <Input name="address" value={formData.address} onChange={updateForm} placeholder="123 Main St, City" />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="space-y-2">
                      <label className="text-sm font-medium ml-1">Default Language</label>
                      <select
                        name="default_language"
                        value={formData.default_language}
                        onChange={updateForm}
                        className="flex h-12 w-full rounded-2xl border border-border bg-card px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-all duration-300 shadow-sm shadow-inner-core"
                      >
                        <option value="fr">French (Français)</option>
                        <option value="en">English</option>
                        <option value="ar">Arabic (العربية)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium ml-1">Currency</label>
                      <select
                        name="currency"
                        value={formData.currency}
                        onChange={updateForm}
                        className="flex h-12 w-full rounded-2xl border border-border bg-card px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-all duration-300 shadow-sm shadow-inner-core"
                      >
                        <option value="DZD">DZD (Algerian Dinar)</option>
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium ml-1">Theme Color</label>
                      <div className="flex gap-4 items-center">
                        <Input 
                          type="color" 
                          name="theme_color" 
                          value={formData.theme_color} 
                          onChange={updateForm}
                          className="h-12 w-20 p-1 cursor-pointer"
                        />
                        <span className="text-sm text-muted-foreground">Select a color for your digital menu.</span>
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="space-y-2">
                      <label className="text-sm font-medium ml-1">Receipt Header</label>
                      <textarea
                        name="receipt_header"
                        value={formData.receipt_header}
                        onChange={updateForm}
                        className="flex min-h-[80px] w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-all duration-300 shadow-sm shadow-inner-core resize-none"
                        placeholder="Welcome to our restaurant!"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium ml-1">Receipt Footer</label>
                      <textarea
                        name="receipt_footer"
                        value={formData.receipt_footer}
                        onChange={updateForm}
                        className="flex min-h-[80px] w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-all duration-300 shadow-sm shadow-inner-core resize-none"
                        placeholder="Thank you for your visit! Follow us @restaurant"
                      />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">
                    {error}
                  </div>
                )}

                <div className="flex gap-4 pt-4">
                  {step > 1 && (
                    <Button type="button" variant="outline" onClick={prevStep} className="w-full">
                      Back
                    </Button>
                  )}
                  {step < 3 ? (
                    <Button type="button" onClick={nextStep} className="w-full">
                      Continue
                    </Button>
                  ) : (
                    <Button type="button" onClick={handleSubmit} disabled={loading} className="w-full">
                      {loading ? "Finishing Setup..." : "Complete Setup"}
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </CardInner>
        </Card>
      </div>
    </div>
  );
}
