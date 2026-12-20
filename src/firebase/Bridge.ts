import { AssetType, AthAsset, AthBuilder, AthIndexMap, AthSubjectMap, pathJoiner } from "@/app/AthenaeumMaster";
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
export const bridgeOnboarding = (bgcId: string): Promise<AxiosResponse<AthBuilder & { onboarded: boolean } & ApiStatus>> => {
	  if ( /*NOT->*/ ! bgcId) return;
	  return api.post(p_onboarding(bgcId), { bgcId });
};

export const bridgeOnboardingBuilderPOST = (builder: AthBuilder): Promise<AxiosResponse<ApiStatus>> => {
	  if ( /*NOT->*/ ! builder.bgcId || /*NOT->*/ ! builder.crs ||  /*NOT->*/ ! builder.email || /*NOT->*/ ! builder.nick?.trim()) return;
	  return api.post(p_onboarding("builder"), builder);
};
export const bridgeOnboardingBuilderGET = (): Promise<AxiosResponse<AthBuilder & ApiStatus>> => {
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
export const bridgeAdminAddNewBuilder = (data: AthBuilder): Promise<AxiosResponse<ApiStatus>> => {
	  return api.post(p_admin(addNewBuilder), data);
};

const p_subjects = (sub: SubKey, ...rest: string[]) => pathJoiner("subjects", sub, ...rest);

export const bridgeGetSubjectMap = (sub: SubKey): Promise<AxiosResponse<AthSubjectMap & ApiStatus>> => {
	  return api.get(p_subjects(sub));
};

export const bridgeGetSubjectAsset = (sub: SubKey, assetType: AssetType, id: string): Promise<AxiosResponse<{ asset: AthAsset, builder: AthBuilder } & ApiStatus>> => {
	  return api.get(p_subjects(sub, assetType, id));
};

export const bridgeSearchIndex = (q: string): Promise<AxiosResponse<{ index: AthIndexMap } & ApiStatus>> => {
	  return api.get("search", { params: { q } });
};
