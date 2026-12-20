import GoogleSignInButton from "@/components/GoogleSignInButton";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { Paper, Stack, Typography } from "@mui/material";




export default function SignInRequired({ message }: { message: string }) {
	  return (
				 <Paper variant={ "outlined" } sx={ { p: { xs: 3, md: 4 }, mx: "auto", width: "100%" } }>
						<Stack spacing={ 2 } alignItems={ "center" } textAlign={ "center" }>
							  <LockOutlinedIcon color={ "action" } fontSize={ "large" }/>
							  <Typography variant={ "h6" }>{ "Sign in required" }</Typography>
							  <Typography color={ "text.secondary" }>{ message }</Typography>
							  <GoogleSignInButton/>
						</Stack>
				 </Paper>
	  );
}
