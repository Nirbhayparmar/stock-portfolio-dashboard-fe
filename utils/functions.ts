import { LiveQuoteUpdate, PortfolioStock } from "./types";

export const calculateDetails = (
	rawData: PortfolioStock[],
): PortfolioStock[] => {
	const withValues = rawData.map((stock) => {
		const currentValue = stock.currentMarketPrice * stock.quantity;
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
	const updateMap = new Map(updates.map((u) => [u.symbol, u]));

	return current.map((stock) => {
		const update = updateMap.get(stock.symbol);
		return update ? { ...stock, ...update } : stock;
	});
};
