import { createSlice } from "@reduxjs/toolkit";

const profileImageSlice = createSlice({
  name: "profileImage",
  initialState: { url: null },
  reducers: {
    setProfileImage: (s, a) => {
      s.url = a.payload || null;
    },
  },
});

export const { setProfileImage } = profileImageSlice.actions;
export default profileImageSlice.reducer;