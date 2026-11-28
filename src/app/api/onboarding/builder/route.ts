import { AthBuilderContrib, AthBuilderMeta } from "@/app/AthenaeumMaster";
import { errorOccurred, successResponse } from "@/firebase/Bridge";
import { invokeServerApp } from "@/firebase/FirebaseApp";
import { child, get, set, update } from "@firebase/database";
import { NextRequest } from "next/server";




export async function POST(request: NextRequest) {
	  try {
			 const meta = await request.json() as AthBuilderMeta;
			 if ( /*NOT->*/ ! meta.bgcId || /*NOT->*/ ! meta.crs || /*NOT->*/ ! meta.email || /*NOT->*/ ! meta.nick?.trim()) throw "OnboardingSetupNoData";
			 const { builderMetaNodeRef, uid, bgcIdNodeRef } = await invokeServerApp(request);
			 if ( /*NOT->*/ ! uid) throw "OnboardingBuilderNotAuthenticated";
			 await update(child(builderMetaNodeRef, uid), { ...meta, nick: meta.nick.trim() });
			 await set(child(bgcIdNodeRef, meta.bgcId), `${ meta.crs }|${ meta.email }`);
			 return successResponse({});
	  } catch (error) {
			 return errorOccurred(error, null);
	  }
	  
}

export async function GET(request: NextRequest) {
	  try {
			 const { builderContribNodeRef, builderMetaNodeRef, uid } = await invokeServerApp(request);
			 if ( /*NOT->*/ ! uid) throw "OnboardingBuilderNotAuthenticated";
			 const snapshot = await get(child(builderMetaNodeRef, uid));
			 if (snapshot.exists()) {
					const meta = snapshot.val() as AthBuilderMeta;
					const contribSnapshot = await get(child(builderContribNodeRef, meta.bgcId));
					const contrib = contribSnapshot.exists() ? contribSnapshot.val() as AthBuilderContrib : {};
					return successResponse({ ...meta, ...contrib });
			 }
			 throw "OnboardingBuilderNoData";
	  } catch (error) {
			 return errorOccurred(error, null);
	  }
}
