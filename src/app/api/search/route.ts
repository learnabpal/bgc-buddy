import { AthIndexMap, normaliseSearch } from "@/app/AthenaeumMaster";
import { errorOccurred, successResponse } from "@/firebase/Bridge";
import { invokeServerApp } from "@/firebase/FirebaseApp";
import { endAt, get, limitToFirst, orderByChild, query, startAt } from "@firebase/database";
import { NextRequest } from "next/server";




export async function GET(request: NextRequest) {
	  try {
			 const { uid, indexNodeRef } = await invokeServerApp(request);
			 if ( /*NOT->*/ ! uid) throw "UnauthorisedUser";
			 const q = normaliseSearch(request.nextUrl.searchParams.get("q") || "");
			 if ( /*NOT->*/ ! q) throw "NoSearchQuery";
			 const snapshot = await get(query(indexNodeRef, orderByChild("q"), startAt(q), endAt(q + "\uf8ff"), limitToFirst(50)));
			 const index: AthIndexMap = snapshot.exists() ? snapshot.val() : {};
			 return successResponse({ index });
	  } catch (error) {
			 return errorOccurred(error, { index: {} });
	  }
}
