import { ASSET_TYPES, AssetType, AthAsset, AthIndex, buildKey, normaliseSearch, pathJoiner } from "@/app/AthenaeumMaster";
import { errorOccurred, successResponse } from "@/firebase/Bridge";
import { invokeServerApp } from "@/firebase/FirebaseApp";
import { child, runTransaction, update } from "@firebase/database";
import { doc, setDoc } from "@firebase/firestore";
import { NextRequest } from "next/server";




export async function POST(request: NextRequest) {
	  try {
			 const { assetType, asset } = await request.json() as { assetType: AssetType; asset: AthAsset[] };
			 if ( /*NOT->*/ ! ASSET_TYPES.includes(assetType) || /*NOT->*/ ! Array.isArray(asset) || /*NOT->*/ ! asset.length) throw "NoAssetData";
			 const { uid, buildersNodeRef, indexNodeRef, createAssetCollectionRef } = await invokeServerApp(request);
			 if ( /*NOT->*/ ! uid) throw "UnauthorisedBuilder";
			 
			 const sub = asset[0].sub;
			 if (asset.some(item => item?.sub !== sub)) throw "MixedSubjects";
			 
			 const indexUpdates: Record<string, AthIndex> = {};
			 const fsUpdates: Record<string, AthAsset> = {};
			 
			 asset.forEach(item => {
					const key = buildKey();
					const t = item.title.trim();
					const q = normaliseSearch(t);
					indexUpdates[key] = { s: item.sub, k: assetType, t, q };
					fsUpdates[key] = item;
			 });
			 
			 await Promise.all(Object.entries(fsUpdates).map(([ key, item ]) => setDoc(doc(createAssetCollectionRef(assetType), key), item, { merge: true })));
			 await update(indexNodeRef, indexUpdates);
			 await Promise.all(asset.map(item => runTransaction(child(buildersNodeRef, pathJoiner(item.bgcId, assetType)), currentCount => (currentCount || 0) + 1)));
			 
			 return successResponse({});
	  } catch (error) {
			 return errorOccurred(error, null);
	  }
}
