import { NavLink, Outlet, useParams } from "react-router-dom"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { LayoutDashboard, Briefcase } from "lucide-react"

export function AppShell() {
    const { rmId } = useParams<{ rmId: string }>()
    const linkClass = ({ isActive }: { isActive: boolean }) =>
        cn(
            "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
            isActive ? "bg-muted font-medium" : "text-muted-foreground hover:bg-muted"
        )

    return (
        <div className="min-h-screen bg-background text-foreground">
            <div className="mx-auto grid max-w-7xl grid-cols-12 gap-4 p-4">
                <aside className="col-span-12 md:col-span-3 lg:col-span-2">
                    <div className="rounded-xl border bg-card p-3">
                        <div className="px-2 py-2 text-sm font-semibold">Thanos</div>

                        <nav className="mt-2 space-y-1">
                            <NavLink to={`/rm/${rmId}/dashboard`} className={linkClass}>
                                <LayoutDashboard className="h-4 w-4" /> Dashboard
                            </NavLink>
                            <NavLink to={`/rm/${rmId}/portfolios`} className={linkClass}>
                                <Briefcase className="h-4 w-4" /> Portfolios
                            </NavLink>
                        </nav>

                        <div className="mt-4 border-t pt-3">
                            <Button variant="default" className="bg-primary text-primary-foreground w-full">Create Portfolio</Button>
                        </div>
                    </div>
                </aside>

                <main className="col-span-12 md:col-span-9 lg:col-span-10">
                    <div className="rounded-xl border bg-card p-4">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    )
}