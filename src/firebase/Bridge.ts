import { AssetType, AthAsset, AthBuilderContrib, AthBuilderMeta, AthRtdbMap, BgcId, pathJoiner, subject } from "@/app/AthenaeumMaster";
import { SubKey } from "@/app/BgcMaster";
import { api } from "@/firebase/FirebaseApp";
import { AxiosResponse } from "axios";
import { NextResponse } from "next/server";




export const buildNextResponse = <T>(obj: T) => NextResponse.json(obj);
export const somethingWentWrong = <T>(obj: Omit<T, keyof ApiStatus>) => buildNextResponse<T>({ ...obj, ...{ status: "FAILURE", message: "Something went wrong" } as ApiStatus } as T);
export const errorOccurred = <T>(error: any, obj: Omit<T, keyof ApiStatus>) => buildNextResponse<T>({ ...obj, ...{ status: "ERROR", message: (error?.message || error?.toString() || "Some error occurred") } as ApiStatus } as T);
export const successResponse = <T>(obj: Omit<T, keyof Pick<ApiStatus, "status">>) => buildNextResponse<T>({ ...obj, ...{ status: "SUCCESS" } as ApiStatus } as T);


export type Status = "SUCCESS" | "FAILURE" | "ERROR";
export type ApiStatus = { status: Status, message: string }

const p_onboarding = (path: string) => `onboarding/${ path }`;
export const bridgeOnboarding = (bgcId: string): Promise<AxiosResponse<BgcId & { obState: boolean | string } & ApiStatus>> => {
	  if ( /*NOT->*/ ! bgcId) return;
	  return api.post(p_onboarding(bgcId), { bgcId });
};

export const bridgeOnboardingBuilderMetaPOST = (meta: AthBuilderMeta): Promise<AxiosResponse<ApiStatus>> => {
	  if ( /*NOT->*/ ! meta.bgcId || /*NOT->*/ ! meta.crs ||  /*NOT->*/ ! meta.email) return;
	  return api.post(p_onboarding("builder"), meta);
};
export const bridgeOnboardingBuilderMetaGET = (): Promise<AxiosResponse<AthBuilderMeta & AthBuilderContrib & ApiStatus>> => {
	  return api.get(p_onboarding("builder"));
};

export type AthAssetUploadResult = { url: string, title: string };
const uploadFiles = "upload-files";
export const bridgeUploadFiles = (files: File[]): Promise<AxiosResponse<{ results: AthAssetUploadResult[] } & ApiStatus>> => {
	  const formData = new FormData();
	  files.forEach(file => formData.append("files", file));
	  return api.post(uploadFiles, formData);
};

const pushAsset = "push-asset";
export const bridgePushAsset = (assetType: AssetType, asset: AthAsset[]): Promise<AxiosResponse<ApiStatus>> => {
	  return api.post(pushAsset, { assetType, asset });
};

const p_admin = (path: string) => `admin/${ path }`;
const checkAdmin = "check-admin";

export const bridgeAdminCheck = (): Promise<AxiosResponse<{ valid: boolean } & ApiStatus>> => {
	  return api.get(p_admin(checkAdmin));
};

const addNewBuilder = "add-new-builder";
export const bridgeAdminAddNewBuilder = (data: BgcId): Promise<AxiosResponse<ApiStatus>> => {
	  return api.post(p_admin(addNewBuilder), data);
};

const p_subjects = (sub: SubKey, ...rest: string[]) => pathJoiner("subjects", sub, ...rest);

export const bridgeGetSubjectMap = (sub: SubKey): Promise<AxiosResponse<AthRtdbMap[typeof subject][SubKey]> & ApiStatus> => {
	  return api.get(p_subjects(sub));
};

export const bridgeGetSubjectAsset = (sub: SubKey, assetType: AssetType, id: string): Promise<AxiosResponse<{ asset: AthAsset } & ApiStatus>> => {
	  return api.get(p_subjects(sub, assetType, id));
};
