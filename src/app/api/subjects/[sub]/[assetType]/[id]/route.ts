import { ASSET_TYPES, AssetType, AthAsset, AthBuilder } from "@/app/AthenaeumMaster";
import { SubKey } from "@/app/BgcMaster";
import { errorOccurred, successResponse } from "@/firebase/Bridge";
import { invokeServerApp } from "@/firebase/FirebaseApp";
import { child, get } from "@firebase/database";
import { doc, getDoc } from "@firebase/firestore";
import { NextRequest } from "next/server";




const builderMap = new Map<string, AthBuilder>();
const builderLoadMap = new Map<string, Promise<AthBuilder>>();

const getBuilder = (buildersNodeRef, bgcId: string) => {
	  const cachedBuilder = builderMap.get(bgcId);
	  if (cachedBuilder) return Promise.resolve(cachedBuilder);
	  const loadingBuilder = builderLoadMap.get(bgcId);
	  if (loadingBuilder) return loadingBuilder;
	  const builderPromise = get(child(buildersNodeRef, bgcId))
				 .then(snapshot => {
						if ( /*NOT->*/ ! snapshot.exists()) throw "BuilderNotFound";
						const { uid, ...builder } = snapshot.val() as AthBuilder;
						const resolvedBuilder = { ...builder, bgcId };
						builderMap.set(bgcId, resolvedBuilder);
						return resolvedBuilder;
				 });
	  builderLoadMap.set(bgcId, builderPromise);
	  return builderPromise;
};


export async function GET(request: NextRequest, { params }: { params: Promise<{ sub: SubKey; assetType: AssetType; id: string }> }) {
	  try {
			 const { sub, assetType, id } = await params;
			 if ( /*NOT->*/ ! sub || /*NOT->*/ ! ASSET_TYPES.includes(assetType) || /*NOT->*/ ! id) throw "NoParams";
			 const { uid, buildersNodeRef, createAssetCollectionRef } = await invokeServerApp(request);
			 if ( /*NOT->*/ ! uid) throw "UnauthorisedUser";
			 const docSnap = await getDoc(doc(createAssetCollectionRef(assetType), id));
			 if ( /*NOT->*/ ! docSnap.exists()) throw "NotFound";
			 
			 const asset = (docSnap.data() || {}) as AthAsset;
			 if ( /*NOT->*/ ! asset) throw "NotFound";
			 
			 const builder = await getBuilder(buildersNodeRef, asset.bgcId);
			 return successResponse({ asset, builder });
	  } catch (error) {
			 return errorOccurred(error, { asset: null, builder: null });
	  }
}

