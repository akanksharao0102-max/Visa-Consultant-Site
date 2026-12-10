import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Profile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
}

interface Application {
  id: string;
  service: string;
  country: string;
  status: "Submitted" | "In Review" | "Approved" | "Rejected";
  submittedAt: string;
  fee: number;
}

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [applications, setApplications] = useState<Application[]>([]);
  const [search, setSearch] = useState("");
  const user = JSON.parse(localStorage.getItem("swec_user") || "null");
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Profile>();

  useEffect(() => {
    if (!user) {
      setLocation("/login");
      return;
    }
    fetch(`/api/profile/${user.id}`).then((r) => r.json()).then((p) => reset(p));
    fetch(`/api/applications?userId=${user.id}`).then((r) => r.json()).then(setApplications);
  }, []);

  const saveProfile = async (data: Profile) => {
    await apiRequest("PUT", `/api/profile/${user.id}`, data);
    toast({ title: "Profile updated", description: "Your details were saved successfully." });
  };

  const cancelApplication = async (id: string) => {
    await apiRequest("DELETE", `/api/applications/${id}`);
    setApplications((list) => list.filter((a) => a.id !== id));
    toast({ title: "Application cancelled" });
  };

  const logout = () => {
    localStorage.removeItem("swec_user");
    toast({ title: "Signed out" });
    setLocation("/login");
  };

  const filtered = applications.filter((a) =>
    `${a.service} ${a.country} ${a.status}`.toLowerCase().includes(search.toLowerCase())
  );
  const totalFees = filtered.reduce((sum, a) => sum + a.fee, 0);

  return (
    <div className="min-h-screen bg-[#f0f5fa]" data-testid="page-dashboard">
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-[#032b66]" data-testid="text-dashboard-title">My Account</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm" data-testid="text-welcome-user">Welcome, {user?.username}</span>
          <Button variant="outline" onClick={logout} data-testid="button-logout">Logout</Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 grid lg:grid-cols-3 gap-8">
        <section className="lg:col-span-1 bg-white rounded-2xl p-6 border border-gray-100" data-testid="section-profile">
          <h2 className="text-lg font-semibold mb-4">Profile Details</h2>
          <form onSubmit={handleSubmit(saveProfile)} className="space-y-3" data-testid="form-profile">
            <Input placeholder="First Name" {...register("firstName", { required: "First Name is required" })} data-testid="input-profile-first-name" />
            {errors.firstName && <p className="text-xs text-red-600">{errors.firstName.message}</p>}
            <Input placeholder="Last Name" {...register("lastName", { required: "Last Name is required" })} data-testid="input-profile-last-name" />
            <Input type="email" placeholder="Email Address" {...register("email", { required: true })} data-testid="input-profile-email" />
            <Input placeholder="Phone Number" {...register("phone")} data-testid="input-profile-phone" />
            <Input placeholder="Street Address" {...register("address")} data-testid="input-profile-address" />
            <div className="grid grid-cols-2 gap-3">
              <Input placeholder="City" {...register("city")} data-testid="input-profile-city" />
              <Input placeholder="Country" {...register("country")} data-testid="input-profile-country" />
            </div>
            <Button type="submit" className="w-full" data-testid="button-save-profile">Save Changes</Button>
          </form>
        </section>

        <section className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100" data-testid="section-applications">
          <div className="flex items-center justify-between mb-4 gap-4">
            <h2 className="text-lg font-semibold">My Applications</h2>
            <Input placeholder="Search applications" value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-xs" data-testid="input-search-applications" />
          </div>
          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground" data-testid="text-no-applications">No applications found.</p>
          ) : (
            <table className="w-full text-sm" data-testid="table-applications">
              <thead>
                <tr className="text-left text-muted-foreground border-b">
                  <th className="py-2">Application ID</th>
                  <th>Service</th>
                  <th>Country</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th className="text-right">Fee (INR)</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a.id} className="border-b" data-testid={`row-application-${a.id}`}>
                    <td className="py-2">{a.id}</td>
                    <td>{a.service}</td>
                    <td>{a.country}</td>
                    <td>{a.status}</td>
                    <td>{new Date(a.submittedAt).toLocaleDateString()}</td>
                    <td className="text-right">{a.fee.toLocaleString("en-IN")}</td>
                    <td className="text-right">
                      {a.status === "Submitted" && (
                        <Button size="sm" variant="ghost" onClick={() => cancelApplication(a.id)} data-testid={`button-cancel-${a.id}`}>Cancel</Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={5} className="py-2 font-medium">Total</td>
                  <td className="text-right font-medium" data-testid="text-total-fees">{totalFees.toLocaleString("en-IN")}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          )}
          <Button className="mt-6" onClick={() => setLocation("/apply")} data-testid="button-new-application">Start New Application</Button>
        </section>
      </main>
    </div>
  );
}
