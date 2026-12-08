// // store/topbar/timezonesSlice.js
// import { createSlice, createSelector } from "@reduxjs/toolkit";
// import moment from "moment-timezone";
// import ct from "countries-and-timezones";
// import { fetchTopbarData } from "./topbarThunks";

// const timezonesSlice = createSlice({
//   name: "timezones",
//   initialState: { zones: [] }, // raw strings only, e.g. "Asia/Kolkata"
//   reducers: {},
//   extraReducers: (b) => {
//     b.addCase(fetchTopbarData.fulfilled, (s, a) => {
//       s.zones = a.payload.timezones;
//     });
//   },
// });

// export default timezonesSlice.reducer;

// // Derived data (city, country, abbreviation) is computed here, not stored.
// export const selectEnrichedTimezones = createSelector(
//   (state) => state.timezones.zones,
//   (zones) =>
//     zones.map((zone) => {
//       const m = moment().tz(zone);
//       const parts = zone.split("/");
//       const city = parts.pop()?.replace(/_/g, " ") || zone;
//       const region = parts.join(" / ");
//       const abbr = m.format("z");
//       const offset = m.format("Z");

//       const tzInfo = ct.getTimezone(zone);
//       const country = tzInfo?.countries?.length
//         ? ct.getCountry(tzInfo.countries[0])?.name || region
//         : region || "—";

//       return {
//         zone,
//         city,
//         country,
//         abbr,
//         offset,
//         searchKey: `${zone} ${city} ${country} ${abbr}`.toLowerCase(),
//       };
//     })
// );

import { createSlice, createSelector } from "@reduxjs/toolkit";
import moment from "moment-timezone";
import ct from "countries-and-timezones";

const timezonesSlice = createSlice({
  name: "timezones",
  initialState: { zones: [] }, // raw strings, e.g. "Asia/Kolkata"
  reducers: {},
});

export default timezonesSlice.reducer;

// City, country and abbreviation are derived here, not stored
export const selectEnrichedTimezones = createSelector(
  (state) => state.timezones.zones,
  (zones) =>
    zones.map((zone) => {
      const m = moment().tz(zone);
      const parts = zone.split("/");
      const city = parts.pop()?.replace(/_/g, " ") || zone;
      const region = parts.join(" / ");
      const abbr = m.format("z");
      const offset = m.format("Z");

      const tzInfo = ct.getTimezone(zone);
      const country = tzInfo?.countries?.length
        ? ct.getCountry(tzInfo.countries[0])?.name || region
        : region || "—";

      return {
        zone,
        city,
        country,
        abbr,
        offset,
        searchKey: `${zone} ${city} ${country} ${abbr}`.toLowerCase(),
      };
    })
);