// import { combineReducers, configureStore } from '@reduxjs/toolkit';
// import themeReducer from './themeslice';
// import networksReducer from './networkslice';

// const rootReducer = combineReducers({
//   theme: themeReducer,
//   networks: networksReducer,
// });

// export const makeStore = (preloadedState) =>
//   configureStore({ reducer: rootReducer, preloadedState });
// import { combineReducers, configureStore } from '@reduxjs/toolkit';
// import themeReducer from './themeslice';
// import networksReducer from './networkslice';

// // new topbar slices
// import topbarReducer from './topbar/topbarSlice';
// import notificationsReducer from './topbar/notificationsslice';
// import notificationSoundReducer from './topbar/notificationsoundslice';
// import stickyNotesReducer from './topbar/stickynotesslice';
// import timezonesReducer from './topbar/timezonesslice';

// const rootReducer = combineReducers({
//   theme: themeReducer,
//   networks: networksReducer,

//   topbar: topbarReducer,                     // status/error of the combined fetch
//   notifications: notificationsReducer,
//   notificationSound: notificationSoundReducer,
//   stickyNotes: stickyNotesReducer,
//   timezones: timezonesReducer,
// });

// export const makeStore = (preloadedState) =>
//   configureStore({ reducer: rootReducer, preloadedState });
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import themeReducer from './themeslice';
import networksReducer from './networkslice';
import collections from './collectionsSlice'; // new
import notificationsReducer from './topbar/notificationsslice';
import notificationSoundReducer from './topbar/notificationsoundslice';
import stickyNotesReducer from './topbar/stickynotesslice';
import timezonesReducer from './topbar/timezonesslice';
import profileImageReducer from './topbar/profileimageslice';

const rootReducer = combineReducers({
  theme: themeReducer,
  networks: networksReducer,
  collections: collections,
  notifications: notificationsReducer,
  notificationSound: notificationSoundReducer,
  stickyNotes: stickyNotesReducer,
  timezones: timezonesReducer,
  profileImage: profileImageReducer,
});

export const makeStore = (preloadedState) =>
  configureStore({ reducer: rootReducer, preloadedState });