import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface LoginFormData {
  username: string;
  password: string;
  rememberMe: boolean;
}

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormData>();

  const onSubmit = async (data: LoginFormData) => {
    setError(null);
    try {
      const res = await apiRequest("POST", "/api/auth/login", data);
      const user = await res.json();
      localStorage.setItem("swec_user", JSON.stringify(user));
      toast({ title: "Welcome back!", description: `Signed in as ${user.username}` });
      setLocation("/dashboard");
    } catch {
      setError("Invalid username or password. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f0f5fa] px-4" data-testid="page-login">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h1 className="text-2xl font-bold text-[#032b66] mb-2" data-testid="text-login-title">Sign in to your account</h1>
        <p className="text-sm text-muted-foreground mb-6">Track your visa application, documents and appointments.</p>

        {error && (
          <div className="mb-4 rounded-md bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700" role="alert" data-testid="text-login-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" data-testid="form-login">
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="username">Username</label>
            <Input id="username" placeholder="Username" {...register("username", { required: "Username is required" })} data-testid="input-username" />
            {errors.username && <p className="text-xs text-red-600 mt-1">{errors.username.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="password">Password</label>
            <Input id="password" type="password" placeholder="Password" {...register("password", { required: "Password is required", minLength: { value: 8, message: "Password must be at least 8 characters" } })} data-testid="input-password" />
            {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
          </div>
          <div className="flex items-center justify-between text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" {...register("rememberMe")} data-testid="checkbox-remember-me" />
              Remember me
            </label>
            <a href="/forgot-password" className="text-[#046bd2]" data-testid="link-forgot-password">Forgot password?</a>
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting} data-testid="button-login">
            {isSubmitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <p className="text-sm text-center mt-6">
          New here? <a href="/register" className="text-[#046bd2] font-medium" data-testid="link-register">Create an account</a>
        </p>
      </div>
    </div>
  );
}
