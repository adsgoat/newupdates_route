// // // store/topbar/notificationsSlice.js
// // import { createSlice } from "@reduxjs/toolkit";
// // import { fetchTopbarData, refreshNotifications } from "./topbarThunks";

// // const notificationsSlice = createSlice({
// //   name: "notifications",
// //   initialState: { items: {} }, // { Category: [ ... ] }
// //   reducers: {
// //     setNotifications: (s, a) => {
// //       s.items = a.payload || {};
// //     },
// //   },
// //   extraReducers: (b) => {
// //     b.addCase(fetchTopbarData.fulfilled, (s, a) => {
// //       s.items = a.payload.notifications;
// //     }).addCase(refreshNotifications.fulfilled, (s, a) => {
// //       s.items = a.payload;
// //     });
// //   },
// // });

// // export const { setNotifications } = notificationsSlice.actions;
// // export default notificationsSlice.reducer;

// // lib/store/topbar/notificationsslice.js
// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import { fetchTopbarData, refreshNotifications } from "./topbarThunks"; // match your real file name

// // Mark ONE notification as seen (optimistic)
// export const markNotificationSeen = createAsyncThunk(
//   "notifications/markSeen",
//   async ({ category, item }, { dispatch, getState, rejectWithValue }) => {
//     const snapshot = getState().notifications.items; // for rollback

//     dispatch(removeNotification({ category, item })); // 1. Redux first

//     try {
//       const res = await fetch("/api/topbar/notificationview", { // 2. then DB
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ key: category, item }),
//       });
//       if (!res.ok) throw new Error();
//     } catch {
//       dispatch(setNotifications(snapshot)); // 3. failed, roll back
//       return rejectWithValue("Could not mark as seen");
//     }
//   }
// );

// // Mark ALL notifications as seen (optimistic)
// export const markAllSeen = createAsyncThunk(
//   "notifications/markAllSeen",
//   async (_, { dispatch, getState, rejectWithValue }) => {
//     const snapshot = getState().notifications.items;

//     dispatch(setNotifications({})); // 1. clear in Redux

//     try {
//       const res = await fetch("/api/topbar/markallnotifications", { // 2. DB
//         method: "PUT",
//       });
//       if (!res.ok) throw new Error();
//     } catch {
//       dispatch(setNotifications(snapshot)); // 3. roll back
//       return rejectWithValue("Failed to mark all as seen");
//     }
//   }
// );

// const notificationsSlice = createSlice({
//   name: "notifications",
//   initialState: { items: {} }, // { Category: [ ... ] }
//   reducers: {
//     setNotifications: (s, a) => {
//       s.items = a.payload || {};
//     },
//     removeNotification: (s, { payload: { category, item } }) => {
//       s.items[category] = (s.items[category] || []).filter((n) =>
//         item?.id && n?.id
//           ? n.id !== item.id
//           : !(
//               n?.message === item?.message &&
//               n?.date === item?.date &&
//               n?.title === item?.title
//             )
//       );
//     },
//   },
//   extraReducers: (b) => {
//     b.addCase(fetchTopbarData.fulfilled, (s, a) => {
//       s.items = a.payload.notifications;
//     }).addCase(refreshNotifications.fulfilled, (s, a) => {
//       s.items = a.payload;
//     });
//   },
// });

// export const { setNotifications, removeNotification } = notificationsSlice.actions;
// export default notificationsSlice.reducer;
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { refreshNotifications } from "./topbarThunks";

// Mark ONE as seen: Redux first, then DB, roll back on failure
export const markNotificationSeen = createAsyncThunk(
  "notifications/markSeen",
  async ({ category, item }, { dispatch, getState, rejectWithValue }) => {
    const snapshot = getState().notifications.items;
    dispatch(removeNotification({ category, item }));
    try {
      const res = await fetch("/api/topbar/notificationview", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: category, item }),
      });
      if (!res.ok) throw new Error();
    } catch {
      dispatch(setNotifications(snapshot));
      return rejectWithValue("Could not mark as seen");
    }
  }
);

// Mark ALL as seen
export const markAllSeen = createAsyncThunk(
  "notifications/markAllSeen",
  async (_, { dispatch, getState, rejectWithValue }) => {
    const snapshot = getState().notifications.items;
    dispatch(setNotifications({}));
    try {
      const res = await fetch("/api/topbar/markallnotifications", { method: "PUT" });
      if (!res.ok) throw new Error();
    } catch {
      dispatch(setNotifications(snapshot));
      return rejectWithValue("Failed to mark all as seen");
    }
  }
);

const notificationsSlice = createSlice({
  name: "notifications",
  initialState: { items: {} },
  reducers: {
    setNotifications: (s, a) => {
      s.items = a.payload || {};
    },
    removeNotification: (s, { payload: { category, item } }) => {
      s.items[category] = (s.items[category] || []).filter((n) =>
        item?.id && n?.id
          ? n.id !== item.id
          : !(
              n?.message === item?.message &&
              n?.date === item?.date &&
              n?.title === item?.title
            )
      );
    },
  },
  extraReducers: (b) => {
    b.addCase(refreshNotifications.fulfilled, (s, a) => {
      s.items = a.payload;
    });
  },
});

export const { setNotifications, removeNotification } = notificationsSlice.actions;
export default notificationsSlice.reducer;