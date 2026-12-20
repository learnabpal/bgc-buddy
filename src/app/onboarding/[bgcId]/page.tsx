"use client";

import { AthRole, BGC_EMAIL_DOMAINS } from "@/app/AthenaeumMaster";
import { CrsKey, getCourseSetsByAlphabet } from "@/app/BgcMaster";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import { bridgeOnboarding, bridgeOnboardingBuilderPOST } from "@/firebase/Bridge";
import { useFirebaseUid } from "@/firebase/FirebaseApp";
import { Box, Button, Chip, TextField, Typography } from "@mui/material";
import Stack from "@mui/material/Stack";
import { useParams, useRouter } from "next/navigation";
import React from "react";




export default function OnboardingPage() {
	  const { bgcId } = useParams();
	  const router = useRouter();
	  const toBuilder = () => router.replace("/builder");
	  const [ allowed, setAllowed ] = React.useState<boolean>();
	  const [ onboarded, setOnboarded ] = React.useState<boolean>();
	  const [ role, setRole ] = React.useState<AthRole>();
	  const [ resolved, setResolved ] = React.useState(false);
	  const uid = useFirebaseUid();
	  const invalidBgcId = ( /*NOT->*/ ! bgcId || typeof bgcId !== "string");
	  
	  React.useEffect(() => {
			 if (invalidBgcId) return;
			 setAllowed(undefined);
			 setOnboarded(undefined);
			 setRole(undefined);
			 setResolved(false);
			 bridgeOnboarding(bgcId).then(
						value => {
							  const { bgcId: _bgcId, onboarded: valueOnboarded, role: valueRole, status } = value.data;
							  const matched = bgcId === _bgcId;
							  if (matched && status === "SUCCESS") {
									 setAllowed(true);
									 setOnboarded(valueOnboarded);
									 setRole(valueRole);
									 if (valueOnboarded) toBuilder();
							  }
							  setResolved(true);
						},
						() => setResolved(true)
			 );
	  }, [ bgcId ]);
	  
	  React.useEffect(() => {
			 uid && onboarded && resolved && toBuilder();
	  }, [ onboarded, resolved, uid ]);
	  
	  const [ crsKey, setCrsKey ] = React.useState<CrsKey>("");
	  const [ bgcEmail, setBgcEmail ] = React.useState("");
	  const [ nick, setNick ] = React.useState("");
	  const isStudent = role === "student";
	  const invalid =  /*NOT->*/ ! role || (isStudent && /*NOT->*/ ! crsKey) || /*NOT->*/ ! BGC_EMAIL_DOMAINS.some(suffix => bgcEmail.includes(suffix)) || /*NOT->*/ ! nick.trim();
	  
	  if (invalidBgcId) return;
	  const onboard = () => {
			 if (invalid) return;
			 bridgeOnboardingBuilderPOST({ ...(isStudent ? { crs: crsKey } : {}), email: bgcEmail, nick: nick.trim(), bgcId, role })
						.then(value => value.data.status === "SUCCESS" && toBuilder());
	  };
	  
	  if ( /*NOT->*/ ! resolved) return <Typography color={ "text.secondary" }>{ "Loading..." }</Typography>;
	  if (onboarded) return null;
	  if (uid && allowed) return (
				 <Stack spacing={ 3 } sx={ { mx: "auto", p: { xs: 2, md: 4 } } } maxWidth={ 480 } justifyContent={ "center" }>
						{ isStudent && <Box>
							  <Typography variant={ "body2" } color={ "text.secondary" } sx={ { mb: 1 } }>{ "Course *" }</Typography>
							  <Stack direction={ "row" } spacing={ 1 } useFlexGap flexWrap={ "wrap" }>
									 { getCourseSetsByAlphabet().map(([ alpha, value ]) => Object.entries(value).map(([ key, { titles } ]) =>
												<Chip
														  key={ key }
														  label={ <Typography variant={ "inherit" } color={ crsKey === key ? "primary" : "default" }>{ titles.full }</Typography> }
														  clickable
														  color={ crsKey === key ? "secondary" : "default" }
														  variant={ crsKey === key ? "filled" : "outlined" }
														  onClick={ () => setCrsKey(crsKey === key ? "" : key) }
												/>
									 )) }
							  </Stack>
						</Box> }
						<Box>
							  <Typography variant={ "body2" } color={ "text.secondary" } sx={ { mb: 1 } }>{ "BGC Email *" }</Typography>
							  <TextField inputMode={ "email" } value={ bgcEmail } onChange={ (e) => setBgcEmail(e.target.value) } fullWidth required/>
						</Box>
						<Box>
							  <Typography variant={ "body2" } color={ "text.secondary" } sx={ { mb: 1 } }>{ "Nickname *" }</Typography>
							  <TextField value={ nick } onChange={ (e) => setNick(e.target.value) } fullWidth required/>
						</Box>
						<Button variant={ "contained" } fullWidth onClick={ () => onboard() } disabled={ invalid }>{ "Onboard" }</Button>
				 </Stack>
	  );
	  
	  return (allowed) && (
				 <Stack spacing={ 1 } sx={ { mx: "auto", p: { xs: 2, md: 4 } } } maxWidth={ 480 } justifyContent={ "center" }>
						<GoogleSignInButton/>
				 </Stack>
	  );
}
