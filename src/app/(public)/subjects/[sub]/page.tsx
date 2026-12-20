"use client";

import { Heading } from "@/app/(public)/layout";
import { ArrowBackRoundedIcon, type AthAsset, type AthBuilder, BGC_HEX_O, content, ContentCopyOutlined, DescriptionIcon, download, DownloadIcon, FileIcon, FullscreenIcon, NAV_ITEMS, UI_TEXTS } from "@/app/AthenaeumMaster";
import { COURSES, SUB_MAP, SubKey } from "@/app/BgcMaster";
import DevMarkdown, { ColourScheme } from "@/app/DevMarkdown";
// import { ATHENAEUM_DEMO_CONTENT, ATHENAEUM_DEMO_DATA } from "@/app/dummy";
import SignInRequired from "@/components/SignInRequired";
import { bridgeGetSubjectAsset, bridgeGetSubjectMap } from "@/firebase/Bridge";
import { getStorageDownloadUrl, useFirebaseUid } from "@/firebase/FirebaseApp";
import { Alert, Box, Button, Card, CardActionArea, CardContent, Grid, IconButton, Stack, Typography } from "@mui/material";
import "katex/dist/katex.min.css";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { use } from "react";




export default function SubjectPage({ params }: { params: Promise<{ sub: string }> }) {
	  const { sub } = use(params);
	  const subject = sub as SubKey;
	  const subjectName = SUB_MAP[subject];
	  const uid = useFirebaseUid();
	  const searchParams = useSearchParams();
	  const [ contents, setContents ] = React.useState<Record<string, string>>({});
	  const [ downloads, setDownloads ] = React.useState<Record<string, string>>({});
	  const [ selectedContent, setSelectedContent ] = React.useState<{ asset: AthAsset, builder: AthBuilder } | null>(null);
	  const [ loading, setLoading ] = React.useState(true);
	  const assetCardRefs = React.useRef<Record<string, HTMLDivElement | null>>({});
	  const selectedContentRef = React.useRef<HTMLDivElement>(null);
	  const targetAssetType = searchParams.get("assetType");
	  const targetAssetId = searchParams.get("id");
	  
	  React.useEffect(() => {
			 setLoading(true);
			 setSelectedContent(null);
			 if ( /*NOT->*/ ! subjectName || /*NOT->*/ ! uid) {
					setContents({});
					setDownloads({});
					setLoading(false);
					return;
			 }
			 // const index = cachefy<AthRtdbMap[ "subject" ][ SubKey ]>("subject", (ATHENAEUM_DEMO_DATA.subject[subject] || { [content]: {}, [download]: {} }), subject);
			 // setContents(index.content || {});
			 // setDownloads(index.download || {});
			 // setLoading(false);
			 bridgeGetSubjectMap(subject).then(
						value => {
							  const { content, download, status } = value.data;
							  if (status === "SUCCESS") {
									 setContents(content || {});
									 setDownloads(download || {});
							  }
							  setLoading(false);
						},
						() => setLoading(false)
			 );
	  }, [ subject, subjectName, uid ]);
	  
	  React.useEffect(() => {
			 if (loading || /*NOT->*/ ! targetAssetId || (targetAssetType !== content && targetAssetType !== download)) return;
			 const titles = targetAssetType === content ? contents : downloads;
			 if (titles[targetAssetId]) assetCardRefs.current[`${ targetAssetType }-${ targetAssetId }`]?.scrollIntoView({ behavior: "smooth", block: "center" });
	  }, [ contents, downloads, loading, targetAssetId, targetAssetType ]);
	  
	  const copiedSelectedContent = () => {
			 const copiedContent = selectedContentRef.current?.cloneNode(true) as HTMLDivElement | null;
			 if ( /*NOT->*/ ! copiedContent) return;
			 copiedContent.querySelector("[data-copy-control]")?.remove();
			 copiedContent.querySelectorAll(".katex-mathml").forEach(mathMl => mathMl.remove());
			 const plainText = copiedContent.innerText;
			 const html = `<html><body>${ copiedContent.innerHTML }</body></html>`;
			 if (navigator.clipboard.write && typeof ClipboardItem !== "undefined") {
					window.navigator.clipboard.write([ new ClipboardItem({ "text/html": new Blob([ html ], { type: "text/html" }), "text/plain": new Blob([ plainText ], { type: "text/plain" }) }) ]).then(
							  () => undefined,
							  () => window.navigator.clipboard.writeText(plainText)
					);
					return;
			 }
			 window.navigator.clipboard.writeText(plainText);
	  };

	  // const indexedContents = Object.entries(contents).flatMap(([ id, title ]) => {
	  // 	 const content = ATHENAEUM_DEMO_CONTENT[id];
	  // 	 return content && content.sub === subject ? [ { id, title, content } ] : [];
	  // });
	  
	  if ( /*NOT->*/ ! subjectName) return <Alert severity={ "warning" }>{ "Subject not found." }</Alert>;
	  if ( /*NOT->*/ ! uid) return (
				 <Stack spacing={ 3 }>
						<Button component={ Link } variant={ "text" } href={ NAV_ITEMS.subjects.href } startIcon={ <ArrowBackRoundedIcon/> } sx={ { px: 0, color: BGC_HEX_O, alignSelf: "flex-start" } }>
							  { "All Subjects" }
						</Button>
						<Heading title={ subjectName } subtitle={ UI_TEXTS.subject }/>
						<SignInRequired message={ "Sign in to access resources." }/>
				 </Stack>
	  );
	  if (loading) return <Typography color={ "text.secondary" }>{ "Loading..." }</Typography>;
	  
	  return <Stack spacing={ 3 }>
			 <Button component={ Link } variant={ "text" } href={ NAV_ITEMS.subjects.href } startIcon={ <ArrowBackRoundedIcon/> } sx={ { px: 0, color: BGC_HEX_O, alignSelf: "flex-start" } }>
					{ "All Subjects" }
			 </Button>
			 <Heading title={ subjectName } subtitle={ UI_TEXTS.subject }/>
			 
			 { Object.keys(downloads).length > 0 && <Box>
					<Typography variant={ "h5" } sx={ { mb: 2 } }>{ "Downloads" }</Typography>
					<Grid container spacing={ 2 }>
						  { Object.entries(downloads).map(([ id, title ]) => (
									 <Grid key={ id } ref={ element => {
											assetCardRefs.current[`${ download }-${ id }`] = element;
									 } } size={ { xs: 12, sm: 6, md: 4 } } sx={ { flexGrow: 1 } }>
											<Card variant={ "outlined" } sx={ { height: "100%" } }>
												  <CardActionArea
															 onClick={ () => {
																	bridgeGetSubjectAsset(subject, download, id).then(
																			  value => {
																					 const { status, asset } = value.data;
																					 if (status === "SUCCESS" && asset?.src) {
																							getStorageDownloadUrl(asset.src).then(url => {
																								  window.open(url, "_blank", "noopener,noreferrer");
																							});
																					 }
																			  }
																	);
															 } }
															 sx={ { height: "100%" } }
												  >
														 <CardContent sx={ { display: "flex", alignItems: "center", gap: 2, p: 2 } }>
																<FileIcon color={ "action" }/>
																<Stack sx={ { flex: 1, minWidth: 0 } }>
																	  <Typography sx={ { fontWeight: 600 } }>{ title }</Typography>
																</Stack>
																<DownloadIcon color={ "action" }/>
														 </CardContent>
												  </CardActionArea>
											</Card>
									 </Grid>
						  )) }
					</Grid>
			 </Box> }
			 <Box>
					<Typography variant={ "h5" } sx={ { mb: 2 } }>{ "Content" }</Typography>
					{ Object.keys(contents).length > 0 ?
							  <Grid container spacing={ 2 }>
									 { Object.entries(contents).map(([ id, title ]) => (
												<Grid key={ id } ref={ element => {
													  assetCardRefs.current[`${ content }-${ id }`] = element;
												} } size={ { xs: 12, sm: 6, md: 4 } } sx={ { flexGrow: 1 } }>
													  <Card variant={ "outlined" } sx={ { height: "100%", borderColor: selectedContent?.asset.title === title ? "primary.main" : "divider" } }>
															 <CardActionArea
																		onClick={ () => {
																			  // const selected = cachefy<AthAsset>("content", content, subject, id);
																			  // setSelectedContent(selected);
																			  bridgeGetSubjectAsset(subject, content, id).then(
																						 value => {
																								const { status, asset } = value.data;
																								if (status === "SUCCESS" && asset && value.data.builder) setSelectedContent({ asset, builder: value.data.builder });
																						 }
																			  );
																		} }
																		sx={ { height: "100%" } }
															 >
																	<CardContent sx={ { display: "flex", alignItems: "center", gap: 2, p: 2 } }>
																		  <DescriptionIcon color={ "action" }/>
																		  <Stack sx={ { flex: 1, minWidth: 0 } }>
																				 <Typography sx={ { fontWeight: 600 } }>{ title }</Typography>
																		  </Stack>
																		  <FullscreenIcon color={ "action" }/>
																	</CardContent>
															 </CardActionArea>
													  </Card>
												</Grid>
									 )) }
							  </Grid>
							  : <Typography color={ "text.secondary" }>{ "No content is available." }</Typography>
					}
			 </Box>
			 { selectedContent && <Card variant={ "outlined" }>
					<CardContent ref={ selectedContentRef } sx={ { p: { xs: 2, md: 3 } } }>
						  <Stack direction={ "row" } sx={ { mb: 2 } }>
								 <Stack flexGrow={ 1 }>
										<Typography variant={ "h4" } sx={ { color: ColourScheme.keyword.color } }>{ selectedContent.asset.title }</Typography>
										<Typography variant={ "caption" } color={ "text.secondary" }>{ [ selectedContent.builder.nick, COURSES[selectedContent.builder.crs]?.titles?.abbr, selectedContent.builder.email ].filter(Boolean).join(" | ") }</Typography>
								 </Stack>
								 <IconButton data-copy-control={ "true" } aria-label={ "Copy formatted content" } onClick={ copiedSelectedContent }>
										<ContentCopyOutlined/>
								 </IconButton>
						  </Stack>
						  <Box sx={ { height: 2, width: "100%", backgroundColor: ColourScheme.keyword.color, borderRadius: 1 } }/>
						  <DevMarkdown text={ selectedContent.asset.src }/>
					</CardContent>
			 </Card> }
	  </Stack>;
}
