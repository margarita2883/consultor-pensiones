"use client";

import { useState } from "react";
import ProfileForm from "@/components/ProfileForm";
import ChatInterface from "@/components/ChatInterface";
import { UserProfile } from "@/types";

export default function Home() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [reformaContext, setReformaContext] = useState<string | null>(null);
  const [loadingContext, setLoadingContext] = useState(false);

  const handleProfileSubmit = async (p: UserProfile) => {
    setLoadingContext(true);
    try {
      const res = await fetch("/api/scrape");
      const data = await res.json();
      setReformaContext(data.content ?? "");
      setProfile(p);
    } catch {
      setReformaContext("");
      setProfile(p);
    } finally {
      setLoadingContext(false);
    }
  };

  if (profile && reformaContext !== null) {
    return (
      <ChatInterface
        profile={profile}
        reformaContext={reformaContext}
        onBack={() => { setProfile(null); setReformaContext(null); }}
      />
    );
  }

  return (
    <ProfileForm onSubmit={handleProfileSubmit} loading={loadingContext} />
  );
}
