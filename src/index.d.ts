type UserDetails = {
    userId: string
    firstName: string
    lastName: string
    email: string
    phoneNumber: string
}

type RmDetails = {
    rmId: string
    firstName: string
    lastName: string
    email: string
    phoneNumber: string
}

type Position = {
    ticker: string
    name: string
    quantity: number
    avgPrice: number
    percentageOfPortfolio: number
    totalAmount: number
}

type PortfolioBuckets = {
    LargeCap: Position[]
    MidCap: Position[]
    SmallCap: Position[]
    Bonds: Position[]
    Gold: Position[]
    Silver: Position[]
    Commodities: Position[]
}

type TargetState = {
    LargeCap: number
    MidCap: number
    SmallCap: number
    Bonds: number
    Gold: number
    Silver: number
    Commodities: number
}

type PortfolioResponse = {
    portfolioId: number
    userDetails: UserDetails
    rmDetails: RmDetails
    portfolio: PortfolioBuckets
    targetState: TargetState
    portfolioValue: number
    updatedOn: string
    createdOn: string
    triggerMode: "RM_APPROVAL" | "USER_APPROVAL" | "AUTO" | "MANUAL"
    freeCash: number
    driftThresholdAbs: number
    cooldownDays: number
}

type MarketCategory =
    | "LargeCap"
    | "MidCap"
    | "SmallCap"
    | "Bonds"
    | "Gold"
    | "Silver"
    | "Commodities"

type PriceFrameItem = {
    category: MarketCategory
    symbol: string
    name: string
    price: number
}

type PriceFrame = PriceFrameItem[]

type PriceFrameResponse = {
    id: string;
    prices: PriceFrame;
    ts: string;
}

type DriftRequest = {
    portfolio: PortfolioResponse
    priceFrame: PriceFrame
}

// Keep flexible until you paste response JSON once
type DriftCategory =
    | "LargeCap"
    | "MidCap"
    | "SmallCap"
    | "Bonds"
    | "Gold"
    | "Silver"
    | "Commodities"
    | "Cash"

type DriftAction = "BUY" | "SELL"

type DriftByCategoryPct = Partial<Record<DriftCategory, number>>

type DriftStatus = {
    isDrifted: boolean
    primaryDriftCategory: DriftCategory
    reason: string
}

type DriftBefore = {
    byCategoryPct: DriftByCategoryPct
    targetPct: DriftByCategoryPct
    driftPct: DriftByCategoryPct
    driftDollarToTarget: DriftByCategoryPct
}

type DriftSection = {
    before: DriftBefore
    status: DriftStatus
}

type TradeAssumptions = {
    pricingSource: string
    allowFractionalShares: boolean
    minimizeTurnover: string
}

type IdealTrade = {
    ticker: string
    category: DriftCategory
    action: DriftAction
    amountUsd: number
    estimatedQty: number
    price: number
    reason: string
    maxQty?: number
}

type RoundedTrade = {
    ticker: string
    category: DriftCategory
    action: DriftAction
    qty: number
    price: number
    amountUsd: number
    reason: string
}

type ExecutableTradesRounded = {
    note: string
    trades: RoundedTrade[]
    residualCashUsd: number
}

type TradePlan = {
    assumptions: TradeAssumptions
    idealTrades: IdealTrade[]
    executableTradesRounded: ExecutableTradesRounded
}

type Concentration = {
    topHolding: {
        ticker: string
        weightPct: number
    }
    topCategory: {
        category: DriftCategory
        weightPct: number
    }
    effectiveN: number
}

type RiskMetricsSnapshot = {
    exposurePct: DriftByCategoryPct
    equityPct: number
    defensivePct: number
    concentration: Concentration
}

type RiskWarning = {
    code: string
    message: string
}

type RiskMetrics = {
    before: RiskMetricsSnapshot
    afterRounded: RiskMetricsSnapshot
    highlights: any[] // you currently return [] but keeping flexible
    warnings: RiskWarning[]
}

type DriftApiResponse = {
    portfolioId: number
    userId: string
    asOf: string // ISO string
    portfolioValue: number
    drift: DriftSection
    tradePlan: TradePlan
    riskMetrics: RiskMetrics
}
type RebalanceStartRequest = {
    portfolioId: string
    priceFrameId: string
    portfolio: PortfolioResponse
    priceFrame: PriceFrame
}
type RebalanceStartResponse = Record<string, any>