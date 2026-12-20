"use client";

import type { AssetKey, AssetType, AthAsset, AthBuilder, DownloadType } from "@/app/AthenaeumMaster";
import { ASSET_MAP, ASSET_TYPES, DL_TYPES, EXTS, leveller, MAX_FILE_BYTES, MAX_FILE_MB } from "@/app/AthenaeumMaster";
import { COURSES, getCourseSubs, prx, sortByValue, SPCL_MAP, SUB_MAP, SubKey } from "@/app/BgcMaster";
import DevMarkdown from "@/app/DevMarkdown";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { useWipView } from "@/components/mui/apx/tsx/WiPView";
import { AthAssetUploadResult, bridgeAdminAddNewBuilder, bridgeAdminCheck, bridgeOnboardingBuilderGET, bridgePushAsset, bridgeUploadFiles } from "@/firebase/Bridge";
import { useFirebaseAccountModifiers, useFirebaseUid } from "@/firebase/FirebaseApp";
import AddIcon from "@mui/icons-material/Add";
import ContentCopyOutlined from "@mui/icons-material/ContentCopyOutlined";
import DeleteIcon from "@mui/icons-material/Delete";
import KeyboardDoubleArrowDownRoundedIcon from "@mui/icons-material/KeyboardDoubleArrowDownRounded";
import KeyboardDoubleArrowUpRoundedIcon from "@mui/icons-material/KeyboardDoubleArrowUpRounded";
import { Box, Button, Chip, Fab, IconButton, Paper, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import "@uiw/react-markdown-preview/markdown.css";
import MDEditor from "@uiw/react-md-editor";
import "@uiw/react-md-editor/markdown-editor.css";
import React from "react";




const GEN_AI_PROMPT = `Generate structured educational Markdown content. Follow these rules strictly:

- Use proper Markdown headings, paragraphs, bold, italics, lists and tables.
- Use UK spellings all throughout the content.
- Inline mathematics: use \`\\( ... \\)\` exclusively.
- Display mathematics: use \`\\[ ... \\]\` exclusively, with delimiters on separate lines.
- Never use \`$\` or \`$$\` as mathematical delimiters.
- Preserve all LaTeX backslashes, braces, subscripts and superscripts.
- Inline code: use single backticks, e.g. \`int count = 10;\`.
- Block code: use triple backticks with the correct language identifier, e.g. \` \`\`\`java \`, \` \`\`\`javascript \` or \` \`\`\`python \`.
- Never represent code as plain text or use inline code for multi-line code.
- Ensure code is complete, syntactically correct and properly indented.

Examples:

Inline mathematics: \\(A\_{m \\times n}\\)

Display mathematics:

\\[ A = \\begin{bmatrix} 1 & 2 \\\\ 3 & 4 \\end{bmatrix} \\]

Inline code: \`System.out.println("Hello");\`

Block code:

\`\`\`java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello");
    }
}
\`\`\`

Return ONLY the generated RAW Markdown content in WritingBlock. Do not include introductory commentary, explanations or closing remarks.`;


/* Helper for URL validation */
const validateUrl = (rawUrl: string) => {
	  try {
			 const parsed = new URL(rawUrl.trim());
			 return (parsed.protocol === "https:" || parsed.protocol === "http:") && /*TRUTHY->*/ !! parsed.hostname;
	  } catch {
			 return false;
	  }
};

const isValidFile = (file: File) => {
	  const name = file.name.toLowerCase();
	  return EXTS.some((ext) => name.endsWith(ext));
};

const handleFilesValidate = (files: FileList | File[], onValidated: (files: File[]) => void) => {
	  if ( /*TRUTHY->*/ !! files) {
			 files = Array.from(files);
			 const validFiles = files.filter(file => file.size <= MAX_FILE_BYTES).filter(isValidFile);
			 const rejectedFiles = files.filter(file =>  /*NOT->*/ ! validFiles.includes(file));
			 if (rejectedFiles.length) {
					alert(`Maximum file size is ${ MAX_FILE_MB } MB. Rejected: ${ rejectedFiles.map(file => file.name).join(", ") }`);
			 }
			 if (validFiles.length > 0) {
					onValidated(validFiles);
			 }
	  }
};


const CONTENT_MODES = [ "paste", "author" ] as const;
type ContentMode = typeof CONTENT_MODES[ number ];
const praxisAssetKey: AssetKey = "xxx";


function BuilderProfile({ builder }: { builder: AthBuilder }) {
	  const { signOut } = useFirebaseAccountModifiers();
	  const course = builder.crs && COURSES[builder.crs].titles.full;
	  const specialisation = builder.spcl ? SPCL_MAP[builder.spcl] : undefined;
	  const { level, nextAt } = leveller(builder);
	  return (
				 <Paper variant={ "outlined" } sx={ { p: 2, backgroundColor: "secondary.main" } }>
						{/* <Stack direction={ { xs: "column", sm: "row" } } spacing={ 2 } justifyContent={ "space-between" }>
							   <Stack>
									 <Typography variant={ "h5" } color={ "primary" }>{ builder.nick || builder.email }</Typography>
									 <Typography variant={ "body2" }>{ builder.email }</Typography>
									 <Typography variant={ "body2" }>{ builder.bgcId }</Typography>
									 { course && <Stack spacing={ 0.25 }>
											<Typography variant={ "body2" }>{ course }</Typography>
											{ specialisation && <Typography variant={ "body2" }>{ specialisation }</Typography> }
									 </Stack> }
							  </Stack>
							  <Stack alignItems={ { sm: "flex-end" } }>
									 <Typography variant={ "h5" } color={ "primary" }>{ `Level ${ level }` }</Typography>
									 <Typography variant={ "h6" }>{ `Content ${ builder.content || 0 }` }</Typography>
									 <Typography variant={ "h6" }>{ `Downloads ${ builder.download || 0 }` }</Typography>
							  </Stack>
						</Stack>*/ }
						<Stack alignItems={ "center" } textAlign={ "center" }>
							  <Typography variant={ "h4" } color={ "primary" }>{ builder.nick || builder.email }</Typography>
							  <Typography variant={ "h6" } color={ "primary" }>{ `Level ${ level }` }</Typography>
							  <Typography variant={ "h6" } fontSize={ 12 } sx={ { opacity: 0.75 } }>{ `Next level at ${ nextAt } contributions` }</Typography>
							  <Typography variant={ "h6" } fontSize={ 12 }>{ `Contents ${ builder.content || 0 }` }</Typography>
							  <Typography variant={ "h6" } fontSize={ 12 }>{ `Downloads ${ builder.download || 0 }` }</Typography>
						</Stack>
						<Stack alignItems={ "flex-end" } sx={ { position: "relative", bottom: -12 } }>
							  <Typography
										 variant={ "h6" } style={ { textDecoration: "underline" } } sx={ { cursor: "pointer", fontSize: 12, color: "text.secondary", py: 1, opacity: 0.75 } }
										 onClick={ () => signOut() }
							  >
									 { "Sign out" }
							  </Typography>
						</Stack>
				 </Paper>
	  );
}


function BuilderForms({ meta }: { meta: AthBuilder }) {
	  const { crs, bgcId } = meta;
	  const subjectPairs: [ SubKey, string ][] = crs ? getCourseSubs(crs) : Object.entries(SUB_MAP) as [ SubKey, string ][];
	  const inputSectionRef = React.useRef<HTMLDivElement>(null);
	  const submitSectionRef = React.useRef<HTMLDivElement>(null);
	  const [ submitVisible, setSubmitVisible ] = React.useState(false);
	  const [ assetType, setAssetType ] = React.useState<AssetType>("content");
	  const [ subKey, setSubKey ] = React.useState<SubKey>("");
	  const [ astKey, setAstKey ] = React.useState<AssetKey>("");
	  const effectiveAstKey = subKey === prx ? praxisAssetKey : astKey;
	  
	  const { setUi, close, open, WiPView } = useWipView();
	  
	  /* Content Form State */
	  const [ contentMode, setContentMode ] = React.useState<ContentMode>("paste");
	  const [ contentTitle, setContentTitle ] = React.useState("");
	  const [ content, setContent ] = React.useState("");
	  
	  /* Download Form State */
	  const [ downloadType, setDownloadType ] = React.useState<DownloadType>("file");
	  const [ selectedFiles, setSelectedFiles ] = React.useState<File[]>([]);
	  const [ urlPairs, setUrlPairs ] = React.useState<(AthAssetUploadResult & { readonly?: boolean })[]>([ { title: "", url: "" } ]);
	  
	  React.useEffect(() => {
			 const updatedSubmitVisibility = () => {
					const submitBounds = submitSectionRef.current?.getBoundingClientRect();
					setSubmitVisible(Boolean(submitBounds && submitBounds.top <= window.innerHeight && submitBounds.bottom >= 0));
			 };
			 window.addEventListener("scroll", updatedSubmitVisibility, { passive: true });
			 updatedSubmitVisibility();
			 return () => window.removeEventListener("scroll", updatedSubmitVisibility);
	  }, []);
	  const isContentValid = subKey && effectiveAstKey && contentTitle.trim() && content.trim();
	  
	  const isDownloadValid = subKey && effectiveAstKey && (
				 // downloadType === "file"
				 // 		? (selectedFiles.length > 0 && selectedFiles.every(isValidFile))
				 // 		:
				 (urlPairs.length > 0 && urlPairs.every((p) => p.title.trim() && (p.readonly ? Boolean(p.url.trim()) : validateUrl(p.url))))
				 && (downloadType !== "file" || selectedFiles.length === 0)
	  );
	  
	  
	  const updateSelectedFiles = (files: File[]) => {
			 setSelectedFiles(prevState => Array.from(new Set([ ...prevState, ...files ])));
	  };
	  
	  const handleReset = () => {
			 setSubKey("");
			 setAstKey("");
			 setContentTitle("");
			 setContent("");
			 setSelectedFiles([]);
			 setUrlPairs([ { title: "", url: "" } ]);
			 close();
	  };
	  
	  const noKey = (/*NOT->*/ ! subKey || /*NOT->*/ ! effectiveAstKey);
	  const invalidUploadables = selectedFiles.length < 1 || noKey ||  /*NOT->*/ ! selectedFiles.every(isValidFile);
	  
	  const handleUpload = () => {
			 if (invalidUploadables) return;
			 open();
			 setUi("Uploading files...", false);
			 bridgeUploadFiles(selectedFiles).then(
						value => {
							  const { results, status } = value.data;
							  if (status === "SUCCESS" && results?.length) {
									 setUrlPairs(prevState => {
											const newState = [ ...prevState ];
											results.forEach(({ url, title }) => {
												  const existingIndex = newState.findIndex(p => p.url === url);
												  if (existingIndex !== -1) {
														 newState[existingIndex] = { url, title, readonly: true };
												  } else {
														 newState.push({ url, title, readonly: true });
												  }
											});
											return newState;
									 });
									 setSelectedFiles([]);
									 setUi("Files uploaded successfully");
									 setDownloadType("url");
							  } else {
									 setUi("File upload failed");
							  }
						},
						error => setUi(error?.message || "File upload failed")
			 );
	  };
	  
	  const handleSubmit = () => {
			 if (noKey || /*NOT->*/ ! bgcId) return;
			 switch (assetType) {
					case "content": {
						  if (/*NOT->*/ ! isContentValid) return;
						  open();
						  setUi("Submitting...", false);
						  const assets: AthAsset[] = [ { sub: subKey, ast: effectiveAstKey, bgcId, title: contentTitle.trim(), src: content } ];
						  bridgePushAsset(assetType, assets).then(
									 value => handleReset(),
									 error => setUi(error?.message || "Submission failed")
						  );
						  break;
					}
					case "download": {
						  if (/*NOT->*/ ! isDownloadValid) return;
						  open();
						  setUi("Submitting...", false);
						  const assets: AthAsset[] = urlPairs.map(({ title, url }) => ({ sub: subKey, ast: effectiveAstKey, bgcId, title: title.trim(), src: url.trim() }));
						  bridgePushAsset(assetType, assets).then(
									 value => handleReset(),
									 error => setUi(error?.message || "Submission failed")
						  );
						  break;
					}
			 }
	  };
	  const selectedSubject = (key: SubKey) => {
			 const nextSubKey = subKey === key ? "" : key;
			 setSubKey(nextSubKey);
			 if (nextSubKey === prx) setAstKey(praxisAssetKey);
	  };
	  
	  
	  return (
				 <>
						<WiPView/>
						<Stack ref={ inputSectionRef } spacing={ 3 }>
							  {/* Mode Selector */ }
							  <Box sx={ { display: "flex", justifyContent: "center" } }>
									 <ToggleButtonGroup
												value={ assetType }
												exclusive
												onChange={ (_, newAssetType: AssetType | null) => ( /*TRUTHY->*/ !! newAssetType) && setAssetType(newAssetType) }
												color={ "primary" }
									 >
											{ ASSET_TYPES.map((m) => (
													  <ToggleButton key={ m } value={ m } sx={ { px: 4, textTransform: "capitalize" } }>{ m }</ToggleButton>
											)) }
									 </ToggleButtonGroup>
							  </Box>
							  
							  {/* Common Subject and Asset Selection */ }
							  <Box>
									 <Typography variant={ "body2" } color={ "text.secondary" } sx={ { mb: 1 } }>{ "Subject *" }</Typography>
									 <Stack direction={ "row" } spacing={ 1 } useFlexGap flexWrap={ "wrap" }>
											{ subjectPairs.map(([ key, value ]) => (
													  <Chip
																 key={ key }
																 label={ <Typography variant={ "inherit" } color={ subKey === key ? "primary" : "default" }>{ value }</Typography> }
																 clickable
																 color={ subKey === key ? "secondary" : "default" }
																 variant={ subKey === key ? "filled" : "outlined" }
																 onClick={ () => selectedSubject(key) }
													  />
											)) }
									 </Stack>
							  </Box>
							  { subKey !== prx && <Box>
									 <Typography variant={ "body2" } color={ "text.secondary" } sx={ { mb: 1 } }>{ "Asset *" }</Typography>
									 <Stack direction={ "row" } spacing={ 1 } useFlexGap flexWrap={ "wrap" }>
											{ Object.entries(ASSET_MAP).map(([ key, value ]) => (
													  <Chip
																 key={ key }
																 label={ <Typography variant={ "inherit" } color={ astKey === key ? "primary" : "default" }>{ value }</Typography> }
																 clickable
																 color={ astKey === key ? "secondary" : "default" }
																 variant={ astKey === key ? "filled" : "outlined" }
																 onClick={ () => setAstKey(astKey === key ? "" : key) }
													  />
											)) }
									 </Stack>
							  </Box> }
							  
							  {/* Mode-Specific Forms */ }
							  { assetType === "content" && (
										 <Stack spacing={ 2 }>
												<Typography variant={ "body2" } color={ "text.secondary" } sx={ { mb: 1 } }>{ "Title *" }</Typography>
												<TextField
														  value={ contentTitle }
														  onChange={ (event) => setContentTitle(event.target.value) }
														  required fullWidth
												/>
												<Stack spacing={ 1 }>
													  <Box sx={ { display: "flex", justifyContent: "center", mb: 1 } }>
															 <ToggleButtonGroup
																		value={ contentMode }
																		exclusive
																		onChange={ (_, newMode: ContentMode | null) => (/*TRUTHY->*/ !! newMode) && setContentMode(newMode) }
																		size={ "small" }
																		color={ "primary" }
															 >
																	{ CONTENT_MODES.map((cm) => (
																			  <ToggleButton key={ cm } value={ cm } sx={ { px: 3, textTransform: "capitalize" } }>
																					 { cm === "paste" ? "Paste Markdown" : "Markdown Editor" }
																			  </ToggleButton>
																	)) }
															 </ToggleButtonGroup>
													  </Box>
													  <Typography variant={ "body2" } color={ "text.secondary" }>{ "Content *" }</Typography>
													  { contentMode === "paste" && (
																 <>
																		<Stack flexDirection={ "row" } alignItems={ "center" } sx={ { border: "1px solid", borderRadius: 2, opacity: 0.5 } } p={ 1 }>
																			  <Stack spacing={ 1 }>
																					 <Typography variant={ "body2" }>{ "Copy the following prompt to generate structured educational Markdown content." }</Typography>
																					 <Typography fontSize={ 10 }>{ GEN_AI_PROMPT.substring(0, 360) + "..." }</Typography>
																			  </Stack>
																			  <IconButton onClick={ () => window.navigator.clipboard.writeText(GEN_AI_PROMPT) }>
																					 <ContentCopyOutlined/>
																			  </IconButton>
																		</Stack>
																		<TextField
																				  value={ content }
																				  onChange={ (event) => setContent(event.target.value) }
																				  multiline
																				  rows={ GEN_AI_PROMPT.split("\n").length }
																				  placeholder={ GEN_AI_PROMPT }
																				  required fullWidth
																		/>
																 </>
													  ) }
													  { contentMode === "author" && (
																 <MDEditor
																			value={ content }
																			onChange={ (val) => setContent(val ?? "") }
																			height={ 480 }
																			preview={ "edit" }
																 />
													  ) }
													  <Stack spacing={ 2 } py={ 2 }>
															 <Typography variant={ "body2" } color={ "text.secondary" }>{ "Preview:" }</Typography>
															 <DevMarkdown text={ content || GEN_AI_PROMPT }/>
													  </Stack>
												</Stack>
										 </Stack>
							  ) }
							  
							  { assetType === "download" && (
										 <Stack spacing={ 2 }>
												<Box sx={ { display: "flex", justifyContent: "center", mb: 1 } }>
													  <ToggleButtonGroup
																 value={ downloadType }
																 exclusive
																 onChange={ (_, newType: DownloadType | null) => (/*TRUTHY->*/ !! newType) && setDownloadType(newType) }
																 size={ "small" }
																 color={ "primary" }
													  >
															 { DL_TYPES.map((dt) => (
																		<ToggleButton key={ dt } value={ dt } sx={ { px: 3, textTransform: "capitalize" } }>
																			  { dt === "file" ? "File Upload" : "Direct URL" }
																		</ToggleButton>
															 )) }
													  </ToggleButtonGroup>
												</Box>
												
												{ downloadType === "file" && (
														  <Stack spacing={ 2 }>
																 <Box
																			onDragOver={ (event) => event.preventDefault() }
																			onDrop={ event => {
																				  event.preventDefault();
																				  handleFilesValidate(event.dataTransfer.files, updateSelectedFiles);
																			} }
																			sx={ {
																				  border: "2px dashed",
																				  borderColor: "divider",
																				  borderRadius: 2,
																				  p: 4,
																				  textAlign: "center",
																				  cursor: "pointer",
																				  bgcolor: "action.hover",
																				  "&:hover": { borderColor: "primary.main" }
																			} }
																			onClick={ () => document.getElementById("file-drop-input")?.click() }
																 >
																		<input
																				  id={ "file-drop-input" }
																				  type={ "file" }
																				  multiple
																				  accept={ EXTS.join(",") }
																				  style={ { display: "none" } }
																				  onChange={ event => handleFilesValidate(event.target.files, updateSelectedFiles) }
																		/>
																		<Typography variant={ "body1" } color={ "text.secondary" }>
																			  { "Drag & drop files here, or click to select (Images, PDF, Office, MD)" }
																		</Typography>
																 </Box>
																 { selectedFiles.length > 0 && <>
																		<Stack spacing={ 1 }>
																			  <Typography variant={ "body2" } color={ "text.secondary" }>{ "Selected Files:" }</Typography>
																			  { selectedFiles.map((file, idx) => (
																						 <Paper key={ idx } variant={ "outlined" } sx={ { p: 1.5, display: "flex", justifyContent: "space-between", alignItems: "center" } }>
																								<Typography variant={ "body2" }>{ file.name }</Typography>
																								<IconButton size={ "small" } color={ "error" } onClick={ () => setSelectedFiles((prev) => prev.filter((_, i) => i !== idx)) }>
																									  <DeleteIcon fontSize={ "small" }/>
																								</IconButton>
																						 </Paper>
																			  )) }
																			  <Button onClick={ handleUpload } disabled={ invalidUploadables }>{ "Upload Files" }</Button>
																		</Stack>
																 </> }
														  </Stack>
												) }
												
												{ downloadType === "url" && (
														  <Stack spacing={ 3 }>
																 { urlPairs.map((pair, index) => (
																			<Stack key={ index } direction={ "row" } spacing={ 1.5 }>
																				  <Stack flex={ 1 } spacing={ 1.5 }>
																						 <TextField
																									label={ "Title" }
																									value={ pair.title }
																									onChange={ (e) => {
																										  if (pair.readonly) return;
																										  const val = e.target.value;
																										  setUrlPairs((prev) => prev.map((p, i) => i === index ? { ...p, title: val } : p));
																									} }
																									required fullWidth
																									disabled={ pair.readonly }
																						 />
																						 <TextField
																									label={ "URL" }
																									value={ pair.url }
																									onChange={ (e) => {
																										  if (pair.readonly) return;
																										  const val = e.target.value;
																										  setUrlPairs((prev) => prev.map((p, i) => i === index ? { ...p, url: val } : p));
																									} }
																									error={ /*TRUTHY->*/ !! (pair.url.trim() && /*NOT->*/ ! (pair.readonly || validateUrl(pair.url))) }
																									required fullWidth
																									disabled={ pair.readonly }
																						 />
																				  </Stack>
																				  { urlPairs.length > 1 && (
																							 <Box>
																									<IconButton color={ "error" } onClick={ () => setUrlPairs((prev) => prev.filter((_, i) => i !== index)) }>
																										  <DeleteIcon/>
																									</IconButton>
																							 </Box>
																				  ) }
																			</Stack>
																 )) }
																 <Button
																			variant={ "outlined" }
																			startIcon={ <AddIcon/> }
																			onClick={ () => setUrlPairs((prev) => [ ...prev, { title: "", url: "" } ]) }
																			sx={ { alignSelf: "center" } }
																 >
																		{ "Add Another" }
																 </Button>
														  </Stack>
												) }
										 </Stack>
							  ) }
							  
							  {/* Action Buttons */ }
							  <Stack ref={ submitSectionRef } direction={ "row" } spacing={ 1 }>
									 <Button variant={ "outlined" } fullWidth onClick={ handleReset }>{ "Cancel" }</Button>
									 <Button
												variant={ "contained" }
												disabled={ (assetType === "content" && /*NOT->*/ ! isContentValid) || (assetType === "download" && /*NOT->*/ ! isDownloadValid) }
												fullWidth
												onClick={ handleSubmit }
									 >
											{ "Submit" }
									 </Button>
							  </Stack>
						</Stack>
						<Fab
								  aria-label={ submitVisible ? "Back to form start" : "Jump to submit" }
								  color={ "primary" }
								  onClick={ () => (submitVisible ? inputSectionRef.current : submitSectionRef.current)?.scrollIntoView({ behavior: "smooth", block: submitVisible ? "start" : "center" }) }
								  sx={ { position: "fixed", bottom: 8, left: 0, right: 0, mx: "auto", bgcolor: "background.paper", zIndex: "tooltip" } }
						>
							  { submitVisible ? <KeyboardDoubleArrowUpRoundedIcon/> : <KeyboardDoubleArrowDownRoundedIcon/> }
						</Fab>
				 </>
	  );
}

function AdminView() {
	  const [ isAdmin, setIsAdmin ] = React.useState(undefined);
	  React.useEffect(() => {
			 bridgeAdminCheck().then(
						value => {
							  const { valid, status } = value.data;
							  setIsAdmin(status === "SUCCESS" && valid === true);
						}
			 );
	  }, []);
	  
	  const { WiPView, open, close, setUi } = useWipView();
	  const [ newId, setNewId ] = React.useState<AthBuilder>({ bgcId: "", role: "student" });
	  
	  const invalidId = /*NOT->*/ ! newId?.bgcId;
	  
	  if ( /*NOT->*/ ! isAdmin) return null;
	  
	  const handleNew = () => {
			 if (invalidId) return;
			 open();
			 setUi("Pushing new BGC Id", false);
			 bridgeAdminAddNewBuilder(newId).then(
						value => {
							  const { status } = value.data;
							  if (status === "SUCCESS") {
									 setUi("New BGC Id added successfully");
									 setNewId({ bgcId: "", role: "student" });
							  } else {
									 setUi("Failed to add new BGC Id");
							  }
						},
						reason => setUi(reason?.message || "Failed to add new BGC Id")
			 );
			 
	  };
	  
	  return (
				 <>
						<WiPView/>
						<Paper variant={ "outlined" } sx={ { p: { xs: 2, md: 3 } } }>
							  <Stack spacing={ 3 }>
									 <TextField label={ "BGC Id" } value={ newId.bgcId } onChange={ event => setNewId(({ ...newId, bgcId: event.target.value })) }/>
									 <ToggleButtonGroup color={ "primary" } sx={ { alignSelf: "center" } } exclusive value={ newId.role } onChange={ (_, role) => role && setNewId({ ...newId, role }) }>
											<ToggleButton value={ "student" }>{ "Student" }</ToggleButton>
											<ToggleButton value={ "faculty" }>{ "Faculty" }</ToggleButton>
									 </ToggleButtonGroup>
									 <Button variant={ "contained" } disabled={ invalidId } onClick={ handleNew }>{ "Add New BGC Id" }</Button>
							  </Stack>
						</Paper>
				 </>
	  );
}

export default function BuilderPage() {
	  const uid = useFirebaseUid();
	  const [ builderMeta, setBuilderMeta ] = React.useState<AthBuilder>(undefined);
	  
	  React.useEffect(() => {
			 if (uid) {
					bridgeOnboardingBuilderGET().then(
							  value => {
									 const { status, message, ...meta } = value.data;
									 if (status === "SUCCESS") {
											setBuilderMeta(meta);
									 }
							  }
					);
			 }
	  }, [ uid ]);
	  
	  if ( /*NOT->*/ ! uid) return (
				 <Stack spacing={ 1 } sx={ { height: "100vh", mx: "auto", p: { xs: 2, md: 4 } } } maxWidth={ 360 } justifyContent={ "center" }>
						<GoogleSignInButton/>
				 </Stack>
	  );
	  
	  if (uid && builderMeta) return (
				 <Stack spacing={ 3 } sx={ { mx: "auto", p: { xs: 2, sm: 3 } } }>
						<BuilderProfile builder={ builderMeta }/>
						<AdminView/>
						<Paper variant={ "outlined" } sx={ { p: { xs: 2, md: 3 } } }>
							  <BuilderForms meta={ builderMeta }/>
						</Paper>
						<Stack sx={ { height: 24 } }></Stack>
				 </Stack>
	  );
}
