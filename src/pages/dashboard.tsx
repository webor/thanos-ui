import { useNavigate, useParams } from "react-router-dom"
import { useRmPortfolios } from "@/hooks/useRmPortfolios"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

function fmtMoney(n: number) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n)
}

export function DashboardPage() {
    const { rmId } = useParams<{ rmId: string }>()
    const navigate = useNavigate()

    // assume portfolios is already fetched
    const { data, isLoading, isError, error } = useRmPortfolios(rmId)

    if (isLoading) return <div className="p-4 text-sm text-muted-foreground">Loading portfolios…</div>
    if (isError) return <div className="p-4 text-sm text-destructive">{String(error)}</div>

    const portfolios = data ?? []

    return (
        <div className="space-y-5">
            <div>
                <h1 className="text-xl font-semibold">Dashboard</h1>
                <p className="text-sm text-muted-foreground">
                    Portfolios for RM <span className="font-medium">{rmId}</span>
                </p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Portfolio Listing</CardTitle>
                    <CardDescription>Fetched for RM :{rmId}</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Client</TableHead>
                                <TableHead>Portfolio Value</TableHead>
                                <TableHead>Free Cash</TableHead>
                                <TableHead>Trigger</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {portfolios.map((p) => (
                                <TableRow key={p.portfolioId}>
                                    <TableCell>{p.portfolioId}</TableCell>
                                    <TableCell className="font-medium">
                                        {p.userDetails.firstName} {p.userDetails.lastName}{" "}
                                        <span className="text-xs text-muted-foreground">({p.userDetails.userId})</span>
                                    </TableCell>
                                    <TableCell>{fmtMoney(p.portfolioValue)}</TableCell>
                                    <TableCell>{fmtMoney(p.freeCash)}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{p.triggerMode}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            onClick={() =>
                                                navigate(`/rm/${rmId}/portfolio/${p.portfolioId}`)
                                            }
                                        >
                                            View
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}

                            {portfolios.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                                        No portfolios found for this RM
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