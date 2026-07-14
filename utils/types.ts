export type PortfolioStock = {
	particular: string;
	symbol: string;
	symbolGoogleFinance: string;
	category: string;
	purchasePrice: number;
	quantity: number;
	weight: number;
	stockExchangeCode: string;
	currentMarketPrice: number;
	peRatio: number;
	eps: number;
	investedAmount: number;
	currentValue: number;
	profitLoss: number;
	errorMessage?: string;
};

export type PortfolioResponse = {
	data: PortfolioStock[];
};

export type LiveQuoteUpdate = Pick<
	PortfolioStock,
	"symbol" | "currentMarketPrice" | "eps" | "peRatio" | "errorMessage"
>;
