import { useState, useEffect } from "react";
import {
    Plus, Loader2, Users, Search, Mail, Briefcase, Building,
    Pencil, Trash2, X, CheckCircle
} from "lucide-react";
import { employeeService } from "../../services/employee.service";
import type { Employee } from "../../types";

type FormState = { firstName: string; lastName: string; email: string; department: string; position: string };
const EMPTY: FormState = { firstName: "", lastName: "", email: "", department: "", position: "" };

export default function Employees() {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [filtered, setFiltered] = useState<Employee[]>([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [modal, setModal] = useState<"add" | "edit" | null>(null);
    const [form, setForm] = useState<FormState>(EMPTY);
    const [editId, setEditId] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [deleteName, setDeleteName] = useState("");
    const [deleting, setDeleting] = useState(false);

    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            const data = await employeeService.getAll();
            setEmployees(data);
            setFiltered(data);
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to load employees");
        } finally { setLoading(false); }
    };

    useEffect(() => { fetchEmployees(); }, []);

    useEffect(() => {
        const q = search.toLowerCase();
        setFiltered(employees.filter(e =>
            `${e.firstName} ${e.lastName} ${e.email} ${e.department} ${e.position}`.toLowerCase().includes(q)
        ));
    }, [search, employees]);

    const flash = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(null), 3000); };

    const openAdd = () => { setForm(EMPTY); setModal("add"); };
    const openEdit = (emp: Employee) => {
        setForm({ firstName: emp.firstName, lastName: emp.lastName, email: emp.email, department: emp.department, position: emp.position });
        setEditId(emp._id);
        setModal("edit");
    };
    const closeModal = () => { setModal(null); setEditId(null); setForm(EMPTY); };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (modal === "add") {
                await employeeService.create(form);
                flash("Employee added successfully!");
            } else if (modal === "edit" && editId) {
                await employeeService.update(editId, form);
                flash("Employee updated successfully!");
            }
            closeModal();
            fetchEmployees();
        } catch (err: any) {
            alert(err.response?.data?.message || "Operation failed");
        } finally { setSubmitting(false); }
    };

    const handleDelete = async () => {
        if (!deleteId) return;
        setDeleting(true);
        try {
            await employeeService.delete(deleteId);
            flash("Employee removed.");
            setDeleteId(null);
            fetchEmployees();
        } catch (err: any) {
            alert(err.response?.data?.message || "Delete failed");
        } finally { setDeleting(false); }
    };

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
                        <Users className="h-6 w-6 mr-3 text-indigo-600" /> Employees Directory
                    </h1>
                    <p className="mt-1.5 text-sm text-slate-500">
                        {filtered.length} of {employees.length} employees shown
                    </p>
                </div>
                <div className="mt-4 sm:ml-16 sm:mt-0 flex items-center space-x-3">
                    <div className="relative hidden md:block">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="Search employees..."
                            className="pl-10 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50 transition-colors"
                        />
                    </div>
                    <button
                        onClick={openAdd}
                        className="flex items-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all"
                    >
                        <Plus className="-ml-1 mr-2 h-4 w-4" /> Add Employee
                    </button>
                </div>
            </div>

            {error && <div className="rounded-xl bg-red-50 p-4 border border-red-100 text-sm text-red-800">{error}</div>}

            {/* Table */}
            <div className="bg-white shadow-sm border border-slate-200/60 rounded-2xl overflow-hidden">
                {loading ? (
                    <div className="flex h-64 items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50/80">
                                <tr>
                                    {["Employee", "Role & Dept", "Status", "Actions"].map(h => (
                                        <th key={h} className="py-3.5 px-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider first:pl-6 last:pr-6 last:text-right">{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 bg-white">
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="py-16 text-center">
                                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 border border-slate-100 mb-4">
                                                <Users className="h-8 w-8 text-slate-400" />
                                            </div>
                                            <h3 className="text-sm font-semibold text-slate-900">No employees</h3>
                                            <p className="mt-1 text-sm text-slate-500">Add your first employee to get started.</p>
                                            <button onClick={openAdd} className="mt-4 inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-500">
                                                <Plus className="mr-1 h-4 w-4" /> Add employee
                                            </button>
                                        </td>
                                    </tr>
                                ) : filtered.map(emp => (
                                    <tr key={emp._id} className="hover:bg-slate-50 transition-colors group">
                                        <td className="whitespace-nowrap py-4 pl-6 pr-3 text-sm">
                                            <div className="flex items-center">
                                                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-100 to-blue-50 flex items-center justify-center text-indigo-700 font-bold border border-indigo-100 shadow-sm">
                                                    {emp.firstName[0]}{emp.lastName[0]}
                                                </div>
                                                <div className="ml-4">
                                                    <div className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">{emp.firstName} {emp.lastName}</div>
                                                    <div className="text-slate-500 text-xs mt-0.5">{emp.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm">
                                            <div className="font-medium text-slate-900">{emp.position}</div>
                                            <div className="text-slate-500 text-xs mt-0.5">{emp.department}</div>
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-4 text-sm">
                                            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">Active</span>
                                        </td>
                                        <td className="whitespace-nowrap py-4 pl-3 pr-6 text-right text-sm">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => openEdit(emp)}
                                                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                                                    title="Edit"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => { setDeleteId(emp._id); setDeleteName(`${emp.firstName} ${emp.lastName}`); }}
                                                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            {modal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={closeModal} />
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg border border-slate-100 animate-in zoom-in-95 duration-200">
                        <div className="bg-slate-50/80 px-6 py-5 border-b border-slate-100 flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">{modal === "add" ? "Add New Employee" : "Edit Employee"}</h3>
                                <p className="text-sm text-slate-500 mt-0.5">{modal === "add" ? "Onboard a new team member." : "Update employee details."}</p>
                            </div>
                            <button onClick={closeModal} className="p-2 rounded-lg hover:bg-slate-200 transition-colors"><X className="h-4 w-4 text-slate-500" /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                {[["firstName", "First Name", "Jane"], ["lastName", "Last Name", "Doe"]].map(([key, label, ph]) => (
                                    <div key={key}>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
                                        <input required value={(form as any)[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}
                                            placeholder={ph} className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors" />
                                    </div>
                                ))}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <input required type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                                        placeholder="jane@company.com" className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors" />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Department</label>
                                    <div className="relative">
                                        <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <input required value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}
                                            placeholder="Engineering" className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Position</label>
                                    <div className="relative">
                                        <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <input required value={form.position} onChange={e => setForm({ ...form, position: e.target.value })}
                                            placeholder="Senior Dev" className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors" />
                                    </div>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                                <button type="button" onClick={closeModal} className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">Cancel</button>
                                <button type="submit" disabled={submitting} className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors min-w-[100px] flex items-center justify-center gap-2">
                                    {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : (modal === "add" ? "Add Employee" : "Save Changes")}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirm Modal */}
            {deleteId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm border border-slate-100 animate-in zoom-in-95 duration-200 p-6">
                        <div className="flex items-center justify-center h-14 w-14 rounded-2xl bg-red-50 mb-5 mx-auto">
                            <Trash2 className="h-7 w-7 text-red-600" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 text-center mb-2">Remove Employee?</h3>
                        <p className="text-sm text-slate-500 text-center mb-6">
                            Are you sure you want to remove <span className="font-semibold text-slate-800">{deleteName}</span>? This action cannot be undone.
                        </p>
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteId(null)} className="flex-1 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">Cancel</button>
                            <button onClick={handleDelete} disabled={deleting} className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-60 transition-colors flex items-center justify-center gap-2">
                                {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
