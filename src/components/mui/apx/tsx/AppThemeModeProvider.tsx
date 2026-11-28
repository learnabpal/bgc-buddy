"use client";

import { APP_NAME, BGC_HEX_M, BGC_HEX_O } from "@/app/AthenaeumMaster";
import DarkModeOutlined from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlined from "@mui/icons-material/LightModeOutlined";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { amber, common, deepOrange, green, grey, lightBlue, red } from "@mui/material/colors";
import CssBaseline from "@mui/material/CssBaseline";
import IconButton from "@mui/material/IconButton";
import { alpha, createTheme, Theme, ThemeProvider } from "@mui/material/styles";
import Tooltip from "@mui/material/Tooltip";
import React from "react";




export type ThemeMode = "dark" | "light";


const createAppTheme = (mode: ThemeMode): Theme => {
	  const isDark = mode === "dark";
	  const pri = BGC_HEX_O;
	  const sec = BGC_HEX_M;
	  return createTheme({
			 palette: {
					mode,
					primary: { main: pri, contrastText: common.white },
					secondary: { main: sec, contrastText: common.white },
					success: { main: isDark ? green[400] : green[700] },
					info: { main: isDark ? lightBlue[300] : lightBlue[800] },
					warning: { main: isDark ? amber[300] : amber[800] },
					error: { main: isDark ? red[400] : red[800] },
					background: { default: isDark ? common.black : grey[50], paper: isDark ? grey[900] : common.white },
					text: { primary: isDark ? grey[100] : grey[900], secondary: isDark ? grey[300] : grey[700], disabled: grey[500] },
					divider: isDark ? alpha(pri, 0.2) : alpha(pri, 0.15)
			 },
			 typography: {
					fontFamily: `"Roboto", "Arial", sans-serif`,
					fontSize: 13,
					fontWeightLight: 300,
					fontWeightRegular: 400,
					fontWeightMedium: 600,
					fontWeightBold: 800,
					h1: { fontSize: 40, fontWeight: 900, letterSpacing: "-0.04em" },
					h2: { fontSize: 32, fontWeight: 900, letterSpacing: "-0.03em" },
					h3: { fontSize: 27, fontWeight: 800 },
					h4: { fontSize: 23, fontWeight: 800 },
					h5: { fontSize: 19, fontWeight: 800 },
					h6: { fontSize: 16, fontWeight: 800 },
					caption: { fontFamily: `"Roboto Condensed", "Arial", sans-serif`, fontWeight: 600, letterSpacing: 0.5 },
					body1: { fontFamily: `"Roboto Condensed", "Arial", sans-serif`, fontWeight: 400 },
					body2: { fontFamily: `"Roboto Condensed", "Arial", sans-serif`, fontSize: 12 },
					subtitle1: { fontSize: 15, fontWeight: 600 }
			 },
			 shape: { borderRadius: 3 },
			 components: {
					MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: "none", borderRadius: 8 } } },
					MuiCard: { defaultProps: { variant: "outlined" }, styleOverrides: { root: { borderColor: alpha(isDark ? sec : sec, 0.18), borderRadius: 16 } } },
					MuiButton: { defaultProps: { variant: "contained", color: "secondary", sx: { color: "primary.main" } }, styleOverrides: { root: { textTransform: "none", fontWeight: 700, borderRadius: 8, padding: "9px 18px" } } },
					MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 8 } } },
					MuiChip: { styleOverrides: { root: { fontWeight: 700 } } }
			 }
	  });
};

type ThemeContextValue = { mode: ThemeMode; toggle: () => void };

const AppThemeContext = React.createContext<ThemeContextValue | null>(null);

export const useAppThemeMode = (): ThemeContextValue => {
	  const context = React.useContext(AppThemeContext);
	  if (context === null) throw new Error("useAppThemeMode must be used within AppThemeModeProvider.");
	  return context;
};

export default function AppThemeModeProvider({ children }: { children: React.ReactNode }) {
	  const [ mode, setMode ] = React.useState<ThemeMode>("dark");
	  React.useEffect(() => {
			 try {
					const stored = window.localStorage.getItem("athenaeum-theme");
					if (stored === "dark" || stored === "light") setMode(stored);
			 } catch (error) {
					console.warn(APP_NAME + " could not read the saved theme preference.", error);
			 }
	  }, []);
	  const toggle = React.useCallback(() => {
			 setMode((current) => {
					const next: ThemeMode = current === "dark" ? "light" : "dark";
					try {
						  window.localStorage.setItem("athenaeum-theme", next);
					} catch (error) {
						  console.warn(APP_NAME + " could not save the theme preference.", error);
					}
					return next;
			 });
	  }, []);
	  const theme = React.useMemo(() => createAppTheme(mode), [ mode ]);
	  const contextValue = React.useMemo(() => ({ mode, toggle }), [ mode, toggle ]);
	  return <AppRouterCacheProvider>
			 <AppThemeContext.Provider value={ contextValue }>
					<ThemeProvider theme={ theme }>
						  <CssBaseline/>
						  { children }
					</ThemeProvider>
			 </AppThemeContext.Provider>
	  </AppRouterCacheProvider>;
}

export function AppThemeModeToggleButton() {
	  const { mode, toggle } = useAppThemeMode();
	  return <Tooltip title={ "Toggle colour theme" }>
			 <IconButton onClick={ toggle } color={ "inherit" } aria-label={ "Toggle colour theme" }>
					{ mode === "dark" ? <LightModeOutlined/> : <DarkModeOutlined/> }
			 </IconButton>
	  </Tooltip>;
}
