import { Bell, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Header() {
    const { user, organization } = useAuth();

    return (
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200/60 flex items-center justify-between px-6 sticky top-0 z-10 w-full shadow-sm">

            {/* Left side - Search or Page Title context */}
            <div className="flex flex-1 items-center space-x-4">
                <div className="max-w-md w-full relative hidden sm:block">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Search className="h-5 w-5 text-slate-400" />
                    </div>
                    <input
                        type="text"
                        className="block w-full pl-10 pr-3 py-2 border border-slate-200/80 rounded-xl leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:placeholder-slate-300 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all duration-300 shadow-sm"
                        placeholder="Search employees, visitors..."
                    />
                </div>
            </div>

            {/* Right side - Profile & Org info */}
            <div className="flex items-center space-x-6">
                <div className="hidden md:flex flex-col items-end">
                    <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
                        {organization?.name || "System Admin"}
                    </span>
                    <span className="text-sm text-slate-500 font-medium">Workspace</span>
                </div>

                <button className="p-2 bg-slate-50 rounded-full text-slate-400 hover:text-indigo-600 hover:bg-slate-100 hover:shadow-sm relative transition-all duration-200">
                    <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 border-2 border-white"></span>
                    <Bell className="h-5 w-5" />
                </button>

                <div className="flex items-center space-x-3 border-l border-slate-200 pl-6 cursor-pointer hover:opacity-80 transition-opacity">
                    <div className="flex flex-col items-end hidden sm:flex">
                        <span className="text-sm font-semibold text-slate-900 tracking-tight">{user?.name || "Loading..."}</span>
                        <span className="text-xs text-slate-500 font-medium capitalize">{user?.role || ""}</span>
                    </div>
                    {/* Avatar Placeholder */}
                    <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-md ring-2 ring-white">
                        {user?.name ? user.name.charAt(0).toUpperCase() : "?"}
                    </div>
                </div>
            </div>
        </header>
    );
}
