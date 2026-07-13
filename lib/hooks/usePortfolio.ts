import axios from "axios";
import { useQuery } from "@tanstack/react-query";

import { API_END_POINTS } from "@/utils/constants";
import type { PortfolioResponse, PortfolioStock } from "@/utils/types";

const fetchPortfolio = async (): Promise<PortfolioStock[]> => {
	const response = await axios.get<PortfolioResponse>(
		API_END_POINTS.GET_PORTFOLIO,
	);
	return response.data.data;
};

export const usePortfolio = () => {
	return useQuery<PortfolioStock[], Error>({
		queryKey: ["portfolio"],
		queryFn: fetchPortfolio,
		staleTime: Infinity,
		retry: 1,
	});
};
