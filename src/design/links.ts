import { Pull } from '../utils/schedule'

// Where "Enter result" goes for a pull: the batch page focused on that test.
export const enterHref = (p: Pull) => `/product/${p.productId}/tests${p.testId ? `?testId=${p.testId}` : ''}`
