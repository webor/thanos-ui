import { useMemo, useState } from "react"
import { portfolios } from "@/data/portfolios"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"

export function PortfoliosPage() {
    const [q, setQ] = useState("")

    const filtered = useMemo(() => {
        const s = q.trim().toLowerCase()
        if (!s) return portfolios
        return portfolios.filter((p) =>
            [p.name, p.userId, p.triggerEnum].some((v) => v.toLowerCase().includes(s))
        )
    }, [q])

    return (
        <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold">Portfolios</h1>
                    <p className="text-sm text-muted-foreground">Listing of all portfolios.</p>
                </div>
                <Button>Create Portfolio</Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Portfolio Listing</CardTitle>
                    <CardDescription>Search by name, userId, or trigger type</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search portfolios..." />

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>User</TableHead>
                                <TableHead>Cooldown</TableHead>
                                <TableHead>Threshold</TableHead>
                                <TableHead>Free Cash</TableHead>
                                <TableHead>Drift</TableHead>
                                <TableHead>Trigger</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filtered.map((p) => (
                                <TableRow key={p.portfolioId}>
                                    <TableCell>{p.portfolioId}</TableCell>
                                    <TableCell className="font-medium">{p.name}</TableCell>
                                    <TableCell>{p.userId}</TableCell>
                                    <TableCell>{p.cooldownDays}d</TableCell>
                                    <TableCell>{p.driftThreshold}%</TableCell>
                                    <TableCell>${p.freeCash.toFixed(2)}</TableCell>
                                    <TableCell>{p.driftPct.toFixed(1)}%</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{p.triggerEnum}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button size="sm" variant="secondary">Open</Button>
                                    </TableCell>
                                </TableRow>
                            ))}

                            {filtered.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={9} className="py-8 text-center text-muted-foreground">
                                        No portfolios found
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}