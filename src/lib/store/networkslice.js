import { createSlice } from '@reduxjs/toolkit';

const networksSlice = createSlice({
  name: 'networks',
  initialState: { items: [] },
  reducers: {}, // read-only: nothing can change it
});

export default networksSlice.reducer;