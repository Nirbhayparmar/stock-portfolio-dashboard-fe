import { LiveQuoteUpdate, PortfolioStock } from "./types";

export const calculateDetails = (
	rawData: PortfolioStock[],
): PortfolioStock[] => {
	const withValues = rawData.map((stock) => {
		const currentValue =
			Math.round(stock.currentMarketPrice * stock.quantity * 100) / 100;
		const profitLoss = currentValue - stock.investedAmount;
		return { ...stock, currentValue, profitLoss };
	});

	const totalInvested = withValues.reduce(
		(sum, s) => sum + s.investedAmount,
		0,
	);
	return withValues.map((stock) => ({
		...stock,
		weight: totalInvested === 0 ? 0 : stock.investedAmount / totalInvested,
	}));
};

export const mergeLiveUpdates = (
	current: PortfolioStock[],
	updates: LiveQuoteUpdate[],
): PortfolioStock[] => {
	if (updates.length === 0) return current;
	const updateMap = new Map(updates.map((u) => [u.symbol, u]));

	return current.map((stock) => {
		const update = updateMap.get(stock.symbol);
		if (!update) return stock;
		return {
			...stock,
			...update,
			// Preserve existing error if update doesn't have one;
			// clear only when update explicitly returns no error
			errorMessage: update.errorMessage ?? stock.errorMessage,
		};
	});
};

export const formatCurrency = (value: number): string => {
	return `₹${Math.round(value).toLocaleString("en-IN")}`;
};

export const cx = (...classes: Array<string | false | undefined>) => {
	return classes.filter(Boolean).join(" ");
};

export const getGainLossClasses = (
	value: number,
	variant: "text" | "badge" = "text",
) => {
	const isPositive = value >= 0;
	if (variant === "badge") {
		return isPositive
			? "text-success bg-success-bg"
			: "text-destructive bg-destructive-bg";
	}
	return isPositive ? "text-success" : "text-destructive";
};
