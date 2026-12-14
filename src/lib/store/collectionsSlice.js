import { createSlice } from '@reduxjs/toolkit';

const collectionsSlice = createSlice({
  name: 'collections',
  initialState: { items: [] },
  reducers: {}, // read-only, same as networks
});

export default collectionsSlice.reducer;