"use client";

import { createContext, useContext } from "react";

interface DashboardContextValue {
  avatarUrl: string | null;
  unreadMessages: number;
}

const DashboardContext = createContext<DashboardContextValue>({
  avatarUrl: null,
  unreadMessages: 0,
});

export function UserAvatarProvider({
  avatarUrl,
  unreadMessages = 0,
  children,
}: {
  avatarUrl: string | null;
  unreadMessages?: number;
  children: React.ReactNode;
}) {
  return (
    <DashboardContext.Provider value={{ avatarUrl, unreadMessages }}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useUserAvatar() {
  return useContext(DashboardContext).avatarUrl;
}

export function useUnreadMessages() {
  return useContext(DashboardContext).unreadMessages;
}
