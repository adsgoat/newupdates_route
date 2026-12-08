import { createSlice } from "@reduxjs/toolkit";

const stickyNotesSlice = createSlice({
  name: "stickyNotes",
  initialState: { items: [] },
  reducers: {
    setNotes: (s, a) => {
      s.items = a.payload;
    },
  },
});

export const { setNotes } = stickyNotesSlice.actions;
export default stickyNotesSlice.reducer;