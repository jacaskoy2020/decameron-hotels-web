import { httpClient } from "./httpClient";
import type { CatalogsResponse } from "../types/domain";

export async function fetchCatalogs(): Promise<CatalogsResponse> {
  const response = await httpClient.get<{ data: CatalogsResponse }>("/catalogs");
  return response.data.data;
}
