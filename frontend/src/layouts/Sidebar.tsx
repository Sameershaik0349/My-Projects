import {
    LayoutDashboard, Users, BadgeCheck, Settings, LogOut, Building2, BarChart2
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { cn } from "../lib/utils";

const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Employees", href: "/employees", icon: Users },
    { name: "Visitors", href: "/visitors", icon: BadgeCheck },
    { name: "Reports", href: "/reports", icon: BarChart2 },
    { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
    const { logout, organization } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => { logout(); navigate("/login"); };

    return (
        <div className="flex flex-col w-64 bg-slate-50 border-r border-slate-200/60 h-screen sticky top-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-20">
            {/* Logo */}
            <div className="h-16 flex items-center px-6 border-b border-slate-200/60 bg-white shadow-sm">
                <Building2 className="h-8 w-8 text-indigo-600 mr-3 flex-shrink-0" />
                <div className="min-w-0">
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600 block truncate">
                        OrgManage
                    </span>
                    {organization?.name && (
                        <span className="text-xs text-slate-400 truncate block">{organization.name}</span>
                    )}
                </div>
            </div>

            {/* Nav Links */}
            <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                {navigation.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.href}
                        className={({ isActive }) =>
                            cn(
                                "flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-300",
                                isActive
                                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                                    : "text-slate-600 hover:bg-white hover:text-indigo-600 hover:shadow-sm"
                            )
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <item.icon
                                    className={cn("mr-3 flex-shrink-0 h-5 w-5", isActive ? "text-white" : "text-slate-400")}
                                    aria-hidden="true"
                                />
                                {item.name}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-slate-200/60 bg-white">
                <button
                    onClick={handleLogout}
                    className="group flex w-full items-center px-3 py-2.5 text-sm font-medium text-slate-600 rounded-xl hover:bg-red-50 hover:text-red-700 transition-all duration-300"
                >
                    <LogOut className="mr-3 flex-shrink-0 h-5 w-5 text-slate-400 group-hover:text-red-500 transition-colors" aria-hidden="true" />
                    Logout
                </button>
            </div>
        </div>
    );
}
