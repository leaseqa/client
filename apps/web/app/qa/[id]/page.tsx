"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

import PageLoadingState from "@/components/ui/PageLoadingState";

export default function PostDetailRedirect() {
  const params = useParams();
  const router = useRouter();
  const postId = Array.isArray(params?.id) ? params.id[0] : (params?.id as string);

  useEffect(() => {
    if ( postId ) {
      router.replace(`/qa?post=${postId}`);
    } else {
      router.replace("/qa");
    }
  }, [postId, router]);

  return <PageLoadingState message="Redirecting…"/>;
}
