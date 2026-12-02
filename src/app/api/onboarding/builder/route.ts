import { AthBuilder } from "@/app/AthenaeumMaster";
import { errorOccurred, successResponse } from "@/firebase/Bridge";
import { invokeServerApp } from "@/firebase/FirebaseApp";
import { child, equalTo, get, orderByChild, query, update } from "@firebase/database";
import { NextRequest } from "next/server";




export async function POST(request: NextRequest) {
	  try {
			 const builder = await request.json() as AthBuilder;
			 if ( /*NOT->*/ ! builder.bgcId || /*NOT->*/ ! builder.email || /*NOT->*/ ! builder.nick?.trim()) throw "OnboardingSetupNoData";
			 const { buildersNodeRef, uid } = await invokeServerApp(request);
			 if ( /*NOT->*/ ! uid) throw "OnboardingBuilderNotAuthenticated";
			 const builderRef = child(buildersNodeRef, builder.bgcId);
			 const snapshot = await get(builderRef);
			 const current = snapshot.val() as AthBuilder;
			 if ( /*NOT->*/ ! current?.role || current.uid) throw "OnboardingBuilderUnavailable";
			 if (current.role === "student" && /*NOT->*/ ! builder.crs) throw "OnboardingStudentCourseRequired";
			 await update(builderRef, { uid, ...(current.role === "student" ? { crs: builder.crs, spcl: builder.spcl || null } : {}), email: builder.email, nick: builder.nick.trim() });
			 return successResponse({});
	  } catch (error) {
			 return errorOccurred(error, null);
	  }
	  
}

export async function GET(request: NextRequest) {
	  try {
			 const { buildersNodeRef, uid } = await invokeServerApp(request);
			 if ( /*NOT->*/ ! uid) throw "OnboardingBuilderNotAuthenticated";
			 const snapshot = await get(query(buildersNodeRef, orderByChild("uid"), equalTo(uid)));
			 if (snapshot.exists()) {
					const [ bgcId, builder ] = Object.entries(snapshot.val())[0] as [ string, AthBuilder ];
					return successResponse({ ...builder, bgcId });
			 }
			 throw "OnboardingBuilderNoData";
	  } catch (error) {
			 return errorOccurred(error, null);
	  }
}
