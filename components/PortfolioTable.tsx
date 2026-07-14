"use client";
import { NUMERIC_COLUMN_IDS } from "@/utils/constants";
import { usePortfolio } from "@/lib/hooks/usePortfolio";
import { usePrices } from "@/lib/hooks/usePrices";
import {
	calculateDetails,
	cx,
	formatCurrency,
	getGainLossClasses,
	mergeLiveUpdates,
} from "@/utils/functions";
import { Tooltip } from "@/components/ui/Tooltip";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { PortfolioStock } from "@/utils/types";
import {
	VisibilityState,
	createColumnHelper,
	GroupingState,
	ExpandedState,
	flexRender,
	getCoreRowModel,
	getGroupedRowModel,
	getExpandedRowModel,
	useReactTable,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";

const columnHelper = createColumnHelper<PortfolioStock>();

const columns = [
	columnHelper.accessor("category", {
		header: "Sector",
	}),
	columnHelper.accessor("particular", {
		header: "Stock",
	}),
	columnHelper.accessor("stockExchangeCode", {
		header: "Exchange",
	}),
	columnHelper.accessor("quantity", {
		header: "Qty",
		aggregatedCell: () => <span>&nbsp;</span>,
	}),
	columnHelper.accessor("purchasePrice", {
		header: "Purchase Price",
		cell: (info) => info.getValue().toLocaleString("en-IN"),
		aggregatedCell: () => <span>&nbsp;</span>,
	}),
	columnHelper.accessor("currentMarketPrice", {
		header: "CMP",
		cell: (info) => info.getValue().toLocaleString("en-IN"),
		aggregatedCell: () => <span>&nbsp;</span>,
	}),
	columnHelper.accessor("investedAmount", {
		header: "Invested",
		aggregationFn: "sum",
		cell: (info) => info.getValue().toLocaleString("en-IN"),
		aggregatedCell: (info) => info.getValue<number>().toLocaleString("en-IN"),
	}),
	columnHelper.accessor("currentValue", {
		header: "Current value",
		aggregationFn: "sum",
		aggregatedCell: (info) =>
			parseFloat(info.getValue<number>().toFixed(2)).toLocaleString("en-IN"),
	}),
	columnHelper.accessor("profitLoss", {
		header: "Gain/loss",
		aggregationFn: "sum",
		cell: (info) => (
			<span className={getGainLossClasses(info.getValue())}>
				{info.getValue().toLocaleString("en-IN")}
			</span>
		),
		aggregatedCell: (info) => (
			<span
				className={cx(
					getGainLossClasses(info.getValue(), "badge"),
					"rounded px-1.5 py-0.5 text-xs font-semibold",
				)}
			>
				{info.getValue().toLocaleString("en-IN")}
			</span>
		),
	}),
	columnHelper.accessor("peRatio", {
		header: "P/E",
		aggregatedCell: () => <span>&nbsp;</span>,
	}),
	columnHelper.accessor("eps", {
		header: "Latest earnings",
		cell: (info) => info.getValue().toLocaleString("en-IN"),
		aggregatedCell: () => <span>&nbsp;</span>,
	}),
	columnHelper.accessor("weight", {
		header: "Portfolio %",
		aggregationFn: "sum",
		cell: (info) => `${(info.getValue() * 100).toFixed(2)}%`,
		aggregatedCell: (info) => `${(info.getValue() * 100).toFixed(2)}%`,
	}),
];

const expandedRowModel = getExpandedRowModel();
const groupedRowModel = getGroupedRowModel();
const coreRowModel = getCoreRowModel();

// Breakpoint: < 640px = mobile, 640-1023px = tablet, >= 1024px = laptop+
const MOBILE_QUERY = "(max-width: 639px)";
const TABLET_QUERY = "(min-width: 640px) and (max-width: 1023px)";

export function PortfolioTable() {
	const [grouping, setGrouping] = useState<GroupingState>(["category"]);
	const [expanded, setExpanded] = useState<ExpandedState>(true);
	const { data: rawData = [], isLoading, isError, error } = usePortfolio();
	const { data: liveQuotes } = usePrices();

	const isMobile = useMediaQuery(MOBILE_QUERY);
	const isTablet = useMediaQuery(TABLET_QUERY);

	// Column visibility: mobile shows 6, tablet shows 8, laptop+ shows all
	const columnVisibility = useMemo<VisibilityState>(() => {
		if (isMobile) {
			return {
				category: false,
				stockExchangeCode: false,
				quantity: false,
				purchasePrice: false,
				currentValue: false,
				peRatio: false,
				eps: false,
			} as VisibilityState;
		}
		if (isTablet) {
			return {
				stockExchangeCode: false,
				purchasePrice: false,
				peRatio: false,
				eps: false,
			} as VisibilityState;
		}
		return {} as VisibilityState;
	}, [isMobile, isTablet]);

	// Merge live price updates into the base portfolio data
	const portfolioData = useMemo(
		() => mergeLiveUpdates(rawData, liveQuotes ?? []),
		[rawData, liveQuotes],
	);

	const calculatedData = useMemo(
		() => calculateDetails(portfolioData),
		[portfolioData],
	);

	const {
		totalInvested,
		totalCurrentValue,
		totalProfitLoss,
		totalProfitLossPercent,
	} = useMemo(() => {
		const invested = calculatedData.reduce(
			(sum, s) => sum + s.investedAmount,
			0,
		);
		const currentValue = calculatedData.reduce(
			(sum, s) => sum + s.currentValue,
			0,
		);
		const profitLoss = currentValue - invested;
		const profitLossPercent =
			invested === 0 ? 0 : (profitLoss / invested) * 100;

		return {
			totalInvested: invested,
			totalCurrentValue: currentValue,
			totalProfitLoss: profitLoss,
			totalProfitLossPercent: profitLossPercent,
		};
	}, [calculatedData]);

	const table = useReactTable({
		data: calculatedData,
		columns,
		state: {
			grouping,
			expanded,
			columnVisibility,
		},
		getRowId: (row) => row.symbol,
		onGroupingChange: setGrouping,
		onExpandedChange: setExpanded,
		autoResetExpanded: false,
		getExpandedRowModel: expandedRowModel,
		getGroupedRowModel: groupedRowModel,
		getCoreRowModel: coreRowModel,
	});

	if (isLoading) {
		return (
			<div className="bg-background p-4 text-sm text-text-secondary sm:p-6">
				<div className="inline-flex items-center gap-2">
					<span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
					<span>Loading portfolio data...</span>
				</div>
			</div>
		);
	}

	if (isError) {
		return (
			<div className="min-h-screen bg-background p-4 text-sm text-destructive sm:p-6">
				Unable to load portfolio data. {error?.message}
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-background p-4 sm:p-6">
			{/* Header */}
			<div className="mb-5 border-b border-border pb-4">
				{/* Title + live indicator */}
				<div className="mb-2 flex items-center justify-between sm:mb-3">
					<h1 className="text-xs font-semibold uppercase tracking-wide text-text-secondary sm:text-sm">
						Portfolio · Holdings
					</h1>

					<div className="flex items-center gap-2 text-[11px] text-text-muted sm:text-xs">
						<span className="relative flex h-2 w-2">
							<span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
							<span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
						</span>
						<span className="hidden sm:inline">Live · </span>30s refresh
					</div>
				</div>

				{/* Stats */}
				<div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 sm:gap-x-8">
					<div>
						<p className="text-[10px] uppercase tracking-wide text-text-muted sm:text-xs">
							Invested
						</p>
						<p className="tabular text-base font-semibold text-text-primary sm:text-lg">
							{formatCurrency(totalInvested)}
						</p>
					</div>
					<div>
						<p className="text-[10px] uppercase tracking-wide text-text-muted sm:text-xs">
							Current value
						</p>
						<p className="tabular text-base font-semibold text-text-primary sm:text-lg">
							{formatCurrency(totalCurrentValue)}
						</p>
					</div>
					<div>
						<p className="text-[10px] uppercase tracking-wide text-text-muted sm:text-xs">
							P&L
						</p>
						<p
							className={cx(
								"tabular text-base font-semibold sm:text-lg",
								getGainLossClasses(totalProfitLoss),
							)}
						>
							{totalProfitLoss >= 0 ? "+" : ""}
							{formatCurrency(totalProfitLoss)} (
							{totalProfitLossPercent >= 0 ? "+" : ""}
							{totalProfitLossPercent.toFixed(1)}%)
						</p>
					</div>
				</div>
			</div>

			{/* Disclaimer */}
			<div className="mb-3 rounded-md border border-border bg-surface px-3 py-2 text-[11px] text-text-muted sm:px-4 sm:text-xs">
				Disclaimer: Market data is sourced from unofficial APIs (Yahoo Finance,
				Google Finance). Prices may be delayed, inaccurate, or unavailable. Not
				suitable for trading decisions.
			</div>

			<div className="overflow-x-auto rounded-md border border-border bg-surface">
				<table className="w-full border-collapse text-xs text-text-primary sm:text-sm">
					<thead className="sticky top-0 z-10 border-b border-border bg-surface">
						{table.getHeaderGroups().map((headerGroup) => (
							<tr key={headerGroup.id}>
								{headerGroup.headers.map((header) => (
									<th
										key={header.id}
										className={cx(
											"whitespace-nowrap px-2 py-2 text-[10px] font-semibold uppercase tracking-wide text-text-secondary sm:px-3 sm:text-[11px]",
											NUMERIC_COLUMN_IDS.has(header.column.id)
												? "text-right"
												: "text-left",
										)}
									>
										{flexRender(
											header.column.columnDef.header,
											header.getContext(),
										)}
									</th>
								))}
							</tr>
						))}
					</thead>
					<tbody>
						{table.getRowModel().rows.map((row) => (
							<tr
								key={row.id}
								data-depth={row.depth}
								className={
									row.getIsGrouped()
										? "border-t border-border bg-background font-semibold text-text-primary cursor-pointer"
										: "border-b border-border hover:bg-background/50"
								}
							>
								{row.getVisibleCells().map((cell) => {
									const isNumeric = NUMERIC_COLUMN_IDS.has(cell.column.id);
									const baseCellClass = cx(
										"px-2 py-1.5 sm:px-3",
										isNumeric ? "text-right tabular" : "text-left",
									);

									if (cell.getIsGrouped()) {
										return (
											<td
												key={cell.id}
												className={baseCellClass}
												onClick={row.getToggleExpandedHandler()}
											>
												<button className="mr-2 inline-block w-3 text-text-secondary">
													{row.getIsExpanded() ? "▾" : "▸"}
												</button>
												{flexRender(
													cell.column.columnDef.cell,
													cell.getContext(),
												)}
												<span className="ml-1 text-xs font-normal text-text-muted">
													({row.subRows.length})
												</span>
											</td>
										);
									}

									if (cell.getIsAggregated()) {
										return (
											<td key={cell.id} className={baseCellClass}>
												{flexRender(
													cell.column.columnDef.aggregatedCell ??
														cell.column.columnDef.cell,
													cell.getContext(),
												)}
											</td>
										);
									}

									if (cell.getIsPlaceholder()) {
										return <td key={cell.id} className="px-2 py-1.5 sm:px-3" />;
									}

									const isStockNameColumn = cell.column.id === "particular";
									const rowData = row.original;
									return (
										<td
											key={cell.id}
											className={cx(
												baseCellClass,
												isStockNameColumn && row.depth > 0 && "pl-6 sm:pl-8",
											)}
										>
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext(),
											)}
											{isStockNameColumn && rowData.errorMessage && (
												<Tooltip content={rowData.errorMessage}>
													<svg
														className="ml-1 inline h-3.5 w-3.5 cursor-help text-warning align-middle"
														viewBox="0 0 20 20"
														fill="currentColor"
													>
														<path
															fillRule="evenodd"
															d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.066A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.066A1.75 1.75 0 0 0 9.253 9H9Z"
															clipRule="evenodd"
														/>
													</svg>
												</Tooltip>
											)}
										</td>
									);
								})}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}
