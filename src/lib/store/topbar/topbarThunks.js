import { createAsyncThunk } from "@reduxjs/toolkit";

export const refreshNotifications = createAsyncThunk(
  "notifications/refresh",
  async (_, { rejectWithValue }) => {
    const res = await fetch("/api/topbar/getnotifications", { cache: "no-store" });
    if (!res.ok) return rejectWithValue(`Failed: ${res.status}`);
    const data = await res.json();
    return data?.notifications && typeof data.notifications === "object"
      ? data.notifications
      : data || {};
  }
);