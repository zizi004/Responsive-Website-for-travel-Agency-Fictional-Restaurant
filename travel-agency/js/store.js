/* ============================================================
   Zi’s Voyages — store.js (shared localStorage helpers)
   Every read/write is wrapped in try/catch with in-memory fallback.
   State: profile, saved countries, saved experiences,
   itinerary items, bookings.
   ============================================================ */
(function () {
  "use strict";
  const mem = {};
  function get(k, fb) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return k in mem ? mem[k] : fb; } }
  function set(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* in-memory only */ } }
  const K = { profile: "zis-voyages_profile", countries: "zis-voyages_saved_countries", experiences: "zis-voyages_saved_experiences", itinerary: "zis-voyages_itinerary", bookings: "zis-voyages_bookings" };
  const defaultProfile = () => ({ name: "Explorer", email: "", homeCountry: "", styles: [] });
  window.ZisStore = {
    getProfile() { return Object.assign(defaultProfile(), get(K.profile, {})); },
    setProfile(p) { set(K.profile, Object.assign(defaultProfile(), p)); },
    savedCountries() { return get(K.countries, []); },
    isCountrySaved(slug) { return this.savedCountries().includes(slug); },
    toggleCountry(slug) { const a = this.savedCountries(); const i = a.indexOf(slug); if (i >= 0) a.splice(i, 1); else a.push(slug); set(K.countries, a); return a.includes(slug); },
    savedExperiences() { return get(K.experiences, []); }, // [{countrySlug, name}]
    isExperienceSaved(slug, name) { return this.savedExperiences().some((e) => e.countrySlug === slug && e.name === name); },
    toggleExperience(slug, name) { const a = this.savedExperiences(); const i = a.findIndex((e) => e.countrySlug === slug && e.name === name); if (i >= 0) a.splice(i, 1); else a.push({ countrySlug: slug, name }); set(K.experiences, a); return this.isExperienceSaved(slug, name); },
    itinerary() { return get(K.itinerary, []); }, // [{countrySlug, countryName, name, durationHrs, image, kind}] kind: experience|pass
    addToItinerary(item) { const a = this.itinerary(); if (!a.some((x) => x.countrySlug === item.countrySlug && x.name === item.name)) a.push(item); set(K.itinerary, a); return a; },
    setItinerary(a) { set(K.itinerary, a); },
    bookings() { return get(K.bookings, []); },
    addBooking(b) { const a = this.bookings(); a.unshift(b); set(K.bookings, a); return a; },
    setBookings(a) { set(K.bookings, a); },
    counts() { return { countries: this.savedCountries().length, itinerary: this.itinerary().length, bookings: this.bookings().length }; }
  };
})();
