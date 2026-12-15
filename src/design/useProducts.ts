import { useQuery } from '@tanstack/react-query'
import { getProducts } from '../utils/api/products'
import { queryKeys } from '../constants/query_keys'
import { Product } from '../types/product'

export function useProducts() {
  const query = useQuery({
    queryKey: [queryKeys.get_products],
    queryFn: async () => (await getProducts()).data as Product[],
  })
  return { ...query, products: Array.isArray(query.data) ? query.data : [] }
}
