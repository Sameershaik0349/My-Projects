import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { employeeService } from "../../services/employee.service";
import { visitorService } from "../../services/visitor.service";
import { activityService } from "../../services/activity.service";
import type { Activity } from "../../types";
import {
    Loader2, Users, UserCheck, Activity as ActivityIcon, TrendingUp,
    Clock, Plus, Building, ArrowUpRight, Shield, Zap, Sparkles, ArrowRight,
    UserPlus, LogIn, LogOut, Edit, Trash2, RefreshCw
} from "lucide-react";
import { Link } from "react-router-dom";

const ACTIVITY_ICONS: Record<string, React.ElementType> = {
    employee_added: UserPlus,
    employee_updated: Edit,
    employee_deleted: Trash2,
    visitor_registered: UserCheck,
    visitor_checked_in: LogIn,
    visitor_checked_out: LogOut,
    member_invited: Users,
    member_removed: Trash2,
    org_updated: Building,
};
const ACTIVITY_COLORS: Record<string, string> = {
    employee_added: "bg-indigo-50 text-indigo-600",
    employee_updated: "bg-blue-50 text-blue-600",
    employee_deleted: "bg-red-50 text-red-600",
    visitor_registered: "bg-purple-50 text-purple-600",
    visitor_checked_in: "bg-emerald-50 text-emerald-600",
    visitor_checked_out: "bg-slate-100 text-slate-600",
    member_invited: "bg-teal-50 text-teal-600",
    member_removed: "bg-rose-50 text-rose-600",
    org_updated: "bg-amber-50 text-amber-600",
};

function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
}

export default function Dashboard() {
    const { user, organization } = useAuth();
    const [employeeCount, setEmployeeCount] = useState<number | null>(null);
    const [visitorCount, setVisitorCount] = useState<number | null>(null);
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);
    const [actLoading, setActLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchDashboardStats = useCallback(async () => {
        try {
            setLoading(true);
            const [employees, visitors] = await Promise.all([
                employeeService.getAll(),
                visitorService.getAll(),
            ]);
            setEmployeeCount(employees.length);
            setVisitorCount(visitors.filter(v => v.status === "CheckedIn").length);
        } catch (err: any) {
            setError(err.response?.data?.message || "Could not load dashboard statistics.");
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchActivity = useCallback(async () => {
        setActLoading(true);
        try {
            const data = await activityService.getRecent(10);
            setActivities(data);
        } catch { } finally { setActLoading(false); }
    }, []);

    useEffect(() => {
        fetchDashboardStats();
        fetchActivity();
    }, [fetchDashboardStats, fetchActivity]);

    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-indigo-500" />
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700 pb-12">
            {/* Hero */}
            <div className="relative overflow-hidden rounded-3xl bg-white p-10 sm:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/80 flex flex-col sm:flex-row sm:items-center sm:justify-between group">
                <div className="relative z-10 max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-sm font-semibold mb-6 border border-indigo-100/50">
                        <Sparkles className="w-4 h-4" /><span>Welcome to your workspace</span>
                    </div>
                    <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-4 bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900">
                        Hello, {user?.name || "Admin"} 👋
                    </h1>
                    <p className="text-lg text-slate-500 leading-relaxed">
                        Here's what's happening at <span className="font-semibold text-slate-900">{organization?.name || "your organization"}</span> today.
                    </p>
                </div>
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-gradient-to-br from-indigo-100/80 via-purple-100/80 to-blue-50/80 rounded-full blur-3xl pointer-events-none opacity-60 group-hover:scale-110 transition-transform duration-1000" />
                <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-gradient-to-tr from-blue-100/80 to-teal-50/80 rounded-full blur-3xl pointer-events-none opacity-40 group-hover:scale-110 transition-transform duration-1000" />
            </div>

            {error && (
                <div className="rounded-2xl bg-red-50/80 p-5 border border-red-100 flex items-center shadow-sm">
                    <Shield className="h-5 w-5 text-red-600 mr-4" />
                    <h3 className="text-sm font-semibold text-red-800">{error}</h3>
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[
                    { label: "Total Employees", value: employeeCount, icon: Users, color: "indigo", badge: "Active", badgeColor: "text-emerald-600 bg-emerald-50 border-emerald-100", BadgeIcon: TrendingUp },
                    { label: "Active Visitors", value: visitorCount, icon: UserCheck, color: "purple", badge: "Checked In", badgeColor: "text-purple-600 bg-purple-50 border-purple-100", BadgeIcon: Clock },
                    { label: "System Status", value: "Optimal", icon: Zap, color: "teal", badge: "100% Uptime", badgeColor: "text-teal-600 bg-teal-50 border-teal-100", BadgeIcon: ActivityIcon },
                ].map(card => (
                    <div key={card.label} className={`relative group bg-white rounded-3xl border border-slate-200/50 p-7 shadow-sm hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)] hover:border-${card.color}-200/80 transition-all duration-500 overflow-hidden`}>
                        <div className="flex flex-col h-full justify-between">
                            <div className="flex items-center gap-4 mb-6">
                                <div className={`flex-shrink-0 bg-gradient-to-br from-${card.color}-50 to-${card.color}-50/50 rounded-2xl p-4 shadow-inner group-hover:scale-110 transition-all duration-500`}>
                                    <card.icon className={`h-7 w-7 text-${card.color}-600`} />
                                </div>
                                <dt className="text-base font-semibold text-slate-600">{card.label}</dt>
                            </div>
                            <dd className="flex items-end justify-between">
                                <div className={`text-5xl font-black text-slate-900 tracking-tight group-hover:text-${card.color}-600 transition-colors duration-300`}>
                                    {card.value !== null ? card.value : "-"}
                                </div>
                                <div className={`flex items-center text-sm font-bold px-3 py-1.5 rounded-full border ${card.badgeColor}`}>
                                    <card.BadgeIcon className="h-4 w-4 mr-1.5" /><span>{card.badge}</span>
                                </div>
                            </dd>
                        </div>
                        <div className={`absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-${card.color}-500 to-${card.color}-400 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-500`} />
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Quick Actions */}
                <div className="lg:col-span-1 space-y-4">
                    <h3 className="text-xl font-bold text-slate-900 px-1">Quick Actions</h3>
                    <div className="grid gap-3">
                        {[
                            { to: "/employees", label: "Add Employee", desc: "Onboard a new team member", icon: Users, color: "indigo" },
                            { to: "/visitors", label: "Log Visitor", desc: "Register a new guest", icon: UserCheck, color: "purple" },
                            { to: "/settings", label: "Organization Info", desc: "View & edit company details", icon: Building, color: "slate" },
                            { to: "/reports", label: "View Reports", desc: "Charts & analytics", icon: TrendingUp, color: "teal" },
                        ].map(item => (
                            <Link key={item.to} to={item.to} className={`group flex items-center p-4 bg-white border border-slate-200/60 rounded-2xl hover:border-${item.color}-300 hover:shadow-md transition-all duration-300`}>
                                <div className={`bg-${item.color}-50 p-3 rounded-xl group-hover:scale-110 transition-transform duration-300 group-hover:bg-${item.color}-100`}>
                                    <item.icon className={`w-5 h-5 text-${item.color}-600`} />
                                </div>
                                <div className="ml-4">
                                    <h4 className={`font-semibold text-slate-900 group-hover:text-${item.color}-600 transition-colors`}>{item.label}</h4>
                                    <p className="text-sm text-slate-500">{item.desc}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Activity Feed */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between px-1">
                        <h3 className="text-xl font-bold text-slate-900">Recent Activity</h3>
                        <button onClick={fetchActivity} className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors">
                            <RefreshCw className={`w-4 h-4 ${actLoading ? "animate-spin" : ""}`} /> Refresh
                        </button>
                    </div>

                    <div className="bg-white shadow-[0_4px_20px_rgb(0,0,0,0.03)] rounded-3xl border border-slate-200/50 overflow-hidden min-h-[320px]">
                        {actLoading ? (
                            <div className="flex h-full min-h-[320px] items-center justify-center">
                                <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
                            </div>
                        ) : activities.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full min-h-[320px] p-10 text-center">
                                <div className="h-16 w-16 mb-5 rounded-2xl bg-indigo-50 flex items-center justify-center border border-indigo-100">
                                    <ActivityIcon className="h-8 w-8 text-indigo-300" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 mb-1">No activity yet</h3>
                                <p className="text-slate-500 text-sm">Activity will appear as you add employees, visitors, and more.</p>
                            </div>
                        ) : (
                            <ul className="divide-y divide-slate-100">
                                {activities.map(act => {
                                    const Icon = ACTIVITY_ICONS[act.type] || ActivityIcon;
                                    const colorClass = ACTIVITY_COLORS[act.type] || "bg-slate-100 text-slate-500";
                                    return (
                                        <li key={act._id} className="flex items-start gap-4 px-6 py-4 hover:bg-slate-50 transition-colors">
                                            <div className={`flex-shrink-0 h-9 w-9 rounded-xl flex items-center justify-center ${colorClass}`}>
                                                <Icon className="h-4 w-4" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-slate-800 leading-snug">{act.description}</p>
                                                <p className="text-xs text-slate-400 mt-0.5">{timeAgo(act.createdAt)}</p>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
