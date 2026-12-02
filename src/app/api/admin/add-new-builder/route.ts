import { aobj } from "@/app/api/admin/check-admin/route";
import { AthBuilder } from "@/app/AthenaeumMaster";
import { errorOccurred } from "@/firebase/Bridge";
import { invokeServerApp } from "@/firebase/FirebaseApp";
import { child, get, set } from "@firebase/database";
import { NextRequest } from "next/server";




export async function POST(request: NextRequest) {
	  try {
			 const { bgcId, role } = await request.json() as AthBuilder;
			 if ( /*NOT->*/ ! bgcId || (role !== "student" && role !== "faculty")) throw "AddNewAdminInvalidBGCId";
			 const { uid, email, adminNodeRef, buildersNodeRef } = await invokeServerApp(request);
			 if ( /*NOT->*/ ! uid) throw "AddNewAdminNotAuthenticated";
			 const { valid } = await aobj(adminNodeRef, email);
			 if ( /*NOT->*/ ! valid) throw "AddNewAdminAdminEmailNotAllowed";
			 const builderRef = child(buildersNodeRef, bgcId);
			 const snapshot = await get(builderRef);
			 if (snapshot.exists()) throw "AddNewAdminBGCIdAlreadyAdded";
			 await set(builderRef, { role });
	  } catch (error) {
			 errorOccurred(error, null);
	  }
}
