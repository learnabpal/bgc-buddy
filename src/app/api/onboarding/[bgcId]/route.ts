import { AthBuilder } from "@/app/AthenaeumMaster";
import { errorOccurred, successResponse } from "@/firebase/Bridge";
import { invokeServerApp } from "@/firebase/FirebaseApp";
import { child, get } from "@firebase/database";
import { NextRequest } from "next/server";




export async function POST(request: NextRequest) {
	  try {
			 const { bgcId } = await request.json();
			 if ( /*NOT->*/ ! bgcId) throw "OnboardingNoBgcId";
			 const { buildersNodeRef } = await invokeServerApp(request);
			 const snapshot = await get(child(buildersNodeRef, bgcId));
			 if (snapshot.exists()) {
					const builder = snapshot.val() as AthBuilder;
					if (builder.role) return successResponse({ ...builder, bgcId, onboarded: Boolean(builder.uid) });
					throw "OnboardingDisallowedBGCId";
			 }
			 else throw "OnboardingDisallowedBGCId";
	  } catch (error) {
			 return errorOccurred(error, { bgcId: null, obState: null });
	  }
	  
}
