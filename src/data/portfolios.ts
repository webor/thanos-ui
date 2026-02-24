export type Portfolio = {
    portfolioId: number
    userId: string
    name: string
    triggerEnum: "RM_APPROVAL" | "USER_APPROVAL" | "AUTO" | "MANUAL"
    driftThreshold: number
    cooldownDays: number
    freeCash: number
    driftPct: number
}

export const portfolios: Portfolio[] = [
    {
        portfolioId: 11,
        userId: "U1018",
        name: "Sameer - Skewed Growth",
        triggerEnum: "AUTO",
        driftThreshold: 5,
        cooldownDays: 7,
        freeCash: 100,
        driftPct: 12.4,
    },
    {
        portfolioId: 12,
        userId: "U1014",
        name: "Seema - Balanced Core",
        triggerEnum: "RM_APPROVAL",
        driftThreshold: 4,
        cooldownDays: 10,
        freeCash: 250,
        driftPct: 3.2,
    },
    {
        portfolioId: 13,
        userId: "U1020",
        name: "Amit - Smallcap Tilt",
        triggerEnum: "USER_APPROVAL",
        driftThreshold: 6,
        cooldownDays: 5,
        freeCash: 100,
        driftPct: 8.1,
    },
]