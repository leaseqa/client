import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";

import { RootState } from "@/app/store";

/**
 * Sends someone who arrives without access to sign in.
 *
 * Signing out is not an arrival. It takes the access away as well, but it goes
 * home, and a redirect from here would come second and win. So once the page
 * has been open to someone, losing access is left to whatever ended the session.
 */
export function useSignInRedirect(hasAccess: boolean, signInHref: string) {
  const router = useRouter();
  const sessionLoading = useSelector(
    (state: RootState) => state.session.status === "loading",
  );
  const hadAccess = useRef(false);

  useEffect(() => {
    if ( hasAccess ) {
      hadAccess.current = true;
    } else if ( !sessionLoading && !hadAccess.current ) {
      router.replace(signInHref);
    }
  }, [hasAccess, sessionLoading, signInHref, router]);
}
