import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface UiState {
  sidebarOpen: boolean;
  searchOpen: boolean;
  mobileMenuOpen: boolean;
}

const initialState: UiState = {
  sidebarOpen: true,
  searchOpen: false,
  mobileMenuOpen: false,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
    setSearchOpen: (state, action: PayloadAction<boolean>) => { state.searchOpen = action.payload; },
    setMobileMenuOpen: (state, action: PayloadAction<boolean>) => { state.mobileMenuOpen = action.payload; },
  },
});

export const { toggleSidebar, setSearchOpen, setMobileMenuOpen } = uiSlice.actions;
export default uiSlice.reducer;
