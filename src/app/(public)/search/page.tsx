"use client";

import { Heading } from "@/app/(public)/layout";
import { normaliseSearch, MenuBookOutlinedIcon, FileIcon } from "@/app/AthenaeumMaster";
import SignInRequired from "@/components/SignInRequired";
import { useSearchIndex } from "@/components/SearchBar";
import { useFirebaseUid } from "@/firebase/FirebaseApp";
import { Alert, Card, CardActionArea, CardContent, Grid, Stack, Typography } from "@mui/material";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React from "react";




export default function SearchPage() {
	  const uid = useFirebaseUid();
	  const searchParams = useSearchParams();
	  const { matches, loading, error, search } = useSearchIndex();
	  const query = normaliseSearch(searchParams.get("q") || "");
	  
	  React.useEffect(() => {
			 if (uid && query) search(query);
	  }, [ uid, query, search ]);
	  
	  if ( /*NOT->*/ ! uid) return <Stack spacing={ 3 }>
			 <Heading title={ "Search" } subtitle={ "Find resources by title." }/>
			 <SignInRequired message={ "Sign in to search resources." }/>
	  </Stack>;
	  
	  return <Stack spacing={ 3 }>
			 <Heading title={ "Search" } subtitle={ "Find resources by title." }/>
			 { query && loading && <Typography color={ "text.secondary" }>{ "Loading search index..." }</Typography> }
			 { query && error && <Alert severity={ "error" }>{ "Search could not be loaded. Please try again." }</Alert> }
			 { query && /*NOT->*/ ! loading && /*NOT->*/ ! error && <>
					<Typography color={ "text.secondary" }>{ `${ matches.length } result${ matches.length === 1 ? "" : "s" } for “${ query }”.` }</Typography>
					{ matches.length > 0 ? <Grid container spacing={ 2 }>
						  { matches.map(({ id, s, k, t }) => {
								 const Icon = k === "content" ? MenuBookOutlinedIcon : FileIcon;
								 return <Grid key={ id } size={ { xs: 12, sm: 6, md: 4 } } sx={ { flexGrow: 1 } }>
										<Card variant={ "outlined" } sx={ { height: "100%" } }>
											  <CardActionArea component={ Link } href={ `/subjects/${ s }?assetType=${ k }&id=${ id }` } sx={ { height: "100%" } }>
													 <CardContent sx={ { display: "flex", alignItems: "center", gap: 2, p: 2 } }>
															<Icon color={ "action" }/>
															<Stack sx={ { flex: 1, minWidth: 0 } }>
																  <Typography>{ t }</Typography>
																  <Typography variant={ "caption" } color={ "text.secondary" } textTransform={ "capitalize" }>{ k }</Typography>
															</Stack>
													 </CardContent>
											  </CardActionArea>
										</Card>
								 </Grid>;
						  }) }
					</Grid> : <Typography color={ "text.secondary" }>{ "No matching titles were found." }</Typography> }
			 </> }
	  </Stack>;
}
