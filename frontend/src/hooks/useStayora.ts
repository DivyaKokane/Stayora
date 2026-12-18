"use client";

import { useMemo } from "react";
import { useStayoraStore } from "@/lib/stayora-store";
import { computePreferenceMatchScore } from "@/utils/matching";

export function useStayora() {
  const store = useStayoraStore();

  const approvedProperties = useMemo(
    () =>
      store.properties.filter(
        (p) => p.status === "approved" && p.isAvailable !== false
      ),
    [store.properties]
  );

  const pendingProperties = useMemo(
    () =>
      store.properties.filter(
        (p) => p.status === "pending_review" || p.status === "under_review"
      ),
    [store.properties]
  );

  const providerProperties = useMemo(() => {
    if (!store.currentUser || store.currentUser.role !== "provider") return [];
    const owned = store.properties.filter(
      (p) => p.provider.id === store.currentUser?.id
    );
    return owned.length > 0
      ? owned
      : store.properties.filter((p) => p.provider.id === "usr-prov-01");
  }, [store.properties, store.currentUser]);

  const providerEnquiries = useMemo(() => {
    const ownedIds = new Set(providerProperties.map((p) => p.id));
    return store.enquiries.filter((e) => ownedIds.has(e.propertyId));
  }, [store.enquiries, providerProperties]);

  const providerVisits = useMemo(() => {
    const ownedIds = new Set(providerProperties.map((p) => p.id));
    return store.visits.filter((v) => ownedIds.has(v.propertyId));
  }, [store.visits, providerProperties]);

  const favouriteProperties = useMemo(
    () =>
      approvedProperties.filter((p) => store.favourites.includes(p.id)),
    [approvedProperties, store.favourites]
  );

  const recommendedProperties = useMemo(
    () =>
      [...approvedProperties].sort(
        (a, b) =>
          computePreferenceMatchScore(b, store.preferences) -
          computePreferenceMatchScore(a, store.preferences)
      ),
    [approvedProperties, store.preferences]
  );

  const unreadNotificationsCount = useMemo(
    () => store.notifications.filter((n) => !n.isRead).length,
    [store.notifications]
  );

  return {
    ...store,
    approvedProperties,
    pendingProperties,
    providerProperties,
    providerEnquiries,
    providerVisits,
    favouriteProperties,
    recommendedProperties,
    unreadNotificationsCount,
  };
}
