import { ASSET_TYPES, AthIndex, AthSubjectMap, content, download } from "@/app/AthenaeumMaster";
import { SUB_MAP, SubKey } from "@/app/BgcMaster";
import { errorOccurred, successResponse } from "@/firebase/Bridge";
import { invokeServerApp } from "@/firebase/FirebaseApp";
import { equalTo, get, orderByChild, query } from "@firebase/database";
import { NextRequest } from "next/server";




export async function GET(request: NextRequest, { params }: { params: Promise<{ sub: SubKey }> }) {
	  try {
			 const { sub } = await params;
			 if ( /*NOT->*/ ! SUB_MAP[sub]) throw "NoSubject";
			 const { uid, indexNodeRef } = await invokeServerApp(request);
			 if ( /*NOT->*/ ! uid) throw "UnauthorisedUser";
			 const snapshot = await get(query(indexNodeRef, orderByChild("s"), equalTo(sub)));
			 const data: AthSubjectMap = { [content]: {}, [download]: {} };
			 snapshot.forEach(item => {
					const index = item.val() as AthIndex;
					if (item.key && ASSET_TYPES.includes(index.k)) {
						  data[index.k][item.key] = index.t;
					}
			 });
			 
			 return successResponse(data);
	  } catch (error) {
			 console.log({ error });
			 return errorOccurred(error, { content: {}, download: {} });
	  }
}
