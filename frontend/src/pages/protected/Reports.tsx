import { useState, useEffect } from "react";
import { BarChart2, TrendingUp, Users, UserCheck, Loader2, Activity } from "lucide-react";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, LineChart, Line, Area, AreaChart, Legend
} from "recharts";
import { activityService } from "../../services/activity.service";
import { employeeService } from "../../services/employee.service";
import { visitorService } from "../../services/visitor.service";
import type { ActivityStat } from "../../types";

export default function Reports() {
    const [activityStats, setActivityStats] = useState<ActivityStat[]>([]);
    const [employeeCount, setEmployeeCount] = useState(0);
    const [visitorData, setVisitorData] = useState<{ name: string; checked_in: number; pending: number }[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [stats, employees, visitors] = await Promise.all([
                    activityService.getStats(),
                    employeeService.getAll(),
                    visitorService.getAll(),
                ]);
                setActivityStats(stats);
                setEmployeeCount(employees.length);

                // Build per-day visitor breakdown for last 7 days
                const days: { name: string; checked_in: number; pending: number }[] = [];
                for (let i = 6; i >= 0; i--) {
                    const d = new Date();
                    d.setDate(d.getDate() - i);
                    const label = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
                    const dateStr = d.toISOString().split("T")[0];
                    const dayVisitors = visitors.filter(v => v.createdAt.startsWith(dateStr));
                    days.push({
                        name: label,
                        checked_in: dayVisitors.filter(v => v.status === "CheckedIn").length,
                        pending: dayVisitors.filter(v => v.status === "Pending").length,
                    });
                }
                setVisitorData(days);
            } catch (err) {
                console.error("Reports load error", err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const totalActivity = activityStats.reduce((s, d) => s + d.count, 0);
    const formattedStats = activityStats.map(s => ({
        ...s,
        name: new Date(s.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    }));

    if (loading) {
        return (
            <div className="flex h-[70vh] items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-indigo-500" />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-12">
            {/* Header */}
            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                    <BarChart2 className="h-6 w-6 text-indigo-600" /> Reports & Analytics
                </h1>
                <p className="mt-1 text-sm text-slate-500">Visual insights about your organization's activity over the last 14 days.</p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {[
                    { label: "Total Employees", value: employeeCount, icon: Users, color: "indigo" },
                    { label: "Total Visitors (All Time)", value: visitorData.reduce((s, d) => s + d.checked_in + d.pending, 0), icon: UserCheck, color: "purple" },
                    { label: "Activity Events (14d)", value: totalActivity, icon: Activity, color: "teal" },
                ].map(card => (
                    <div key={card.label} className={`bg-white rounded-2xl border border-slate-200/50 p-6 shadow-sm hover:shadow-md transition-shadow`}>
                        <div className={`inline-flex p-3 rounded-xl mb-3 bg-${card.color}-50`}>
                            <card.icon className={`h-5 w-5 text-${card.color}-600`} />
                        </div>
                        <div className="text-3xl font-black text-slate-900">{card.value}</div>
                        <div className="text-sm text-slate-500 mt-1">{card.label}</div>
                    </div>
                ))}
            </div>

            {/* Activity Area Chart */}
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
                <div className="flex items-center gap-2 mb-6">
                    <TrendingUp className="h-5 w-5 text-indigo-500" />
                    <h2 className="text-lg font-bold text-slate-900">Organization Activity (Last 14 Days)</h2>
                </div>
                <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={formattedStats} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <defs>
                            <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                        <Tooltip
                            contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}
                            labelStyle={{ fontWeight: 600 }}
                        />
                        <Area type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2.5} fill="url(#actGrad)" name="Events" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Visitors Bar Chart */}
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
                <div className="flex items-center gap-2 mb-6">
                    <UserCheck className="h-5 w-5 text-purple-500" />
                    <h2 className="text-lg font-bold text-slate-900">Visitor Traffic (Last 7 Days)</h2>
                </div>
                <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={visitorData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} />
                        <Tooltip
                            contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}
                        />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Bar dataKey="checked_in" name="Checked In" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="pending" name="Pending" fill="#c4b5fd" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
