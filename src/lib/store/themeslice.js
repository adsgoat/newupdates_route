import { createSlice } from '@reduxjs/toolkit';

const themeSlice = createSlice({
  name: 'theme',
  initialState: { mode: 'light' }, // fallback only; the real value comes from Redis
  reducers: {
    setTheme(state, action) {
      state.mode = action.payload; // 'light' or 'dark'
    },
  },
});

export const { setTheme } = themeSlice.actions;
export default themeSlice.reducer;