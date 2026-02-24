import { useEffect, useMemo, useRef } from "react"
import { useParams } from "react-router-dom"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useLatestPriceFrame } from "@/hooks/useLatestPriceFrame"
import { useComputeDrift } from "@/hooks/useComputeDrift"
import { usePortfolioDetail } from "@/hooks/usePortfolioDetail"
import { useStartRebalance } from "@/hooks/useStartRebalance"

function money(n: number) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n)
}
function pct(n: number) {
    return `${n.toFixed(2)}%`
}
function fmtTime(iso: string) {
    // keeps UI readable; iso is already local from your service
    const d = new Date(iso)
    return d.toLocaleString()
}

function driftSeverity(absPct: number) {
    if (absPct >= 20) return <Badge variant="destructive">Severe</Badge>
    if (absPct >= 8) return <Badge variant="secondary">High</Badge>
    if (absPct >= 5) return <Badge variant="outline">Medium</Badge>
    return <Badge variant="outline">Low</Badge>
}

function signedPct(n: number) {
    return `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`
}

function sumAmounts(trades: { action: "BUY" | "SELL"; amountUsd: number }[]) {
    const buys = trades.filter(t => t.action === "BUY").reduce((s, t) => s + t.amountUsd, 0)
    const sells = trades.filter(t => t.action === "SELL").reduce((s, t) => s + t.amountUsd, 0)
    return { buys, sells, net: buys - sells }
}

const CATEGORY_ORDER: DriftCategory[] = [
    "LargeCap",
    "MidCap",
    "SmallCap",
    "Bonds",
    "Gold",
    "Silver",
    "Commodities",
    "Cash",
]

type CategoryRow = {
    category: DriftCategory
    currentPct: number
    targetPct: number
    driftPct: number
    driftDollarToTarget: number
}

export function PortfolioDetailPage() {
    const { rmId, portfolioId } = useParams<{ rmId: string; portfolioId: string }>()
    const id = portfolioId ? Number(portfolioId) : undefined
    const portfolioQ = usePortfolioDetail(id)
    const priceQ = useLatestPriceFrame(5000);
    const driftM = useComputeDrift();
    const rebalanceM = useStartRebalance();
    const driftTriggeredRef = useRef(false)

    // auto-compute drift whenever new price frame arrives
    useEffect(() => {
        if (!portfolioQ.data || !priceQ.data) return

        // ✅ run only once even though priceQ updates every poll tick
        if (driftTriggeredRef.current) return
        driftTriggeredRef.current = true

        driftM.mutate({
            portfolio: portfolioQ.data,
            priceFrame: priceQ.data.prices,
        })
    }, [portfolioQ.data, priceQ.data])

    const drift: DriftApiResponse | undefined = driftM.data

    const categoryRows: CategoryRow[] = useMemo(() => {
        if (!drift) return []

        const before = drift.drift.before
        const byCat = before.byCategoryPct ?? {}
        const target = before.targetPct ?? {}
        const driftPctMap = before.driftPct ?? {}
        const driftUsdMap = before.driftDollarToTarget ?? {}

        const present = new Set<string>([
            ...Object.keys(byCat),
            ...Object.keys(target),
            ...Object.keys(driftPctMap),
            ...Object.keys(driftUsdMap),
        ])

        const cats = CATEGORY_ORDER.filter(c => present.has(c))
        return cats.map((c) => ({
            category: c,
            currentPct: byCat[c] ?? 0,
            targetPct: target[c] ?? 0,
            driftPct: driftPctMap[c] ?? 0,
            driftDollarToTarget: driftUsdMap[c] ?? 0,
        }))
    }, [drift])

    const topDrifts = useMemo(() => {
        return [...categoryRows]
            .filter(r => r.category !== "Cash")
            .sort((a, b) => Math.abs(b.driftPct) - Math.abs(a.driftPct))
            .slice(0, 3)
    }, [categoryRows])

    const roundedTrades = drift?.tradePlan.executableTradesRounded.trades ?? []
    const roundedTotals = useMemo(() => sumAmounts(roundedTrades), [roundedTrades])
    const residualCash = drift?.tradePlan.executableTradesRounded.residualCashUsd ?? 0

    const warnings = drift?.riskMetrics.warnings ?? []

    if (portfolioQ.isLoading) return <div className="text-sm text-muted-foreground">Loading portfolio…</div>
    if (portfolioQ.isError) return <div className="text-sm text-destructive">{String(portfolioQ.error)}</div>
    if (!portfolioQ.data) return <div className="text-sm text-muted-foreground">Portfolio not found</div>

    const p = portfolioQ.data


    return (
        <div className="space-y-5">
            {/* Header */}
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                    <h1 className="text-xl font-semibold">Portfolio #{p.portfolioId}</h1>
                    <p className="text-sm text-muted-foreground">
                        RM <span className="font-medium">{rmId}</span> • Client{" "}
                        <span className="font-medium">{p.userDetails.firstName} {p.userDetails.lastName}</span>{" "}
                        <span className="text-xs">({p.userDetails.userId})</span>
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Badge variant="outline">Trigger: {p.triggerMode}</Badge>
                        <Badge variant="outline">Cooldown: {p.cooldownDays}d</Badge>
                        <Badge variant="outline">Threshold: {(p.driftThresholdAbs * 100).toFixed(2)}%</Badge>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        variant="secondary"
                        disabled={!priceQ.data || driftM.isPending}
                        onClick={() => {
                            if (!priceQ.data) return
                            driftM.mutate({ portfolio: p, priceFrame: priceQ.data.prices })
                        }}
                    >
                        {driftM.isPending ? "Computing…" : "Recalculate Drift"}
                    </Button>
                    <Button
                        className="bg-green-600 text-white hover:bg-green-700"
                        disabled={!portfolioQ.data || !priceQ.data || rebalanceM.isPending}
                        onClick={() => {
                            if (!portfolioQ.data || !priceQ.data) return

                            rebalanceM.mutate({
                                portfolioId: String(portfolioQ.data.portfolioId),
                                priceFrameId: priceQ.data.id,
                                portfolio: portfolioQ.data,
                                priceFrame: priceQ.data.prices,
                            })
                        }}
                    >
                        {rebalanceM.isPending ? "Starting…" : "Start Rebalance"}
                    </Button>
                </div>
            </div>

            {/* KPI Row */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Portfolio Value</CardTitle>
                        <CardDescription>Current market value</CardDescription>
                    </CardHeader>
                    <CardContent className="text-2xl font-semibold">{money(p.portfolioValue)}</CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Free Cash</CardTitle>
                        <CardDescription>Available cash</CardDescription>
                    </CardHeader>
                    <CardContent className="text-2xl font-semibold">{money(p.freeCash)}</CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Drift Status</CardTitle>
                        <CardDescription>{`w.r.t current market prices`}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-1">
                        {!drift && <div className="text-sm text-muted-foreground">Waiting for compute…</div>}
                        {drift && (
                            <>
                                <div className="flex items-center gap-2">
                                    {drift.drift.status.isDrifted ? (
                                        <>
                                            <Badge variant="destructive">Drifted</Badge>
                                            <Badge variant="outline">Primary: {drift.drift.status.primaryDriftCategory}</Badge>
                                        </>
                                    ) : (
                                        <Badge className="bg-green-800 text-white" variant="secondary">Within</Badge>
                                    )}

                                </div>
                                <div className="text-xs text-muted-foreground">{drift.drift.status.reason}</div>
                            </>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>As Of</CardTitle>
                        <CardDescription>Drift computation timestamp</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-1">
                        <div className="text-sm font-medium">
                            {drift ? fmtTime(drift.asOf) : "—"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                            Price frame items: {priceQ?.data?.prices?.length ?? 0} • last poll{" "}
                            {priceQ.dataUpdatedAt ? new Date(priceQ.dataUpdatedAt).toLocaleTimeString() : "—"}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Current vs Target vs Drift */}
            <Card>
                <CardHeader>
                    <CardTitle>Allocation drift by category</CardTitle>
                    <CardDescription>
                        Current vs target allocation, drift percentage, and dollars needed to reach target.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {/* Quick callouts (top 3 drift drivers) */}
                    {drift && (
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                            {topDrifts.map((r) => (
                                <div key={r.category} className="rounded-lg border bg-muted/40 p-3">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm font-medium">{r.category}</div>
                                        {driftSeverity(Math.abs(r.driftPct))}
                                    </div>
                                    <div className="mt-1 text-xs text-muted-foreground">
                                        Drift: <span className="font-medium text-foreground">{signedPct(r.driftPct)}</span>
                                        {" "} • $ gap: <span className="font-medium text-foreground">{money(r.driftDollarToTarget)}</span>
                                    </div>
                                    <div className="mt-2 text-xs text-muted-foreground">
                                        Current {pct(r.currentPct)} → Target {pct(r.targetPct)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Category</TableHead>
                                <TableHead>Current</TableHead>
                                <TableHead>Target</TableHead>
                                <TableHead>Drift</TableHead>
                                <TableHead className="text-right">Δ to Target ($)</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {categoryRows.map((r) => (
                                <TableRow key={r.category}>
                                    <TableCell className="font-medium">{r.category}</TableCell>
                                    <TableCell>{pct(r.currentPct)}</TableCell>
                                    <TableCell>{pct(r.targetPct)}</TableCell>
                                    <TableCell>{signedPct(r.driftPct)}</TableCell>
                                    <TableCell className="text-right">{money(r.driftDollarToTarget)}</TableCell>
                                </TableRow>
                            ))}

                            {!drift && (
                                <TableRow>
                                    <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                                        Waiting for drift-service response…
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    {driftM.isError && (
                        <div className="text-sm text-destructive">Drift API error: {String(driftM.error)}</div>
                    )}
                </CardContent>
            </Card>

            {/* Trade Plan */}
            <Card>
                <CardHeader>
                    <CardTitle>Trade plan</CardTitle>
                    <CardDescription>
                        Executable trades (rounded) based on latest priceFrame. Residual cash reflects whole-share rounding.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {!drift && <div className="text-sm text-muted-foreground">Compute drift to see a trade plan.</div>}

                    {drift && (
                        <>
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                                <div className="rounded-lg border bg-muted/40 p-3">
                                    <div className="text-xs text-muted-foreground">Total SELL</div>
                                    <div className="text-lg font-semibold">{money(roundedTotals.sells)}</div>
                                </div>
                                <div className="rounded-lg border bg-muted/40 p-3">
                                    <div className="text-xs text-muted-foreground">Total BUY</div>
                                    <div className="text-lg font-semibold">{money(roundedTotals.buys)}</div>
                                </div>
                                <div className="rounded-lg border bg-muted/40 p-3">
                                    <div className="text-xs text-muted-foreground">Net</div>
                                    <div className="text-lg font-semibold">{money(roundedTotals.net)}</div>
                                </div>
                                <div className="rounded-lg border bg-muted/40 p-3">
                                    <div className="text-xs text-muted-foreground">Residual Cash</div>
                                    <div className="text-lg font-semibold">{money(residualCash)}</div>
                                </div>
                            </div>

                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Action</TableHead>
                                        <TableHead>Ticker</TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead className="text-right">Qty</TableHead>
                                        <TableHead className="text-right">Price</TableHead>
                                        <TableHead className="text-right">Amount</TableHead>
                                        <TableHead>Reason</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {roundedTrades.map((t, idx) => (
                                        <TableRow key={`${t.ticker}-${idx}`}>
                                            <TableCell>
                                                {t.action === "BUY" ? (
                                                    <Badge variant="outline">BUY</Badge>
                                                ) : (
                                                    <Badge variant="secondary">SELL</Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="font-medium">{t.ticker}</TableCell>
                                            <TableCell>{t.category}</TableCell>
                                            <TableCell className="text-right">{t.qty}</TableCell>
                                            <TableCell className="text-right">{money(t.price)}</TableCell>
                                            <TableCell className="text-right">{money(t.amountUsd)}</TableCell>
                                            <TableCell className="text-muted-foreground">{t.reason}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Risk Metrics */}
            <Card>
                <CardHeader>
                    <CardTitle>Risk metrics</CardTitle>
                    <CardDescription>Before vs After (rounded trades)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {!drift && <div className="text-sm text-muted-foreground">Compute drift to see risk metrics.</div>}

                    {drift && (
                        <>
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                <div className="rounded-lg border bg-muted/40 p-3">
                                    <div className="text-xs text-muted-foreground">Equity %</div>
                                    <div className="mt-1 flex items-baseline justify-between">
                                        <div className="text-lg font-semibold">{pct(drift.riskMetrics.before.equityPct)}</div>
                                        <div className="text-xs text-muted-foreground">
                                            → {pct(drift.riskMetrics.afterRounded.equityPct)}
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-lg border bg-muted/40 p-3">
                                    <div className="text-xs text-muted-foreground">Defensive %</div>
                                    <div className="mt-1 flex items-baseline justify-between">
                                        <div className="text-lg font-semibold">{pct(drift.riskMetrics.before.defensivePct)}</div>
                                        <div className="text-xs text-muted-foreground">
                                            → {pct(drift.riskMetrics.afterRounded.defensivePct)}
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-lg border bg-muted/40 p-3">
                                    <div className="text-xs text-muted-foreground">Effective N</div>
                                    <div className="mt-1 flex items-baseline justify-between">
                                        <div className="text-lg font-semibold">{drift.riskMetrics.before.concentration.effectiveN.toFixed(2)}</div>
                                        <div className="text-xs text-muted-foreground">
                                            → {drift.riskMetrics.afterRounded.concentration.effectiveN.toFixed(2)}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="rounded-lg border bg-muted/40 p-3">
                                    <div className="text-sm font-medium">Concentration (Before)</div>
                                    <div className="mt-2 text-xs text-muted-foreground">
                                        Top holding:{" "}
                                        <span className="font-medium text-foreground">
                                            {drift.riskMetrics.before.concentration.topHolding.ticker}
                                        </span>{" "}
                                        ({pct(drift.riskMetrics.before.concentration.topHolding.weightPct)})
                                    </div>
                                    <div className="mt-1 text-xs text-muted-foreground">
                                        Top category:{" "}
                                        <span className="font-medium text-foreground">
                                            {drift.riskMetrics.before.concentration.topCategory.category}
                                        </span>{" "}
                                        ({pct(drift.riskMetrics.before.concentration.topCategory.weightPct)})
                                    </div>
                                </div>

                                <div className="rounded-lg border bg-muted/40 p-3">
                                    <div className="text-sm font-medium">Concentration (After)</div>
                                    <div className="mt-2 text-xs text-muted-foreground">
                                        Top holding:{" "}
                                        <span className="font-medium text-foreground">
                                            {drift.riskMetrics.afterRounded.concentration.topHolding.ticker}
                                        </span>{" "}
                                        ({pct(drift.riskMetrics.afterRounded.concentration.topHolding.weightPct)})
                                    </div>
                                    <div className="mt-1 text-xs text-muted-foreground">
                                        Top category:{" "}
                                        <span className="font-medium text-foreground">
                                            {drift.riskMetrics.afterRounded.concentration.topCategory.category}
                                        </span>{" "}
                                        ({pct(drift.riskMetrics.afterRounded.concentration.topCategory.weightPct)})
                                    </div>
                                </div>
                            </div>

                            {warnings.length > 0 && (
                                <div className="rounded-lg border p-3">
                                    <div className="text-sm font-medium">Warnings</div>
                                    <div className="mt-2 space-y-2">
                                        {warnings.map((w) => (
                                            <div key={w.code} className="flex items-start gap-2">
                                                <Badge variant="secondary">{w.code}</Badge>
                                                <div className="text-sm text-muted-foreground">{w.message}</div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Optional: exposure table before/after */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-base">Exposure by category</CardTitle>
                                    <CardDescription>Before vs After Rounded</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Category</TableHead>
                                                <TableHead>Before</TableHead>
                                                <TableHead>After</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {CATEGORY_ORDER.filter((c) => {
                                                const b = drift.riskMetrics.before.exposurePct[c]
                                                const a = drift.riskMetrics.afterRounded.exposurePct[c]
                                                return b !== undefined || a !== undefined
                                            }).map((c) => (
                                                <TableRow key={c}>
                                                    <TableCell className="font-medium">{c}</TableCell>
                                                    <TableCell>{drift.riskMetrics.before.exposurePct[c] !== undefined ? pct(drift.riskMetrics.before.exposurePct[c]!) : "—"}</TableCell>
                                                    <TableCell>{drift.riskMetrics.afterRounded.exposurePct[c] !== undefined ? pct(drift.riskMetrics.afterRounded.exposurePct[c]!) : "—"}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        </>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}