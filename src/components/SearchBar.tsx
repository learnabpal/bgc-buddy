"use client";

import { AthIndex, normaliseSearch } from "@/app/AthenaeumMaster";
import { bridgeSearchIndex } from "@/firebase/Bridge";
import { useFirebaseUid } from "@/firebase/FirebaseApp";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import { Box, IconButton, InputAdornment, TextField } from "@mui/material";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React from "react";




type SearchIndexContextValue = {
	  matches: SearchMatch[],
	  loading: boolean,
	  error: boolean,
	  search: (query: string) => Promise<SearchMatch[]>
};

export type SearchMatch = AthIndex & { id: string };

const SearchIndexContext = React.createContext<SearchIndexContextValue | null>(null);

export const useSearchIndex = () => {
	  const value = React.useContext(SearchIndexContext);
	  if ( /*NOT->*/ ! value) throw "SearchIndexContextMissing";
	  return value;
};

export default function SearchBar({ children }: Readonly<{ children: React.ReactNode }>) {
	  const uid = useFirebaseUid();
	  const pathname = usePathname();
	  const router = useRouter();
	  const searchParams = useSearchParams();
	  const matchCacheRef = React.useRef<SearchMatch[]>([]);
	  const searchedQueryRef = React.useRef<Set<string>>(new Set());
	  const searchLoadRef = React.useRef<Map<string, Promise<SearchMatch[]>>>(new Map());
	  const [ matches, setMatches ] = React.useState<SearchMatch[]>([]);
	  const [ loading, setLoading ] = React.useState(false);
	  const [ error, setError ] = React.useState(false);
	  const inputRef = React.useRef<HTMLInputElement>(null);
	  const routeQuery = pathname === "/search" ? searchParams.get("q") || "" : "";
	  
	  const search = React.useMemo(() => (searchQuery: string): Promise<SearchMatch[]> => {
			 const cachedMatches = matchCacheRef.current.filter(item => item.q.startsWith(searchQuery));
			 if (cachedMatches.length || searchedQueryRef.current.has(searchQuery)) {
					setMatches(cachedMatches);
					setError(false);
					return Promise.resolve(cachedMatches);
			 }
			 const activeSearch = searchLoadRef.current.get(searchQuery);
			 if (activeSearch) return activeSearch;
			 setLoading(true);
			 setError(false);
			 const loadingSearch = bridgeSearchIndex(searchQuery).then(
						response => {
							  const { index, status } = response.data;
							  const resolvedMatches = status === "SUCCESS" ? Object.entries(index).map(([ id, item ]) => ({ ...item, id })) : [];
							  if (status === "SUCCESS") {
									 const existingIds = new Set(matchCacheRef.current.map(item => item.id));
									 matchCacheRef.current = [ ...matchCacheRef.current, ...resolvedMatches.filter(item => /*NOT->*/ ! existingIds.has(item.id)) ];
									 searchedQueryRef.current.add(searchQuery);
							  }
							  setMatches(resolvedMatches);
							  setError(status !== "SUCCESS");
							  setLoading(false);
							  searchLoadRef.current.delete(searchQuery);
							  return resolvedMatches;
						},
						() => {
							  setError(true);
							  setLoading(false);
							  searchLoadRef.current.delete(searchQuery);
							  return [];
						}
			 );
			 searchLoadRef.current.set(searchQuery, loadingSearch);
			 return loadingSearch;
	  }, []);
	  
	  const submitted = () => {
			 const query = normaliseSearch(inputRef.current?.value || "");
			 router.push(query ? `/search?q=${ encodeURIComponent(query) }` : "/search");
	  };
	  
	  const contextValue: SearchIndexContextValue = { matches, loading, error, search };
	  return (
				 <SearchIndexContext.Provider value={ contextValue }>
						<Box sx={ { borderBottom: 1, borderColor: "divider", bgcolor: "background.paper" } }>
							  <Box sx={ { maxWidth: "lg", mx: "auto", px: { xs: 2, sm: 3 }, py: 1.5 } }>
									 <TextField
												key={ `${ pathname }?${ searchParams.toString() }` }
												fullWidth={ true }
												placeholder={ uid ? "Search resources" : "Sign in to search resources" }
												defaultValue={ routeQuery }
												inputRef={ inputRef }
												onKeyDown={ event => event.key === "Enter" && submitted() }
												slotProps={ {
													  input: {
															 endAdornment: <InputAdornment position={ "end" }>
																	<IconButton aria-label={ "Search" } onClick={ submitted } edge={ "end" }>
																		  <SearchOutlinedIcon/>
																	</IconButton>
															 </InputAdornment>
													  }
												} }
									 />
							  </Box>
						</Box>
						{ children }
				 </SearchIndexContext.Provider>
	  );
}
