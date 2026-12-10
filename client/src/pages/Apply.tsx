import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ApplicationForm {
  service: string;
  country: string;
  passportNumber: string;
  intake: string;
  documents: FileList;
  paymentMethod: "card" | "upi" | "netbanking";
  cardNumber: string;
  expiry: string;
  cvv: string;
}

const FEES: Record<string, number> = {
  "overseas-education": 15000,
  coaching: 8000,
  immigration: 25000,
  visa: 12000,
};

export default function Apply() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const user = JSON.parse(localStorage.getItem("swec_user") || "null");
  const { register, handleSubmit, watch, trigger, formState: { errors, isSubmitting } } = useForm<ApplicationForm>({ defaultValues: { paymentMethod: "card" } });
  const fee = FEES[watch("service")] ?? 0;
  const gst = Math.round(fee * 0.18);

  const next = async () => {
    const ok = await trigger(step === 1 ? ["service", "country", "intake"] : ["passportNumber", "documents"]);
    if (ok) setStep(step + 1);
  };

  const onSubmit = async (data: ApplicationForm) => {
    const res = await apiRequest("POST", "/api/applications", { ...data, userId: user?.id, fee: fee + gst });
    const created = await res.json();
    toast({ title: "Payment successful", description: `Application ${created.id} submitted.` });
    setLocation("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#f0f5fa] flex justify-center px-4 py-10" data-testid="page-apply">
      <div className="w-full max-w-xl bg-white rounded-2xl border border-gray-100 p-8">
        <h1 className="text-2xl font-bold text-[#032b66] mb-2">New Application</h1>
        <p className="text-sm text-muted-foreground mb-6" data-testid="text-step">Step {step} of 3</p>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" data-testid="form-apply">
          {step === 1 && (
            <>
              <select {...register("service", { required: "Select a service" })} className="w-full h-9 border rounded-md px-3 text-sm" data-testid="select-apply-service" defaultValue="">
                <option value="" disabled>Select Service</option>
                <option value="overseas-education">Overseas Education</option>
                <option value="coaching">Coaching (IELTS/PTE/TOEFL)</option>
                <option value="immigration">Immigration Services</option>
                <option value="visa">Visa Services</option>
              </select>
              {errors.service && <p className="text-xs text-red-600">{errors.service.message}</p>}
              <Input placeholder="Destination Country" {...register("country", { required: "Country is required" })} data-testid="input-apply-country" />
              <Input placeholder="Preferred Intake (e.g. Sep 2027)" {...register("intake", { required: "Intake is required" })} data-testid="input-apply-intake" />
            </>
          )}
          {step === 2 && (
            <>
              <Input placeholder="Passport Number" {...register("passportNumber", { required: "Passport Number is required", pattern: { value: /^[A-Z][0-9]{7}$/, message: "Enter a valid passport number" } })} data-testid="input-passport" />
              {errors.passportNumber && <p className="text-xs text-red-600">{errors.passportNumber.message}</p>}
              <label className="block text-sm">Upload documents (PDF, max 5 MB)</label>
              <input type="file" multiple accept="application/pdf" {...register("documents", { required: "Upload at least one document" })} data-testid="input-upload-documents" />
              {errors.documents && <p className="text-xs text-red-600">{errors.documents.message}</p>}
            </>
          )}
          {step === 3 && (
            <>
              <div className="rounded-lg bg-[#f0f5fa] p-4 text-sm space-y-1" data-testid="section-order-summary">
                <div className="flex justify-between"><span>Service fee</span><span>₹{fee.toLocaleString("en-IN")}</span></div>
                <div className="flex justify-between"><span>GST (18%)</span><span>₹{gst.toLocaleString("en-IN")}</span></div>
                <div className="flex justify-between font-semibold"><span>Total</span><span data-testid="text-apply-total">₹{(fee + gst).toLocaleString("en-IN")}</span></div>
              </div>
              <div className="flex gap-4 text-sm">
                <label><input type="radio" value="card" {...register("paymentMethod")} /> Card</label>
                <label><input type="radio" value="upi" {...register("paymentMethod")} /> UPI</label>
                <label><input type="radio" value="netbanking" {...register("paymentMethod")} /> Net Banking</label>
              </div>
              {watch("paymentMethod") === "card" && (
                <div className="grid grid-cols-3 gap-3">
                  <Input className="col-span-3" placeholder="Card Number" {...register("cardNumber", { required: "Card Number is required" })} data-testid="input-card-number" />
                  <Input placeholder="MM/YY" {...register("expiry", { required: true })} data-testid="input-card-expiry" />
                  <Input placeholder="CVV" type="password" {...register("cvv", { required: true, maxLength: 4 })} data-testid="input-card-cvv" />
                </div>
              )}
            </>
          )}
          <div className="flex justify-between pt-2">
            {step > 1 ? <Button type="button" variant="outline" onClick={() => setStep(step - 1)} data-testid="button-back">Back</Button> : <span />}
            {step < 3 ? (
              <Button type="button" onClick={next} data-testid="button-next">Continue</Button>
            ) : (
              <Button type="submit" disabled={isSubmitting} data-testid="button-pay">Pay & Submit</Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
