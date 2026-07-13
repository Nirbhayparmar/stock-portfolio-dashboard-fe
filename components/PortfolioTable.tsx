"use client";
import { dummyPortfolio } from "@/utils/constants";
import { calculateDetails } from "@/utils/functions";
import { PortfolioStock } from "@/utils/types";
import {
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
		aggregationFn: "sum",
	}),
	columnHelper.accessor("purchasePrice", {
		header: "Purchase Price",
	}),
	columnHelper.accessor("currentMarketPrice", {
		header: "CMP",
	}),
	columnHelper.accessor("investedAmount", {
		header: "Invested",
		aggregationFn: "sum",
	}),
	columnHelper.accessor("currentValue", {
		header: "Current value",
		aggregationFn: "sum",
	}),
	columnHelper.accessor("profitLoss", {
		header: "Gain/loss",
		aggregationFn: "sum",
	}),
	columnHelper.accessor("peRatio", {
		header: "P/E",
		aggregatedCell: () => <span>&nbsp;</span>,
	}),
	columnHelper.accessor("eps", {
		header: "Latest earnings",
	}),
	columnHelper.accessor("weight", {
		header: "Portfolio %",
		aggregationFn: "sum",
		cell: (info) => `${(info.getValue() * 100).toFixed(2)}%`,
		aggregatedCell: (info) => `${(info.getValue() * 100).toFixed(2)}%`,
	}),
];

export function PortfolioTable() {
	const [grouping, setGrouping] = useState<GroupingState>(["category"]);
	const [expanded, setExpanded] = useState<ExpandedState>(true);
	const [rawPortfolioData, setRowPortfolioData] =
		useState<PortfolioStock[]>(dummyPortfolio);

	const calculatedData = useMemo(
		() => calculateDetails(rawPortfolioData),
		[rawPortfolioData],
	);

	const table = useReactTable({
		data: calculatedData,
		columns,
		state: {
			grouping,
			expanded,
		},
		getRowId: (row) => row.symbol,
		onGroupingChange: setGrouping,
		onExpandedChange: setExpanded,
		getExpandedRowModel: getExpandedRowModel(),
		getGroupedRowModel: getGroupedRowModel(),
		getCoreRowModel: getCoreRowModel(),
		debugTable: true,
	});

	return (
		<div className="p-2">
			<table>
				<thead className="sticky top-0 bg-surface z-10 border-b border-border">
					{table.getHeaderGroups().map((headerGroup) => (
						<tr key={headerGroup.id}>
							{headerGroup.headers.map((header) => (
								<th key={header.id}>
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
									? "bg-background font-semibold text-text-primary border-t border-border cursor-pointer"
									: "hover:bg-background/50 border-b border-border"
							}
						>
							{row.getVisibleCells().map((cell) => {
								if (cell.getIsGrouped()) {
									return (
										<td key={cell.id}>
											<button onClick={row.getToggleExpandedHandler()}>
												{row.getIsExpanded() ? "▾" : "▸"}
											</button>
											{flexRender(
												cell.column.columnDef.cell,
												cell.getContext(),
											)}
											<span> ({row.subRows.length})</span>
										</td>
									);
								}

								if (cell.getIsAggregated()) {
									return (
										<td key={cell.id}>
											{flexRender(
												cell.column.columnDef.aggregatedCell ??
													cell.column.columnDef.cell,
												cell.getContext(),
											)}
										</td>
									);
								}

								if (cell.getIsPlaceholder()) {
									return <td key={cell.id} />;
								}

								return (
									<td key={cell.id}>
										{flexRender(cell.column.columnDef.cell, cell.getContext())}
									</td>
								);
							})}
						</tr>
					))}
				</tbody>
			</table>
			<div className="h-4" />
		</div>
	);
}
