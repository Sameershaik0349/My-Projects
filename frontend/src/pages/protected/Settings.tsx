import { useState, useEffect } from "react";
import {
    Building2, User, Users, Save, Loader2, CheckCircle,
    AlertCircle, Mail, Globe, Shield, Trash2, Plus, ChevronDown, Key
} from "lucide-react";
import { organizationService } from "../../services/organization.service";
import { userService } from "../../services/user.service";
import { useAuth } from "../../context/AuthContext";
import type { User as IUser } from "../../types";

type Tab = "org" | "account" | "team";

const ROLE_COLORS: Record<string, string> = {
    Admin: "bg-violet-100 text-violet-700 border-violet-200",
    Manager: "bg-blue-100 text-blue-700 border-blue-200",
    Staff: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function Settings() {
    const { user, organization } = useAuth();
    const [activeTab, setActiveTab] = useState<Tab>("org");

    // Org Info
    const [orgName, setOrgName] = useState(organization?.name || "");
    const [orgEmail, setOrgEmail] = useState((organization as any)?.adminEmail || "");
    const [orgSaving, setOrgSaving] = useState(false);
    const [orgMsg, setOrgMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

    // Account
    const [profileName, setProfileName] = useState(user?.name || "");
    const [currentPw, setCurrentPw] = useState("");
    const [newPw, setNewPw] = useState("");
    const [accountSaving, setAccountSaving] = useState(false);
    const [accountMsg, setAccountMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

    // Team
    const [members, setMembers] = useState<IUser[]>([]);
    const [teamLoading, setTeamLoading] = useState(false);
    const [showInvite, setShowInvite] = useState(false);
    const [invite, setInvite] = useState({ name: "", email: "", role: "Staff" });
    const [inviting, setInviting] = useState(false);
    const [inviteMsg, setInviteMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

    useEffect(() => {
        if (activeTab === "team") fetchTeam();
    }, [activeTab]);

    const fetchTeam = async () => {
        setTeamLoading(true);
        try {
            const data = await userService.getTeamMembers();
            setMembers(data);
        } catch { } finally { setTeamLoading(false); }
    };

    const handleOrgSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setOrgSaving(true); setOrgMsg(null);
        try {
            await organizationService.update({ name: orgName, adminEmail: orgEmail });
            setOrgMsg({ type: "success", text: "Organization updated successfully!" });
        } catch (err: any) {
            setOrgMsg({ type: "error", text: err.response?.data?.message || "Failed to update organization" });
        } finally { setOrgSaving(false); }
    };

    const handleAccountSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setAccountSaving(true); setAccountMsg(null);
        try {
            await userService.updateProfile({ name: profileName, currentPassword: currentPw || undefined, newPassword: newPw || undefined });
            setAccountMsg({ type: "success", text: "Profile updated successfully!" });
            setCurrentPw(""); setNewPw("");
        } catch (err: any) {
            setAccountMsg({ type: "error", text: err.response?.data?.message || "Failed to update profile" });
        } finally { setAccountSaving(false); }
    };

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        setInviting(true); setInviteMsg(null);
        try {
            await userService.invite(invite);
            setInviteMsg({ type: "success", text: `${invite.name} has been invited! Temp password: TempPass@123` });
            setInvite({ name: "", email: "", role: "Staff" });
            setShowInvite(false);
            fetchTeam();
        } catch (err: any) {
            setInviteMsg({ type: "error", text: err.response?.data?.message || "Failed to invite member" });
        } finally { setInviting(false); }
    };

    const handleRemoveMember = async (id: string, name: string) => {
        if (!confirm(`Remove ${name} from the organization?`)) return;
        try {
            await userService.remove(id);
            fetchTeam();
        } catch (err: any) {
            alert(err.response?.data?.message || "Failed to remove member");
        }
    };

    const handleRoleChange = async (id: string, role: string) => {
        try {
            await userService.updateRole(id, role);
            fetchTeam();
        } catch (err: any) {
            alert(err.response?.data?.message || "Failed to update role");
        }
    };

    const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
        { id: "org", label: "Organization", icon: Building2 },
        { id: "account", label: "My Account", icon: User },
        { id: "team", label: "Team Members", icon: Users },
    ];

    return (
        <div className="space-y-6 animate-in fade-in duration-500 pb-12">
            {/* Header */}
            <div className="bg-white rounded-2xl border border-slate-200/60 p-6 shadow-sm">
                <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
                <p className="mt-1 text-sm text-slate-500">Manage your organization, account, and team preferences.</p>
            </div>

            <div className="flex gap-6 flex-col lg:flex-row">
                {/* Sidebar Tabs */}
                <div className="lg:w-56 flex-shrink-0">
                    <nav className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-2 space-y-1">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${activeTab === tab.id
                                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                                    : "text-slate-600 hover:bg-slate-50 hover:text-indigo-600"
                                    }`}
                            >
                                <tab.icon className="h-4 w-4 flex-shrink-0" />
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Content */}
                <div className="flex-1">

                    {/* ── Organization Tab ── */}
                    {activeTab === "org" && (
                        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
                            <div className="flex items-center gap-3 mb-6 pb-5 border-b border-slate-100">
                                <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                                    <Building2 className="h-5 w-5 text-indigo-600" />
                                </div>
                                <div>
                                    <h2 className="font-semibold text-slate-900">Organization Info</h2>
                                    <p className="text-xs text-slate-500">Update your company details</p>
                                </div>
                            </div>

                            {orgMsg && (
                                <div className={`flex items-center gap-2 p-3 rounded-xl mb-5 text-sm font-medium border ${orgMsg.type === "success" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-700 border-red-200"}`}>
                                    {orgMsg.type === "success" ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                                    {orgMsg.text}
                                </div>
                            )}

                            <form onSubmit={handleOrgSave} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Organization Name</label>
                                    <div className="relative">
                                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <input
                                            required
                                            value={orgName}
                                            onChange={e => setOrgName(e.target.value)}
                                            className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
                                            placeholder="Acme Corp"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Admin Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <input
                                            type="email"
                                            value={orgEmail}
                                            onChange={e => setOrgEmail(e.target.value)}
                                            className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
                                            placeholder="admin@company.com"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Subdomain</label>
                                    <div className="relative">
                                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <input
                                            readOnly
                                            value={(organization as any)?.subdomain || ""}
                                            className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-500 bg-slate-50 cursor-not-allowed"
                                        />
                                    </div>
                                    <p className="text-xs text-slate-400 mt-1.5">Subdomain cannot be changed after registration.</p>
                                </div>

                                <div className="pt-2">
                                    <button
                                        type="submit"
                                        disabled={orgSaving}
                                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors"
                                    >
                                        {orgSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* ── Account Tab ── */}
                    {activeTab === "account" && (
                        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6">
                            <div className="flex items-center gap-3 mb-6 pb-5 border-b border-slate-100">
                                <div className="h-10 w-10 rounded-xl bg-violet-50 flex items-center justify-center">
                                    <User className="h-5 w-5 text-violet-600" />
                                </div>
                                <div>
                                    <h2 className="font-semibold text-slate-900">My Account</h2>
                                    <p className="text-xs text-slate-500">Update your name and password</p>
                                </div>
                            </div>

                            {accountMsg && (
                                <div className={`flex items-center gap-2 p-3 rounded-xl mb-5 text-sm font-medium border ${accountMsg.type === "success" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-700 border-red-200"}`}>
                                    {accountMsg.type === "success" ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                                    {accountMsg.text}
                                </div>
                            )}

                            <form onSubmit={handleAccountSave} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Display Name</label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                        <input
                                            value={profileName}
                                            onChange={e => setProfileName(e.target.value)}
                                            className="w-full pl-9 pr-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-colors"
                                        />
                                    </div>
                                </div>

                                <div className="pt-2 border-t border-slate-100">
                                    <p className="text-sm font-medium text-slate-700 mb-4 flex items-center gap-2">
                                        <Key className="h-4 w-4 text-slate-400" /> Change Password
                                    </p>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-xs font-medium text-slate-600 mb-1.5">Current Password</label>
                                            <input
                                                type="password"
                                                value={currentPw}
                                                onChange={e => setCurrentPw(e.target.value)}
                                                placeholder="Leave blank to keep unchanged"
                                                className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-colors"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-slate-600 mb-1.5">New Password</label>
                                            <input
                                                type="password"
                                                value={newPw}
                                                onChange={e => setNewPw(e.target.value)}
                                                placeholder="Min 8 characters"
                                                className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-colors"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <button
                                        type="submit"
                                        disabled={accountSaving}
                                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-violet-600 text-white text-sm font-semibold rounded-lg hover:bg-violet-700 disabled:opacity-60 transition-colors"
                                    >
                                        {accountSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                        Save Profile
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* ── Team Tab ── */}
                    {activeTab === "team" && (
                        <div className="space-y-4">
                            {/* Invite banner */}
                            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-4 flex items-center justify-between">
                                <div>
                                    <h2 className="font-semibold text-slate-900">Team Members</h2>
                                    <p className="text-xs text-slate-500">{members.length} member{members.length !== 1 ? "s" : ""} in your organization</p>
                                </div>
                                {user?.role === "Admin" && (
                                    <button
                                        onClick={() => setShowInvite(v => !v)}
                                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
                                    >
                                        <Plus className="h-4 w-4" /> Invite Member
                                    </button>
                                )}
                            </div>

                            {/* Invite form */}
                            {showInvite && (
                                <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5">
                                    {inviteMsg && (
                                        <div className={`flex items-center gap-2 p-3 rounded-xl mb-4 text-sm font-medium border ${inviteMsg.type === "success" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-700 border-red-200"}`}>
                                            {inviteMsg.type === "success" ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                                            {inviteMsg.text}
                                        </div>
                                    )}
                                    <form onSubmit={handleInvite} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <input
                                            required
                                            placeholder="Full name"
                                            value={invite.name}
                                            onChange={e => setInvite({ ...invite, name: e.target.value })}
                                            className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        />
                                        <input
                                            required
                                            type="email"
                                            placeholder="Email address"
                                            value={invite.email}
                                            onChange={e => setInvite({ ...invite, email: e.target.value })}
                                            className="px-3 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        />
                                        <div className="flex gap-2">
                                            <select
                                                value={invite.role}
                                                onChange={e => setInvite({ ...invite, role: e.target.value })}
                                                className="flex-1 px-3 py-2.5 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                            >
                                                <option>Staff</option>
                                                <option>Manager</option>
                                                <option>Admin</option>
                                            </select>
                                            <button
                                                type="submit"
                                                disabled={inviting}
                                                className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-60 transition-colors"
                                            >
                                                {inviting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send"}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}

                            {/* Members list */}
                            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                                {teamLoading ? (
                                    <div className="flex items-center justify-center h-40">
                                        <Loader2 className="h-7 w-7 animate-spin text-indigo-500" />
                                    </div>
                                ) : (
                                    <ul className="divide-y divide-slate-100">
                                        {members.map(m => {
                                            const isMe = m._id === user?._id || m._id === (user as any)?.id;
                                            return (
                                            <li key={m._id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors group">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center text-indigo-700 font-bold text-sm border border-indigo-100">
                                                        {m.name[0].toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-slate-900">{m.name} {isMe && <span className="text-xs text-slate-400">(You)</span>}</p>
                                                        <p className="text-xs text-slate-500">{m.email}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    {user?.role === "Admin" && !isMe ? (
                                                        <div className="relative">
                                                            <select
                                                                value={m.role}
                                                                onChange={e => handleRoleChange(m._id, e.target.value)}
                                                                className={`appearance-none pl-2.5 pr-7 py-1 text-xs font-semibold rounded-full border cursor-pointer ${ROLE_COLORS[m.role] || ROLE_COLORS.Staff}`}
                                                            >
                                                                <option>Staff</option>
                                                                <option>Manager</option>
                                                                <option>Admin</option>
                                                            </select>
                                                            <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 pointer-events-none" />
                                                        </div>
                                                    ) : (
                                                        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${ROLE_COLORS[m.role] || ROLE_COLORS.Staff}`}>
                                                            {m.role}
                                                        </span>
                                                    )}
                                                    {user?.role === "Admin" && m._id !== user?._id && m._id !== user?.id && (
                                                        <button
                                                            onClick={() => handleRemoveMember(m._id, m.name)}
                                                            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    )}\n                                                    {(m._id === user?._id || m._id === (user as any)?.id) && (
                                                        <Shield className="h-4 w-4 text-slate-300" />
                                                    )}
                                                </div>
                                            </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
