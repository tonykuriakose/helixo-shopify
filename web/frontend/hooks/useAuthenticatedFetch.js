
import { useAppBridge } from "@shopify/app-bridge-react";
import { getSessionToken } from "@shopify/app-bridge/utilities";

/**
 * A hook that returns an authenticated fetch function.
 * The fetch function automatically adds the Authorization header with the session token.
 *
 * @returns {Function} authenticatedFetch
 */
export function useAuthenticatedFetch() {
  const app = useAppBridge();
  
  return async (uri, options) => {
    const token = await getSessionToken(app);
    const headers = {
      Authorization: `Bearer ${token}`,
      ...(options?.headers || {}),
    };
    return fetch(uri, { ...options, headers });
  };
}
