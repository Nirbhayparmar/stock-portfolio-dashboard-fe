import { PortfolioTable } from "@/components/PortfolioTable";

export default function Home() {
	return (
		<div className="flex flex-col flex-1 font-sans bg-background">
			<div className="mx-auto w-full max-w-[1400px]">
				<PortfolioTable />
			</div>
		</div>
	);
}
