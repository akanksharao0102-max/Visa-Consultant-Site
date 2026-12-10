import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface RegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  username: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<RegisterFormData>();

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await apiRequest("POST", "/api/auth/register", data);
      toast({ title: "Account created", description: "Please sign in with your new account." });
      setLocation("/login");
    } catch {
      toast({ title: "Sign up failed", description: "That username or email is already registered.", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f0f5fa] px-4 py-10" data-testid="page-register">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h1 className="text-2xl font-bold text-[#032b66] mb-6" data-testid="text-register-title">Create your account</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" data-testid="form-register">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Input placeholder="First Name" {...register("firstName", { required: "First Name is required" })} data-testid="input-first-name" />
              {errors.firstName && <p className="text-xs text-red-600 mt-1">{errors.firstName.message}</p>}
            </div>
            <div>
              <Input placeholder="Last Name" {...register("lastName", { required: "Last Name is required" })} data-testid="input-last-name" />
              {errors.lastName && <p className="text-xs text-red-600 mt-1">{errors.lastName.message}</p>}
            </div>
          </div>
          <div>
            <Input type="email" placeholder="Email Address" {...register("email", { required: "Email is required", pattern: { value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/, message: "Enter a valid email address" } })} data-testid="input-register-email" />
            {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <Input placeholder="Phone Number" {...register("phone", { required: "Phone Number is required", pattern: { value: /^\+?[0-9 ]{10,15}$/, message: "Enter a valid phone number" } })} data-testid="input-register-phone" />
            {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
          </div>
          <div>
            <Input placeholder="Username" {...register("username", { required: "Username is required" })} data-testid="input-register-username" />
            {errors.username && <p className="text-xs text-red-600 mt-1">{errors.username.message}</p>}
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Input type="password" placeholder="Password" {...register("password", { required: "Password is required", minLength: { value: 8, message: "Password must be at least 8 characters" } })} data-testid="input-register-password" />
              {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
            </div>
            <div>
              <Input type="password" placeholder="Confirm Password" {...register("confirmPassword", { validate: (v) => v === watch("password") || "Passwords do not match" })} data-testid="input-confirm-password" />
              {errors.confirmPassword && <p className="text-xs text-red-600 mt-1">{errors.confirmPassword.message}</p>}
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...register("acceptTerms", { required: "You must accept the terms" })} data-testid="checkbox-terms" />
            I agree to the Terms of Service and Privacy Policy
          </label>
          {errors.acceptTerms && <p className="text-xs text-red-600">{errors.acceptTerms.message}</p>}
          <Button type="submit" className="w-full" disabled={isSubmitting} data-testid="button-register">
            Sign Up
          </Button>
        </form>
        <p className="text-sm text-center mt-6">
          Already have an account? <a href="/login" className="text-[#046bd2] font-medium" data-testid="link-login">Sign in</a>
        </p>
      </div>
    </div>
  );
}
