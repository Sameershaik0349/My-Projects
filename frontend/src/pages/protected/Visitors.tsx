import { useState, useEffect } from "react";
import {
    Plus, Loader2, UserCheck, Search, FileText, UserSquare, X,
    LogIn, LogOut, Clock, CheckCircle
} from "lucide-react";
import { visitorService } from "../../services/visitor.service";
import { employeeService } from "../../services/employee.service";
import type { Visitor, Employee } from "../../types";

const STATUS_STYLES: Record<string, string> = {
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    CheckedIn: "bg-emerald-50 text-emerald-700 border-emerald-200",
    CheckedOut: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function Visitors() {
    const [visitors, setVisitors] = useState<Visitor[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newVisitor, setNewVisitor] = useState({ name: "", purpose: "", hostEmployeeId: "" });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const flash = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(null), 3000); };

    const fetchData = async () => {
        try {
            setLoading(true);
            const [vData, eData] = await Promise.all([visitorService.getAll(), employeeService.getAll()]);
            setVisitors(vData);
            setEmployees(eData);
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to load visitors");
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);

    const handleAddSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await visitorService.create(newVisitor as any);
            setIsAddModalOpen(false);
            setNewVisitor({ name: "", purpose: "", hostEmployeeId: "" });
            flash("Visitor registered successfully!");
            fetchData();
        } catch (err: any) {
            alert(err.response?.data?.message || "Failed to add visitor");
        } finally { setIsSubmitting(false); }
    };

    const handleStatusChange = async (id: string, status: "CheckedIn" | "CheckedOut") => {
        setUpdatingId(id);
        try {
            await visitorService.updateStatus(id, status);
            flash(status === "CheckedIn" ? "Visitor checked in!" : "Visitor checked out.");
            fetchData();
        } catch (err: any) {
            alert(err.response?.data?.message || "Failed to update status");
        } finally { setUpdatingId(null); }
    };

    const filtered = visitors.filter(v =>
        v.name.toLowerCase().includes(search.toLowerCase()) ||
        v.purpose.toLowerCase().includes(search.toLowerCase())
    );

    const getHostName = (host: Visitor["hostEmployeeId"]) =>
        typeof host === "string" ? "..." : `${host.firstName} ${host.lastName}`;

    return (
        <div className="space-y-6 animate-in fade-in duration-500">

            {successMsg && (
                <div className="flex items-center gap-2 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-sm font-medium">
                    <CheckCircle className="h-4 w-4" /> {successMsg}
                </div>
            )}

            {/* Header */}
            <div className="sm:flex sm:items-center sm:justify-between bg-white p-6 rounded-2xl shadow-sm border border-slate-200/60">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center">
                        <UserCheck className="h-6 w-6 mr-3 text-purple-600" /> Visitors Log
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-500">{filtered.length} visitor{filtered.length !== 1 ? "s" : ""} shown</p>
                </div>
                <div className="mt-4 sm:ml-16 sm:mt-0 flex items-center space-x-3">
                    <div className="relative hidden md:block">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search visitors..."
                            className="pl-10 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-1 focus:ring-purple-500 focus:border-purple-500 bg-slate-50 transition-colors"
                        />
                    </div>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 transition-all"
                    >
                        <Plus className="-ml-1 mr-2 h-4 w-4" /> Check In Visitor
                    </button>
                </div>
            </div>

            {error && <div className="rounded-xl bg-red-50 p-4 border border-red-100 text-sm text-red-800">{error}</div>}

            {/* Table */}
            <div className="bg-white shadow-sm border border-slate-200/60 rounded-2xl overflow-hidden">
                {loading ? (
                    <div className="flex h-64 items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50/80">
                                <tr>
                                    {["Visitor", "Purpose", "Host Employee", "Status", "Actions"].map(h => (
                                        <th key={h} className="py-3.5 px-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider first:pl-6 last:pr-6">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-16 text-center">
                                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 border border-slate-100 mb-4">
                                                <UserCheck className="h-8 w-8 text-slate-400" />
                                            </div>
                                            <h3 className="text-sm font-semibold text-slate-900">No visitors yet</h3>
                                            <p className="mt-1 text-sm text-slate-500">Log your first visitor to get started.</p>
                                            <button onClick={() => setIsAddModalOpen(true)} className="mt-4 inline-flex items-center text-sm font-medium text-purple-600 hover:text-purple-500">
                                                <Plus className="mr-1 h-4 w-4" /> Check someone in
                                            </button>
                                        </td>
                                    </tr>
                                ) : filtered.map(visitor => (
                                    <tr key={visitor._id} className="hover:bg-slate-50 transition-colors group">
                                        <td className="whitespace-nowrap py-4 pl-6 pr-3 text-sm">
                                            <div className="flex items-center gap-3">
                                                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-purple-100 to-fuchsia-100 flex items-center justify-center text-purple-700 font-bold border border-purple-200">
                                                    {visitor.name[0]}
                                                </div>
                                                <span className="font-semibold text-slate-900 group-hover:text-purple-600 transition-colors">{visitor.name}</span>
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-slate-600">{visitor.purpose}</td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm">
                                            <div className="flex items-center text-slate-600">
                                                <UserSquare className="h-4 w-4 mr-1.5 text-slate-400" />
                                                {getHostName(visitor.hostEmployeeId)}
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm">
                                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold border ${STATUS_STYLES[visitor.status] || STATUS_STYLES.Pending}`}>
                                                {visitor.status === "CheckedIn" ? "Checked In" : visitor.status === "CheckedOut" ? "Checked Out" : visitor.status}
                                            </span>
                                        </td>
                                        <td className="whitespace-nowrap py-4 pl-3 pr-6 text-sm">
                                            <div className="flex items-center gap-2">
                                                {visitor.status === "Pending" && (
                                                    <button
                                                        onClick={() => handleStatusChange(visitor._id, "CheckedIn")}
                                                        disabled={updatingId === visitor._id}
                                                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 disabled:opacity-50 transition-colors"
                                                    >
                                                        {updatingId === visitor._id ? <Loader2 className="h-3 w-3 animate-spin" /> : <LogIn className="h-3 w-3" />}
                                                        Check In
                                                    </button>
                                                )}
                                                {visitor.status === "CheckedIn" && (
                                                    <button
                                                        onClick={() => handleStatusChange(visitor._id, "CheckedOut")}
                                                        disabled={updatingId === visitor._id}
                                                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 disabled:opacity-50 transition-colors"
                                                    >
                                                        {updatingId === visitor._id ? <Loader2 className="h-3 w-3 animate-spin" /> : <LogOut className="h-3 w-3" />}
                                                        Check Out
                                                    </button>
                                                )}
                                                {visitor.status === "CheckedOut" && (
                                                    <div className="flex items-center gap-1 text-xs text-slate-400">
                                                        <Clock className="h-3 w-3" /> Completed
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add Visitor Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsAddModalOpen(false)} />
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md border border-slate-100 animate-in zoom-in-95 duration-200">
                        <div className="bg-slate-50/80 px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">Check In Visitor</h3>
                                <p className="text-sm text-slate-500 mt-0.5">Record a new visitor arriving at the office.</p>
                            </div>
                            <button onClick={() => setIsAddModalOpen(false)} className="p-2 rounded-lg hover:bg-slate-200 transition-colors">
                                <X className="h-4 w-4 text-slate-500" />
                            </button>
                        </div>
                        <form onSubmit={handleAddSubmit} className="p-6 space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Visitor Full Name</label>
                                <div className="relative">
                                    <UserSquare className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <input required value={newVisitor.name} onChange={e => setNewVisitor({ ...newVisitor, name: e.target.value })}
                                        placeholder="John Doe" className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-colors" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Purpose of Visit</label>
                                <div className="relative">
                                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <input required value={newVisitor.purpose} onChange={e => setNewVisitor({ ...newVisitor, purpose: e.target.value })}
                                        placeholder="Client Meeting" className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-colors" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Host Employee</label>
                                <select required value={newVisitor.hostEmployeeId} onChange={e => setNewVisitor({ ...newVisitor, hostEmployeeId: e.target.value })}
                                    className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-colors bg-white">
                                    <option value="" disabled>Select a host...</option>
                                    {employees.map(emp => (
                                        <option key={emp._id} value={emp._id}>{emp.firstName} {emp.lastName} ({emp.department})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">Cancel</button>
                                <button type="submit" disabled={isSubmitting} className="px-5 py-2 text-sm font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 disabled:opacity-60 transition-colors min-w-[130px] flex items-center justify-center gap-2">
                                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Register Visitor"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
