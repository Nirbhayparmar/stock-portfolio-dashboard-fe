import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { API_END_POINTS } from "@/utils/constants";
import type { LiveQuoteUpdate } from "@/utils/types";

const fetchPrices = async (): Promise<LiveQuoteUpdate[]> => {
	const response = await axios.get<LiveQuoteUpdate[]>(
		API_END_POINTS.GET_PRICES,
	);
	return response.data;
};

export const usePrices = () => {
	return useQuery<LiveQuoteUpdate[], Error>({
		queryKey: ["prices"],
		queryFn: fetchPrices,
		staleTime: 30_000,
		refetchInterval: 30_000,
		retry: 1,
	});
};
