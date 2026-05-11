import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Building2, ArrowRight, Loader2, Mail, Lock, User, Briefcase, Server } from "lucide-react";
import { authService } from "../../services/auth.service";
import { useAuth } from "../../context/AuthContext";

export default function Register() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Form State
    const [organizationName, setOrganizationName] = useState("");
    const [subdomain, setSubdomain] = useState("");
    const [adminName, setAdminName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // 1. Hit Register Endpoint
            const res = await authService.register(
                organizationName,
                subdomain,
                adminName,
                email,
                password
            );

            // 2. Automatically log them in immediately post-registration
            login(res.data.token, res.data.user, res.data.organization);

            navigate("/dashboard");
        } catch (err: any) {
            setError(
                err.response?.data?.message || err.message || "Failed to create organization."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-slate-50 font-sans selection:bg-indigo-100 selection:text-indigo-900">

            {/* Left Column - Decorative Graphic */}
            <div className="hidden lg:flex w-1/2 bg-slate-900 flex-col justify-between p-12 relative overflow-hidden">
                {/* Decorative Patterns */}
                <div className="absolute inset-0 z-0 opacity-20" style={{ backgroundImage: "radial-gradient(#4f46e5 1px, transparent 1px)", backgroundSize: "32px 32px" }}></div>
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-indigo-600 blur-3xl opacity-20 mix-blend-screen pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 rounded-full bg-blue-500 blur-3xl opacity-20 mix-blend-screen pointer-events-none"></div>

                <div className="relative z-10 flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center shadow-lg">
                        <Building2 className="h-6 w-6 text-white" />
                    </div>
                    <span className="text-xl font-bold text-white tracking-wide">OrgManage SaaS</span>
                </div>

                <div className="relative z-10 max-w-md">
                    <h2 className="text-4xl font-semibold text-white leading-tight mb-6">
                        Everything you need to run your organization effortlessly.
                    </h2>
                    <p className="text-slate-400 text-lg leading-relaxed mb-8">
                        Manage your employees, track visitors, and monitor organizational health all in one beautifully crafted platform. Get started in minutes.
                    </p>
                    {/* Faux user avatars */}
                    <div className="flex items-center space-x-4">
                        <div className="flex -space-x-3">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className={`h-10 w-10 rounded-full border-2 border-slate-900 flex items-center justify-center text-xs font-bold text-white shadow-sm ring-1 ring-slate-800 ${['bg-indigo-500', 'bg-purple-500', 'bg-blue-500', 'bg-teal-500'][i - 1]}`}>
                                    {['SJ', 'MW', 'AS', 'TC'][i - 1]}
                                </div>
                            ))}
                        </div>
                        <p className="text-sm font-medium text-slate-400">Join 10,000+ teams</p>
                    </div>
                </div>

                <div className="relative z-10 text-sm text-slate-500 mt-20">
                    © {new Date().getFullYear()} OrgManage Inc. All rights reserved.
                </div>
            </div>

            {/* Right Column - Form */}
            <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-12 xl:px-32 bg-white lg:bg-slate-50 relative z-10 overflow-y-auto">
                <div className="mx-auto w-full max-w-sm lg:w-[440px]">

                    {/* Mobile Logo Only visible on small screens */}
                    <div className="flex lg:hidden items-center space-x-3 mb-10 border-b border-slate-100 pb-6">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center shadow-md">
                            <Building2 className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-xl font-bold text-slate-900 tracking-wide">OrgManage</span>
                    </div>

                    <div>
                        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Create your workspace</h2>
                        <p className="mt-2 text-sm text-slate-500 font-medium">
                            Already have an account?{" "}
                            <Link to="/login" className="text-indigo-600 hover:text-indigo-500 transition-colors font-semibold">
                                Sign in instead
                            </Link>
                        </p>
                    </div>

                    <div className="mt-8">
                        {error && (
                            <div className="mb-6 rounded-xl bg-red-50 p-4 border border-red-100">
                                <div className="flex">
                                    <div className="flex-shrink-0">
                                        <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                    <div className="ml-3">
                                        <h3 className="text-sm font-medium text-red-800">{error}</h3>
                                    </div>
                                </div>
                            </div>
                        )}

                        <form className="space-y-5" onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 gap-y-5 sm:grid-cols-2 sm:gap-x-4">

                                {/* Organization Name */}
                                <div className="sm:col-span-2 mt-2">
                                    <label htmlFor="organizationName" className="block text-sm font-medium text-slate-700">
                                        Organization Name
                                    </label>
                                    <div className="mt-1.5 relative rounded-lg shadow-sm">
                                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                            <Briefcase className="h-5 w-5 text-slate-400 relative top-px" />
                                        </div>
                                        <input
                                            id="organizationName"
                                            name="organizationName"
                                            type="text"
                                            value={organizationName}
                                            onChange={(e) => setOrganizationName(e.target.value)}
                                            required
                                            className="block w-full pl-11 pr-3 py-2.5 text-slate-900 border border-slate-200 rounded-lg placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all duration-200 bg-white shadow-sm"
                                            placeholder="Acme Corp Ltd."
                                        />
                                    </div>
                                </div>

                                {/* Subdomain identifier */}
                                <div className="sm:col-span-2">
                                    <label htmlFor="subdomain" className="block text-sm font-medium text-slate-700">
                                        Workspace URL <span className="text-slate-400 font-normal ml-1">(Used for routing)</span>
                                    </label>
                                    <div className="mt-1.5 relative rounded-lg shadow-sm">
                                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                            <Server className="h-5 w-5 text-slate-400 relative top-px" />
                                        </div>
                                        <input
                                            id="subdomain"
                                            name="subdomain"
                                            type="text"
                                            value={subdomain}
                                            onChange={(e) => setSubdomain(e.target.value)}
                                            required
                                            className="block w-full pl-11 pr-3 py-2.5 text-slate-900 border border-slate-200 rounded-lg placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all duration-200 bg-white shadow-sm"
                                            placeholder="acmecorp"
                                        />
                                    </div>
                                </div>

                                {/* Admin Name */}
                                <div className="sm:col-span-2">
                                    <label htmlFor="adminName" className="block text-sm font-medium text-slate-700">
                                        Your Full Name
                                    </label>
                                    <div className="mt-1.5 relative rounded-lg shadow-sm">
                                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                            <User className="h-5 w-5 text-slate-400 relative top-px" />
                                        </div>
                                        <input
                                            id="adminName"
                                            name="adminName"
                                            type="text"
                                            value={adminName}
                                            onChange={(e) => setAdminName(e.target.value)}
                                            required
                                            className="block w-full pl-11 pr-3 py-2.5 text-slate-900 border border-slate-200 rounded-lg placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all duration-200 bg-white shadow-sm"
                                            placeholder="Sarah Connor"
                                        />
                                    </div>
                                </div>

                                {/* Email */}
                                <div className="sm:col-span-1">
                                    <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                                        Work Email
                                    </label>
                                    <div className="mt-1.5 relative rounded-lg shadow-sm">
                                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                            <Mail className="h-5 w-5 text-slate-400 relative top-px" />
                                        </div>
                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            autoComplete="email"
                                            required
                                            className="block w-full pl-11 pr-3 py-2.5 text-slate-900 border border-slate-200 rounded-lg placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all duration-200 bg-white shadow-sm"
                                            placeholder="sarah@acme.com"
                                        />
                                    </div>
                                </div>

                                {/* Password */}
                                <div className="sm:col-span-1">
                                    <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                                        Password
                                    </label>
                                    <div className="mt-1.5 relative rounded-lg shadow-sm">
                                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                                            <Lock className="h-5 w-5 text-slate-400 relative top-px" />
                                        </div>
                                        <input
                                            id="password"
                                            name="password"
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                            className="block w-full pl-11 pr-3 py-2.5 text-slate-900 border border-slate-200 rounded-lg placeholder-slate-400 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all duration-200 bg-white shadow-sm"
                                            placeholder="••••••••"
                                        />
                                    </div>
                                </div>

                                <p className="sm:col-span-2 text-xs text-slate-500">By creating a workspace, you agree to our Terms of Service and Privacy Policy.</p>
                            </div>

                            <div className="pt-3">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="group w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg shadow-md text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-200"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />
                                            Creating Workspace...
                                        </>
                                    ) : (
                                        <>
                                            Create Workspace
                                            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
