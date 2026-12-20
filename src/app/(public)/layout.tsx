"use client";
import { APP_NAME, APP_TAGLINE, AppIcon, BGC_HEX_O, BGC_NAME, DEV_NAME, NAV_ITEMS, UI_TEXTS } from "@/app/AthenaeumMaster";
import { AppThemeModeToggleButton } from "@/components/mui/apx/tsx/AppThemeModeProvider";
import SearchBar from "@/components/SearchBar";
import { useFirebaseAccountModifiers, useFirebaseUid } from "@/firebase/FirebaseApp";
import CloseOutlined from "@mui/icons-material/CloseOutlined";
import LogoutOutlined from "@mui/icons-material/LogoutOutlined";
import MenuOutlined from "@mui/icons-material/MenuOutlined";
import { AppBar, Box, Container, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Stack, Toolbar, Tooltip, Typography } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";




export function Branding({ showAppName = true, showAppLogo = true }) {
	  return (
				 <Box component={ Link } href={ "/" } gap={ 1 } sx={ { whiteSpace: "nowrap", display: "flex", alignItems: "center", color: "inherit", textDecoration: "none" } }>
						{ showAppLogo && <Image src={ AppIcon } alt={ DEV_NAME + " " + BGC_NAME } height={ 48 } style={ { borderRadius: 6 } }/> }
						{ showAppName && <Stack color={ "primary.main" }>
							  <Typography variant={ "h5" }>{ APP_NAME }</Typography>
							  <Typography variant={ "caption" } color={ "text.secondary" }>{ APP_TAGLINE }</Typography>
						</Stack> }
				 </Box>
	  );
}


export default function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
	  const pathname = usePathname();
	  const theme = useTheme();
	  const uid = useFirebaseUid();
	  const { signOut } = useFirebaseAccountModifiers();
	  const [ menuOpen, setMenuOpen ] = React.useState(false);
	  return (
				 <Box sx={ { minHeight: "100vh", bgcolor: "background.default", color: "text.primary" } }>
						<AppBar
								  position={ "sticky" } color={ "transparent" } elevation={ 0 }
								  sx={ { borderBottom: 1, borderColor: "divider", bgcolor: alpha(theme.palette.background.paper, 0.90), backdropFilter: "blur(6px)" } }
						>
							  <Container maxWidth={ "lg" } disableGutters={ true }>
									 <Toolbar sx={ { minHeight: 64, px: 2, py: 1, gap: 2 } }>
											<Branding/>
											<Box sx={ { flexGrow: 1 } }/>
											{ uid && (
													  <Tooltip title={ "Sign out" }>
															 <IconButton aria-label={ "Sign out" } sx={ { p: 0 } } onClick={ () => signOut() } color={ "inherit" }>
																	<LogoutOutlined/>
															 </IconButton>
													  </Tooltip>
											) }
											<Tooltip title={ "Open menu" }>
												  <IconButton aria-label={ "Open menu" } sx={ { p: 0 } } onClick={ () => setMenuOpen(true) } color={ "inherit" }>
														 <MenuOutlined/>
												  </IconButton>
											</Tooltip>
									 </Toolbar>
							  </Container>
						</AppBar>
						<Drawer
								  anchor={ "right" }
								  open={ menuOpen }
								  onClose={ () => setMenuOpen(false) }
								  PaperProps={ { sx: { width: { xs: "85vw", sm: 320 }, maxWidth: 360, bgcolor: "background.paper", borderRight: 1, borderColor: "divider" } } }
						>
							  <Stack direction={ "row" } alignItems={ "center" } justifyContent={ "space-between" } sx={ { px: 2, py: 2 } }>
									 <Branding showAppLogo={ false }/>
									 <IconButton aria-label={ "Close navigation menu" } onClick={ () => setMenuOpen(false) } color={ "inherit" }>
											<CloseOutlined/>
									 </IconButton>
							  </Stack>
							  
							  <Divider/>
							  
							  <List sx={ { p: 1.5 } }>
									 { Object.values(NAV_ITEMS).map((item) => (
												<ListItemButton
														  key={ item.href }
														  component={ Link } href={ item.href } selected={ pathname === item.href } onClick={ () => setMenuOpen(false) }
														  sx={ {
																 mb: 0.5,
																 borderRadius: 2,
																 "&.Mui-selected": {
																		bgcolor: alpha(theme.palette.primary.main, 0.15),
																		color: "primary.main"
																 },
																 "&.Mui-selected:hover": {
																		bgcolor: alpha(theme.palette.primary.main, 0.22)
																 }
														  } }
												>
													  <ListItemIcon sx={ { minWidth: 40, color: pathname === item.href ? "primary.main" : "text.secondary" } }>
															 <item.Icon size={ "small" }/>
													  </ListItemIcon>
													  <ListItemText primary={ item.label } primaryTypographyProps={ { fontWeight: pathname === item.href ? 700 : 500 } }/>
												</ListItemButton>
									 )) }
							  </List>
						</Drawer>
						<SearchBar>
							  <Container component={ "main" } maxWidth={ "lg" } sx={ { minHeight: "85vh", py: { xs: 3, md: 5 }, px: { xs: 2, sm: 3 } } }>
									 { children }
							  </Container>
						</SearchBar>
						<Box component={ "footer" } sx={ { py: 3, borderTop: 1, borderColor: "divider" } }>
							  <Stack sx={ { justifyContent: "center", alignItems: "center", gap: 1 } }>
									 <Branding showAppName={ false }/>
									 <Typography variant={ "subtitle2" } color={ "text.secondary" }>
											{ "Made with ❤️ by " + DEV_NAME }
									 </Typography>
							  </Stack>
						</Box>
				 </Box>
	  );
}

export function Heading({ title, subtitle }) {
	  return (
				 <Box>
						<Typography variant={ "h3" } sx={ { mb: 1 } } color={ BGC_HEX_O }>{ title }</Typography>
						<Typography color={ "text.secondary" }>{ subtitle }</Typography>
				 </Box>
	  );
}
