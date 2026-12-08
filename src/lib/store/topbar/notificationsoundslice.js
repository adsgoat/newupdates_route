// // // store/topbar/notificationSoundSlice.js
// // import { createSlice } from "@reduxjs/toolkit";
// // import { fetchTopbarData } from "./topbarThunks";

// // const notificationSoundSlice = createSlice({
// //   name: "notificationSound",
// //   initialState: { isMuted: false },
// //   reducers: {
// //     setMuted: (s, a) => {
// //       s.isMuted = a.payload;
// //     },
// //   },
// //   extraReducers: (b) => {
// //     b.addCase(fetchTopbarData.fulfilled, (s, a) => {
// //       s.isMuted = a.payload.notificationSound;
// //     });
// //   },
// // });

// // export const { setMuted } = notificationSoundSlice.actions;
// // export default notificationSoundSlice.reducer;
// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import { fetchTopbarData } from "./topbarThunks";

// export const toggleMute = createAsyncThunk(
//   "notificationSound/toggle",
//   async (_, { dispatch, getState, rejectWithValue }) => {
//     const prev = getState().notificationSound.isMuted;
//     const next = !prev;
//     dispatch(setMuted(next)); // Redux first

//     try {
//       const res = await fetch("/api/topbar/updatenotificationsound", {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ isMuted: next }),
//       });
//       if (!res.ok) throw new Error();
//     } catch {
//       dispatch(setMuted(prev)); // roll back
//       return rejectWithValue("Failed to update sound");
//     }
//   }
// );

// const notificationSoundSlice = createSlice({
//   name: "notificationSound",
//   initialState: { isMuted: false },
//   reducers: {
//     setMuted: (s, a) => { s.isMuted = a.payload; },
//   },
//   extraReducers: (b) => {
//     b.addCase(fetchTopbarData.fulfilled, (s, a) => {
//       s.isMuted = a.payload.notificationSound;
//     });
//   },
// });

// export const { setMuted } = notificationSoundSlice.actions;
// export default notificationSoundSlice.reducer;
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

export const toggleMute = createAsyncThunk(
  "notificationSound/toggle",
  async (_, { dispatch, getState, rejectWithValue }) => {
    const prev = getState().notificationSound.isMuted;
    dispatch(setMuted(!prev));
    try {
      const res = await fetch("/api/topbar/updatenotificationsound", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isMuted: !prev }),
      });
      if (!res.ok) throw new Error();
    } catch {
      dispatch(setMuted(prev));
      return rejectWithValue("Failed to update sound");
    }
  }
);

const notificationSoundSlice = createSlice({
  name: "notificationSound",
  initialState: { isMuted: false },
  reducers: {
    setMuted: (s, a) => {
      s.isMuted = a.payload;
    },
  },
});

export const { setMuted } = notificationSoundSlice.actions;
export default notificationSoundSlice.reducer;