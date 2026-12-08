// store/topbar/topbarSlice.js
import { createSlice } from "@reduxjs/toolkit";
import { fetchTopbarData } from "./topbarThunks";

const topbarSlice = createSlice({
  name: "topbar",
  initialState: { status: "idle", error: null }, // idle | loading | succeeded | failed
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchTopbarData.pending, (s) => {
      s.status = "loading";
      s.error = null;
    })
      .addCase(fetchTopbarData.fulfilled, (s) => {
        s.status = "succeeded";
      })
      .addCase(fetchTopbarData.rejected, (s, a) => {
        s.status = "failed";
        s.error = a.payload || a.error.message;
      });
  },
});

export default topbarSlice.reducer;