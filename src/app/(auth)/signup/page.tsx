"use client";

import { signup } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardInner, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import Link from "next/link";
import { Storefront } from "@phosphor-icons/react";

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    const result = await signup(formData);
    if (result?.error) {
        setError(result.error);
        setLoading(false);
    }
  }

  return (
    <div className="min-h-[100dvh] flex items-center justify-center p-4">
      <div className="w-full max-w-[440px]">
        <div className="flex justify-center mb-8">
          <div className="h-16 w-16 bg-primary rounded-[1.5rem] flex items-center justify-center shadow-diffusion">
            <Storefront size={32} weight="duotone" className="text-white" />
          </div>
        </div>
        
        <Card>
          <CardInner>
            <CardHeader className="text-center">
              <CardTitle className="text-3xl tracking-tighter">Get started</CardTitle>
              <CardDescription>Create your account to set up Tablz POS</CardDescription>
            </CardHeader>
            <CardContent>
              <form action={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium ml-1">Your Name</label>
                    <Input name="name" type="text" placeholder="Hassan" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium ml-1">Email address</label>
                    <Input name="email" type="email" placeholder="owner@restaurant.com" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium ml-1">Password</label>
                    <Input name="password" type="password" placeholder="••••••••" required minLength={6} />
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">
                    {error}
                  </div>
                )}

                <Button type="submit" className="w-full h-12 text-base" disabled={loading}>
                  {loading ? "Creating account..." : "Continue to Setup"}
                </Button>

                <div className="text-center text-sm text-muted-foreground mt-6">
                  Already have an account?{" "}
                  <Link href="/login" className="text-primary hover:underline font-medium">
                    Sign in
                  </Link>
                </div>
              </form>
            </CardContent>
          </CardInner>
        </Card>
      </div>
    </div>
  );
}
