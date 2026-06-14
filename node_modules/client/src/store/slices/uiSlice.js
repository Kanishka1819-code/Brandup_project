import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    loginModalOpen: false,
    signupModalOpen: false,
    mobileMenuOpen: false,
    activeMegaMenu: null,
    searchQuery: '',
    activeCategory: 'all',
    sidebarOpen: true,
    language: localStorage.getItem('toolnova-lang') || 'en',
  },
  reducers: {
    openLoginModal: (state) => { state.loginModalOpen = true; state.signupModalOpen = false; },
    closeLoginModal: (state) => { state.loginModalOpen = false; },
    openSignupModal: (state) => { state.signupModalOpen = true; state.loginModalOpen = false; },
    closeSignupModal: (state) => { state.signupModalOpen = false; },
    toggleMobileMenu: (state) => { state.mobileMenuOpen = !state.mobileMenuOpen; },
    closeMobileMenu: (state) => { state.mobileMenuOpen = false; },
    setActiveMegaMenu: (state, action) => { state.activeMegaMenu = action.payload; },
    setSearchQuery: (state, action) => { state.searchQuery = action.payload; },
    setActiveCategory: (state, action) => { state.activeCategory = action.payload; },
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
    switchToLogin: (state) => { state.signupModalOpen = false; state.loginModalOpen = true; },
    switchToSignup: (state) => { state.loginModalOpen = false; state.signupModalOpen = true; },
    setLanguage: (state, action) => {
      state.language = action.payload;
      localStorage.setItem('toolnova-lang', action.payload);
    },
  },
});

export const {
  openLoginModal, closeLoginModal,
  openSignupModal, closeSignupModal,
  toggleMobileMenu, closeMobileMenu,
  setActiveMegaMenu, setSearchQuery,
  setActiveCategory, toggleSidebar,
  switchToLogin, switchToSignup,
  setLanguage,
} = uiSlice.actions;

export default uiSlice.reducer;
